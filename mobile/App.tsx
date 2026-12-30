import { GolosText_400Regular, GolosText_600SemiBold } from '@expo-google-fonts/golos-text';
import { Unbounded_600SemiBold } from '@expo-google-fonts/unbounded';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, BackHandler, KeyboardAvoidingView, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { api, errorText, restore, speak, type Start } from './src/api';
import { usePoll } from './src/hooks';
import { isLang, type Lang, LangContext, phoneLang, translate, type T, useLang } from './src/i18n';
import { Exchange } from './src/screens/Exchange';
import { More } from './src/screens/More';
import { Order } from './src/screens/Order';
import { Orders } from './src/screens/Orders';
import { Support } from './src/screens/Support';
import { load, save } from './src/storage';
import { Button, C, Card, Notice, plain, Txt } from './src/ui';

const TABS = ['exchange', 'orders', 'support', 'more'] as const;
type Tab = (typeof TABS)[number];
const NAMES = { exchange: 'tabExchange', orders: 'tabOrders', support: 'tabSupport', more: 'tabMore' } as const;

export default function App() {
  const [fonts, fontError] = useFonts({ GolosText_400Regular, GolosText_600SemiBold, Unbounded_600SemiBold });
  const [lang, setLangState] = useState<Lang | null>(null);

  const setLang = useCallback((l: Lang) => {
    speak(l);
    setLangState(l);
  }, []);
  useEffect(() => {
    void (async () => {
      const [saved] = await Promise.all([load('lang'), restore()]);
      setLang(isLang(saved) ? saved : phoneLang());
    })();
  }, [setLang]);

  const context = useMemo(() => lang && {
    lang, t: ((key, x) => translate(lang, key, x)) as T,
    setLang: (l: Lang) => {
      setLang(l);
      void save('lang', l);
    },
  }, [lang, setLang]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {context && (fonts || fontError) ? <LangContext value={context}><Main /></LangContext> : <View style={{ flex: 1, backgroundColor: C.deep }} />}
    </SafeAreaProvider>
  );
}

function Main() {
  const { t, lang } = useLang();
  const [tab, setTab] = useState<Tab>('exchange');
  const [order, setOrder] = useState<string | null>(null);
  const [start, setStart] = useState<Start | null>(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setStart(await api<Start>('/start'));
    setError('');
  }, []);
  const retry = useCallback(() => {
    setError('');
    return reload().catch((e) => setError(errorText(e)));
  }, [reload]);
  useEffect(() => { void retry(); }, [retry, lang]);
  usePoll(reload, 30);
  const onRead = useCallback(() => setStart((s) => (s && s.unread ? { ...s, unread: 0 } : s)), []);

  useEffect(() => {
    // «Назад» на Android: из заявки в список, со вкладки на обмен, оттуда — выход.
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tab === 'orders' && order) setOrder(null);
      else if (tab !== 'exchange') setTab('exchange');
      else return false;
      return true;
    });
    return () => back.remove();
  }, [tab, order]);

  const openOrder = (token: string) => {
    setOrder(token);
    setTab('orders');
    void reload().catch(() => {});
  };
  const number = start?.orders.find((o) => o.token === order)?.number;
  const inOrder = tab === 'orders' && order;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.deep }}>
      <View style={st.top}>
        {inOrder ? <Pressable accessibilityRole="button" accessibilityLabel={t('back')} hitSlop={14} onPress={() => setOrder(null)}><Txt size={26} color={C.white}>‹</Txt></Pressable> : null}
        <Txt title size={18} color={C.white} accessibilityRole="header">{inOrder ? (number ? t('order', number) : '') : tab === 'exchange' ? start?.name ?? 'Aliobmen' : t(NAMES[tab])}</Txt>
      </View>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: C.red }}>
        {!start ? (
          <View style={{ padding: 16 }}>
            {error ? <Card><Notice bad text={plain(error)} /><Button title={t('retry')} onPress={retry} /></Card> : <ActivityIndicator color={C.gold} size="large" style={{ marginTop: 80 }} />}
          </View>
        ) : (
          <>
            {/* Обмен остаётся в памяти, чтобы набранное не пропало при переходе на другую вкладку. */}
            <View style={{ flex: 1, display: tab === 'exchange' ? 'flex' : 'none' }}><Exchange start={start} reload={reload} onCreated={openOrder} /></View>
            {inOrder ? <Order key={order} token={order} reload={reload} onNew={() => { setOrder(null); setTab('exchange'); }} /> : null}
            {tab === 'orders' && !order ? <Orders orders={start.orders} reload={reload} open={setOrder} /> : null}
            {tab === 'support' ? <Support onRead={onRead} /> : null}
            {tab === 'more' ? <More bot={start.bot} /> : null}
          </>
        )}
      </KeyboardAvoidingView>
      <View style={st.tabs} accessibilityRole="tablist">
        {TABS.map((x) => (
          <Pressable key={x} accessibilityRole="tab" accessibilityState={{ selected: x === tab }} style={st.tab}
            onPress={() => { if (x === 'orders' && tab === 'orders') setOrder(null); setTab(x); }}>
            <View style={[st.mark, x === tab && { backgroundColor: C.gold }]} />
            <Txt bold={x === tab} size={14} numberOfLines={1} color={x === tab ? C.white : '#f0c9c2'}>{t(NAMES[x])}</Txt>
            {x === 'support' && start?.unread ? <View style={st.badge}><Txt bold size={11} style={{ lineHeight: 16 }}>{start.unread}</Txt></View> : null}
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, minHeight: 52 },
  tabs: { flexDirection: 'row', backgroundColor: C.deep },
  tab: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 6 },
  mark: { position: 'absolute', top: 0, width: 36, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  badge: { position: 'absolute', top: 7, right: 12, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
});
