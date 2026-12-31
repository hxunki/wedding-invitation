'use client';

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import { weddingText as TEXT } from '../../config/wedding-text';
import { fill, fillNodes } from '../../lib/text';
import { HeartIcon, Reveal, Section, SectionHeading, SectionTone } from '../ui';

interface DateSectionProps {
  bgColor?: SectionTone;
}

type Weekend = 'sun' | 'sat' | undefined;

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const pad = (value: number) => String(value).padStart(2, '0');

const DateSection = ({ bgColor = 'white' }: DateSectionProps) => {
  const { year, month, day, hour, minute } = weddingConfig.date;

  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);
  const [isWeddingPassed, setIsWeddingPassed] = useState(false);

  // 달력 칸 생성: 첫 주 앞쪽 빈 칸 + 1일부터 말일까지
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const calendarCells: (number | null)[] = [
    ...Array.from({ length: firstDayOfWeek }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  useEffect(() => {
    const calculateTimeLeft = () => {
      const weddingDate = new Date(year, month - 1, day, hour, minute);
      const difference = weddingDate.getTime() - Date.now();

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
        setIsWeddingPassed(false);
      } else {
        setIsWeddingPassed(true);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [year, month, day, hour, minute]);

  const countdownItems = [
    { label: TEXT.date.days, value: timeLeft ? String(timeLeft.days) : '–' },
    { label: TEXT.date.hours, value: timeLeft ? pad(timeLeft.hours) : '–' },
    { label: TEXT.date.minutes, value: timeLeft ? pad(timeLeft.minutes) : '–' },
    { label: TEXT.date.seconds, value: timeLeft ? pad(timeLeft.seconds) : '–' },
  ];

  return (
    <Section $bgColor={bgColor}>
      <SectionHeading eyebrow="Calendar" />

      <Reveal>
        <BigDate>
          {year}. {pad(month)}. {pad(day)}
        </BigDate>
        <DateLine>{weddingConfig.main.date}</DateLine>
      </Reveal>

      <Reveal>
        <CalendarCard>
          <MonthLabel>{MONTHS[month - 1]}</MonthLabel>

          <CalendarGrid>
            {WEEKDAYS.map((name, index) => (
              <DayName key={name} $isWeekend={index === 0 ? 'sun' : index === 6 ? 'sat' : undefined}>
                {name}
              </DayName>
            ))}

            {calendarCells.map((date, index) => {
              if (date === null) return <span key={`empty-${index}`} />;

              const dayOfWeek = index % 7;
              const weekend: Weekend = dayOfWeek === 0 ? 'sun' : dayOfWeek === 6 ? 'sat' : undefined;

              return date === day ? (
                <WeddingDay key={date} aria-label={`${month}월 ${date}일 예식일`}>
                  <span>{date}</span>
                </WeddingDay>
              ) : (
                <Day key={date} $isWeekend={weekend}>
                  {date}
                </Day>
              );
            })}
          </CalendarGrid>
        </CalendarCard>
      </Reveal>

      {!isWeddingPassed && (
        <Reveal>
          <Countdown role="timer" aria-label="결혼식까지 남은 시간">
            {countdownItems.map((item) => (
              <CountdownItem key={item.label}>
                <CountdownValue>{item.value}</CountdownValue>
                <CountdownLabel>{item.label}</CountdownLabel>
              </CountdownItem>
            ))}
          </Countdown>

          <CountdownMessage>
            {fillNodes(TEXT.date.countdown, {
              신랑: weddingConfig.invitation.groom.name,
              신부: weddingConfig.invitation.bride.name,
              하트: (
                <Heart>
                  <HeartIcon size={11} />
                </Heart>
              ),
              남은날: <strong>{fill(TEXT.date.countdownDays, { 일수: timeLeft ? timeLeft.days : '–' })}</strong>,
            })}
          </CountdownMessage>
        </Reveal>
      )}
    </Section>
  );
};

const BigDate = styled.p`
  font-family: var(--font-display);
  font-style: var(--display-style);
  font-weight: var(--display-weight);
  font-size: 2.375rem;
  line-height: 1.15;
  letter-spacing: 0.08em;
  color: var(--ink);

  /* 3안: 굵은 고딕이라 글자 사이를 좁힌다 (4~8안도 같다) */
  [data-design='player'] &,
  [data-design='story'] &,
  [data-design='series'] &,
  [data-design='delivery'] &,
  [data-design='receipt'] &,
  [data-design='lock'] & {
    font-size: 2.25rem;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }
`;

const DateLine = styled.p`
  margin-top: 0.625rem;
  font-size: 0.9375rem;
  letter-spacing: 0.04em;
  color: var(--ink-soft);
`;

const CalendarCard = styled.div`
  max-width: 22.5rem;
  margin: 2.25rem auto 0;
  padding: 1.5rem 1.125rem 1.25rem;
  background-color: var(--surface);
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius);
  box-shadow: var(--shadow-card);
`;

const MonthLabel = styled.p`
  margin-bottom: 1rem;
  font-family: var(--font-display);
  font-style: var(--display-style);
  font-weight: var(--display-weight);
  font-size: 1.0625rem;
  letter-spacing: 0.04em;
  color: var(--accent);
`;

const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  row-gap: 0.25rem;
  text-align: center;
`;

const weekendColor = (weekend: Weekend) =>
  weekend === 'sun' ? 'var(--rose)' : weekend === 'sat' ? 'var(--sat)' : 'inherit';

const DayName = styled.div<{ $isWeekend?: Weekend }>`
  padding-bottom: 0.625rem;
  margin-bottom: 0.375rem;
  border-bottom: 1px solid var(--line);
  font-size: 0.75rem;
  color: ${(props) => (props.$isWeekend ? weekendColor(props.$isWeekend) : 'var(--ink-faint)')};

  [data-design='doodle'] & {
    font-size: 0.9375rem;
  }
`;

const Day = styled.div<{ $isWeekend?: Weekend }>`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 2.375rem;
  font-size: 0.9375rem;
  font-weight: var(--w-strong);
  color: ${(props) => (props.$isWeekend ? weekendColor(props.$isWeekend) : 'var(--ink)')};
`;

const WeddingDay = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 2.375rem;

  span {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 50%;
    background-color: var(--accent);
    color: var(--on-accent);
    font-size: 0.9375rem;
    font-weight: var(--w-strong);
  }

  /* 2안: 형광펜으로 칠하고 펜으로 동그라미 */
  [data-design='doodle'] & span {
    border: 2px solid var(--ink);
    border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
    background-color: var(--accent-soft);
    color: var(--ink);
    rotate: -6deg;
  }

  /* 예식일을 은은하게 감싸는 물결 */
  &::before {
    content: '';
    position: absolute;
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 50%;
    border: 1px solid var(--accent);
    animation: ring 2.6s ease-out infinite;
  }

  @keyframes ring {
    0% { transform: scale(1); opacity: 0.55; }
    70%, 100% { transform: scale(1.55); opacity: 0; }
  }
`;

const Countdown = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
  max-width: 22.5rem;
  margin: 1.5rem auto 0;
`;

const CountdownItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0.9375rem 0 0.8125rem;
  background-color: var(--surface);
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-card);
`;

const CountdownValue = styled.div`
  font-family: var(--font-display);
  font-style: var(--display-style);
  font-weight: var(--display-weight);
  font-size: 1.625rem;
  line-height: 1.1;
  font-variant-numeric: tabular-nums lining-nums;
  color: var(--ink);
`;

const CountdownLabel = styled.div`
  margin-top: 0.375rem;
  font-size: 0.625rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.22em;
  margin-right: -0.22em;
  text-transform: uppercase;
  color: var(--ink-faint);

  [data-design='doodle'] & {
    font-size: 0.75rem;
    letter-spacing: 0.12em;
    margin-right: -0.12em;
    color: var(--ink-soft);
  }
`;

const CountdownMessage = styled.p`
  margin-top: 1.75rem;
  font-size: 0.9375rem;
  letter-spacing: 0.02em;
  color: var(--ink-soft);

  /* 굵기를 올리면 8MB짜리 폰트 파일이 하나 더 내려받아지므로 색으로만 강조한다 */
  strong {
    font-weight: var(--w-strong);
    color: var(--accent-deep);
  }

  /* 2안: 손글씨는 글자 폭이 넓어서, 한 줄에 들어가도록 조금 줄인다 */
  [data-design='doodle'] & {
    font-size: 0.84375rem;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }
`;

const Heart = styled.span`
  display: inline-flex;
  margin: 0 0.375rem;
  color: var(--rose);
  vertical-align: 0.05em;
`;

export default DateSection;
