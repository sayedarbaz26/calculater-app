import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.hisabmate.app',
  appName: 'HisabMate',
  webDir: 'dist',
  plugins: {
    AdMob: {
      appId: 'ca-app-pub-8866491641984074~2966779263',
      testingDevices: [],
      initializeForTesting: false,
    },
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
}

export default config
