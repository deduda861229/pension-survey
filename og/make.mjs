/* 카톡 미리보기 로봇: 공개 시트를 읽어 펜션마다 p/<접수번호>/ 에 그림(preview.jpg)과 짧은 주소(index.html)를 만듦.
   GitHub 가 10분마다 돌림 (.github/workflows/og.yml).  node og/make.mjs --check = 할 일이 있는지만 봄 */
import fs from "node:fs"; import path from "node:path"; import { createHash } from "node:crypto"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module";
const H = path.dirname(fileURLToPath(import.meta.url)), OUT = process.env.OG_OUT || path.join(H, "..", "p"), CHECK = process.argv.includes("--check");
const SITE = "https://deduda861229.github.io/pension-survey/", LIVE = "1RaRC5LSBEoYt9K0VlvDZu0NgzTI-M7P3wKTMO7hSryA";
const VER = "1";                                   // 그림 모양을 바꾸면 숫자를 올림 → 모두 다시 만듦
const SKIP = new Set(["1221-114455"]);             // 라온포레는 옛 화면 그대로
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const photoUrl = c => /^d\.[\w-]{20,80}$/.test(c || "") ? `https://lh3.googleusercontent.com/d/${c.slice(2)}=w1400` : /^https:\/\/[^\s"'<>\\]+$/.test(c || "") ? c : "";

async function rows() {
  if (process.env.OG_ROWS) return JSON.parse(fs.readFileSync(process.env.OG_ROWS, "utf8"));   // 시험용
  const s = await (await fetch(`https://docs.google.com/spreadsheets/d/${LIVE}/gviz/tq?tqx=out:json&headers=1&tq=${encodeURIComponent("select A,B")}`, { signal: AbortSignal.timeout(20000) })).text();
  const o = JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1)); if (o.status !== "ok") throw Error("시트 상태 " + o.status);
  return o.table.rows.map(r => [r.c?.[0]?.v, r.c?.[1]?.v]);
}
/* 보여 줄 사진: 수영장 → 바깥 풍경 → 스파 → 객실 → 표지 */
export const pick = c => { const at = k => (c.film || []).find(f => f?.id === k)?.photo; for (const k of ["pool", "nature", "spa", "room", "kids"]) { const u = photoUrl(at(k)); if (u) return u; } return photoUrl(c.cover); };
/* 열쇠고리에 새길 이름: 낱말에서 끊고, 긴 것은 반으로 */
const TAIL = /^(.{2,}?)(키즈풀빌라|풀빌라펜션|풀빌라|애견펜션|커플펜션|키즈펜션|펜션|글램핑|캠핑장|카라반|리조트|하우스|스테이|빌리지|호텔|민박)$/;
export function lines(name) {
  let L = String(name || "").trim().split(/\s+/).filter(Boolean); if (L.length > 1 && L.at(-1) === "펜션") L.pop();   // 자리가 좁아 뒤의 "펜션"은 뺌
  L = L.flatMap(w => { const m = w.match(TAIL); return w.length > 4 && m ? [m[1], m[2]] : [w]; }).flatMap(w => { const m = w.match(/^([가-힣]{2,})(\d+.*)$/) || w.match(/^([A-Za-z]{3,})(\d+.*)$/); return m ? [m[1], m[2]] : [w]; });
  if (L.length === 1 && /^[가-힣]{5,}$/.test(L[0])) { const w = L[0], m = w.match(/^(스테이|글램핑|펜션|카라반)(.{2,5})$/); L = m ? [m[1], m[2]] : w.match(new RegExp(".{1," + Math.ceil(w.length / (w.length > 8 ? 3 : 2)) + "}", "g")); }
  L = L.flatMap(w => { const n = /^[\x20-\x7e]+$/.test(w) ? 9 : 5; if (w.length <= n) return [w]; const k = Math.ceil(w.length / Math.ceil(w.length / n)), o = []; for (let i = 0; i < w.length; i += k) o.push(w.slice(i, i + k)); return o; });
  while (L.length > 4) { let b = 0; for (let i = 1; i < L.length - 1; i++) if ((L[i] + L[i + 1]).length < (L[b] + L[b + 1]).length) b = i; L.splice(b, 2, L[b] + " " + L[b + 1]); }
  return L;
}
const page = (id, name, key) => `<!DOCTYPE html>
<html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(name)} 이용 안내</title>
<meta name="description" content="도착 전에 1분만 보고 오세요">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(name)} 이용 안내">
<meta property="og:description" content="도착 전에 1분만 보고 오세요">
<meta property="og:image" content="${SITE}p/${id}/preview.jpg?v=${key}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<script>location.replace("../../g/?p=${id}&k=1" + location.hash)</script>
<style>body{margin:0;background:#0b2b2a}a{color:#fff}</style></head>
<body data-key="${key}"><noscript><a href="../../g/?p=${id}">이용 안내 열기</a></noscript></body></html>
`;
const b64 = (b, t = "image/jpeg") => `data:${t};base64,${b.toString("base64")}`;
const card = (L, photo, stone) => { const text = L.join(""); return `<!DOCTYPE html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@500;700&text=${encodeURIComponent([...new Set(text + "기다리고있었습니다")].join(""))}">
<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;position:relative;overflow:hidden;background:url(${stone}) 0 0/1200px 630px;font-family:"Noto Serif KR"}
.d{position:absolute;inset:0;background:linear-gradient(90deg,#070b0966,transparent 60%)}.d.n{background:linear-gradient(90deg,#070b09c4 0,#070b0970 42%,transparent 66%)}
h1{position:absolute;left:78px;top:212px;font-weight:500;font-size:76px;line-height:1.32;letter-spacing:-.045em;color:#f3ead6}
.f{position:absolute;left:70px;top:88px;width:640px;height:446px;background:#f4f1ea;padding:15px;transform:rotate(-2.6deg);box-shadow:0 1px 1px #0006,-6px 10px 14px #0007,-22px 34px 60px #000a}
.f i{display:block;width:100%;height:100%;background:url(${photo}) 50% 45%/cover;filter:saturate(.9) contrast(1.03) brightness(.97)}
.f:after{content:"";position:absolute;inset:0;background:linear-gradient(118deg,#0b0f0c70 0,#0b0f0c1c 34%,#fff3d626 58%,#0b0f0c26 80%,#fff3d61c)}
.t{position:absolute;left:993px;top:372px;transform:translate(-50%,-50%) rotate(-13.5deg);text-align:center;font-weight:700;line-height:1.14;letter-spacing:-.03em;white-space:nowrap;color:#46300f;opacity:.88;mix-blend-mode:multiply;filter:blur(.3px)}
.t2{color:#ffe9b4;opacity:.5;mix-blend-mode:screen;margin:1.5px 0 0 1.5px;filter:blur(.6px)}</style>
<body>${photo ? `<div class="d"></div><div class="f"><i></i></div>` : `<div class="d n"></div><h1>기다리고<br>있었습니다</h1>`}
${["t t2", "t"].map(c => `<div class="${c}">${L.map(x => `<span>${esc(x)}</span>`).join("<br>")}</div>`).join("")}
<script>/* 타원(가로 반지름 65, 세로 122) 안에 들어가는 가장 큰 글자 */
window.fit=()=>{const T=[...document.querySelectorAll(".t")],m=document.createElement("canvas").getContext("2d"),L=[...T[1].querySelectorAll("span")].map(x=>x.textContent);let s=L.length>1?56:64;
for(;s>14;s--){m.font="700 "+s+"px 'Noto Serif KR'";if(L.every((x,i)=>{const w=m.measureText(x).width*.97/2,y=Math.abs(i-(L.length-1)/2)*s*1.14+s*.42;return y<122&&w<=65*Math.sqrt(1-(y/122)**2)}))break}
T.forEach(t=>t.style.fontSize=s+"px");return s}</script>`; };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
async function main() {
  let R; try { R = await rows(); } catch (e) { console.log("시트를 못 읽음. 다음 차례에 다시:", e.message); return; }
  if (!R.some(r => r[0] === "shops")) { console.log("시트가 이상함 (shops 줄 없음). 아무것도 안 함"); return; }
  const todo = [], keep = new Set();
  for (const [id, v] of R) {
    if (!/^\d[\w-]{3,39}$/.test(id || "") || SKIP.has(id)) continue; let c; try { c = JSON.parse(v); } catch (e) { if (v) keep.add(id); continue; } if (!c?.name) continue; keep.add(id);
    const name = String(c.name).trim().slice(0, 40), want = pick(c), k = u => createHash("sha1").update([VER, id, name, u].join("\n")).digest("hex").slice(0, 10);
    const f = path.join(OUT, id, "index.html"), now = fs.existsSync(f) && fs.existsSync(path.join(OUT, id, "preview.jpg")) ? fs.readFileSync(f, "utf8").match(/data-key="(\w+)"/)?.[1] : "";
    if (now !== k(want)) todo.push({ id, name, want, k, now });
  }
  const gone = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter(x => /^\d[\w-]+$/.test(x) && !keep.has(x)) : [];
  if (CHECK) { const n = todo.length + gone.length; console.log("할 일", n, todo.map(x => x.id).join(" ")); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, "need=" + (n ? 1 : 0) + "\n"); return; }
  for (const x of gone) { fs.rmSync(path.join(OUT, x), { recursive: true }); console.log("내린 펜션 지움", x); }
  if (!todo.length) return console.log("새로 만들 것 없음");
  const { chromium } = createRequire(process.env.OG_PW || path.join(H, "x.js"))("playwright-core"), b = await chromium.launch({ channel: "chrome" }), stone = b64(fs.readFileSync(path.join(H, "stone.jpg"))); let bad = 0;
  for (const x of todo) try {
    let photo = "", used = ""; if (x.want) try { const r = await fetch(x.want, { signal: AbortSignal.timeout(20000) }), t = (r.headers.get("content-type") || "").split(";")[0]; if (r.ok && /^image\/(jpeg|png|webp)$/.test(t)) { photo = b64(Buffer.from(await r.arrayBuffer()), t); used = x.want; } } catch (e) {}
    const key = x.k(used); if (x.now === key) { console.log(x.id, "사진이 아직 안 열림. 있던 그림 그대로"); continue; }
    if (x.want && !used && x.now) { console.log(x.id, "사진이 안 열림. 있던 그림 그대로"); continue; }
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.setContent(card(lines(x.name), photo, stone), { waitUntil: "load" });
    const n = await p.evaluate(async () => (await Promise.all([document.fonts.load("700 50px 'Noto Serif KR'", document.body.innerText), document.fonts.load("500 50px 'Noto Serif KR'", "기")])).flat().length); if (n < 2) throw Error("글꼴이 안 열림");
    const size = await p.evaluate(() => fit()); await p.waitForTimeout(200); const d = path.join(OUT, x.id); fs.mkdirSync(d, { recursive: true });
    await p.screenshot({ path: path.join(d, "preview.jpg"), type: "jpeg", quality: 90 }); fs.writeFileSync(path.join(d, "index.html"), page(x.id, x.name, key)); await p.close(); console.log("만듦", x.id, x.name, "글자 " + size, used ? "사진 있음" : "사진 없음");
  } catch (e) { bad++; console.log("못 만듦", x.id, e.message); }
  await b.close(); if (bad) process.exitCode = 1;
}
