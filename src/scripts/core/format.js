/* number and Arabic plural formatting */
export const ltr = s => '<span dir="ltr">' + s + '</span>';
/* prose: a percentage keeps its sign on the right side of the number inside Arabic text */
export const bd = s => s.replace(/\d[\d.,]*%/g, ltr);
export const nf = n => Math.round(n).toLocaleString('en-US');
/* one decimal, halves up (6.45 is 6.5 however the float is stored) */
export const r1 = v => (Math.round((Math.abs(v) + 1e-9) * 10) / 10).toFixed(1);
export const p1 = v => r1(v) + '%';
/* a difference in points, with its sign */
export const pp = v => (v > 0 ? '+' : v < 0 ? '−' : '') + r1(v);
export const form = (n, one, two, few, acc, gen) => { const r = n % 100; return n === 0 ? 'لا ' + few : n === 1 ? one : n === 2 ? two : r >= 3 && r <= 10 ? nf(n) + ' ' + few : r >= 11 ? nf(n) + ' ' + acc : nf(n) + ' ' + gen; };
export const cnt = n => form(n, 'حدث واحد', 'حدثان', 'أحداث', 'حدثاً', 'حدث');
/* the later rows of an event, which its sheet shows under it */
export const later = n => form(n, 'متابعة واحدة', 'متابعتان', 'متابعات', 'متابعة', 'متابعة');
export const ORD = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة', 'الحادية عشرة', 'الثانية عشرة', 'الثالثة عشرة'];
export const day = iso => { const [y, m, d] = iso.split('-').map(Number); return ltr(`${d}/${m}/${y}`) + ' م'; };
