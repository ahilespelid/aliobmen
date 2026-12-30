// Калькулятор: те же правила и округление, что в server: app/Services/Exchange.php и public/static/site.js.
// Числа целые, с 24 знаками после запятой: обычные дроби теряли бы копейки.
export type Side = 'give' | 'get';

export type Pair = {
  mode: 'buy' | 'sell';
  in: number;
  out: number;
  fee: string;
  places: Record<Side, number>;
  /** От какой суммы, курс, курс словами. По убыванию суммы. */
  levels: [string, string, string][];
  /** Минимум, максимум, границы словами. */
  limits: Record<Side, [string, string | null, string]>;
};

export type Quote = { give: string; get: string; rate: string; limits: string; fits: boolean };

const SCALE = 24;
const ONE = 10n ** 24n;

const num = (s: string) => {
  const [a, b = ''] = s.split('.');
  return BigInt(a + b.slice(0, SCALE).padEnd(SCALE, '0'));
};
const text = (x: bigint, places: number) => {
  const s = (x / 10n ** BigInt(SCALE - places)).toString().padStart(places + 1, '0');
  return places ? `${s.slice(0, -places)}.${s.slice(-places)}`.replace(/\.?0+$/, '') : s;
};
const half = (x: bigint, unit: bigint) => ((x + unit / 2n) / unit) * unit;
const div = (a: bigint, b: bigint) => (2n * a * ONE + b) / (2n * b);
const settle = (x: bigint, places: number) => (places < 12 ? half(x, 10n ** 12n) : x);
const unitOf = (places: number) => 10n ** BigInt(SCALE - places);
const down = (x: bigint, places: number) => (settle(x, places) / unitOf(places)) * unitOf(places);
const up = (x: bigint, places: number) => ((settle(x, places) + unitOf(places) - 1n) / unitOf(places)) * unitOf(places);

function parse(raw: string): bigint | null {
  const s = raw.replace(/\s+/g, '').replace(',', '.');
  return /^\d{1,12}(\.\d{1,12})?$/.test(s) && /[1-9]/.test(s) ? num(s) : null;
}

export function calc(pair: Pair, side: Side, raw: string): Quote {
  const { give: dIn, get: dOut } = pair.places;
  const fee = num(pair.fee);
  const [low, high, limits] = pair.limits[side];
  const amount = parse(raw);
  let rate = pair.levels[pair.levels.length - 1][2];
  if (amount === null) return { give: '', get: '', rate, limits, fits: false };
  let give = 0n;
  let get = 0n;
  if (side === 'give') {
    give = down(amount, dIn);
    const level = pair.levels.find((l) => give >= num(l[0]))!;
    get = give > fee ? down(div(give - fee, num(level[1])), dOut) : 0n;
    rate = level[2];
  } else {
    get = down(amount, dOut);
    for (const [from, value, line] of pair.levels) {
      give = up(half(get * num(value), ONE) / ONE + fee, dIn);
      rate = line;
      if (give >= num(from)) break;
    }
  }
  const mine = side === 'give' ? give : get;
  return {
    give: text(give, dIn), get: text(get, dOut), rate, limits,
    fits: mine >= num(low) && (high === null || mine <= num(high)),
  };
}

/** 1234567.5 → «1 234 567.5» с неразрывными пробелами. */
export const pretty = (s: string) => {
  const [a, b] = s.split('.');
  return a.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + (b ? `.${b}` : '');
};
