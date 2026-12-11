// data.js 검사 스크립트: node scripts/validate.js
// 문법 오류나 필수 항목 누락이 있으면 오류 코드 1로 끝납니다.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const src = fs.readFileSync(path.join(__dirname, "..", "data.js"), "utf8");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src + "\n;this.CONCEPTS = CONCEPTS; this.ISSUES = ISSUES;", ctx);

const { CONCEPTS, ISSUES } = ctx;
const errors = [];
const isStrArr = (x) => Array.isArray(x) && x.length > 0 && x.every((s) => typeof s === "string" && s.trim());

if (!CONCEPTS || typeof CONCEPTS !== "object") errors.push("CONCEPTS 가 없습니다");
if (!Array.isArray(ISSUES)) errors.push("ISSUES 가 배열이 아닙니다");

for (const [k, c] of Object.entries(CONCEPTS || {})) {
  for (const f of ["cat", "full", "def", "pt"]) if (!c[f]) errors.push(`개념 '${k}': ${f} 누락`);
  if (!isStrArr(c.keys)) errors.push(`개념 '${k}': keys 누락`);
}

const dates = new Set();
for (const it of ISSUES || []) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(it.date || "")) errors.push(`날짜 형식 오류: ${it.date}`);
  if (dates.has(it.date)) errors.push(`중복 날짜: ${it.date}`);
  dates.add(it.date);
  for (const k of it.cards || []) if (!CONCEPTS[k]) errors.push(`${it.date}: cards 의 '${k}' 가 CONCEPTS 에 없음`);
  if (!Array.isArray(it.articles) || !it.articles.length) errors.push(`${it.date}: articles 없음`);
  if (it.speech) {
    if (!it.speech.text) errors.push(`${it.date}: speech.text 누락`);
    if (!Number.isInteger(it.speech.article) || !(it.articles || [])[it.speech.article]) errors.push(`${it.date}: speech.article 이 기사 번호(0부터)와 맞지 않음`);
  }
  (it.articles || []).forEach((a, i) => {
    const at = `${it.date} 기사 ${i + 1}`;
    for (const f of ["tag", "title", "source", "summary"]) if (!a[f]) errors.push(`${at}: ${f} 누락`);
    if (a.url && !/^https?:\/\//.test(a.url)) errors.push(`${at}: url 형식 오류`);
    if (a.quote && a.quote.length > 120) errors.push(`${at}: quote 가 너무 깁니다 (120자 이하)`);
    if (a.concept && !CONCEPTS[a.concept]) errors.push(`${at}: concept '${a.concept}' 가 CONCEPTS 에 없음`);
    if (a.guide) {
      const g = a.guide;
      for (const f of ["easy", "why", "close"]) if (!g[f]) errors.push(`${at}: guide.${f} 누락`);
      for (const f of ["pros", "cases"]) if (!isStrArr(g[f])) errors.push(`${at}: guide.${f} 누락`);
      if (!Array.isArray(g.concerns) || !g.concerns.length || g.concerns.some((c) => !c.lens || !c.text)) errors.push(`${at}: guide.concerns 형식 오류`);
      if (!g.fixes || !g.fixes.tech || !g.fixes.rule || !g.fixes.people) errors.push(`${at}: guide.fixes(tech/rule/people) 누락`);
    }
    if (a.ssafyKeys) {
      if (!Array.isArray(a.ssafyKeys)) errors.push(`${at}: ssafyKeys 는 배열이어야 함`);
      else a.ssafyKeys.forEach((k) => { if (!CONCEPTS[k] || !CONCEPTS[k].ssafy) errors.push(`${at}: ssafyKeys '${k}' 는 SSAFY 빈출 개념이 아님`); });
    }
    const pt = a.pt || {};
    if (!pt.summary) errors.push(`${at}: pt.summary 누락`);
    for (const f of ["pros", "cons", "fixes"]) if (!isStrArr(pt[f])) errors.push(`${at}: pt.${f} 누락`);
  });
}

if (errors.length) {
  console.error("data.js 검사 실패:\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log(`data.js OK — 개념 ${Object.keys(CONCEPTS).length}개, 날짜 ${ISSUES.length}개`);

// ---- newsroom.js 검사 (파일이 있을 때만) ----
const nrPath = path.join(__dirname, "..", "newsroom.js");
if (fs.existsSync(nrPath)) {
  const nctx = {};
  vm.createContext(nctx);
  vm.runInContext(fs.readFileSync(nrPath, "utf8") + "\n;this.NEWSROOM = NEWSROOM;", nctx);
  const NR = nctx.NEWSROOM, nerr = [], urls = new Set();
  if (!NR || !Array.isArray(NR.items)) nerr.push("NEWSROOM.items 가 배열이 아닙니다");
  (NR && NR.items || []).forEach((x, i) => {
    const at = `뉴스룸 ${i + 1}번(${x.title || "제목 없음"})`;
    for (const f of ["date", "category", "title", "url", "summary"]) if (!x[f]) nerr.push(`${at}: ${f} 누락`);
    if (x.date && !/^\d{4}-\d{2}-\d{2}$/.test(x.date)) nerr.push(`${at}: 날짜 형식 오류`);
    if (x.url && !/^https?:\/\//.test(x.url)) nerr.push(`${at}: url 형식 오류`);
    if (urls.has(x.url)) nerr.push(`${at}: 중복 url`);
    urls.add(x.url);
    if (x.concept && !CONCEPTS[x.concept]) nerr.push(`${at}: concept '${x.concept}' 가 CONCEPTS 에 없음`);
  });
  if (nerr.length) { console.error("newsroom.js 검사 실패:\n- " + nerr.join("\n- ")); process.exit(1); }
  console.log(`newsroom.js OK — ${NR.items.length}건`);
}
