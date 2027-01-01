// ─────────────────────────────────────────────────────────────
// 화면에 나오는 문구 모음 — 글자를 바꾸고 싶을 때 이 파일만 고치면 됩니다.
//
// · 이름, 날짜, 장소, 계좌처럼 두 사람의 "정보"는 wedding-config.ts 에 있습니다.
//   여기에는 제목, 안내 글, 단추 글자 같은 "문구"만 있습니다.
// · {이름} 처럼 중괄호로 싼 말은 화면에서 실제 값으로 바뀝니다.
//   지우면 그 값이 나오지 않고, 자리를 옮기면 그 자리에 나옵니다.
//   각 문구에서 쓸 수 있는 중괄호 말은 바로 위 설명에 적어 두었습니다.
// · "\n" 은 줄바꿈입니다.
// · 작은따옴표(')를 글자로 쓰려면 문구 전체를 큰따옴표(")로 감쌉니다.
// ─────────────────────────────────────────────────────────────

export const weddingText = {
  // ── 여러 곳에서 함께 쓰는 말 ─────────────────────────────
  common: {
    // 주소에 받는 분 이름이 없을 때 부르는 말. 아래 문구의 {부르는말} 자리에 들어간다
    dear: "소중한 분",
    groom: "신랑",
    bride: "신부",
    father: "아버지",
    mother: "어머니",
    // 설정 파일에서 관계(label)를 비워 두었을 때 쓰는 말
    son: "아들",
    daughter: "딸",
    am: "오전",
    pm: "오후",
  },

  // ── 구역 머리말 ─────────────────────────────────────────
  // label    작은 영문 꼬리표 (1·2안. 5·8안에서는 대문자로 보인다)
  // title    제목
  // lockApp  3안: 알림에 붙는 앱 이름
  // delivery 7안: 구역 이름표
  // episode  6안: 첫 화면 "회차" 줄에 나오는 이름
  sections: {
    invitation: { label: "Invitation", title: "소중한 분들을 초대합니다", lockApp: "메시지", delivery: "보내는 분의 말", episode: "초대의 글" },
    date: { label: "Calendar", title: "예식 일시", lockApp: "캘린더", delivery: "도착 예정일", episode: "예식 일시" },
    venue: { label: "Location", title: "오시는 길", lockApp: "지도", delivery: "배송지", episode: "오시는 길" },
    gallery: { label: "Gallery", title: "우리의 순간", lockApp: "사진", delivery: "상품 사진", episode: "우리의 순간" },
    rsvp: { label: "R.S.V.P.", title: "참석 여부 알려 주기", lockApp: "미리 알림", delivery: "수령 확인", episode: "참석 여부" },
    account: { label: "With Heart", title: "마음 전하실 곳", lockApp: "지갑", delivery: "마음 전하실 곳", episode: "마음 전하실 곳" },
    guestbook: { label: "Guestbook", title: "방명록", lockApp: "메모", delivery: "받으신 분들의 한마디", episode: "방명록" },
  },

  // ── 초대의 글 ───────────────────────────────────────────
  invitation: {
    // "홍길동 · 김영희 의 아들 홍민수"에서 부모님 이름과 관계를 잇는 말. {관계} = 아들·딸
    relation: "의 {관계}",
  },

  // ── 예식 일시 ───────────────────────────────────────────
  date: {
    // 남은 시간 네 칸의 이름
    days: "Days",
    hours: "Hours",
    minutes: "Min",
    seconds: "Sec",
    // {신랑} {신부} = 이름, {하트} = 작은 하트 그림, {남은날} = "12일"처럼 굵은 숫자
    countdown: "{신랑}{하트}{신부}의 결혼식이 {남은날} 남았습니다",
    // {남은날} 안의 단위. {일수} = 남은 날 수
    countdownDays: "{일수}일",
  },

  // ── 오시는 길 ───────────────────────────────────────────
  venue: {
    mapLoading: "지도를 불러오는 중입니다",
    mapFailed: "지도를 불러오지 못했습니다. 아래 지도 앱으로 확인해 주세요.",
    mapUnlock: "지도 움직이기",
    mapLock: "지도 고정하기",
    // 지도 위의 고르는 단추 (네이버·카카오 키가 둘 다 있을 때만 나온다)
    mapSwitch: "지도 종류",
    mapKakao: "카카오",
    mapNaver: "네이버",
    naver: "네이버 지도",
    kakao: "카카오맵",
    google: "구글 지도",
    tmap: "티맵",
    subway: "지하철",
    bus: "버스",
    parking: "주차",
    // 배차 안내 (설정 파일에 groomShuttle·brideShuttle 을 적었을 때만 나온다)
    groomShuttle: "신랑측 배차 안내",
    brideShuttle: "신부측 배차 안내",
    shuttlePlace: "탑승 장소",
    shuttleTime: "출발 시간",
    shuttleGuide: "인솔자",
    shuttleCall: "전화",
  },

  // ── 갤러리 ──────────────────────────────────────────────
  gallery: {
    loading: "사진을 불러오는 중입니다",
    empty: "갤러리 이미지가 없습니다",
    hint: "사진을 누르면 크게 볼 수 있습니다",
    // 1안 필름 갤러리 아래 안내
    stripHint: "옆으로 밀면 필름이 넘어갑니다 · 사진을 누르면 크게 보입니다",
    // 2안: 마지막 사진 뒤 손글씨 쪽지
    doodleNote: "오래오래\n행복할게요!",
  },

  // ── 참석 여부 ───────────────────────────────────────────
  rsvp: {
    lead: "함께해 주실 수 있는지 미리 알려 주시면\n정성껏 준비하는 데 큰 도움이 됩니다.",
    yes: "참석할게요",
    no: "마음만 전할게요",

    // 아래에서 올라오는 참석 창
    sheetTitle: "참석 여부 알려 주기",
    attendLabel: "참석 여부",
    sideLabel: "어느 쪽 손님이신가요",
    groomSide: "신랑 측",
    brideSide: "신부 측",
    nameLabel: "성함",
    namePlaceholder: "성함을 적어 주세요",
    countLabel: "참석 인원",
    countNote: "본인 포함",
    // {인원} = 고른 사람 수
    countValue: "{인원}명",
    mealLabel: "식사",
    mealYes: "식사할게요",
    mealNo: "식사는 안 해요",
    send: "전하기",
    sending: "전하는 중…",
    note: "적어 주신 내용은 예식 준비에만 씁니다.",

    // 보낸 뒤
    doneTitle: "잘 전해졌습니다",
    // {이름} = 손님이 적은 성함
    doneThanks: "{이름} 님, 고맙습니다",
    // {인원} = 고른 사람 수
    doneYes: "{인원}명 참석으로 전해 드렸습니다. 예식장에서 반갑게 뵙겠습니다.",
    doneNo: "마음 전해 주셔서 감사합니다. 불참으로 전해 드렸습니다.",
    close: "닫기",

    // 빠뜨린 칸이 있을 때
    needAttend: "참석 여부를 골라 주세요.",
    needSide: "어느 쪽 손님이신지 골라 주세요.",
    needName: "성함을 적어 주세요.",
    needMeal: "식사 여부를 골라 주세요.",
    failed: "전송하지 못했습니다. 잠시 뒤에 다시 눌러 주세요.",
  },

  // ── 마음 전하실 곳 (계좌) ───────────────────────────────
  account: {
    lead: "참석이 어려우신 분들을 위해\n계좌번호를 기재하였습니다.\n너그러운 마음으로 양해 부탁드립니다.",
    groomTitle: "신랑 측 계좌번호",
    brideTitle: "신부 측 계좌번호",
    copy: "복사",
    copied: "계좌번호가 복사되었습니다",
    copyFailed: "복사하지 못했습니다. 길게 눌러 복사해 주세요",
  },

  // ── 청첩장 공유하기 ─────────────────────────────────────
  share: {
    title: "청첩장 공유하기",
    kakao: "카카오톡으로 공유하기",
    copyLink: "주소 복사",
    share: "공유하기",
    linkCopied: "청첩장 주소가 복사되었습니다",
    linkCopyFailed: "주소를 복사하지 못했습니다",
    // 휴대폰의 공유 창에 함께 실리는 글. {신랑} {신부} = 이름
    shareText: "{신랑} ♥ {신부}의 결혼식에 초대합니다",
    // 카카오톡 말풍선에서 제목 아래에 나오는 글과 단추 글자
    kakaoDescription: "모바일 청첩장에서 확인하세요!",
    kakaoButton: "모바일 청첩장 보기",
    kakaoNotReady: "Kakao SDK가 아직 준비되지 않았습니다.",
  },

  // ── 방명록 ──────────────────────────────────────────────
  guestbook: {
    lead: "두 사람에게 축하의 한마디를 남겨 주세요.",
    hint: "옆으로 넘기면 다른 글도 볼 수 있어요",
    empty: "첫 번째 축하 글의 주인공이 되어 주세요.",
    loading: "글을 불러오는 중입니다…",
    write: "축하 글 남기기",

    // 아래에서 올라오는 글쓰기 창
    sheetTitle: "축하 글 남기기",
    sheetSub: "남긴 글은 청첩장을 보는 모든 분께 보입니다.",
    nameLabel: "이름",
    namePlaceholder: "이름을 적어 주세요",
    messageLabel: "축하 글",
    messagePlaceholder: "축하의 한마디를 적어 주세요",
    send: "남기기",
    sending: "남기는 중…",
    note: "지우고 싶은 글은 신랑·신부에게 알려 주세요.",
    saved: "축하 글이 남겨졌습니다",

    needName: "이름을 적어 주세요.",
    needMessage: "축하 글을 적어 주세요.",
    failed: "글을 남기지 못했습니다. 잠시 뒤에 다시 눌러 주세요.",
  },

  // ── 맨 아래 맺음 ────────────────────────────────────────
  footer: {
    thanks: "Thank you",
    message: "함께해 주시는 모든 분들께\n감사의 마음을 전합니다",
    // {올해} = 지금 연도, {신랑} {신부} = 이름
    copyright: "© {올해} {신랑} · {신부}",
  },

  // ── 배경음악 단추 ───────────────────────────────────────
  music: {
    turnOn: "음악 켜기",
  },

  // ── 1안 필름 첫 화면 ────────────────────────────────────
  film: {
    presents: "The Wedding of",
    starring: "Starring",
    // 위쪽 검은 띠 왼쪽 글. {이름} = 받는 분
    topTo: "To. {이름} 님",
    topDefault: "You're Invited",
    scroll: "Scroll",
    // 시작할 때 잠깐 뜨는 자막. {이름} = 받는 분, {부르는말} = 위 common.dear
    introSmall: "To.",
    introTo: "{이름} 님께",
    introDefault: "{부르는말}께",
    introLine: "두 사람의 첫 장면에 초대합니다",
  },

  // ── 2안 낙서 첫 화면 ────────────────────────────────────
  doodle: {
    headline: "우리 결혼해요!",
    // 말풍선. {이름} = 받는 분(굵게), {부르는말} = 위 common.dear (굵게)
    bubbleTo: "{이름} 님, 와 주실 거죠?",
    bubbleDefault: "{부르는말}, 와 주실 거죠?",
    // 사진 아래 손글씨. 날짜 뒤에 붙는다
    photoCaption: "우리 결혼하는 날",
  },

  // ── 3안 잠금화면 첫 화면 ────────────────────────────────
  lock: {
    now: "지금",
    // 첫 알림. {이름} = 받는 분
    messageTo: "{이름} 님, 저희 결혼합니다.\n소중한 걸음으로 함께해 주세요.",
    messageDefault: "저희 결혼합니다.\n소중한 걸음으로 함께해 주세요.",
    // 둘째 알림 제목. {장소} = 설정 파일의 main.venue
    event: "결혼식 · {장소}",
    // 둘째 알림 오른쪽. {남은날} = 남은 날 수
    dday: "D-{남은날}",
    today: "오늘",
    open: "위로 밀어 초대장 열기",
  },

  // ── 4안 음악 플레이어 ───────────────────────────────────
  player: {
    barLabel: "재생 중인 앨범",
    // 첫 화면의 곡 제목 (아래 작은 재생 띠의 첫 곡 이름이기도 하다)
    title: "우리 결혼합니다",
    // 구역 번호 앞에 붙는 말: "TRACK 02"
    track: "TRACK",
    // 초대의 글이 가사처럼 나오는 구역
    lyricsLabel: "가사",
    lyricsTitle: "초대의 글",
    creditsLabel: "만든 사람들",
  },

  // ── 5안 스토리 ──────────────────────────────────────────
  story: {
    headline: "저희,\n결혼합니다",
    days: "일",
    hours: "시간",
    minutes: "분",
    hint: "화면을 누르면 다음 장으로 넘어갑니다",
    rsvpButton: "참석 여부 알려 주기",
    // 참석 받기를 껐을 때 대신 나오는 단추
    venueButton: "오시는 길 보기",
    prev: "이전",
    next: "다음",
    first: "처음으로",
    linkCopied: "청첩장 주소를 복사했습니다",
    linkCopyFailed: "주소를 복사하지 못했습니다",
  },

  // ── 6안 새 시리즈 ───────────────────────────────────────
  series: {
    tag: "신작 시리즈",
    title: "우리 결혼합니다",
    match: "해피엔딩 100%",
    genre: "로맨스",
    rating: "전체",
    release: "단 하루 공개",
    play: "재생",
    rsvpButton: "참석할게요",
    // 참석 받기를 껐을 때 대신 나오는 단추
    venueButton: "오시는 길",
    // 줄거리. {년} {월} {일} = 예식 날짜
    synopsis: "서로를 바라보며 걸어온 두 사람. {년}년 {월}월 {일}일, 마침내 하나의 길을 걷기로 한다.",
    cast: "출연",
    producers: "제작",
    episodes: "회차",
    // 회차 번호 뒤에 붙는 말: "2화"
    episodeUnit: "화",
  },

  // ── 7안 배송 조회 ───────────────────────────────────────
  delivery: {
    nav: "배송 조회",
    tracking: "운송장",
    // 큰 제목. {강조} 자리에 아래 headlineEm 이 색 글자로 들어간다
    headline: "두 사람의 결혼식이\n{강조}입니다",
    headlineEm: "배송 중",
    // {월} {일} {요일} {시각} = 예식 날짜와 시각
    arrival: "{월}월 {일}일 {요일} {시각} 도착 예정",
    // 위쪽 진행 단계 네 칸
    steps: ["첫 만남", "연애", "프러포즈", "결혼식"],
    // {이름} = 받는 분 (없으면 위 common.dear)
    to: "받는 분 · {이름} 님",
    // {장소} = 예식장 이름
    destination: "도착지 · {장소}",
    historyTitle: "배송 현황",
    // 배송 현황 네 줄 (위에서부터)
    arrivedTitle: "청첩장이 도착했습니다",
    arrivedNote: "결혼식장으로 배송 출발",
    arrivedWhen: "지금",
    proposalTitle: "프러포즈 완료",
    proposalNote: "“네”라는 답을 받았습니다",
    datingTitle: "연애 시작",
    datingNote: "두 사람이 한 팀이 되었습니다",
    firstMetTitle: "첫 만남",
    firstMetNote: "접수 완료",
  },

  // ── 8안 영수증 ──────────────────────────────────────────
  receipt: {
    brand: "WEDDING RECEIPT",
    serial: "No.",
    when: "일시",
    where: "장소",
    to: "받는 분",
    // {이름} = 받는 분 (없으면 위 common.dear)
    toName: "{이름} 님",
    columnItem: "품목",
    columnCount: "수량",
    columnPrice: "금액",
    // 품목 네 줄: 이름 / 수량 / 금액
    firstMet: { name: "첫 만남", count: "1", price: "설렘" },
    // {일수} = 사귄 날부터 예식일까지 센 날 수
    dating: { name: "연애", count: "{일수}일", price: "행복" },
    proposal: { name: "프러포즈", count: "1", price: "감동" },
    wedding: { name: "결혼", count: "1", price: "평생" },
    total: "합계",
    totalValue: "평생",
    payLabel: "결제 수단",
    payValue: "사랑 · 일시불",
    // 맨 아래 바코드 밑 글
    barcodeNote: "교환 · 환불 불가 — 평생 함께합니다",
  },

  // ── 보내기가 막혔거나 실패했을 때 서버가 알려 주는 말 ──────
  server: {
    forbidden: "청첩장 화면에서 다시 시도해 주세요.",
    tooLarge: "보내 주신 내용이 너무 깁니다.",
    tooMany: "잠시 뒤에 다시 시도해 주세요. (짧은 시간에 여러 번 보내셨습니다)",
    rsvpInvalid: "보내 주신 내용을 다시 확인해 주세요.",
    rsvpNotReady: "아직 참석 답을 받을 준비가 되지 않았습니다.",
    rsvpFailed: "전송하지 못했습니다. 잠시 뒤에 다시 시도해 주세요.",
    guestbookInvalid: "이름과 글을 다시 확인해 주세요.",
    guestbookNotReady: "아직 방명록을 쓸 준비가 되지 않았습니다.",
    guestbookLoadFailed: "방명록을 불러오지 못했습니다.",
    guestbookFailed: "글을 남기지 못했습니다. 잠시 뒤에 다시 시도해 주세요.",
  },
};
