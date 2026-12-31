'use client';

import { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import Image from 'next/image';
import { readGuest } from '../../lib/guest';
import { ArrowDown, CoupleDoodle, DoodleHeart, Squiggle } from '../doodle/art';
import { Reveal } from '../ui';
import { heroData, rise } from './shared';
import { weddingText as TEXT } from '../../config/wedding-text';
import { fillNodes } from '../../lib/text';

/*
 * 낙서 그림 (2안)
 * 흰 종이에 굵은 펜으로 그린 그림이 열자마자 한 획씩 그려진다.
 *   1. 손글씨 제목 "우리 결혼해요!"
 *   2. 손을 잡은 신랑·신부 그림 (약 3초 동안 그려짐)
 *   3. 그림이 다 그려지면 말풍선이 튀어나와 받는 분을 부른다
 *      주소 끝에 ?to=이름 을 붙여 보내면 그 이름이 뜨고, 없으면 "소중한 분"이라고 부른다
 *   4. 아래로 내리면 테이프로 붙인 사진 한 장
 */

/* 그림이 다 그려지는 데 걸리는 시간(초). 그 뒤에 말풍선이 나온다 */
const DRAW_SECONDS = 3.2;
/* 주소에 이름이 없을 때 부르는 말 */
const DEFAULT_DEAR = TEXT.common.dear;

const HeroDoodle = () => {
  const hero = heroData();
  // 받는 분 이름. 주소는 브라우저에서만 알 수 있어서 화면이 뜬 뒤에 읽는다
  const [guest, setGuest] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setGuest(readGuest());
    setMounted(true);
  }, []);

  return (
    <>
      <Shell>
        <Kicker>{hero.title}</Kicker>
        <Headline>{TEXT.doodle.headline}</Headline>
        <HeadlineLine delay={0.5} />

        <Scene>
          {/* 이름은 화면이 준비된 뒤에 그린다 (그 전에 "소중한 분"이 잠깐 비치지 않도록) */}
          {mounted && (
            <Bubble>
              {/* "소중한 분 님"은 어색해서, 이름이 있을 때만 "님"을 붙인다 */}
              {guest
                ? fillNodes(TEXT.doodle.bubbleTo, { 이름: <b>{guest}</b> })
                : fillNodes(TEXT.doodle.bubbleDefault, { 부르는말: <b>{DEFAULT_DEAR}</b> })}
            </Bubble>
          )}
          <CoupleDoodle />
        </Scene>

        <Names>
          <span>{hero.groom}</span>
          <NameHeart />
          <span>{hero.bride}</span>
        </Names>
        <Details>
          <p>{hero.dateText}</p>
          <p>{hero.venue}</p>
        </Details>

        <Cue aria-hidden="true">
          <ArrowDown delay={DRAW_SECONDS + 0.6} />
        </Cue>
      </Shell>

      {/* 테이프로 붙인 사진 */}
      <PhotoNote>
        <Reveal y={36}>
          <Polaroid>
            <Tape aria-hidden="true" />
            <PhotoFrame>
              <Image
                src={hero.image}
                alt="웨딩 메인 사진"
                fill
                sizes="(max-width: 430px) 80vw, 340px"
                quality={90}
                style={{ objectFit: 'cover', objectPosition: 'center 45%' }}
              />
            </PhotoFrame>
            <Caption>
              {hero.digits} <i>{TEXT.doodle.photoCaption}</i>
            </Caption>
          </Polaroid>
        </Reveal>
      </PhotoNote>
    </>
  );
};

const Shell = styled.section`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  min-height: 100svh;
  padding: calc(3.25rem + env(safe-area-inset-top, 0px)) 1.5rem 2rem;
  background-color: var(--paper);
  text-align: center;
  overflow: hidden;

  /* 화면이 길면 남는 공간을 위(2) : 아래(3)로 나눠, 내용이 위쪽에 몰리지 않게 한다 */
  &::before {
    content: '';
    flex: 2 1 0;
  }

  @media (max-height: 700px) {
    padding-top: 2.25rem;
  }
`;

const Kicker = styled.p`
  font-family: var(--font-display);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.34em;
  margin-right: -0.34em;
  text-transform: uppercase;
  color: var(--ink-soft);
  ${rise(0.1, 0.9)}
`;

const Headline = styled.h1`
  margin-top: 0.75rem;
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 12vw, 3.125rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: 0.01em;
  color: var(--ink);
  ${rise(0.25, 0.9)}
`;

const HeadlineLine = styled(Squiggle)`
  width: 9.5rem;
  height: 0.875rem;
  margin-top: 0.375rem;
`;

const Scene = styled.div`
  position: relative;
  width: 100%;
  max-width: 21rem;
  /* 말풍선이 들어갈 자리 */
  margin-top: 4.5rem;

  @media (max-height: 700px) {
    max-width: 17.5rem;
    margin-top: 4rem;
  }
`;

const pop = keyframes`
  0% { opacity: 0; transform: translate(-50%, 0.5rem) scale(0.7) rotate(-6deg); }
  70% { opacity: 1; transform: translate(-50%, 0) scale(1.06) rotate(-1deg); }
  100% { opacity: 1; transform: translate(-50%, 0) scale(1) rotate(-2deg); }
`;

const Bubble = styled.p`
  position: absolute;
  left: 50%;
  bottom: calc(100% + 0.625rem);
  z-index: 1;
  max-width: 100%;
  padding: 0.5rem 1rem 0.5625rem;
  border: 2px solid var(--ink);
  border-radius: var(--radius-pill);
  background-color: var(--paper);
  font-family: var(--font-display);
  font-size: 1.1875rem;
  font-weight: 700;
  line-height: 1.3;
  white-space: nowrap;
  color: var(--ink);
  opacity: 0;
  transform-origin: 50% 100%;
  animation: ${pop} 0.55s var(--ease) forwards;
  animation-delay: ${DRAW_SECONDS}s;

  /* 이름에는 형광펜 */
  b {
    background: linear-gradient(transparent 55%, var(--accent-soft) 55%);
  }

  /* 말풍선 꼬리 */
  &::after {
    content: '';
    position: absolute;
    left: 50%;
    bottom: -0.4375rem;
    width: 0.75rem;
    height: 0.75rem;
    border-right: 2px solid var(--ink);
    border-bottom: 2px solid var(--ink);
    background-color: var(--paper);
    transform: translateX(-50%) rotate(45deg);
  }
`;

const Names = styled.p`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
  margin-top: 1.25rem;
  font-family: var(--font-display);
  font-size: 1.875rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.2;
  color: var(--ink);
  ${rise(DRAW_SECONDS - 0.6, 0.9)}
`;

const NameHeart = styled(DoodleHeart)`
  width: 1.5rem;
  height: 1.375rem;
  flex-shrink: 0;
`;

const Details = styled.div`
  margin-top: 0.75rem;
  font-size: 1.0625rem;
  line-height: 1.6;
  letter-spacing: 0.02em;
  color: var(--ink-soft);

  /* 날짜는 또렷하게 */
  p:first-child {
    color: var(--ink);
  }
  ${rise(DRAW_SECONDS - 0.3, 0.9)}
`;

const nudge = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(0.375rem); }
`;

const Cue = styled.div`
  display: flex;
  flex: 3 1 0;
  align-items: flex-end;
  justify-content: center;
  min-height: 3.875rem;
  padding-top: 1.5rem;
  animation: ${nudge} 1.8s ease-in-out infinite;

  svg {
    width: 1.5rem;
    height: 2.375rem;
  }
`;

const PhotoNote = styled.div`
  padding: 1.5rem 2.25rem 4.5rem;
  background-color: var(--paper);
`;

const Polaroid = styled.figure`
  position: relative;
  max-width: 19rem;
  margin: 0 auto;
  padding: 0.75rem 0.75rem 0;
  border: 2px solid var(--ink);
  border-radius: 3px;
  background-color: #fff;
  rotate: -2.5deg;
`;

const Tape = styled.span`
  position: absolute;
  top: -0.875rem;
  left: 50%;
  z-index: 1;
  width: 5.5rem;
  height: 1.625rem;
  background-color: rgba(255, 224, 102, 0.82);
  rotate: 3deg;
  translate: -50% 0;
`;

const PhotoFrame = styled.div`
  position: relative;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background-color: var(--ivory);
`;

const Caption = styled.figcaption`
  padding: 0.75rem 0 0.875rem;
  font-family: var(--font-display);
  font-size: 1.1875rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-align: center;
  color: var(--ink);

  i {
    margin-left: 0.25rem;
    font-style: normal;
    background: linear-gradient(transparent 55%, var(--accent-soft) 55%);
  }
`;

export default HeroDoodle;
