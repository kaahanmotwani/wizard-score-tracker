import { liveConfig } from './config'

type ClientModule = typeof import('./client')

let loading: Promise<{ client: ReturnType<ClientModule['createLiveClient']>; isPermissionDenied: ClientModule['isPermissionDenied'] }> | null = null

/** Downloads the Firebase code the first time live sharing is used. */
export function loadLive() {
  if (!liveConfig) return Promise.reject(new Error('Live sharing is not set up.'))
  const config = liveConfig
  loading ??= import('./client').then((m) => ({ client: m.createLiveClient(config), isPermissionDenied: m.isPermissionDenied }))
  loading.catch(() => {
    loading = null // e.g. offline; let the next attempt try again
  })
  return loading
}
