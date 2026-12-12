import { useCallback, useEffect, useState } from 'react'
import { Alert, Pressable, ScrollView, Share, View } from 'react-native'
import { createInvitation, guestLink, myInvitations, myUnits, revokeInvitation } from '../api'
import { errorText, t } from '../strings'
import { Button, Card, ErrorText, Field, Muted, Title, colors, fonts, Text } from '../ui'

const cairoDate = (offset = 0) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date(Date.now() + offset * 86400000))

export default function InvitationsScreen() {
  const [items, setItems] = useState(null)
  const [units, setUnits] = useState([])
  const [form, setForm] = useState({ guest_name: '', guest_phone: '', starts_on: cairoDate(), ends_on: cairoDate(1), unit_id: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(null) // { name, link } shown once after creating

  const load = useCallback(async () => {
    try {
      setItems(await myInvitations())
    } catch (e) {
      setError(errorText(e))
    }
  }, [])

  useEffect(() => {
    load()
    myUnits()
      .then((u) => {
        setUnits(u)
        if (u.length) setForm((f) => ({ ...f, unit_id: f.unit_id || u[0].id }))
      })
      .catch(() => {})
  }, [load])

  async function create() {
    setBusy(true)
    setError('')
    try {
      const body = { ...form }
      if (!body.guest_phone) delete body.guest_phone
      const r = await createInvitation(body)
      setCreated({ name: form.guest_name, link: guestLink(r.token) })
      setForm((f) => ({ ...f, guest_name: '', guest_phone: '' }))
      load()
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  function share() {
    Share.share({ message: t.shareMessage(created.name, created.link) })
  }

  function revoke(inv) {
    Alert.alert(t.confirmRevoke, inv.guest_name, [
      { text: t.back, style: 'cancel' },
      {
        text: t.revoke,
        style: 'destructive',
        onPress: async () => {
          await revokeInvitation(inv.id)
          load()
        },
      },
    ])
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 24, gap: 16 }}>
      <Title>{t.invitations}</Title>

      {created && (
        <Card>
          <Text style={{ color: colors.text, textAlign: 'left' }}>{t.invitationCreated}</Text>
          <Button title={t.share} onPress={share} />
        </Card>
      )}

      <Card>
        <Text style={styles.cardTitle}>{t.newInvitation}</Text>
        {units.length > 1 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {units.map((u) => (
              <Pressable
                key={u.id}
                onPress={() => setForm({ ...form, unit_id: u.id })}
                style={[styles.chip, form.unit_id === u.id && styles.chipOn]}
              >
                <Text style={{ color: form.unit_id === u.id ? '#fff' : colors.text }}>{u.code}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <Field label={t.guestName} value={form.guest_name} onChangeText={(v) => setForm({ ...form, guest_name: v })} />
        <Field
          label={t.guestPhone}
          value={form.guest_phone}
          onChangeText={(v) => setForm({ ...form, guest_phone: v })}
          keyboardType="phone-pad"
        />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Field label={t.from} value={form.starts_on} onChangeText={(v) => setForm({ ...form, starts_on: v })} style={styles.ltr} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label={t.to} value={form.ends_on} onChangeText={(v) => setForm({ ...form, ends_on: v })} style={styles.ltr} />
          </View>
        </View>
        <ErrorText>{error}</ErrorText>
        <Button title={t.create} onPress={create} busy={busy} disabled={!form.guest_name.trim() || !form.unit_id} />
      </Card>

      {items?.length === 0 && <Muted>{t.noInvitations}</Muted>}
      {items?.map((inv) => (
        <Card key={inv.id}>
          <View style={styles.row}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{inv.guest_name}</Text>
            <Text style={{ color: inv.status === 'active' ? colors.ok : colors.muted }}>{t.statuses[inv.status]}</Text>
          </View>
          <Muted>
            {inv.unit_code}، من {inv.starts_on} إلى {inv.ends_on}
          </Muted>
          {(inv.status === 'active' || inv.status === 'upcoming') && <Button variant="link" title={t.revoke} onPress={() => revoke(inv)} />}
        </Card>
      ))}
    </ScrollView>
  )
}

const styles = {
  cardTitle: { fontSize: 18, fontFamily: fonts.display, textAlign: 'left', color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ltr: { textAlign: 'left', writingDirection: 'ltr' },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 6, borderWidth: 1, borderColor: colors.line, backgroundColor: '#fff' },
  chipOn: { backgroundColor: colors.night, borderColor: colors.night },
}
