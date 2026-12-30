'use client';

import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CloseIcon, PrimaryButton } from './ui';

/*
 * 화면 아래에서 올라오는 창 (참석 창, 방명록 글쓰기 창이 함께 쓴다).
 * 색과 모서리는 안(디자인)마다 아래 [data-design] 규칙에서 바뀐다.
 */

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  /** 제목 글자의 id (화면 읽기 프로그램이 창 이름으로 읽는다) */
  id: string;
  /** 제목 위의 작은 영문 이름표 */
  eyebrow: string;
  title: string;
  /** 제목 아래의 작은 설명 */
  sub?: React.ReactNode;
  children: React.ReactNode;
}

export function BottomSheet({ open, onClose, id, eyebrow, title, sub, children }: BottomSheetProps) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  // 열려 있는 동안: 뒤 화면이 따라 움직이지 않게 하고, Esc 로 닫는다
  useEffect(() => {
    if (!open) return;

    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    panelRef.current?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      root.style.overflow = before;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const slide = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } };

  return (
    <AnimatePresence>
      {open && (
        <Layer role="dialog" aria-modal="true" aria-labelledby={id} data-no-tap="true">
          <Dim
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />

          <Panel ref={panelRef} tabIndex={-1} {...slide} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            <Body>
              <Grab aria-hidden="true" />

              <Head>
                <div>
                  <small>{eyebrow}</small>
                  <h2 id={id}>{title}</h2>
                  {sub && <p>{sub}</p>}
                </div>
                <CloseButton type="button" onClick={onClose} aria-label="닫기">
                  <CloseIcon size={20} />
                </CloseButton>
              </Head>

              {children}
            </Body>
          </Panel>
        </Layer>
      )}
    </AnimatePresence>
  );
}

/* 창 전체가 놓이는 층. 색과 모서리 값은 여기서 안마다 정한다 (기본값은 1안) */
export const Layer = styled.div`
  --sheet-bg: #141416;
  --sheet-field: #1d1d20;
  --sheet-radius: 2px;
  --sheet-dim: rgba(0, 0, 0, 0.62);
  --on-bg: var(--accent);
  --on-ink: var(--on-accent);
  --on-edge: var(--accent);

  position: fixed;
  inset: 0;
  z-index: 1050;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  color: var(--ink);

  /* 2안: 흰 종이에 펜 테두리, 고른 칸은 형광펜 */
  [data-design='doodle'] & {
    --sheet-bg: #ffffff;
    --sheet-field: #ffffff;
    --sheet-radius: 1.75rem 1.375rem 0 0 / 1.375rem 1.75rem 0 0;
    --sheet-dim: rgba(28, 28, 28, 0.38);
    --on-bg: #ffe873;
    --on-ink: #1c1c1c;
    --on-edge: #1c1c1c;
  }

  /* 3안: 휴대폰의 밝은 창 */
  [data-design='lock'] & {
    --sheet-bg: rgba(247, 247, 249, 0.97);
    --sheet-field: #ffffff;
    --sheet-radius: 1.75rem 1.75rem 0 0;
    --sheet-dim: rgba(0, 0, 0, 0.42);
  }

  /* 4안: 재생 목록 창 */
  [data-design='player'] & {
    --sheet-bg: #1b1b1f;
    --sheet-field: rgba(255, 255, 255, 0.07);
    --sheet-radius: 1.25rem 1.25rem 0 0;
  }

  /* 5안: 사진이 비치는 답장 창 */
  [data-design='story'] & {
    --sheet-bg: rgba(22, 22, 26, 0.84);
    --sheet-field: rgba(255, 255, 255, 0.1);
    --sheet-radius: 1.5rem 1.5rem 0 0;
    --sheet-dim: rgba(0, 0, 0, 0.45);
  }

  /* 6안 */
  [data-design='series'] & {
    --sheet-bg: #18181b;
    --sheet-field: #232327;
    --sheet-radius: 0.75rem 0.75rem 0 0;
  }

  /* 7안: 흰 창에 분홍 단추 */
  [data-design='delivery'] & {
    --sheet-bg: #ffffff;
    --sheet-field: #f6f7f9;
    --sheet-radius: 1.5rem 1.5rem 0 0;
    --sheet-dim: rgba(20, 22, 28, 0.45);
  }

  /* 8안: 영수증 종이가 한 장 더 올라온다 */
  [data-design='receipt'] & {
    --sheet-bg: #fbfbfc;
    --sheet-field: transparent;
    --sheet-radius: 0;
    --sheet-dim: rgba(0, 0, 0, 0.6);
  }
`;

export const Dim = styled(motion.div)`
  position: absolute;
  inset: 0;
  background-color: var(--sheet-dim);
`;

export const Panel = styled(motion.div)`
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(100%, 430px);
  max-height: 92dvh;
  border-radius: var(--sheet-radius);
  background-color: var(--sheet-bg);
  box-shadow: 0 -1.5rem 3rem -1.5rem rgba(0, 0, 0, 0.5);
  outline: none;

  /* 1안·6안: 어두운 바탕과 구분되게 위쪽에 가는 선 */
  border-top: 1px solid var(--edge);

  [data-design='doodle'] & {
    border: 1.5px solid #1c1c1c;
    border-bottom: 0;
    box-shadow: none;
  }

  [data-design='lock'] &,
  [data-design='story'] & {
    border-top: 0;
    -webkit-backdrop-filter: blur(28px) saturate(1.5);
    backdrop-filter: blur(28px) saturate(1.5);
  }

  [data-design='delivery'] &,
  [data-design='receipt'] & {
    border-top: 0;
  }

  /* 8안: 위쪽이 뜯긴 영수증처럼 톱니 모양 */
  [data-design='receipt'] &::before {
    content: '';
    position: absolute;
    right: 0;
    bottom: 100%;
    left: 0;
    height: 7px;
    background: conic-gradient(from 135deg at top, transparent, var(--sheet-bg) 1deg 89deg, transparent 90deg) 50% 0 /
      14px 100%;
  }
`;

export const Body = styled.div`
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0.625rem 1.25rem calc(1.25rem + env(safe-area-inset-bottom, 0px));
  border-radius: inherit;
`;

/* 위쪽의 작은 손잡이 */
export const Grab = styled.span`
  display: block;
  width: 2.25rem;
  height: 0.25rem;
  margin: 0 auto 1rem;
  border-radius: 999px;
  background-color: var(--ink-faint);
  opacity: 0.5;

  [data-design='receipt'] & {
    visibility: hidden;
    margin-bottom: 0.5rem;
  }
`;

export const Head = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.375rem;
  text-align: left;

  small {
    display: block;
    font-size: 0.6875rem;
    font-weight: 650;
    letter-spacing: 0.16em;
    line-height: 1.3;
    color: var(--ink-faint);
  }

  h2 {
    margin-top: 0.3125rem;
    font-family: var(--font-heading);
    font-size: 1.375rem;
    font-weight: var(--w-heading);
    letter-spacing: -0.02em;
    line-height: 1.3;
    color: var(--ink);
  }

  p {
    margin-top: 0.5rem;
    font-size: 0.8125rem;
    line-height: 1.6;
    color: var(--ink-soft);
  }

  /* 1안: 제목은 얇고 넓게 */
  [data-design='film'] & h2 {
    font-size: 1.25rem;
    letter-spacing: 0.02em;
  }

  [data-design='doodle'] & small {
    font-size: 0.875rem;
    letter-spacing: 0.06em;
  }

  [data-design='doodle'] & h2 {
    font-size: 1.625rem;
  }

  [data-design='doodle'] & p {
    font-size: 0.9375rem;
  }

  [data-design='lock'] & small,
  [data-design='delivery'] & small {
    color: var(--accent);
  }

  [data-design='series'] & small {
    color: var(--rose);
  }

  /* 8안: 영수증 머리말처럼 가운데에, 아래는 점선 */
  [data-design='receipt'] & {
    position: relative;
    justify-content: center;
    padding-bottom: 1.125rem;
    border-bottom: 1.5px dashed rgba(20, 20, 22, 0.55);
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
    font-size: 1.1875rem;
    font-weight: 800;
  }
`;

export const CloseButton = styled.button`
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  margin: -0.125rem -0.375rem 0 0;
  border: 0;
  border-radius: 999px;
  background-color: var(--sheet-field);
  color: var(--ink-soft);
  cursor: pointer;

  [data-design='doodle'] & {
    border: 1.5px solid #1c1c1c;
    color: #1c1c1c;
  }

  [data-design='receipt'] & {
    position: absolute;
    top: 0;
    right: 0;
    margin: -0.25rem -0.5rem 0 0;
    color: var(--ink);
  }
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
  text-align: left;
`;

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const Label = styled.label`
  font-size: 0.8125rem;
  font-weight: var(--w-strong);
  line-height: 1.3;
  color: var(--ink-soft);

  [data-design='doodle'] & {
    font-size: 1rem;
  }
`;

export const Pair = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
`;

/* 둘 중 하나를 고르는 칸. 고른 쪽은 aria-pressed="true" */
export const Choice = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.1875rem;
  min-height: 3.25rem;
  padding: 0.5rem 0.5rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius-sm);
  background-color: var(--sheet-field);
  color: var(--ink);
  font-family: inherit;
  line-height: 1.25;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.15s ease;

  b {
    font-size: 0.9375rem;
    font-weight: var(--w-strong);
  }

  span {
    font-size: 0.75rem;
    opacity: 0.62;
  }

  &:active {
    transform: scale(0.97);
  }

  &[aria-pressed='true'] {
    border-color: var(--on-edge);
    background-color: var(--on-bg);
    color: var(--on-ink);
  }

  &[aria-pressed='true'] span {
    opacity: 0.8;
  }

  [data-design='doodle'] & b {
    font-size: 1.0625rem;
  }

  [data-design='doodle'] & span {
    font-size: 0.875rem;
  }

  [data-design='lock'] &,
  [data-design='delivery'] & {
    border-color: transparent;
  }

  [data-design='lock'] &[aria-pressed='true'],
  [data-design='delivery'] &[aria-pressed='true'] {
    border-color: var(--on-edge);
  }
`;

export const Input = styled.input`
  width: 100%;
  min-height: 3.25rem;
  padding: 0 0.9375rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius-sm);
  background-color: var(--sheet-field);
  color: var(--ink);
  font-family: inherit;
  /* 16px 미만이면 아이폰에서 입력할 때 화면이 확대된다 */
  font-size: 1rem;
  transition: border-color 0.2s ease;

  &::placeholder {
    color: var(--ink-faint);
  }

  &:focus {
    outline: none;
    border-color: var(--accent);
  }

  [data-design='lock'] &,
  [data-design='delivery'] & {
    border-color: transparent;
  }

  [data-design='lock'] &:focus,
  [data-design='delivery'] &:focus {
    border-color: var(--accent);
  }

  [data-design='doodle'] & {
    font-size: 1.0625rem;
  }
`;

/* 인원: [본인 포함]  [−] 2명 [+] */
export const Stepper = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 3.25rem;
  padding: 0 0.5rem 0 0.9375rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius-sm);
  background-color: var(--sheet-field);

  > span {
    font-size: 0.875rem;
    color: var(--ink-faint);
  }

  > div {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  output {
    min-width: 3.25rem;
    font-size: 1.0625rem;
    font-weight: var(--w-strong);
    font-variant-numeric: tabular-nums;
    text-align: center;
    color: var(--ink);
  }

  button {
    display: grid;
    place-items: center;
    width: 2.375rem;
    height: 2.375rem;
    border: var(--edge-w) solid var(--edge);
    border-radius: 999px;
    background-color: transparent;
    color: var(--ink);
    cursor: pointer;
    transition: opacity 0.2s ease, transform 0.15s ease;
  }

  button:active {
    transform: scale(0.94);
  }

  button:disabled {
    opacity: 0.3;
    cursor: default;
  }

  svg {
    width: 1.125rem;
    height: 1.125rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
  }

  [data-design='lock'] &,
  [data-design='delivery'] & {
    border-color: transparent;
  }

  [data-design='doodle'] & > span {
    font-size: 1rem;
  }
`;

export const ErrorText = styled.p`
  margin-top: -0.125rem;
  font-size: 0.8125rem;
  font-weight: var(--w-strong);
  color: #ff6b6b;

  [data-design='doodle'] &,
  [data-design='lock'] &,
  [data-design='delivery'] &,
  [data-design='receipt'] & {
    color: #d92d2d;
  }

  [data-design='doodle'] & {
    font-size: 0.9375rem;
  }
`;

export const Submit = styled(PrimaryButton)`
  width: 100%;
  min-height: 3.25rem;
  margin-top: 0.25rem;
  font-size: 1rem;

  [data-design='doodle'] & {
    font-size: 1.125rem;
  }
`;

export const Note = styled.p`
  margin-top: -0.375rem;
  font-size: 0.75rem;
  text-align: center;
  color: var(--ink-faint);

  [data-design='doodle'] & {
    font-size: 0.875rem;
  }
`;

/* 보낸 뒤의 화면 */
export const Done = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.75rem 0 0;
  text-align: center;

  h3 {
    margin-top: 1.125rem;
    font-family: var(--font-heading);
    font-size: 1.25rem;
    font-weight: var(--w-heading);
    letter-spacing: -0.02em;
    color: var(--ink);
  }

  p {
    max-width: 17rem;
    margin: 0.5rem 0 1.75rem;
    font-size: 0.9375rem;
    line-height: 1.7;
    color: var(--ink-soft);
  }

  [data-design='doodle'] & h3 {
    font-size: 1.5rem;
  }

  [data-design='doodle'] & p {
    font-size: 1.0625rem;
  }
`;

export const Seal = styled.span`
  display: grid;
  place-items: center;
  width: 4rem;
  height: 4rem;
  border-radius: 999px;
  background-color: var(--on-bg);
  color: var(--on-ink);

  [data-design='doodle'] & {
    border: 1.5px solid #1c1c1c;
    border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
  }

  [data-design='receipt'] & {
    border-radius: 0.25rem;
  }
`;

/* 여러 줄 글 칸 (방명록) */
export const TextArea = styled.textarea`
  display: block;
  width: 100%;
  min-height: 8.5rem;
  padding: 0.875rem 0.9375rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius-sm);
  background-color: var(--sheet-field);
  color: var(--ink);
  font-family: inherit;
  /* 16px 미만이면 아이폰에서 입력할 때 화면이 확대된다 */
  font-size: 1rem;
  line-height: 1.6;
  resize: none;
  transition: border-color 0.2s ease;

  &::placeholder {
    color: var(--ink-faint);
  }

  &:focus {
    outline: none;
    border-color: var(--accent);
  }

  [data-design='lock'] &,
  [data-design='delivery'] & {
    border-color: transparent;
  }

  [data-design='lock'] &:focus,
  [data-design='delivery'] &:focus {
    border-color: var(--accent);
  }

  /* 2안의 삐뚤삐뚤한 모서리는 큰 칸에서는 너무 휘어 보여서 조금만 준다 */
  [data-design='doodle'] & {
    border-radius: 1.125rem 0.75rem 1rem 0.875rem;
    font-size: 1.0625rem;
  }
`;

/* 글 칸 아래의 글자 수 */
export const Counter = styled.span`
  align-self: flex-end;
  margin-top: -0.125rem;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  color: var(--ink-faint);
`;
