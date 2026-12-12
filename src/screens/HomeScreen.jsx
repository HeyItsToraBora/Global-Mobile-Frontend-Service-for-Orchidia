import { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, AppState, RefreshControl, ScrollView, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { logout, myPass, myUnits } from '../api'
import { t } from '../strings'
import { Button, Card, Muted, Row, SectionTitle, Text, colors, fonts } from '../ui'

const REFRESH_S = 45 // passes last 60 s; fetch a new one well before

// Resident home: the access card first, then their units and the two things they come back for.
export default function HomeScreen({ navigation, route }) {
  const user = route.params.user
  const [units, setUnits] = useState(null)
  const [failed, setFailed] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const isOwner = user.role === 'owner' || user.role === 'family'

  const loadUnits = useCallback(async () => {
    setFailed(false)
    try {
      setUnits(await myUnits())
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    loadUnits()
  }, [loadUnits])

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 20, gap: 14 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true)
            await loadUnits()
            setRefreshing(false)
          }}
        />
      }
    >
      <AccessCard user={user} units={units} />

      <Card style={{ paddingVertical: 0 }}>
        <Row label={t.invitations} onPress={() => navigation.navigate('Invitations')} last={!isOwner} />
        {isOwner && <Row label={t.myDues} onPress={() => navigation.navigate('Dues')} last />}
      </Card>

      {user.role !== 'tenant' && (
        <>
          <SectionTitle>{units && units.length > 1 ? t.myUnits : t.myUnit}</SectionTitle>
          {units === null && !failed && <ActivityIndicator color={colors.sea} />}
          {failed && (
            <Card>
              <Muted>{t.loadFailed}</Muted>
              <Button variant="link" title={t.retry} onPress={loadUnits} />
            </Card>
          )}
          {units?.length === 0 && (
            <Card>
              <Muted>{t.noUnits}</Muted>
            </Card>
          )}
          {units?.map((u) => (
            <Card key={u.id} style={{ paddingVertical: 4 }}>
              <View style={styles.unitHead}>
                <Text style={styles.unitCode}>{u.code}</Text>
                <Text style={{ color: colors.muted }}>
                  {t.types[u.unit_type]}، {t.modelLabel} {u.model}
                </Text>
              </View>
              {u.members.map((m, i) => (
                <Row
                  key={m.user_id}
                  label={m.full_name}
                  detail={t.relations[m.relation]}
                  last={i === u.members.length - 1 && u.vehicles.length === 0}
                />
              ))}
              {u.vehicles.map((v, i) => (
                <Row
                  key={v.id}
                  label={v.plate}
                  strong
                  detail={[v.make_model, v.color].filter(Boolean).join('، ')}
                  last={i === u.vehicles.length - 1}
                />
              ))}
            </Card>
          ))}
        </>
      )}

      <Button variant="link" title={t.signOut} onPress={() => logout()} />
    </ScrollView>
  )
}

// The pass, drawn like the plastic card a village would hand out: night-sea card, orchid edge,
// holder's name, and the QR on a white panel. It refreshes itself and says when.
function AccessCard({ user, units }) {
  const [pass, setPass] = useState(null)
  const [error, setError] = useState(false)
  const [left, setLeft] = useState(REFRESH_S)
  const loading = useRef(false)

  const load = useCallback(async () => {
    if (loading.current) return
    loading.current = true
    try {
      setPass(await myPass())
      setError(false)
      setLeft(REFRESH_S)
    } catch {
      setError(true)
    } finally {
      loading.current = false
    }
  }, [])

  useEffect(() => {
    load()
    const tick = setInterval(() => setLeft((s) => (s <= 1 ? 0 : s - 1)), 1000)
    const sub = AppState.addEventListener('change', (st) => st === 'active' && load())
    return () => {
      clearInterval(tick)
      sub.remove()
    }
  }, [load])

  useEffect(() => {
    if (left === 0) load()
  }, [left, load])

  const unitCodes = pass?.access?.units?.length ? pass.access.units : (units ?? []).map((u) => u.code)

  return (
    <View style={styles.card}>
      <View style={styles.cardEdge} />
      <View style={styles.cardTop}>
        <Text style={styles.cardVillage}>أوركيديا</Text>
        <Text style={styles.cardKind}>{t.roles[user.role] ?? user.role}</Text>
      </View>
      <Text style={styles.cardName}>{user.full_name}</Text>
      {unitCodes.length > 0 && <Text style={styles.cardUnits}>{unitCodes.join('  ')}</Text>}

      <View style={styles.qrPanel}>
        {!pass && !error && <ActivityIndicator color={colors.sea} />}
        {error && <Text style={{ color: colors.muted, textAlign: 'center' }}>{t.passUnavailable}</Text>}
        {pass?.qr && <QRCode value={pass.qr} size={208} color={colors.night} backgroundColor="#fff" />}
        {pass && !pass.qr && (
          <View style={{ alignItems: 'center', gap: 6, paddingHorizontal: 12 }}>
            <Text style={{ color: colors.danger, fontWeight: '600', fontSize: 16 }}>{t.passRefused}</Text>
            <Text style={{ color: colors.muted, textAlign: 'center' }}>{t.reasons[pass.access.reason] ?? pass.access.reason}</Text>
          </View>
        )}
      </View>

      <Text style={styles.cardFoot}>
        {error ? t.retryHint : pass?.qr ? t.passRenewsIn(left) : ''}
        {pass?.access?.valid_to ? `  ${t.validUntil(pass.access.valid_to)}` : ''}
      </Text>
      {error && <Button variant="link" title={t.retry} onPress={load} />}
    </View>
  )
}

const styles = {
  card: {
    backgroundColor: colors.night,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 16,
    overflow: 'hidden',
  },
  cardEdge: { position: 'absolute', top: 0, left: 0, right: 0, height: 5, backgroundColor: colors.orchid },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  cardVillage: { fontFamily: fonts.displayBold, fontSize: 18, color: '#fff' },
  cardKind: { color: '#9FB2B8', fontSize: 14 },
  cardName: { fontFamily: fonts.display, fontSize: 24, color: '#fff', marginTop: 14, textAlign: 'left' },
  cardUnits: { color: '#9FD6DC', fontSize: 15, marginTop: 2, textAlign: 'left', writingDirection: 'ltr' },
  qrPanel: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginTop: 16,
    minHeight: 236,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  cardFoot: { color: '#9FB2B8', fontSize: 13, marginTop: 12, textAlign: 'center' },
  unitHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 10, paddingBottom: 4 },
  unitCode: { fontFamily: fonts.display, fontSize: 20, writingDirection: 'ltr' },
}
