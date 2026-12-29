// 動画（MP4・MOV）から、音の部分だけを音質を変えずに取り出す。動画全体は読み込まないので、大きな動画でも軽い
(() => {
  'use strict';
  const RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
  const read = async (blob, from, to) => new DataView(await blob.slice(from, to).arrayBuffer());
  const name = (v, o) => String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3));
  // 箱の中に並んだ箱を順に返す
  function* boxes(v, from, to) {
    for (let p = from; p + 8 <= to;) {
      let size = v.getUint32(p), head = 8;
      if (size === 1 && p + 16 <= to) { size = Number(v.getBigUint64(p + 8)); head = 16; }
      if (size === 0) size = to - p;
      if (size < head || p + size > to) return;
      yield { type: name(v, p + 4), from: p + head, to: p + size };
      p += size;
    }
  }
  const find = (v, box, ...path) => path.reduce((b, type) => b && [...boxes(v, b.from, b.to)].find((x) => x.type === type), box);

  async function findMoov(file) {
    for (let p = 0; p + 16 <= file.size;) {
      const h = await read(file, p, p + 16), type = name(h, 4);
      if (p === 0 && !['ftyp', 'moov', 'wide', 'mdat', 'free', 'skip'].includes(type)) return null;
      let size = h.getUint32(0);
      if (size === 1) size = Number(h.getBigUint64(8));
      if (size === 0) size = file.size - p;
      if (size < 8) return null;
      if (type === 'moov') return read(file, p, Math.min(p + size, file.size));
      p += size;
    }
    return null;
  }
  // AACの設定値を esds から読む
  function aacConfig(v, entry) {
    let at = -1;
    for (let i = entry.from; i + 12 < entry.to; i++) if (name(v, i) === 'esds') { at = i + 8; break; }
    for (let p = at; at > 0 && p + 2 < entry.to;) {
      const tag = v.getUint8(p++);
      let len = 0, b;
      do { b = v.getUint8(p++); len = len * 128 + (b & 127); } while (b & 128 && p < entry.to);
      if (tag === 3) p += 3;
      else if (tag === 4) { if (v.getUint8(p) !== 0x40) return null; p += 13; }   // 0x40 = AAC
      else if (tag === 5) return len >= 2 && p + len <= entry.to ? Array.from({ length: len }, (_, i) => v.getUint8(p + i)) : null;
      else p += len;
    }
    return null;
  }

  // 返り値：動画でなければ null、音を取り出せなければ { blob: null }、できたら { blob }
  async function extract(file) {
    const v = await findMoov(file);
    if (!v) return null;
    const moov = { from: 8, to: v.byteLength }, traks = [...boxes(v, moov.from, moov.to)].filter((b) => b.type === 'trak');
    const kind = (t) => { const h = find(v, t, 'mdia', 'hdlr'); return h ? name(v, h.from + 8) : ''; };
    if (!traks.some((t) => kind(t) === 'vide')) return null;
    for (const t of traks.filter((x) => kind(x) === 'soun')) {
      const st = find(v, t, 'mdia', 'minf', 'stbl'), mdhd = find(v, t, 'mdia', 'mdhd');
      const [stsd, stts, stsc, stsz] = ['stsd', 'stts', 'stsc', 'stsz'].map((n) => find(v, st, n)), co = find(v, st, 'stco') || find(v, st, 'co64');
      if (!mdhd || !stsd || !stts || !stsc || !stsz || !co) continue;
      const entry = [...boxes(v, stsd.from + 8, stsd.to)][0];
      if (entry?.type !== 'mp4a') continue;
      const config = aacConfig(v, entry);
      if (!config) continue;
      // 1コマの長さと音の細かさ
      const index = (config[0] & 7) << 1 | config[1] >> 7, base = RATES[index], channels = config[1] >> 3 & 15 || v.getUint16(entry.from + 16);
      const scale = v.getUint32(mdhd.from + (v.getUint8(mdhd.from) ? 20 : 12)), delta = v.getUint32(stts.from + 4) ? v.getUint32(stts.from + 12) : 0;
      if (!base) continue;
      const same = (scale === base || scale === base * 2) && [960, 1024, 2048].includes(delta), rate = same ? scale : base, frames = same ? delta : 1024;
      // 音のかたまりの位置
      const count = v.getUint32(stsz.from + 8), fixed = v.getUint32(stsz.from + 4), sizes = [], parts = [];
      for (let i = 0; i < count; i++) sizes.push(fixed || v.getUint32(stsz.from + 12 + i * 4));
      const runs = v.getUint32(stsc.from + 4), chunks = v.getUint32(co.from + 4), run = (i) => stsc.from + 8 + i * 12;
      for (let c = 0, r = 0, s = 0; c < chunks && s < count; c++) {
        while (r + 1 < runs && v.getUint32(run(r + 1)) <= c + 1) r++;
        const at = co.type === 'co64' ? Number(v.getBigUint64(co.from + 8 + c * 8)) : v.getUint32(co.from + 8 + c * 4);
        let len = 0;
        for (let k = v.getUint32(run(r) + 4); k > 0 && s < count; k--) len += sizes[s++];
        const last = parts.at(-1);
        if (last && last[1] === at) last[1] += len; else parts.push([at, at + len]);
      }
      if (!count || !parts.length || parts.some(([, to]) => to > file.size)) continue;
      // 8MBほどずつまとめて読み、音の部分だけ写す（細かく何千回も読むと遅い）
      const body = [];
      for (let i = 0; i < parts.length;) {
        const from = parts[i][0];
        let n = i + 1;
        while (n < parts.length && parts[n][0] >= from && parts[n][1] - from < 8e6) n++;
        const to = parts.slice(i, n).reduce((m, p) => Math.max(m, p[1]), 0), bytes = new Uint8Array(await file.slice(from, to).arrayBuffer());
        for (; i < n; i++) body.push(bytes.slice(parts[i][0] - from, parts[i][1] - from));
      }
      return { blob: Formats.makeM4a(new Blob(body), sizes, config, rate, channels, frames) };
    }
    return { blob: null };
  }
  window.VideoSound = { extract };
})();
