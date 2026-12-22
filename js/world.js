// Which world is being played. Each world keeps its own hero, rooms, stars and secrets; name and difficulty are shared.
import { data, world } from './save.js';
export const sunny = () => data.world === 'sunny';
export const wk = world;
