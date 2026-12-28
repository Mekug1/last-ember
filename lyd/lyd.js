// GLØDEVAGTEN, lydafdelingen: indgangen for resten af spillet. Se LYD.md.
import { land } from '../sim.js';
import { skabLydmotor } from './lydmotor.js';
export const lavLyd = () => skabLydmotor({ land });
