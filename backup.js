// バックアップ。普通のZIPとして作るので、アプリがなくても曲を取り出せる
(() => {
  'use strict';
  const PART = 250e6;   // 1ファイルの目安。大きすぎるとiPhoneで保存に失敗しやすい
  const DATA = 'musicon.json';
  const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; return n >>> 0; });
  async function crc32(blob, tick) {
    let c = 0xFFFFFFFF;
    for (let at = 0; at < blob.size; at += 4e6) {
      const b = new Uint8Array(await blob.slice(at, at + 4e6).arrayBuffer());
      for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ c >>> 8;
      tick?.(b.length);
    }
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function record(sig, fields, name) {   // fields: [値, バイト数]
    const v = new DataView(new ArrayBuffer(4 + fields.reduce((n, f) => n + f[1], 0)));
    v.setUint32(0, sig, true);
    let p = 4;
    for (const [n, w] of fields) { w === 2 ? v.setUint16(p, n, true) : v.setUint32(p, n, true); p += w; }
    return new Blob(name ? [v, name] : [v]);
  }
  async function zip(entries, tick) {
    const d = new Date(), time = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1;
    const date = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate();
    const body = [], list = [];
    let at = 0;
    for (const { name, blob } of entries) {
      const n = new TextEncoder().encode(name), crc = await crc32(blob, tick);
      const common = [[20, 2], [0x800, 2], [0, 2], [time, 2], [date, 2], [crc, 4], [blob.size, 4], [blob.size, 4], [n.length, 2], [0, 2]];
      const head = record(0x04034b50, common, n);
      body.push(head, blob);
      list.push(record(0x02014b50, [[20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]], n));
      at += head.size + blob.size;
    }
    const size = list.reduce((n, b) => n + b.size, 0);
    return new Blob([...body, ...list, record(0x06054b50, [[0, 2], [0, 2], [list.length, 2], [list.length, 2], [size, 4], [at, 4], [0, 2]])], { type: 'application/zip' });
  }

  // data: 曲の情報・プレイリスト・再生記録など / getBlob: 曲の本体を取り出す関数
  async function make(data, getBlob, onProgress) {
    const groups = [[]];
    let size = 0;
    for (const t of data.tracks) {
      if (size && size + t.size > PART) { groups.push([]); size = 0; }
      groups.at(-1).push(t); size += t.size;
    }
    const total = data.tracks.reduce((n, t) => n + t.size, 0) || 1;
    let done = 0, number = 0;
    const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const out = [];
    for (const [i, group] of groups.entries()) {
      const songs = [], files = {};
      for (const t of group) {
        const blob = await getBlob(t.id);
        if (!blob) continue;
        const safe = t.title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 80);
        const name = `songs/${String(++number).padStart(4, '0')} ${safe}.${Formats.extFor(blob, t.fileName)}`;
        files[t.id] = name;
        songs.push({ name, blob });
      }
      const info = { app: 'musicon', version: 1, createdAt: Date.now(), part: i + 1, parts: groups.length, files, ...data };
      const blob = await zip([{ name: DATA, blob: new Blob([JSON.stringify(info)]) }, ...songs], (n) => onProgress(Math.min(99, Math.round((done += n) / total * 100))));
      out.push(new File([blob], `music-on_${stamp}${groups.length > 1 ? `_${i + 1}of${groups.length}` : ''}.zip`, { type: 'application/zip' }));
    }
    return out;
  }

  // ZIPの目次を読み、中のファイルを取り出せるようにする
  async function unzip(file) {
    const from = Math.max(0, file.size - 65557), tail = new DataView(await file.slice(from).arrayBuffer());
    let e = tail.byteLength - 22;
    while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('not a zip');
    const count = tail.getUint16(e + 10, true), at = tail.getUint32(e + 16, true);
    const dir = new DataView(await file.slice(at, at + tail.getUint32(e + 12, true)).arrayBuffer());
    const entries = new Map();
    for (let i = 0, p = 0; i < count; i++) {
      const n = dir.getUint16(p + 28, true);
      entries.set(new TextDecoder().decode(new Uint8Array(dir.buffer, p + 46, n)),
        { method: dir.getUint16(p + 10, true), size: dir.getUint32(p + 20, true), at: dir.getUint32(p + 42, true) });
      p += 46 + n + dir.getUint16(p + 30, true) + dir.getUint16(p + 32, true);
    }
    const find = (name) => entries.get(name) || [...entries].find(([k]) => k.endsWith('/' + name))?.[1];   // 圧縮し直されてフォルダが付いた場合
    async function get(name) {
      const x = find(name);
      if (!x) return null;
      const h = new DataView(await file.slice(x.at, x.at + 30).arrayBuffer());
      const start = x.at + 30 + h.getUint16(26, true) + h.getUint16(28, true);
      const raw = file.slice(start, start + x.size, Formats.typeFor(name));
      if (x.method === 0) return raw;
      const stream = raw.stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Response(stream, { headers: { 'Content-Type': Formats.typeFor(name) } }).blob();
    }
    return { names: [...entries.keys()], get };
  }
  async function open(file) {
    const { get } = await unzip(file);
    const data = JSON.parse(await (await get(DATA)).text());
    if (data.app !== 'musicon') throw new Error('not a backup');
    return { data, song: (id) => data.files[id] ? get(data.files[id]) : null };
  }
  window.Backup = { make, open, unzip };
})();
