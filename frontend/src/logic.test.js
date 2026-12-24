import assert from 'node:assert/strict'
import { test } from 'node:test'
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

test('ages read naturally', () => {
  const ago = (months) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - months); return d.toISOString().slice(0, 10) }
  assert.equal(age(ago(6)), '6 months old')
  assert.equal(age(ago(25)), '2 years old')
})
