import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

// Load the same classic scripts that the offline page uses.
const source = ['demo','cases'].map(name =>
  readFileSync(new URL('./dist/' + name + '.js', import.meta.url), 'utf8')
).join('\n')
const {demo,cases} = runInNewContext(source + '\n;({demo, cases})')
const roots = new Map(demo.filter(post => !post.parent).map(post => [post.id, post]))
const speakers = id => demo.filter(post => post.id.startsWith(id.slice(0,-1)))
const answer = item => item.choices[item.answer]

test('nine distinct clues lead to full demo conversations, one per district and year', () => {
  const used = new Set()
  assert.equal(cases.length,3)
  const years = [...new Set(demo.map(p => p.date.slice(0,4)))].sort()
  for (const [district,item] of cases.entries()) {
    const found = []
    for (const {id,hint} of item.clues) {
      assert.ok(hint.trim())
      assert.ok(roots.has(id), id + ' must be a thread root')
      assert.ok(!used.has(id), id + ' already belongs to a case')
      used.add(id)
      assert.ok(speakers(id).length >= 2)
      const year = roots.get(id).date.slice(0,4)
      const street = [...roots.values()].filter(post => post.date.startsWith(year))
      assert.equal(Math.floor(street.indexOf(roots.get(id))/4), district)
      found.push(year)
    }
    assert.deepEqual(found.sort(),years)
    assert.equal(item.choices.length,3)
    assert.equal(new Set(item.choices).size,3)
    assert.ok(Number.isInteger(item.answer) && answer(item))
    for (const field of ['title','brief','question','ending','reward']) assert.ok(item[field].trim())
  }
  assert.equal(used.size,9)
  assert.equal(new Set(cases.map(item => item.reward)).size,3)
})

test('each solution is supported by the fictional posts and replies', () => {
  const [rain,phone,ferry] = cases
  const [request,broadcast,move] = rain.clues.map(({id}) => speakers(id))
  assert.match(request.at(-1).text,/window/)
  assert.ok(broadcast.some(p => p.handle === 'skipper' && /kettle/.test(p.text)))
  assert.ok(move.some(p => p.handle === 'skipper' && /rain/.test(p.text)))
  assert.match(answer(rain),/Take the window. Leave the kettle/)

  const [ring,call,reply] = phone.clues.map(({id}) => speakers(id)[0])
  assert.ok([ring,call,reply].every(p => p.handle === 'pocketdial'))
  assert.match(reply.text,/me, aged twenty/)
  assert.equal(20 + (new Date(reply.date).getUTCFullYear() - new Date(call.date).getUTCFullYear()),32)
  assert.equal(answer(phone),'Thirty-two')

  const [handover,delay,first] = ferry.clues.map(({id}) => speakers(id))
  assert.match(handover.at(-1).text,/seal/)
  assert.match(delay.at(-1).text,/Let him drive/)
  assert.match(first.at(-1).text,/Welcome back/)
  for (const thread of [delay,first]) assert.equal('@' + thread.at(-1).handle,answer(ferry))
})
