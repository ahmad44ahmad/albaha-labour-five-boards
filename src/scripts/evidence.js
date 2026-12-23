/* the evidence dialog: the events behind any number, each with its source */
import { D } from './core/data.js';
import { $, el, narrow } from './core/dom.js';
import { cnt, day, bd } from './core/format.js';

/* es = the events; each brings the later rows of the same matter (also), or those of them that `later` keeps. The title counts the events */
export const open = (title, es, later = () => true) => {
  $('#dt').innerHTML = title + (es.length > 1 ? ': ' + cnt(es.length) : '');
  $('#dl').replaceChildren(...[...es].sort((a, b) => a.iso < b.iso ? -1 : 1).flatMap(e => [e, ...(e.also || []).filter(later)]).map(e => {
    const li = el('li', e.n ? 'm' : ''); li.append(el('p', '', bd(e.e)), el('p', '', day(e.iso) + ' · ' + (D.topics[e.t] || (es.includes(e) ? title : 'متابعة')) + (e.v ? ' · ' + e.v.map(g => `<span class="tag">${g}</span>`).join(' ') : '')));
    const p = el('p', '', 'المصدر: '), a = el('a'); a.href = e.u; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = e.s; a.dir = /[ء-ي]/.test(e.s) ? 'rtl' : 'ltr'; p.append(a); li.append(p); return li; }));
  $('#dlg').showModal(); $('#dlg').scrollTop = 0;
  // on a phone the back gesture closes the sheet instead of leaving the page: the open sheet is a history entry
  if (narrow()) { try { history.pushState({ sheet: 1 }, ''); } catch {} $('#dt').tabIndex = -1; $('#dt').focus(); }
};
export const initEvidence = () => {
  $('#dlg').addEventListener('close', () => { if (history.state?.sheet) history.back(); });
  addEventListener('popstate', () => { if ($('#dlg').open) $('#dlg').close(); });
  $('#dx').onclick = () => $('#dlg').close(); $('#dlg').onclick = ev => { if (ev.target.id === 'dlg') $('#dlg').close(); }; };
