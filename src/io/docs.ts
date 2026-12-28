// Paragraph readers for RTF and OpenDocument text (.odt). Pure string code: also runs in the test runner.
import type { Para } from './detect';

const SKIP = new Set(['fonttbl', 'colortbl', 'stylesheet', 'info', 'pict', 'header', 'headerl', 'headerr', 'headerf', 'footer', 'footerl', 'footerr', 'footerf', 'footnote', 'listtable', 'listoverridetable', 'generator', 'object', 'themedata', 'fldinst', 'xmlnstbl', 'rsidtbl']);
const CP1252 = new TextDecoder('windows-1252');

/** `src` is the file decoded as latin1 (RTF is ASCII with escapes). */
export function rtfParas(src: string): Para[] {
  const out: Para[] = [];
  interface St { skip: boolean; uc: number }
  const stack: St[] = [];
  let st: St = { skip: false, uc: 1 };
  let text = '', li = 0, fi = 0, align = '', blank = false, drop = 0;
  const flush = () => {
    for (const line of text.split('\n')) {
      if (!line.trim()) { blank = true; continue; }
      out.push({ text: line.trim(), indent: Math.max(0, (li + Math.max(0, fi)) / 144) + (line.length - line.trimStart().length), center: align === 'c', right: align === 'r', blankBefore: blank });
      blank = false;
    }
    text = '';
  };
  const add = (s: string) => { if (st.skip) return; if (drop > 0) { drop--; return; } text += s; };
  const re = /\\([a-z]+)(-?\d+)? ?|\\'([0-9a-f]{2})|\\([^a-z])|([{}])|([^\\{}\r\n]+)/gi;
  for (const m of src.matchAll(re)) {
    if (m[5] === '{') { stack.push(st); st = { ...st }; continue; }
    if (m[5] === '}') { st = stack.pop() ?? st; continue; }
    if (m[3]) { add(CP1252.decode(new Uint8Array([parseInt(m[3], 16)]))); continue; }
    if (m[4]) { if (m[4] === '*') st.skip = true; else if (m[4] === '~') add('\u00a0'); else if (m[4] === '_') add('-'); else if ('\\{}'.includes(m[4])) add(m[4]); else if (/[\r\n]/.test(m[4]) && !st.skip) flush(); continue; }
    if (m[6]) {
      if (st.skip) continue;
      const s = m[6].slice(Math.min(drop, m[6].length));
      drop = Math.max(0, drop - m[6].length);
      text += s; continue;
    }
    const w = m[1], n = m[2] === undefined ? undefined : Number(m[2]);
    if (SKIP.has(w)) { st.skip = true; continue; }
    if (st.skip) continue;
    switch (w) {
      case 'par': case 'sect': flush(); break;
      case 'page': flush(); blank = true; break;
      case 'line': text += '\n'; break;
      case 'tab': text += '    '; break;
      case 'cell': case 'row': flush(); break;
      case 'pard': li = 0; fi = 0; align = ''; break;
      case 'li': case 'lin': li = n ?? 0; break;
      case 'fi': fi = n ?? 0; break;
      case 'qc': align = 'c'; break;
      case 'qr': align = 'r'; break;
      case 'ql': case 'qj': align = ''; break;
      case 'uc': st.uc = n ?? 1; break;
      case 'u': text += String.fromCharCode(((n ?? 63) + 65536) % 65536); drop = st.uc; break;
      case 'emdash': text += '—'; break;
      case 'endash': text += '–'; break;
      case 'lquote': text += '‘'; break;
      case 'rquote': text += '’'; break;
      case 'ldblquote': text += '“'; break;
      case 'rdblquote': text += '”'; break;
      case 'bullet': text += '•'; break;
      default:
    }
  }
  flush();
  return out;
}

const cols = (v: string | undefined): number => {
  const m = /^(-?[\d.]+)(in|cm|mm|pt)/.exec(v ?? '');
  return m ? (parseFloat(m[1]) / { in: 1, cm: 2.54, mm: 25.4, pt: 72 }[m[2] as 'in']) * 10 : 0;
};
const unesc = (s: string) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

export function odtParas(content: string, stylesXml = ''): Para[] {
  const styles = new Map<string, { parent: string; indent?: number; align?: string }>();
  for (const m of (stylesXml + content).matchAll(/<style:style\b([^>]*)>([\s\S]*?)<\/style:style>/g)) {
    const name = /style:name="([^"]*)"/.exec(m[1])?.[1] ?? '';
    const pp = /<style:paragraph-properties\b([^>]*)/.exec(m[2])?.[1] ?? '';
    const ml = /fo:margin-left="([^"]*)"/.exec(pp)?.[1];
    const ti = /fo:text-indent="([^"]*)"/.exec(pp)?.[1];
    styles.set(name, { parent: /style:parent-style-name="([^"]*)"/.exec(m[1])?.[1] ?? '', indent: ml || ti ? cols(ml) + Math.max(0, cols(ti)) : undefined, align: /fo:text-align="([^"]*)"/.exec(pp)?.[1] });
  }
  const look = <K extends 'indent' | 'align'>(name: string, k: K) => { for (let n = name, i = 0; n && i < 10; i++) { const s = styles.get(n); if (!s) return undefined; if (s[k] !== undefined) return s[k]; n = s.parent; } return undefined; };
  const out: Para[] = [];
  let blank = false;
  const body = /<office:text\b[\s\S]*<\/office:text>/.exec(content)?.[0] ?? content;
  const noNotes = body.replace(/<(text:note|office:annotation|text:tracked-changes)\b[\s\S]*?<\/\1>/g, '');
  for (const m of noNotes.matchAll(/<text:(p|h)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/text:\1>)/g)) {
    const style = /text:style-name="([^"]*)"/.exec(m[2])?.[1] ?? '';
    const text = unesc((m[3] ?? '').replace(/<text:s\b[^>]*?(?:text:c="(\d+)")?[^>]*\/>/g, (_, c) => ' '.repeat(Number(c ?? 1))).replace(/<text:tab\b[^>]*\/>/g, '    ').replace(/<text:line-break\b[^>]*\/>/g, '\n').replace(/<[^>]+>/g, ''));
    const align = look(style, 'align') as string | undefined;
    for (const line of text.split('\n')) {
      if (!line.trim()) { blank = true; continue; }
      out.push({ text: line.trim(), indent: Math.max(0, (look(style, 'indent') as number | undefined) ?? 0) + (line.length - line.trimStart().length), center: align === 'center', right: align === 'end' || align === 'right', blankBefore: blank });
      blank = false;
    }
  }
  return out;
}
