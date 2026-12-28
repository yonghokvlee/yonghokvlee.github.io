"""Convierte deeplab_v3.tflite (MediaPipe, Google, Apache-2.0; MobileNetV2 + DeepLab v3, 21 clases de Pascal VOC)
a un formato propio: objetos.json con las operaciones y objetos.bin con los pesos en int8 (una escala por canal
de salida) y los sesgos en float32. El último agrandado (33→257) se quita: lo hace la aplicación.
Uso: python convertir_objetos.py deeplab_v3.tflite ../datos"""
import json, sys
import numpy as np
import tflite

m = tflite.Model.GetRootAsModel(open(sys.argv[1], 'rb').read(), 0)
g = m.Subgraphs(0)
nombres = {v: k for k, v in vars(tflite.BuiltinOperator).items() if isinstance(v, int)}
enteros, reales, ni, nr, ops = [], [], 0, 0, []


def forma(i):
    return [int(x) for x in g.Tensors(i).ShapeAsNumpy()]


def datos(i):
    assert g.Tensors(i).Type() == tflite.TensorType.FLOAT32
    return np.frombuffer(m.Buffers(g.Tensors(i).Buffer()).DataAsNumpy().tobytes(), np.float32).reshape(forma(i))


for k in range(g.OperatorsLength()):
    o = g.Operators(k)
    c = m.OperatorCodes(o.OpcodeIndex())
    n = nombres[max(c.BuiltinCode(), c.DeprecatedBuiltinCode())]
    e, s = [int(x) for x in o.InputsAsNumpy()], int(o.Outputs(0))
    r = dict(t=n, e=[e[0]], s=s, f=forma(s)[1:])
    if n in ('CONV_2D', 'DEPTHWISE_CONV_2D'):
        op = tflite.Conv2DOptions() if n == 'CONV_2D' else tflite.DepthwiseConv2DOptions()
        op.Init(o.BuiltinOptions().Bytes, o.BuiltinOptions().Pos)
        assert op.Padding() == 0
        w, b = datos(e[1]), datos(e[2])
        eje = 0 if n == 'CONV_2D' else 3                       # canal de salida
        esc = np.abs(w).max(axis=tuple(x for x in range(4) if x != eje)) / 127 + 1e-12
        q = np.round(w / esc.reshape([-1 if x == eje else 1 for x in range(4)])).astype(np.int8)
        r.update(w=ni, b=nr, q=nr + b.size, k=forma(e[1]), paso=op.StrideH(), sep=op.DilationHFactor(), act=op.FusedActivationFunction())
        enteros.append(q.ravel()); ni += q.size
        reales += [b.ravel(), esc.ravel()]; nr += b.size + esc.size
    elif n in ('ADD', 'CONCATENATION'):
        r['e'] = e
        if n == 'ADD':
            op = tflite.AddOptions(); op.Init(o.BuiltinOptions().Bytes, o.BuiltinOptions().Pos)
            assert op.FusedActivationFunction() == 0
    elif n == 'AVERAGE_POOL_2D':
        assert r['f'][:2] == [1, 1]
    elif n == 'RESIZE_BILINEAR':
        op = tflite.ResizeBilinearOptions(); op.Init(o.BuiltinOptions().Bytes, o.BuiltinOptions().Pos)
        r['centro'], r['esquinas'] = bool(op.HalfPixelCenters()), bool(op.AlignCorners())
    ops.append(r)
print([(r['t'], r['f']) for r in ops[-4:]])
while ops[-1]['t'] == 'RESIZE_BILINEAR':
    ops.pop()
json.dump(dict(entrada=int(g.Inputs(0)), salida=ops[-1]['s'], reales=nr, ops=ops), open(sys.argv[2] + '/objetos.json', 'w'), separators=(',', ':'))
open(sys.argv[2] + '/objetos.bin', 'wb').write(np.concatenate(reales).astype('<f4').tobytes() + np.concatenate(enteros).tobytes())
print(len(ops), 'ops', nr, 'reales', ni, 'enteros')
