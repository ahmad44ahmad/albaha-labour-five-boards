/* the figures and the events, read from <script id="data"> */
import { stats } from './stats.js';
export const D = JSON.parse(document.getElementById('data').textContent);
export const X = stats(D);
export const EV = D.ev, TP = ['t', 'r', 'j', 'h', 'w', 'q'];
export const YS = [...Array(11)].map((_, i) => 2016 + i), YR = YS.slice(1);
