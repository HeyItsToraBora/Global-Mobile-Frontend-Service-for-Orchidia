import { useState } from 'react'
import { KeyboardAvoidingView, Platform } from 'react-native'
import { requestOtp } from '../api'
import { errorText, t } from '../strings'
import { Brand, Button, ErrorText, Field, Muted, Screen, Title } from '../ui'

export default function EmailScreen({ navigation }) {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const looksValid = /^\S+@\S+\.\S+$/.test(email.trim())

  async function submit() {
    if (!looksValid) return
    setBusy(true)
    setError('')
    try {
      const r = await requestOtp(email.trim())
      navigation.navigate('Code', { email: r.email })
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Brand />
        <Title>{t.appName}</Title>
        <Muted>{t.tagline}</Muted>
        <Field
          label={t.emailLabel}
          placeholder={t.emailPlaceholder}
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
          onSubmitEditing={submit}
          style={{ textAlign: 'left', writingDirection: 'ltr' }}
        />
        <ErrorText>{error}</ErrorText>
        <Button title={busy ? t.sending : t.sendCode} onPress={submit} busy={busy} disabled={!looksValid} />
        <Button variant="link" title={t.guardEntry} onPress={() => navigation.navigate('GuardLogin')} />
      </Screen>
    </KeyboardAvoidingView>
  )
}
