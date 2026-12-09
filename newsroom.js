/*
 * 삼성전자 뉴스룸 (news.samsung.com/kr) 최근 소식
 * - 제목·날짜·원문 링크는 뉴스룸 기준, summary 는 직접 쓴 요약입니다 (본문 전재 금지).
 * - pt: SSAFY PT·면접에서 연결할 포인트 한 줄 (선택)
 * - concept: data.js 의 CONCEPTS 이름과 같으면 개념 카드로 연결 (선택)
 * - 새 기사는 items 맨 위에 추가하세요 (최신순).
 */
const NEWSROOM = {
  updated: "2026-12-10",
  range: "2026.11.25 ~ 2026.12.09",
  home: "https://news.samsung.com/kr",
  items: [
    {
      date: "2026-12-09", category: "기술", type: "보도자료",
      title: "삼성전자, AI 네트워크 활용해 피지컬 AI 실증",
      url: "https://news.samsung.com/kr/%ec%82%bc%ec%84%b1%ec%a0%84%ec%9e%90-ai-%eb%84%a4%ed%8a%b8%ec%9b%8c%ed%81%ac-%ed%99%9c%ec%9a%a9%ed%95%b4-%ed%94%bc%ec%a7%80%ec%bb%ac-ai-%ec%8b%a4%ec%a6%9d",
      summary: "SK텔레콤·KT와 함께 산업 현장에 AI를 접목한 5G 단독모드 통신망(AI RAN)을 깔고 로봇 활용을 시험했다. SK인천석유화학에서는 순찰 로봇과 CCTV 영상을 AI가 분석해 화재·작업자 이상을 감지하고, HD현대삼호 조선소에서는 네 발로 걷는 용접 로봇이 좁은 선박 내부를 스스로 이동하며 작업한다. 과기정통부·NIA의 '하이퍼 AI 네트워크 기반 조성' 사업의 일환이다.",
      pt: "위험한 현장을 로봇이 맡으려면 끊김 없는 초저지연 통신이 먼저라는 근거. 산업 안전 문제 → 피지컬 AI + AI 네트워크 해결책으로 연결하기 좋다.",
      concept: "AI-RAN"
    },
    {
      date: "2026-12-09", category: "기업뉴스", type: "보도자료",
      title: "삼성전자, AI데이터센터 냉각 선도기업 미국 모덱서스 인수… AI 시대 미래 신성장 동력 확보",
      url: "https://www.newswire.co.kr/newsRead.php?no=1049051",
      urlNote: "삼성전자 배포 보도자료(뉴스와이어 게재본)",
      summary: "삼성전자가 9일 임시 이사회에서 미국 AI 데이터센터 냉각·공조(HVAC) 기업 모덱서스 솔루션스 지분 100%를 약 145억 달러(약 19조 원)에 인수하기로 승인했다. 2017년 하만 인수를 넘는 역대 최대 M&A로, 유럽 플랙트와 북미 모덱서스를 양축으로 AI 데이터센터 냉각 시장을 공략한다. 주주총회 승인과 각국 기업결합 심사를 거쳐 2027년 3분기 마무리 예정이다.",
      pt: "AI 확산의 병목이 '전력과 냉각'으로 옮겨 가고 있다는 근거. 데이터센터 효율(PUE)·액체 냉각과 묶어 설명하기 좋다.",
      concept: "PUE"
    },
    {
      date: "2026-12-08", category: "모바일", type: "기획기사",
      title: "게임 밖에서도 이어지는 즐거움! 갤럭시 신규 게임 서비스 '플레이커넥트' 미리보기",
      url: "https://news.samsung.com/kr/%ea%b2%8c%ec%9e%84-%eb%b0%96%ec%97%90%ec%84%9c%eb%8f%84-%ec%9d%b4%ec%96%b4%ec%a7%80%eb%8a%94-%ec%a6%90%ea%b1%b0%ec%9b%80-%ea%b0%a4%eb%9f%ad%ec%8b%9c-%ec%8b%a0%ea%b7%9c-%ea%b2%8c%ec%9e%84-%ec%84%9c",
      summary: "앱을 따로 설치하지 않고 메시지·연락처·캘린더·나우 브리프·게이밍 허브 등 갤럭시 기본 앱에서 게임 친구와 대화하고 일정·미션을 확인하는 '플레이커넥트'를 미리 소개했다. 갤럭시 S26 시리즈 사용자 대상 비공개 베타 참가자를 12월 17일까지 모집한다.",
      pt: "서비스 간 계정 연동(API)으로 앱 경계를 허무는 '플랫폼 연결' 사례.",
      concept: "API"
    },
    {
      date: "2026-12-08", category: "모바일", type: "보도자료",
      title: "'삼성 월렛' 연간 결제 금액 100조 원 돌파",
      url: "https://news.samsung.com/kr/%ec%82%bc%ec%84%b1-%ec%9b%94%eb%a0%9b-%ec%97%b0%ea%b0%84-%ea%b2%b0%ec%a0%9c-%ea%b8%88%ec%95%a1-100%ec%a1%b0-%ec%9b%90-%eb%8f%8c%ed%8c%8c",
      summary: "삼성 월렛의 연간 결제액이 국내 간편결제 서비스 최초로 100조 원을 넘었다. 2015년 출시 후 교통카드·멤버십·모바일 신분증까지 담는 생활 플랫폼으로 커졌고, 가입자는 2천만 명을 넘었다. 기존 단말기를 바꾸지 않아도 되는 MST와 비접촉 NFC를 함께 지원한 것이 확산 요인으로 꼽힌다.",
      pt: "기존 인프라를 그대로 쓰게 한 기술 선택(MST)이 보급을 이끈 사례. 핀테크 장점·보안 리스크와 연결.",
      concept: "핀테크"
    },
    {
      date: "2026-12-03", category: "모바일", type: "보도자료",
      title: "삼성전자, 넥슨과 신규 게임 서비스 '플레이커넥트' 한국에서 최초 공개",
      url: "https://news.samsung.com/kr/%ec%82%bc%ec%84%b1%ec%a0%84%ec%9e%90-%eb%84%a5%ec%8a%a8%ea%b3%bc-%ec%8b%a0%ea%b7%9c-%ea%b2%8c%ec%9e%84-%ec%84%9c%eb%b9%84%ec%8a%a4-%ed%94%8c%eb%a0%88%ec%9d%b4%ec%bb%a4%eb%84%a5%ed%8a%b8-%ed%95%9c",
      summary: "넥슨 게임 계정을 갤럭시 기본 앱 5개와 연동해, 게임에 접속하지 않아도 친구·길드원과 대화하고 일정·소식을 확인하는 서비스를 공개했다. 메이플스토리·마비노기 등 넥슨 게임 6종을 지원하며 2027년 1분기 일부 모델에서 국내 서비스를 시작할 예정이다.",
      concept: "API"
    },
    {
      date: "2026-12-03", category: "기술", type: "보도자료",
      title: "삼성전자, 'The First Look 2027' 개최",
      url: "https://news.samsung.com/kr/%ec%82%bc%ec%84%b1%ec%a0%84%ec%9e%90-%eb%8d%94-%ed%8d%bc%ec%8a%a4%ed%8a%b8-%eb%a3%a9-2027-%ea%b0%9c%ec%b5%9c",
      summary: "CES 2027 개막 이틀 전인 2027년 1월 4일(현지시간) 라스베이거스 윈 호텔에서 신년 행사 '더 퍼스트 룩 2027'을 연다. TV·가전·모바일을 잇는 맞춤형 라이프스타일과 새 DX 비전, AI 기반 TV 신제품을 먼저 공개하며, 한국시간 1월 5일 낮 12시에 뉴스룸·유튜브·삼성 TV 플러스로 중계한다.",
      pt: "'AI 일상의 동반자'라는 삼성 DX 비전 — 기기 간 연결(IoT)과 AI 개인화를 묶어 말할 수 있다."
    },
    {
      date: "2026-12-03", category: "TV/디스플레이", type: "인포그래픽",
      title: "[인포그래픽] TV 화면으로 들어온 왕실의 미학, 삼성 아트 스토어에서 만나는 빈 미술사 박물관 컬렉션",
      url: "https://news.samsung.com/kr/%ec%9d%b8%ed%8f%ac%ea%b7%b8%eb%9e%98%ed%94%bd-tv-%ed%99%94%eb%a9%b4%ec%9c%bc%eb%a1%9c-%eb%93%a4%ec%96%b4%ec%98%a8-%ec%99%95%ec%8b%a4%ec%9d%98-%eb%af%b8%ed%95%99-%ec%82%bc%ec%84%b1-%ec%95%84",
      summary: "빈 미술사 박물관 대표 소장품 43점(브뤼헐·베르메르 등)이 삼성 아트 스토어에 추가됐다. 무반사 화면과 주변 조도에 맞추는 아트 모드로 원작의 색감과 질감을 살린다고 소개했다."
    },
    {
      date: "2026-12-02", category: "TV/디스플레이", type: "보도자료",
      title: "삼성 TV 플러스, 고객 맞춤형 콘텐츠 라인업 강화",
      url: "https://news.samsung.com/kr/%ec%82%bc%ec%84%b1-tv-%ed%94%8c%eb%9f%ac%ec%8a%a4-%ea%b3%a0%ea%b0%9d-%eb%a7%9e%ec%b6%a4%ed%98%95-%ec%bd%98%ed%85%90%ec%b8%a0-%eb%9d%bc%ec%9d%b8%ec%97%85-%ea%b0%95%ed%99%94",
      summary: "광고 기반 무료 스트리밍(FAST) 서비스 삼성 TV 플러스가 세로형 숏폼 드라마 채널과 핑크퐁·애니메이션 무료 VOD를 추가했다. 가입이나 셋톱박스 없이 볼 수 있으며, 30개국에서 월간 사용자 1억 명을 넘었다.",
      pt: "하드웨어 판매 이후의 '서비스 수익화(광고 기반)' 사례."
    },
    {
      date: "2026-12-02", category: "기업문화", type: "기획기사",
      title: "사보 속 상상이 일상으로…삼성이노베이션뮤지엄에서 만나는 혁신의 여정",
      url: "https://news.samsung.com/kr/%ec%82%ac%eb%b3%b4-%ec%86%8d-%ec%83%81%ec%83%81%ec%9d%b4-%ec%9d%bc%ec%83%81%ec%9c%bc%eb%a1%9c%ec%82%bc%ec%84%b1%ec%9d%b4%eb%85%b8%eb%b2%a0%ec%9d%b4%ec%85%98%eb%ae%a4%ec%a7%80%ec%97%84",
      summary: "삼성이노베이션뮤지엄이 2027년 2월 28일까지 기획전을 열어, 1980~90년대 사보에 그린 미래 생활상과 이를 실현한 패밀리허브·카폰·TV폰·갤럭시 등을 함께 보여 준다."
    },
    {
      date: "2026-12-01", category: "CSR", type: "보도자료",
      title: "삼성, 임직원과 함께 연말 이웃사랑 나눔 실천",
      url: "https://news.samsung.com/kr/%ec%82%bc%ec%84%b1-%ec%9e%84%ec%a7%81%ec%9b%90%ea%b3%bc-%ed%95%a8%ea%bb%98-%ec%97%b0%eb%a7%90-%ec%9d%b4%ec%9b%83%ec%82%ac%eb%9e%91-%eb%82%98%eb%88%94-%ec%8b%a4%ec%b2%9c",
      summary: "삼성이 사회복지공동모금회에서 연말 이웃사랑성금 전달식을 열었다. 1999년부터 28년째 이어 온 연말 나눔으로, 23개 관계사와 임직원 모금이 더해졌고 청소년 교육과 사회적 약자 지원에 쓰인다. 기사에는 SSAFY 등 상생협력 프로그램도 함께 소개됐다.",
      pt: "면접 대비: SSAFY가 삼성의 청년 교육·CSR 맥락에 있다는 점을 짚을 수 있다."
    },
    {
      date: "2026-11-30", category: "경영일반", type: "보도자료",
      title: "삼성전자서비스, '현금 없는 서비스센터' 확대",
      url: "https://news.samsung.com/kr/%ec%82%bc%ec%84%b1%ec%a0%84%ec%9e%90%ec%84%9c%eb%b9%84%ec%8a%a4-%ed%98%84%ea%b8%88-%ec%97%86%eb%8a%94-%ec%84%9c%eb%b9%84%ec%8a%a4%ec%84%bc%ed%84%b0-%ed%99%95%eb%8c%80",
      summary: "삼성전자서비스가 12월 1일부터 전국 모든 서비스센터를 '현금 없는 센터'로 운영한다. 삼성페이·카드·계좌이체를 권장하되 디지털 결제가 어려운 고객은 현금도 받는다. 고객 현금 사용 비중은 2022년보다 45% 이상 줄었다.",
      pt: "디지털 전환과 '디지털 취약계층 배려'를 함께 설계한 사례.",
      concept: "디지털 전환"
    },
    {
      date: "2026-11-30", category: "CSR", type: "보도자료",
      title: "삼성라이온즈, 우승의 기쁨을 사회와 나눈다",
      url: "https://news.samsung.com/kr/%ec%82%bc%ec%84%b1%eb%9d%bc%ec%9d%b4%ec%98%a8%ec%a6%88-%ec%9a%b0%ec%8a%b9%ec%9d%98-%ea%b8%b0%ec%81%a8%ec%9d%84-%ec%82%ac%ed%9a%8c%ec%99%80-%eb%82%98%eb%88%84%eb%8b%a4",
      summary: "삼성라이온즈가 우승을 기념해 사회공헌 활동에 나선다는 소식이다. 원문을 열지 못해 세부 내용은 원문에서 확인하세요."
    },
    {
      date: "2026-11-27", category: "모바일", type: "기획기사",
      title: "\"세상을 변화시키는 따뜻한 터치\"… 갤럭시로 실천하는 세상에서 가장 쉬운 기부",
      url: "https://news.samsung.com/kr/%ec%84%b8%ec%83%81%ec%9d%84-%eb%b3%80%ed%99%94%ec%8b%9c%ed%82%a4%eb%8a%94-%eb%94%b0%eb%9c%bb%ed%95%9c-%ed%84%b0%ec%b9%98-%ea%b0%a4%eb%9f%ad%ec%8b%9c%eb%a1%9c-%ec%8b%a4%ec%b2%9c%ed%95%98",
      summary: "삼성전자가 2019년부터 유엔개발계획(UNDP)과 운영하는 '삼성 글로벌 골즈' 앱을 소개했다. 광고 시청이나 기부로 17개 지속가능발전목표 중 하나를 골라 후원할 수 있고, 누적 기부금은 2,400만 달러를 넘었다."
    },
    {
      date: "2026-11-26", category: "모바일", type: "영상",
      title: "[영상] 지운 흔적 없이 자연스럽게! 갤럭시 AI 지우개의 비밀 [∀I하인드 EP.1]",
      url: "https://news.samsung.com/kr/%ec%98%81%ec%83%81-%ec%a7%80%ec%9a%b4-%ed%9d%94%ec%a0%81-%ec%97%86%ec%9d%b4-%ec%9e%90%ec%97%b0%ec%8a%a4%eb%9f%bd%ea%b2%8c-%ea%b0%a4%eb%9f%ad%ec%8b%9c-ai-%ec%a7%80%ec%9a%b0%ea%b0%9c%ec%9d%98",
      summary: "사진 속 대상을 지우고 빈자리를 자연스럽게 채우는 갤럭시 AI 지우개의 원리를 영상으로 풀었다. 지울 대상을 구분하고, 사진 맥락을 파악해 배경을 새로 만든 뒤, 그림자·색감을 보정하는 세 단계다.",
      pt: "생성형 AI의 생활 속 활용 예. 편집 사진의 진위 문제(딥페이크·워터마크)까지 이어 말할 수 있다.",
      concept: "생성형 AI"
    },
    {
      date: "2026-11-26", category: "모바일", type: "영상",
      title: "[영상] [Voices of Galaxy] 갤럭시 워치로 가족의 건강을 지킨 '호세 엘리아스 오르테가'의 이야기",
      url: "https://news.samsung.com/kr/%ec%98%81%ec%83%81-voices-of-galaxy-%ea%b0%a4%eb%9f%ad%ec%8b%9c-%ec%9b%8c%ec%b9%98%eb%a1%9c-%ea%b0%80%ec%a1%b1%ec%9d%98-%ea%b1%b4%ea%b0%95%ec%9d%84-%ec%a7%80%ed%82%a8-%ed%98%b8%ec%84%b8",
      summary: "응급의학과 의사가 갤럭시 워치로 어머니의 낮은 산소포화도를 확인해 빨리 병원에 간 사례를 소개했다. 웨어러블 데이터가 치료를 대신하지는 않지만 필요한 치료를 앞당기는 데 도움이 된다고 전한다.",
      pt: "헬스케어 웨어러블: 데이터 활용 효과와 민감정보 보호를 함께 다룰 수 있는 주제."
    },
    {
      date: "2026-11-25", category: "모바일", type: "체험기",
      title: "[체험기] 갤럭시 스마트태그3와 스마트싱스로 기록한 반려견의 하루",
      url: "https://news.samsung.com/kr/%ec%b2%b4%ed%97%98%ea%b8%b0-%ea%b0%a4%eb%9f%ad%ec%8b%9c-%ec%8a%a4%eb%a7%88%ed%8a%b8%ed%83%9c%ea%b7%b83%ec%99%80-%ec%8a%a4%eb%a7%88%ed%8a%b8%ec%8b%b1%ec%8a%a4%eb%a1%9c-%ea%b8%b0%eb%a1%9d%ed%95%9c",
      summary: "스마트태그3를 반려견 목줄에 달아 스마트싱스 펫 케어로 활동량·수면·산책 경로를 기록하고, 조명·가전 자동화와 홈캠으로 집을 비운 동안에도 반려견을 살피는 방법을 소개했다.",
      concept: "IoT"
    }
  ]
};
