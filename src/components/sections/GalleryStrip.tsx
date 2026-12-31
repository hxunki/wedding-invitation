'use client';

import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import Image from 'next/image';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { weddingText as TEXT } from '../../config/wedding-text';
import { ChevronLeftIcon, ChevronRightIcon } from '../ui';

interface GalleryStripProps {
  images: string[];
  /** 사진을 눌렀을 때 (크게 보기) */
  onOpen: (index: number) => void;
}

const pad = (value: number) => String(value).padStart(2, '0');

/*
 * 컨셉 F · 필름 스트립 갤러리
 * 필름 띠를 손가락으로 옆으로 밀어 넘긴다. 위아래로 내리는 것은 막지 않으므로
 * 사진을 다 보지 않아도 바로 아래로 내려갈 수 있다.
 * (마우스는 누른 채 끌거나, 아래 화살표를 누른다)
 */
const GalleryStrip = ({ images, onOpen }: GalleryStripProps) => {
  const track = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // 마우스로 끄는 중인지 (끈 뒤에는 사진이 눌리지 않게 한다)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const skipClick = useRef(false);

  const { scrollXProgress } = useScroll({ container: rail });

  useMotionValueEvent(scrollXProgress, 'change', (value) =>
    setIndex(Math.round(Math.min(Math.max(value, 0), 1) * (images.length - 1)))
  );

  /* 사진 한 컷에서 다음 컷까지의 거리 */
  const step = () => {
    const cells = strip.current?.children;
    if (!cells || cells.length < 2) return 0;
    return (cells[1] as HTMLElement).offsetLeft - (cells[0] as HTMLElement).offsetLeft;
  };

  // 화살표를 연달아 눌러도 한 컷씩 정확히 넘어가도록, 방금 가려던 컷을 기억해 둔다
  const aim = useRef<{ order: number; at: number } | null>(null);

  const move = (by: number) => {
    const from = aim.current && Date.now() - aim.current.at < 700 ? aim.current.order : index;
    const next = Math.min(Math.max(from + by, 0), images.length - 1);
    aim.current = { order: next, at: Date.now() };
    rail.current?.scrollTo({ left: next * step(), behavior: 'smooth' });
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !rail.current) return;
    drag.current = { x: event.clientX, left: rail.current.scrollLeft, moved: false };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const el = rail.current;
    if (!state || !el) return;

    const moved = event.clientX - state.x;
    if (!state.moved) {
      if (Math.abs(moved) < 6) return;
      state.moved = true;
      el.setPointerCapture(event.pointerId);
      el.dataset.dragging = 'true';
    }
    el.scrollLeft = state.left - moved;
  };

  const onPointerUp = () => {
    const state = drag.current;
    const el = rail.current;
    drag.current = null;
    if (!state?.moved || !el) return;

    // 끌다가 놓은 자리에서 가장 가까운 컷으로 부드럽게 맞춘다
    const size = step();
    if (size) el.scrollTo({ left: Math.round(el.scrollLeft / size) * size, behavior: 'smooth' });
    skipClick.current = true;
    setTimeout(() => {
      skipClick.current = false;
    }, 0);
    setTimeout(() => {
      if (!drag.current) delete el.dataset.dragging;
    }, 450);
  };

  // 주소 끝에 #gallery 가 붙어 있으면 이 구역에서 시작한다 (후보 비교 페이지의 미리보기용).
  // 위쪽 구역들이 뒤늦게 자리를 잡으므로 몇 번 다시 맞추고, 사용자가 직접 움직이면 그만둔다.
  useEffect(() => {
    if (window.location.hash !== '#gallery') return;

    let touched = false;
    const stop = () => {
      touched = true;
    };
    const jump = () => {
      if (touched || !track.current) return;
      window.scrollTo({ top: track.current.getBoundingClientRect().top + window.scrollY });
    };

    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    const timers = [300, 1200, 2500, 4000].map((delay) => setTimeout(jump, delay));
    return () => {
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <Track ref={track} id="gallery">
      <Head>
        <span aria-hidden="true">{TEXT.sections.gallery.label}</span>
        <h2>{TEXT.sections.gallery.title}</h2>
      </Head>

      <Band>
        <Rail
          ref={rail}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClickCapture={(event) => {
            if (!skipClick.current) return;
            event.preventDefault();
            event.stopPropagation();
          }}
        >
          <Strip ref={strip}>
            {images.map((image, i) => (
              <Cell key={image}>
                <FrameButton type="button" onClick={() => onOpen(i)} aria-label={`사진 ${i + 1} 크게 보기`}>
                  <Image
                    src={image}
                    alt={`웨딩 갤러리 이미지 ${i + 1}`}
                    fill
                    sizes="(max-width: 430px) 72vw, 300px"
                    quality={85}
                    priority={i < 2}
                    style={{ objectFit: 'cover' }}
                    draggable={false}
                    onContextMenu={(event) => event.preventDefault()}
                  />
                </FrameButton>
                {/* 필름 가장자리에 찍힌 컷 번호 */}
                <Mark aria-hidden="true">
                  <span>▸ {pad(i + 1)}</span>
                  <span>{pad(i + 1)}A</span>
                </Mark>
              </Cell>
            ))}
          </Strip>
        </Rail>
        <EdgeFade aria-hidden="true" />
      </Band>

      <Foot>
        <Counter>
          <Arrow type="button" onClick={() => move(-1)} disabled={index === 0} aria-label="이전 사진">
            <ChevronLeftIcon size={16} />
          </Arrow>
          <b aria-live="polite">{pad(index + 1)}</b>
          <ProgressTrack aria-hidden="true">
            <ProgressFill style={{ scaleX: scrollXProgress }} />
          </ProgressTrack>
          <span>{pad(images.length)}</span>
          <Arrow
            type="button"
            onClick={() => move(1)}
            disabled={index === images.length - 1}
            aria-label="다음 사진"
          >
            <ChevronRightIcon size={16} />
          </Arrow>
        </Counter>
        <Hint>{TEXT.gallery.stripHint}</Hint>
      </Foot>
    </Track>
  );
};

/* 화면을 붙잡지 않는 보통 구역 */
const Track = styled.div`
  position: relative;
  padding: 5.5rem 0 5rem;
  background-color: #050505;
  color: #fff;
  text-align: center;
  counter-increment: scene;
`;

const Head = styled.header`
  padding: 0 1.75rem;

  span {
    font-size: 0.6875rem;
    font-weight: 500;
    letter-spacing: 0.32em;
    margin-right: -0.32em;
    text-transform: uppercase;
    color: var(--ink-faint);
  }

  span::before {
    content: 'Scene ' counter(scene, decimal-leading-zero) ' — ';
  }

  h2 {
    margin-top: 1.125rem;
    font-family: var(--font-heading);
    font-size: 1.25rem;
    font-weight: var(--w-heading);
    letter-spacing: 0.16em;
    line-height: 1.4;
    color: var(--ink);
  }
`;

const Band = styled.div`
  position: relative;
  margin-top: 2rem;
`;

/* 옆으로 미는 길 (세로로 내리는 것은 그대로 둔다) */
const Rail = styled.div`
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (hover: hover) and (pointer: fine) {
    cursor: grab;
  }

  &[data-dragging='true'] {
    scroll-snap-type: none;
    cursor: grabbing;
    user-select: none;
  }
`;

const Strip = styled.div`
  /* 사진 한 컷의 크기 */
  --h: min(46vh, 22rem);
  --h: min(46svh, 22rem);
  --w: calc(var(--h) * 0.75);
  /* 필름 구멍 한 칸 */
  --hole: 0.875rem;

  position: relative;
  display: flex;
  width: max-content;
  gap: 0.5rem;
  /* 첫 컷과 마지막 컷이 화면 가운데에 오도록 양 끝에 여백을 둔다 */
  padding: 1.5rem calc((min(100vw, 430px) - var(--w)) / 2) 2.375rem;
  background-color: #14110e;

  /* 위아래 필름 구멍 */
  &::before,
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    height: 0.5rem;
    background: repeating-linear-gradient(
      90deg,
      transparent 0,
      transparent calc(var(--hole) * 0.3),
      rgba(255, 255, 255, 0.82) calc(var(--hole) * 0.3),
      rgba(255, 255, 255, 0.82) calc(var(--hole) * 0.8),
      transparent calc(var(--hole) * 0.8),
      transparent var(--hole)
    );
    border-radius: 1px;
  }

  &::before {
    top: 0.5rem;
  }

  &::after {
    bottom: 0.5rem;
  }
`;

const Cell = styled.div`
  position: relative;
  flex: 0 0 var(--w);
  scroll-snap-align: center;
`;

const FrameButton = styled.button`
  position: relative;
  display: block;
  width: var(--w);
  height: var(--h);
  padding: 0;
  border: none;
  border-radius: 2px;
  background-color: #26211c;
  overflow: hidden;
  cursor: inherit;

  img {
    filter: saturate(0.92) contrast(1.03);
  }
`;

const Mark = styled.p`
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 0.25rem);
  display: flex;
  justify-content: space-between;
  padding: 0 0.125rem;
  font-size: 0.5rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 184, 92, 0.85);
`;

/* 양옆이 어둠 속으로 사라지게 */
const EdgeFade = styled.span`
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, #050505 0%, rgba(5, 5, 5, 0) 14%, rgba(5, 5, 5, 0) 86%, #050505 100%);
  pointer-events: none;
`;

const Foot = styled.div`
  margin-top: 1.75rem;
  padding: 0 1.75rem;
`;

const Counter = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  font-family: var(--font-display);
  font-size: 1rem;
  font-variant-numeric: tabular-nums lining-nums;
  color: var(--ink-faint);

  b {
    font-weight: var(--w-strong);
    color: var(--ink);
  }
`;

const Arrow = styled.button`
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: none;
  color: var(--ink);
  cursor: pointer;
  transition: opacity 0.2s ease, border-color 0.2s ease;

  &:first-child {
    margin-right: 0.375rem;
  }

  &:last-child {
    margin-left: 0.375rem;
  }

  &:disabled {
    opacity: 0.3;
    cursor: default;
  }

  @media (hover: hover) {
    &:not(:disabled):hover {
      border-color: var(--ink-faint);
    }
  }
`;

const ProgressTrack = styled.span`
  display: block;
  width: 5.5rem;
  height: 1px;
  background-color: var(--line);
  overflow: hidden;
`;

const ProgressFill = styled(motion.span)`
  display: block;
  width: 100%;
  height: 100%;
  background-color: var(--accent);
  transform-origin: left center;
`;

const Hint = styled.p`
  margin-top: 1rem;
  font-size: 0.6875rem;
  letter-spacing: 0.02em;
  color: var(--ink-faint);
`;

export default GalleryStrip;
