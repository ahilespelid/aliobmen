import { useState } from 'react';

import { api, type Ask, errorText, formData, SITE } from './api';
import { useLang } from './i18n';
import { Agree, Button, C, Card, Input, Notice, plain, Txt } from './ui';

export const page = (name: 'offer' | 'consent', lang: string) => `${SITE}${lang === 'ru' ? '' : `/${lang}`}/${name}`;

/** Предложение оставить контакты. Сервер сам решает, что и когда спрашивать. */
export function Contacts({ ask, title, text }: { ask: Ask[]; title: string; text?: string }) {
  const { t, lang } = useLang();
  // Поля запоминаем: после сохранения сервер больше их не пришлёт, а «спасибо» показать надо.
  const [fields] = useState(ask);
  const [values, setValues] = useState<Record<string, string>>({});
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<'saved' | 'later' | ''>('');

  async function send(body: Record<string, string>, then: 'saved' | 'later') {
    setBusy(true);
    setError('');
    try {
      await api('/contacts', formData(body));
      setDone(then);
    } catch (e) {
      setError(errorText(e));
    }
    setBusy(false);
  }
  function submit() {
    if (!Object.values(values).some((v) => v.trim())) return setError(t('needOne'));
    if (!agree) return setError(t('needAgree'));
    void send({ ...values, agree: '1' }, 'saved');
  }

  if (done === 'later') return null;
  if (done) return <Card><Txt>{t('saved')}</Txt></Card>;
  return (
    <Card>
      <Txt title size={18}>{title}</Txt>
      {text ? <Txt color={C.soft}>{text}</Txt> : null}
      {fields.map((f) => (
        <Input key={f.name} label={f.label} placeholder={f.hint} value={values[f.name] ?? ''} maxLength={190}
          keyboardType={f.type === 'tel' ? 'phone-pad' : f.type === 'email' ? 'email-address' : 'default'}
          autoCapitalize={f.name === 'full_name' ? 'words' : 'none'} onChangeText={(v) => setValues({ ...values, [f.name]: v })} />
      ))}
      <Agree value={agree} onChange={setAgree} before={t('agreeBefore')} link={t('agree')} url={page('consent', lang)} />
      <Notice bad text={plain(error)} />
      <Button title={t('save')} busy={busy} onPress={submit} />
      <Button kind="quiet" title={t('later')} disabled={busy} onPress={() => void send({ later: '1' }, 'later')} />
    </Card>
  );
}
