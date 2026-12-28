/* Hace el archivo de video en el teléfono, cuadro por cuadro.
   El sonido ya viene en AAC, así que sólo se copia dentro del MP4. */
const Video = (() => {
  const FPS = 30, HZ = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000];

  function trozosAAC(b) {
    const r = []; let i = 0, cfg = null;
    while (i + 7 < b.length && b[i] === 0xff && (b[i + 1] & 0xf0) === 0xf0) {
      const cab = b[i + 1] & 1 ? 7 : 9, perfil = b[i + 2] >> 6, f = (b[i + 2] >> 2) & 15, ch = ((b[i + 2] & 1) << 2) | (b[i + 3] >> 6), largo = ((b[i + 3] & 3) << 11) | (b[i + 4] << 3) | (b[i + 5] >> 5);
      cfg = cfg || { hz: HZ[f], ch, asc: new Uint8Array([((perfil + 1) << 3) | (f >> 1), ((f & 1) << 7) | (ch << 3)]) };
      r.push(b.slice(i + cab, i + largo)); i += largo;
    }
    return { r, cfg };
  }

  async function codec(W, H, tasa) {
    if (typeof VideoEncoder === 'undefined') return null;
    for (const [c, mux] of [['avc1.640028', 'avc'], ['avc1.4d0028', 'avc'], ['avc1.42e028', 'avc'], ['avc1.42001f', 'avc'], ['vp09.00.40.08', 'vp9']]) {
      const cfg = { codec: c, width: W, height: H, bitrate: tasa, framerate: FPS, ...(mux === 'avc' ? { avc: { format: 'avc' } } : {}) };
      try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) return { cfg, mux }; } catch (e) { /* siguiente */ }
    }
    return null;
  }

  async function porCuadros(calle, dura, aac, enc, avance, corte) {
    const { cfg, mux } = enc, { r, cfg: a } = trozosAAC(aac);
    const destino = new Mp4Muxer.ArrayBufferTarget();
    const m = new Mp4Muxer.Muxer({ target: destino, video: { codec: mux, width: cfg.width, height: cfg.height, frameRate: FPS }, audio: { codec: 'aac', numberOfChannels: a.ch, sampleRate: a.hz }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
    let falla = null;
    const ve = new VideoEncoder({ output: (t, meta) => m.addVideoChunk(t, meta), error: e => { falla = e; } });
    ve.configure(cfg);
    const total = Math.round(dura * FPS);
    try {
      for (let i = 0; i < total; i++) {
        if (corte.ya) throw new DOMException('cancelado', 'AbortError');
        if (falla) throw falla;
        calle.pinta((i / FPS + Calle.EMPIEZA) % dura);
        const v = new VideoFrame(calle.canvas, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
        ve.encode(v, { keyFrame: i % 60 === 0 }); v.close();
        while (ve.encodeQueueSize > 4 && !falla) await new Promise(s => setTimeout(s, 2));
        if (i % 3 === 0) { avance(i / total); await new Promise(s => setTimeout(s)); }
      }
      await ve.flush(); if (falla) throw falla;
    } finally { if (ve.state !== 'closed') ve.close(); }
    const paso = 1024 / a.hz * 1e6;
    r.forEach((d, i) => { if (i * paso < dura * 1e6) m.addAudioChunkRaw(d, 'key', Math.round(i * paso), Math.round(paso), i ? undefined : { decoderConfig: { codec: 'mp4a.40.2', sampleRate: a.hz, numberOfChannels: a.ch, description: a.asc } }); });
    m.finalize(); avance(1);
    return new Blob([destino.buffer], { type: 'video/mp4' });
  }

  /* teléfonos sin VideoEncoder: se graba en vivo, tarda lo que dura */
  async function enVivo(calle, dura, son, avance, corte) {
    const tipo = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
    const flujo = calle.canvas.captureStream(FPS); let fuente;
    if (son && son.buffer) { const d = son.ctx.createMediaStreamDestination(); fuente = son.ctx.createBufferSource(); fuente.buffer = son.buffer; fuente.connect(d); flujo.addTrack(d.stream.getAudioTracks()[0]); }
    const g = new MediaRecorder(flujo, { mimeType: tipo, videoBitsPerSecond: 7e6 }), partes = [];
    g.ondataavailable = e => partes.push(e.data);
    const fin = new Promise((s, n) => { g.onstop = s; g.onerror = e => n(e.error || e); });
    calle.pinta(Calle.EMPIEZA); g.start(); if (fuente) fuente.start(); const t0 = performance.now();
    await new Promise(s => { const c = () => { const t = (performance.now() - t0) / 1000; if (t >= dura || corte.ya) return s(); calle.pinta((t + Calle.EMPIEZA) % dura); avance(t / dura); requestAnimationFrame(c); }; c(); });
    g.stop(); if (fuente) fuente.stop(); await fin; flujo.getTracks().forEach(t => t.stop());
    if (corte.ya) throw new DOMException('cancelado', 'AbortError');
    return new Blob(partes, { type: tipo.split(';')[0] });
  }

  async function hacer({ calle, dura, aac, son, avance, corte }) {
    const c = calle.canvas, enc = await codec(c.width, c.height, 5e6);
    if (enc) {
      try { return await porCuadros(calle, dura, aac, enc, avance, corte); } catch (e) { if (e.name === 'AbortError' || typeof MediaRecorder === 'undefined') throw e; }
    }
    return enVivo(calle, dura, son, avance, corte);
  }
  return { hacer };
})();
