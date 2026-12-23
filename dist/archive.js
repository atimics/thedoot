// X archives contain JavaScript assignments. Parse only the JSON payload, never run it.
(() => {
  'use strict';
  const MAX_BYTES = 120 * 1024 * 1024;
  const MAX_POSTS = 100000;
  const tooLarge = 'Try a smaller tweets.js file (up to 120 MB and 100,000 posts).';
  const invalid = 'Could not read that archive. Choose the original X ZIP, tweets.js or a JSON export.';
  const fail = (reason = invalid) => { throw new Error(reason); };

  function payload(source) {
    const json = source.trim()
      .replace(/^window\.YTD\.(?:tweets?|account)\.part\d+\s*=\s*/, '')
      .replace(/;\s*$/, '');
    try { return JSON.parse(json); } catch { fail(); }
  }

  const clean = value => typeof value === 'string' ? value.trim() : '';
  const identifier = value => Number.isSafeInteger(value) ? String(value) : clean(value);
  const entities = { '&amp;': '&', '&lt;': '<', '&gt;': '>' };

  function collect(data, account, posts) {
    const rows = Array.isArray(data) ? data : data?.tweets;
    if (!Array.isArray(rows)) fail();
    for (const item of rows) {
      const tweet = item?.tweet ?? item;
      if (!tweet) continue;
      const id = identifier(tweet.id_str ?? tweet.id);
      const text = clean(tweet.full_text ?? tweet.text);
      const date = Date.parse(clean(tweet.created_at ?? tweet.date));
      if (!id || !text || !Number.isFinite(date) || posts.has(id)) continue;
      if (posts.size >= MAX_POSTS) fail(tooLarge);
      const handle = clean(tweet.user?.screen_name ?? tweet.handle ?? account?.username).replace(/^@+/, '');
      const author = clean(tweet.user?.name ?? tweet.author ?? account?.accountDisplayName);
      const parent = identifier(tweet.in_reply_to_status_id_str ?? tweet.in_reply_to_status_id ?? tweet.parent);
      posts.set(id, {
        id, author: author || handle || 'You', handle: handle || 'you',
        text: text.replace(/&(?:amp|lt|gt);/g, match => entities[match]),
        date: new Date(date).toISOString(), parent: parent === id ? '' : parent
      });
    }
  }

  // Read the central directory by range. Media files and private messages never
  // enter the parser, even when the archive is much larger than available RAM.
  async function section(file, offset, length) {
    if (offset < 0 || offset + length > file.size) fail();
    const view = new DataView(await file.slice(offset, offset + length).arrayBuffer());
    return {
      u16: i => view.getUint16(i, true),
      u32: i => view.getUint32(i, true),
      u64: i => {
        const n = Number(view.getBigUint64(i, true));
        if (!Number.isSafeInteger(n)) fail();
        return n;
      },
      name: (i, n) => new TextDecoder().decode(new Uint8Array(view.buffer, i, n))
    };
  }

  async function directory(file) {
    const start = Math.max(0, file.size - 65557);
    const tail = await section(file, start, file.size - start);
    for (let i = file.size - start - 22; i >= 0; i--) {
      if (tail.u32(i) !== 0x06054b50 || start + i + 22 + tail.u16(i + 20) !== file.size) continue;
      if (tail.u16(i + 4) || tail.u16(i + 6)) fail('Choose a single ZIP file or extract tweets.js first.');
      if (tail.u16(i + 10) < 65535 && tail.u32(i + 12) < 0xffffffff && tail.u32(i + 16) < 0xffffffff) {
        return [tail.u32(i + 16), tail.u32(i + 12)];
      }
      const locator = await section(file, start + i - 20, 20);
      if (locator.u32(0) !== 0x07064b50) fail();
      const record = await section(file, locator.u64(8), 56);
      if (record.u32(0) !== 0x06064b50) fail();
      return [record.u64(48), record.u64(40)];
    }
    fail();
  }

  async function findEntries(file) {
    const [offset, length] = await directory(file);
    if (length > 64 * 1024 * 1024) fail(tooLarge);
    const dir = await section(file, offset, length);
    const entries = [];
    let budget = MAX_BYTES;
    for (let i = 0, end; i < length; i = end) {
      if (dir.u32(i) !== 0x02014b50) fail();
      const nameSize = dir.u16(i + 28);
      const extraStart = i + 46 + nameSize;
      const extraEnd = extraStart + dir.u16(i + 30);
      end = extraEnd + dir.u16(i + 32);
      if (end > length) fail();
      const name = dir.name(i + 46, nameSize);
      const match = /(?:^|\/)(account|tweets?(?:-part\d+)?)\.js(?:on)?$/i.exec(name);
      if (!match || name.includes('__MACOSX/')) continue;
      let size = dir.u32(i + 24), packed = dir.u32(i + 20), at = dir.u32(i + 42);
      // ZIP64 extra fields replace only those values set to the sentinel.
      for (let p = extraStart; p + 4 <= extraEnd; p += 4 + dir.u16(p + 2)) {
        if (dir.u16(p) !== 1) continue;
        let j = p + 4;
        if (size === 0xffffffff) { size = dir.u64(j); j += 8; }
        if (packed === 0xffffffff) { packed = dir.u64(j); j += 8; }
        if (at === 0xffffffff) { at = dir.u64(j); j += 8; }
        if (j > p + 4 + dir.u16(p + 2) || j > extraEnd) fail();
        break;
      }
      budget -= size;
      if (budget < 0 || packed > MAX_BYTES || entries.length >= 512) fail(tooLarge);
      const method = dir.u16(i + 10);
      if (dir.u16(i + 8) & 1 || ![0, 8].includes(method)) {
        fail('Extract tweets.js first. Encrypted ZIPs and uncommon compression formats are unsupported.');
      }
      entries.push({ account: match[1].toLowerCase() === 'account', method, size, packed, at });
    }
    return entries;
  }

  async function unpack(file, {method, size, packed, at}) {
    const header = await section(file, at, 30);
    if (header.u32(0) !== 0x04034b50 || header.u16(8) !== method) fail();
    const start = at + 30 + header.u16(26) + header.u16(28);
    if (start + packed > file.size) fail();
    let stream = file.slice(start, start + packed).stream();
    if (method === 8) {
      let inflater;
      try { inflater = new DecompressionStream('deflate-raw'); }
      catch { fail('This browser cannot unzip the archive. Extract tweets.js first.'); }
      stream = stream.pipeThrough(inflater);
    }
    const reader = stream.getReader();
    const bytes = new Uint8Array(size);
    let pos = 0;
    while (true) {
      let chunk;
      try { chunk = await reader.read(); } catch { fail(); }
      if (chunk.done) break;
      if (chunk.value.length > size - pos) {
        reader.cancel().catch(() => {});
        fail();
      }
      bytes.set(chunk.value, pos);
      pos += chunk.value.length;
    }
    if (pos !== size) fail();
    return payload(new TextDecoder().decode(bytes));
  }

  async function readZip(file, posts) {
    let entries;
    try { entries = await findEntries(file); }
    catch (error) {
      if (error instanceof RangeError) fail();
      throw error;
    }
    const accounts = entries.filter(entry => entry.account);
    if (accounts.length > 1) fail('This ZIP contains several accounts. Choose one account archive at a time.');
    const account = accounts.length ? (await unpack(file, accounts[0]))?.[0]?.account : null;
    for (const entry of entries) {
      if (!entry.account) collect(await unpack(file, entry), account, posts);
    }
  }

  window.readArchive = async function readArchive(file) {
    if (!file?.size) fail();
    const posts = new Map();
    if (await file.slice(0, 2).text() === 'PK') {
      await readZip(file, posts);
    } else {
      if (file.size > MAX_BYTES) fail(tooLarge);
      const data = payload(await file.text());
      collect(data, data?.account, posts);
    }
    if (!posts.size) fail('No posts with an ID, date and text were found. Try the original tweets.js file.');
    return [...posts.values()].sort((a, b) => (a.date > b.date) - (a.date < b.date));
  };
})();
