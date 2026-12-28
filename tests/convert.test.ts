import { test, eq, ok } from './harness';
import { convertParas, convertText, applyCast } from '../src/io/convert';
import { parasFromText } from '../src/io/detect';
import { similarNames } from '../src/io/stage';
import { linesToParas, isScriptLayout, type PdfLine } from '../src/io/pdfImport';
import { rtfParas, odtParas } from '../src/io/docs';
import { emptyProject } from '../src/core/model';
import { parseFile } from '../src/io/importers';

const DRAFT = [
  'REPARTO', 'BRUNA: Ema', 'EL FARERO:', 'GAVIOTA 1:', '',
  'ACTO I', '',
  'ENTRA BRUNA Y MIRA EL FARO COMO SI FUERA UN GIGANTE Nunca pensé que sería tan alto.',
  'MIRA HACIA LA ESCALERA Y ahora hay que subir (al público) Siempre hay que subir.',
  'EL FARERO DESDE ARRIBA: ¡Son doscientos escalones!',
  'BRUNA (harta): Ya los conté. (Se sienta)',
  'BRUNA SUSPIRA, SE LEVANTA Y EMPIEZA A SUBIR DE NUEVO (al público): Deséenme suerte.', '',
  'SALE POR LA ESCALERA', '',
  'LA TORMENTA', '',
  'GAVIOTA 1: Va a llover.', '',
  'Siempre llueve cuando sube alguien.', '',
  'GAVIOTA1: Te lo dije.',
].join('\n');
const flat = (s: string) => s.replace(/[^\p{L}\p{N}]+/gu, '');

test('convert: play-style draft with directions glued to the speech', () => {
  const c = convertText('x.txt', DRAFT);
  eq(c.template, 'stage');
  eq(c.blocks.map((b) => b.type + ':' + b.text), [
    'centered:REPARTO', 'general:BRUNA: Ema', 'general:EL FARERO:', 'general:GAVIOTA 1:', 'act:ACTO I',
    'action:ENTRA BRUNA Y MIRA EL FARO COMO SI FUERA UN GIGANTE', 'character:BRUNA', 'dialogue:Nunca pensé que sería tan alto.',
    'parenthetical:(MIRA HACIA LA ESCALERA)', 'dialogue:Y ahora hay que subir', 'parenthetical:(al público)', 'dialogue:Siempre hay que subir.',
    'character:EL FARERO', 'parenthetical:(DESDE ARRIBA)', 'dialogue:¡Son doscientos escalones!',
    'character:BRUNA', 'parenthetical:(harta)', 'dialogue:Ya los conté.', 'action:(Se sienta)',
    'action:BRUNA SUSPIRA, SE LEVANTA Y EMPIEZA A SUBIR DE NUEVO', 'character:BRUNA', 'parenthetical:(al público)', 'dialogue:Deséenme suerte.',
    'action:SALE POR LA ESCALERA', 'scene:LA TORMENTA',
    'character:GAVIOTA 1', 'dialogue:Va a llover.', 'dialogue:Siempre llueve cuando sube alguien.',
    'character:GAVIOTA1', 'dialogue:Te lo dije.',
  ]);
});

test('convert: keeps every word, reports guesses, actors and duplicated names', () => {
  const c = convertText('x.txt', DRAFT);
  const added = c.blocks.filter((b) => c.review[b.id] === 'speaker');
  eq(added.map((b) => b.text), ['BRUNA']);
  eq(c.blocks.filter((b) => c.review[b.id] === 'heading').map((b) => b.text), ['LA TORMENTA']);
  // The only text not in the source are repeated cues.
  const src = flat(DRAFT);
  for (const b of c.blocks) ok(src.includes(flat(b.text)), b.text);
  eq(flat(c.blocks.filter((b, i) => !(b.type === 'character' && /^BRUNA SUSPIRA/.test(c.blocks[i - 1].text)) && !added.includes(b)).map((b) => b.text).join('')), src);
  eq(similarNames(c.blocks), [['GAVIOTA1', 'GAVIOTA 1']]);
  const p = emptyProject();
  applyCast(p, c.cast);
  eq(Object.values(p.characters).map((x) => [x.name, x.actor]), [['BRUNA', 'Ema']]);
});

test('convert: names in lower case and dash cues', () => {
  const c = convertText('x.txt', 'Escena 1\nMara: Hola.\nTomás: ¿Qué hacés?\nMara: Nada.\nTomás (serio): Decime.\nMara: No.\nTomás: Bueno.');
  eq(c.blocks.slice(0, 5).map((b) => b.type + ':' + b.text), ['scene:Escena 1', 'character:MARA', 'dialogue:Hola.', 'character:TOMÁS', 'dialogue:¿Qué hacés?']);
  const d = convertText('x.txt', 'HAMLET.— Ser o no ser.\nOFELIA.— Mi señor.\nHAMLET.— Vete.');
  eq(d.blocks.map((b) => b.type), ['character', 'dialogue', 'character', 'dialogue', 'character', 'dialogue']);
});

test('convert: a film script and prose do not turn into a play', () => {
  const film = convertParas('x', parasFromText('INT. FARO - NOCHE\nMARA TORRES entra corriendo.\nMARA\nHola.\nEXT. MUELLE - DÍA\nEl mar.'));
  eq([film.template, ...film.blocks.map((b) => b.type)], ['feature', 'scene', 'action', 'character', 'dialogue', 'scene', 'action']);
  const prose = convertParas('x', parasFromText('Lista de compras: pan y leche.\nEl faro estaba solo.\nNadie subía.\nLlovía mucho: era junio.'));
  eq(prose.blocks.map((b) => b.type), ['action', 'action', 'action', 'action']);
});

test('PDF of a plain document: wrapped lines are joined, typed line breaks are kept', () => {
  // Proportional text, one left margin at x=72, wrapping at x=523.
  let y = 720;
  const L = (text: string, end: number, gap = 14.5, page = 1): PdfLine => ({ page, x: 72, y: (y -= gap), text, size: 11, end, pageW: 595 });
  const lines = [
    L('BRUNA: Nunca pensé que este faro sería tan pero tan alto como para que', 515), L('subirlo llevara toda la tarde.', 220),
    L('EL FARERO: Doscientos escalones y ni uno menos, contados dos veces hoy.', 505), L('BRUNA (harta): Ya sé.', 180),
    L('EL FARERO: Entonces subí.', 200, 29), L('1', 78, 300),
  ];
  ok(!isScriptLayout(lines));
  eq(linesToParas(lines).map((p) => [p.text, !!p.blankBefore]), [
    ['BRUNA: Nunca pensé que este faro sería tan pero tan alto como para que subirlo llevara toda la tarde.', false],
    ['EL FARERO: Doscientos escalones y ni uno menos, contados dos veces hoy.', false], ['BRUNA (harta): Ya sé.', false], ['EL FARERO: Entonces subí.', true],
  ]);
});

test('PDF exported by ScriptlZ still reads as a script', async () => {
  const { readFileSync } = await import('node:fs');
  const { loadProject } = await import('../src/core/migrate');
  const { scriptToPdf } = await import('../src/io/pdf/script');
  const demo = loadProject(JSON.parse(readFileSync('tests/fixtures/La_ultima_luz.scriptz', 'utf8')));
  const f = (n: string) => new Uint8Array(readFileSync('src/assets/fonts/' + n));
  const fonts = { regular: f('LiberationMono-Regular.ttf'), bold: f('LiberationMono-Bold.ttf'), italic: f('LiberationMono-Italic.ttf'), boldItalic: f('LiberationMono-BoldItalic.ttf'), fallback: f('DejaVuSansMono.ttf'), fallbackBold: f('DejaVuSansMono-Bold.ttf') };
  const r = await scriptToPdf(demo, fonts as never, {});
  const p = await parseFile('La_ultima_luz.pdf', (r as unknown as { bytes: Uint8Array }).bytes ?? r);
  eq(p.template, 'feature');
  const n = (bs: { type: string }[], ty: string) => bs.filter((b) => b.type === ty).length;
  eq(n(p.blocks, 'scene'), n(demo.blocks, 'scene'));
  ok(n(p.blocks, 'dialogue') >= n(demo.blocks, 'dialogue') * 0.9, 'dialogue');
});

test('RTF: accents, unicode, breaks and skipped tables', () => {
  const src = String.raw`{\rtf1\ansi{\fonttbl{\f0 Arial;}}{\*\generator X;}\pard BRUNA: Subi\'f3 r\u225?pido \u8212\'97 dijo.\par\par\pard\qc ACTO I\line fin \{x\}\par}`;
  eq(rtfParas(src).map((p) => [p.text, !!p.center, !!p.blankBefore]), [['BRUNA: Subió rápido — dijo.', false, false], ['ACTO I', true, true], ['fin {x}', true, false]]);
});

test('ODT: inherited styles, spaces and line breaks', () => {
  const xml = '<office:automatic-styles><style:style style:name="P1" style:parent-style-name="C"><style:paragraph-properties fo:text-align="center"/></style:style></office:automatic-styles><office:text><text:p text:style-name="P1">ACTO I</text:p><text:p/><text:p text:style-name="C">BRUNA:<text:s/>Hola &amp; <text:span>chau</text:span><text:line-break/>Sí.</text:p></office:text>';
  const styles = '<style:style style:name="C"><style:paragraph-properties fo:margin-left="1in"/></style:style>';
  eq(odtParas(xml, styles).map((p) => [p.text, p.indent, !!p.center, !!p.blankBefore]), [['ACTO I', 10, true, false], ['BRUNA: Hola & chau', 10, false, true], ['Sí.', 10, false, false]]);
});
