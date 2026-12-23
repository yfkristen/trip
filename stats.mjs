// 雪梨攻略瀏覽統計：node sydney/stats.mjs
// 計數存在 abacus.jasoncameron.dev（免註冊計數器），namespace = yfkristen-trip-sydney。
// 只有 https://yfkristen.github.io/trip/ 上的開啟才會記錄；網址加 ?me 打開過的裝置不記錄。
// 計數器超過約半年沒有任何新紀錄會被服務自動清掉。
import { readFileSync } from 'node:fs';
const NS = 'yfkristen-trip-sydney', API = 'https://abacus.jasoncameron.dev/get/' + NS + '/';
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const js = html.slice(html.indexOf('const SNACKS = ['), html.indexOf('const esc ='));
const data = new Function(js + 'return {零食: SNACKS.concat(ODD), 在地美食: FOOD, 其他: CHEMIST.concat(MISC)};')();
// 擁有者自己看的次數（計數器只能加不能減，回報時扣掉）。2026-12-22：擁有者確認第一次的手機開啟是自己。
const OWN = { open: 1, 'open-m': 1, visitor: 1, 'tab-snacks': 1, 'tab-food': 1, 'tab-chemist': 2 };
const get = async k => { try { const r = await (await fetch(API + k)).json(); return Math.max(0, (r.value ?? 0) - (OWN[k] ?? 0)); } catch { return '?'; } };
const rows = [['開啟次數', 'open'], ['  手機', 'open-m'], ['  電腦', 'open-d'], ['不同裝置數（約略人數）', 'visitor'],
  ['點「私心推薦零食」分頁', 'tab-snacks'], ['點「在地美食」分頁', 'tab-food'], ['點「其他」分頁', 'tab-chemist'], ['點開照片（總計）', 'photo']];
for (const [name, k] of rows) console.log(name.padEnd(12, '　'), await get(k));
// 開啟時間（台灣時間）：從 2026-12-23 起每天一個 d-YYYYMMDD，有開啟的那天再查每小時 t-YYYYMMDD-HH-m/d
console.log('\n開啟時間（台灣時間）：');
const fmt = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d).replaceAll('-', '');
const today = fmt(new Date());
let any = false;
for (let t = Date.UTC(2026, 11, 23); fmt(new Date(t)) <= today; t += 864e5) {
  const day = fmt(new Date(t));
  if (!(await get('d-' + day))) continue;
  any = true;
  const parts = [];
  for (let h = 0; h < 24; h++) for (const [dv, nm] of [['m', '手機'], ['d', '電腦']]) {
    const n = await get(`t-${day}-${String(h).padStart(2, '0')}-${dv}`);
    if (n) parts.push(`${h}點 ${nm}×${n}`);
  }
  console.log(`  ${day.slice(4, 6)}/${day.slice(6)}：${parts.join('、')}`);
}
if (!any) console.log('  （2026/12/23 之後還沒有紀錄）');
console.log('\n各卡片照片被點開次數：');
for (const [sec, items] of Object.entries(data)) for (const it of items) {
  if (!it.images?.length) continue;
  const n = await get('p-' + it.images[0].id);
  if (n) console.log(`  [${sec}] ${[it.brand, it.name].filter(Boolean).join(' ')}：${n}`);
}
