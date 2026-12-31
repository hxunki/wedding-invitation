'use client';

import { useEffect, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import Image from 'next/image';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { readGuest } from '../../lib/guest';
import { heroData, rise } from './shared';
import { weddingText as TEXT } from '../../config/wedding-text';
import { fill } from '../../lib/text';

const FPS = 24;
const RUNTIME_SECONDS = 12;

/** 스크롤 진행도(0~1) → 영상 타임코드 00:00:SS:FF */
const toTimecode = (progress: number) => {
  const frames = Math.round(Math.min(Math.max(progress, 0), 1) * RUNTIME_SECONDS * FPS);
  const two = (value: number) => String(value).padStart(2, '0');
  return `00:00:${two(Math.floor(frames / FPS))}:${two(frames % FPS)}`;
};

/*
 * 스크롤 필름 (확정안)
 * 화면을 내리는 동작이 곧 영화 재생이다.
 *   시작  검은 화면에 받는 분을 부르는 자막 ("김민수 님께")
 *         주소 끝에 ?to=이름 을 붙여 보내면 그 이름이 뜨고, 없으면 "소중한 분께"가 뜬다
 *         (이름을 넣은 주소는 /links 페이지에서 만든다)
 *   1막  사진 위에 제목 자막
 *   2막  사진이 천천히 다가오며 어두워지고, 두 사람의 이름이 떠오른다
 *   끝   완전히 어두워지며 본문으로 이어진다
 * (사진은 화면에 붙어 있고, 바깥 틀의 높이만큼 스크롤하는 동안 장면이 진행된다)
 */
/* 받는 분을 부르는 자막이 떠 있는 시간(초) */
const INTRO_SECONDS = 3.8;
/* 주소에 이름이 없을 때 부르는 말 */
const DEFAULT_DEAR = TEXT.common.dear;
/* 주소에 이름이 없을 때 위쪽 띠 왼쪽에 적는 말 (이름이 있으면 "To. 김민수 님") */
const DEFAULT_CAPTION = TEXT.film.topDefault;

const HeroFilm = () => {
  const hero = heroData();
  // 받는 분 이름. 주소는 브라우저에서만 알 수 있어서 화면이 뜬 뒤에 읽는다
  const [guest, setGuest] = useState<string | null>(null);
  const track = useRef<HTMLDivElement>(null);
  // 시작 자막: wait(화면이 준비되기 전, 검은 화면만) → play(자막) → leave(걷히는 중) → done
  const [intro, setIntro] = useState<'wait' | 'play' | 'leave' | 'done'>('wait');

  useEffect(() => {
    setGuest(readGuest());
    setIntro('play');
    const leave = setTimeout(() => setIntro('leave'), INTRO_SECONDS * 1000);
    const done = setTimeout(() => setIntro('done'), INTRO_SECONDS * 1000 + 1300);
    return () => {
      clearTimeout(leave);
      clearTimeout(done);
    };
  }, []);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const [timecode, setTimecode] = useState(toTimecode(0));

  useMotionValueEvent(scrollYProgress, 'change', (value) => setTimecode(toTimecode(value)));

  const photoScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.24]);
  const dim = useTransform(scrollYProgress, [0, 0.3, 0.55, 0.9, 1], [0, 0, 0.66, 0.7, 1]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.16, 0.32], [1, 1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.32], [0, -36]);
  const creditOpacity = useTransform(scrollYProgress, [0.4, 0.56, 0.88, 0.98], [0, 1, 1, 0]);
  const creditY = useTransform(scrollYProgress, [0.4, 0.56], [28, 0]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);

  return (
    <Track ref={track}>
      <Stage>
        <Photo style={{ scale: photoScale }}>
          <Image
            src={hero.image}
            alt="웨딩 메인 사진"
            fill
            priority
            sizes="(max-width: 430px) 100vw, 430px"
            quality={90}
            style={{ objectFit: 'cover', objectPosition: 'center 45%' }}
          />
        </Photo>
        <TopShade aria-hidden="true" />
        <Dim style={{ opacity: dim }} aria-hidden="true" />
        <Grain aria-hidden="true" />

        {/* 1막: 제목 자막 */}
        <TitleCard style={{ opacity: titleOpacity, y: titleY }}>
          <Presents>{TEXT.film.presents}</Presents>
          <Title>{hero.title}</Title>
          <TitleDate>{hero.digits}</TitleDate>
        </TitleCard>

        {/* 2막: 출연 자막 */}
        <CreditCard style={{ opacity: creditOpacity, y: creditY }}>
          <small>{TEXT.film.starring}</small>
          <p>{hero.groom}</p>
          <i aria-hidden="true">&amp;</i>
          <p>{hero.bride}</p>
          <hr />
          <span>{hero.dateText}</span>
          <span>{hero.venue}</span>
        </CreditCard>

        {/* 위아래 검은 띠 (영화 화면 비율) */}
        <Bar $position="top">
          <span>{guest ? fill(TEXT.film.topTo, { 이름: guest }) : DEFAULT_CAPTION}</span>
          <span aria-hidden="true">{timecode}</span>
        </Bar>
        <Bar $position="bottom">
          <span>
            {hero.groom} × {hero.bride}
          </span>
          <span>{hero.weekday} {hero.shortDigits}</span>
        </Bar>

        <Cue style={{ opacity: cueOpacity }} aria-hidden="true">
          <span>{TEXT.film.scroll}</span>
          <i />
        </Cue>

        {/* 영화가 시작되기 전, 받는 분을 부르는 자막 */}
        {intro !== 'done' && (
          <Intro $leaving={intro === 'leave'}>
            {/* 이름은 화면이 준비된 뒤에 그린다 (그 전에 "소중한 분"이 잠깐 비치지 않도록) */}
            {intro !== 'wait' && (
              <>
                <small>{TEXT.film.introSmall}</small>
                <strong>{guest ? fill(TEXT.film.introTo, { 이름: guest }) : fill(TEXT.film.introDefault, { 부르는말: DEFAULT_DEAR })}</strong>
                <hr />
                <span>{TEXT.film.introLine}</span>
              </>
            )}
          </Intro>
        )}
      </Stage>
    </Track>
  );
};

const grainShift = keyframes`
  0% { transform: translate(0, 0); }
  25% { transform: translate(-3%, 2%); }
  50% { transform: translate(2%, -3%); }
  75% { transform: translate(-2%, -2%); }
  100% { transform: translate(3%, 3%); }
`;

const drop = keyframes`
  0% { transform: translateY(-100%); }
  60%, 100% { transform: translateY(100%); }
`;

/* 이 높이만큼 스크롤하는 동안 장면이 진행된다 */
const Track = styled.div`
  position: relative;
  height: 260vh;
  height: 260svh;
  background-color: var(--paper);
`;

const Stage = styled.div`
  position: sticky;
  top: 0;
  width: 100%;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
  background-color: #0b0b0c;
  color: #fff;
  text-align: center;
`;

const Photo = styled(motion.div)`
  position: absolute;
  inset: 0;
  will-change: transform;

  img {
    filter: saturate(0.88) contrast(1.04);
  }
`;

/* 제목이 놓이는 위쪽을 살짝 어둡게 */
const TopShade = styled.span`
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.62) 0%, rgba(0, 0, 0, 0.28) 28%, rgba(0, 0, 0, 0) 52%),
    radial-gradient(120% 80% at 50% 50%, rgba(0, 0, 0, 0) 55%, rgba(0, 0, 0, 0.4) 100%);
`;

const Dim = styled(motion.span)`
  position: absolute;
  inset: 0;
  background-color: #0b0b0c;
`;

/* 필름 입자 */
const Grain = styled.span`
  position: absolute;
  inset: -10%;
  opacity: 0.16;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  animation: ${grainShift} 0.9s steps(4) infinite;
  pointer-events: none;
`;

const TitleCard = styled(motion.div)`
  position: absolute;
  top: 17%;
  left: 0;
  right: 0;
  padding: 0 1.5rem;

  /* 받는 분을 부르는 자막이 걷힌 뒤에 제목이 떠오르도록 늦춘다 */
  > p:first-child {
    animation-delay: ${INTRO_SECONDS + 0.5}s;
  }

  > h1 {
    animation-delay: ${INTRO_SECONDS + 0.75}s;
  }

  > p:last-child {
    animation-delay: ${INTRO_SECONDS + 1.1}s;
  }
`;

const Intro = styled.div<{ $leaving: boolean }>`
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 1.5rem;
  background-color: #000;
  opacity: ${(props) => (props.$leaving ? 0 : 1)};
  transition: opacity 1.2s ease;
  pointer-events: none;

  small {
    font-family: var(--font-display);
    font-style: italic;
    font-size: 1.125rem;
    letter-spacing: 0.08em;
    color: rgba(255, 255, 255, 0.6);
    ${rise(0.25)}
  }

  strong {
    margin-top: 1.125rem;
    font-size: 1.625rem;
    font-weight: 300;
    letter-spacing: 0.3em;
    text-indent: 0.3em;
    line-height: 1.4;
    ${rise(0.45, 1.2)}
  }

  hr {
    width: 1px;
    height: 2.25rem;
    margin: 1.5rem 0 1.25rem;
    border: none;
    background-color: rgba(255, 255, 255, 0.4);
    ${rise(0.9)}
  }

  span {
    font-size: 0.8125rem;
    font-weight: 300;
    letter-spacing: 0.14em;
    color: rgba(255, 255, 255, 0.78);
    ${rise(1.1)}
  }
`;

const Presents = styled.p`
  font-size: 0.625rem;
  font-weight: 500;
  letter-spacing: 0.42em;
  text-indent: 0.42em;
  text-transform: uppercase;
  opacity: 0;
  ${rise(0.3)}
  color: rgba(255, 255, 255, 0.78);
`;

const Title = styled.h1`
  margin-top: 1rem;
  font-family: var(--font-display);
  font-weight: 300;
  font-size: clamp(1.875rem, 9.4vw, 2.625rem);
  line-height: 1.15;
  letter-spacing: 0.2em;
  text-indent: 0.2em;
  text-transform: uppercase;
  ${rise(0.55, 1.6)}
`;

const TitleDate = styled.p`
  display: inline-block;
  margin-top: 1.125rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.45);
  font-size: 0.6875rem;
  font-weight: 400;
  letter-spacing: 0.4em;
  text-indent: 0.4em;
  ${rise(0.9)}
`;

const CreditCard = styled(motion.div)`
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 1.5rem;
  translate: 0 -50%;

  small {
    margin-bottom: 1.25rem;
    font-size: 0.625rem;
    font-weight: 500;
    letter-spacing: 0.42em;
    text-indent: 0.42em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.55);
  }

  p {
    font-size: 1.625rem;
    font-weight: 300;
    letter-spacing: 0.34em;
    text-indent: 0.34em;
    line-height: 1.3;
  }

  i {
    margin: 0.375rem 0;
    font-family: var(--font-display);
    font-style: italic;
    font-size: 1.25rem;
    color: rgba(255, 255, 255, 0.6);
  }

  hr {
    width: 1px;
    height: 2.25rem;
    margin: 1.5rem 0 1.25rem;
    border: none;
    background-color: rgba(255, 255, 255, 0.4);
  }

  span {
    font-size: 0.8125rem;
    font-weight: 300;
    letter-spacing: 0.08em;
    line-height: 1.8;
    color: rgba(255, 255, 255, 0.82);
  }

  span:last-child {
    font-size: 0.6875rem;
    font-weight: 500;
    letter-spacing: 0.3em;
    text-indent: 0.3em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.6);
  }
`;

const Bar = styled.div<{ $position: 'top' | 'bottom' }>`
  position: absolute;
  left: 0;
  right: 0;
  ${(props) => props.$position}: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: max(3rem, 7svh);
  padding: 0 1.25rem;
  background-color: #000;
  font-size: 0.625rem;
  font-weight: 500;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.62);
`;

const Cue = styled(motion.div)`
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(max(3rem, 7svh) + 1.25rem);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.625rem;
  font-size: 0.5625rem;
  font-weight: 500;
  letter-spacing: 0.4em;
  text-indent: 0.4em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.8);

  i {
    position: relative;
    width: 1px;
    height: 2.25rem;
    overflow: hidden;
    background-color: rgba(255, 255, 255, 0.25);
  }

  i::after {
    content: '';
    position: absolute;
    inset: 0;
    background-color: #fff;
    animation: ${drop} 2.2s cubic-bezier(0.65, 0, 0.35, 1) infinite;
  }
`;

export default HeroFilm;
