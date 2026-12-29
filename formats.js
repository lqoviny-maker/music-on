// 音声ファイルの形式を調べ、保存できる形に整える
(() => {
  'use strict';
  // AACの設定値。ファイルに書かれていればそれを使い（HE-AACなど）、なければ標準のAAC-LCとして作る
  function aacConfig(kuki, format, rate, channels) {
    for (let p = 0, end = kuki ? kuki.byteLength : 0; p + 2 < end;) {
      const tag = kuki.getUint8(p++);
      let len = 0, b;
      do { b = kuki.getUint8(p++); len = len * 128 + (b & 127); } while (b & 128 && p < end);
      if (tag === 3) p += 3;
      else if (tag === 4) p += 13;
      else if (tag === 5) {
        const bytes = [...new Uint8Array(kuki.buffer, p, Math.min(len, end - p))];
        while (bytes.length > 5 && bytes.at(-1) === 0) bytes.pop();
        return bytes.length >= 2 ? bytes : null;
      } else p += len;
    }
    const i = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000].indexOf(rate);
    return format === 'aac ' && i >= 0 && channels <= 2 ? [2 << 3 | i >> 1, (i & 1) << 7 | channels << 3] : null;
  }
  function makeM4a(body, sizes, config, rate, channels, frames) {
    const u16 = (n) => [n >> 8 & 255, n & 255], u32 = (n) => [...u16(n >>> 16), ...u16(n)];
    const text = (t) => [...t].map((c) => c.charCodeAt(0)), zero = (n) => Array(n).fill(0);
    const box = (type, ...parts) => { const b = parts.flat(); return [...u32(b.length + 8), ...text(type), ...b]; };
    const PER = 40, total = sizes.length, time = u32(total * frames), chunks = Math.ceil(total / PER), rest = total % PER;
    const matrix = [1 << 16, 0, 0, 0, 1 << 16, 0, 0, 0, 1 << 30].flatMap(u32);
    const esds = box('esds', zero(4), [3, 23 + config.length, 0, 1, 0], [4, 15 + config.length, 0x40, 0x15], zero(11), [5, config.length], config, [6, 1, 2]);
    const runs = [];
    if (total >= PER) runs.push([1, PER, 1]);
    if (rest) runs.push([chunks, rest, 1]);
    const ftyp = box('ftyp', text('M4A '), u32(0), text('M4A mp42isom'));
    const moov = (first) => {
      const offsets = [];
      for (let i = 0, at = first; i < total; i++) { if (i % PER === 0) offsets.push(at); at += sizes[i]; }
      return box('moov',
        box('mvhd', zero(12), u32(rate), time, u32(1 << 16), u16(256), zero(10), matrix, zero(24), u32(2)),
        box('trak',
          box('tkhd', u32(7), zero(8), u32(1), zero(4), time, zero(12), u16(256), zero(2), matrix, zero(8)),
          box('mdia',
            box('mdhd', zero(12), u32(rate), time, u16(0x55C4), zero(2)),
            box('hdlr', zero(8), text('soun'), zero(13)),
            box('minf', box('smhd', zero(8)),
              box('dinf', box('dref', zero(4), u32(1), box('url ', u32(1)))),
              box('stbl',
                box('stsd', zero(4), u32(1), box('mp4a', zero(6), u16(1), zero(8), u16(channels), u16(16), zero(4), u32(rate * 65536), esds)),
                box('stts', zero(4), u32(1), u32(total), u32(frames)),
                box('stsc', zero(4), u32(runs.length), runs.flat().flatMap(u32)),
                box('stsz', zero(8), u32(total), sizes.flatMap(u32)),
                box('stco', zero(4), u32(offsets.length), offsets.flatMap(u32)))))));
    };
    const length = sizes.reduce((n, x) => n + x, 0);
    const start = ftyp.length + moov(0).length + 8;
    const head = new Uint8Array([...ftyp, ...moov(start), ...u32(length + 8), ...text('mdat')]);
    return new Blob([head, body.slice(0, length)], { type: 'audio/mp4' });
  }
  // CAF（iPhoneの録音など）の中身を、音質を変えずにWAVかM4Aの入れ物へ移す
  async function convertCaf(file) {
    const view = async (from, to) => new DataView(await file.slice(from, to).arrayBuffer());
    const tag = (v, o) => String.fromCharCode(...new Uint8Array(v.buffer, o, 4));
    if (tag(await view(0, 8), 0) !== 'caff') return null;
    let desc, pakt, kuki, data;
    for (let pos = 8; pos + 12 <= file.size;) {
      const h = await view(pos, pos + 12), type = tag(h, 0), start = pos + 12;
      const size = Number(h.getBigInt64(4));
      const end = size < 0 ? file.size : Math.min(start + size, file.size);  // -1 は「最後まで」
      if (type === 'desc') desc = await view(start, end);
      if (type === 'pakt') pakt = await view(start, end);
      if (type === 'kuki') kuki = await view(start, end);
      if (type === 'data') data = [start + 4, end];
      pos = end;
    }
    if (!desc || !data) return null;
    const rate = desc.getFloat64(0), format = tag(desc, 8), flags = desc.getUint32(12);
    const channels = desc.getUint32(24), bits = desc.getUint32(28), frame = desc.getUint32(16);

    if (format === 'lpcm') {
      const width = bits / 8, isFloat = flags & 1, little = flags & 2;
      if (![2, 3, 4, 8].includes(width) || frame !== width * channels) return null;
      let body = file.slice(...data);
      if (!little) {
        const b = new Uint8Array(await body.arrayBuffer());
        for (let i = 0; i + width <= b.length; i += width) b.subarray(i, i + width).reverse();
        body = b;
      }
      const bytes = data[1] - data[0], w = new DataView(new ArrayBuffer(44));
      const text = (o, s) => [...s].forEach((c, i) => w.setUint8(o + i, c.charCodeAt(0)));
      text(0, 'RIFF'); w.setUint32(4, 36 + bytes, true); text(8, 'WAVEfmt ');
      w.setUint32(16, 16, true); w.setUint16(20, isFloat ? 3 : 1, true); w.setUint16(22, channels, true);
      w.setUint32(24, rate, true); w.setUint32(28, rate * frame, true);
      w.setUint16(32, frame, true); w.setUint16(34, bits, true);
      text(36, 'data'); w.setUint32(40, bytes, true);
      return new Blob([w, body], { type: 'audio/wav' });
    }

    if (['aac ', 'aach', 'aacp'].includes(format) && pakt) {
      const count = Number(pakt.getBigInt64(0)), sizes = [];
      const limit = data[1] - data[0];
      for (let p = 24, at = 0; sizes.length < count && p < pakt.byteLength;) {
        let size = 0, b;
        do { b = pakt.getUint8(p++); size = size * 128 + (b & 127); } while (b & 128 && p < pakt.byteLength);
        if ((at += size) > limit) break;
        sizes.push(size);
      }
      const config = aacConfig(kuki, format, rate, channels);
      return sizes.length && config ? makeM4a(file.slice(...data), sizes, config, rate, channels, desc.getUint32(20) || 1024) : null;
    }
    return null;
  }
  const TYPES = { mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac', caf: 'audio/x-caf' };
  const extOf = (name) => (name.match(/\.([^.]+)$/) || [])[1]?.toLowerCase() || '';
  const khz = (rate) => `${+(rate / 1000).toFixed(1)}kHz`;
  const read = async (blob, from, to) => new DataView(await blob.slice(from, to).arrayBuffer());
  const tag = (v, o) => o + 4 <= v.byteLength ? String.fromCharCode(...new Uint8Array(v.buffer, o, 4)) : '';

  // FLACの前にID3タグが付いていることがあるので、本体が始まる位置を探す
  async function flacStart(blob) {
    const v = await read(blob, 0, 10);
    if (tag(v, 0) === 'fLaC') return 0;
    if (tag(v, 0).slice(0, 3) !== 'ID3' || v.byteLength < 10) return -1;
    const at = 10 + (v.getUint8(6) << 21 | v.getUint8(7) << 14 | v.getUint8(8) << 7 | v.getUint8(9));
    return tag(await read(blob, at, at + 4), 0) === 'fLaC' ? at : -1;
  }
  // M4Aの見出しから長さを読む（再生部品を使わずに調べる）
  async function m4aInfo(blob) {
    for (let p = 0; p + 16 <= blob.size;) {
      const h = await read(blob, p, p + 16);
      let size = h.getUint32(0);
      if (size === 1) size = Number(h.getBigUint64(8));
      if (size === 0) size = blob.size - p;
      if (size < 8) break;
      if (tag(h, 4) !== 'moov') { p += size; continue; }
      const v = await read(blob, p, Math.min(p + size, p + 8e6)), out = {};
      const find = (name) => { const c = [...name].map((x) => x.charCodeAt(0)), b = new Uint8Array(v.buffer); for (let i = 8; i < b.length - 32; i++) if (b[i] === c[0] && b[i + 1] === c[1] && b[i + 2] === c[2] && b[i + 3] === c[3]) return i; return -1; };
      const m = find('mvhd');
      if (m > 0) {
        const long = v.getUint8(m + 4) === 1, scale = v.getUint32(m + (long ? 24 : 16));
        const length = long ? Number(v.getBigUint64(m + 28)) : v.getUint32(m + 20);
        if (scale && length && length !== 0xFFFFFFFF) out.duration = length / scale;
      }
      const d = find('stsd');
      if (d > 0 && tag(v, d + 16) === 'alac') Object.assign(out, { label: 'ALAC', lossless: true });
      return out;
    }
    return {};
  }
  // 音質の表示用。FLACとWAVはファイルに書かれた値をそのまま読む
  async function quality(blob) {
    const at = await flacStart(blob);
    if (at >= 0) {
      const v = await read(blob, at + 8, at + 26);
      const word = v.getUint32(10), rate = word >>> 12, bits = (word >>> 4 & 31) + 1;
      const samples = (word & 15) * 2 ** 32 + v.getUint32(14);
      return { label: `FLAC ${bits}bit/${khz(rate)}`, lossless: true, type: TYPES.flac, duration: rate ? samples / rate : 0 };
    }
    const v = await read(blob, 0, 4096);
    if (tag(v, 0) === 'RIFF' && tag(v, 8) === 'WAVE') {
      for (let p = 12; p + 24 <= v.byteLength; p += 8 + v.getUint32(p + 4, true)) {
        if (tag(v, p) === 'fmt ') return { label: `WAV ${v.getUint16(p + 22, true)}bit/${khz(v.getUint32(p + 12, true))}`, lossless: true, type: TYPES.wav, duration: blob.size / v.getUint32(p + 16, true) };
      }
    }
    if (tag(v, 4) === 'ftyp') return { label: 'M4A', type: TYPES.m4a, ...await m4aInfo(blob).catch(() => ({})) };
    if (tag(v, 0) === 'caff') return { label: 'CAF', type: TYPES.caf };
    if (tag(v, 0).startsWith('ID3') || (v.byteLength > 1 && v.getUint8(0) === 255 && (v.getUint8(1) & 0xE6) > 0xE0)) return { label: 'MP3', type: TYPES.mp3 };
    if (v.byteLength > 1 && v.getUint8(0) === 255 && (v.getUint8(1) & 0xF6) === 0xF0) return { label: 'AAC', type: TYPES.aac };
    return { label: '' };
  }

  // 保存する形にする。拡張子ではなく中身で形式を見分け、CAFは再生しやすい入れ物に移す
  async function prepare(file, probe) {
    // 動画なら、先に音だけを取り出す
    const movie = await VideoSound.extract(file);
    if (movie) {
      if (!movie.blob) return { blob: file, q: { label: '' }, ok: false, duration: 0 };
      file = new File([movie.blob], file.name, { type: 'audio/mp4' });
    }
    // 最初に中身を全部読み込む。元のファイルを参照したままだと、まとめて追加したときに読めなくなることがある
    const bytes = await file.arrayBuffer();
    if (!bytes.byteLength) throw new DOMException('中身が空です', 'EmptyFile');
    file = new File([bytes], file.name, { type: file.type });
    let blob = file, start = await flacStart(file);
    let q = await quality(file);
    if (q.label === 'CAF') {
      const moved = await convertCaf(file).catch(() => null);
      if (moved) { blob = moved; q = await quality(moved); }
    }
    if (start > 0 || (q.type && blob.type !== q.type)) blob = blob.slice(Math.max(start, 0), blob.size, q.type);
    else if (!q.type && !blob.type && TYPES[extOf(file.name)]) blob = blob.slice(0, blob.size, TYPES[extOf(file.name)]);
    // 長さが分かっていれば再生部品は使わない（たくさん使うと、iPhoneでは再生そのものができなくなる）
    const info = q.type && q.duration ? { ok: true, duration: q.duration } : await probe(blob);
    // 端末が一時的に確認を断ることがあるので、中身が正しい形式と分かっていれば追加する
    const known = !!q.type && (q.label !== 'CAF' || !!new Audio().canPlayType(TYPES.caf));
    return { blob, q, ok: info.ok || known, duration: info.duration || q.duration || 0 };
  }

  const extFor = (blob, name) => ({ 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac',
    'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/flac': 'flac', 'audio/x-flac': 'flac', 'audio/x-caf': 'caf' })[blob.type] || extOf(name) || 'audio';
  window.Formats = { prepare, makeM4a, quality, extFor, typeFor: (name) => TYPES[extOf(name)] || '' };
})();
