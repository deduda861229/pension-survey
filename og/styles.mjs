/* 카톡 그림 모양 다섯 가지. 바탕(.jpg)의 흰 자리에 펜션 사진을 넣고, 이름은 그 장면의 물건처럼 얹음.
   자리(x,y,w,h)는 1200×630 바탕에서 잰 값. 바탕을 바꾸면 다시 재야 함 */
import { letters } from "./letters.mjs";
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
/* 관리 앱의 스타일 이름(옛 이름 포함)과 색 이름 → 바탕. 공용.js SKINS 와 같아야 함 ("전체" 시험이 견줌) */
const NAME = { "호텔": "hotel", "심플": "simple", "귀여움": "cute", "자연": "nature", "전통": "nature", "시골": "nature", "감성": "modern", "모던": "modern" };
const TONE = {
  hotel: ["블랙 & 골드", "네이비 & 샴페인", "포레스트 & 브라스", "버건디 & 로즈골드", "차콜 & 실버"], simple: ["화이트 & 블랙", "화이트 & 블루", "화이트 & 그린", "화이트 & 테라코타", "그레이 & 머스터드"],
  cute: ["딸기우유", "민트초코", "레몬", "하늘", "라벤더"], nature: ["숲 초록", "계곡 물빛", "바위 회색", "흙 & 나무", "들꽃 보라"], modern: ["블루", "그린", "오렌지", "퍼플", "블랙"]
};
const OLD = { "황토 & 나무": "흙 & 나무", "논밭 초록": "숲 초록", "기와 & 먹": "바위 회색", "감 & 볏짚": "흙 & 나무" };
export const styleOf = (s, c) => { c = OLD[c] || c; const k = NAME[s] || Object.keys(TONE).find(k => TONE[k].includes(c)) || "simple"; return [k, Math.max(0, TONE[k].indexOf(c))]; };
const PRE = "https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css", G = (f, t) => `https://fonts.googleapis.com/css2?family=${f}&text=${encodeURIComponent([...new Set(t)].join(""))}`;
/* f 글씨체, w 굵기, css 주소, box 이름이 들어갈 칸[왼, 위, 너비, 높이], max 가장 큰 글자, lh 줄 간격, ls 글자 사이 */
export const LOOK = {
  hotel: { f: "Noto Serif KR", w: 700, css: t => G("Noto+Serif+KR:wght@500;700", t), lh: 1.14, ls: -.03, oval: [65, 122], at: [993, 372], rot: -.2356,
    m: { kind: "carve", mat: "brass", deep: .05, min: 1.6, z: 1.1, soft: .5, light: [.42, -.6, .68], amb: .3, dif: .95, spec: .1, gloss: 20, cast: .35, rim: [["#fff0c0", -1, 1.3, .5, .6, "screen"], ["#2a1a06", .5, -.6, .6, .35]] } },
  simple: { f: "Pretendard Variable", w: 800, css: () => PRE, box: [64, 118, 328, 422], max: 166, lh: 1.02, ls: -.05,
    m: { kind: "slab", mat: "paint", deep: .02, min: 2, z: 1, soft: .6, light: [.5, -.58, .64], amb: .55, dif: .7, spec: .16, gloss: 14, floor: 541, mirror: .3, fade: "#0000", contact: .8, lean: [.9, .1, .2], shade: "#1b2026" } },
  modern: { f: "Pretendard Variable", w: 900, css: () => PRE, box: [50, 40, 452, 414], max: 226, lh: .93, ls: -.07,
    m: { kind: "slab", mat: "wall", deep: .01, min: 1.8, z: .9, soft: .6, light: [-.5, -.56, .66], amb: .62, dif: .58, spec: .05, gloss: 10, floor: 452, mirror: .62, fade: "#0003", wave: 1, contact: .5, shade: "#0b2a38" } },
  cute: { f: "Jua", w: 400, css: t => G("Jua", t), box: [44, 110, 382, 486], max: 214, lh: 1.02, ls: .01,
    m: { kind: "puff", mat: "toy", fat: .022, deep: .085, min: 5, z: 1, soft: 1.6, light: [-.3, -.6, .74], amb: .6, dif: .52, spec: .16, gloss: 16, stack: .035, floor: 602, contact: .75, mirror: .1, shade: "#8c3a58" } },
  nature: { f: "Jua", w: 400, css: t => G("Jua", t), box: [136, 118, 368, 352], max: 168, lh: 1.04, ls: 0,
    m: { kind: "carve", mat: "wood", fat: .012, thin: 1.2, deep: .062, min: 3, z: 1.15, soft: .5, light: [-.18, -.72, .67], amb: .34, dif: .92, spec: 0, gloss: 1, cast: .5, rim: [["#ffdcae", 0, 1.6, .7, .38], ["#120702", 0, -.8, 1.1, .55]] } }
};
/* 사진 자리: k 흰 곳을 알아보는 밝기[시작, 끝], r 둥근 모서리, m 물에 비친 모습(기준선) */
const SPOT = {
  simple: [{ x: 448, y: 97, w: 664, h: 429, r: 3 }, { x: 448, y: 536, w: 664, h: 94, mirror: 531, fade: .34 }],
  modern: [{ x: 536, y: 34, w: 414, h: 414, k: [205, 236] }, { x: 520, y: 444, w: 446, h: 186, k: [196, 238], mirror: 446, ph: 414, px: 536, pw: 414 }],
  cute: [{ x: 470, y: 322, w: 658, h: 262, r: 26 }], nature: [{ x: 536, y: 128, w: 545, h: 341, k: [150, 176] }]
};
/* 이름 색: 스타일마다 색 다섯 벌. 자연은 갓 파낸 나무 속살(밝고 옅은 색), 호텔은 황동에 스민 때, 귀여움은 유니콘 갈기 색을 글자마다 하나씩(바탕과 같은 색은 뺌) */
const INK = { hotel: [["#8a7350"]], simple: [["#17181b"], ["#14345E"], ["#1E4634"], ["#7a3a20"], ["#3f4043"]], modern: [["#1f536b"], ["#245846"], ["#74412a"], ["#4a3b75"], ["#363b40"]],
  cute: [["#6DC3F7", "#FFD968", "#BFA0F0", "#FF8FB0"], ["#FF8FB0", "#FFD968", "#BFA0F0", "#6DC3F7"], ["#6DC3F7", "#FF8FB0", "#BFA0F0"], ["#FF8FB0", "#FFD968", "#BFA0F0"], ["#6DC3F7", "#FFD968", "#FF8FB0"]], nature: [["#d0a87a"]] };
/* 색 방향: 고른 색에서 밝기를 뺀 [빨, 초, 파], 진하기, 더 밝게. 0번은 바탕 그대로 */
const dir = (hex, k, up = 0) => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), l = .3 * r + .59 * g + .11 * b, m = Math.max(r, g, b) - Math.min(r, g, b); return [(r - l) / m, (g - l) / m, (b - l) / m, k, up]; };
const TURN = { cute: [null, dir("#A9EBD0", 1.05), dir("#FBE58E", 1.35, 14), dir("#A9DCFA", 1.2), dir("#D9C2FA", 1.05)], modern: [null, dir("#9CC2AE", .9), dir("#D9B09A", 1.05), dir("#B4A4D2", 1), dir("#A9ADB2", .16)] };
const js = v => JSON.stringify(v).replace(/</g, "\\u003c");
export function card(k, tone, L, photo, bg, text = "기다리고 있었습니다") {
  const S = LOOK[k], T = { L, k, f: S.f, w: S.w, box: S.box, max: S.max, lh: S.lh, ls: S.ls, oval: S.oval, at: S.at, rot: S.rot, m: S.m, colors: INK[k][tone] || INK[k][0], each: (INK[k][tone] || INK[k][0]).length > 1 ? 1 : 0 }, head = `<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="${S.css(L.join("") + text).replace(/&/g, "&amp;")}"><style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;position:relative;overflow:hidden;background:url(${bg}) 0 0/1200px 630px;font-family:"${S.f}"}`;
  if (k === "hotel") return head + `
.d{position:absolute;inset:0;background:linear-gradient(90deg,#070b0966,transparent 60%)}.d.n{background:linear-gradient(90deg,#070b09c4 0,#070b0970 42%,transparent 66%)}
h1{position:absolute;left:78px;top:212px;font-weight:500;font-size:76px;line-height:1.32;letter-spacing:-.045em;color:#f3ead6}
.f{position:absolute;left:70px;top:88px;width:640px;height:446px;background:#f4f1ea;padding:15px;transform:rotate(-2.6deg);box-shadow:0 1px 1px #0006,-6px 10px 14px #0007,-22px 34px 60px #000a}
.f i{display:block;width:100%;height:100%;background:url(${photo}) 50% 45%/cover;filter:saturate(.9) contrast(1.03) brightness(.97)}
.f:after{content:"";position:absolute;inset:0;background:linear-gradient(118deg,#0b0f0c70 0,#0b0f0c1c 34%,#fff3d626 58%,#0b0f0c26 80%,#fff3d61c)}
canvas{position:absolute;inset:0}</style>
<body><canvas id="c" width="1200" height="630"></canvas>${photo ? `<div class="d"></div><div class="f"><i></i></div>` : `<div class="d n"></div><h1>${text.replace(" ", "<br>")}</h1>`}
<script>${letters};window.draw=async()=>{const i=new Image;i.src=${JSON.stringify(bg)};await i.decode();const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(i,0,0,1200,630);return letters(g,${js(T)})}</script>`;
  return head + `
canvas{position:absolute;inset:0}</style>
<body><canvas id="c" width="1200" height="630"></canvas>
<svg width="0" height="0" style="position:absolute"><filter id="wave" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".006 .11" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".8 .4"/></filter></svg>
<script>${letters};window.draw=async()=>{
const S=${JSON.stringify({ spot: SPOT[k], text, wide: k === "cute", f: S.f, fw: k === "modern" ? 700 : S.w, ink: { simple: "#5c6168", modern: "#2d5a6d", cute: "#6a412d", nature: "#33463B" }[k], turn: TURN[k]?.[tone], flood: k === "cute", grade: { nature: [.84, .98], modern: [.88, 1.02], simple: [.95, 1.03] }[k] })},im=u=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
const g=c.getContext("2d",{willReadFrequently:true}),bg=await im(${JSON.stringify(bg)}),ph=${photo ? `await im(${JSON.stringify(photo)})` : "null"};
g.drawImage(bg,0,0,1200,630);const B=g.getImageData(0,0,1200,630);
/* 색: 감성은 물빛 벽을, 귀여움은 분홍 바탕을 고른 색으로 (밝기는 그대로) */
if(S.turn){const d=B.data,N=756e3,[tr,tg,tb,k,up]=S.turn,W=new Float32Array(N);
if(S.flood){const ok=i=>{const r=d[i*4],q=r-d[i*4+1];const v=d[i*4+1]-d[i*4+2];return q>24&&q<68&&v>-26&&v<4},near=(a,b)=>Math.abs(d[a*4]-d[b*4])+Math.abs(d[a*4+1]-d[b*4+1])+Math.abs(d[a*4+2]-d[b*4+2])<13,Q=[0];W[0]=1;while(Q.length){const i=Q.pop(),x=i%1200;for(const n of[x>0?i-1:-1,x<1199?i+1:-1,i-1200,i+1200])if(n>=0&&n<N&&!W[n]&&ok(n)&&near(i,n)){W[n]=1;Q.push(n)}}
for(let t=0;t<2;t++){const V=W.slice();for(let i=1201;i<N-1201;i++)if(!V[i]&&(V[i-1]||V[i+1]||V[i-1200]||V[i+1200])){const r=d[i*4],q=r-d[i*4+1];if(q>10&&r-d[i*4+2]>2)W[i]=Math.min(1,q/45)}}}
else for(let i=0;i<N;i++)W[i]=Math.max(0,Math.min(1,(d[i*4+2]-d[i*4]-2)/12));
for(let i=0;i<N;i++)if(W[i]){const j=i*4,r=d[j],e=d[j+1],b=d[j+2],l=.3*r+.59*e+.11*b+up,m=Math.max(r,e,b)-Math.min(r,e,b),w=W[i];d[j]+=(l+tr*m*k-r)*w;d[j+1]+=(l+tg*m*k-e)*w;d[j+2]+=(l+tb*m*k-b)*w}
g.putImageData(B,0,0)}
if(ph)for(const s of S.spot){const o=document.createElement("canvas");o.width=1200;o.height=630;const q=o.getContext("2d",{willReadFrequently:true}),m=S.spot[0],W=m.w,H=m.h,z=Math.max(W/ph.width,H/ph.height),pw=W/z,py=H/z;
q.save();if(s.mirror){q.translate(0,s.mirror*2);q.scale(1,-1)}q.imageSmoothingQuality="high";q.drawImage(ph,(ph.width-pw)/2,(ph.height-py)*.45,pw,py,m.x,s.mirror?s.mirror-H:m.y,W,H);q.restore();
if(s.r){q.globalCompositeOperation="destination-in";q.beginPath();q.roundRect(s.x,s.y,s.w,s.h,s.r);q.fill()}
const D=q.getImageData(s.x,s.y,s.w,s.h),d=D.data,G=S.grade;for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const p=(j*s.w+i)*4,b=((j+s.y)*1200+i+s.x)*4,l=.3*B.data[b]+.59*B.data[b+1]+.11*B.data[b+2];
if(G){const L=.3*d[p]+.59*d[p+1]+.11*d[p+2],u=G[1]*(1-.16*(i/s.w*.5+j/s.h*.5));for(let c=0;c<3;c++)d[p+c]=(L+(d[p+c]-L)*G[0])*u}if(s.k){const a=Math.max(0,Math.min(1,(l-s.k[0])/(s.k[1]-s.k[0])));d[p+3]*=a*a*(3-2*a)}if(s.fade)d[p+3]*=s.fade*(1-j/s.h)**1.5}
q.clearRect(0,0,1200,630);q.putImageData(D,s.x,s.y);g.drawImage(o,0,0)}
/* 사진이 없으면 그 자리에 인사말 */if(!ph){const m=S.spot[0],W=S.wide?[S.text]:S.text.split(" "),z=m.h*(S.wide?.23:.15);g.font=S.fw+" "+z+"px '"+S.f+"'";g.letterSpacing="-.04em";g.textAlign="center";g.textBaseline="middle";g.fillStyle=S.ink;W.forEach((t,i)=>g.fillText(t,m.x+m.w/2,m.y+m.h/2+(i-(W.length-1)/2)*z*1.32))}
return letters(g,${js(T)})}</script>`;
}
