/* the evidence dialog: the events behind any number, each with its source */
import { D } from './core/data.js';
import { $, el, narrow } from './core/dom.js';
import { cnt, later as more, day, bd } from './core/format.js';
import { FIND } from '../data/copy.js';

/* one spelling for the search: no marks (a hamza on its letter is one, once the letter is taken apart), ه for ة and ي for ى, any keyboard's digits,
   no comma inside a number, small Latin letters */
export const plain = s => s.normalize('NFD').replace(/[\p{M}\p{Lm}]/gu, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\p{Nd}/gu, d => d.codePointAt(0) & 15).replace(/(\d),(?=\d)/g, '$1').toLowerCase();
/* the rows of the open sheet, each with the text the search reads: its words, its year, its source. Every word typed must be there */
const MANY = 6; let rows = [];
const find = () => {
  const w = plain($('#dq').value).split(/\s+/).filter(Boolean); let n = 0;
  rows.forEach(([li, s]) => { li.hidden = !w.every(x => s.includes(x)); n += !li.hidden; });
  $('#dm').textContent = !w.length ? '' : n ? FIND.n(n) : FIND.none; $('#dlg').scrollTop = 0;
};

/* es = the events; each brings the later rows of the same matter (also), or those of them that `later` keeps. The title counts the events, and the later
   rows apart from them. The oldest stands first, unless they are given in an order of their own (asGiven) */
export const open = (title, es, later = () => true, asGiven = false) => {
  const all = (asGiven ? es : [...es].sort((a, b) => a.iso < b.iso ? -1 : 1)).flatMap(e => [e, ...(e.also || []).filter(later)]), extra = all.length - es.length;
  rows = []; $('#dt').innerHTML = title + (es.length > 1 ? ': ' + cnt(es.length) + (extra ? '، و' + more(extra) : '') : '');
  $('#dl').replaceChildren(...all.map(e => {
    const li = el('li', e.n ? 'm' : ''); li.append(el('p', '', bd(e.e)), el('p', '', day(e.iso) + ' · ' + (D.topics[e.t] || (es.includes(e) ? title : 'متابعة')) + (e.v ? ' · ' + e.v.map(g => `<span class="tag">${g}</span>`).join(' ') : '')));
    const p = el('p', '', 'المصدر: '), a = el('a'); a.href = e.u; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = e.s; a.dir = /[ء-ي]/.test(e.s) ? 'rtl' : 'ltr'; p.append(a); li.append(p); rows.push([li, plain([e.e, e.iso.slice(0, 4), e.s].join(' '))]); return li; }));
  $('#dq').value = ''; $('#dq').hidden = rows.length <= MANY; find();
  $('#dlg').showModal(); $('#dlg').scrollTop = 0; // the close button has the focus: it stands before the field, so no keyboard rises on a phone
  // on a phone the back gesture closes the sheet instead of leaving the page: the open sheet is a history entry
  if (narrow()) { try { history.pushState({ sheet: 1 }, ''); } catch {} $('#dt').tabIndex = -1; $('#dt').focus(); }
};
export const initEvidence = () => {
  const q = $('#dq'); q.placeholder = FIND.hint; q.addEventListener('input', find);
  // Escape empties the field first and closes the sheet next: left alone, Safari's engine closes at once
  q.addEventListener('keydown', ev => { if (ev.key === 'Escape' && q.value) { ev.preventDefault(); q.value = ''; find(); } });
  $('#dlg').addEventListener('close', () => { if (history.state?.sheet) history.back(); });
  addEventListener('popstate', () => { if ($('#dlg').open) $('#dlg').close(); });
  $('#dx').onclick = () => $('#dlg').close(); $('#dlg').onclick = ev => { if (ev.target.id === 'dlg') $('#dlg').close(); }; };
