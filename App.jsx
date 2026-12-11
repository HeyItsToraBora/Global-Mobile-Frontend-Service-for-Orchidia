import { I18nManager } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import RootNavigation from './src/navigation'
import { colors } from './src/ui'

// The app is Arabic-first, so lay it out right-to-left.
// forceRTL takes effect from the next app start.
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true)
  I18nManager.forceRTL(true)
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <StatusBar style="dark" />
        <RootNavigation />
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
