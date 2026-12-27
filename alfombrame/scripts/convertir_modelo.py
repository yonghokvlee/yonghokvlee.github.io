"""Convierte selfie_segmenter.tflite (MediaPipe, Apache-2.0) a un formato propio:
un JSON con la lista de operaciones y un .bin con los pesos en float16.
Uso: python convertir_modelo.py selfie_segmenter.tflite ../datos"""
import json, sys
import numpy as np
import tflite

buf = open(sys.argv[1], 'rb').read()
m = tflite.Model.GetRootAsModel(buf, 0)
g = m.Subgraphs(0)
nombres = {v: k for k, v in vars(tflite.BuiltinOperator).items() if isinstance(v, int)}
pesos, desde, ops, blob, alias = {}, 0, [], [], {}


def forma(i):
    return [int(x) for x in g.Tensors(i).ShapeAsNumpy()] if g.Tensors(i).ShapeLength() else []


def datos(i):
    b = m.Buffers(g.Tensors(i).Buffer())
    return b.DataAsNumpy().tobytes() if b.DataLength() else None


def peso(i):
    global desde
    i = alias.get(i, i)
    if i not in pesos:
        d = datos(i)
        assert g.Tensors(i).Type() == tflite.TensorType.FLOAT16, i
        pesos[i] = desde
        desde += len(d) // 2
        blob.append(d)
    return pesos[i]


for k in range(g.OperatorsLength()):
    o = g.Operators(k)
    c = m.OperatorCodes(o.OpcodeIndex())
    n = nombres[max(c.BuiltinCode(), c.DeprecatedBuiltinCode())]
    e = [int(x) for x in o.InputsAsNumpy()]
    s = int(o.Outputs(0))
    if n == 'DEQUANTIZE':
        alias[s] = e[0]
        continue
    r = dict(t=n, e=[e[0]], s=s, f=forma(s)[1:])
    if n in ('CONV_2D', 'DEPTHWISE_CONV_2D', 'CUSTOM'):
        r.update(w=peso(e[1]), b=peso(e[2]), k=forma(e[1]))
        if n != 'CUSTOM':
            op = tflite.Conv2DOptions() if n == 'CONV_2D' else tflite.DepthwiseConv2DOptions()
            op.Init(o.BuiltinOptions().Bytes, o.BuiltinOptions().Pos)
            assert op.FusedActivationFunction() == 0 and (op.Padding() == 0 or r['k'][1] == 1), (op.Padding(), r)
            r['paso'] = op.StrideH()
        else:
            print('custom', o.CustomOptionsAsNumpy().tobytes().hex())
    elif n in ('ADD', 'MUL'):
        r['e'] = e
    elif n == 'RESIZE_BILINEAR':
        op = tflite.ResizeBilinearOptions()
        op.Init(o.BuiltinOptions().Bytes, o.BuiltinOptions().Pos)
        r['centro'], r['esquinas'] = bool(op.HalfPixelCenters()), bool(op.AlignCorners())
    ops.append(r)
json.dump(dict(entrada=int(g.Inputs(0)), salida=int(g.Outputs(0)), ops=ops), open(sys.argv[2] + '/modelo.json', 'w'), separators=(',', ':'))
open(sys.argv[2] + '/modelo.bin', 'wb').write(b''.join(blob))
print(len(ops), 'ops', desde, 'pesos', [r for r in ops if r['t'] == 'RESIZE_BILINEAR'][0])
