import { calc, type Pair, pretty, type Side } from '../src/calc';

// Ответы посчитал сервер (app/Services/Exchange.php). Если правила там изменятся, файл нужно собрать заново.
const samples = require('./quotes.json') as { pair: Pair; cases: [Side, string, string, string, string, boolean][] }[];

test('суммы и курс совпадают с сервером до копейки', () => {
  for (const { pair, cases } of samples) {
    for (const [side, raw, give, get, rate, fits] of cases) {
      expect({ raw, ...calc(pair, side, raw) }).toEqual({ raw, give, get, rate, fits, limits: pair.limits[side][2] });
    }
  }
});

test('пустая и неверная сумма', () => {
  for (const raw of ['', ' ', '0', 'abc', '-5', '1.2.3']) expect(calc(samples[0].pair, 'give', raw)).toMatchObject({ give: '', get: '', fits: false });
});

test('разделяет тысячи', () => {
  expect(pretty('1234567.5')).toBe('1\u00a0234\u00a0567.5');
  expect(pretty('999')).toBe('999');
});
