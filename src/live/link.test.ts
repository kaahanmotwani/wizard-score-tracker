import { describe, expect, it } from 'vitest'
import { isLiveId, newLiveId, watchIdFrom, watchUrl } from './link'

describe('live links', () => {
  it('makes valid ids that differ', () => {
    const ids = Array.from({ length: 50 }, newLiveId)
    expect(ids.every(isLiveId)).toBe(true)
    expect(new Set(ids).size).toBe(50)
  })
  it('round-trips an id through a link and drops anything else in the URL', () => {
    const id = newLiveId()
    const url = new URL(watchUrl(id, 'https://example.com/?x=1#top'))
    expect(url.href).toBe(`https://example.com/?watch=${id}`)
    expect(watchIdFrom(url.search)).toBe(id)
  })
  it('is not a watch link without the parameter', () => {
    expect(watchIdFrom('')).toBeNull()
    expect(isLiveId('../other/doc')).toBe(false)
  })
})
