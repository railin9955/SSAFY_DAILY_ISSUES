/* IT 데일리 — 화면 그리기 (data.js의 CONCEPTS, ISSUES 를 읽어서 표시) */
(function () {
  "use strict";

  const app = document.getElementById("app");
  const BM_KEY = "itdaily-bookmarks";
  const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

  // 날짜 최신순 정렬
  const issues = [...ISSUES].sort((a, b) => b.date.localeCompare(a.date));

  // 화면 상태
  const state = { cardIdx: 0, artIdx: 0, conceptFilter: "전체", deck: "today", nrFilter: "전체", openConcept: "", ptab: "guide", inFilter: "전체" };
  const SSAFY_LABEL = "SSAFY 빈출";
  const ssafyKeys = Object.keys(CONCEPTS).filter((k) => CONCEPTS[k].ssafy);

  // 카드 뒷면: 키워드 + (빈출 개념이면) 활용·장점·리스크·해결 + PT 활용
  function cardBackHtml(c) {
    const block = (title, items, color) => (items && items.length) ? `
      <div class="cb-block">
        <div class="label" style="color:${color}">${title}</div>
        <ul class="cb-list">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>` : "";
    return `
      <div>
        <div class="label">핵심 키워드</div>
        <div class="chips">${(c.keys || []).map((k) => `<span class="chip">${esc(k)}</span>`).join("")}</div>
      </div>
      ${c.uses ? `<div class="cb-grid">
        ${block("활용 방안", c.uses, "#0F172A")}
        ${block("장점", c.pros, "#1E3A8A")}
        ${block("리스크", c.cons, "#3730A3")}
        ${block("리스크 해결", c.fixes, "#5B21B6")}
      </div>` : ""}
      <div>
        <div class="label">PT에서 이렇게 쓰기</div>
        <p>${esc(c.pt)}</p>
      </div>
      ${(c.cases && c.cases.length) ? `<div class="cb-block">
        <div class="label">최근 사례</div>
        <ul class="cb-list">${c.cases.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>` : ""}
      ${qaHtml(c.qa)}`;
  }

  // 그날 기사 1개를 골라 '쉬운 PT 가이드'를 발표문으로 풀어 쓴 것
  function speechHtml(issue) {
    const sp = issue.speech;
    const a = sp && issue.articles[sp.article];
    if (!sp || !sp.text || !a) return "";
    const chars = sp.text.replace(/\s/g, "").length;
    const min = Math.max(1, Math.round(chars / 300 * 2) / 2);
    const isToday = issue.date === issues[0].date;
    return `
      <section class="practice">
        <div class="practice-head">
          <h2>${isToday ? "오늘의" : "이날의"} 발표문</h2>
          <span>약 ${min}분 · ${chars}자</span>
        </div>
        <a class="speech-src" href="#/day/${esc(issue.date)}/${sp.article}">주제 기사 · ${esc(a.title)}</a>
        <p>${esc(sp.text)}</p>
        <p class="speech-tip">정의 → 왜 지금 → 장점 → 우려 → 해결(제도·사회) → 균형 마무리 순서입니다. 기술적인 해결책 대신 비전공자가 말할 수 있는 제도·사람 관점의 방안으로 구성했습니다.</p>
      </section>`;
  }

  // 비전공자용 PT 가이드: 정의 → 왜 지금 → 장점 → 활용 사례 → 우려(관점별) → 해결(기술·제도·사회) → 균형 마무리
  // 기사에 붙일 SSAFY 빈출 키워드: 직접 지정(ssafyKeys) → 없으면 제목·요약·가이드 글에서 자동으로 찾기
  function ssafyKeysFor(a) {
    const valid = (k) => CONCEPTS[k] && CONCEPTS[k].ssafy;
    if (Array.isArray(a.ssafyKeys) && a.ssafyKeys.length) return a.ssafyKeys.filter(valid);
    const text = norm([a.title, a.summary, a.concept, a.guide && JSON.stringify(a.guide)].join(" "));
    return ssafyKeys.filter((k) => matchWords(k, CONCEPTS[k]).some((w) => text.includes(w))).slice(0, 4);
  }

  function ssafyChipsHtml(keys) {
    if (!keys.length) return "";
    return `<div class="sk-box">
      <h3>PT에 활용할 SSAFY 빈출 키워드</h3>
      <div class="sk-chips">${keys.map((k) => `<a class="sk-chip" href="#/glossary/${encodeURIComponent(k)}" title="${esc(CONCEPTS[k].def)}">${esc(k)}</a>`).join("")}</div>
      <p class="sk-tip">키워드를 누르면 용어 사전에서 뜻·장점·리스크·해결을 볼 수 있어요. 발표에서 "이 이슈는 ○○와도 연결됩니다"처럼 한 번 짚어 주면 좋습니다.</p>
    </div>`;
  }

  // 해결 방안에 연결할 기술 (SSAFY 빈출 개념의 solve 문장, 비전공자용)
  const NOT_TECH = ["AI 윤리", "AI와 일자리", "디지털 전환"];
  function techLinkHtml(keys) {
    const ks = (keys || []).filter((k) => CONCEPTS[k] && CONCEPTS[k].solve)
      .sort((a, b) => NOT_TECH.includes(a) - NOT_TECH.includes(b)).slice(0, 3);
    if (!ks.length) return "";
    const t = ks.filter((k) => !NOT_TECH.includes(k));
    return `<div class="techlink"><h4>이런 기술을 연결해 보세요</h4><ul>${ks.map((k) =>
      `<li><a href="#/glossary/${encodeURIComponent(k)}">${esc(k)}</a><span>${esc(CONCEPTS[k].solve)}</span></li>`).join("")}</ul>
      ${t.length ? `<p class="tl-say">발표에서는 이렇게: “기술적으로는 <b>${t.map(esc).join("</b>, <b>")}</b> 같은 기술을 연결해 이 문제를 줄이는 방안도 생각해 볼 수 있습니다.”</p>` : ""}</div>`;
  }

  function guideHtml(g, hidden, keys) {
    const li = (xs) => (xs || []).map((x) => `<li>${esc(x)}</li>`).join("");
    return `<section class="guide"${hidden ? " hidden" : ""}>
      <p class="guide-order">말하는 순서 · 정의 → 왜 지금 → 장점 → 우려 → 해결(기술·제도·사회) → 균형 마무리</p>
      <ol class="guide-steps">
        <li><h3>한 줄로 말하면</h3><p>${esc(g.easy)}</p></li>
        <li><h3>왜 지금 이슈일까</h3><p>${esc(g.why)}</p></li>
        <li class="g2">
          <div><h3>생각해 볼 장점</h3><ul>${li(g.pros)}</ul></div>
          <div><h3>활용 사례</h3><ul>${li(g.cases)}</ul></div>
        </li>
        <li><h3>우려되는 지점</h3>
          <ul class="concerns">${(g.concerns || []).map((c) => `<li><span class="lens">${esc(c.lens)}</span>${esc(c.text)}</li>`).join("")}</ul>
        </li>
        <li><h3>개선 방안 · 3층으로</h3>
          <div class="layers">
            <div class="layer tech"><b>기술</b><span>${esc(g.fixes && g.fixes.tech)}</span></div>
            <div class="layer rule"><b>제도</b><span>${esc(g.fixes && g.fixes.rule)}</span></div>
            <div class="layer people"><b>사회</b><span>${esc(g.fixes && g.fixes.people)}</span></div>
          </div>
          ${techLinkHtml(keys)}
        </li>
        <li><h3>균형 잡힌 마무리</h3><p class="closing">“${esc(g.close)}”</p></li>
      </ol>
      ${ssafyChipsHtml(keys || [])}
    </section>`;
  }

  // 예상 꼬리질문 (접어서 보기)
  function qaHtml(qa) {
    if (!qa || !qa.length) return "";
    return `<details class="qa">
      <summary>예상 꼬리질문 ${qa.length}개</summary>
      <ol>${qa.map((x) => `<li><strong>Q. ${esc(x.q)}</strong><span>→ ${esc(x.a)}</span></li>`).join("")}</ol>
    </details>`;
  }

  // PT 뼈대 (문제 → 원인 → 해결 → 효과 → 한계/보완)
  function frameHtml(f) {
    if (!f) return "";
    const rows = [["문제", f.problem], ["원인", f.cause], ["해결", f.solution], ["효과", f.effect], ["한계·보완", f.limit]]
      .filter(([, v]) => v);
    return `<details class="frame">
      <summary>PT 뼈대 보기 (문제 → 원인 → 해결 → 효과 → 한계)</summary>
      <dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    </details>`;
  }

  /* ---------- 유틸 ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function fmtDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    const w = WEEK[new Date(y, m - 1, d).getDay()];
    return `${y}년 ${m}월 ${d}일 ${w}요일`;
  }

  function loadBookmarks() {
    try { return JSON.parse(localStorage.getItem(BM_KEY)) || []; } catch (e) { return []; }
  }
  function saveBookmarks(list) {
    try { localStorage.setItem(BM_KEY, JSON.stringify(list)); } catch (e) { /* 저장 불가 환경 */ }
  }
  const bmId = (date, i) => `${date}|${i}`;
  const isSaved = (date, i) => loadBookmarks().includes(bmId(date, i));
  function toggleBookmark(date, i) {
    const list = loadBookmarks();
    const id = bmId(date, i);
    saveBookmarks(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  const icon = (dir) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2" aria-hidden="true"><path d="${dir === "prev" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"}"/></svg>`;

  const ul = (items) => `<ul>${(items || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

  /* ---------- 오늘의 이슈 (또는 특정 날짜) ---------- */
  function renderDay(issue) {
    if (!issue) {
      app.innerHTML = `<p class="empty">아직 등록된 이슈가 없습니다. data.js 에 날짜 블록을 추가하세요.</p>`;
      return;
    }
    const todayCards = (issue.cards || []).filter((k) => CONCEPTS[k]);
    if (!todayCards.length && ssafyKeys.length) state.deck = "ssafy";
    let cards = state.deck === "ssafy" ? ssafyKeys : todayCards;
    state.cardIdx = Math.min(state.cardIdx, Math.max(cards.length - 1, 0));
    state.artIdx = Math.min(state.artIdx, Math.max(issue.articles.length - 1, 0));
    const totalMin = issue.articles.reduce((s, a) => s + (Number(a.minutes) || 0), 0);

    app.innerHTML = `
      <section class="masthead">
        <div>
          <div class="date">${fmtDate(issue.date)}</div>
          <h1>${esc(issue.title || "오늘의 IT 이슈")}</h1>
        </div>
        <div class="meta">읽는 시간 약 ${totalMin}분 · 오늘의 개념 ${todayCards.length}장</div>
      </section>

      ${(todayCards.length || ssafyKeys.length) ? `
      <section>
        <div class="section-head">
          <div class="deck-tabs" role="tablist" aria-label="카드 묶음">
            ${todayCards.length ? `<button role="tab" data-deck="today">오늘의 개념 <span>${todayCards.length}</span></button>` : ""}
            ${ssafyKeys.length ? `<button role="tab" data-deck="ssafy">${SSAFY_LABEL} <span>${ssafyKeys.length}</span></button>` : ""}
          </div>
          <div class="carousel-ctrl">
            <span class="count" id="cardCount"></span>
            <button class="round-btn" id="prevCard" aria-label="이전 카드">${icon("prev")}</button>
            <button class="round-btn" id="nextCard" aria-label="다음 카드">${icon("next")}</button>
          </div>
        </div>
        <div class="card-pair" id="cardPair"></div>
      </section>` : ""}

      <section class="reader-layout">
        <div class="article-list" id="articleList"></div>
        <article class="reader" id="reader"></article>
      </section>

      ${speechHtml(issue)}
    `;

    if (todayCards.length || ssafyKeys.length) {
      const drawTabs = () => document.querySelectorAll("[data-deck]").forEach((b) => {
        const on = b.dataset.deck === state.deck;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      const drawCard = () => {
        const key = cards[state.cardIdx];
        const c = CONCEPTS[key];
        document.getElementById("cardCount").textContent = `${state.cardIdx + 1} / ${cards.length}`;
        document.getElementById("cardPair").innerHTML = `
          <div class="card-front${c.ssafy ? " ssafy" : ""}">
            <span class="cat">${esc(c.cat)}${c.ssafy ? ` · ${SSAFY_LABEL}` : ""}</span>
            <div class="term">${esc(key)}</div>
            <div class="full">${esc(c.full)}</div>
            <p class="def">${esc(c.def)}</p>
          </div>
          <div class="card-back">
            ${cardBackHtml(c)}
            <div class="dots">${cards.map((_, i) =>
              `<button class="dot${i === state.cardIdx ? " on" : ""}" data-dot="${i}" aria-label="${i + 1}번 카드"></button>`).join("")}</div>
          </div>`;
        document.querySelectorAll("[data-dot]").forEach((b) =>
          b.addEventListener("click", () => { state.cardIdx = Number(b.dataset.dot); drawCard(); }));
      };
      const setDeck = (deck) => {
        state.deck = deck;
        cards = deck === "ssafy" ? ssafyKeys : todayCards;
        state.cardIdx = 0;
        drawTabs(); drawCard();
      };
      document.querySelectorAll("[data-deck]").forEach((b) =>
        b.addEventListener("click", () => setDeck(b.dataset.deck)));
      document.getElementById("prevCard").onclick = () => { state.cardIdx = (state.cardIdx - 1 + cards.length) % cards.length; drawCard(); };
      document.getElementById("nextCard").onclick = () => { state.cardIdx = (state.cardIdx + 1) % cards.length; drawCard(); };
      drawTabs();
      drawCard();

      // 기사 속 '관련 개념' 버튼 → 해당 카드로 이동 (필요하면 묶음 전환)
      state.jumpToConcept = (key) => {
        if (!cards.includes(key)) {
          if (todayCards.includes(key)) setDeck("today");
          else if (ssafyKeys.includes(key)) setDeck("ssafy");
        }
        const i = cards.indexOf(key);
        if (i >= 0) { state.cardIdx = i; drawCard(); }
        document.getElementById("cardPair").scrollIntoView({ behavior: "smooth", block: "center" });
      };
    } else {
      state.jumpToConcept = () => { location.hash = "#/concepts"; };
    }

    const drawList = () => {
      document.getElementById("articleList").innerHTML =
        `<h2>${issue.date === issues[0].date ? "오늘의 기사" : "이날의 기사"} <span class="count-sm">${issue.articles.length}</span></h2>` +
        issue.articles.map((a, i) => `
          <button class="article-item${i === state.artIdx ? " on" : ""}" data-art="${i}">
            <span class="row"><span class="tag">${esc(a.tag)}</span><span class="src">${esc(a.source)} · ${esc(a.minutes)}분</span></span>
            <span class="title">${esc(a.title)}</span>
          </button>`).join("");
      document.querySelectorAll("[data-art]").forEach((b) =>
        b.addEventListener("click", () => {
          state.artIdx = Number(b.dataset.art);
          drawList(); drawReader();
          if (window.innerWidth < 900) document.getElementById("reader").scrollIntoView({ behavior: "smooth" });
        }));
    };

    const drawReader = () => {
      const a = issue.articles[state.artIdx];
      const saved = isSaved(issue.date, state.artIdx);
      const pt = a.pt || {};
      document.getElementById("reader").innerHTML = `
        <div class="reader-top">
          <div class="reader-meta">
            <span class="badge">${esc(a.tag)}</span>
            <span>${esc(a.source)} · ${esc(a.reporter)} · ${esc(a.published)}</span>
          </div>
          <div class="reader-actions">
            <button class="btn${saved ? " saved" : ""}" id="bmBtn">${saved ? "북마크됨" : "북마크"}</button>
            ${a.url
              ? `<a class="btn primary" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">원문 보기 ↗</a>`
              : `<a class="btn" href="https://search.naver.com/search.naver?where=news&query=${encodeURIComponent(a.title)}" target="_blank" rel="noopener noreferrer" title="원문 링크가 없어 뉴스 검색으로 연결합니다">원문 검색 ↗</a>`}
          </div>
        </div>
        <h2 class="headline">${esc(a.title)}</h2>
        <div class="summary-box"><strong>3줄 요약</strong> · ${esc(a.summary)}</div>
        ${a.quote ? `
        <blockquote class="quote">
          “${esc(a.quote)}”
          <footer>— ${esc(a.source)}, ${esc(a.published)}</footer>
        </blockquote>` : ""}
        <div class="concept-row">
          ${a.concept ? `<span>관련 개념</span><button class="concept-link" id="conceptBtn">${esc(a.concept)}</button>${CONCEPTS[a.concept] ? `<a href="#/glossary/${encodeURIComponent(a.concept)}">용어 사전에서 보기</a>` : ""}` : ""}
          <span>· 전문은 언론사 사이트에서 (새 탭)</span>
        </div>
        ${a.guide ? `<div class="pt-tabs" role="tablist" aria-label="PT 보기 방식">
          <button role="tab" data-ptab="guide" class="${state.ptab !== "deep" ? "on" : ""}">쉬운 PT 가이드</button>
          <button role="tab" data-ptab="deep" class="${state.ptab === "deep" ? "on" : ""}">PT 포인트 · 심화</button>
        </div>` : ""}
        ${a.guide ? guideHtml(a.guide, state.ptab === "deep", ssafyKeysFor(a)) : ""}
        <section class="pt"${a.guide && state.ptab !== "deep" ? " hidden" : ""}>
          <div class="pt-title">PT 포인트</div>
          <div>
            <div class="pt-label">요약</div>
            <p class="pt-summary">${esc(pt.summary)}</p>
          </div>
          <div class="pt-grid">
            <div class="pt-box pros"><h3>장점</h3>${ul(pt.pros)}</div>
            <div class="pt-box cons"><h3>한계 · 단점</h3>${ul(pt.cons)}</div>
            <div class="pt-box fixes"><h3>극복 · 개선 방안</h3>${ul(pt.fixes)}</div>
          </div>
          ${frameHtml(pt.frame)}
          ${qaHtml(a.qa)}
          ${a.note ? `<p class="note">확인 필요 · ${esc(a.note)}</p>` : ""}
        </section>`;
      document.getElementById("bmBtn").onclick = () => { toggleBookmark(issue.date, state.artIdx); drawReader(); };
      document.querySelectorAll("[data-ptab]").forEach((b) => b.addEventListener("click", () => {
        state.ptab = b.dataset.ptab; drawReader();
      }));
      const cb = document.getElementById("conceptBtn");
      if (cb) cb.onclick = () => state.jumpToConcept(a.concept);
    };

    drawList();
    drawReader();
  }

  /* ---------- 개념 카드 전체 ---------- */
  function renderConcepts() {
    const cats = ["전체", ...(ssafyKeys.length ? [SSAFY_LABEL] : []), ...new Set(Object.values(CONCEPTS).map((c) => c.cat))];
    const entries = Object.entries(CONCEPTS).filter(([, c]) =>
      state.conceptFilter === "전체" ||
      (state.conceptFilter === SSAFY_LABEL ? c.ssafy : c.cat === state.conceptFilter));
    app.innerHTML = `
      <section class="masthead">
        <div>
          <div class="date">총 ${Object.keys(CONCEPTS).length}개</div>
          <h1>개념 카드 모아보기</h1>
        </div>
        <div class="filter">${cats.map((c) =>
          `<button class="${c === state.conceptFilter ? "on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div>
      </section>
      <section class="grid">
        ${entries.map(([key, c]) => `
          <details class="mini-card" data-term="${esc(key)}">
            <summary>
              <span class="cat">${esc(c.cat)}${c.ssafy ? ` · <span class="ssafy-badge">${SSAFY_LABEL}</span>` : ""}</span>
              <span class="term">${esc(key)}</span>
              <p>${esc(c.def)}</p>
              <span class="more">자세히 보기</span>
            </summary>
            <div class="mini-back">${cardBackHtml(c)}</div>
          </details>`).join("")}
      </section>`;
    document.querySelectorAll("[data-cat]").forEach((b) =>
      b.addEventListener("click", () => { state.conceptFilter = b.dataset.cat; renderConcepts(); }));
    // 다른 화면에서 '관련 개념'으로 넘어온 경우 해당 카드 펼치기
    if (state.openConcept) {
      const el = [...document.querySelectorAll("details.mini-card")].find((d) => d.dataset.term === state.openConcept);
      state.openConcept = "";
      if (el) { el.open = true; setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }
    }
  }

  /* ---------- 지난 이슈 ---------- */
  function renderArchive() {
    app.innerHTML = `
      <section class="masthead"><div><h1>지난 이슈</h1></div></section>
      <section class="archive-list">
        ${issues.map((it) => `
          <a class="archive-item" href="#/day/${esc(it.date)}">
            <span class="d">${fmtDate(it.date)}</span>
            <span class="t">${esc(it.title || "")} · 기사 ${it.articles.length}개</span>
          </a>`).join("")}
      </section>`;
  }

  /* ---------- 북마크 ---------- */
  function renderBookmarks() {
    const items = loadBookmarks().map((id) => {
      const [date, i] = id.split("|");
      const issue = issues.find((x) => x.date === date);
      const a = issue && issue.articles[Number(i)];
      return a ? { date, i: Number(i), a } : null;
    }).filter(Boolean);
    app.innerHTML = `
      <section class="masthead"><div><h1>북마크</h1></div><div class="meta">이 브라우저에만 저장됩니다</div></section>
      <section class="archive-list">
        ${items.length ? items.map(({ date, i, a }) => `
          <a class="archive-item" href="#/day/${esc(date)}/${i}">
            <span class="d">${esc(a.title)}</span>
            <span class="t">${esc(a.tag)} · ${fmtDate(date)}</span>
          </a>`).join("") : `<p class="empty">아직 북마크한 기사가 없습니다.</p>`}
      </section>`;
  }

  /* ---------- 삼성전자 뉴스룸 ---------- */
  function renderNewsroom() {
    const NR = (typeof NEWSROOM !== "undefined") ? NEWSROOM : null;
    if (!NR || !NR.items || !NR.items.length) {
      app.innerHTML = `<p class="empty">뉴스룸 데이터가 없습니다. newsroom.js 를 확인하세요.</p>`;
      return;
    }
    const cats = ["전체", ...new Set(NR.items.map((x) => x.category))];
    const items = NR.items.filter((x) => state.nrFilter === "전체" || x.category === state.nrFilter);
    // 날짜별 묶기 (최신순)
    const groups = [];
    for (const it of [...items].sort((a, b) => b.date.localeCompare(a.date))) {
      const g = groups[groups.length - 1];
      if (g && g.date === it.date) g.items.push(it); else groups.push({ date: it.date, items: [it] });
    }
    app.innerHTML = `
      <section class="masthead">
        <div>
          <div class="date">${esc(NR.range || "")} · 업데이트 ${esc(NR.updated || "")}</div>
          <h1>삼성전자 뉴스룸</h1>
        </div>
        <div class="meta"><a href="${esc(NR.home)}" target="_blank" rel="noopener noreferrer">뉴스룸 바로가기 ↗</a> · ${NR.items.length}건</div>
      </section>
      <div class="filter">${cats.map((c) =>
        `<button class="${c === state.nrFilter ? "on" : ""}" data-nr="${esc(c)}">${esc(c)}</button>`).join("")}</div>
      <section class="nr-list">
        ${groups.map((g) => `
          <div class="nr-day">
            <div class="nr-date">${fmtDate(g.date)}</div>
            <div class="nr-items">
              ${g.items.map((x) => `
                <article class="nr-item">
                  <div class="nr-meta">
                    <span class="nr-cat">${esc(x.category)}</span>
                    ${x.type ? `<span class="nr-type">${esc(x.type)}</span>` : ""}
                  </div>
                  <h2><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a></h2>
                  <p class="nr-sum">${esc(x.summary)}</p>
            ${x.pt ? `<p class="nr-pt"><strong>PT 연결</strong>${esc(x.pt)}</p>` : ""}
                  <div class="nr-foot">
                    ${x.concept && CONCEPTS[x.concept] ? `<button class="concept-link" data-nrc="${esc(x.concept)}">관련 개념 · ${esc(x.concept)}</button>` : ""}
                    <a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">원문 보기 ↗</a>
                    ${x.urlNote ? `<span class="nr-note">${esc(x.urlNote)}</span>` : ""}
                  </div>
                </article>`).join("")}
            </div>
          </div>`).join("")}
      </section>`;
    document.querySelectorAll("[data-nr]").forEach((b) =>
      b.addEventListener("click", () => { state.nrFilter = b.dataset.nr; renderNewsroom(); }));
    document.querySelectorAll("[data-nrc]").forEach((b) =>
      b.addEventListener("click", () => {
        location.hash = "#/glossary/" + encodeURIComponent(b.dataset.nrc);
      }));
  }

  /* ---------- IT 용어 사전 ---------- */
  const CHO = ["ㄱ","ㄲ","ㄴ","ㄷ","ㄸ","ㄹ","ㅁ","ㅂ","ㅃ","ㅅ","ㅆ","ㅇ","ㅈ","ㅉ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
  const CHO_BASE = { "ㄲ": "ㄱ", "ㄸ": "ㄷ", "ㅃ": "ㅂ", "ㅆ": "ㅅ", "ㅉ": "ㅈ" };
  const INDEX_KEYS = ["ㄱ","ㄴ","ㄷ","ㄹ","ㅁ","ㅂ","ㅅ","ㅇ","ㅈ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ","A–Z"];
  function indexKey(term) {
    const c = term.trim().charCodeAt(0);
    if (c >= 0xAC00 && c <= 0xD7A3) { const ch = CHO[Math.floor((c - 0xAC00) / 588)]; return CHO_BASE[ch] || ch; }
    return "A–Z";
  }
  const norm = (t) => String(t || "").toLowerCase().replace(/\s+/g, "");

  // 용어별 검색어: 용어 자체 + '·'로 나뉜 조각 + 별칭
  function matchWords(term, c) {
    const words = [term, ...term.split("·"), ...(c.aliases || [])].map((w) => w.trim()).filter((w) => w.length >= 2);
    return [...new Set(words.map(norm))];
  }

  // 이 용어와 관련된 기사(오늘의 이슈) + 뉴스룸 소식
  function relatedFor(term, c) {
    const words = matchWords(term, c);
    const hit = (text) => { const t = norm(text); return words.some((w) => t.includes(w)); };
    const arts = [];
    issues.forEach((it) => it.articles.forEach((a, i) => {
      const direct = a.concept === term;
      if (direct || hit(a.title) || hit(a.summary)) arts.push({ direct, date: it.date, i, a });
    }));
    arts.sort((x, y) => (y.direct - x.direct) || y.date.localeCompare(x.date));
    const NR = (typeof NEWSROOM !== "undefined" && NEWSROOM.items) ? NEWSROOM.items : [];
    const news = NR.filter((x) => x.concept === term || hit(x.title))
      .sort((x, y) => y.date.localeCompare(x.date));
    return { arts: arts.slice(0, 5), artTotal: arts.length, news: news.slice(0, 3) };
  }

  function glossaryEntryHtml(term, c, open) {
    const rel = relatedFor(term, c);
    const examples = [...(c.uses || []), ...(c.cases || [])];
    const cnt = examples.length + rel.artTotal + rel.news.length;
    return `
      <details class="g-entry" id="g-${encodeURIComponent(term)}" data-term="${esc(term)}"${open ? " open" : ""}>
        <summary>
          <div class="g-head">
            <span class="g-term">${esc(term)}</span>
            <span class="g-full">${esc(c.full || "")}</span>
          </div>
          <div class="g-badges">
            <span class="g-cat">${esc(c.cat || "")}</span>
            ${c.ssafy ? `<span class="g-ssafy">SSAFY 빈출</span>` : ""}
            ${cnt ? `<span class="g-count">사례·기사 ${cnt}</span>` : ""}
          </div>
          <p class="g-def">${esc(c.def)}</p>
        </summary>
        <div class="g-body">
          ${(c.keys && c.keys.length) ? `<div class="chips">${c.keys.map((k) => `<span class="chip">${esc(k)}</span>`).join("")}</div>` : ""}
          ${examples.length ? `<div class="g-sec"><h3>활용 사례</h3><ul>${examples.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
          ${(c.pros || c.cons || c.fixes) ? `<div class="g-pcf">
            ${c.pros ? `<div class="pt-box pros"><h3>장점</h3>${ul(c.pros)}</div>` : ""}
            ${c.cons ? `<div class="pt-box cons"><h3>리스크</h3>${ul(c.cons)}</div>` : ""}
            ${c.fixes ? `<div class="pt-box fixes"><h3>해결</h3>${ul(c.fixes)}</div>` : ""}
          </div>` : ""}
          ${rel.arts.length ? `<div class="g-sec"><h3>이슈가 된 기사 <span class="count-sm">${rel.artTotal}</span></h3>
            <ul class="g-arts">${rel.arts.map(({ date, i, a }) => `
              <li>
                <a href="#/day/${esc(date)}/${i}" class="g-art-title">${esc(a.title)}</a>
                <span class="g-art-meta">${esc(a.source)} · ${esc(date.replace(/-/g, "."))}</span>
                ${a.url ? `<a class="g-out" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">원문 ↗</a>` : ""}
              </li>`).join("")}</ul></div>` : ""}
          ${rel.news.length ? `<div class="g-sec"><h3>삼성전자 뉴스룸</h3>
            <ul class="g-arts">${rel.news.map((x) => `
              <li>
                <a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" class="g-art-title">${esc(x.title)} ↗</a>
                <span class="g-art-meta">${esc(x.category)} · ${esc(x.date.replace(/-/g, "."))}</span>
              </li>`).join("")}</ul></div>` : ""}
          <div class="g-sec"><h3>PT에서 이렇게 쓰기</h3><p>${esc(c.pt)}</p></div>
          ${qaHtml(c.qa)}
        </div>
      </details>`;
  }

  function renderGlossary(openTerm) {
    const all = Object.entries(CONCEPTS).sort(([a], [b]) => {
      const ka = INDEX_KEYS.indexOf(indexKey(a)), kb = INDEX_KEYS.indexOf(indexKey(b));
      return (ka - kb) || a.localeCompare(b, "ko");
    });
    const cats = ["전체", "SSAFY 빈출", ...new Set(all.map(([, c]) => c.cat).filter(Boolean))];
    app.innerHTML = `
      <section class="masthead">
        <div>
          <div class="date">총 ${all.length}개 · SSAFY 빈출 ${all.filter(([, c]) => c.ssafy).length}개</div>
          <h1>IT 용어 사전</h1>
        </div>
        <div class="meta">용어를 누르면 활용 사례와 관련 기사가 펼쳐집니다</div>
      </section>
      <div class="g-tools">
        <label class="g-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <input id="gq" type="search" placeholder="용어·뜻·키워드 검색 (예: 환각, 클라우드, 보안)" aria-label="용어 검색" value="${esc(state.gq || "")}">
        </label>
        <div class="filter">${cats.map((c) => `<button class="${c === (state.gCat || "전체") ? "on" : ""}" data-gcat="${esc(c)}">${esc(c)}</button>`).join("")}</div>
        <nav class="g-index" aria-label="초성 색인" id="gIndex"></nav>
      </div>
      <section id="gList" class="g-list"></section>`;

    const drawList = () => {
      const q = norm(state.gq);
      const cat = state.gCat || "전체";
      const rows = all.filter(([k, c]) =>
        (cat === "전체" || (cat === "SSAFY 빈출" ? c.ssafy : c.cat === cat)) &&
        (!q || [k, c.full, c.def, ...(c.keys || []), ...(c.aliases || [])].some((t) => norm(t).includes(q))));
      const groups = {};
      rows.forEach(([k, c]) => { (groups[indexKey(k)] = groups[indexKey(k)] || []).push([k, c]); });
      const keys = INDEX_KEYS.filter((k) => groups[k]);
      const openAll = rows.length <= 3;
      document.getElementById("gIndex").innerHTML = INDEX_KEYS.map((k) =>
        groups[k] ? `<a href="#" data-gidx="${k}">${k}</a>` : `<span>${k}</span>`).join("");
      document.getElementById("gList").innerHTML = rows.length ? keys.map((k) => `
        <div class="g-group" id="gi-${k}">
          <div class="g-letter">${k}</div>
          <div class="g-items">${groups[k].map(([t, c]) => glossaryEntryHtml(t, c, openAll || t === openTerm)).join("")}</div>
        </div>`).join("") : `<p class="empty">'${esc(state.gq)}'에 맞는 용어가 없습니다.</p>`;
      document.querySelectorAll("[data-gidx]").forEach((a) => a.addEventListener("click", (e) => {
        e.preventDefault();
        document.getElementById("gi-" + a.dataset.gidx).scrollIntoView({ behavior: "smooth", block: "start" });
      }));
    };
    document.getElementById("gq").addEventListener("input", (e) => { state.gq = e.target.value; drawList(); });
    document.querySelectorAll("[data-gcat]").forEach((b) => b.addEventListener("click", () => {
      state.gCat = b.dataset.gcat;
      document.querySelectorAll("[data-gcat]").forEach((x) => x.classList.toggle("on", x === b));
      drawList();
    }));
    drawList();
    if (openTerm) {
      const el = document.getElementById("g-" + encodeURIComponent(openTerm));
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
  }

  /* ---------- 삼성SDS 인사이트 ---------- */
  function renderInsights() { renderFeed(typeof INSIGHTS !== "undefined" ? INSIGHTS : null, "삼성SDS 인사이트", "인사이트 바로가기", renderInsights); }
  function renderMsit() { renderFeed(typeof MSIT !== "undefined" ? MSIT : null, "과기정통부 ICT", "보도자료 목록 바로가기", renderMsit); }
  function renderFeed(IN, heading, homeLabel, again) {
    if (state.feed !== heading) { state.feed = heading; state.inFilter = "전체"; }
    if (!IN || !IN.items || !IN.items.length) {
      app.innerHTML = `<p class="empty">데이터가 없습니다.</p>`;
      return;
    }
    const cats = ["전체", ...new Set(IN.items.map((x) => x.category))];
    const items = IN.items.filter((x) => state.inFilter === "전체" || x.category === state.inFilter)
      .sort((a, b) => b.date.localeCompare(a.date));
    const li = (xs) => (xs || []).map((x) => `<li>${esc(x)}</li>`).join("");
    app.innerHTML = `
      <section class="masthead">
        <div>
          <div class="date">${esc(IN.note || "")} · 업데이트 ${esc(IN.updated || "")}</div>
          <h1>${esc(heading)}</h1>
        </div>
        <div class="meta"><a href="${esc(IN.home)}" target="_blank" rel="noopener noreferrer">${esc(homeLabel)} ↗</a> · ${IN.items.length}건</div>
      </section>
      <div class="filter">${cats.map((c) =>
        `<button class="${c === state.inFilter ? "on" : ""}" data-in="${esc(c)}">${esc(c)}</button>`).join("")}</div>
      <section class="nr-items">
        ${items.map((x) => `
          <article class="nr-item in-item">
            <div class="nr-meta">
              <span class="nr-cat in-cat">${esc(x.category)}</span>
              ${x.badge ? `<span class="nr-type">${esc(x.badge)}</span>` : ""}
              <span class="in-date">${esc(x.date.replace(/-/g, "."))}</span>
            </div>
            <h2><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a></h2>
            <p class="nr-sum">${esc(x.summary)}</p>
            ${(x.problems || x.directions) ? `<div class="in-pd">
              ${x.problems ? `<div class="in-box prob"><h3>짚은 문제</h3><ul>${li(x.problems)}</ul></div>` : ""}
              ${x.directions ? `<div class="in-box dir"><h3>해결 방향 (제도·사람 관점)</h3><ul>${li(x.directions)}</ul></div>` : ""}
            </div>` : ""}
            ${techLinkHtml(x.ssafyKeys)}
            ${x.pt ? `<p class="nr-pt"><strong>PT 연결</strong>${esc(x.pt)}</p>` : ""}
            ${ssafyChipsHtml((x.ssafyKeys || []).filter((k) => CONCEPTS[k] && CONCEPTS[k].ssafy))}
            <div class="nr-foot">
              <a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">원문 보기 ↗</a>
            </div>
          </article>`).join("")}
      </section>`;
    document.querySelectorAll("[data-in]").forEach((b) =>
      b.addEventListener("click", () => { state.inFilter = b.dataset.in; again(); }));
  }

  /* ---------- 적성 연습 (GSAT 쉬운 버전 + CT) ---------- */
  const QZ_KEY = "itdaily.quiz.v1";
  const qzLoad = () => { try { return JSON.parse(localStorage.getItem(QZ_KEY)) || {}; } catch (e) { return {}; } };
  const qzSave = (v) => { try { localStorage.setItem(QZ_KEY, JSON.stringify(v)); } catch (e) {} };
  const qz = { set: 0, sec: "gsat", picks: {}, done: false, instant: true, timer: true, start: 0, tick: null };
  const QZ_NAME = { gsat: "GSAT 쉬운 버전", ct: "CT 비전공 수준" };

  function qzReset() { qz.picks = {}; qz.done = false; qz.start = Date.now(); }
  function qzTime() {
    const s = Math.floor((Date.now() - qz.start) / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function renderQuiz() {
    if (qz.tick) { clearInterval(qz.tick); qz.tick = null; }
    const Q = (typeof QUIZ !== "undefined") ? QUIZ : null;
    if (!Q || !Q.sets || !Q.sets.length) {
      app.innerHTML = `<p class="empty">문제 데이터가 없습니다. quiz.js 를 확인하세요.</p>`;
      return;
    }
    if (!qz.start) qz.start = Date.now();
    const set = Q.sets[qz.set], list = set[qz.sec] || [];
    const rec = qzLoad(), recKey = `${set.id}.${qz.sec}`;
    const answered = Object.keys(qz.picks).length;
    const correct = list.filter((x, i) => qz.picks[i] === x.answer).length;
    const showAns = (i) => qz.done || (qz.instant && qz.picks[i] !== undefined);
    const tableHtml = (t) => t ? `<div class="qz-table"><table>
        <thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>` : "";

    app.innerHTML = `
      <section class="masthead">
        <div>
          <div class="date">SSAFY 적성진단 대비 · 한 세트 = GSAT 7문제 + CT 5문제</div>
          <h1>적성 연습</h1>
        </div>
        <div class="meta">${Q.sets.length}세트 · ${Q.sets.length * 12}문제</div>
      </section>

      <section class="qz-panel">
        <div class="qz-row">
          <span class="qz-label">세트</span>
          <div class="filter">${Q.sets.map((st, i) => {
            const g = rec[`${st.id}.gsat`], c = rec[`${st.id}.ct`];
            const badge = (g || c) ? ` <small>${g ? g.best + "/" + st.gsat.length : "-"} · ${c ? c.best + "/" + st.ct.length : "-"}</small>` : "";
            return `<button class="${i === qz.set ? "on" : ""}" data-qset="${i}">${esc(st.title)}${badge}</button>`;
          }).join("")}</div>
        </div>
        <div class="qz-row">
          <span class="qz-label">영역</span>
          <div class="filter">${["gsat", "ct"].map((k) =>
            `<button class="${k === qz.sec ? "on" : ""}" data-qsec="${k}">${QZ_NAME[k]} (${(set[k] || []).length})</button>`).join("")}</div>
        </div>
        <div class="qz-row qz-opts">
          <label class="qz-switch"><input type="checkbox" id="qzInstant" ${qz.instant ? "checked" : ""}> 고르면 바로 채점</label>
          <label class="qz-switch"><input type="checkbox" id="qzTimer" ${qz.timer ? "checked" : ""}> 타이머</label>
          ${qz.timer ? `<span class="qz-clock" id="qzClock">${qzTime()}</span>` : ""}
          <span class="qz-prog">${answered}/${list.length} 풀이</span>
        </div>
      </section>

      ${qz.done ? `<section class="qz-result">
        <strong>${correct} / ${list.length}</strong> 정답
        <span>${qz.timer ? "· 걸린 시간 " + esc(qz.doneTime || "") : ""}${rec[recKey] ? " · 최고 기록 " + rec[recKey].best + "/" + list.length : ""}</span>
      </section>` : ""}

      <section class="qz-list">
        ${list.map((x, i) => {
          const pick = qz.picks[i], open = showAns(i);
          return `<article class="qz-item ${open ? (pick === x.answer ? "ok" : "ng") : ""}">
            <div class="qz-head"><span class="qz-no">${i + 1}</span><span class="qz-type">${esc(x.type)}</span>
              ${open ? `<span class="qz-mark">${pick === x.answer ? "정답" : pick === undefined ? "안 품" : "오답"}</span>` : ""}</div>
            <p class="qz-q">${esc(x.q)}</p>
            ${tableHtml(x.table)}
            <ol class="qz-choices">${x.choices.map((c, j) => {
              let cls = pick === j ? "picked" : "";
              if (open && j === x.answer) cls += " right";
              else if (open && pick === j) cls += " wrong";
              return `<li><button class="${cls.trim()}" data-qi="${i}" data-qc="${j}" ${open ? "disabled" : ""}>
                <span class="qz-num">${j + 1}</span>${esc(c)}</button></li>`;
            }).join("")}</ol>
            ${open ? `<div class="qz-exp"><strong>풀이</strong>${esc(x.explain)}</div>` : ""}
          </article>`;
        }).join("")}
      </section>

      <div class="qz-foot">
        ${qz.done ? `<button class="btn primary" id="qzRetry">다시 풀기</button>
          ${qz.sec === "gsat" ? `<button class="btn" data-qsec="ct">CT 풀러 가기 →</button>`
            : qz.set < Q.sets.length - 1 ? `<button class="btn" id="qzNext">다음 세트 →</button>` : ""}`
          : `<button class="btn primary" id="qzSubmit">채점하기</button>
             <button class="btn" id="qzRetry">처음부터</button>`}
      </div>`;

    document.querySelectorAll("[data-qset]").forEach((b) => b.addEventListener("click", () => {
      qz.set = +b.dataset.qset; qz.sec = "gsat"; qzReset(); renderQuiz(); window.scrollTo(0, 0);
    }));
    document.querySelectorAll("[data-qsec]").forEach((b) => b.addEventListener("click", () => {
      qz.sec = b.dataset.qsec; qzReset(); renderQuiz(); window.scrollTo(0, 0);
    }));
    document.querySelectorAll("[data-qi]").forEach((b) => b.addEventListener("click", () => {
      qz.picks[+b.dataset.qi] = +b.dataset.qc;
      if (Object.keys(qz.picks).length === list.length && qz.instant) finish(); else renderQuiz();
    }));
    const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener("click", fn); };
    const finish = () => {
      qz.done = true; qz.doneTime = qzTime();
      const ok = list.filter((x, i) => qz.picks[i] === x.answer).length;
      const r = qzLoad(); const prev = r[recKey];
      r[recKey] = { best: Math.max(ok, prev ? prev.best : 0), last: ok, at: new Date().toISOString().slice(0, 10) };
      qzSave(r); renderQuiz(); window.scrollTo(0, 0);
    };
    on("qzSubmit", () => {
      const left = list.length - Object.keys(qz.picks).length;
      if (left && !qz.warned) { qz.warned = true; const b = document.getElementById("qzSubmit");
        b.textContent = `${left}문제 안 풀었어요. 그래도 채점하려면 한 번 더`; return; }
      qz.warned = false; finish();
    });
    on("qzRetry", () => { qzReset(); renderQuiz(); window.scrollTo(0, 0); });
    on("qzNext", () => { qz.set += 1; qz.sec = "gsat"; qzReset(); renderQuiz(); window.scrollTo(0, 0); });
    const inst = document.getElementById("qzInstant");
    inst.addEventListener("change", () => { qz.instant = inst.checked; renderQuiz(); });
    const tm = document.getElementById("qzTimer");
    tm.addEventListener("change", () => { qz.timer = tm.checked; renderQuiz(); });
    if (qz.timer && !qz.done) qz.tick = setInterval(() => {
      const el = document.getElementById("qzClock");
      if (!el || location.hash.indexOf("#/quiz") !== 0) { clearInterval(qz.tick); qz.tick = null; return; }
      el.textContent = qzTime();
    }, 1000);
  }

  /* ---------- 라우터 ---------- */
  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    const page = parts[0] || "";
    document.querySelectorAll("[data-nav]").forEach((a) => {
      const nav = a.dataset.nav;
      a.classList.toggle("active",
        (nav === "today" && (page === "" || page === "day")) || nav === page);
    });

    if (page === "concepts") renderConcepts();
    else if (page === "archive") renderArchive();
    else if (page === "bookmarks") renderBookmarks();
    else if (page === "newsroom") renderNewsroom();
    else if (page === "insights") renderInsights();
    else if (page === "msit") renderMsit();
    else if (page === "quiz") renderQuiz();
    else if (page === "glossary") {
      const t = parts[1] ? decodeURIComponent(parts.slice(1).join("/")) : "";
      if (t) { state.gq = ""; state.gCat = "전체"; }
      renderGlossary(t);
      if (t) return;
    }
    else if (page === "day") {
      state.cardIdx = 0;
      state.artIdx = Number(parts[2]) || 0;
      renderDay(issues.find((x) => x.date === parts[1]));
    } else {
      state.cardIdx = 0;
      state.artIdx = 0;
      renderDay(issues[0]);
    }
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", route);
  route();
})();
