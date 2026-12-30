import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useState } from 'react';

import type { OrderBrief, Status } from '../api';
import { useLang } from '../i18n';
import { C, Card, Txt } from '../ui';

export const statusColor = (s: Status) => (s === 'done' ? C.ok : ['new', 'awaiting', 'paid'].includes(s) ? C.wait : C.soft);

export function Orders({ orders, reload, open }: { orders: OrderBrief[]; reload: () => Promise<unknown>; open: (token: string) => void }) {
  const { t } = useLang();
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    setBusy(true);
    await reload().catch(() => {});
    setBusy(false);
  };
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} refreshControl={<RefreshControl refreshing={busy} onRefresh={refresh} tintColor={C.white} />}>
      {orders.length ? orders.map((o) => (
        <Pressable key={o.token} accessibilityRole="button" onPress={() => open(o.token)} style={({ pressed }) => pressed && { opacity: 0.8 }}>
          <Card style={{ gap: 6, padding: 16 }}>
            <View style={st.row}>
              <Txt title size={16}>№{o.number}</Txt>
              <Txt bold size={15} color={statusColor(o.status)}>{o.status_text}</Txt>
            </View>
            <Txt>{o.give} {o.give_currency} → {o.get} {o.get_currency}</Txt>
          </Card>
        </Pressable>
      )) : <Card><Txt title size={18}>{t('noOrders')}</Txt><Txt color={C.soft}>{t('noOrdersText')}</Txt></Card>}
    </ScrollView>
  );
}

const st = StyleSheet.create({ row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 } });
