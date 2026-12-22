/** Dipanggil setelah setiap tulis lokal (widget, pengingat). Memutus siklus impor repo ↔ services. */
type Listener = () => void;
const listeners = new Set<Listener>();

export function onDataChange(fn: Listener) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
export const emitDataChange = () => listeners.forEach((fn) => fn());
