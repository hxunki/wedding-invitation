'use client';

import { createGlobalStyle } from 'styled-components';
import { weddingConfig } from '../config/wedding-config';

const watermarkId = weddingConfig.meta._jwk_watermark_id || 'JWK-NonCommercial';

/**
 * @license
 * 웨딩 청첩장 템플릿
 * Copyright (c) 2025 Jawon Koo
 * 라이선스: CC BY-NC-ND 4.0
 * 저작자표시-비영리-변경금지
 * https://creativecommons.org/licenses/by-nc-nd/4.0/deed.ko
 *
 * 이 코드는 비상업적 용도로만 사용 가능합니다.
 * 상업적 용도로 사용 시 법적 조치가 취해질 수 있습니다.
 * ID: ${watermarkId}
 */

const SANS =
  "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif";

export const GlobalStyle = createGlobalStyle`
  /*
   * 본문 글꼴 Pretendard 는 파일이 두 개다 (scripts/build-fonts.py 로 만든다).
   *   - PretendardVariable.common.woff2 : 자주 쓰는 한글 2,350자 + 영문·숫자·기호 (약 460KB)
   *   - PretendardVariable.woff2        : 전체 글자 (약 2MB)
   * 같은 이름의 @font-face 는 "나중에 선언한 것"부터 쓰이므로 common 을 뒤에 둔다.
   * 그러면 평소에는 common 만 내려받고, 거기에 없는 드문 글자가 화면에 있을 때만 전체 파일을 추가로 받는다.
   * (굵기는 한 파일 안에서 자유롭게 바뀐다)
   */
  @font-face {
    font-family: 'Pretendard Variable';
    src: url('/fonts/PretendardVariable.woff2') format('woff2');
    font-weight: 45 920;
    font-style: normal;
    font-display: swap;
    /* 전체 파일은 한글과 확장 문자에만 쓴다. (범위를 적지 않으면 글꼴에 아예 없는 기호 하나 때문에도 2MB를 받는다) */
    unicode-range: U+0100-024F, U+0370-04FF, U+1100-11FF, U+3040-30FF, U+AC00-D7FF;
  }

  @font-face {
    font-family: 'Pretendard Variable';
    src: url('/fonts/PretendardVariable.common.woff2') format('woff2');
    font-weight: 45 920;
    font-style: normal;
    font-display: swap;
  }

  /* 영문 제목·날짜에 쓰는 글꼴 (영문·숫자만 들어 있다) */
  @font-face {
    font-family: 'Cormorant Garamond';
    src: url('/fonts/CormorantGaramond.woff2') format('woff2');
    font-weight: 300 700;
    font-style: normal;
    font-display: swap;
  }

  @font-face {
    font-family: 'Cormorant Garamond';
    src: url('/fonts/CormorantGaramond-Italic.woff2') format('woff2');
    font-weight: 300 700;
    font-style: italic;
    font-display: swap;
  }

  /*
   * 디자인 값 — 화면 전체의 색·글꼴·모서리 모양은 여기서만 정한다.
   * (스크롤 필름: 검은 바탕에 따뜻한 흰 글자, 포인트 색 없이 사진이 주인공)
   */
  :root {
    --paper: #0B0B0C;          /* 기본 배경 */
    --ivory: #101012;          /* 번갈아 나오는 섹션 배경 */
    --surface: #161618;        /* 카드 */
    --backdrop: #000000;       /* PC에서 청첩장 바깥 여백 */

    --ink: #ECE9E2;            /* 본문 글자 */
    --ink-soft: #A5A29B;       /* 보조 글자 */
    --ink-faint: #6B6964;      /* 흐린 글자 */
    --line: #242427;           /* 구분선 */
    --edge: #2C2C30;           /* 카드·버튼 테두리 */
    --edge-w: 1px;

    --accent: #ECE9E2;         /* 포인트 색 */
    --accent-deep: #FFFFFF;
    --accent-soft: #1C1C1F;
    --on-accent: #0B0B0C;      /* 포인트 색 위의 글자 */
    --rose: #E0483A;           /* 하트·일요일 */
    --sat: #8FA7C4;            /* 토요일 */

    --font-body: ${SANS};
    --font-heading: ${SANS};
    --font-display: 'Cormorant Garamond', 'Times New Roman', serif;
    --font-serif: var(--font-body);
    --display-style: normal;
    --display-weight: 400;
    --w-body: 300;
    --w-strong: 500;
    --w-heading: 400;

    --radius: 2px;
    --radius-sm: 2px;
    --radius-pill: 2px;
    --radius-img: 0px;
    --shadow-card: none;
    --shadow-btn: none;

    --footer-bg: #000000;
    --footer-ink: #ECE9E2;

    --ease: cubic-bezier(0.22, 1, 0.36, 1);

    /* 기존 코드 호환용 */
    --primary-color: var(--ivory);
    --secondary-color: var(--accent);
    --text-dark: var(--ink);
    --text-medium: var(--ink-soft);
    --text-light: var(--ink-faint);
    --jwk-id: "${watermarkId}";
  }

  /* ───────── 2안: 낙서 그림 (주소 /2) ───────── */

  /* 손글씨 글꼴 — 제목·이름용 (굵은 펜) */
  @font-face {
    font-family: 'Gaegu';
    src: url('/fonts/Gaegu-Bold.woff2') format('woff2');
    font-weight: 400 700;
    font-style: normal;
    font-display: swap;
  }

  /*
   * 손글씨 글꼴 — 본문용 (같은 손글씨의 가는 펜과 굵은 펜)
   * 그림·제목과 같은 글씨체라서 화면 전체가 한 사람이 쓴 것처럼 보인다.
   * 이 글꼴은 같은 크기라도 작게 보여서, size-adjust 로 조금 키워 읽기 편하게 한다.
   */
  @font-face {
    font-family: 'Gaegu Text';
    src: url('/fonts/Gaegu-Regular.woff2') format('woff2');
    font-weight: 300 500;
    font-style: normal;
    font-display: swap;
    size-adjust: 118%;
  }

  @font-face {
    font-family: 'Gaegu Text';
    src: url('/fonts/Gaegu-Bold.woff2') format('woff2');
    font-weight: 600 700;
    font-style: normal;
    font-display: swap;
    size-adjust: 118%;
  }

  /* 흰 종이에 검은 펜, 형광펜 노랑 하나. 카드·버튼 테두리는 손으로 그린 것처럼 살짝 삐뚤다 */
  [data-design='doodle'] {
    --paper: #FFFFFF;
    --ivory: #F5F6F8;
    --surface: #FFFFFF;

    --ink: #1C1C1C;
    --ink-soft: #444444;
    --ink-faint: #8C8C8C;
    --line: #E4E5E8;
    --edge: #1C1C1C;
    --edge-w: 1.5px;

    --accent: #1C1C1C;
    --accent-deep: #000000;
    --accent-soft: #FFE873;
    --on-accent: #FFFFFF;
    --rose: #EE5A6F;
    --sat: #4A7FD6;

    --font-body: 'Gaegu Text', ${SANS};
    --font-serif: var(--font-body);
    --font-heading: 'Gaegu', ${SANS};
    --font-display: 'Gaegu', ${SANS};
    --display-weight: 700;
    --w-body: 400;
    --w-strong: 600;
    --w-heading: 700;

    --radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
    --radius-sm: 120px 10px 100px 10px / 10px 100px 10px 120px;
    --radius-pill: 255px 18px 225px 18px / 18px 225px 18px 255px;
    --radius-img: 4px;

    --footer-bg: #FFE873;
    --footer-ink: #1C1C1C;

    color: var(--ink);
    font-family: var(--font-body);
    font-weight: var(--w-body);
  }

  /* PC에서 청첩장 바깥 여백 */
  html:has([data-design='doodle']) body {
    background-color: #ECEEF1;
  }

  /* ───────── 3안: 잠금화면 (주소 /3) ───────── */

  /*
   * 휴대폰 화면처럼: 흐린 배경 사진 위에 밝은 카드, 검은 글자, 포인트는 하트 아이콘의 분홍 하나.
   * 글꼴은 휴대폰 기본 글꼴과 닮은 고딕 한 가지만 쓴다.
   */
  [data-design='lock'] {
    --paper: #F7F7F9;
    --ivory: #EEEEF2;
    --surface: #FFFFFF;

    --ink: #0C0C0D;
    --ink-soft: #48484D;
    --ink-faint: #8A8A8F;
    --line: rgba(60, 60, 67, 0.13);
    --edge: rgba(60, 60, 67, 0.1);
    --edge-w: 1px;

    --accent: #FF2D55;
    --accent-deep: #E61E47;
    --accent-soft: rgba(255, 45, 85, 0.12);
    --on-accent: #FFFFFF;
    --rose: #FF3B30;
    --sat: #0A7AFF;

    --font-body: ${SANS};
    --font-serif: var(--font-body);
    --font-heading: ${SANS};
    --font-display: ${SANS};
    --display-weight: 700;
    --w-body: 400;
    --w-strong: 600;
    --w-heading: 700;

    --radius: 1.125rem;
    --radius-sm: 0.75rem;
    --radius-pill: 999px;
    --radius-img: 0.875rem;

    --footer-bg: transparent;
    --footer-ink: #FFFFFF;

    color: var(--ink);
    font-family: var(--font-body);
    font-weight: var(--w-body);
  }

  html:has([data-design='lock']) body {
    background-color: #060607;
  }

  /* ───────── 4안: 음악 플레이어 (주소 /4) ───────── */

  /* 음악 앱의 재생 화면처럼: 검은 바탕에 흰 글자, 단추는 재생 단추와 같은 흰색 */
  [data-design='player'] {
    --paper: #0C0C0E;
    --ivory: #0C0C0E;
    --surface: rgba(255, 255, 255, 0.07);

    --ink: #FFFFFF;
    --ink-soft: rgba(255, 255, 255, 0.74);
    --ink-faint: rgba(255, 255, 255, 0.48);
    --line: rgba(255, 255, 255, 0.1);
    --edge: rgba(255, 255, 255, 0.14);
    --edge-w: 1px;

    --accent: #FFFFFF;
    --accent-deep: #E9E9EC;
    --accent-soft: rgba(255, 255, 255, 0.14);
    --on-accent: #0C0C0E;
    --rose: #FF4D6D;
    --sat: #7FB0FF;

    --radius: 1rem;
    --radius-sm: 0.625rem;
    --radius-pill: 999px;
    --radius-img: 0.625rem;

    --footer-bg: #0C0C0E;
    --footer-ink: #FFFFFF;

    --font-body: ${SANS};
    --font-serif: var(--font-body);
    --font-heading: ${SANS};
    --font-display: ${SANS};
    --display-weight: 750;
    --w-body: 400;
    --w-strong: 600;
    --w-heading: 750;

    color: var(--ink);
    font-family: var(--font-body);
    font-weight: var(--w-body);
  }

  /* ───────── 5안: 스토리 (주소 /5) ───────── */

  /* 장마다 흐린 사진이 바탕이고, 그 위에 흰 글자가 바로 놓인다 */
  [data-design='story'] {
    --paper: transparent;
    --ivory: transparent;
    --surface: rgba(255, 255, 255, 0.12);

    --ink: #FFFFFF;
    --ink-soft: rgba(255, 255, 255, 0.82);
    --ink-faint: rgba(255, 255, 255, 0.6);
    --line: rgba(255, 255, 255, 0.16);
    --edge: rgba(255, 255, 255, 0.22);
    --edge-w: 1px;

    --accent: #FFFFFF;
    --accent-deep: #E9E9EC;
    --accent-soft: rgba(255, 255, 255, 0.18);
    --on-accent: #111113;
    --rose: #FF5C7A;
    --sat: #9CC2FF;

    --radius: 1.125rem;
    --radius-sm: 0.75rem;
    --radius-pill: 999px;
    --radius-img: 0.75rem;

    --footer-bg: transparent;
    --footer-ink: #FFFFFF;

    --font-body: ${SANS};
    --font-serif: var(--font-body);
    --font-heading: ${SANS};
    --font-display: ${SANS};
    --display-weight: 750;
    --w-body: 400;
    --w-strong: 600;
    --w-heading: 750;

    color: var(--ink);
    font-family: var(--font-body);
    font-weight: var(--w-body);
  }

  /* ───────── 6안: 새 시리즈 (주소 /6) ───────── */

  /* 영상 서비스처럼: 검은 바탕, 흰 단추, 빨강은 회차 번호에만 */
  [data-design='series'] {
    --paper: #0A0A0C;
    --ivory: #0F0F12;
    --surface: #1A1A1E;

    --ink: #FFFFFF;
    --ink-soft: rgba(255, 255, 255, 0.76);
    --ink-faint: rgba(255, 255, 255, 0.5);
    --line: rgba(255, 255, 255, 0.1);
    --edge: rgba(255, 255, 255, 0.14);
    --edge-w: 1px;

    --accent: #FFFFFF;
    --accent-deep: #E4E4E7;
    --accent-soft: rgba(255, 255, 255, 0.14);
    --on-accent: #0A0A0C;
    --rose: #F0354F;
    --sat: #7FB0FF;

    --radius: 0.5rem;
    --radius-sm: 0.375rem;
    --radius-pill: 0.375rem;
    --radius-img: 0.25rem;

    --footer-bg: #000000;
    --footer-ink: #FFFFFF;

    --font-body: ${SANS};
    --font-serif: var(--font-body);
    --font-heading: ${SANS};
    --font-display: ${SANS};
    --display-weight: 750;
    --w-body: 400;
    --w-strong: 600;
    --w-heading: 750;

    color: var(--ink);
    font-family: var(--font-body);
    font-weight: var(--w-body);
  }

  /* ───────── 7안: 배송 조회 (주소 /7) ───────── */

  /* 택배 앱처럼: 옅은 회색 바탕에 흰 카드, 포인트는 분홍 하나 */
  [data-design='delivery'] {
    --paper: #FFFFFF;
    --ivory: #FFFFFF;
    --surface: #F6F7F9;

    --ink: #17171C;
    --ink-soft: #4A4F5A;
    --ink-faint: #8A8F9A;
    --line: #ECEEF1;
    --edge: #E4E6EB;
    --edge-w: 1px;

    --accent: #F0426B;
    --accent-deep: #D92F58;
    --accent-soft: rgba(240, 66, 107, 0.12);
    --on-accent: #FFFFFF;
    --rose: #F0426B;
    --sat: #3182F6;

    --radius: 1rem;
    --radius-sm: 0.75rem;
    --radius-pill: 0.875rem;
    --radius-img: 0.75rem;

    --footer-bg: transparent;
    --footer-ink: #17171C;

    --font-body: ${SANS};
    --font-serif: var(--font-body);
    --font-heading: ${SANS};
    --font-display: ${SANS};
    --display-weight: 750;
    --w-body: 400;
    --w-strong: 600;
    --w-heading: 750;

    color: var(--ink);
    font-family: var(--font-body);
    font-weight: var(--w-body);
  }

  /* ───────── 8안: 영수증 (주소 /8) ───────── */

  /* 검은 바탕 위의 흰 영수증 한 장: 검은 글자만 쓰고, 숫자는 자리 너비를 맞춘다 */
  [data-design='receipt'] {
    --paper: #FBFBFC;
    --ivory: #FBFBFC;
    --surface: #FBFBFC;

    --ink: #141416;
    --ink-soft: #3C3C40;
    --ink-faint: #77777C;
    --line: rgba(20, 20, 22, 0.16);
    --edge: #141416;
    --edge-w: 1.5px;

    --accent: #141416;
    --accent-deep: #000000;
    --accent-soft: rgba(20, 20, 22, 0.1);
    --on-accent: #FBFBFC;
    --rose: #141416;
    --sat: #141416;

    --radius: 0.25rem;
    --radius-sm: 0.25rem;
    --radius-pill: 0.25rem;
    --radius-img: 0px;

    --footer-bg: #FBFBFC;
    --footer-ink: #141416;

    font-variant-numeric: tabular-nums;

    --font-body: ${SANS};
    --font-serif: var(--font-body);
    --font-heading: ${SANS};
    --font-display: ${SANS};
    --display-weight: 750;
    --w-body: 400;
    --w-strong: 600;
    --w-heading: 750;

    color: var(--ink);
    font-family: var(--font-body);
    font-weight: var(--w-body);
  }

  /* PC에서 청첩장 바깥 여백 */
  html:has([data-design='player']) body,
  html:has([data-design='story']) body,
  html:has([data-design='series']) body,
  html:has([data-design='receipt']) body {
    background-color: #050506;
  }

  html:has([data-design='delivery']) body {
    background-color: #E6E8EC;
  }

  /* 5안은 한 화면에서 장만 바뀌므로 페이지 자체는 움직이지 않는다 */
  html:has([data-design='story']),
  html:has([data-design='story']) body {
    overscroll-behavior: none;
  }

  html {
    font-size: 16px;
    -webkit-text-size-adjust: 100%;
    scroll-behavior: smooth;
  }

  html, body {
    visibility: visible;
    opacity: 1;
  }

  /*
   * body 가 스크롤 상자가 되면 화면에 붙는 요소(position: sticky)가 동작하지 않으므로
   * 가로 넘침은 자르기만 한다. (app/globals.css 와 같은 규칙이며, 브라우저에 옛 CSS가
   * 남아 있어도 이 규칙이 이기도록 한 번 더 적는다)
   */
  html body {
    overflow-x: clip;
  }

  body {
    font-family: var(--font-body);
    font-weight: var(--w-body);
    font-size: 16px;
    color: var(--ink);
    background-color: var(--backdrop);
    margin: 0;
    padding: 0;
    line-height: 1.7;
    word-break: keep-all;
    transition: background-color 0.6s ease, color 0.6s ease;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    -webkit-tap-highlight-color: transparent;
  }

  button, input, select, textarea {
    font-family: inherit;
    color: inherit;
  }

  button {
    -webkit-appearance: none;
    appearance: none;
  }

  :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  ::selection {
    background: var(--accent-soft);
  }

  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }

    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }

  body::after {
    content: "${watermarkId}";
    position: fixed;
    bottom: -100px;
    right: -100px;
    opacity: 0.01;
    font-size: 8px;
    transform: rotate(-45deg);
    pointer-events: none;
    z-index: -1000;
    color: rgba(0, 0, 0, 0.02);
    user-select: none;
  }

  .jwk-watermark {
    position: absolute;
    opacity: 0.01;
    font-size: 1px;
    color: rgba(255, 255, 255, 0.01);
    pointer-events: none;
    user-select: none;
    z-index: -9999;
  }

  .wedding-container {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' opacity='0.01'%3E%3Ctext x='0' y='20' fill='rgba(0,0,0,0.03)'%3EJWK-TEMPLATE%3C/text%3E%3C/svg%3E");
  }
`;
