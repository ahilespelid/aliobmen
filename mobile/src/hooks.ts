import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

/** Повторяет запрос, пока приложение на экране, и сразу после возвращения в него. Запросы не накладываются. */
export function usePoll(run: () => Promise<unknown>, seconds: number, on = true) {
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    if (!on) return;
    let busy = false;
    const tick = async () => {
      if (busy || AppState.currentState !== 'active') return;
      busy = true;
      try {
        await latest.current();
      } catch {
        // Связь вернётся, спросим ещё раз.
      } finally {
        busy = false;
      }
    };
    const timer = setInterval(tick, seconds * 1000);
    const back = AppState.addEventListener('change', (state) => state === 'active' && void tick());
    return () => {
      clearInterval(timer);
      back.remove();
    };
  }, [seconds, on]);
}
