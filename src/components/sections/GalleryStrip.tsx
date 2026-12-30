'use client';

import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import Image from 'next/image';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';

interface GalleryStripProps {
  images: string[];
  /** 사진을 눌렀을 때 (크게 보기) */
  onOpen: (index: number) => void;
}

const pad = (value: number) => String(value).padStart(2, '0');

/* 세로로 이만큼 내리면 필름이 1만큼 옆으로 간다 (작을수록 빨리 넘어간다) */
const SCROLL_PER_PIXEL = 0.8;

/*
 * 컨셉 F · 필름 스트립 갤러리
 * 이 구역에 들어오면 화면이 잠시 붙고, 아래로 내리는 만큼 필름 띠가 옆으로 흘러간다.
 * 마지막 사진까지 지나가면 다시 아래로 내려간다.
 */
const GalleryStrip = ({ images, onOpen }: GalleryStripProps) => {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  // 필름 띠가 옆으로 움직여야 하는 전체 거리(px)
  const travelRef = useRef(0);
  const [travel, setTravel] = useState(0);
  const [index, setIndex] = useState(0);

  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (value) => -value * travelRef.current);

  useMotionValueEvent(scrollYProgress, 'change', (value) =>
    setIndex(Math.round(Math.min(Math.max(value, 0), 1) * (images.length - 1)))
  );

  useEffect(() => {
    const measure = () => {
      if (!stage.current || !strip.current) return;
      const next = Math.max(0, strip.current.scrollWidth - stage.current.clientWidth);
      travelRef.current = next;
      setTravel(next);
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (stage.current) observer.observe(stage.current);
    if (strip.current) observer.observe(strip.current);
    return () => observer.disconnect();
  }, [images.length]);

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
    <Track
      ref={track}
      id="gallery"
      style={{ '--travel': `${Math.round(travel * SCROLL_PER_PIXEL)}px` } as React.CSSProperties}
    >
      <Stage ref={stage}>
        <Head>
          <span aria-hidden="true">Gallery</span>
          <h2>우리의 순간</h2>
        </Head>

        <Band>
          <Strip ref={strip} style={{ x }}>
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
          <EdgeFade aria-hidden="true" />
        </Band>

        <Foot>
          <Counter aria-live="polite">
            <b>{pad(index + 1)}</b>
            <ProgressTrack aria-hidden="true">
              <ProgressFill style={{ scaleX: scrollYProgress }} />
            </ProgressTrack>
            <span>{pad(images.length)}</span>
          </Counter>
          <Hint>아래로 내리면 필름이 넘어갑니다 · 사진을 누르면 크게 보입니다</Hint>
        </Foot>
      </Stage>
    </Track>
  );
};

/* 이 높이만큼 스크롤하는 동안 필름이 옆으로 흐른다 */
const Track = styled.div`
  position: relative;
  height: calc(100vh + var(--travel, 0px));
  height: calc(100svh + var(--travel, 0px));
  background-color: #050505;
  counter-increment: scene;
`;

const Stage = styled.div`
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
  background-color: #050505;
  color: #fff;
  text-align: center;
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

const Strip = styled(motion.div)`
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
  will-change: transform;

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
  cursor: pointer;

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
