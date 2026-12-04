# IT 데일리 · SSAFY PT면접 대비

매일 IT 이슈 기사를 요약하고, 빈출 개념을 카드뉴스로, 기사별 PT 포인트(요약·장점·한계·개선 방안)를 정리하는 개인 학습 사이트입니다.

## 파일 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 페이지 뼈대 |
| `style.css` | 디자인 (색상, 글꼴, 배경 그라데이션) |
| `app.js` | 화면 그리기, 카드 넘기기, 북마크 |
| `data.js` | **매일 수정하는 파일** (개념 카드 + 날짜별 기사) |

## GitHub Pages에 올리기

1. GitHub에서 새 저장소(Repository)를 만듭니다. 예: `it-daily`
2. **Add file → Upload files** 로 위 파일 5개를 올리고 **Commit changes**
3. 저장소 **Settings → Pages** 에서
   - Source: `Deploy from a branch`
   - Branch: `main` / `(root)` 선택 후 **Save**
4. 1~2분 뒤 `https://<내 아이디>.github.io/it-daily/` 에서 확인

## 매일 업데이트하는 법 (data.js)

GitHub 웹에서 `data.js` → 연필 아이콘(Edit) → 수정 → Commit 하면 끝입니다.

### 하루치 이슈 추가
`ISSUES` 배열 맨 위(“새 날짜는 이 줄 바로 아래에 추가” 주석 아래)에 붙여 넣습니다.

```js
{
  date: "2026-12-05",
  title: "오늘 PT에 나올 수 있는 IT 이슈",
  cards: ["RAG", "제로 트러스트"],          // CONCEPTS 에 있는 이름
  articles: [
    {
      tag: "AI",
      title: "기사 제목",
      source: "언론사", reporter: "기자명", published: "2026.12.05 09:00",
      url: "https://원문-기사-주소",
      minutes: 4,
      summary: "내가 쓴 3줄 요약",
      quote: "원문 핵심 문장 1~2개 (짧게)",
      concept: "RAG",
      pt: {
        summary: "PT용 한 문단 요약",
        pros:  ["장점 1", "장점 2"],
        cons:  ["한계 1", "한계 2"],
        fixes: ["개선 방안 1", "개선 방안 2"]
      }
    }
  ]
},
```

### 개념 카드 추가
`CONCEPTS` 안에 항목을 추가합니다. `ssafy: true` 를 붙이면 홈 화면의 **SSAFY 빈출** 카드 묶음에 들어가고, `uses`(활용 방안)·`pros`(장점)·`cons`(리스크)·`fixes`(리스크 해결) 배열을 넣으면 카드 뒷면에 함께 표시됩니다.

```js
"HBM": {
  cat: "반도체",
  full: "High Bandwidth Memory · 고대역폭 메모리",
  def: "한 줄 정의",
  keys: ["키워드1", "키워드2", "키워드3"],
  pt: "PT에서 이렇게 쓰기"
},
```

> 쉼표(`,`)와 따옴표 짝이 하나라도 틀리면 화면이 비어 보입니다. 그럴 땐 방금 수정한 부분의 쉼표·따옴표를 확인하세요.

## 주소별 화면

- `#/` 오늘(가장 최근 날짜)
- `#/day/2026-12-04` 특정 날짜
- `#/concepts` 개념 카드 전체
- `#/archive` 지난 이슈
- `#/bookmarks` 북마크 (브라우저에 저장)

## 저작권 안내

기사 본문 전체는 넣지 말고, 내가 쓴 요약 + 짧은 인용 + 원문 링크만 담아 주세요.
