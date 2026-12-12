import { ActivityIndicator, Pressable, Text as RNText, TextInput, View, StyleSheet } from 'react-native'

// North Coast palette, shared with the admin portal.
export const colors = {
  night: '#10293B',
  night2: '#1A3A50',
  sea: '#0F6E7A',
  seaWash: '#E3F0F0',
  limestone: '#F2F5F4',
  bg: '#F2F5F4',
  surface: '#FFFFFF',
  text: '#10293B',
  muted: '#5D6F75',
  line: '#D8E0DF',
  orchid: '#A3245D',
  brand: '#0F6E7A',
  brandSoft: '#E3F0F0',
  ok: '#2E7D4F',
  danger: '#B3261E',
}

// Custom fonts need one family per weight; Android ignores fontWeight on them.
export const fonts = {
  body: 'IBMPlexSansArabic_400Regular',
  medium: 'IBMPlexSansArabic_500Medium',
  semibold: 'IBMPlexSansArabic_600SemiBold',
  display: 'Alexandria_600SemiBold',
  displayBold: 'Alexandria_700Bold',
}

const familyForWeight = (w) => {
  const n = Number(w === 'bold' ? 700 : (w ?? 400))
  if (n >= 700) return fonts.semibold
  if (n >= 500) return fonts.medium
  return fonts.body
}

// Text with the app's typeface. A fontWeight in the style picks the matching family.
export function Text({ style, ...props }) {
  const flat = StyleSheet.flatten(style) ?? {}
  const { fontWeight, ...rest } = flat
  return <RNText {...props} style={[{ fontFamily: rest.fontFamily ?? familyForWeight(fontWeight), color: colors.text }, rest]} />
}

export function Screen({ children }) {
  return <View style={s.screen}>{children}</View>
}

export function Title({ children }) {
  return <Text style={s.title}>{children}</Text>
}

export function Muted({ children }) {
  return <Text style={s.muted}>{children}</Text>
}

export function ErrorText({ children }) {
  return children ? <Text style={s.error}>{children}</Text> : null
}

export function Field({ label, style, ...props }) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <TextInput placeholderTextColor={colors.muted} style={[s.input, style]} {...props} />
    </View>
  )
}

export function Button({ title, onPress, busy, variant = 'primary', disabled }) {
  const off = disabled || busy
  if (variant === 'link') {
    return (
      <Pressable onPress={onPress} disabled={off} hitSlop={8}>
        <Text style={[s.link, off && { opacity: 0.5 }]}>{title}</Text>
      </Pressable>
    )
  }
  return (
    <Pressable onPress={onPress} disabled={off} style={({ pressed }) => [s.button, (pressed || off) && { opacity: 0.65 }]}>
      {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.buttonText}>{title}</Text>}
    </Pressable>
  )
}

// A flat white sheet. Lists inside it use Row, separated by hairlines.
export function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>
}

// One line in a list: label at the start, detail at the end, optional tap.
export function Row({ label, detail, onPress, last, strong }) {
  const body = (
    <View style={[s.row, !last && s.rowLine]}>
      <Text style={[s.rowLabel, strong && { fontWeight: '600' }]}>{label}</Text>
      {detail ? <Text style={s.rowDetail}>{detail}</Text> : null}
      {onPress ? <Text style={s.chevron}>‹</Text> : null}
    </View>
  )
  return onPress ? (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { backgroundColor: colors.seaWash }}>
      {body}
    </Pressable>
  ) : (
    body
  )
}

export function SectionTitle({ children }) {
  return <Text style={s.section}>{children}</Text>
}

// The village wordmark: Alexandria, with a short orchid underline.
export function Brand({ light, size = 34 }) {
  return (
    <View style={{ alignItems: 'flex-start', marginTop: 24, marginBottom: 8 }}>
      <Text style={{ fontFamily: fonts.displayBold, fontSize: size, color: light ? '#fff' : colors.night }}>أوركيديا</Text>
      <View style={{ width: 28, height: 3, borderRadius: 2, backgroundColor: colors.orchid, marginTop: 4 }} />
    </View>
  )
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 24, gap: 16 },
  title: { fontFamily: fonts.display, fontSize: 26, color: colors.text, textAlign: 'left' },
  section: { fontFamily: fonts.display, fontSize: 16, color: colors.text, textAlign: 'left', marginTop: 12 },
  muted: { color: colors.muted, fontSize: 15, textAlign: 'left', lineHeight: 24 },
  error: { color: colors.danger, fontSize: 14, textAlign: 'left' },
  label: { fontWeight: '500', color: colors.text, textAlign: 'left' },
  input: {
    fontFamily: fonts.body,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#B9C6C5',
    borderRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 17,
    color: colors.text,
  },
  button: { backgroundColor: colors.sea, borderRadius: 6, paddingVertical: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '500' },
  link: { color: colors.sea, fontSize: 15, textAlign: 'center', paddingVertical: 6, textDecorationLine: 'underline' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 6,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  rowLine: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  rowLabel: { flex: 1, fontSize: 16, textAlign: 'left' },
  rowDetail: { color: colors.muted, fontSize: 14 },
  chevron: { color: colors.muted, fontSize: 22, lineHeight: 22 },
})
