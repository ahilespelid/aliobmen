// Тексты экранов приходят с сервера в разметке Telegram: <b>, <code>, <a>, <br> и ещё несколько тегов.
export type Piece = { text: string; bold?: boolean; code?: boolean; href?: string };

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const decode = (s: string) => s.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (all, x: string) =>
  x[0] !== '#' ? ENTITIES[x.toLowerCase()] ?? all : String.fromCodePoint(x[1].toLowerCase() === 'x' ? parseInt(x.slice(2), 16) : +x.slice(1)));

export function pieces(html: string): Piece[] {
  const out: Piece[] = [];
  const add = (p: Piece) => {
    if (p.text) out.push(p);
  };
  let bold = 0;
  let code = 0;
  let href: string | undefined;
  // Перенос строки в исходнике стоит сразу после <br>, поэтому сам по себе ничего не значит.
  for (const part of html.replace(/\r?\n/g, '').split(/(<[^>]+>)/)) {
    const tag = /^<(\/?)([a-z][a-z0-9-]*)([^>]*)>$/i.exec(part);
    if (!tag) {
      add({ text: decode(part), bold: bold > 0, code: code > 0, href });
      continue;
    }
    const step = tag[1] ? -1 : 1;
    switch (tag[2].toLowerCase()) {
      case 'br': add({ text: '\n' }); break;
      case 'b': case 'strong': bold += step; break;
      case 'code': case 'pre': code += step; break;
      case 'a': href = tag[1] ? undefined : decode(/href\s*=\s*["']([^"']+)/i.exec(tag[3])?.[1] ?? '') || undefined; break;
    }
  }
  return out;
}
