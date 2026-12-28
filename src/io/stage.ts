// Working drafts written as a play: "NAME: line", "NAME (direction): line", stage directions in capitals,
// often glued to the speech they introduce ("LOOKS UP It is so tall…").
// No word of the source is changed or dropped: text is only split into elements. A speaker's name may be
// repeated as a cue when the draft leaves it implicit; those cues are reported for review.
import { uid, type Block, type ElementType, type TitlePage } from '../core/model';
import type { Para } from './detect';

export interface StageResult {
  blocks: Block[];
  title: Partial<TitlePage>;
  /** Cast list: character → actor (when given). */
  cast: Record<string, string>;
  /** Blocks worth a second look: the speaker was inferred, or a heading was guessed. */
  review: Record<string, 'speaker' | 'heading'>;
}

const NAME = String.raw`\p{L}[\p{L}\p{M}\p{N} .'’#-]{0,40}?`;
// NAME (direction): line · NAME.- line · NAME — line
const CUE = new RegExp(String.raw`^(${NAME})\s*(\([^)]{1,200}\))?\s*(?::|\.\s?[-–—]|\s[–—])\s*(.*)$`, 'su');
const HEADINGISH = /^(?:INT|EXT|INTERIOR|EXTERIOR)\b[.\s/]/i;
const CAST = /^(?:REPARTO|PERSONAJES|ELENCO|DRAMATIS PERSONAE|CAST(?: LIST| OF CHARACTERS)?|CHARACTERS|PERSONAGENS|PERSONNAGES|DISTRIBUTION|PERSONAGGI)\s*:?$/i;
const ORD = String.raw`(?:\d+|[IVXL]+|UNO|DOS|TRES|CUATRO|CINCO|SEIS|SIETE|PRIMER[OA]?|SEGUND[OA]|TERCER[OA]?|CUART[OA]|QUINT[OA]|[ÚU]LTIM[OA]|FINAL|ONE|TWO|THREE|FOUR|FIVE|UM|DOIS|TR[ÊE]S|PREMIER|DEUX|TROIS|PRIMO|DUE|TRE)`;
const ACT = new RegExp(String.raw`^(?:(?:ACTO|ACT|CANTO|PARTE|PART|JORNADA|ATO|ACTE|ATTO|CAP[ÍI]TULO)\s+${ORD}|(?:PRIMER|SEGUNDO|TERCER|CUARTO|QUINTO)\s+ACTO|PR[ÓO]LOGO|EP[ÍI]LOGO|PROLOGUE|EPILOGUE|INTERMEDIO|ENTREACTO)(?=$|[\s.:,–—-])`, 'iu');
const SCENE = new RegExp(String.raw`^(?:ESCENA|CUADRO|SCENE|CENA|SC[ÈE]NE|SCENA|SECUENCIA)\s+${ORD}(?=$|[\s.:,–—-])`, 'iu');
/** Words that open a stage direction rather than a scene title. */
const DIRECTION = /^(?:ENTRAN?|SALEN?|SE|MIRAN?|SUENAN?|LUCES|LUZ|APAG[ÓO]N|OSCURO|TEL[ÓO]N|SILENCIO|PAUSA|M[ÚU]SICA|TODOS|AMBOS|ENTERS?|EXITS?|EXEUNT|LIGHTS?|BLACKOUT|CURTAIN|SILENCE|PAUSE|ALL|BOTH|SAEM?|SAI|SILÊNCIO|ENTRENT?|SORT|SORTENT|ENTRANO|ESCE|ESCONO|FIN|THE END|FIM)(?=$|[\s.,:])/u;
const ADDRESS = /^\((?:(?:al?|a l[ao]s?|hacia|para|to|aside|aparte|ao|à|au|aux|al)\s(?!veces|pesar|menos|lo mejor|prop[óo]sito)|(?:aside|aparte)\)|\p{L}+(?:ando|iendo|endo|[áa]ndo\p{L}+|i[ée]ndo\p{L}+|ing)\b)/iu;

const letters = (s: string) => /\p{L}/u.test(s);
const isUp = (s: string) => letters(s) && s === s.toLocaleUpperCase();
const words = (s: string) => s.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const key = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase().replace(/[^\p{L}\p{N}]+/gu, '');
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

interface Cue { name: string; dir: string; rest: string }
/** A cue whose name is written in capitals and short enough to be a name. */
function upperCue(text: string): Cue | null {
  const m = CUE.exec(text);
  if (!m || HEADINGISH.test(text) || ACT.test(text) || SCENE.test(text) || CAST.test(text)) return null;
  const name = clean(m[1]);
  return isUp(name) && words(name).length <= 4 ? { name, dir: m[2] ?? '', rest: m[3].trim() } : null;
}

/** Names that work as cues: every "NAME:" in capitals, plus "Name:" when it comes back at least three times. */
function speakers(list: Para[]): Map<string, string> {
  const upper = new Map<string, string>();
  const mixed = new Map<string, { name: string; n: number }>();
  const add = (name: string) => { if (!upper.has(key(name))) upper.set(key(name), name); };
  for (const p of list) {
    const c = upperCue(p.text.trim());
    if (c) { if (words(c.name).length <= 2 || c.dir) add(c.name); continue; }
    const m = CUE.exec(p.text.trim());
    if (m && m[3] && words(m[1]).length <= 3 && /^\p{Lu}/u.test(m[1]) && !HEADINGISH.test(m[1])) {
      const k = key(m[1]);
      mixed.set(k, { name: clean(m[1]).toLocaleUpperCase(), n: (mixed.get(k)?.n ?? 0) + 1 });
    }
  }
  for (const [k, v] of mixed) if (v.n >= 3 && !upper.has(k)) upper.set(k, v.name);
  return upper;
}

/** Is this document a play-style draft? */
export function looksLikeStage(paras: Para[]): boolean {
  const list = paras.filter((p) => p.text.trim());
  if (!list.length || list.some((p) => p.style)) return false;
  if (list.filter((p) => HEADINGISH.test(p.text.trim())).length >= 2) return false;
  const names = speakers(list);
  let cues = 0;
  for (const p of list) { const m = CUE.exec(p.text.trim()); if (m && names.has(key(m[1]))) cues++; }
  return cues >= 3 && cues / list.length >= 0.12;
}

/** Length of the run of fully capitalized words at the start of a text (separators included). */
function capsRun(text: string): number {
  let end = 0;
  for (const m of text.matchAll(/\S+/g)) {
    if (letters(m[0]) && !isUp(m[0])) break;
    end = m.index + m[0].length;
  }
  // "…THE STAIRS Y ahora": a lone capital before lowercase opens the sentence, it is not part of the direction.
  const lone = /(^|\s)[¿¡"“«]*\p{Lu}$/u.exec(text.slice(0, end));
  if (lone && /^\s+\p{Ll}/u.test(text.slice(end))) return lone.index + lone[1].length;
  return end;
}

/** Speech → dialogue and parentheticals. A closing direction becomes action: a speech never ends in a parenthetical. */
function speech(text: string): { type: ElementType; text: string }[] {
  const out: { type: ElementType; text: string }[] = [];
  let from = 0;
  const say = (s: string) => { const v = s.trim(); if (v) out.push({ type: 'dialogue', text: v }); };
  for (const m of text.matchAll(/\([^()]{2,200}\)/g)) {
    const before = text.slice(from, m.index).trim();
    const after = text.slice(m.index + m[0].length).trim();
    const boundary = (!before || /[.!?…"”»]$/.test(before)) && (!after || /^[¿¡"“«\p{Lu}]/u.test(after));
    if (!boundary && !(ADDRESS.test(m[0]) && words(m[0]).length <= 8)) continue;
    // Punctuation right after a parenthesis belongs to the sentence: leave it alone.
    if (/^[.,;:!?]/.test(after)) continue;
    say(before);
    out.push({ type: after ? 'parenthetical' : 'action', text: m[0] });
    from = m.index + m[0].length;
  }
  say(text.slice(from));
  return out;
}

export function classifyStage(paras: Para[]): StageResult {
  const list = paras.filter((p) => p.text.trim()).map((p) => ({ ...p, text: clean(p.text) }));
  const names = speakers(list);
  const blocks: Block[] = [];
  const review: StageResult['review'] = {};
  const cast: Record<string, string> = {};
  const title: Partial<TitlePage> = {};
  const push = (type: ElementType, text: string) => { const b: Block = { id: uid(), type, text }; blocks.push(b); return b; };
  // Longest names first, so "GAVIOTA 1" wins over "GAVIOTA".
  const byLength = () => [...names.values()].sort((a, b) => b.length - a.length);
  const startsWithName = (s: string) => byLength().find((n) => s.startsWith(n) && !/^[\p{L}\p{N}]/u.test(s.slice(n.length))) ?? '';
  const firstName = (s: string) => {
    let best = '', at = Infinity;
    for (const n of byLength()) {
      const i = ` ${s.replace(/[^\p{L}\p{M}\p{N}]/gu, ' ')} `.indexOf(` ${n} `);
      if (i >= 0 && i < at) { at = i; best = n; }
    }
    return best;
  };
  const capsDirections = list.filter((p) => words(p.text.slice(0, capsRun(p.text))).length >= 4).length >= 2;
  let speaker = '';
  const say = (name: string, dir: string, rest: string, inferred = false) => {
    const c = push('character', name);
    if (inferred) review[c.id] = 'speaker';
    if (dir) push('parenthetical', dir);
    for (const s of speech(rest)) push(s.type, s.text);
    speaker = name;
  };

  let i = 0;
  // Title lines above the cast list, first act or first speech.
  const start = list.findIndex((p) => CAST.test(p.text) || ACT.test(p.text) || SCENE.test(p.text) || !!upperCue(p.text));
  const head = list.slice(0, Math.max(0, start));
  if (head.length && head.length <= 5 && head.every((p) => p.text.length <= 80 && !/[.:;,]$/.test(p.text)) && !DIRECTION.test(head[0].text)) {
    title.title = head[0].text;
    const by = /^(escrit[oa] por|gui[oó]n de|de|por|by|written by|a play by|roteiro de|di|texte de)\b\s*:?\s*(.*)$/i;
    const rest = head.slice(1).map((p) => p.text);
    const k = rest.findIndex((x) => by.test(x));
    if (k >= 0) { const m = by.exec(rest[k])!; title.credit = m[1]; title.authors = [m[2], ...rest.slice(k + 1)].filter(Boolean).join('\n'); if (k) title.notes = rest.slice(0, k).join('\n'); }
    else if (rest.length) title.notes = rest.join('\n');
    i = head.length;
  }

  for (; i < list.length; i++) {
    const p = list[i];
    const text = p.text;
    const next = list[i + 1];
    if (CAST.test(text)) {
      push('centered', text);
      // "NAME:" / "NAME: Actor" / "NAME, description" until the first act, scene, direction or real speech.
      while (list[i + 1]) {
        const q = list[i + 1];
        if (ACT.test(q.text) || SCENE.test(q.text) || q.text.length > 90) break;
        const m = CUE.exec(q.text);
        if (!m && (q.blankBefore && !/^\p{Lu}[^.]*,/u.test(q.text))) break;
        if (m && (words(m[3]).length > 6 || /[.!?]$/.test(m[3]))) break;
        if (m) { const n = clean(m[1]).toLocaleUpperCase(); names.set(key(n), n); cast[n] = clean(m[3]); }
        push('general', q.text);
        i++;
      }
      speaker = '';
      continue;
    }
    if (ACT.test(text) && text.length <= 80) { push('act', text); speaker = ''; continue; }
    if (SCENE.test(text) || (HEADINGISH.test(text) && text.length <= 100)) { push('scene', text); speaker = ''; continue; }

    // NAME: line
    const m = CUE.exec(text);
    const known = m ? names.get(key(m[1])) : undefined;
    if (m && known) { say(isUp(m[1]) ? clean(m[1]) : known, m[2] ?? '', m[3]); continue; }

    const run = capsRun(text);
    // Capitals up to a colon: "KEEPER FROM ABOVE: …" / "BRUNA SIGHS AND STARTS CLIMBING AGAIN (TO THE AUDIENCE): …"
    const colon = /^([^:()]+?)\s*(\([^)]{1,200}\))?\s*:\s+(.+)$/su.exec(text);
    if (colon && isUp(colon[1]) && !isUp(colon[3])) {
      const lead = clean(colon[1]);
      const opens = startsWithName(lead);
      const who = opens || firstName(lead) || speaker;
      if (who) {
        const extra = opens ? lead.slice(opens.length).replace(/^[\s,.-]+/, '') : lead;
        if (opens && words(extra).length <= 4) {
          say(who, extra ? `(${extra})` : '', '');
          if (colon[2]) push('parenthetical', colon[2]);
          for (const s of speech(colon[3])) push(s.type, s.text);
        } else {
          push('action', lead);
          say(who, colon[2] ?? '', colon[3], !opens);
        }
        continue;
      }
    }
    // A direction in capitals glued to the speech: "MIRA HACIA LA ESCALERA Hay que subir…"
    const lead = clean(text.slice(0, run)).replace(/\s*[-–—:]+$/, '');
    const rest = text.slice(run).trim();
    if (rest && words(lead).length >= 3 && /^[¿¡"“«(\p{Lu}]/u.test(rest)) {
      const opens = startsWithName(lead);
      const named = opens || firstName(lead);
      const last = blocks[blocks.length - 1];
      if (!named && speaker && words(lead).length <= 5 && last?.type === 'dialogue') {
        // Same speaker goes on: a parenthetical inside the speech.
        push('parenthetical', `(${lead})`);
        for (const s of speech(rest)) push(s.type, s.text);
        continue;
      }
      const who = named || speaker;
      if (who) { push('action', lead); say(who, '', rest, true); continue; }
    }
    if (isUp(text)) {
      const isolated = (!!p.blankBefore || i === 0) && (!next || !!next.blankBefore);
      if (isolated && words(text).length <= 6 && !/[.!?,;]$/.test(text) && !DIRECTION.test(text) && !startsWithName(text)) {
        review[push('scene', text).id] = 'heading';
        speaker = '';
      } else push('action', text);
      continue;
    }
    if (/^\([^()]*\)$/.test(text)) { push('action', text); continue; }
    // Plain paragraph. In drafts that write directions in capitals it can only be the same speech going on.
    const last = blocks[blocks.length - 1];
    if (speaker && last?.type !== 'action' && (capsDirections || !p.blankBefore)) { for (const s of speech(text)) push(s.type, s.text); continue; }
    push('action', text);
  }
  return { blocks, title, cast, review };
}

/** Pairs of cues that look like the same character ("GAVIOTA 1" / "GAVIOTA1", "NAR" / "NARRADOR"): [variant, main]. */
export function similarNames(blocks: Block[]): [string, string][] {
  const count = new Map<string, number>();
  for (const b of blocks) if (b.type === 'character') { const n = clean(b.text.replace(/\s*\(.*\)\s*$/, '')); if (n) count.set(n, (count.get(n) ?? 0) + 1); }
  const list = [...count.keys()];
  const out: [string, string][] = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const [a, b] = [list[i], list[j]];
    const [ka, kb] = [key(a), key(b)];
    if (ka === kb) { out.push(count.get(a)! < count.get(b)! ? [a, b] : [b, a]); continue; }
    const [short, long] = ka.length < kb.length ? [a, b] : [b, a];
    if (key(short).length >= 3 && words(long).length === 1 && key(long).length - key(short).length >= 3 && key(long).startsWith(key(short))) out.push([short, long]);
  }
  return out;
}
