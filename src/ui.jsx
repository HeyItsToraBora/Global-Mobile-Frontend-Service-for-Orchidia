import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

export const colors = {
  bg: '#f6f5f2',
  surface: '#ffffff',
  text: '#1f2328',
  muted: '#6b6f76',
  line: '#e4e2dc',
  brand: '#7a3e8e',
  brandSoft: '#f3eaf6',
  danger: '#b42318',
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
    <Pressable onPress={onPress} disabled={off} style={({ pressed }) => [s.button, (pressed || off) && { opacity: 0.7 }]}>
      {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.buttonText}>{title}</Text>}
    </Pressable>
  )
}

export function Card({ children }) {
  return <View style={s.card}>{children}</View>
}

export function Brand() {
  return (
    <View style={s.brand}>
      <View style={s.mark}>
        <Text style={{ color: '#fff', fontSize: 26 }}>✿</Text>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 24, gap: 16 },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, textAlign: 'left' },
  muted: { color: colors.muted, fontSize: 15, textAlign: 'left' },
  error: { color: colors.danger, fontSize: 14, textAlign: 'left' },
  label: { fontWeight: '600', color: colors.text, textAlign: 'left' },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
    color: colors.text,
  },
  button: { backgroundColor: colors.brand, borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  link: { color: colors.brand, fontSize: 15, textAlign: 'center', paddingVertical: 6 },
  card: { backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 6 },
  brand: { alignItems: 'center', marginTop: 24, marginBottom: 8 },
  mark: { width: 64, height: 64, borderRadius: 16, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' },
})
