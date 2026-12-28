export interface LiveConfig {
  apiKey: string
  projectId: string
  appId: string
  emulator: boolean
}

const env = import.meta.env

/** Firebase settings from the environment, or null when live sharing isn't set up. */
export const liveConfig: LiveConfig | null =
  env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID && env.VITE_FIREBASE_APP_ID
    ? {
        apiKey: env.VITE_FIREBASE_API_KEY,
        projectId: env.VITE_FIREBASE_PROJECT_ID,
        appId: env.VITE_FIREBASE_APP_ID,
        emulator: env.VITE_FIREBASE_EMULATOR === 'true',
      }
    : null
