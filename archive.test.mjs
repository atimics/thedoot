import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
globalThis.window = {};
await import('./dist/archive.js');
const { readArchive } = window;
const first = {
  id_str: '1498923895986521832', id: 1498923895986521800,
  full_text: 'One &amp; two 🐦', created_at: 'Tue Feb 01 11:00:00 +0000 2022'
};
const second = {
  id_str: '1498923895986521833', in_reply_to_status_id_str: first.id_str,
  full_text: 'Three', created_at: '2022-02-02T11:00:00Z'
};
const js = (rows, part = 0) => 'window.YTD.tweets.part' + part + ' = ' +
  JSON.stringify(rows.map(tweet => ({ tweet }))) + ';\n';

// Small in-memory fixtures, including entries with deliberately wrong sizes.
function zip(files, zip64 = false) {
  const records = [], dir = [];
  let offset = 0;
  for (const [name, content, method = 8, declared] of files) {
    const data = Buffer.from(content);
    const packed = method ? deflateRawSync(data) : data;
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(method, 8);
    header.writeUInt32LE(packed.length, 18);
    header.writeUInt32LE(declared ?? data.length, 22);
    header.writeUInt16LE(name.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50);
    header.copy(entry, 6, 4);
    entry.writeUInt32LE(offset, 42);
    records.push(header, name, packed);
    dir.push(entry, Buffer.from(name));
    offset += header.length + name.length + packed.length;
  }
  const table = Buffer.concat(dir);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(table.length, 12);
  end.writeUInt32LE(zip64 ? 0xffffffff : offset, 16);
  const extra = Buffer.alloc(zip64 ? 76 : 0);
  if (zip64) {
    extra.writeUInt32LE(0x06064b50);
    extra.writeUInt32LE(44, 4);
    extra.writeUInt32LE(table.length, 40);
    extra.writeUInt32LE(offset, 48);
    extra.writeUInt32LE(0x07064b50, 56);
    extra.writeUInt32LE(offset + table.length, 64);
  }
  return new Blob([...records, table, extra, end]);
}

test('tweets.js preserves string IDs, dates, Unicode and reply references', async () => {
  const rows = await readArchive(new Blob([js([second, first, first, {}])]));
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], {
    id: first.id_str, author: 'You', handle: 'you', text: 'One & two 🐦',
    date: '2022-02-01T11:00:00.000Z', parent: ''
  });
  assert.equal(rows[1].parent, rows[0].id);
});

test('JSON accepts user names without fabricating missing parents', async () => {
  const post = { ...second, user: { screen_name: '@lark', name: 'Lark' } };
  const [row] = await readArchive(new Blob([JSON.stringify([post])]));
  assert.equal(row.handle, 'lark');
  assert.equal(row.author, 'Lark');
  assert.equal(row.parent, first.id_str);
});

for (const extended of [false, true]) {
  test((extended ? 'ZIP64' : 'ZIP') + ' combines parts, ignores unrelated files, reads owner', async () => {
    const rows = await readArchive(zip([
      ['data/tweets.js', js([second])],
      ['data/direct-messages.js', 'bad data'],
      ['data/tweets-part1.js', js([first], 1), 0],
      ['data/account.js', 'window.YTD.account.part0 = [{"account":{"username":"wren","accountDisplayName":"Wren"}}]']
    ], extended));
    assert.equal(rows.length, 2);
    assert.equal(rows[0].handle, 'wren');
    assert.equal(rows[1].author, 'Wren');
    assert.equal(rows[1].parent, rows[0].id);
  });
}

test('refuses invalid files, JS execution, truncated and oversized ZIP entries', async () => {
  await assert.rejects(readArchive(new Blob([js([first]) + 'window.executed=true'])), /Could not read/);
  assert.equal(window.executed, undefined);
  await assert.rejects(readArchive(new Blob(['[]'])), /No posts/);
  await assert.rejects(readArchive(new Blob(['PKbroken'])), /Could not read/);
  await assert.rejects(readArchive(zip([['tweets.js', js([first]), 8, 2]])), /Could not read/);
  await assert.rejects(readArchive(zip([['tweets.js', '', 0, 130000000]])), /smaller/);
});
