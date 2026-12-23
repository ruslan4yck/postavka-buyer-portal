import rawOrder from './order.json';
import { parseOrder } from '../lib/parse';

/** Исходная заявка №853933 из order.json. Единственный источник основных данных. */
export const sourceOrder = parseOrder(rawOrder);
