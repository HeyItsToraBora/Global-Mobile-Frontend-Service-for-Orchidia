import { I18nManager, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { useFonts } from 'expo-font'
import { Alexandria_600SemiBold, Alexandria_700Bold } from '@expo-google-fonts/alexandria'
import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
} from '@expo-google-fonts/ibm-plex-sans-arabic'
import RootNavigation from './src/navigation'
import { colors } from './src/ui'

// The app is Arabic-first, so lay it out right-to-left.
// forceRTL takes effect from the next app start.
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true)
  I18nManager.forceRTL(true)
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Alexandria_600SemiBold,
    Alexandria_700Bold,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
  })
  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <StatusBar style="dark" />
        <RootNavigation />
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
