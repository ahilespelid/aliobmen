import { Image } from 'expo-image';
import { type ReactNode, useState } from 'react';
import {
  ActivityIndicator, Alert, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput,
  type TextInputProps, type TextProps, View, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { errorText, type Remote, remote } from './api';
import { openRemote, type Picked, pickImage, pickPdf } from './files';
import { pieces } from './html';
import { useLang } from './i18n';

// Цвета и шрифты те же, что на сайте.
export const C = {
  red: '#b81a20', deep: '#7d0d18', ink: '#32100f', soft: '#76565a', gold: '#ffc933', goldEdge: '#e39a12',
  line: '#ecdad5', mist: '#fdf1ec', bad: '#a3141b', badBg: '#fdeceb', ok: '#17714a', wait: '#8f4a00', white: '#fff',
};
export const F = { text: 'GolosText_400Regular', bold: 'GolosText_600SemiBold', title: 'Unbounded_600SemiBold' };
/** На планшете содержимое не растягивается на весь экран. */
export const WIDTH = 620;

export function Txt({ bold, title, size = 16, color = C.ink, style, ...p }: TextProps & { bold?: boolean; title?: boolean; size?: number; color?: string }) {
  return <Text {...p} style={[{ fontFamily: title ? F.title : bold ? F.bold : F.text, fontSize: size, lineHeight: Math.round(size * 1.4), color }, style]} />;
}

export const Card = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => <View style={[s.card, style]}>{children}</View>;

export function Button({ title, onPress, kind = 'gold', disabled, busy }: {
  title: string; onPress: () => void; kind?: 'gold' | 'plain' | 'quiet'; disabled?: boolean; busy?: boolean;
}) {
  const off = disabled || busy;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: off, busy }} disabled={off} onPress={onPress}
      style={({ pressed }) => [s.button, s[kind], kind === 'gold' && disabled && s.off, pressed && { opacity: 0.75 }]}>
      {busy ? <ActivityIndicator color={C.ink} /> : (
        <Txt bold={kind !== 'quiet'} size={kind === 'quiet' ? 15 : 17} color={kind === 'quiet' ? C.soft : C.ink}
          style={[{ textAlign: 'center' }, kind === 'quiet' && { textDecorationLine: 'underline' }]}>{title}</Txt>
      )}
    </Pressable>
  );
}

export function Notice({ text, bad }: { text: string; bad?: boolean }) {
  return text ? (
    <View accessibilityRole={bad ? 'alert' : undefined} style={[s.notice, bad && { backgroundColor: C.badBg }]}>
      <Html html={text} color={bad ? C.bad : '#5e4300'} />
    </View>
  ) : null;
}

/** Ошибки сервера — обычный текст, но знаки < и & в нём встретиться могут. */
export const plain = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function Html({ html, color }: { html: string; color?: string }) {
  return (
    <Txt color={color} selectable>
      {pieces(html).map((p, i) => (
        <Text key={i} onPress={p.href ? () => openUrl(p.href!) : undefined}
          style={[p.bold && { fontFamily: F.bold }, p.code && s.code, p.href ? { color: C.red, textDecorationLine: 'underline' } : null]}>{p.text}</Text>
      ))}
    </Txt>
  );
}

export const openUrl = (url: string) => void Linking.openURL(url).catch(() => {});

export function Input({ label, hint, ...p }: TextInputProps & { label: string; hint?: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 5 }}>
      <Txt bold size={15}>{label}</Txt>
      <TextInput accessibilityLabel={label} placeholderTextColor="#b39a97" autoCorrect={false} {...p} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={[s.input, focus && { borderColor: C.red }]} />
      {hint ? <Txt size={14} color={C.soft}>{hint}</Txt> : null}
    </View>
  );
}

/** Галочка согласия. Ссылка внутри текста открывает документ и саму галочку не меняет. */
export function Agree({ value, onChange, before, link, after = '', url }: {
  value: boolean; onChange: (v: boolean) => void; before: string; link: string; after?: string; url: string;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: value }} accessibilityLabel={before + link + after}
        hitSlop={12} onPress={() => onChange(!value)} style={[s.box, value && { backgroundColor: C.red, borderColor: C.red }]}>
        {value ? <Text style={s.tick}>✓</Text> : null}
      </Pressable>
      <Txt size={15} style={{ flex: 1 }} onPress={() => onChange(!value)}>
        {before}<Text style={{ color: C.red, textDecorationLine: 'underline' }} onPress={() => openUrl(url)}>{link}</Text>{after}
      </Txt>
    </View>
  );
}

export function Select({ label, value, options, onChange }: {
  label: string; value: number; options: { id: number; name: string }[]; onChange: (id: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={label} style={s.select} onPress={() => setOpen(true)}>
        <Txt bold size={17} style={{ flex: 1 }}>{options.find((o) => o.id === value)?.name ?? ''}</Txt>
        <Txt color={C.soft}>▾</Txt>
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.shade} onPress={() => setOpen(false)} accessibilityLabel={label} />
        <View style={[s.sheet, { paddingBottom: insets.bottom + 12 }]}>
          <Txt title size={18} style={{ padding: 20, paddingBottom: 10 }}>{label}</Txt>
          <ScrollView>
            {options.map((o) => (
              <Pressable key={o.id} accessibilityRole="button" accessibilityState={{ selected: o.id === value }} style={[s.option, o.id === value && { backgroundColor: C.mist }]}
                onPress={() => { setOpen(false); onChange(o.id); }}>
                <Txt bold={o.id === value} size={17} style={{ flex: 1 }}>{o.name}</Txt>
                {o.id === value ? <Txt color={C.red}>✓</Txt> : null}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

/** Выбор файла: картинка из галереи и, если можно, PDF. */
export function Attach({ value, onChange, pdf, title }: { value: Picked | null; onChange: (f: Picked | null) => void; pdf?: boolean; title: string }) {
  const { t } = useLang();
  const [error, setError] = useState('');
  const pick = async (from: typeof pickImage) => {
    setError('');
    try {
      const f = await from(t);
      if (f) onChange(f);
    } catch (e) {
      setError(errorText(e));
    }
  };
  return (
    <View style={{ gap: 8 }}>
      {value ? (
        <View style={s.file}>
          {value.image ? <Image source={{ uri: value.uri }} style={s.thumb} contentFit="cover" /> : null}
          <Txt size={15} numberOfLines={1} style={{ flex: 1 }}>{value.name}</Txt>
          <Pressable accessibilityRole="button" hitSlop={10} onPress={() => onChange(null)}><Txt size={15} color={C.red}>{t('remove')}</Txt></Pressable>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}><Button kind="plain" title={pdf ? t('photo') : title} onPress={() => pick(pickImage)} /></View>
          {pdf ? <Button kind="plain" title="PDF" onPress={() => pick(pickPdf)} /> : null}
        </View>
      )}
      <Notice bad text={plain(error)} />
    </View>
  );
}

/** Картинка или файл с сервера. По касанию открывается целиком. */
export function RemoteFile({ file, width = 240 }: { file: Remote; width?: number }) {
  const { t } = useLang();
  const [ratio, setRatio] = useState(1);
  const [busy, setBusy] = useState(false);
  const open = async () => {
    if (busy) return;
    setBusy(true);
    await openRemote(file.url, t).catch((e) => Alert.alert(errorText(e)));
    setBusy(false);
  };
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={file.label ?? t('openFile')} onPress={open} style={{ alignSelf: 'flex-start', opacity: busy ? 0.6 : 1 }}>
      {file.image ? (
        // Чеки и QR-коды не оставляем на диске телефона.
        <Image source={remote(file.url)} cachePolicy="memory" contentFit="contain" style={{ width, aspectRatio: ratio, borderRadius: 10, backgroundColor: C.mist }}
          onLoad={(e) => setRatio(Math.max(0.5, e.source.width / e.source.height))} />
      ) : <Txt color={C.red} style={{ textDecorationLine: 'underline' }}>{file.label ?? t('openFile')}</Txt>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.white, borderRadius: 20, padding: 20, gap: 14, width: '100%', maxWidth: WIDTH, alignSelf: 'center' },
  button: { minHeight: 52, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 18, justifyContent: 'center' },
  gold: { backgroundColor: C.gold, borderBottomWidth: 3, borderColor: C.goldEdge },
  plain: { backgroundColor: C.mist },
  quiet: { minHeight: 44, paddingVertical: 8 },
  off: { backgroundColor: '#dfe5e8', borderColor: '#dfe5e8' },
  notice: { backgroundColor: '#fff4d6', borderRadius: 10, paddingVertical: 11, paddingHorizontal: 14 },
  code: { fontFamily: F.bold, fontSize: 19, backgroundColor: C.mist },
  input: { fontFamily: F.text, fontSize: 17, color: C.ink, borderWidth: 1.5, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, minHeight: 48 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  tick: { color: C.white, fontSize: 15, lineHeight: 19, fontWeight: '700' },
  select: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.mist, borderRadius: 10, paddingHorizontal: 12, minHeight: 48 },
  shade: { flex: 1, backgroundColor: '#32100f88' },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '70%', width: '100%', maxWidth: WIDTH, alignSelf: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, minHeight: 52 },
  file: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderColor: C.line, borderRadius: 12, padding: 8, paddingRight: 14, minHeight: 56 },
  thumb: { width: 44, height: 44, borderRadius: 8 },
});
