/* IT 데일리 — 화면 그리기 (data.js의 CONCEPTS, ISSUES 를 읽어서 표시) */
(function () {
  "use strict";

  const app = document.getElementById("app");
  const BM_KEY = "itdaily-bookmarks";
  const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

  // 날짜 최신순 정렬
  const issues = [...ISSUES].sort((a, b) => b.date.localeCompare(a.date));

  // 화면 상태
  const state = { cardIdx: 0, artIdx: 0, conceptFilter: "전체", deck: "today", nrFilter: "전체", openConcept: "" };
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

      ${issue.practice ? `
      <section class="practice">
        <div class="practice-head">
          <h2>오늘의 1분 PT 연습</h2>
          <span>${esc(issue.practice.topic)}</span>
        </div>
        <p>“${esc(issue.practice.text)}”</p>
      </section>` : ""}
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
          ${a.concept ? `<span>관련 개념</span><button class="concept-link" id="conceptBtn">${esc(a.concept)}</button>` : ""}
          <span>· 전문은 언론사 사이트에서 (새 탭)</span>
        </div>
        <section class="pt">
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
        const key = b.dataset.nrc;
        state.conceptFilter = "전체";
        state.openConcept = key;
        location.hash = "#/concepts";
      }));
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
