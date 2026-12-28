// Selve menuen ligger krypteret i snyd.lukket.json
import { snydModul } from './platform/web.js';
export const lavSnyd = (...a) => snydModul().lavSnyd(...a);
