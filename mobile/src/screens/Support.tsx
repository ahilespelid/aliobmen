import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, TextInput, View } from 'react-native';

import { api, type Chat, errorText, formData } from '../api';
import { Contacts } from '../Contacts';
import type { Picked } from '../files';
import { usePoll } from '../hooks';
import { useLang } from '../i18n';
import { Attach, Button, C, Card, F, Notice, plain, RemoteFile, Txt, WIDTH } from '../ui';

export function Support({ onRead }: { onRead: () => void }) {
  const { t, lang } = useLang();
  const [chat, setChat] = useState<Chat | null>(null);
  const [text, setText] = useState('');
  const [file, setFile] = useState<Picked | null>(null);
  const [attach, setAttach] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const log = useRef<ScrollViewInstance>(null);

  const load = useCallback(async () => {
    setChat(await api<Chat>('/support?seen=1'));
    onRead();
  }, [onRead]);
  const retry = useCallback(() => load().then(() => setError(''), (e) => setError(errorText(e))), [load]);
  useEffect(() => { void retry(); }, [retry, lang]);
  usePoll(load, 5);

  async function send() {
    if (!text.trim() && !file) return;
    setBusy(true);
    setError('');
    try {
      await api('/support', formData({ text, file: file?.blob }));
      setText('');
      setFile(null);
      setAttach(false);
      await load().catch(() => {});
    } catch (e) {
      setError(errorText(e));
    }
    setBusy(false);
  }

  const last = chat?.messages.at(-1)?.id;
  useEffect(() => {
    // Ждём, пока новое сообщение займёт своё место.
    const timer = setTimeout(() => log.current?.scrollToEnd({ animated: true }), 100);
    return () => clearTimeout(timer);
  }, [last]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={log} contentContainerStyle={{ padding: 16, gap: 10 }} keyboardShouldPersistTaps="handled">
        <Card style={{ padding: 16 }}><Txt color={C.soft}>{t('supportHint')}</Txt></Card>
        {chat?.messages.map((m) => (
          <View key={m.id} style={[st.say, m.mine ? st.mine : st.theirs]}>
            {m.text ? <Txt selectable>{m.text}</Txt> : null}
            {m.file ? <RemoteFile file={m.file} width={200} /> : null}
            <Txt size={13} color={C.soft}>{m.mine ? t('you') : t('operator')}, {m.time}</Txt>
          </View>
        ))}
        {chat?.ask.length ? <Contacts ask={chat.ask} title={t('contactsSupport')} /> : null}
      </ScrollView>
      <View style={st.write}>
        <View style={{ width: '100%', maxWidth: WIDTH, alignSelf: 'center', gap: 8 }}>
          <Notice bad text={plain(error)} />
          {attach || file ? <Attach pdf title={t('photo')} value={file} onChange={setFile} /> : null}
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <Pressable accessibilityRole="button" accessibilityLabel={t('attach')} style={st.plus} onPress={() => setAttach(!attach)}><Txt size={24} color={C.red}>{attach ? '×' : '+'}</Txt></Pressable>
            <TextInput style={st.input} multiline value={text} maxLength={3000} placeholder={t('message')} placeholderTextColor="#b39a97" accessibilityLabel={t('message')} onChangeText={(v) => { setError(''); setText(v); }} />
            <Button title={t('send')} busy={busy} disabled={!text.trim() && !file} onPress={send} />
          </View>
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  say: { borderRadius: 16, padding: 12, gap: 4, maxWidth: '86%' },
  mine: { alignSelf: 'flex-end', backgroundColor: '#ffe9ad', borderTopRightRadius: 4 },
  theirs: { alignSelf: 'flex-start', backgroundColor: C.white, borderTopLeftRadius: 4 },
  write: { backgroundColor: C.white, padding: 10 },
  plus: { width: 44, height: 52, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, fontFamily: F.text, fontSize: 16, color: C.ink, backgroundColor: C.mist, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 14, minHeight: 52, maxHeight: 140 },
});
