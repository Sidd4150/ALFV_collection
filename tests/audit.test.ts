import assert from 'node:assert/strict'
import { test } from 'node:test'
import { safeRedirect } from '../src/lib/redirect'
import { collectionValue } from '../src/lib/collection-value'

test('redirects reject external URLs, URL normalization escapes, and executable schemes', () => {
  for (const value of ['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', '/\tevil.example', '/..//evil.example', '/%2e%2e//evil.example', '', null]) {
    assert.equal(safeRedirect(value), '/collection', String(value))
  }
})
test('redirects preserve local destinations, queries, and fragments', () => {
  assert.equal(safeRedirect('/figures/goku?tab=prices#chart'), '/figures/goku?tab=prices#chart')
  assert.equal(safeRedirect(null, '/'), '/')
  assert.equal(safeRedirect('/collection?name=hello%20world'), '/collection?name=hello%20world')
})
test('vault value counts multiple copies and excludes figures no longer held', () => {
  const prices = new Map([['owned', 100], ['for-sale', 50], ['removed', 500]])
  const quantities = new Map([['owned', 3], ['for-sale', 2]])
  assert.equal(collectionValue(prices, quantities), 400)
  quantities.set('owned', 1)
  assert.equal(collectionValue(prices, quantities), 200)
  assert.equal(collectionValue(new Map(), quantities), 0)
})
test('vault totals round after adding all quantities', () => {
  assert.equal(collectionValue(new Map([['a', 10.125]]), new Map([['a', 3]])), 30.38)
})
