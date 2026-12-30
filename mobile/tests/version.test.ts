const { level, newest, next } = require('../scripts/version') as {
  level: (m: string[]) => string; newest: (t: string[]) => string | undefined; next: (t: string | undefined, how: string) => string;
};

test('уровень изменений', () => {
  expect(level(['Поправил отступ', 'fix: курс'])).toBe('patch');
  expect(level(['fix: курс', 'Новый экран [minor]'])).toBe('minor');
  expect(level(['feat(orders): фильтр'])).toBe('minor');
  expect(level(['feat: a', 'feat!: новый вход'])).toBe('major');
  expect(level(['Новый дизайн [major]'])).toBe('major');
});

test('следующая версия', () => {
  expect(newest(['v1.9.0', 'v1.10.0', 'test', 'v1.2'])).toBe('v1.10.0');
  expect(next(undefined, 'major')).toBe('1.0.0');
  expect(next('v1.2.3', 'patch')).toBe('1.2.4');
  expect(next('v1.2.3', 'minor')).toBe('1.3.0');
  expect(next('v1.2.3', 'major')).toBe('2.0.0');
});
