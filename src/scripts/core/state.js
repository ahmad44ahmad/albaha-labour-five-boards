/* the shared selection state and the filter board 4 reads */
import { EV, X } from './data.js';

/* b board; lens register, or 'p' for the private sector (board 1); q the last quarter drawn; sex and view, 'd' the gap or 'p' participation (board 2); yr and ind (board 3);
   y0..y1, t topic, k 'n' = only events with a figure (board 4); aw, am added jobs and where they come from, 'swap' or 'new', by the ladder, 'w' the women among the Saudis or 's' the Saudis among all (board 5); run: the years are playing */
export const st = { b: 0, lens: 'g', q: X.Q, sex: 't', view: 'd', yr: 2026, ind: 'wt', y0: 2016, y1: 2026, t: '', k: 'all', aw: 0, am: 0, jobs: 'swap', by: 'w', run: false };
export const F = (...skip) => EV.filter(e => (skip.includes('y') || (e.y >= st.y0 && e.y <= st.y1)) && (skip.includes('t') || !st.t || e.t === st.t) && (st.k === 'all' || e.n));
export const allYears = () => st.y0 === 2016 && st.y1 === 2026;
/* render() lives in controls.js; boards reach it through this hook */
export const hooks = { render: () => {} };
export const set = o => { Object.assign(st, o); hooks.render(); };
