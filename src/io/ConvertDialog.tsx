// Convert any document into a script: pick a file, drop it or paste the text. ScriptlZ detects each element and
// shows a preview where types, speakers and duplicated names can be corrected before creating the script.
import { useEffect, useMemo, useState, type ClipboardEvent } from 'react';
import { closeModal, getState } from '../app/store';
import { adoptProject } from '../app/actions';
import { pickFile } from '../platform';
import { TEMPLATES, getTemplate } from '../core/format';
import type { ElementType } from '../core/model';
import { parasFromHtml } from './detect';
import { convertDocument, convertParas, convertText, DOC_EXTENSIONS, type Converted } from './convert';
import { importError, projectFromConverted, titleFromFile } from './importers';
import { similarNames } from './stage';
import { t, tn } from '../i18n';
import { Button, Field, Modal, Spinner, cx } from '../ui/kit';
import { Icon } from '../ui/icons';

const TYPES: ElementType[] = ['act', 'scene', 'action', 'character', 'parenthetical', 'dialogue', 'transition', 'shot', 'centered', 'general', 'note'];
const LIMIT = 1500;

export default function ConvertDialog({ converted }: { converted?: Converted }) {
  const [doc, setDoc] = useState<Converted | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [onlyReview, setOnlyReview] = useState(false);
  const show = (c: Converted) => { setDoc(c); setName(c.title.title || titleFromFile(c.name)); setError(''); setOnlyReview(false); };
  // A file dropped on the window arrives already converted.
  useEffect(() => { if (converted) show(converted); }, [converted]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const b of doc?.blocks ?? []) c[b.type] = (c[b.type] ?? 0) + 1;
    return c;
  }, [doc]);
  const cast = useMemo(() => [...new Set((doc?.blocks ?? []).filter((b) => b.type === 'character').map((b) => b.text))], [doc]);
  const similar = useMemo(() => similarNames(doc?.blocks ?? []), [doc]);
  const pending = doc ? doc.blocks.filter((b) => doc.review[b.id]).length : 0;

  const pick = async () => {
    const f = await pickFile([{ name: t('cv.docs'), extensions: DOC_EXTENSIONS }]);
    if (!f) return;
    setBusy(true); setError('');
    try { show(await convertDocument(f.name, f.bytes)); } catch (e) { setError(importError(e)); } finally { setBusy(false); }
  };
  const onPaste = (e: ClipboardEvent) => {
    e.preventDefault();
    const html = e.clipboardData.getData('text/html');
    const text = e.clipboardData.getData('text/plain');
    if (!html && !text.trim()) return;
    const c = html ? convertParas('', parasFromHtml(html)) : convertText('', text);
    if (!c.blocks.some((b) => b.text.trim())) { setError(t('cv.err.noText')); return; }
    show(c);
  };
  const done = (d: Converted, id: string) => { const review = { ...d.review }; delete review[id]; return review; };
  const setType = (id: string, type: ElementType) => setDoc((d) => d && { ...d, blocks: d.blocks.map((b) => (b.id === id ? { ...b, type } : b)), review: done(d, id) });
  const setSpeaker = (id: string, text: string) => setDoc((d) => d && { ...d, blocks: d.blocks.map((b) => (b.id === id ? { ...b, text } : b)), review: done(d, id) });
  const accept = (id: string) => setDoc((d) => d && { ...d, review: done(d, id) });
  const merge = (from: string, to: string) => setDoc((d) => d && { ...d, blocks: d.blocks.map((b) => (b.type === 'character' && (b.text === from || b.text.startsWith(from + ' (')) ? { ...b, text: to + b.text.slice(from.length) } : b)) });

  const go = async () => {
    if (!doc) return;
    const p = projectFromConverted({ ...doc, name: (name || t('w.untitled')) + '.txt', title: { ...doc.title, title: name || doc.title.title || '' } });
    if (p.locale === 'es-LA') p.locale = getState().settings.defaultLocale;
    closeModal();
    await adoptProject(p, { message: t('home.imported', { title: p.title }) });
  };
  const filtered = doc && onlyReview && pending ? doc.blocks.filter((b) => doc.review[b.id]) : doc?.blocks ?? [];

  return (
    <Modal title={t('cv.title')} onClose={closeModal} size="xl" footer={<>
      {doc ? <Button kind="ghost" onClick={() => setDoc(null)}>{t('cv.again')}</Button> : null}
      <span className="grow" />
      <Button onClick={closeModal}>{t('act.cancel')}</Button>
      {doc ? <Button kind="primary" icon="check" onClick={() => void go()}>{t('cv.create')}</Button> : null}
    </>}>
      {!doc ? (
        <div className="cv-start">
          <div className="pi-art" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          <p>{t('cv.intro')}</p>
          {busy ? <div className="cv-busy" role="status"><Spinner /> {t('cv.reading')}</div> : <Button kind="primary" icon="file" onClick={() => void pick()}>{t('cv.pick')}</Button>}
          <small className="muted">{t('cv.formats')}</small>
          {error ? <p className="cv-error" role="alert"><Icon name="alert" size={16} /> {error}</p> : null}
          <div className="cv-or"><span>{t('cv.or')}</span></div>
          <div className="cv-paste" tabIndex={0} role="textbox" contentEditable suppressContentEditableWarning onPaste={onPaste} onInput={(e) => { e.currentTarget.textContent = ''; }} aria-label={t('cv.paste')} data-hint={t('cv.paste')} />
        </div>
      ) : (
        <>
          <div className="cv-top">
            <Field label={t('w.title')}><input className="input" value={name} placeholder={t('w.untitled')} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label={t('cv.format')}>
              <select className="select" value={doc.template} onChange={(e) => setDoc({ ...doc, template: e.target.value as Converted['template'] })}>
                {TEMPLATES.filter((x) => ['feature', 'tv', 'stage'].includes(x.id)).map((x) => <option key={x.id} value={x.id}>{t(x.name)}</option>)}
              </select>
            </Field>
          </div>
          <div className="pi-sum">
            <Icon name="check" size={16} />
            <span>{tn('pi.found', doc.blocks.length)}</span>
            <small className="muted">{TYPES.filter((ty) => counts[ty]).map((ty) => `${t('el.' + ty)} ${counts[ty]}`).join(' · ')}</small>
          </div>
          {similar.length ? (
            <div className="cv-same">
              <span>{t('cv.same')}</span>
              {similar.map(([a, b]) => <button key={a + b} type="button" className="cv-chip" onClick={() => merge(a, b)}>{t('cv.merge', { a, b })}</button>)}
            </div>
          ) : null}
          <div className="cv-hint">
            <span className="muted small">{pending ? tn('cv.review', pending) : t('pi.fix')}</span>
            {pending ? <Button small onClick={() => setOnlyReview(!onlyReview)}>{onlyReview ? t('cv.showAll') : t('cv.showReview')}</Button> : null}
          </div>
          <div className="pi-list">
            {filtered.slice(0, LIMIT).map((b) => {
              const why = doc.review[b.id];
              return (
                <div key={b.id} className={cx('pi-row', 't-' + b.type, why && 'check')}>
                  <select className="select sm" value={b.type} onChange={(e) => setType(b.id, e.target.value as ElementType)} aria-label={t('ed.element')}>
                    {TYPES.concat(getTemplate(doc.template).order.filter((x) => !TYPES.includes(x))).map((ty) => <option key={ty} value={ty}>{t('el.' + ty)}</option>)}
                  </select>
                  <div className="pi-text">
                    {why === 'speaker' && b.type === 'character'
                      ? <select className="select sm cv-who" value={b.text} onChange={(e) => setSpeaker(b.id, e.target.value)} aria-label={t('el.character')}>{cast.map((c) => <option key={c}>{c}</option>)}</select>
                      : b.text}
                    {why ? <span className="cv-why">{t('cv.why.' + why)} <button type="button" onClick={() => accept(b.id)}>{t('cv.ok')}</button></span> : null}
                  </div>
                </div>
              );
            })}
            {filtered.length > LIMIT ? <p className="muted small cv-more">{t('cv.more', { n: filtered.length - LIMIT })}</p> : null}
          </div>
        </>
      )}
    </Modal>
  );
}
