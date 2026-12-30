import { setStringAsync } from 'expo-clipboard';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';

import { api, errorText, formData, type Order as Data } from '../api';
import { Contacts } from '../Contacts';
import type { Picked } from '../files';
import { usePoll } from '../hooks';
import { useLang } from '../i18n';
import { Attach, Button, C, Card, Html, Notice, openUrl, plain, RemoteFile, Txt } from '../ui';

const STEP: Partial<Record<Data['status'], number>> = { new: 0, awaiting: 1, paid: 2, done: 3 };

export function Order({ token, reload, onNew }: { token: string; reload: () => Promise<unknown>; onNew: () => void }) {
  const { t, lang } = useLang();
  const [order, setOrder] = useState<Data | null>(null);
  const [until, setUntil] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<Picked | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const o = await api<Data>(`/order/${token}`);
    setUntil(Date.now() + (o.seconds_left ?? 0) * 1000);
    setOrder(o);
    setError('');
  }, [token]);
  const retry = useCallback(() => load().catch((e) => setError(errorText(e))), [load]);
  // Смена языка тоже перечитывает заявку: её тексты приходят с сервера.
  useEffect(() => { void retry(); }, [retry, lang]);

  usePoll(async () => {
    const { stamp } = await api<{ stamp: string }>(`/order/${token}/version`);
    if (stamp !== order?.stamp) {
      await load();
      await reload();
    }
  }, 5, !!order?.live && !busy);

  async function act(action: 'paid' | 'cancel') {
    if (!order) return;
    if (action === 'paid' && order.need_receipt && !receipt) return setError(t('needReceipt'));
    setBusy(true);
    setError('');
    let failed = '';
    try {
      await api(`/order/${token}/${action}`, formData({ receipt: action === 'paid' ? receipt?.blob : null }));
      setReceipt(null);
    } catch (e) {
      failed = errorText(e);
    }
    // После отказа статус мог смениться: показываем и причину, и свежую заявку.
    await load().catch(() => {});
    if (failed) setError(failed);
    setBusy(false);
    await reload().catch(() => {});
  }
  const cancel = () => Alert.alert(t('cancelAsk', order!.number), undefined, [
    { text: t('no'), style: 'cancel' }, { text: t('yesCancel'), style: 'destructive', onPress: () => void act('cancel') }]);
  async function copy() {
    await setStringAsync(order!.copy!);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!order) {
    return (
      <View style={{ padding: 16 }}>
        <Card>{error ? <><Notice bad text={plain(error)} /><Button title={t('retry')} onPress={retry} /></> : <ActivityIndicator color={C.red} size="large" />}</Card>
      </View>
    );
  }
  const step = STEP[order.status];
  const canPay = order.status === 'awaiting' || order.status === 'expired';
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <Card>
        {step !== undefined ? (
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {(['stepRequisites', 'stepPayment', 'stepCheck', 'stepDone'] as const).map((k, i) => {
              const past = i < step || order.status === 'done';
              const now = i === step && !past;
              return (
                <View key={k} style={[st.step, { borderColor: past ? C.ok : now ? C.gold : C.line }]}>
                  <Txt size={12} bold={now} numberOfLines={1} color={past ? C.ok : now ? C.ink : C.soft}>{t(k)}</Txt>
                </View>
              );
            })}
          </View>
        ) : null}
        <Txt title size={19}>{order.give} {order.give_currency} <Txt title size={19} color={C.red}>→</Txt> {order.get} {order.get_currency}</Txt>
        <Html html={order.text} />
        {order.proof ? <View style={{ gap: 8 }}><Txt bold>{t('proof')}</Txt><RemoteFile file={order.proof} /></View> : null}
        {order.qr ? <View style={{ alignSelf: 'center' }}><RemoteFile file={{ url: order.qr, image: true }} width={260} /></View> : null}
        {order.copy ? <Button kind="plain" title={copied ? t('copied') : order.labels.copy ?? t('copy')} onPress={copy} /> : null}
        {order.seconds_left !== null ? <Timer until={until} /> : null}
        {canPay ? (
          <View style={st.pay}>
            <Txt bold size={15}>{t('receipt')}</Txt>
            <Attach pdf title={t('photo')} value={receipt} onChange={(f) => { setError(''); setReceipt(f); }} />
            <Txt size={14} color={C.soft}>{t('receiptHint')}{order.need_receipt ? '' : ` (${t('optional')})`}</Txt>
          </View>
        ) : null}
        <Notice bad text={plain(error)} />
        {canPay ? <Button title={order.labels.paid ?? t('paid')} busy={busy} onPress={() => void act('paid')} /> : null}
        {order.status === 'new' || order.status === 'awaiting' ? <Button kind="quiet" title={order.labels.cancel ?? t('cancelOrder')} disabled={busy} onPress={cancel} />
          : order.status !== 'paid' ? <Button kind="quiet" title={t('newExchange')} onPress={onNew} /> : null}
      </Card>
      {order.ask.length ? <Contacts ask={order.ask} title={t('contactsOrder')} text={t('contactsOrderText')} /> : null}
      {order.messages.length ? (
        <Card>
          <Txt title size={18}>{t('operatorMessages')}</Txt>
          {order.messages.map((m) => (
            <View key={m.id} style={st.msg}>
              {m.text ? <Txt selectable>{m.text}</Txt> : null}
              {m.file ? <RemoteFile file={m.file} /> : null}
              <Txt size={13} color={C.soft}>{m.time}</Txt>
            </View>
          ))}
        </Card>
      ) : null}
      {order.telegram ? <Card><Button kind="plain" title={t('telegram')} onPress={() => openUrl(order.telegram!)} /></Card> : null}
      {order.linked ? <Card><Txt size={15} color={C.soft}>{t('linked')}</Txt></Card> : null}
    </ScrollView>
  );
}

function Timer({ until }: { until: number }) {
  const { t } = useLang();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.max(0, Math.round((until - now) / 1000));
  return <Txt bold style={{ textAlign: 'center', fontVariant: ['tabular-nums'] }}>{t('left', `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`)}</Txt>;
}

const st = StyleSheet.create({
  step: { flex: 1, borderTopWidth: 4, paddingTop: 6 },
  pay: { borderTopWidth: 1, borderColor: C.line, paddingTop: 14, gap: 8 },
  msg: { backgroundColor: C.mist, borderRadius: 16, borderTopLeftRadius: 4, padding: 14, gap: 6, alignSelf: 'flex-start', maxWidth: '100%' },
});
