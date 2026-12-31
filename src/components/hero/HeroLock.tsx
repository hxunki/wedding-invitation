'use client';

import { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import { readGuest } from '../../lib/guest';
import { AppIcon } from '../lock/art';
import { heroData, rise } from './shared';
import { weddingText as TEXT } from '../../config/wedding-text';
import { fill, lines } from '../../lib/text';

/*
 * 잠금화면 (3안)
 * 휴대폰 잠금화면처럼 보이는 첫 화면.
 *   - 큰 시계는 지금 시각이 아니라 예식 시각이다
 *   - 알림 두 개가 누가·언제·어디서를 알려 준다
 *     (알림을 더 쌓으면 사진 속 사람이 가려져서 두 개만 둔다)
 *   - 주소 끝에 ?to=이름 을 붙여 보내면 첫 알림이 그 이름을 부른다
 * 배경 사진은 이 파일이 아니라 LockWall(src/components/lock/art.tsx)이 그린다.
 * 위로 밀면 사진이 흐려지고 그 위로 각 구역이 카드로 올라온다.
 */

const KOREAN_DAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const pad = (value: number) => String(value).padStart(2, '0');

/*
 * 큰 시계를 어떻게 적을지.
 *   false  2:30 + 어깨에 작은 PM
 *   true   14:30 (24시간 표기, AM·PM 없음)
 */
const CLOCK_24H = true;

const HeroLock = () => {
  const hero = heroData();
  const { year, month, day, hour, minute } = weddingConfig.date;
  const weekday = KOREAN_DAYS[new Date(year, month - 1, day).getDay()];
  const half = hour < 12 ? TEXT.common.am : TEXT.common.pm;
  const clock = `${hour % 12 || 12}:${pad(minute)}`;

  // 받는 분 이름과 남은 날 수는 브라우저에서만 알 수 있어 화면이 뜬 뒤에 채운다
  const [guest, setGuest] = useState<string | null>(null);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  useEffect(() => {
    setGuest(readGuest());
    // 아래 달력 구역의 "○일 남았습니다"와 같은 방식으로 센다 (예식 시각까지 남은 시간의 날 수)
    const left = new Date(year, month - 1, day, hour, minute).getTime() - Date.now();
    setDaysLeft(Math.floor(left / 86400000));
  }, [year, month, day, hour, minute]);

  const dday = daysLeft === null || daysLeft < 0 ? '' : daysLeft === 0 ? TEXT.lock.today : fill(TEXT.lock.dday, { 남은날: daysLeft });

  // "위로 밀어" 글자를 눌러도 다음 구역으로 내려간다
  const openInvitation = () => window.scrollTo({ top: window.innerHeight * 0.92, behavior: 'smooth' });

  return (
    <Shell>
      <Top>
        <Lock viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 10V7.5a5 5 0 0 1 10 0V10h.5A2.5 2.5 0 0 1 20 12.5v6A2.5 2.5 0 0 1 17.5 21h-11A2.5 2.5 0 0 1 4 18.5v-6A2.5 2.5 0 0 1 6.5 10H7zm2 0h6V7.5a3 3 0 0 0-6 0V10z" />
        </Lock>
        <Today>
          {year}년 {month}월 {day}일 {weekday}
        </Today>
        <Clock aria-label={`예식 시각 ${half} ${clock}`}>
          {CLOCK_24H ? `${hour}:${pad(minute)}` : clock}
          {/* 2:30 만 있으면 새벽인지 낮인지 알 수 없어서 숫자 어깨에 AM·PM을 작게 붙인다 */}
          {!CLOCK_24H && <small>{hour < 12 ? 'AM' : 'PM'}</small>}
        </Clock>
      </Top>

      <Stack>
        <Note $delay={0.5}>
          <AppIcon name="heart" />
          <div>
            <NoteHead>
              <b>
                {hero.groom} ♥ {hero.bride}
              </b>
              <span>{TEXT.lock.now}</span>
            </NoteHead>
            <NoteBody>
              {lines(guest ? fill(TEXT.lock.messageTo, { 이름: guest }) : TEXT.lock.messageDefault)}
            </NoteBody>
          </div>
        </Note>

        <Note $delay={0.7}>
          <AppIcon name="calendar" />
          <div>
            <NoteHead>
              <b>{fill(TEXT.lock.event, { 장소: hero.venue })}</b>
              <span>{dday}</span>
            </NoteHead>
            <NoteBody>
              {year}년 {month}월 {day}일 {weekday} {half} {clock}
            </NoteBody>
          </div>
        </Note>
      </Stack>

      <Open type="button" onClick={openInvitation}>
        <Chevron viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 15l7-7 7 7" />
        </Chevron>
        {TEXT.lock.open}
        <i aria-hidden="true" />
      </Open>
    </Shell>
  );
};

const Shell = styled.section`
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100svh;
  min-height: 35rem;
  color: #fff;
`;

const Top = styled.div`
  padding-top: calc(3.25rem + env(safe-area-inset-top, 0px));
  text-align: center;
  text-shadow: 0 1px 18px rgba(0, 0, 0, 0.25);
  ${rise(0.1, 1)}

  @media (max-height: 700px) {
    padding-top: calc(2rem + env(safe-area-inset-top, 0px));
  }
`;

const Lock = styled.svg`
  width: 1.125rem;
  height: 1.125rem;
  fill: currentColor;
  opacity: 0.9;
`;

const Today = styled.p`
  margin-top: 0.75rem;
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.4;
  opacity: 0.94;
`;

const Clock = styled.h1`
  position: relative;
  display: inline-block;
  font-size: 6.5rem;
  font-weight: 650;
  line-height: 1.02;
  letter-spacing: -0.035em;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.94);

  /* 숫자는 가운데에 두고, 글자만 오른쪽 어깨에 얹는다 */
  small {
    position: absolute;
    top: 0.2em;
    left: calc(100% + 0.375rem);
    font-size: 1.375rem;
    font-weight: 650;
    letter-spacing: 0.02em;
    line-height: 1;
  }

  @media (max-height: 700px) {
    font-size: 5.25rem;

    small {
      font-size: 1.125rem;
    }
  }
`;

const Stack = styled.div`
  display: grid;
  gap: 0.5rem;
  margin-top: auto;
  padding: 0 0.75rem;
`;

/* 알림 카드: 뒤의 사진이 비치는 반투명 유리 */
const Note = styled.div<{ $delay: number }>`
  display: grid;
  grid-template-columns: 2.375rem 1fr;
  align-items: center;
  gap: 0.75rem;
  padding: 0.8125rem 0.875rem;
  border-radius: 1.375rem;
  background-color: rgba(246, 246, 246, 0.72);
  -webkit-backdrop-filter: blur(28px) saturate(170%);
  backdrop-filter: blur(28px) saturate(170%);
  color: #0c0c0d;
  ${(props) => rise(props.$delay, 0.9)}
`;

const NoteHead = styled.p`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  line-height: 1.4;

  b {
    font-size: 0.9375rem;
    font-weight: 650;
    letter-spacing: -0.01em;
  }

  span {
    flex-shrink: 0;
    font-size: 0.8125rem;
    color: rgba(12, 12, 13, 0.5);
  }
`;

const NoteBody = styled.p`
  margin-top: 0.125rem;
  font-size: 0.9375rem;
  font-weight: 400;
  line-height: 1.35;
  letter-spacing: -0.01em;
`;

const nudge = keyframes`
  0%, 100% { transform: translateY(0); opacity: 0.6; }
  50% { transform: translateY(-0.25rem); opacity: 1; }
`;

const Open = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.25rem 0 calc(0.5rem + env(safe-area-inset-bottom, 0px));
  border: 0;
  background: none;
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.9);
  cursor: pointer;

  /* 화면 맨 아래의 가로 막대 */
  i {
    width: 8.5rem;
    height: 0.3125rem;
    margin-top: 1rem;
    border-radius: 999px;
    background-color: rgba(255, 255, 255, 0.92);
  }

  @media (max-height: 700px) {
    padding-top: 0.875rem;
  }
`;

const Chevron = styled.svg`
  width: 1.125rem;
  height: 1.125rem;
  margin-bottom: 0.125rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  animation: ${nudge} 1.8s ease-in-out infinite;
`;

export default HeroLock;
