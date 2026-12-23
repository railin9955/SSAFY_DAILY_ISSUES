/*
 * 디자인 컨트롤 패널
 * - 주소 끝에 ?design 을 붙여 한 번 열면 이 브라우저에서 계속 보입니다 (끄기: 패널의 '패널 숨기기').
 * - 슬라이더 값은 이 브라우저에 저장되고, 다른 방문자 화면에는 영향을 주지 않습니다.
 * - 마음에 드는 값은 '값 복사'로 복사해 design.css 의 html.renew 기본값에 넣으면 사이트 기본 디자인이 됩니다.
 */
(function () {
  var root = document.documentElement;
  var KEY = "itdaily.design.v1";
  var GROUPS = [
    ["색상", [
      ["hue", "포인트 색", 200, 290, 1, "", 232],
      ["bg-depth", "배경 진하기", 0, 1.5, .05, "", 1],
      ["glass", "카드 불투명도", .5, 1, .02, "", .82]]],
    ["글자", [
      ["fs", "본문 크기", 14, 19, .5, "px", 16],
      ["lh", "줄 간격", 1.4, 2.1, .05, "", 1.75],
      ["h-scale", "제목 배율", .8, 1.3, .05, "", 1]]],
    ["간격 · 레이아웃", [
      ["u", "기본 단위", 3, 6, 1, "px", 4],
      ["pad-m", "카드 여백", 3, 10, 1, "단위", 6],
      ["wrap", "최대 너비", 900, 1440, 20, "px", 1200]]],
    ["모양", [
      ["rad", "모서리", 4, 28, 1, "px", 18],
      ["shadow", "그림자", 0, 1.5, .05, "", .6]]],
    ["움직임", [
      ["speed", "속도", 0, 600, 20, "ms", 220],
      ["lift", "호버 들림", 0, 8, 1, "px", 3]]]
  ];
  var DEF = {}; GROUPS.forEach(function (g) { g[1].forEach(function (p) { DEF[p[0]] = p[6]; }); });
  var PRESETS = {
    "기본": {},
    "컴팩트": { fs: 15, lh: 1.6, u: 3, "pad-m": 5, rad: 12, shadow: .4, lift: 2 },
    "큰 글씨": { fs: 18, lh: 1.9, "h-scale": 1.15, "pad-m": 7 },
    "미니멀": { "bg-depth": .2, glass: 1, shadow: .15, rad: 8, speed: 120, lift: 0 },
    "보라": { hue: 262, "bg-depth": 1.2 }
  };
  var UNIT = {}; GROUPS.forEach(function (g) { g[1].forEach(function (p) { UNIT[p[0]] = p[5] === "px" || p[5] === "ms" ? p[5] : ""; }); });

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var st = load(); st.vals = st.vals || {}; st.user = st.user || {};
  if (st.renew === undefined) st.renew = true;

  function apply() {
    root.classList.toggle("renew", !!st.renew);
    Object.keys(DEF).forEach(function (k) {
      if (st.vals[k] !== undefined && st.vals[k] !== DEF[k]) root.style.setProperty("--" + k, st.vals[k] + UNIT[k]);
      else root.style.removeProperty("--" + k);
    });
  }
  apply();

  // 모바일 가로 스크롤 메뉴에서 현재 탭이 보이도록
  function showActive() { setTimeout(function () { var a = document.querySelector(".nav a.active"); if (a && a.scrollIntoView) a.scrollIntoView({ block: "nearest", inline: "center" }); }, 50); }
  window.addEventListener("hashchange", showActive); showActive();

  var q = location.search;
  if (/[?&]design\b/.test(q)) { st.panel = true; save(st); }
  // GitHub Pages 가 아닌 곳(작업창·로컬 미리보기)에서는 패널을 항상 켬
  var work = location.hostname.indexOf("github.io") < 0;
  if (work && st.panel === false) st.panel = true;
  if (!st.panel) return;

  function el(h) { var d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstChild; }
  var fab = el('<button class="dp-fab" type="button">디자인 패널</button>');
  var box = el('<aside class="dp" hidden aria-label="디자인 컨트롤 패널"></aside>');

  function val(k) { return st.vals[k] !== undefined ? st.vals[k] : DEF[k]; }
  function draw() {
    var pre = Object.keys(PRESETS).map(function (n) { return '<button data-pre="' + n + '">' + n + '</button>'; }).join("") +
      Object.keys(st.user).map(function (n) { return '<button class="user" data-upre="' + n + '" title="우클릭하면 삭제">' + n + '</button>'; }).join("");
    box.innerHTML =
      '<div class="dp-top"><h2>디자인 패널 <button data-x type="button" style="border:0;background:none;font-size:18px">×</button></h2>' +
      '<div class="dp-cmp"><button data-cmp="0" class="' + (st.renew ? "" : "on") + '">리뉴얼 전</button><button data-cmp="1" class="' + (st.renew ? "on" : "") + '">리뉴얼 후</button></div>' +
      '<div class="dp-pre">' + pre + '</div></div>' +
      GROUPS.map(function (g) {
        return '<div class="dp-g"><h3>' + g[0] + '</h3>' + g[1].map(function (p) {
          return '<label class="dp-r"><span>' + p[1] + '</span><input type="range" data-k="' + p[0] + '" min="' + p[2] + '" max="' + p[3] + '" step="' + p[4] + '" value="' + val(p[0]) + '"' + (st.renew ? "" : " disabled") + '><output>' + val(p[0]) + (p[5] || "") + '</output></label>';
        }).join("") + '</div>';
      }).join("") +
      '<div class="dp-out" hidden><input class="dp-name" maxlength="12" placeholder="프리셋 이름"><button data-ok>저장</button><textarea class="dp-txt" readonly hidden></textarea></div>' +
      '<div class="dp-foot"><button class="main" data-save>프리셋 저장</button><button data-copy>값 복사</button><button data-reset>초기화</button><button data-hide>패널 숨기기</button></div>';
  }
  draw();
  document.body.appendChild(box); document.body.appendChild(fab);
  fab.addEventListener("click", function () { box.hidden = !box.hidden; });

  box.addEventListener("input", function (e) {
    var k = e.target.dataset && e.target.dataset.k; if (!k) return;
    st.vals[k] = parseFloat(e.target.value);
    var p = GROUPS.flatMap(function (g) { return g[1]; }).find(function (x) { return x[0] === k; });
    e.target.nextElementSibling.textContent = e.target.value + (p[5] || "");
    apply(); save(st);
  });
  box.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    var d = t.dataset;
    if (d.x !== undefined) box.hidden = true;
    else if (d.cmp !== undefined) { st.renew = d.cmp === "1"; apply(); save(st); draw(); }
    else if (d.pre) { st.vals = Object.assign({}, PRESETS[d.pre]); apply(); save(st); draw(); }
    else if (d.upre) { st.vals = Object.assign({}, st.user[d.upre]); apply(); save(st); draw(); }
    else if (d.save !== undefined) {
      var o = box.querySelector(".dp-out"); o.hidden = false;
      box.querySelector(".dp-txt").hidden = true; box.querySelector(".dp-name").hidden = false;
      box.querySelector("[data-ok]").hidden = false; box.querySelector(".dp-name").focus();
    }
    else if (d.ok !== undefined) {
      var n = box.querySelector(".dp-name").value.trim(); if (!n) return;
      st.user[n] = Object.assign({}, st.vals); save(st); draw();
    }
    else if (d.copy !== undefined) {
      var txt = Object.keys(DEF).map(function (k) { return "  --" + k + ": " + val(k) + UNIT[k] + ";"; }).join("\n");
      var o2 = box.querySelector(".dp-out"), ta = box.querySelector(".dp-txt");
      o2.hidden = false; box.querySelector(".dp-name").hidden = true; box.querySelector("[data-ok]").hidden = true;
      ta.hidden = false; ta.value = txt; ta.select();
      try { navigator.clipboard.writeText(txt).then(function () { t.textContent = "복사됨"; }, function () {}); } catch (err) {}
    }
    else if (d.reset !== undefined) { st.vals = {}; apply(); save(st); draw(); }
    else if (d.hide !== undefined) { st.panel = false; save(st); box.remove(); fab.remove(); }
  });
  box.addEventListener("contextmenu", function (e) {
    var t = e.target.closest("[data-upre]"); if (!t) return;
    e.preventDefault(); delete st.user[t.dataset.upre]; save(st); draw();
  });
})();
