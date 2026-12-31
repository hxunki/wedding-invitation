'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import Image from 'next/image';
import { weddingConfig } from '../../config/wedding-config';
import { readGuest } from '../../lib/guest';
import { heroData } from './shared';
import { weddingText as TEXT } from '../../config/wedding-text';
import { fill, fillNodes } from '../../lib/text';

/*
 * 7안 첫 화면 — 배송 조회
 * 택배 조회 화면처럼 보인다. 두 사람의 이야기가 배송 단계가 된다.
 * 첫 만남·연애·프러포즈 날짜는 설정 파일(wedding-config.ts)의 story 에서 가져온다.
 */

const DAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const pad = (value: number) => String(value).padStart(2, '0');
const STEPS = TEXT.delivery.steps;

const HeroDelivery = () => {
  const hero = heroData();
  const { year, month, day, hour, minute } = weddingConfig.date;
  const { story, venue } = weddingConfig;
  const weekday = DAYS[new Date(year, month - 1, day).getDay()];
  const address = venue.address.split('\n')[0];

  // 받는 분 이름은 브라우저에서만 알 수 있어 화면이 뜬 뒤에 채운다
  const [guest, setGuest] = useState<string | null>(null);
  useEffect(() => setGuest(readGuest()), []);

  const when = (at: { year: number; month: number }) => `${at.year}. ${pad(at.month)}`;

  const history = [
    { title: TEXT.delivery.arrivedTitle, note: TEXT.delivery.arrivedNote, when: TEXT.delivery.arrivedWhen },
    { title: TEXT.delivery.proposalTitle, note: TEXT.delivery.proposalNote, when: when(story.proposal) },
    { title: TEXT.delivery.datingTitle, note: TEXT.delivery.datingNote, when: when(story.dating) },
    { title: TEXT.delivery.firstMetTitle, note: TEXT.delivery.firstMetNote, when: when(story.firstMet) },
  ];

  return (
    <Shell>
      <Nav>{TEXT.delivery.nav}</Nav>

      <Head>
        <small>
          {TEXT.delivery.tracking} {year}-{pad(month)}
          {pad(day)}-{pad(hour)}
          {pad(minute)}
        </small>
        <h1>{fillNodes(TEXT.delivery.headline, { 강조: <em>{TEXT.delivery.headlineEm}</em> })}</h1>
        <p>
          {fill(TEXT.delivery.arrival, { 월: month, 일: day, 요일: weekday, 시각: `${hour}:${pad(minute)}` })}
        </p>
      </Head>

      <Card>
        <Steps>
          <Rail>
            <i />
          </Rail>
          {STEPS.map((step, index) => (
            <Step key={step} $done={index < 3} $last={index === 3}>
              <span />
              <b>{step}</b>
            </Step>
          ))}
        </Steps>
      </Card>

      <Card>
        <Item>
          <Thumb>
            <Image
              src={hero.image}
              alt="웨딩 메인 사진"
              fill
              priority
              sizes="96px"
              style={{ objectFit: 'cover', objectPosition: '58% 70%' }}
            />
          </Thumb>
          <div>
            <b>
              {hero.groom} ♥ {hero.bride}
            </b>
            <span>{fill(TEXT.delivery.to, { 이름: guest ?? TEXT.common.dear })}</span>
            <span>{fill(TEXT.delivery.destination, { 장소: venue.name })}</span>
            <span>{address}</span>
          </div>
        </Item>
      </Card>

      <Card>
        <CardTitle>{TEXT.delivery.historyTitle}</CardTitle>
        <History>
          {history.map((row, index) => (
            <li key={row.title} data-now={index === 0}>
              <i />
              <div>
                <b>{row.title}</b>
                <span>{row.note}</span>
              </div>
              <time>{row.when}</time>
            </li>
          ))}
        </History>
      </Card>
    </Shell>
  );
};

const ROSE = '#f0426b';
const INK = '#17171c';
const SOFT = '#6f7480';

const Shell = styled.section`
  padding: env(safe-area-inset-top, 0px) 1rem 0;
  color: ${INK};
  line-height: 1.5;
`;

const Nav = styled.header`
  display: grid;
  place-items: center;
  height: 3.25rem;
  font-size: 1.0625rem;
  font-weight: 650;
`;

const Head = styled.div`
  padding: 1rem 0.5rem 1.375rem;

  small {
    font-size: 0.75rem;
    font-weight: 550;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.02em;
    color: ${SOFT};
  }

  h1 {
    margin-top: 0.5rem;
    font-size: 1.875rem;
    font-weight: 780;
    letter-spacing: -0.04em;
    line-height: 1.28;
  }

  em {
    font-style: normal;
    color: ${ROSE};
  }

  p {
    margin-top: 0.5rem;
    font-size: 0.9375rem;
    font-weight: 550;
    color: ${SOFT};
  }
`;

const Card = styled.div`
  margin-bottom: 0.625rem;
  padding: 1.125rem;
  border-radius: 1.25rem;
  background-color: #ffffff;
`;

const Steps = styled.div`
  position: relative;
  display: flex;
  justify-content: space-between;
  padding: 0 0.25rem;
`;

const Rail = styled.div`
  position: absolute;
  top: 0.5rem;
  right: 1.75rem;
  left: 1.75rem;
  height: 0.1875rem;
  border-radius: 999px;
  background-color: #e4e6eb;

  i {
    position: absolute;
    inset: 0 15% 0 0;
    border-radius: 999px;
    background-color: ${ROSE};
  }

  /* 지금 오고 있는 곳 */
  i::after {
    content: '♥';
    position: absolute;
    top: 50%;
    right: -0.6875rem;
    display: grid;
    place-items: center;
    width: 1.375rem;
    height: 1.375rem;
    border-radius: 50%;
    background-color: ${ROSE};
    box-shadow: 0 0 0 0.25rem rgba(240, 66, 107, 0.18);
    color: #ffffff;
    font-size: 0.6875rem;
    font-style: normal;
    line-height: 1;
    transform: translateY(-50%);
  }
`;

const Step = styled.div<{ $done: boolean; $last: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 3rem;

  span {
    box-sizing: border-box;
    width: 1.1875rem;
    height: 1.1875rem;
    border: 0.1875rem solid ${({ $done }) => ($done ? ROSE : '#d5d8de')};
    border-radius: 50%;
    background-color: ${({ $done }) => ($done ? ROSE : '#ffffff')};
  }

  b {
    margin-top: 0.5625rem;
    font-size: 0.8125rem;
    font-weight: ${({ $last }) => ($last ? 750 : 550)};
    white-space: nowrap;
  }
`;

const Item = styled.div`
  display: flex;
  gap: 0.875rem;

  div:last-child {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-width: 0;
  }

  b {
    margin-bottom: 0.25rem;
    font-size: 1.0625rem;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  span {
    font-size: 0.8125rem;
    line-height: 1.55;
    color: ${SOFT};
  }
`;

const Thumb = styled.div`
  position: relative;
  flex: 0 0 5.25rem;
  height: 5.25rem;
  overflow: hidden;
  border-radius: 0.875rem;
`;

const CardTitle = styled.h2`
  margin-bottom: 0.875rem;
  font-size: 0.9375rem;
  font-weight: 700;
`;

const History = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    position: relative;
    display: flex;
    gap: 0.75rem;
    padding-bottom: 1.125rem;
  }

  li:last-child {
    padding-bottom: 0;
  }

  /* 점과 점을 잇는 세로선 */
  li:not(:last-child)::before {
    content: '';
    position: absolute;
    top: 1rem;
    bottom: -0.25rem;
    left: 0.3125rem;
    width: 0.125rem;
    background-color: #e4e6eb;
  }

  i {
    position: relative;
    flex: 0 0 0.75rem;
    height: 0.75rem;
    margin-top: 0.3125rem;
    border-radius: 50%;
    background-color: #cfd3da;
  }

  li[data-now='true'] i {
    background-color: ${ROSE};
    box-shadow: 0 0 0 0.25rem rgba(240, 66, 107, 0.18);
  }

  div {
    flex: 1;
  }

  b {
    display: block;
    font-size: 0.9375rem;
    font-weight: 650;
  }

  li[data-now='true'] b {
    color: ${ROSE};
  }

  span,
  time {
    font-size: 0.8125rem;
    color: ${SOFT};
  }

  time {
    font-variant-numeric: tabular-nums;
  }
`;

export default HeroDelivery;
