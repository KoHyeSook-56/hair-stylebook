import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialBook, selectStyles, validate } from '../src/lib/styles.js'

test('필수 입력과 길이 제한을 확인한다', () => {
  assert.deepEqual(Object.keys(validate({ title: ' ', note: '\n', length: '' })), ['title', 'length', 'note'])
  assert.deepEqual(Object.keys(validate({ title: '가'.repeat(41), note: '나'.repeat(601), length: '단발' })), ['title', 'note'])
  assert.deepEqual(validate({ title: '컷', note: '가볍게', length: '롱' }), {})
})

test('검색과 즐겨찾기, 길이 조건을 함께 적용한다', () => {
  const items = Object.values(initialBook().styles)
  const result = selectStyles(items, { favorites: true, length: '롱', query: ' s컬 ' })
  assert.equal(result.length, 1)
  assert.equal(result[0].title, '롱 레이어드 S컬펌')
  assert.equal(selectStyles(items, { query: '목덜미' }).length, 1)
})

test('정렬해도 원본 배열을 바꾸지 않는다', () => {
  const items = Object.values(initialBook().styles)
  const first = items[0]
  assert.equal(selectStyles(items, { sort: 'old', query: '' }).at(-1), first)
  assert.equal(items[0], first)
})
