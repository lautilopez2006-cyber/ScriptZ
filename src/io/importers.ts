// Import any supported file as a new project.
import { adoptProject } from '../app/actions';
import { toast, getState, openModal, closeModal } from '../app/store';
import { pickFile } from '../platform';
import { emptyProject, defaultTitlePage, uid, type Block, type Project, type TitlePage } from '../core/model';
import { loadProject, ProjectFormatError } from '../core/migrate';
import { parseFountain } from './fountain';
import { parseFdx } from './fdx';
import { isZip } from './zip';
import { applyCast, convertDocument, DOC_EXTENSIONS, extOf, type Converted } from './convert';
import { t } from '../i18n';

export const IMPORT_EXTENSIONS = ['scriptz', 'json', 'fdx', 'fountain', 'spmd', 'txt', 'md', 'markdown', 'fadein', 'celtx', 'highland', 'wdz', 'pdf', 'docx', 'odt', 'rtf', 'html', 'htm'];

function guessTemplate(blocks: Block[]): string {
  if (blocks.some((b) => b.type === 'act')) return 'tv';
  return 'feature';
}

/** "Mi_guion_v2.pdf" → "Mi guion v2" */
export const titleFromFile = (name: string) => name.replace(/\.[^.]+$/, '').replace(/_+/g, ' ').trim();

export function projectFromConverted(c: Converted): Project {
  const p = projectFrom(c.name, c.blocks, c.title, c.template);
  applyCast(p, c.cast);
  return p;
}

export function projectFrom(name: string, blocks: Block[], title: Partial<TitlePage>, template?: string): Project {
  const p = emptyProject();
  const base = titleFromFile(name);
  p.title = (title.title || base).trim();
  p.author = (title.authors ?? '').split('\n')[0] ?? '';
  p.blocks = blocks;
  p.template = template ?? guessTemplate(blocks);
  p.titlePage = { ...defaultTitlePage(p.title, p.author), ...Object.fromEntries(Object.entries(title).filter(([, v]) => typeof v === 'string')) } as TitlePage;
  const text = blocks.slice(0, 200).map((b) => b.text).join(' ');
  if (/\b(INT|EXT)\.\s/.test(text) && /\b(NIGHT|DAY|CUT TO)\b/.test(text)) p.locale = 'en';
  else if (/\b(NOITE|DIA)\b/.test(text) && /ã|õ/.test(text)) p.locale = 'pt-BR';
  return p;
}

export async function parseFile(name: string, bytes: Uint8Array): Promise<Project> {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  const text = () => new TextDecoder('utf-8').decode(bytes).replace(/^﻿/, '');
  if (ext === 'scriptz' || ext === 'json') return loadProject(text());
  if (ext === 'fdx' || (/<FinalDraft/i.test(text().slice(0, 400)))) {
    const r = parseFdx(text());
    const p = projectFrom(name, r.blocks, r.title);
    for (const [id, summary] of Object.entries(r.summaries)) p.scenes[id] = { ...(p.scenes[id] ?? {}), summary };
    if (r.revisions.length) p.revisions.sets = r.revisions.map((x) => ({ id: x.id, name: x.name, color: (['blue', 'pink', 'yellow', 'green', 'goldenrod', 'buff', 'salmon', 'cherry'].includes(x.color) ? x.color : 'blue') as Project['revisions']['sets'][0]['color'], date: '', mark: '*' }));
    if (r.blocks.some((b) => b.num)) p.revisions.scenesLocked = true;
    return p;
  }
  if (['pdf', 'docx', 'odt', 'rtf', 'html', 'htm'].includes(ext)) return projectFromConverted(await convertDocument(name, bytes));
  if (isZip(bytes) || ['fadein', 'celtx', 'highland', 'wdz'].includes(ext)) {
    const { importZipApp } = await import('./apps');
    const r = await importZipApp(name, bytes);
    return projectFrom(name, r.blocks, r.title);
  }
  if (ext === 'fadein' || /<document[^>]+Open Screenplay Format/i.test(text().slice(0, 500))) {
    const { parseOsf } = await import('./apps');
    const r = parseOsf(text());
    return projectFrom(name, r.blocks, r.title);
  }
  // Fountain / Markdown / plain text
  const src = text();
  if (src.trim().startsWith('{')) { try { return loadProject(src); } catch { /* not JSON */ } }
  if (DOC_EXTENSIONS.includes(ext)) return projectFromConverted(await convertDocument(name, bytes));
  const r = parseFountain(src);
  return projectFrom(name, r.blocks, r.title as Partial<TitlePage>);
}

export async function importBytes(name: string, bytes: Uint8Array): Promise<void> {
  try {
    // Loose documents go through the preview; files that already are scripts open right away.
    const ext = extOf(name);
    if (DOC_EXTENSIONS.includes(ext) && !/^\s*(\{\s*"|<\?xml[^>]*>\s*<FinalDraft)/.test(new TextDecoder().decode(bytes.slice(0, 200)))) {
      const c = await convertDocument(name, bytes);
      if (!c.sure) { openModal('convert', { converted: c }); return; }
    }
    const p = await parseFile(name, bytes);
    // Imported .scriptz keep their id only if it does not collide with a project already in the library.
    if (getState().library.some((x) => x.id === p.id)) { p.id = uid(); p.revision = 1; }
    if (getState().modal?.kind === 'convert') closeModal();
    await adoptProject(p, { message: t('home.imported', { title: p.title || name }) });
  } catch (e) {
    toast(importError(e), 'error', undefined, 7000);
  }
}

export function importError(e: unknown): string {
  if (e instanceof ProjectFormatError) return e.message === 'newer-version' ? t('err.newerVersion') : t('err.invalidFile');
  const msg = String((e as Error)?.message ?? e);
  if (msg === 'unsupported-package') return t('err.unsupported');
  if (msg === 'no-text') return t('cv.err.noText');
  if (msg === 'old-doc') return t('cv.err.oldDoc');
  if ((e as Error)?.name === 'PasswordException') return t('cv.err.password');
  return t('err.generic', { msg });
}

export async function importWithPicker(): Promise<void> {
  const f = await pickFile([{ name: 'Guiones', extensions: IMPORT_EXTENSIONS }]);
  if (f) await importBytes(f.name, f.bytes);
}
