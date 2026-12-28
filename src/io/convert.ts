// Any document → script. Reads the file as paragraphs, decides how it is written (formatted script, play-style
// draft, Fountain or loose text) and returns blocks ready for the preview.
import type { Block, Project, TitlePage } from '../core/model';
import { classifyParagraphs, looksLikeFountain, parasFromHtml, parasFromText, splitTitlePage, type Para } from './detect';
import { classifyStage, looksLikeStage, type StageResult } from './stage';
import { parseFountain } from './fountain';

/** Word-processor documents. Script formats (.fdx, .fadein, .celtx…) carry their own elements and skip this. */
export const DOC_EXTENSIONS = ['pdf', 'docx', 'odt', 'rtf', 'html', 'htm', 'txt', 'md', 'markdown'];

export interface Converted {
  name: string;
  blocks: Block[];
  title: Partial<TitlePage>;
  template: 'feature' | 'stage' | 'tv';
  cast: Record<string, string>;
  review: StageResult['review'];
  /** The document already had script layout or styles: no preview needed. */
  sure: boolean;
}

export const extOf = (name: string) => (/\.([^.]+)$/.exec(name)?.[1] ?? '').toLowerCase();

export function convertParas(name: string, paras: Para[]): Converted {
  if (looksLikeStage(paras)) return { name, ...classifyStage(paras), template: 'stage', sure: false };
  const { title, body } = splitTitlePage(paras);
  const blocks = classifyParagraphs(body);
  return { name, blocks, title, template: blocks.some((b) => b.type === 'act') ? 'tv' : 'feature', cast: {}, review: {}, sure: body.length > 0 && body.filter((p) => p.style).length / body.length > 0.6 };
}

const plainMd = (s: string) => s.replace(/^#{1,6}\s+/gm, '').replace(/^>\s?/gm, '').replace(/(\*\*|__)(?=\S)(.+?)\1/g, '$2').replace(/(?<![\w*])([*_])(?=\S)([^*_\n]+?)\1(?![\w*])/g, '$2').replace(/\\([\\`*_{}[\]()#+.!-])/g, '$1');

/** UTF-8 when valid, otherwise Windows-1252 (old .txt and .html files). */
export function decodeText(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^\uFEFF/, ''); } catch { return new TextDecoder('windows-1252').decode(bytes); }
}

export async function convertDocument(name: string, bytes: Uint8Array): Promise<Converted> {
  const ext = extOf(name);
  const head = new TextDecoder('latin1').decode(bytes.slice(0, 8));
  if (head.startsWith('%PDF')) {
    const { extractPdfLines, isScriptLayout, linesToScript, linesToParas } = await import('./pdfImport');
    const lines = await extractPdfLines(bytes);
    if (!lines.length) throw new Error('no-text');
    if (isScriptLayout(lines)) { const r = linesToScript(lines); return { name, ...r, template: 'feature', cast: {}, review: {}, sure: true }; }
    return convertParas(name, linesToParas(lines));
  }
  if (head.startsWith('{\\rtf')) { const { rtfParas } = await import('./docs'); return nonEmpty(convertParas(name, rtfParas(new TextDecoder('latin1').decode(bytes)))); }
  if (head.startsWith('PK')) {
    const { readZip } = await import('./zip');
    const files = await readZip(bytes);
    const text = (k: string) => { const f = files.get(k); return f ? new TextDecoder().decode(f) : ''; };
    if (files.has('word/document.xml')) { const { docxParas } = await import('./docx'); return nonEmpty(convertParas(name, docxParas(text('word/document.xml'), text('word/styles.xml')))); }
    if (files.has('content.xml')) { const { odtParas } = await import('./docs'); return nonEmpty(convertParas(name, odtParas(text('content.xml'), text('styles.xml')))); }
    throw new Error('unsupported-package');
  }
  // Word 97-2003 (.doc) is a binary container.
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf) throw new Error('old-doc');
  if (!DOC_EXTENSIONS.includes(ext) || ext === 'pdf' || ext === 'docx' || ext === 'odt' || ext === 'rtf') throw new Error('unsupported-package');
  const src = decodeText(bytes);
  if (ext === 'html' || ext === 'htm') return nonEmpty(convertParas(name, parasFromHtml(src)));
  return nonEmpty(convertText(name, src, ext !== 'txt'));
}

export function convertText(name: string, src: string, md = false): Converted {
  const paras = parasFromText(md ? plainMd(src) : src);
  if (!looksLikeStage(paras) && (md || looksLikeFountain(src))) {
    const r = parseFountain(src);
    return { name, blocks: r.blocks, title: r.title as Partial<TitlePage>, template: r.blocks.some((b) => b.type === 'act') ? 'tv' : 'feature', cast: {}, review: {}, sure: true };
  }
  return convertParas(name, paras);
}

function nonEmpty(c: Converted): Converted {
  if (!c.blocks.some((b) => b.text.trim())) throw new Error('no-text');
  return c;
}

/** Actors named in the cast list go to the character sheets. */
export function applyCast(p: Project, cast: Record<string, string>): void {
  for (const [name, actor] of Object.entries(cast)) {
    if (!actor) continue;
    const c = p.characters[name] ?? { id: name, name, color: 'none', role: '', bio: '', goal: '', need: '', arc: '', actor };
    p.characters[name] = { ...c, actor };
  }
}
