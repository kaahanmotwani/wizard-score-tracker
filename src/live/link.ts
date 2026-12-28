// Live links look like https://site/?watch=<id>. The id is the only thing
// needed to watch a game, so it has to be too random to guess.
const ID_LENGTH = 20
const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789' // 32 characters, so byte % 32 is unbiased

export function newLiveId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(ID_LENGTH)), (b) => ALPHABET[b % ALPHABET.length]).join('')
}

export function isLiveId(id: string): boolean {
  return /^[a-z0-9]{20}$/.test(id)
}

export function watchUrl(id: string, base: string): string {
  const url = new URL(base)
  url.search = ''
  url.hash = ''
  url.searchParams.set('watch', id)
  return url.href
}

/** The id in a watch link (possibly malformed), or null if this isn't a watch link. */
export function watchIdFrom(search: string): string | null {
  return new URLSearchParams(search).get('watch')
}
