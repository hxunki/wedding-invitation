'use client';

import { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import Image from 'next/image';
import { weddingConfig } from '../../config/wedding-config';
import { readGuest } from '../../lib/guest';
import { heroData } from './shared';
import { weddingText as TEXT } from '../../config/wedding-text';
import { fill } from '../../lib/text';

/*
 * 8안 첫 화면 — 영수증
 * 검은 바탕에 흰 영수증이 위에서 찍혀 나온다. 사진은 영수증 사진기처럼 흑백으로 들어간다.
 * 아래 구역들이 같은 너비로 이어져서 청첩장 전체가 긴 영수증 한 장이 된다.
 * 연애 일수는 설정 파일(wedding-config.ts)의 story.dating 부터 예식일까지 센 값이다.
 */

const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const pad = (value: number) => String(value).padStart(2, '0');

const HeroReceipt = () => {
  const hero = heroData();
  const { year, month, day, hour, minute } = weddingConfig.date;
  const { dating } = weddingConfig.story;
  const weekday = DAYS[new Date(year, month - 1, day).getDay()];

  const datingDays = Math.max(
    0,
    Math.round((Date.UTC(year, month - 1, day) - Date.UTC(dating.year, dating.month - 1, dating.day)) / 86400000)
  );

  const items = [
    TEXT.receipt.firstMet,
    { ...TEXT.receipt.dating, count: fill(TEXT.receipt.dating.count, { 일수: datingDays.toLocaleString('ko-KR') }) },
    TEXT.receipt.proposal,
    TEXT.receipt.wedding,
  ];

  // 받는 분 이름은 브라우저에서만 알 수 있어 화면이 뜬 뒤에 채운다
  const [guest, setGuest] = useState<string | null>(null);
  useEffect(() => setGuest(readGuest()), []);

  return (
    <Shell>
      <Slot aria-hidden="true" />
      <Paper>
        <Brand>{TEXT.receipt.brand}</Brand>
        <Names>
          {hero.groom} ♥ {hero.bride}
        </Names>
        <Serial>
          {TEXT.receipt.serial} {year}
          {pad(month)}
          {pad(day)}-{pad(hour)}
          {pad(minute)}
        </Serial>

        <Photo>
          <Image
            src={hero.image}
            alt="웨딩 메인 사진"
            fill
            priority
            sizes="360px"
            quality={90}
            style={{ objectFit: 'cover', objectPosition: '60% 76%' }}
          />
        </Photo>

        <Info>
          <dt>{TEXT.receipt.when}</dt>
          <dd>
            {year}. {pad(month)}. {pad(day)} ({weekday}) {hour}:{pad(minute)}
          </dd>
          <dt>{TEXT.receipt.where}</dt>
          <dd>{weddingConfig.venue.name}</dd>
          <dt>{TEXT.receipt.to}</dt>
          <dd>{fill(TEXT.receipt.toName, { 이름: guest ?? TEXT.common.dear })}</dd>
        </Info>

        <Rule />

        <Table>
          <thead>
            <tr>
              <th>{TEXT.receipt.columnItem}</th>
              <th>{TEXT.receipt.columnCount}</th>
              <th>{TEXT.receipt.columnPrice}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.name}>
                <td>{item.name}</td>
                <td>{item.count}</td>
                <td>{item.price}</td>
              </tr>
            ))}
          </tbody>
        </Table>

        <Rule />

        <Total>
          <span>{TEXT.receipt.total}</span>
          <b>{TEXT.receipt.totalValue}</b>
        </Total>
        <Pay>
          <span>{TEXT.receipt.payLabel}</span>
          <span>{TEXT.receipt.payValue}</span>
        </Pay>
      </Paper>
    </Shell>
  );
};

const print = keyframes`
  from { transform: translateY(-70%); }
  to { transform: translateY(0); }
`;

const INK = '#141416';

const Shell = styled.section`
  position: relative;
  overflow: hidden;
  color: ${INK};
  line-height: 1.5;
`;

/* 영수증이 나오는 틈 */
const Slot = styled.div`
  position: relative;
  z-index: 1;
  height: calc(1.375rem + env(safe-area-inset-top, 0px));
  background: linear-gradient(180deg, #0b0b0d 0%, #0b0b0d 62%, #232327 100%);
  box-shadow: 0 0.375rem 0.875rem rgba(0, 0, 0, 0.55);
`;

/* 너비와 안쪽 여백은 아래 구역들(src/components/ui.tsx 의 Section)과 같아야 한 장으로 이어진다 */
const Paper = styled.div`
  width: min(88%, 22rem);
  margin: 0 auto;
  padding: 1.5rem 1.125rem 1.75rem;
  background-color: #fbfbfc;
  font-variant-numeric: tabular-nums;
  animation: ${print} 1.6s steps(18) both;
`;

const Brand = styled.p`
  font-size: 0.6875rem;
  font-weight: 650;
  letter-spacing: 0.32em;
  margin-right: -0.32em;
  text-align: center;
`;

const Names = styled.h1`
  margin-top: 0.375rem;
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.3;
  text-align: center;
`;

const Serial = styled.p`
  margin-top: 0.1875rem;
  font-size: 0.6875rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-align: center;
  opacity: 0.6;
`;

const Photo = styled.div`
  position: relative;
  margin-top: 0.875rem;
  aspect-ratio: 4 / 3;
  overflow: hidden;

  img {
    filter: grayscale(1) contrast(1.3) brightness(1.06);
  }

  /* 감열지에 찍힌 듯한 잔 점 */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(251, 251, 252, 0.42) 0.55px, transparent 0.8px);
    background-size: 3px 3px;
  }
`;

const Rule = styled.hr`
  margin: 0.75rem 0;
  border: 0;
  border-top: 1.5px dashed rgba(20, 20, 22, 0.55);
`;

const Info = styled.dl`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.25rem 1rem;
  margin: 0.875rem 0 0;
  font-size: 0.8125rem;

  dt {
    font-weight: 500;
    opacity: 0.62;
  }

  dd {
    margin: 0;
    font-weight: 650;
    text-align: right;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8125rem;

  th {
    padding-bottom: 0.3125rem;
    font-size: 0.6875rem;
    font-weight: 500;
    opacity: 0.62;
  }

  td {
    padding: 0.1875rem 0;
    font-weight: 600;
  }

  th:first-child,
  td:first-child {
    text-align: left;
  }

  th:nth-child(2),
  td:nth-child(2) {
    text-align: right;
  }

  th:last-child,
  td:last-child {
    width: 4.25rem;
    text-align: right;
  }
`;

const Total = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;

  span {
    font-size: 0.9375rem;
    font-weight: 700;
  }

  b {
    font-size: 1.875rem;
    font-weight: 850;
    letter-spacing: -0.03em;
    line-height: 1.1;
  }
`;

const Pay = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
  opacity: 0.7;
`;

export default HeroReceipt;
