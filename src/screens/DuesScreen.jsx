import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native'
import * as WebBrowser from 'expo-web-browser'
import { myInvoices, payInvoice } from '../api'
import { errorText, t } from '../strings'
import { Button, Card, ErrorText, Muted, Title, colors, fonts, Text } from '../ui'

const egp = (p) => (p / 100).toLocaleString('ar-EG')

// Owner's maintenance fees. Paying opens Paymob's checkout (or the test checkout in development).
export default function DuesScreen() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [paying, setPaying] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    try {
      setData(await myInvoices())
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function pay(inv) {
    setPaying(inv.id)
    setError('')
    try {
      const r = await payInvoice(inv.id)
      await WebBrowser.openBrowserAsync(r.checkout_url)
      await load() // the payment callback has usually arrived by the time the browser closes
    } catch (e) {
      setError(errorText(e))
    } finally {
      setPaying('')
    }
  }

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
      <Title>{t.myDues}</Title>
      <ErrorText>{error}</ErrorText>
      {!data && !error && <ActivityIndicator color={colors.brand} />}
      {data && !data.online_payments && <Muted>{t.onlineNotReady}</Muted>}
      {data?.items.length === 0 && <Muted>{t.noInvoices}</Muted>}
      {data?.items.map((inv) => (
        <Card key={inv.id}>
          <View style={styles.row}>
            <Text style={styles.title}>{t.invoice(inv.year)}</Text>
            <Text style={{ color: colors.muted, writingDirection: 'ltr' }}>{inv.unit_code}</Text>
          </View>
          <Text style={[styles.amount, inv.overdue && { color: colors.danger }]}>
            {egp(inv.total_piasters)} {t.egp}
          </Text>
          {inv.status === 'unpaid' ? (
            <>
              <Muted>{t.dueBy(inv.due_on)}</Muted>
              {inv.fine_piasters > 0 && <Muted>{t.fineIncluded(egp(inv.fine_piasters))}</Muted>}
              {data.online_payments && (
                <Button
                  title={paying === inv.id ? t.paying : t.pay}
                  onPress={() => pay(inv)}
                  busy={paying === inv.id}
                  disabled={!!paying}
                />
              )}
            </>
          ) : (
            <Text style={{ color: colors.ok, fontWeight: '600', textAlign: 'left' }}>
              {t.paid}
              {inv.receipt_no ? `، ${t.receiptNo(inv.receipt_no)}` : ''}
            </Text>
          )}
        </Card>
      ))}
    </ScrollView>
  )
}

const styles = {
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  amount: { fontSize: 28, fontFamily: fonts.display, color: colors.text, textAlign: 'left', marginVertical: 4 },
}
