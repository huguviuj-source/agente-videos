// Tiempos por palabra: todo el corto cuelga de aquí, así que si cambia la voz se acomoda solo.
export const { words: WORDS } = await (await fetch("/estacionamiento/words.json")).json();
const llana = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
/** cuadro en que parte la palabra (n = 0 la primera vez que se dice, 1 la segunda...). Sin tildes ni signos */
export const w = (txt, n = 0) => { const q = WORDS.filter((p) => llana(p.w) === llana(txt))[n]; if (!q) throw new Error("palabra no encontrada: " + txt + " " + n); return Math.round(q.t * 30); };
/** cuadro en que termina la palabra */
export const wf = (txt, n = 0) => { const q = WORDS.filter((p) => llana(p.w) === llana(txt))[n]; return Math.round((q.t + q.d) * 30); };
const fin = WORDS[WORDS.length - 1];
export const TOTAL = Math.round((fin.t + fin.d) * 30) + 9; // termina 0,3 s después de la última palabra
export const s = (q) => Math.max(0, q / 30);
