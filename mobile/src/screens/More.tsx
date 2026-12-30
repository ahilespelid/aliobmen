import Constants from 'expo-constants';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { page } from '../Contacts';
import { LANGS, useLang } from '../i18n';
import { Button, C, Card, openUrl, Txt } from '../ui';

export function More({ bot }: { bot: string }) {
  const { t, lang, setLang } = useLang();
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Card>
        <Txt title size={18}>{t('language')}</Txt>
        {LANGS.map(([code, name]) => (
          <Pressable key={code} accessibilityRole="radio" accessibilityState={{ checked: code === lang }} onPress={() => setLang(code)} style={[st.row, code === lang && { borderColor: C.red, backgroundColor: C.mist }]}>
            <Txt bold={code === lang} size={17} style={{ flex: 1 }}>{name}</Txt>
            {code === lang ? <Txt color={C.red}>✓</Txt> : null}
          </Pressable>
        ))}
      </Card>
      <Card>
        <Txt title size={18}>{t('documents')}</Txt>
        <Button kind="plain" title={t('offerTitle')} onPress={() => openUrl(page('offer', lang))} />
        <Button kind="plain" title={t('consentTitle')} onPress={() => openUrl(page('consent', lang))} />
      </Card>
      {bot ? <Card><Button title={t('bot')} onPress={() => openUrl(`https://t.me/${bot}`)} /></Card> : null}
      <Txt size={13} color="#f6d9d3" style={{ textAlign: 'center' }}>{t('trademark')}{'\n'}{t('version', Constants.expoConfig?.version ?? '')}</Txt>
    </ScrollView>
  );
}

const st = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', minHeight: 50, borderWidth: 1.5, borderColor: C.line, borderRadius: 12, paddingHorizontal: 14 } });
