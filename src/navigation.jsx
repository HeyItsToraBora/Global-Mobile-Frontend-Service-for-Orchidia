import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { getSession, loadSession, onSessionChange } from './api'
import { t } from './strings'
import { colors } from './ui'
import EmailScreen from './screens/EmailScreen'
import CodeScreen from './screens/CodeScreen'
import GuardLoginScreen from './screens/GuardLoginScreen'
import HomeScreen from './screens/HomeScreen'
import GuardHomeScreen from './screens/GuardHomeScreen'

const Auth = createNativeStackNavigator()
const RESIDENT_ROLES = ['owner', 'family', 'tenant']

export default function RootNavigation() {
  const [ready, setReady] = useState(false)
  const [session, setSession] = useState(getSession())

  useEffect(() => {
    loadSession().then((s) => {
      setSession(s)
      setReady(true)
    })
    return onSessionChange(setSession)
  }, [])

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.brand} />
      </View>
    )
  }

  return (
    <NavigationContainer>
      {session?.user.role === 'guard' ? (
        <GuardHomeScreen user={session.user} />
      ) : session && RESIDENT_ROLES.includes(session.user.role) ? (
        <HomeScreen user={session.user} />
      ) : (
        <Auth.Navigator screenOptions={{ headerShadowVisible: false, headerStyle: { backgroundColor: colors.bg }, headerTitle: '' }}>
          <Auth.Screen name="Email" component={EmailScreen} options={{ headerShown: false }} />
          <Auth.Screen name="Code" component={CodeScreen} />
          <Auth.Screen name="GuardLogin" component={GuardLoginScreen} options={{ title: t.guardTitle }} />
        </Auth.Navigator>
      )}
    </NavigationContainer>
  )
}
