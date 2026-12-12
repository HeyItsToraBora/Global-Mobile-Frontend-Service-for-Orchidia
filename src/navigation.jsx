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
import InvitationsScreen from './screens/InvitationsScreen'
import DuesScreen from './screens/DuesScreen'
import GuardHomeScreen from './screens/GuardHomeScreen'
import GuardLookupScreen from './screens/GuardLookupScreen'

const Stack = createNativeStackNavigator()
const RESIDENT_ROLES = ['owner', 'family', 'tenant']

const header = { headerShadowVisible: false, headerStyle: { backgroundColor: colors.bg }, headerTitle: '', headerBackTitle: t.back }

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

  const role = session?.user.role
  return (
    <NavigationContainer>
      {role === 'guard' ? (
        <Stack.Navigator key="guard" screenOptions={header}>
          <Stack.Screen
            name="Scanner"
            component={GuardHomeScreen}
            initialParams={{ user: session.user }}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Lookup" component={GuardLookupScreen} options={{ title: t.manualLookup }} />
        </Stack.Navigator>
      ) : session && RESIDENT_ROLES.includes(role) ? (
        <Stack.Navigator key="resident" screenOptions={header}>
          <Stack.Screen name="Home" component={HomeScreen} initialParams={{ user: session.user }} options={{ headerShown: false }} />
          <Stack.Screen name="Invitations" component={InvitationsScreen} />
          <Stack.Screen name="Dues" component={DuesScreen} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator key="auth" screenOptions={header}>
          <Stack.Screen name="Email" component={EmailScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Code" component={CodeScreen} />
          <Stack.Screen name="GuardLogin" component={GuardLoginScreen} options={{ title: t.guardTitle }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  )
}
