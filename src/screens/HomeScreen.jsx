import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from 'react-native'
import { logout, myUnits } from '../api'
import { t } from '../strings'
import { Button, Card, Muted, Title, colors } from '../ui'

// Resident home: the pass placeholder (phase 3), their units with family and cars, and what's coming.
export default function HomeScreen({ user }) {
  const [units, setUnits] = useState(null)
  const [failed, setFailed] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      setUnits(await myUnits())
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const soon = [t.myDues, t.invitations]

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 24, gap: 16 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true)
            await load()
            setRefreshing(false)
          }}
        />
      }
    >
      <Title>
        {t.hello} {user.full_name}
      </Title>
      <Muted>{t.roles[user.role] ?? user.role}</Muted>

      <Card>
        <Text style={styles.cardTitle}>{t.myPass}</Text>
        <View style={styles.qrPlaceholder}>
          <Text style={{ fontSize: 48, color: colors.line }}>▦</Text>
        </View>
        <Muted>{t.myPassSoon}</Muted>
      </Card>

      <Text style={styles.section}>{units && units.length > 1 ? t.myUnits : t.myUnit}</Text>
      {units === null && !failed && <ActivityIndicator color={colors.brand} />}
      {failed && (
        <Card>
          <Muted>{t.loadFailed}</Muted>
          <Button variant="link" title={t.retry} onPress={load} />
        </Card>
      )}
      {units?.length === 0 && (
        <Card>
          <Muted>{t.noUnits}</Muted>
        </Card>
      )}
      {units?.map((u) => (
        <Card key={u.id}>
          <View style={styles.row}>
            <Text style={styles.cardTitle}>
              {t.unitLabel} <Text style={{ writingDirection: 'ltr' }}>{u.code}</Text>
            </Text>
            <Text style={{ color: colors.muted }}>
              {t.types[u.unit_type]} · {t.modelLabel} {u.model}
            </Text>
          </View>

          <Text style={styles.sub}>{t.family}</Text>
          {u.members.map((m) => (
            <View key={m.user_id} style={styles.row}>
              <Text style={styles.text}>{m.full_name}</Text>
              <Text style={{ color: colors.muted }}>{t.relations[m.relation]}</Text>
            </View>
          ))}

          <Text style={styles.sub}>{t.cars}</Text>
          {u.vehicles.length === 0 && <Muted>{t.noCars}</Muted>}
          {u.vehicles.map((v) => (
            <View key={v.id} style={styles.row}>
              <Text style={[styles.text, { fontWeight: '700' }]}>{v.plate}</Text>
              <Text style={{ color: colors.muted }}>{[v.make_model, v.color].filter(Boolean).join(' · ')}</Text>
            </View>
          ))}
        </Card>
      ))}

      {soon.map((label) => (
        <Card key={label}>
          <View style={styles.row}>
            <Text style={styles.text}>{label}</Text>
            <Text style={{ color: colors.brand }}>{t.comingSoon}</Text>
          </View>
        </Card>
      ))}

      <Button variant="link" title={t.signOut} onPress={() => logout()} />
    </ScrollView>
  )
}

const styles = {
  cardTitle: { fontSize: 18, fontWeight: '700', textAlign: 'left', color: colors.text },
  section: { fontSize: 16, fontWeight: '700', color: colors.muted, textAlign: 'left', marginTop: 8 },
  sub: { fontWeight: '600', color: colors.muted, marginTop: 10, textAlign: 'left' },
  text: { fontSize: 16, color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  qrPlaceholder: {
    height: 200,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
}
