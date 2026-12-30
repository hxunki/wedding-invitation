'use client';

import React, { useRef } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { useInView } from 'framer-motion';

/*
 * 2안(낙서 그림)에 쓰는 그림들. 모두 직접 그린 SVG 다.
 *   - 선은 굵은 펜 느낌 (끝이 둥근 검은 선)
 *   - 색은 선에서 살짝 어긋나게 칠한다 (판화·색연필 느낌)
 *   - 선이 손으로 그린 만화처럼 가늘게 떨린다 (DoodleDefs 의 필터 3개를 번갈아 씌움)
 */

const TINT = {
  pink: '#FFB7C5',
  yellow: '#FFE066',
  sky: '#BFE0FF',
  blush: '#FFDDE4',
};

/** 선을 떨리게 만드는 필터. 화면에 한 번만 넣으면 된다 */
export const DoodleDefs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
    <defs>
      {[3, 11, 23].map((seed, index) => (
        <filter key={seed} id={`doodle-wobble-${index}`} x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed={seed} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      ))}
    </defs>
  </svg>
);

const boil = keyframes`
  0%, 100% { filter: url(#doodle-wobble-0); }
  33% { filter: url(#doodle-wobble-1); }
  66% { filter: url(#doodle-wobble-2); }
`;

const draw = keyframes`
  to { stroke-dashoffset: 0; }
`;

const appear = keyframes`
  from { opacity: 0; transform: scale(0.6); }
  to { opacity: 1; transform: scale(1); }
`;

/** 그림 공통 모양: 선·칠·색 */
const inkStyles = css`
  overflow: visible;

  .boil {
    filter: url(#doodle-wobble-0);
    animation: ${boil} 0.75s step-end infinite;
  }

  /* 선: 그려지는 것처럼 나타난다 (--d 는 시작 시각) */
  .line {
    fill: none;
    stroke: var(--ink);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
  }

  /* 뒤의 선을 가리는 흰 몸통 */
  .solid {
    fill: var(--paper);
  }

  /* 검게 칠한 부분(머리카락, 눈) 과 색칠 */
  .ink,
  .tint {
    opacity: 0;
    transform-box: fill-box;
    transform-origin: center;
  }

  .ink {
    fill: var(--ink);
  }

  /* 화면에 들어왔을 때(.go) 그리기 시작한다 */
  &.go .line {
    animation: ${draw} var(--draw, 0.7s) ease forwards;
    animation-delay: var(--d, 0s);
  }

  &.go .ink,
  &.go .tint {
    animation: ${appear} 0.4s var(--ease) forwards;
    animation-delay: var(--d, 0s);
  }
`;

/** 화면에 들어오면 그리기 시작하도록 svg 에 붙이는 값 */
const useDrawOnView = () => {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  return { ref, className: inView ? 'go' : undefined };
};

/* 시작 시각을 주는 짧은 표기 */
const at = (seconds: number) => ({ '--d': `${seconds}s` }) as React.CSSProperties;

/* ------------------------------------------------------------------ */
/* 첫 화면 그림: 손을 잡은 신랑·신부                                    */
/* ------------------------------------------------------------------ */

const FLAGS = [
  { x: 46, y: 13.2, color: TINT.yellow },
  { x: 91, y: 19.4, color: TINT.pink },
  { x: 136, y: 22.6, color: TINT.sky },
  { x: 184, y: 22.6, color: TINT.yellow },
  { x: 229, y: 19.4, color: TINT.pink },
  { x: 274, y: 13.2, color: TINT.sky },
];

const CoupleSvg = styled.svg`
  ${inkStyles}
  display: block;
  width: 100%;
  height: auto;
`;

export const CoupleDoodle = ({ className }: { className?: string }) => (
  <CoupleSvg className={`go ${className ?? ''}`} viewBox="0 0 320 262" role="img" aria-label="손을 잡은 신랑과 신부 그림">
    <g className="boil">
      {/* 가랜드 */}
      <path className="line" pathLength={1} style={at(0.1)} d="M10 6 Q160 40 310 6" />
      {FLAGS.map((flag, index) => (
        <g key={flag.x}>
          <path
            className="tint"
            style={at(0.75 + index * 0.06)}
            fill={flag.color}
            d={`M${flag.x - 6} ${flag.y + 3} L${flag.x + 12} ${flag.y + 4} L${flag.x + 3} ${flag.y + 21} Z`}
          />
          <path
            className="line"
            pathLength={1}
            style={at(0.45 + index * 0.06)}
            d={`M${flag.x - 9} ${flag.y - 1} L${flag.x} ${flag.y + 17} L${flag.x + 9} ${flag.y + 1}`}
          />
        </g>
      ))}

      {/* 땅과 풀꽃 */}
      <path className="line" pathLength={1} style={at(0.5)} d="M26 252 C80 247 130 255 180 250 C225 246 262 253 296 250" />
      <path className="line" pathLength={1} style={at(2.5)} d="M48 250 L48 236 M70 251 L67 243 M73 251 L76 243" />
      <circle className="tint" style={at(2.75)} fill={TINT.yellow} cx="50" cy="232" r="6" />
      <circle className="line" pathLength={1} style={at(2.6)} cx="48" cy="230" r="5.5" />
      <path className="line" pathLength={1} style={at(2.55)} d="M290 249 L290 235 M270 251 L268 244 M273 251 L276 244" />
      <circle className="tint" style={at(2.8)} fill={TINT.pink} cx="292" cy="231" r="6" />
      <circle className="line" pathLength={1} style={at(2.65)} cx="290" cy="229" r="5.5" />

      {/* ───── 신랑 ───── */}
      <path className="tint" style={at(1.6)} fill={TINT.sky} d="M99 154 C91 172 88 200 90 230 L146 230 C148 200 145 172 137 154 Z" />
      <path className="line" pathLength={1} style={at(1.0)} d="M100 226 L100 250 L91 250 M126 226 L126 250 L135 250" />
      <path className="line solid" pathLength={1} style={at(0.9)} d="M94 150 C86 168 83 196 85 226 L141 226 C143 196 140 168 132 150 Z" />
      <path className="ink" style={at(1.5)} d="M113 157 L103 150 L103 164 Z M113 157 L123 150 L123 164 Z" />
      <circle className="ink" style={at(1.55)} cx="113" cy="182" r="2" />
      <circle className="ink" style={at(1.6)} cx="113" cy="198" r="2" />
      {/* 흔드는 팔 */}
      <path className="line" pathLength={1} style={at(1.9)} d="M90 166 C74 160 64 148 60 134" />
      <circle className="line solid" pathLength={1} style={at(2.0)} cx="59" cy="129" r="5.5" />
      <path className="line" pathLength={1} style={at(2.3)} d="M47 121 L42 115 M52 113 L50 105" />
      {/* 얼굴 */}
      <path
        className="line solid"
        pathLength={1}
        style={at(0.6)}
        d="M112 80 C133 79 148 95 147 114 C146 134 131 149 112 148 C93 147 78 133 79 113 C80 94 93 81 112 80 Z"
      />
      <path
        className="ink"
        style={at(1.15)}
        d="M79 110 C78 89 95 75 114 76 C133 77 148 90 147 109 C141 101 133 97 125 99 C119 93 106 93 98 99 C92 101 85 104 79 110 Z"
      />
      <ellipse className="tint" style={at(1.5)} fill={TINT.pink} cx="96" cy="129" rx="6.5" ry="4.5" />
      <ellipse className="tint" style={at(1.5)} fill={TINT.pink} cx="132" cy="129" rx="6.5" ry="4.5" />
      <circle className="ink" style={at(1.3)} cx="103" cy="118" r="2.7" />
      <circle className="ink" style={at(1.3)} cx="123" cy="118" r="2.7" />
      <path className="line" pathLength={1} style={at(1.4)} d="M106 128 Q113 135 120 128" />

      {/* ───── 신부 ───── */}
      <path className="line" pathLength={1} style={at(1.7)} d="M238 98 C258 126 268 182 276 238 C262 232 251 236 242 232" />
      <path className="tint" style={at(1.9)} fill={TINT.blush} d="M197 154 C187 180 175 212 169 244 C197 254 231 254 259 244 C253 212 241 180 229 154 Z" />
      <path
        className="line solid"
        pathLength={1}
        style={at(1.2)}
        d="M192 150 C182 176 170 208 164 240 C192 250 226 250 254 240 C248 208 236 176 224 150 Z"
      />
      <path className="line" pathLength={1} style={at(1.9)} d="M188 176 Q208 183 228 176" />
      {/* 부케를 든 팔 */}
      <path className="line" pathLength={1} style={at(2.0)} d="M226 168 C236 172 242 178 244 186" />
      <path className="line" pathLength={1} style={at(2.2)} d="M245 192 L239 208 M250 194 L249 210 M255 192 L258 207" />
      <circle className="tint" style={at(2.5)} fill={TINT.yellow} cx="244" cy="183" r="6.5" />
      <circle className="tint" style={at(2.55)} fill={TINT.pink} cx="258" cy="182" r="6.5" />
      <circle className="line" pathLength={1} style={at(2.3)} cx="242" cy="181" r="6" />
      <circle className="line" pathLength={1} style={at(2.35)} cx="256" cy="180" r="6" />
      <circle className="line solid" pathLength={1} style={at(2.4)} cx="249" cy="190" r="5.5" />
      {/* 얼굴 */}
      <path
        className="line solid"
        pathLength={1}
        style={at(0.8)}
        d="M208 82 C229 81 244 97 243 116 C242 136 227 151 208 150 C189 149 174 135 175 115 C176 96 189 83 208 82 Z"
      />
      <circle className="ink" style={at(1.3)} cx="208" cy="69" r="12" />
      <path
        className="ink"
        style={at(1.35)}
        d="M174 116 C172 93 190 78 209 79 C228 80 246 95 244 118 C237 105 227 99 216 98 C203 97 185 101 174 116 Z"
      />
      <circle className="tint" style={at(2.6)} fill={TINT.yellow} cx="197" cy="86" r="4.5" />
      <circle className="tint" style={at(2.65)} fill="#FFFFFF" cx="208" cy="82" r="4.5" />
      <circle className="tint" style={at(2.7)} fill={TINT.pink} cx="219" cy="86" r="4.5" />
      <ellipse className="tint" style={at(1.7)} fill={TINT.pink} cx="191" cy="130" rx="6.5" ry="4.5" />
      <ellipse className="tint" style={at(1.7)} fill={TINT.pink} cx="227" cy="130" rx="6.5" ry="4.5" />
      <path className="line" pathLength={1} style={at(1.5)} d="M193 120 Q198 114 203 120 M214 120 Q219 114 224 120" />
      <path className="line" pathLength={1} style={at(1.6)} d="M202 130 Q209 137 216 130" />

      {/* 맞잡은 손 */}
      <path className="line" pathLength={1} style={at(2.1)} d="M137 168 C146 176 152 182 158 186 M190 168 C180 176 170 182 162 186" />
      <circle className="line solid" pathLength={1} style={at(2.3)} cx="160" cy="187" r="5.5" />

      {/* 하트와 반짝이 */}
      <path
        className="tint"
        style={at(2.9)}
        fill={TINT.pink}
        d="M163 72 C153 64 149 56 155 51 C159 48 163 51 163 55 C163 51 167 48 171 51 C177 56 173 64 163 72 Z"
      />
      <path
        className="line"
        pathLength={1}
        style={at(2.7)}
        d="M160 69 C150 61 146 53 152 48 C156 45 160 48 160 52 C160 48 164 45 168 48 C174 53 170 61 160 69 Z"
      />
      <path className="line" pathLength={1} style={at(3.0)} d="M30 78 L30 94 M22 86 L38 86" />
      <path className="line" pathLength={1} style={at(3.1)} d="M294 62 L294 76 M287 69 L301 69" />
      <circle className="ink" style={at(3.15)} cx="44" cy="62" r="2.2" />
      <circle className="ink" style={at(3.2)} cx="280" cy="100" r="2.2" />
    </g>
  </CoupleSvg>
);

/* ------------------------------------------------------------------ */
/* 구역 머리말 위에 놓는 작은 그림                                      */
/* ------------------------------------------------------------------ */

export type DoodleIconName = 'letter' | 'calendar' | 'pin' | 'camera' | 'check' | 'gift' | 'note';

const ICONS: Record<DoodleIconName, { tint: React.ReactNode; lines: string }> = {
  letter: {
    tint: <path fill={TINT.pink} d="M27 31 C21 26 19 22 22 19 C24 17 27 19 27 21 C27 19 30 17 32 19 C35 22 33 26 27 31 Z" />,
    lines: 'M7 14 L41 14 L41 37 L7 37 Z M7 14 L24 28 L41 14',
  },
  calendar: {
    tint: <rect fill={TINT.yellow} x="13" y="25" width="26" height="16" />,
    lines: 'M9 13 L39 13 L39 39 L9 39 Z M9 21 L39 21 M17 8 L17 16 M31 8 L31 16 M17 30 L21 34 L31 26',
  },
  pin: {
    tint: <circle fill={TINT.pink} cx="26" cy="21" r="6.5" />,
    lines:
      'M24 42 C14 30 11 24 11 19 C11 12 17 6 24 6 C31 6 37 12 37 19 C37 24 34 30 24 42 Z M24 14 C27 14 29 16 29 19 C29 22 27 24 24 24 C21 24 19 22 19 19 C19 16 21 14 24 14 Z',
  },
  camera: {
    tint: <circle fill={TINT.sky} cx="26" cy="28" r="8.5" />,
    lines:
      'M7 16 L15 16 L18 10 L30 10 L33 16 L41 16 L41 38 L7 38 Z M24 19 C28 19 31 22 31 26 C31 30 28 33 24 33 C20 33 17 30 17 26 C17 22 20 19 24 19 Z',
  },
  check: {
    tint: <rect fill={TINT.yellow} x="15" y="11" width="24" height="32" />,
    lines: 'M11 7 L35 7 L35 39 L11 39 Z M16 23 L21 29 L30 16',
  },
  gift: {
    tint: <rect fill={TINT.pink} x="12" y="24" width="30" height="19" />,
    lines: 'M8 20 L40 20 L40 40 L8 40 Z M24 20 L24 40 M24 20 C17 9 8 14 24 20 C40 14 31 9 24 20',
  },
  // 말풍선 (방명록)
  note: {
    tint: <rect fill={TINT.yellow} x="13" y="14" width="30" height="20" />,
    lines: 'M8 9 L40 9 L40 31 L23 31 L14 40 L15 31 L8 31 Z M15 17 L33 17 M15 23 L27 23',
  },
};

const IconSvg = styled.svg`
  ${inkStyles}
  display: block;
  width: 3rem;
  height: 3rem;

  --draw: 1s;

  .line {
    stroke-width: 2.6;
  }
`;

export const DoodleIcon = ({ name }: { name: DoodleIconName }) => {
  const drawOnView = useDrawOnView();

  return (
    <IconSvg {...drawOnView} viewBox="0 0 48 48" aria-hidden="true">
      <g className="boil">
        <g className="tint" style={at(0.7)}>
          {ICONS[name].tint}
        </g>
        <path className="line" pathLength={1} style={at(0.15)} d={ICONS[name].lines} />
      </g>
    </IconSvg>
  );
};

/* ------------------------------------------------------------------ */
/* 작은 조각들                                                         */
/* ------------------------------------------------------------------ */

const PieceSvg = styled.svg`
  ${inkStyles}
  display: block;
`;

/** 손으로 그은 물결 밑줄 */
export const Squiggle = ({ className, delay = 0 }: { className?: string; delay?: number }) => {
  const drawOnView = useDrawOnView();

  return (
    <PieceSvg
      ref={drawOnView.ref}
      className={`${drawOnView.className ?? ''} ${className ?? ''}`}
      viewBox="0 0 120 12"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        className="line boil"
        pathLength={1}
        style={at(delay)}
        d="M3 7 C13 1 19 11 29 6 C39 1 45 11 55 6 C65 1 71 11 81 6 C91 1 97 11 117 5"
      />
    </PieceSvg>
  );
};

/** 아래를 가리키는 화살표 */
export const ArrowDown = ({ className, delay = 0 }: { className?: string; delay?: number }) => (
  <PieceSvg className={`go ${className ?? ''}`} viewBox="0 0 28 44" aria-hidden="true">
    <path className="line boil" pathLength={1} style={at(delay)} d="M15 3 C11 14 17 22 13 38 M4 28 L13 39 L23 29" />
  </PieceSvg>
);

/** 속을 칠한 하트 (글자 사이에 넣는다) */
export const DoodleHeart = ({ className }: { className?: string }) => (
  <PieceSvg className={className} viewBox="0 0 30 28" aria-hidden="true">
    <path fill={TINT.pink} d="M17 26 C7 18 3 10 9 5 C13 2 17 5 17 9 C17 5 21 2 25 5 C31 10 27 18 17 26 Z" />
    <path
      fill="none"
      stroke="var(--ink)"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M14 23 C4 15 0 7 6 2 C10 -1 14 2 14 6 C14 2 18 -1 22 2 C28 7 24 15 14 23 Z"
      transform="translate(1 2)"
    />
  </PieceSvg>
);
