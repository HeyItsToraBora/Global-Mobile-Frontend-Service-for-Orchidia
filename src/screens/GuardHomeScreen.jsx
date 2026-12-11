import { Text, View } from 'react-native'
import { logout } from '../api'
import { t } from '../strings'
import { Button, Muted, Screen, Title, colors } from '../ui'

// Guard mode. The QR scanner replaces the placeholder in phase 3.
export default function GuardHomeScreen({ user }) {
  return (
    <Screen>
      <Title>{t.guardHome}</Title>
      <Muted>{user.full_name}</Muted>
      <View
        style={{
          flex: 1,
          borderRadius: 16,
          backgroundColor: '#1f2328',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <Text style={{ color: '#fff', fontSize: 64 }}>⌗</Text>
        <Text style={{ color: '#c9c9c9', textAlign: 'center', marginTop: 12 }}>{t.scanSoon}</Text>
      </View>
      <Button variant="link" title={t.signOut} onPress={() => logout()} />
      <View style={{ height: 8, backgroundColor: colors.bg }} />
    </Screen>
  )
}
