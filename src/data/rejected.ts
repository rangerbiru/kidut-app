import { createMMKV } from 'react-native-mmkv';

const store = createMMKV({ id: 'kidut-rejected' });
export interface Rejected { table: string; id: string; code?: string; message: string }

export const listRejected = (): Rejected[] => JSON.parse(store.getString('list') ?? '[]') as Rejected[];
export const recordRejected = (r: Rejected) => store.set('list', JSON.stringify([r, ...listRejected()].slice(0, 50)));
export const clearRejected = () => store.remove('list');
