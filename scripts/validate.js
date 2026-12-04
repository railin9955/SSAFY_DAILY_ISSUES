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
  (it.articles || []).forEach((a, i) => {
    const at = `${it.date} 기사 ${i + 1}`;
    for (const f of ["tag", "title", "source", "summary"]) if (!a[f]) errors.push(`${at}: ${f} 누락`);
    if (a.url && !/^https?:\/\//.test(a.url)) errors.push(`${at}: url 형식 오류`);
    if (a.quote && a.quote.length > 120) errors.push(`${at}: quote 가 너무 깁니다 (120자 이하)`);
    if (a.concept && !CONCEPTS[a.concept]) errors.push(`${at}: concept '${a.concept}' 가 CONCEPTS 에 없음`);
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
