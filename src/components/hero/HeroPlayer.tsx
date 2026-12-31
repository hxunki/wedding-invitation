'use client';

import { useState } from 'react';
import styled from 'styled-components';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { weddingConfig } from '../../config/wedding-config';
import { useBgm } from '../../lib/bgm';
import { scrollToSection } from '../design';
import { heroData } from './shared';
import { weddingText as TEXT } from '../../config/wedding-text';

/*
 * 4안 첫 화면 — 음악 플레이어
 * 두 사람 사진이 앨범 표지, 곡 제목이 "우리 결혼합니다".
 *   - 재생 막대는 청첩장을 얼마나 읽었는지를 따라 차오른다.
 *   - 막대 아래 숫자는 곡 길이 대신 예식 날짜와 시각이다.
 *   - 재생 단추를 누르면 (음원이 있을 때) 배경음악이 나오고 가사, 곧 초대 글로 내려간다.
 * 바로 아래에 가사 카드(InvitationSection)가 이어져서 첫 화면 아래쪽에 걸쳐 보인다.
 */

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const pad = (value: number) => String(value).padStart(2, '0');

const HeroPlayer = () => {
  const hero = heroData();
  const { year, month, day, hour, minute } = weddingConfig.date;
  const weekday = DAYS[new Date(year, month - 1, day).getDay()];

  const bgm = useBgm();
  const [liked, setLiked] = useState(true);

  // 읽은 만큼 재생 막대가 차오른다 (맨 위에서도 조금은 차 있게 둔다)
  const { scrollYProgress } = useScroll();
  const played = useTransform(scrollYProgress, (value) => `${4 + value * 96}%`);

  const play = () => {
    if (bgm.available) bgm.toggle();
    // 이미 나오는 음악을 끌 때는 자리를 옮기지 않는다
    if (!bgm.playing) scrollToSection('Invitation');
  };

  return (
    <Shell>
      <Backdrop aria-hidden="true">
        <Ambient>
          <Image src={hero.image} alt="" fill sizes="430px" quality={30} style={{ objectFit: 'cover' }} />
        </Ambient>
        <Tint />
      </Backdrop>

      <Bar>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <BarTitle>
          <small>{TEXT.player.barLabel}</small>
          <b>
            {hero.groom} ♥ {hero.bride}
          </b>
        </BarTitle>
        <i />
      </Bar>

      <Cover>
        <Image
          src={hero.image}
          alt="웨딩 메인 사진"
          fill
          priority
          sizes="(max-width: 430px) 90vw, 380px"
          quality={90}
          style={{ objectFit: 'cover', objectPosition: 'center 82%' }}
        />
      </Cover>

      <Meta>
        <div>
          <Title>{TEXT.player.title}</Title>
          <Artist>
            {hero.groom} · {hero.bride}
          </Artist>
        </div>
        <Like type="button" onClick={() => setLiked(!liked)} aria-pressed={liked} aria-label="좋아요" $on={liked}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 20.5s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.7a4.3 4.3 0 0 1 7.5 2.7c0 5.5-7.5 10.1-7.5 10.1z" />
          </svg>
        </Like>
      </Meta>

      <Progress>
        <Track>
          <motion.i style={{ width: played }} />
        </Track>
        <Times>
          <span>
            {year}. {pad(month)}. {pad(day)} {weekday}
          </span>
          <span>
            {hour}:{pad(minute)}
          </span>
        </Times>
      </Progress>

      <Controls>
        <Side type="button" onClick={() => scrollToSection('Calendar')} aria-label="수록곡 보기">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </Side>
        <Skip type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="처음으로">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5h2.4v14H5zM20 5.6v12.8L9 12z" />
          </svg>
        </Skip>
        <Play type="button" onClick={play} aria-label={bgm.playing ? '일시 정지' : '재생'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {bgm.playing ? <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /> : <path d="M8.5 5.2v13.6L19.5 12z" />}
          </svg>
        </Play>
        <Skip type="button" onClick={() => scrollToSection('Calendar')} aria-label="다음 곡">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M16.6 5H19v14h-2.4zM4 5.6v12.8L15 12z" />
          </svg>
        </Skip>
        <Side type="button" onClick={() => scrollToSection('With Heart')} aria-label="마음 전하실 곳">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M4.5 9.5h15v9a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5zM3.500 6.500h17v3h-17zM12 6.500V20M12 6.500c-1.200-2.700-4.300-3.200-4.300-1.300 0 1.300 2.300 1.300 4.300 1.300zm0 0c1.200-2.700 4.300-3.200 4.300-1.300 0 1.300-2.300 1.300-4.300 1.300z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </svg>
        </Side>
      </Controls>
    </Shell>
  );
};

/* 고정된 부분(위 띠·제목·막대·단추)의 높이와, 첫 화면 아래에 걸쳐 보일 가사 카드의 높이 */
const FIXED = '18.75rem';
const PEEK = '10.5rem';

const Shell = styled.section`
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 0 1.5rem 1.5rem;
  color: #ffffff;

  > * {
    position: relative;
  }
`;

/* 사진을 크게 흐려서 만든 바탕. 첫 화면 높이만큼 깔리고 아래로 갈수록 검정에 섞인다 */
const Backdrop = styled.div`
  && {
    position: absolute;
  }
  top: 0;
  right: 0;
  left: 0;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
`;

const Ambient = styled.div`
  position: absolute;
  inset: 0;
  filter: blur(56px) saturate(1.5);
  transform: scale(1.5);
`;

const Tint = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(12, 12, 14, 0.38) 0%, rgba(12, 12, 14, 0.62) 55%, #0c0c0e 100%);
`;

const Bar = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(1.125rem + env(safe-area-inset-top, 0px)) 0 1.25rem;

  svg,
  i {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

const BarTitle = styled.div`
  text-align: center;
  line-height: 1.3;

  small {
    display: block;
    font-size: 0.6875rem;
    font-weight: 500;
    letter-spacing: 0.04em;
    opacity: 0.7;
  }

  b {
    font-size: 0.8125rem;
    font-weight: 650;
  }
`;

const Cover = styled.div`
  width: min(100%, max(11.5rem, calc(100vh - ${FIXED} - ${PEEK})));
  width: min(100%, max(11.5rem, calc(100svh - ${FIXED} - ${PEEK})));
  margin: 0 auto;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 0.875rem;
  box-shadow: 0 1.5rem 3.5rem rgba(0, 0, 0, 0.5);
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 1.625rem;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 1.5rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  line-height: 1.25;
`;

const Artist = styled.p`
  margin: 0.25rem 0 0;
  font-size: 1rem;
  font-weight: 450;
  line-height: 1.4;
  opacity: 0.72;
`;

const Like = styled.button<{ $on: boolean }>`
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-right: -0.5rem;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  transition: transform 0.2s var(--ease);

  &:active {
    transform: scale(1.25);
  }

  svg {
    width: 1.75rem;
    height: 1.75rem;
    fill: ${({ $on }) => ($on ? '#ff4d6d' : 'none')};
    stroke: ${({ $on }) => ($on ? '#ff4d6d' : '#ffffff')};
    stroke-width: 1.8;
    stroke-linejoin: round;
  }
`;

const Progress = styled.div`
  margin-top: 1rem;
`;

const Track = styled.div`
  position: relative;
  height: 0.25rem;
  border-radius: 999px;
  background-color: rgba(255, 255, 255, 0.24);

  i {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    border-radius: 999px;
    background-color: #ffffff;
  }

  i::after {
    content: '';
    position: absolute;
    top: 50%;
    right: -0.375rem;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    background-color: #ffffff;
    transform: translateY(-50%);
  }
`;

const Times = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
  font-size: 0.75rem;
  font-weight: 550;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  line-height: 1.4;
  opacity: 0.78;
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.625rem;

  button {
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    cursor: pointer;
    transition: transform 0.15s ease;
  }

  button:active {
    transform: scale(0.92);
  }

  svg {
    fill: currentColor;
  }
`;

const Side = styled.button`
  width: 2.75rem;
  height: 2.75rem;
  opacity: 0.74;

  svg {
    width: 1.375rem;
    height: 1.375rem;
  }

  &:first-child {
    margin-left: -0.6875rem;
  }

  &:last-child {
    margin-right: -0.6875rem;
  }
`;

const Skip = styled.button`
  width: 3rem;
  height: 3rem;

  svg {
    width: 2.125rem;
    height: 2.125rem;
  }
`;

const Play = styled.button`
  && {
    width: 4.25rem;
    height: 4.25rem;
    border-radius: 50%;
    background-color: #ffffff;
    color: #0c0c0e;
  }

  svg {
    width: 2rem;
    height: 2rem;
  }
`;

export default HeroPlayer;
