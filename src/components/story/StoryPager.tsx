'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import Image from 'next/image';
import { weddingConfig } from '../../config/wedding-config';
import { weddingText as TEXT } from '../../config/wedding-text';
import { heroData } from '../hero/shared';

/*
 * 5안: 스토리처럼 한 장씩 넘겨 보는 틀.
 * 구역을 아래로 길게 잇지 않고 한 화면에 구역 하나만 보여 준다.
 *   - 화면의 오른쪽을 누르면 다음 장, 왼쪽 끝을 누르면 이전 장. 옆으로 밀어도 넘어간다.
 *   - 단추·지도·사진 크게 보기처럼 "누르는 것"이 있는 자리는 넘기지 않는다.
 *   - 맨 아래에 이전·다음 단추가 따로 있어서, 누르는 방식이 낯선 분도 넘길 수 있다.
 *   - 한 장이 화면보다 길면 그 장 안에서 위아래로 민다.
 */

export interface StoryPage {
  /** 장 이름. 첫 화면의 단추가 "오시는 길" 같은 장으로 바로 갈 때 쓴다 */
  name: string;
  node: React.ReactNode;
}

interface StoryControls {
  index: number;
  count: number;
  next: () => void;
  /** 이름으로 장을 찾아 간다. 그런 장이 없으면 false */
  goTo: (name: string) => boolean;
}

const StoryContext = createContext<StoryControls>({ index: 0, count: 1, next: () => undefined, goTo: () => false });

export const useStory = () => useContext(StoryContext);

/* 이 안에서 시작한 누름·밀기는 장을 넘기지 않는다 */
const NO_TAP = 'button, a, input, textarea, select, label, [data-no-tap]';
/* 왼쪽 몇 %를 누르면 이전 장으로 가는지 */
const BACK_ZONE = 0.28;

const StoryPager = ({ pages }: { pages: StoryPage[] }) => {
  const hero = heroData();
  const count = pages.length;
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const move = useCallback((step: number) => setIndex((now) => Math.max(0, Math.min(count - 1, now + step))), [count]);

  const controls = useMemo<StoryControls>(
    () => ({
      index,
      count,
      next: () => move(1),
      goTo: (name) => {
        const found = pages.findIndex((page) => page.name === name);
        if (found >= 0) setIndex(found);
        return found >= 0;
      },
    }),
    [index, count, move, pages]
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // 사진 크게 보기가 열려 있으면 화살표는 사진을 넘기는 데 쓰인다
      if (document.querySelector('[role="dialog"]')) return;
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const onClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest(NO_TAP)) return;
    const box = event.currentTarget.getBoundingClientRect();
    move(event.clientX - box.left < box.width * BACK_ZONE ? -1 : 1);
  };

  const onTouchStart = (event: React.TouchEvent) => {
    const skip = (event.target as HTMLElement).closest('[data-no-tap]');
    touch.current = skip ? null : { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    if (!touch.current) return;
    const dx = event.changedTouches[0].clientX - touch.current.x;
    const dy = event.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    // 옆으로 분명하게 밀었을 때만 넘긴다 (위아래로 읽는 중에는 넘기지 않는다)
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 2) move(dx < 0 ? 1 : -1);
  };

  const photos = weddingConfig.gallery.images;
  const backdrop = photos.length > 0 ? photos[(index - 1 + photos.length) % photos.length] : hero.image;

  return (
    <StoryContext.Provider value={controls}>
      <Pager onClick={onClick} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {/* 첫 장은 사진이 그대로 바탕이고, 다른 장은 사진을 크게 흐린 바탕을 쓴다 */}
        {index > 0 && (
          <Backdrop key={backdrop} aria-hidden="true">
            <Image src={backdrop} alt="" fill sizes="430px" quality={30} style={{ objectFit: 'cover' }} />
          </Backdrop>
        )}

        <Slide key={index} $cover={index === 0}>
          {pages[index].node}
        </Slide>

        <Top>
          <Bars aria-hidden="true">
            {pages.map((page, order) => (
              <span key={page.name}>{order < index ? <b /> : order === index ? <i key={index} /> : null}</span>
            ))}
          </Bars>
          <Who>
            <Face>
              <Image src={hero.image} alt="" fill sizes="40px" style={{ objectFit: 'cover', objectPosition: '58% 62%' }} />
            </Face>
            <b>
              {hero.groom} ♥ {hero.bride}
            </b>
            <span>
              {index + 1} / {count}
            </span>
          </Who>
        </Top>

        {index > 0 && (
          <Nav>
            <button type="button" onClick={() => move(-1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
              {TEXT.story.prev}
            </button>
            {index < count - 1 ? (
              <button type="button" onClick={() => move(1)} data-main="true">
                {TEXT.story.next}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ) : (
              <button type="button" onClick={() => setIndex(0)} data-main="true">
                {TEXT.story.first}
              </button>
            )}
          </Nav>
        )}
      </Pager>
    </StoryContext.Provider>
  );
};

const appear = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fill = keyframes`
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
`;

const Pager = styled.div`
  position: relative;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  color: #ffffff;
`;

const Backdrop = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  animation: ${appear} 0.5s ease both;

  img {
    filter: blur(48px) saturate(1.6) brightness(1.1);
    transform: scale(1.45);
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(10, 10, 14, 0.58) 0%, rgba(10, 10, 14, 0.48) 40%, rgba(10, 10, 14, 0.72) 100%);
  }
`;

/*
 * 장 하나. 길면 이 안에서 위아래로 민다.
 * (투명도나 이동 효과를 계속 걸어 두면 사진 크게 보기가 위쪽 막대 아래에 깔리므로, 나타날 때만 잠깐 건다)
 */
const Slide = styled.div<{ $cover: boolean }>`
  position: absolute;
  inset: 0;
  padding: ${({ $cover }) =>
    $cover ? '0' : 'calc(5.25rem + env(safe-area-inset-top, 0px)) 0 calc(4.75rem + env(safe-area-inset-bottom, 0px))'};
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
  animation: ${appear} 0.35s ease;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Top = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  z-index: 2;
  padding: calc(0.75rem + env(safe-area-inset-top, 0px)) 0.75rem 0.625rem;
  background: linear-gradient(180deg, rgba(8, 8, 12, 0.5) 0%, rgba(8, 8, 12, 0) 100%);
  pointer-events: none;
`;

const Bars = styled.div`
  display: flex;
  gap: 0.25rem;

  span {
    position: relative;
    flex: 1;
    height: 0.1875rem;
    overflow: hidden;
    border-radius: 999px;
    background-color: rgba(255, 255, 255, 0.38);
  }

  b,
  i {
    position: absolute;
    inset: 0;
    border-radius: 999px;
    background-color: #ffffff;
  }

  /* 지금 장의 막대는 천천히 차오른다 */
  i {
    transform-origin: left center;
    animation: ${fill} 5s linear both;
  }
`;

const Who = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.75rem;
  padding: 0 0.25rem;
  font-size: 0.875rem;
  line-height: 1.4;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.35);

  b {
    font-weight: 650;
  }

  span {
    font-variant-numeric: tabular-nums;
    opacity: 0.8;
  }
`;

const Face = styled.div`
  position: relative;
  width: 2.125rem;
  height: 2.125rem;
  overflow: hidden;
  border-radius: 50%;
  box-shadow: 0 0 0 1.5px #ffffff;
`;

const Nav = styled.div`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 2;
  display: flex;
  gap: 0.5rem;
  padding: 1.5rem 1rem calc(0.875rem + env(safe-area-inset-bottom, 0px));
  background: linear-gradient(0deg, rgba(8, 8, 12, 0.72) 0%, rgba(8, 8, 12, 0) 100%);
  pointer-events: none;

  button {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    gap: 0.125rem;
    height: 2.75rem;
    padding: 0 1.125rem 0 0.75rem;
    border: 1.5px solid rgba(255, 255, 255, 0.55);
    border-radius: 999px;
    background-color: rgba(20, 20, 24, 0.35);
    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);
    color: #ffffff;
    font-size: 0.9375rem;
    font-weight: 600;
    cursor: pointer;
    pointer-events: auto;
  }

  /* 다음 단추가 주인공: 남은 자리를 다 쓰고 흰색으로 채운다 */
  button[data-main='true'] {
    flex: 1;
    padding: 0 0.75rem 0 1.125rem;
    border-color: #ffffff;
    background-color: #ffffff;
    color: #111113;
  }

  button:active {
    transform: scale(0.97);
  }

  svg {
    width: 1.25rem;
    height: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
`;

export default StoryPager;
