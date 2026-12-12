import { useEffect, useState } from 'react'
import { FlatList, Pressable, View } from 'react-native'
import { lookupPeople, manualEntry } from '../api'
import { errorText, t } from '../strings'
import { Button, ErrorText, Field, Muted, colors, Text } from '../ui'

// For when someone can't show a code: find them by name, phone or plate and log the passage with a reason.
export default function GuardLookupScreen({ route, navigation }) {
  const { gate } = route.params
  const [q, setQ] = useState('')
  const [items, setItems] = useState([])
  const [chosen, setChosen] = useState(null)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (q.trim().length < 2) {
      setItems([])
      return
    }
    const id = setTimeout(() => {
      lookupPeople(q.trim())
        .then(setItems)
        .catch((e) => setError(errorText(e)))
    }, 300)
    return () => clearTimeout(id)
  }, [q])

  async function letIn() {
    setBusy(true)
    setError('')
    try {
      await manualEntry({ gate_id: gate, user_id: chosen.user_id, note })
      navigation.goBack()
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  if (chosen) {
    return (
      <View style={styles.screen}>
        <Text style={styles.name}>{chosen.name}</Text>
        <Muted>
          {t.kinds[chosen.role === 'tenant' ? 'tenant' : 'resident']}، {chosen.units.join(', ') || '—'}
        </Muted>
        {chosen.status !== 'active' && <Text style={{ color: colors.danger, fontWeight: '700' }}>{t.reasons.suspended}</Text>}
        <Field label={t.whyManual} value={note} onChangeText={setNote} />
        <ErrorText>{error}</ErrorText>
        <Button title={t.letIn} onPress={letIn} busy={busy} disabled={!note.trim()} />
        <Button variant="link" title={t.back} onPress={() => setChosen(null)} />
      </View>
    )
  }

  return (
    <View style={styles.screen}>
      <Field label={t.searchPerson} value={q} onChangeText={setQ} autoFocus />
      <ErrorText>{error}</ErrorText>
      <FlatList
        data={items}
        keyExtractor={(p) => p.user_id}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => (
          <Pressable onPress={() => setChosen(item)} style={styles.item}>
            <Text style={{ fontSize: 17, fontWeight: '700', color: colors.text, textAlign: 'left' }}>{item.name}</Text>
            <Muted>
              {item.units.join(', ') || '—'}
              {item.plates.length ? `، ${item.plates.join('، ')}` : ''}
            </Muted>
          </Pressable>
        )}
      />
    </View>
  )
}

const styles = {
  screen: { flex: 1, backgroundColor: colors.bg, padding: 20, gap: 12 },
  name: { fontSize: 24, fontWeight: '700', color: colors.text, textAlign: 'left' },
  item: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: colors.line, padding: 14, gap: 4 },
}
