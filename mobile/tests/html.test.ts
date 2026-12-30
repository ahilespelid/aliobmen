import { pieces } from '../src/html';

test('разметка экранов', () => {
  const p = pieces('<b>Заявка &lt;1&gt;</b><br>\n<code>2200</code> и <a href="https://x.y/?a=1&amp;b=2">ссылка</a>');
  expect(p.map((x) => x.text).join('')).toBe('Заявка <1>\n2200 и ссылка');
  expect(p[0].bold).toBe(true);
  expect(p.find((x) => x.code)?.text).toBe('2200');
  expect(p.at(-1)?.href).toBe('https://x.y/?a=1&b=2');
});
