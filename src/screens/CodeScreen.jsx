import { useEffect, useState } from 'react'
import { Text } from 'react-native'
import { requestOtp, verifyOtp } from '../api'
import { errorText, t } from '../strings'
import { Button, ErrorText, Field, Muted, Screen, Title } from '../ui'

const RESEND_SECONDS = 60

export default function CodeScreen({ route, navigation }) {
  const { email } = route.params
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [wait, setWait] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (wait <= 0) return
    const id = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(id)
  }, [wait])

  async function submit(value = code) {
    if (value.length !== 6) return
    setBusy(true)
    setError('')
    try {
      await verifyOtp(email, value) // the app switches to the signed-in screens on success
    } catch (e) {
      setError(errorText(e))
      setBusy(false)
    }
  }

  async function resend() {
    setError('')
    try {
      await requestOtp(email)
      setWait(RESEND_SECONDS)
    } catch (e) {
      setError(errorText(e))
    }
  }

  return (
    <Screen>
      <Title>{t.codeTitle}</Title>
      <Muted>
        {t.codeSentTo} <Text style={{ writingDirection: 'ltr' }}>{email}</Text>
      </Muted>
      <Field
        label=""
        value={code}
        onChangeText={(v) => {
          const digits = v.replace(/\D/g, '').slice(0, 6)
          setCode(digits)
          if (digits.length === 6) submit(digits)
        }}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={6}
        autoFocus
        style={{ fontSize: 28, letterSpacing: 10, textAlign: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 12 }}
      />
      <Muted>{t.checkSpam}</Muted>
      <ErrorText>{error}</ErrorText>
      <Button title={busy ? t.verifying : t.verify} onPress={() => submit()} busy={busy} disabled={code.length !== 6} />
      <Button variant="link" title={wait > 0 ? t.resendIn(wait) : t.resend} onPress={resend} disabled={wait > 0} />
      <Button variant="link" title={t.changeEmail} onPress={() => navigation.goBack()} />
    </Screen>
  )
}
