'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import styled, { css } from 'styled-components';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useDesign } from './design';
import { DoodleIcon, DoodleIconName, Squiggle } from './doodle/art';
import { AppIcon, AppIconName } from './lock/art';
import { weddingText as TEXT } from '../config/wedding-text';

/* ------------------------------------------------------------------ */
/* 섹션 레이아웃                                                        */
/* ------------------------------------------------------------------ */

export type SectionTone = 'white' | 'beige';

export const Section = styled.section<{ $bgColor?: SectionTone }>`
  position: relative;
  padding: 5.25rem 1.75rem;
  text-align: center;
  background-color: ${(props) => (props.$bgColor === 'beige' ? 'var(--ivory)' : 'var(--paper)')};
  transition: background-color 0.6s ease;
  /* 구역 번호 ("Scene 01" 에 쓴다) */
  counter-increment: scene;

  @media (max-width: 360px) {
    padding: 4.5rem 1.25rem;
  }

  /* 3안: 구역 하나가 흐린 배경 위에 뜬 카드 한 장이다 */
  [data-design='lock'] & {
    margin: 0 0.75rem 0.75rem;
    padding: 1.25rem 1.125rem 1.75rem;
    border-radius: 1.75rem;
    background-color: rgba(247, 247, 249, 0.94);
    box-shadow: 0 1.5rem 2.5rem -1.75rem rgba(0, 0, 0, 0.5);
  }

  /* 4안: 수록곡 한 곡이 한 구역 */
  [data-design='player'] & {
    padding: 3rem 1.5rem;
  }

  /* 5안: 한 장에 구역 하나. 바탕은 장이 맡는다 */
  [data-design='story'] & {
    padding: 0.75rem 1.5rem 2rem;
    background-color: transparent;
  }

  /* 6안: 한 회차가 한 구역 */
  [data-design='series'] & {
    padding: 3rem 1.25rem;
  }

  /* 7안: 구역 하나가 흰 카드 한 장 */
  [data-design='delivery'] & {
    margin: 0 1rem 0.625rem;
    padding: 1.5rem 1.125rem 1.75rem;
    border-radius: 1.25rem;
    background-color: #ffffff;
  }

  /* 8안: 구역들이 이어져 영수증 한 장이 된다. 구역 사이는 점선으로 나눈다 */
  [data-design='receipt'] & {
    width: min(88%, 22rem);
    margin: 0 auto;
    padding: 1.75rem 1.125rem;
    background-color: var(--paper);
  }

  [data-design='receipt'] &::before {
    content: '';
    position: absolute;
    top: 0;
    right: 1.125rem;
    left: 1.125rem;
    border-top: 1.5px dashed rgba(20, 20, 22, 0.55);
  }
`;

const HeadingWrap = styled.header`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 2.75rem;
`;

/* 영문 라벨: "Scene 01 — Invitation" (번호는 구역 순서대로 자동으로 붙는다) */
const Eyebrow = styled.span`
  font-family: var(--font-body);
  font-size: 0.6875rem;
  font-weight: 500;
  letter-spacing: 0.32em;
  margin-right: -0.32em;
  line-height: 1;
  text-transform: uppercase;
  color: var(--ink-faint);

  &::before {
    content: 'Scene ' counter(scene, decimal-leading-zero) ' — ';
  }

  /* 2안: 형광펜을 그은 손글씨 */
  [data-design='doodle'] & {
    margin: 0.875rem 0 0;
    padding: 0 0.375rem;
    background: linear-gradient(transparent 58%, var(--accent-soft) 58%);
    font-family: var(--font-display);
    font-size: 1.25rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    line-height: 1.2;
    text-transform: lowercase;
    color: var(--ink);
    rotate: -2deg;
  }

  [data-design='doodle'] &::before {
    content: none;
  }
`;

const Title = styled.h2`
  margin-top: 1.125rem;
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: var(--w-heading);
  letter-spacing: 0.16em;
  line-height: 1.4;
  color: var(--ink);

  [data-design='doodle'] & {
    margin-top: 0.75rem;
    font-size: 1.75rem;
    letter-spacing: 0.02em;
    line-height: 1.3;
  }
`;

/* 2안의 제목 밑줄 */
const HeadingSquiggle = styled(Squiggle)`
  width: 5rem;
  height: 0.625rem;
  margin-top: 0.875rem;
`;

/* 2안에서 구역 머리말 위에 놓는 그림 (영문 라벨로 고른다) */
const DOODLE_ICONS: Record<string, DoodleIconName> = {
  Invitation: 'letter',
  Calendar: 'calendar',
  Location: 'pin',
  Gallery: 'camera',
  'R.S.V.P.': 'check',
  'With Heart': 'gift',
  Guestbook: 'note',
};

/* 구역을 가리키는 영문 이름 → 문구 설정(wedding-text.ts)의 칸 */
const SECTION_TEXT: Record<string, keyof typeof TEXT.sections> = {
  Invitation: 'invitation',
  Calendar: 'date',
  Location: 'venue',
  Gallery: 'gallery',
  'R.S.V.P.': 'rsvp',
  'With Heart': 'account',
  Guestbook: 'guestbook',
};

/* 3안의 구역 머리말: 알림처럼 [앱 아이콘 | 앱 이름 / 제목]. 앱 이름은 문구 설정의 lockApp */
const LOCK_APPS: Record<string, AppIconName> = {
  Invitation: 'message',
  Calendar: 'calendar',
  Location: 'map',
  Gallery: 'photos',
  'R.S.V.P.': 'check',
  'With Heart': 'wallet',
  Guestbook: 'heart',
};

const AppHead = styled.header`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  text-align: left;

  div > small {
    display: block;
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.3;
    color: var(--ink-faint);
  }

  h2 {
    font-size: 1.1875rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.3;
    color: var(--ink);
  }
`;

/* 4~8안의 구역 머리말: 작은 이름표 + 제목. 모양은 안마다 다르다 */
const ConceptHead = styled.header`
  margin-bottom: 1.5rem;
  text-align: left;

  small {
    display: block;
    font-size: 0.6875rem;
    font-weight: 650;
    letter-spacing: 0.14em;
    line-height: 1.3;
    color: var(--ink-faint);
  }

  h2 {
    margin-top: 0.25rem;
    font-size: 1.375rem;
    font-weight: 750;
    letter-spacing: -0.02em;
    line-height: 1.3;
    color: var(--ink);
  }

  /* 4안: "TRACK 02" (번호는 구역 순서대로 자동으로 붙는다) */
  [data-design='player'] & small::before {
    content: ${JSON.stringify(`${TEXT.player.track} `)} counter(scene, decimal-leading-zero);
  }

  /* 5안: 알약 모양 이름표와 큰 제목 */
  [data-design='story'] & {
    margin-bottom: 1.75rem;
  }

  [data-design='story'] & small {
    display: inline-block;
    padding: 0.3125rem 0.6875rem;
    border-radius: 999px;
    background-color: rgba(255, 255, 255, 0.18);
    color: #ffffff;
  }

  [data-design='story'] & h2 {
    margin-top: 0.75rem;
    font-size: 2rem;
    font-weight: 800;
    letter-spacing: -0.04em;
    line-height: 1.2;
  }

  /* 6안: 빨간 "2화" 옆에 제목 */
  [data-design='series'] & {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
  }

  [data-design='series'] & small {
    font-size: 1rem;
    font-weight: 750;
    letter-spacing: 0;
    color: var(--rose);
  }

  [data-design='series'] & small::before {
    content: counter(scene) ${JSON.stringify(TEXT.series.episodeUnit)};
  }

  [data-design='series'] & h2 {
    margin-top: 0;
    font-size: 1.25rem;
  }

  /* 7안: 분홍 이름표 */
  [data-design='delivery'] & {
    margin-bottom: 1.25rem;
  }

  [data-design='delivery'] & small {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0;
    color: var(--accent);
  }

  [data-design='delivery'] & h2 {
    font-size: 1.1875rem;
  }

  /* 8안: 영수증의 항목 제목처럼 가운데에 */
  [data-design='receipt'] & {
    text-align: center;
  }

  [data-design='receipt'] & small {
    letter-spacing: 0.3em;
    margin-right: -0.3em;
    color: var(--ink);
  }

  [data-design='receipt'] & small::before {
    content: '* ';
  }

  [data-design='receipt'] & small::after {
    content: ' *';
  }

  [data-design='receipt'] & h2 {
    margin-top: 0.375rem;
    font-size: 1.125rem;
    font-weight: 800;
  }
`;

const CONCEPT_DESIGNS = ['player', 'story', 'series', 'delivery', 'receipt'];

const TitleRule = styled.span`
  display: block;
  width: 1px;
  height: 1.75rem;
  margin-top: 1.25rem;
  background: linear-gradient(to bottom, var(--accent), transparent);
  opacity: 0.7;
`;

interface SectionHeadingProps {
  /** 구역을 가리키는 영문 이름 (Invitation, Calendar, Location, Gallery, R.S.V.P., With Heart, Guestbook) */
  eyebrow: string;
  /** 적지 않으면 문구 설정(wedding-text.ts)의 제목을 쓴다 */
  title?: string;
}

/** 섹션 머리말: 영문 라벨 + 한글 제목 (2안은 작은 그림과 물결 밑줄이 붙는다). 글자는 문구 설정에서 가져온다 */
export const SectionHeading = ({ eyebrow, title: givenTitle }: SectionHeadingProps) => {
  const design = useDesign();
  const doodle = design === 'doodle';
  const icon = DOODLE_ICONS[eyebrow];
  const appIcon = LOCK_APPS[eyebrow];
  const copy = TEXT.sections[SECTION_TEXT[eyebrow]] as (typeof TEXT.sections)['invitation'] | undefined;
  const label = copy?.label ?? eyebrow;
  const title = givenTitle ?? copy?.title ?? '';

  if (CONCEPT_DESIGNS.includes(design)) {
    // 4안·6안은 이름표 자리에 번호가 저절로 붙는다 (위의 small::before)
    const tag =
      design === 'delivery'
        ? copy?.delivery
        : design === 'player' || design === 'series'
          ? null
          : label.toUpperCase();

    return (
      <Reveal>
        <ConceptHead data-section={eyebrow}>
          <small>{tag}</small>
          <h2>{title}</h2>
        </ConceptHead>
      </Reveal>
    );
  }

  if (design === 'lock' && appIcon) {
    return (
      <Reveal>
        <AppHead>
          <AppIcon name={appIcon} />
          <div>
            <small>{copy?.lockApp}</small>
            <h2>{title}</h2>
          </div>
        </AppHead>
      </Reveal>
    );
  }

  return (
    <Reveal>
      <HeadingWrap>
        {doodle && icon && <DoodleIcon name={icon} />}
        <Eyebrow aria-hidden="true">{label}</Eyebrow>
        <Title>{title}</Title>
        {doodle ? <HeadingSquiggle delay={0.3} /> : <TitleRule aria-hidden="true" />}
      </HeadingWrap>
    </Reveal>
  );
};

/* ------------------------------------------------------------------ */
/* 스크롤 등장 애니메이션                                               */
/* ------------------------------------------------------------------ */

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

/** 화면에 들어올 때 아래에서 부드럽게 떠오르는 래퍼 */
export const Reveal = ({ children, delay = 0, y = 22, className }: RevealProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/* 버튼                                                                */
/* ------------------------------------------------------------------ */

const buttonBase = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 3rem;
  padding: 0 1.25rem;
  border-radius: var(--radius-pill);
  font-size: 0.9375rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.02em;
  line-height: 1;
  cursor: pointer;
  user-select: none;
  box-shadow: var(--shadow-btn);
  transition: background-color 0.25s ease, border-color 0.25s ease, color 0.25s ease,
    transform 0.15s ease, box-shadow 0.25s ease;

  &:active {
    transform: scale(0.97);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  svg {
    flex-shrink: 0;
  }
`;

export const PrimaryButton = styled.button`
  ${buttonBase}
  border: var(--edge-w) solid var(--accent);
  background-color: var(--accent);
  color: var(--on-accent);

  @media (hover: hover) {
    &:hover:not(:disabled) {
      background-color: var(--accent-deep);
      border-color: var(--accent-deep);
    }
  }
`;

export const GhostButton = styled.button`
  ${buttonBase}
  border: var(--edge-w) solid var(--edge);
  background-color: var(--surface);
  color: var(--ink);

  @media (hover: hover) {
    &:hover:not(:disabled) {
      border-color: var(--accent);
      color: var(--accent-deep);
    }
  }
`;

/* ------------------------------------------------------------------ */
/* 아코디언                                                            */
/* ------------------------------------------------------------------ */

const AccordionCard = styled.div`
  background-color: var(--surface);
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius);
  box-shadow: var(--shadow-card);
  overflow: hidden;
  text-align: left;
`;

const AccordionHeader = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 1.125rem 1.25rem;
  border: none;
  background: none;
  font-size: 1rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.03em;
  color: var(--ink);
  text-align: left;
  cursor: pointer;
`;

const Chevron = styled.span<{ $open: boolean }>`
  display: inline-flex;
  color: var(--accent);
  transition: transform 0.35s var(--ease);
  transform: rotate(${(props) => (props.$open ? '180deg' : '0deg')});
`;

const AccordionBody = styled.div`
  border-top: 1px solid var(--line);
`;

interface AccordionProps {
  title: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export const Accordion = ({ title, open, onToggle, children }: AccordionProps) => (
  <AccordionCard>
    <AccordionHeader type="button" onClick={onToggle} aria-expanded={open}>
      <span>{title}</span>
      <Chevron $open={open}>
        <ChevronDownIcon />
      </Chevron>
    </AccordionHeader>
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="body"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ overflow: 'hidden' }}
        >
          <AccordionBody>{children}</AccordionBody>
        </motion.div>
      )}
    </AnimatePresence>
  </AccordionCard>
);

/* ------------------------------------------------------------------ */
/* 토스트 (복사 완료 알림 등)                                           */
/* ------------------------------------------------------------------ */

const ToastBubble = styled(motion.div)`
  position: fixed;
  left: 50%;
  bottom: calc(2rem + env(safe-area-inset-bottom, 0px));
  z-index: 1100;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  max-width: calc(100vw - 3rem);
  padding: 0.75rem 1.25rem;
  border-radius: var(--radius-pill);
  background-color: rgba(24, 24, 28, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #fff;
  font-size: 0.875rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.02em;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  pointer-events: none;
`;

/** const { toast, showToast } = useToast();  →  JSX 어딘가에 {toast} 를 넣어 사용 */
export const useToast = (duration = 2000) => {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (text: string) => {
      if (timer.current) clearTimeout(timer.current);
      setMessage(text);
      timer.current = setTimeout(() => setMessage(null), duration);
    },
    [duration]
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const toast = (
    <AnimatePresence>
      {message && (
        <ToastBubble
          key={message}
          role="status"
          initial={{ opacity: 0, y: 12, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 8, x: '-50%' }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <CheckIcon size={16} />
          {message}
        </ToastBubble>
      )}
    </AnimatePresence>
  );

  return { toast, showToast };
};

/** 클립보드 복사 (구형 브라우저·인앱 브라우저 대비 폴백 포함) */
export const copyText = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 아래 폴백으로 진행
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const succeeded = document.execCommand('copy');
    document.body.removeChild(textarea);
    return succeeded;
  } catch {
    return false;
  }
};

/* ------------------------------------------------------------------ */
/* 아이콘 (선 아이콘, currentColor 사용)                                */
/* ------------------------------------------------------------------ */

interface IconProps {
  size?: number;
}

const iconProps = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

export const ChevronDownIcon = ({ size = 18 }: IconProps) => (
  <svg {...iconProps(size)}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export const ChevronLeftIcon = ({ size = 20 }: IconProps) => (
  <svg {...iconProps(size)}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export const ChevronRightIcon = ({ size = 20 }: IconProps) => (
  <svg {...iconProps(size)}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);

export const CloseIcon = ({ size = 22 }: IconProps) => (
  <svg {...iconProps(size)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const CheckIcon = ({ size = 18 }: IconProps) => (
  <svg {...iconProps(size)}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const CopyIcon = ({ size = 16 }: IconProps) => (
  <svg {...iconProps(size)}>
    <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
    <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
  </svg>
);

export const LinkIcon = ({ size = 18 }: IconProps) => (
  <svg {...iconProps(size)}>
    <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
  </svg>
);

export const ShareIcon = ({ size = 18 }: IconProps) => (
  <svg {...iconProps(size)}>
    <path d="M12 15V4" />
    <path d="M8 7.5L12 3.5l4 4" />
    <path d="M6 11.5v6.5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6.5" />
  </svg>
);

export const PhoneIcon = ({ size = 16 }: IconProps) => (
  <svg {...iconProps(size)}>
    <path d="M6.6 3.5h2.3a1 1 0 0 1 1 .8l.7 3.2a1 1 0 0 1-.5 1.1l-1.6.9a11 11 0 0 0 6 6l.9-1.6a1 1 0 0 1 1.1-.5l3.2.7a1 1 0 0 1 .8 1v2.3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.700a2 2 0 0 1 2-2.2z" />
  </svg>
);

export const SubwayIcon = ({ size = 20 }: IconProps) => (
  <svg {...iconProps(size)}>
    <rect x="5.5" y="3.5" width="13" height="13" rx="3" />
    <path d="M5.5 10.5h13" />
    <path d="M9 13.75h.01M15 13.75h.01" />
    <path d="M8.5 16.5l-2 4M15.5 16.5l2 4" />
  </svg>
);

export const BusIcon = ({ size = 20 }: IconProps) => (
  <svg {...iconProps(size)}>
    <rect x="4.5" y="3.5" width="15" height="13.5" rx="2.5" />
    <path d="M4.500 11.5h15" />
    <path d="M8 14.25h.01M16 14.25h.01" />
    <path d="M7.500 17v2.5M16.500 17v2.5" />
  </svg>
);

export const CarIcon = ({ size = 20 }: IconProps) => (
  <svg {...iconProps(size)}>
    <path d="M5 11l1.6-4.2A2 2 0 0 1 8.500 5.500h7a2 2 0 0 1 1.900 1.300L19 11" />
    <rect x="3.500" y="11" width="17" height="6" rx="2" />
    <path d="M7.500 14h.01M16.500 14h.01" />
    <path d="M6.500 17v2M17.500 17v2" />
  </svg>
);

export const LockIcon = ({ size = 15 }: IconProps) => (
  <svg {...iconProps(size)}>
    <rect x="5.500" y="10.500" width="13" height="9.500" rx="2" />
    <path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" />
  </svg>
);

export const UnlockIcon = ({ size = 15 }: IconProps) => (
  <svg {...iconProps(size)}>
    <rect x="5.500" y="10.500" width="13" height="9.500" rx="2" />
    <path d="M8.500 10.500V8a3.500 3.500 0 0 1 6.700-1.400" />
  </svg>
);

export const HeartIcon = ({ size = 12 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 20.500s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.700a4.300 4.300 0 0 1 7.500 2.600c0 5.600-7.500 10.200-7.500 10.200z" />
  </svg>
);

export const KakaoIcon = ({ size = 18 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 4C7.030 4 3 7.130 3 11c0 2.480 1.660 4.660 4.160 5.900l-.860 3.150a.400.400 0 0 0 .610.440l3.720-2.460c.450.050.900.070 1.370.070 4.970 0 9-3.130 9-7s-4.030-7-9-7z" />
  </svg>
);
