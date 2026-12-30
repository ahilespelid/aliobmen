import { Image } from 'expo-image';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { api, ApiError, errorText, formData, type Start } from '../api';
import { calc, pretty, type Side } from '../calc';
import { page } from '../Contacts';
import type { Picked } from '../files';
import { useLang } from '../i18n';
import { Agree, Attach, Button, C, Card, F, Input, Notice, plain, Select, Txt, WIDTH } from '../ui';

const logo = require('../../assets/icon.png');

export function Exchange({ start, reload, onCreated }: { start: Start; reload: () => Promise<unknown>; onCreated: (token: string) => void }) {
  const { t, lang } = useLang();
  const { systems, pairs } = start;
  const modes = (['buy', 'sell'] as const).filter((m) => pairs.some((p) => p.mode === m));
  const [wantMode, setMode] = useState<'buy' | 'sell'>('buy');
  const [wantIn, setIn] = useState(0);
  const [wantOut, setOut] = useState(0);
  const [side, setSide] = useState<Side>('get');
  const [raw, setRaw] = useState('1000');
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, Picked | null>>({});
  const [accepted, setAccepted] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Курсы и системы обновляются с сервера, поэтому выбранное каждый раз сверяем с тем, что доступно сейчас.
  const mode = modes.includes(wantMode) ? wantMode : modes[0];
  const offered = pairs.filter((p) => p.mode === mode);
  const ins = systems.in.filter((x) => offered.some((p) => p.in === x.id));
  const payIn = ins.find((x) => x.id === wantIn) ?? ins[0];
  const outs = systems.out.filter((x) => offered.some((p) => p.in === payIn?.id && p.out === x.id));
  const payOut = outs.find((x) => x.id === wantOut) ?? outs[0];
  const pair = offered.find((p) => p.in === payIn?.id && p.out === payOut?.id);
  const quote = pair && calc(pair, side, raw);
  const agreed = accepted === start.offer;

  function type(s: Side, text: string) {
    setError('');
    setSide(s);
    setRaw(text);
  }
  function switchMode(m: 'buy' | 'sell') {
    if (m === mode) return;
    // Сумма в юанях остаётся: меняется только сторона, на которой они стоят.
    const [now, was]: Side[] = m === 'sell' ? ['give', 'get'] : ['get', 'give'];
    setRaw(quote?.[was] || '1000');
    setSide(now);
    setMode(m);
    setError('');
  }

  async function submit() {
    setError('');
    if (!payIn || !payOut || !quote) return;
    if (!quote.give) return setError(t('needAmount'));
    const empty = payOut.fields.find((f) => f.required && !(f.type === 'photo' ? files[f.key] : texts[f.key]?.trim()));
    if (empty) return setError(t('fill', empty.label));
    if (!agreed) return setError(t('needAccept'));
    setBusy(true);
    try {
      const body: Record<string, string | Blob | undefined> = {
        in: String(payIn.id), out: String(payOut.id), side, amount: raw, give: quote.give, get: quote.get, accept: String(start.offer),
      };
      for (const f of payOut.fields) body[`field_${f.key}`] = f.type === 'photo' ? files[f.key]?.blob : texts[f.key] ?? '';
      const { url } = await api<{ url: string }>('/exchange', formData(body));
      setTexts({});
      setFiles({});
      setAccepted(0);
      onCreated(url.split('/').pop()!);
    } catch (e) {
      setError(errorText(e));
      // Курс или направление поменялись, пока экран был открыт.
      if (e instanceof ApiError) await reload().catch(() => {});
    }
    setBusy(false);
  }

  const money = (s: Side, label: string, currency: string | undefined, picker: React.ReactNode) => (
    <View style={st.money}>
      <Txt size={14} color={C.soft}>{label}</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <TextInput accessibilityLabel={label} style={st.sum} keyboardType="decimal-pad" placeholder="0" placeholderTextColor="#cdb4b0" maxLength={20}
          value={side === s ? raw : quote?.[s] ? pretty(quote[s]) : ''} onChangeText={(v) => type(s, v)} />
        <Txt title size={16} color={C.soft}>{currency}</Txt>
      </View>
      {picker}
    </View>
  );

  return (
    <ScrollView contentContainerStyle={st.page} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <View style={st.hero}>
        <View style={{ flex: 1, gap: 8 }}>
          <Txt title size={start.title.length > 45 ? 18 : 22} color={C.white}>{start.title}</Txt>
          {modes.map((m) => start.rates[m] ? (
            <View key={m}>
              <Txt size={14} color={C.white}>{modes.length > 1 ? t(m) : t('now')}</Txt>
              <Txt title size={17} color={C.gold}>{start.rates[m]}</Txt>
            </View>
          ) : null)}
        </View>
        <Image source={logo} style={st.logo} accessibilityLabel={start.name} />
      </View>
      <Card>
        {start.empty || !pair || !quote ? <Notice text={start.empty ?? t('closed')} /> : (
          <>
            <Notice text={start.closed ?? ''} />
            {modes.length > 1 ? (
              <View style={st.modes} accessibilityRole="radiogroup">
                {modes.map((m) => (
                  <Txt key={m} bold accessibilityRole="radio" accessibilityState={{ checked: m === mode }} onPress={() => switchMode(m)}
                    color={m === mode ? C.white : C.ink} style={[st.mode, m === mode && { backgroundColor: C.red }]}>{t(m)}</Txt>
                ))}
              </View>
            ) : null}
            {money('give', t('give'), payIn?.currency, <Select label={t('payWith')} value={payIn!.id} options={ins} onChange={(id) => { setError(''); setIn(id); }} />)}
            {money('get', t('get'), payOut?.currency, <Select label={t('sendTo')} value={payOut!.id} options={outs} onChange={(id) => { setError(''); setOut(id); }} />)}
            <View style={st.terms}>
              <Txt bold size={15}>{quote.rate}</Txt>
              <Txt bold={!!raw.trim() && !quote.fits} size={15} color={raw.trim() && !quote.fits ? C.bad : C.soft}>{quote.limits}</Txt>
            </View>
            {payOut!.fields.map((f) => {
              const label = f.required ? f.label : `${f.label} (${t('optional')})`;
              return f.type === 'photo' ? (
                <View key={f.key} style={{ gap: 5 }}>
                  <Txt bold size={15}>{label}</Txt>
                  <Attach title={t('attach')} value={files[f.key] ?? null} onChange={(x) => setFiles({ ...files, [f.key]: x })} />
                  {f.hint ? <Txt size={14} color={C.soft}>{f.hint}</Txt> : null}
                </View>
              ) : (
                <Input key={f.key} label={label} hint={f.hint} value={texts[f.key] ?? ''} maxLength={200} autoCapitalize="none"
                  keyboardType={f.type === 'digits' ? 'number-pad' : f.type === 'phone' ? 'phone-pad' : 'default'}
                  onChangeText={(v) => { setError(''); setTexts({ ...texts, [f.key]: v }); }} />
              );
            })}
            <Agree value={agreed} onChange={(v) => { setError(''); setAccepted(v ? start.offer : 0); }}
              before={t('acceptBefore')} link={t('offer')} after={t('acceptAfter')} url={page('offer', lang)} />
            <Notice bad text={plain(error)} />
            <Button title={start.open ? t('create') : t('closed')} disabled={!start.open} busy={busy} onPress={submit} />
          </>
        )}
      </Card>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  page: { padding: 16, gap: 16, paddingBottom: 32 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, width: '100%', maxWidth: WIDTH, alignSelf: 'center', paddingVertical: 4 },
  logo: { width: 96, height: 96, borderRadius: 48, borderWidth: 2, borderColor: C.gold },
  modes: { flexDirection: 'row', gap: 4, backgroundColor: C.mist, borderRadius: 14, padding: 4 },
  mode: { flex: 1, textAlign: 'center', paddingVertical: 11, borderRadius: 11, overflow: 'hidden' },
  money: { borderWidth: 1.5, borderColor: C.line, borderRadius: 14, padding: 14, gap: 6 },
  sum: { flex: 1, fontFamily: F.title, fontSize: 26, color: C.ink, padding: 0, minHeight: 40 },
  terms: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 16 },
});
