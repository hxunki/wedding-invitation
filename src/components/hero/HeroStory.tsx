'use client';

import { openRsvp } from '../../lib/rsvp';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import Image from 'next/image';
import { weddingConfig } from '../../config/wedding-config';
import { shareableUrl } from '../../lib/guest';
import { useStory } from '../story/StoryPager';
import { copyText, useToast } from '../ui';
import { heroData } from './shared';
import { weddingText as TEXT } from '../../config/wedding-text';
import { lines } from '../../lib/text';

/*
 * 5안 첫 장 — 스토리
 * 사진이 화면을 가득 채우고, 그 위에 인사말과 남은 시간 스티커가 붙어 있다.
 * 위쪽 넘김 막대와 이름 줄은 넘김 틀(src/components/story/StoryPager.tsx)이 그린다.
 * 아래 줄: 긴 단추는 참석 회신(없으면 오시는 길) 장으로, 하트는 마음 전하실 곳 장으로, 종이비행기는 공유.
 */

const DAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const pad = (value: number) => String(value).padStart(2, '0');

const HeroStory = () => {
  const hero = heroData();
  const story = useStory();
  const { toast, showToast } = useToast();
  const { year, month, day, hour, minute } = weddingConfig.date;
  const weekday = DAYS[new Date(year, month - 1, day).getDay()];
  const showRsvp = weddingConfig.rsvp?.enabled ?? true;

  // 남은 시간은 브라우저에서만 알 수 있어 화면이 뜬 뒤에 채운다
  const [left, setLeft] = useState<{ d: number; h: number; m: number } | null>(null);

  useEffect(() => {
    const update = () => {
      const gap = Math.max(0, new Date(year, month - 1, day, hour, minute).getTime() - Date.now());
      setLeft({
        d: Math.floor(gap / 86400000),
        h: Math.floor((gap % 86400000) / 3600000),
        m: Math.floor((gap % 3600000) / 60000),
      });
    };
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, [year, month, day, hour, minute]);

  const share = async () => {
    const url = shareableUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title: weddingConfig.meta.title, url });
      } catch {
        // 공유 창을 닫은 경우: 아무것도 하지 않는다
      }
      return;
    }
    showToast((await copyText(url)) ? TEXT.story.linkCopied : TEXT.story.linkCopyFailed);
  };

  return (
    <Shell>
      <Image
        src={hero.image}
        alt="웨딩 메인 사진"
        fill
        priority
        sizes="(max-width: 430px) 100vw, 430px"
        quality={90}
        style={{ objectFit: 'cover', objectPosition: '62% center' }}
      />
      <Shade aria-hidden="true" />

      <Words>
        <Headline>{lines(TEXT.story.headline)}</Headline>
        <Place>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21.5s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
          </svg>
          {weddingConfig.venue.name}
        </Place>

        <Sticker>
          <small>
            {year}. {pad(month)}. {pad(day)} {weekday} {hour}:{pad(minute)}
          </small>
          <Count>
            <div>
              <b>{left ? left.d : '–'}</b>
              <span>{TEXT.story.days}</span>
            </div>
            <div>
              <b>{left ? pad(left.h) : '–'}</b>
              <span>{TEXT.story.hours}</span>
            </div>
            <div>
              <b>{left ? pad(left.m) : '–'}</b>
              <span>{TEXT.story.minutes}</span>
            </div>
          </Count>
        </Sticker>
      </Words>

      <Bottom>
        <Hint>{TEXT.story.hint}</Hint>
        <Reply>
          <button type="button" onClick={() => (showRsvp ? openRsvp() : story.goTo('venue'))} data-wide="true">
            {showRsvp ? TEXT.story.rsvpButton : TEXT.story.venueButton}
          </button>
          <button type="button" onClick={() => story.goTo('account')} aria-label="마음 전하실 곳">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 20.5s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.7a4.3 4.3 0 0 1 7.5 2.7c0 5.5-7.5 10.1-7.5 10.1z" />
            </svg>
          </button>
          <button type="button" onClick={share} aria-label="청첩장 공유하기">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.5 3.5L3.5 10.5l6.5 3 3 6.5zM10 13.5l4.5-4.5" />
            </svg>
          </button>
        </Reply>
      </Bottom>

      {toast}
    </Shell>
  );
};

const Shell = styled.section`
  position: absolute;
  inset: 0;
  overflow: hidden;
  background-color: #101012;
  color: #ffffff;
  line-height: 1.5;
`;

const Shade = styled.div`
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(8, 12, 24, 0.5) 0%, rgba(8, 12, 24, 0.22) 26%, rgba(8, 12, 24, 0) 46%),
    linear-gradient(0deg, rgba(8, 8, 12, 0.66) 0%, rgba(8, 8, 12, 0) 26%);
`;

const Words = styled.div`
  position: absolute;
  top: calc(6.75rem + env(safe-area-inset-top, 0px));
  right: 1.5rem;
  left: 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  /* 키가 작은 화면에서는 위로 조금 당긴다 */
  @media (max-height: 700px) {
    top: calc(5.5rem + env(safe-area-inset-top, 0px));
  }
`;

const Headline = styled.h1`
  font-size: 3.25rem;
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.12;
  text-shadow: 0 2px 22px rgba(0, 20, 60, 0.35);

  @media (max-width: 360px), (max-height: 700px) {
    font-size: 2.75rem;
  }
`;

const Place = styled.p`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-top: 1rem;
  padding: 0.4375rem 0.75rem 0.4375rem 0.5625rem;
  border-radius: 999px;
  background-color: rgba(255, 255, 255, 0.94);
  color: #111113;
  font-size: 0.8125rem;
  font-weight: 650;
  line-height: 1.3;

  svg {
    flex: 0 0 1rem;
    height: 1rem;
    fill: #ff3b5c;
    fill-rule: evenodd;
  }
`;

const Sticker = styled.div`
  margin-top: 1.5rem;
  padding: 0.75rem 0.875rem 0.875rem;
  border-radius: 1rem;
  background-color: #ffffff;
  color: #111113;
  box-shadow: 0 0.75rem 2rem rgba(0, 0, 0, 0.22);
  transform: rotate(-3deg);

  small {
    display: block;
    margin-bottom: 0.5rem;
    font-size: 0.75rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.01em;
  }
`;

const Count = styled.div`
  display: flex;
  gap: 0.375rem;

  div {
    min-width: 3.125rem;
    padding: 0.4375rem 0.5rem 0.375rem;
    border-radius: 0.625rem;
    background-color: #111113;
    color: #ffffff;
    text-align: center;
  }

  b {
    display: block;
    font-size: 1.375rem;
    font-weight: 750;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
    line-height: 1.15;
  }

  span {
    font-size: 0.625rem;
    font-weight: 500;
    opacity: 0.7;
  }
`;

const Bottom = styled.div`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  padding: 0 1rem calc(1.125rem + env(safe-area-inset-bottom, 0px));
`;

const Hint = styled.p`
  margin-bottom: 0.875rem;
  font-size: 0.75rem;
  font-weight: 500;
  text-align: center;
  opacity: 0.88;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.4);
`;

const Reply = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;

  button {
    display: grid;
    flex: 0 0 2.75rem;
    place-items: center;
    height: 2.75rem;
    padding: 0;
    border: 0;
    background: none;
    color: #ffffff;
    cursor: pointer;
  }

  button:active {
    transform: scale(0.94);
  }

  button[data-wide='true'] {
    flex: 1;
    justify-items: start;
    margin-right: 0.375rem;
    padding: 0 1.125rem;
    border: 1.5px solid rgba(255, 255, 255, 0.75);
    border-radius: 999px;
    font-size: 0.875rem;
    font-weight: 500;
  }

  svg {
    width: 1.75rem;
    height: 1.75rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
`;

export default HeroStory;
