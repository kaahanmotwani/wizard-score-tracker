// All Firebase code lives here. It's loaded on demand (see load.ts) so that
// keeping score on one phone never downloads or contacts Firebase.
import { FirebaseError, initializeApp } from 'firebase/app'
import { browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth, signInAnonymously } from 'firebase/auth'
import { connectFirestoreEmulator, deleteDoc, doc, getFirestore, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import type { Game } from '../game/rules'
import type { LiveConfig } from './config'

export interface WatchUpdate {
  /** null when the link doesn't exist (or the host removed it). */
  game: Game | null
  /** False while the connection is down and `game` may be out of date. */
  connected: boolean
}

export function createLiveClient({ emulator, ...options }: LiveConfig, name?: string) {
  const app = initializeApp(options, name)
  const db = getFirestore(app)
  if (emulator) connectFirestoreEmulator(db, '127.0.0.1', 8080)
  const ref = (id: string) => doc(db, 'liveGames', id)

  // The host gets an anonymous Firebase identity, remembered by their browser.
  // The security rules use it to let only them write. Viewers never sign in.
  let hostUid: Promise<string> | null = null
  const signIn = () => {
    if (!hostUid) {
      const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] })
      if (emulator) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
      hostUid = signInAnonymously(auth).then((c) => c.user.uid)
      hostUid.catch(() => {
        hostUid = null // let the next attempt try again
      })
    }
    return hostUid
  }

  return {
    /** Resolves once the server has the game. While offline it waits, then sends when back online. */
    async publish(id: string, game: Game): Promise<void> {
      const uid = await signIn()
      await setDoc(ref(id), { hostUid: uid, game, updatedAt: serverTimestamp() })
    },
    async remove(id: string): Promise<void> {
      await signIn()
      await deleteDoc(ref(id))
    },
    watch(id: string, onUpdate: (update: WatchUpdate) => void, onError: () => void): () => void {
      return onSnapshot(
        ref(id),
        { includeMetadataChanges: true },
        (snap) => {
          const connected = !snap.metadata.fromCache
          // Offline, a game we haven't loaded yet looks missing. Wait for the server to say so.
          if (!snap.exists() && !connected) return
          onUpdate({ game: snap.exists() ? (snap.data().game as Game) : null, connected })
        },
        onError,
      )
    },
  }
}

export type LiveClient = ReturnType<typeof createLiveClient>

export function isPermissionDenied(error: unknown): boolean {
  return error instanceof FirebaseError && error.code === 'permission-denied'
}
