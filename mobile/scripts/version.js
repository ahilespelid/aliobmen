// Следующая версия по коммитам после последнего тега. Печатает version=… для GitHub Actions.
//   [major] или «feat!:» в сообщении коммита → 2.0.0
//   [minor] или «feat:»                     → 1.3.0
//   всё остальное                           → 1.2.4
const { execFileSync } = require('node:child_process');

const SEMVER = /^v(\d+)\.(\d+)\.(\d+)$/;

function level(messages) {
  if (messages.some((m) => /\[major\]|^BREAKING CHANGE:|^\w+(\([^)]*\))?!:/im.test(m))) return 'major';
  return messages.some((m) => /\[minor\]|^feat(\([^)]*\))?:/im.test(m)) ? 'minor' : 'patch';
}

/** Самый новый тег вида v1.2.3 или undefined. */
const newest = (tags) => tags.filter((t) => SEMVER.test(t)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1);

function next(tag, how) {
  if (!tag) return '1.0.0';
  const [a, b, c] = SEMVER.exec(tag).slice(1).map(Number);
  return { major: [a + 1, 0, 0], minor: [a, b + 1, 0], patch: [a, b, c + 1] }[how].join('.');
}

module.exports = { level, newest, next };

if (require.main === module) {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
  const lines = (s) => s.split('\n').filter(Boolean);
  const { GITHUB_REF_TYPE, GITHUB_REF_NAME, BUMP } = process.env;
  let version;
  if (GITHUB_REF_TYPE === 'tag') {
    // Тег поставили руками: собираем ровно эту версию.
    if (!SEMVER.test(GITHUB_REF_NAME)) throw new Error(`Тег должен выглядеть как v1.2.3, а не ${GITHUB_REF_NAME}`);
    version = GITHUB_REF_NAME.slice(1);
  } else {
    const last = newest(lines(git('tag', '--merged', 'HEAD')));
    const messages = git('log', '--format=%B%x00', last ? `${last}..HEAD` : 'HEAD').split('\0').map((m) => m.trim()).filter(Boolean);
    // У коммита уже есть версия, собирать её второй раз незачем.
    version = last && !messages.length && !BUMP ? '' : next(last, BUMP || level(messages));
  }
  console.log(`version=${version}`);
}
