/**
 * Tarik-untuk-muat-ulang di semua layar. UI tidak mengenal layanan; _layout mendaftarkan apa yang
 * dikerjakan (sambung ulang sinkron, perawatan) lewat setRefreshHandler.
 */
let handler: (() => Promise<void>) | null = null;

export const setRefreshHandler = (fn: (() => Promise<void>) | null) => { handler = fn; };
export const getRefreshHandler = () => handler;
