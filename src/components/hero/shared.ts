import { css, keyframes } from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';

const pad = (value: number) => String(value).padStart(2, '0');

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/** 첫 화면에 쓰는 글자들 (설정 파일에서 가져온 값) */
export const heroData = () => {
  const { main, date, invitation } = weddingConfig;
  const words = main.title.trim().split(/\s+/);

  return {
    title: main.title,
    titleHead: words.slice(0, -1).join(' '),
    titleTail: words[words.length - 1] ?? '',
    image: main.image,
    dateText: main.date,
    // 첫 화면용 이름을 따로 적지 않았으면 예식장 이름을 쓴다
    venue: main.venue.trim() || weddingConfig.venue.name,
    groom: invitation.groom.name,
    bride: invitation.bride.name,
    digits: `${date.year}. ${pad(date.month)}. ${pad(date.day)}`,
    shortDigits: `${pad(date.month)}.${pad(date.day)}`,
    weekday: WEEKDAYS[new Date(date.year, date.month - 1, date.day).getDay()],
  };
};

const riseIn = keyframes`
  from { opacity: 0; transform: translateY(14px); filter: blur(6px); }
  to { opacity: 1; transform: translateY(0); filter: blur(0); }
`;

/** 아래에서 떠오르며 나타나기 */
export const rise = (delay: number, duration = 1.2) => css`
  opacity: 0;
  animation: ${riseIn} ${duration}s var(--ease) forwards;
  animation-delay: ${delay}s;
`;
