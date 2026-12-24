import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isUnread, merge, startsRun } from './messages.js'
import { age } from './pet.js'
import { swipeDirection } from './swipe.js'

test('a card follows a long drag or a quick flick', () => {
  assert.equal(swipeDirection(150, 0, 500), 1)
  assert.equal(swipeDirection(-150, 0, 500), -1)
  assert.equal(swipeDirection(40, 0.8, 10), 1)
  assert.equal(swipeDirection(-40, -0.8, 10), -1)
})

test('a card springs back from a short, stalled or reversed drag', () => {
  assert.equal(swipeDirection(40, 0.05, 10), 0)
  assert.equal(swipeDirection(40, 0.8, 300), 0)
  assert.equal(swipeDirection(5, 0.8, 10), 0)
  assert.equal(swipeDirection(150, -0.8, 10), 0)
  assert.equal(swipeDirection(0, 0, 0), 0)
})

test('messages stay in order without repeats', () => {
  assert.deepEqual(merge([{ id: 1 }, { id: 3 }], [{ id: 3 }, { id: 2 }]).map((m) => m.id), [1, 2, 3])
})

test('a run ends when the sender changes or five minutes pass', () => {
  const at = (senderId, time) => ({ senderId, sentAt: `2026-01-01T10:${time}:00Z` })
  assert.equal(startsRun(undefined, at(1, '00')), true)
  assert.equal(startsRun(at(1, '00'), at(1, '04')), false)
  assert.equal(startsRun(at(1, '00'), at(1, '06')), true)
  assert.equal(startsRun(at(1, '00'), at(2, '01')), true)
})

test('only a newer message from the other owner is unread', () => {
  const match = { readUpTo: 5 }
  assert.equal(isUnread(match, undefined, 1), false)
  assert.equal(isUnread(match, { id: 6, senderId: 2 }, 1), true)
  assert.equal(isUnread(match, { id: 5, senderId: 2 }, 1), false)
  assert.equal(isUnread(match, { id: 6, senderId: 1 }, 1), false)
})

test('ages read naturally', () => {
  const ago = (months) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - months); return d.toISOString().slice(0, 10) }
  assert.equal(age(ago(6)), '6 months old')
  assert.equal(age(ago(25)), '2 years old')
})
