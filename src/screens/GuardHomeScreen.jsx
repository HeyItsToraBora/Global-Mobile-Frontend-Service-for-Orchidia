import { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Pressable, View } from 'react-native'
import { CameraView, useCameraPermissions } from 'expo-camera'
import * as SecureStore from 'expo-secure-store'
import { gates as loadGates, logout, scanCode } from '../api'
import { errorText, t } from '../strings'
import { Button, Muted, colors, fonts, Text } from '../ui'

const GATE_KEY = 'orchidia.gate'
const RESULT_MS = 4000

// Guard mode: pick the gate once, then scan. Each scan shows a big green or red result.
export default function GuardHomeScreen({ navigation, route }) {
  const user = route.params.user
  const [gateList, setGateList] = useState([])
  const [gate, setGate] = useState(null)
  const [permission, requestPermission] = useCameraPermissions()
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lastCode = useRef({ code: '', at: 0 })
  const hideTimer = useRef(null)

  useEffect(() => {
    loadGates()
      .then(setGateList)
      .catch((e) => setError(errorText(e)))
    SecureStore.getItemAsync(GATE_KEY)
      .then((v) => v && setGate(Number(v)))
      .catch(() => {})
  }, [])

  function chooseGate(id) {
    setGate(id)
    SecureStore.setItemAsync(GATE_KEY, String(id)).catch(() => {})
  }

  const onScan = useCallback(
    async ({ data }) => {
      const now = Date.now()
      // The camera reports the same code many times a second; handle it once.
      if (busy || result || (data === lastCode.current.code && now - lastCode.current.at < 5000)) return
      lastCode.current = { code: data, at: now }
      setBusy(true)
      setError('')
      try {
        const r = await scanCode(data, gate)
        setResult(r.result)
        clearTimeout(hideTimer.current)
        hideTimer.current = setTimeout(() => setResult(null), RESULT_MS)
      } catch (e) {
        setError(errorText(e))
      } finally {
        setBusy(false)
      }
    },
    [busy, result, gate],
  )

  const current = gateList.find((g) => g.id === gate)

  if (!gate || !current) {
    return (
      <View style={styles.screen}>
        <Text style={styles.heading}>{t.chooseGate}</Text>
        <Muted>{user.full_name}</Muted>
        {gateList.length === 0 && !error && <ActivityIndicator color={colors.brand} />}
        {gateList.map((g) => (
          <Pressable key={g.id} onPress={() => chooseGate(g.id)} style={styles.gateBtn}>
            <Text style={styles.gateText}>{g.name}</Text>
            <Text style={{ color: colors.muted }}>{g.direction === 'in' ? t.entry : t.exit}</Text>
          </Pressable>
        ))}
        <Text style={{ color: colors.danger }}>{error}</Text>
        <Button variant="link" title={t.signOut} onPress={() => logout()} />
      </View>
    )
  }

  if (!permission) return <View style={styles.screen} />
  if (!permission.granted) {
    return (
      <View style={styles.screen}>
        <Text style={styles.heading}>{t.cameraNeeded}</Text>
        <Button title={t.allowCamera} onPress={requestPermission} />
        <Button variant="link" title={t.manualLookup} onPress={() => navigation.navigate('Lookup', { gate })} />
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={result ? undefined : onScan}
      />

      <View style={styles.topBar}>
        <Text style={styles.topText}>{current.name}</Text>
        {busy && <ActivityIndicator color="#fff" />}
      </View>

      <View style={styles.frame} pointerEvents="none" />

      <View style={styles.bottomBar}>
        {!!error && <Text style={{ color: '#ffb4a8', textAlign: 'center' }}>{error}</Text>}
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          <Button variant="link" title={t.manualLookup} onPress={() => navigation.navigate('Lookup', { gate })} />
          <Button variant="link" title={t.changeGate} onPress={() => setGate(null)} />
          <Button variant="link" title={t.signOut} onPress={() => logout()} />
        </View>
      </View>

      {result && <ResultOverlay result={result} onDismiss={() => setResult(null)} />}
    </View>
  )
}

function ResultOverlay({ result, onDismiss }) {
  const ok = result.allowed
  return (
    <Pressable onPress={onDismiss} style={[styles.overlay, { backgroundColor: ok ? colors.ok : colors.danger }]}>
      <Text style={styles.bigMark}>{ok ? '✓' : '✕'}</Text>
      <Text style={styles.resultTitle}>{ok ? t.allowedTitle : t.refusedTitle}</Text>
      {!ok && <Text style={styles.reason}>{t.reasons[result.reason] ?? result.reason}</Text>}
      {!!result.name && <Text style={styles.name}>{result.name}</Text>}
      <Text style={styles.meta}>
        {t.kinds[result.kind] ?? result.kind}
        {result.units?.length ? `، ${result.units.join(', ')}` : ''}
      </Text>
      {!!result.host_name && (
        <Text style={styles.meta}>
          {t.invitedBy} {result.host_name}
        </Text>
      )}
      <Text style={[styles.meta, { marginTop: 24, opacity: 0.8 }]}>{t.tapToContinue}</Text>
    </Pressable>
  )
}

const styles = {
  screen: { flex: 1, backgroundColor: colors.bg, padding: 24, gap: 16, justifyContent: 'center' },
  heading: { fontSize: 22, fontFamily: fonts.display, color: colors.text, textAlign: 'center' },
  gateBtn: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 22,
    alignItems: 'center',
    gap: 4,
  },
  gateText: { fontSize: 22, fontFamily: fonts.display, color: colors.night },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.55)',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  topText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  frame: {
    position: 'absolute',
    top: '28%',
    left: '15%',
    right: '15%',
    aspectRatio: 1,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.8)',
    borderRadius: 18,
  },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 12, backgroundColor: 'rgba(255,255,255,0.92)', gap: 6 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', padding: 24 },
  bigMark: { fontSize: 120, color: '#fff', fontWeight: '700' },
  resultTitle: { fontSize: 40, color: '#fff', fontFamily: fonts.displayBold },
  reason: { fontSize: 22, color: '#fff', marginTop: 8, textAlign: 'center' },
  name: { fontSize: 28, color: '#fff', fontFamily: fonts.display, marginTop: 20, textAlign: 'center' },
  meta: { fontSize: 18, color: '#fff', marginTop: 6, textAlign: 'center' },
}
