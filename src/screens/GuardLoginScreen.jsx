import { useState } from 'react'
import { guardLogin } from '../api'
import { errorText, t } from '../strings'
import { Button, ErrorText, Field, Screen, Title } from '../ui'

export default function GuardLoginScreen() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit() {
    setBusy(true)
    setError('')
    try {
      await guardLogin(username.trim(), password)
    } catch (e) {
      setError(errorText(e))
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Title>{t.guardTitle}</Title>
      <Field label={t.username} value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} />
      <Field label={t.password} value={password} onChangeText={setPassword} secureTextEntry onSubmitEditing={submit} />
      <ErrorText>{error}</ErrorText>
      <Button title={t.signIn} onPress={submit} busy={busy} disabled={!username || !password} />
    </Screen>
  )
}
