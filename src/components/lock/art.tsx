'use client';

import styled from 'styled-components';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { weddingConfig } from '../../config/wedding-config';

/*
 * 3안(잠금화면)에서 쓰는 그림 요소
 *   LockWall  화면 뒤에 붙어 있는 배경 사진. 내려가면 흐려져서 그 위의 카드가 잘 읽힌다
 *   AppIcon   알림과 구역 머리말에 붙는 작은 앱 아이콘
 */

/* ------------------------------------------------------------------ */
/* 배경 사진                                                            */
/* ------------------------------------------------------------------ */

export const LockWall = () => {
  // 조금 내려가기 시작하면 흐린 사진이 서서히 덮이고,
  // 맨 끝(맺음말)에 닿으면 다시 걷혀서 처음의 또렷한 사진으로 끝난다
  const { scrollY } = useScroll();
  const blurred = useTransform(scrollY, (y) => {
    // 서버에서 미리 그릴 때는 화면 크기를 알 수 없다 (맨 위 = 또렷한 사진)
    if (typeof window === 'undefined') return 0;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    const fadeIn = (y - 30) / 450;
    const fadeOut = (end - y) / (window.innerHeight * 0.45);
    return Math.max(0, Math.min(1, fadeIn, fadeOut));
  });

  return (
    <Wall>
      <Image
        src={weddingConfig.main.image}
        alt="웨딩 메인 사진"
        fill
        priority
        sizes="(max-width: 430px) 100vw, 430px"
        quality={90}
        style={{ objectFit: 'cover' }}
      />
      <Shade aria-hidden="true" />
      {/*
       * 흐린 사진은 미리 한 장 만들어 두고 투명도만 바꾼다.
       * (내릴 때마다 흐림 정도를 다시 계산하면 휴대폰에서 버벅인다)
       */}
      <Blurred style={{ opacity: blurred }} aria-hidden="true">
        <Image src={weddingConfig.main.image} alt="" fill sizes="160px" quality={60} style={{ objectFit: 'cover' }} />
        <span />
      </Blurred>
    </Wall>
  );
};

/* 화면에 붙어 있고(sticky), 자리는 차지하지 않는다(음수 여백) */
const Wall = styled.div`
  position: sticky;
  top: 0;
  z-index: 0;
  height: 100vh;
  height: 100lvh;
  margin-bottom: -100vh;
  margin-bottom: -100lvh;
  overflow: hidden;
  background-color: #111;
  pointer-events: none;
`;

/* 시계와 알림 글자가 잘 보이도록 위아래를 살짝 어둡게 */
const Shade = styled.span`
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.08) 34%, rgba(0, 0, 0, 0.2) 60%, rgba(0, 0, 0, 0.5) 100%);
`;

const Blurred = styled(motion.div)`
  position: absolute;
  inset: 0;
  overflow: hidden;
  will-change: opacity;

  img {
    filter: blur(22px) saturate(1.35);
    transform: scale(1.18);
  }

  /* 흐린 사진 위에 얹는 옅은 어둠 (사진 색은 살리고 카드만 도드라지게) */
  span {
    position: absolute;
    inset: 0;
    background-color: rgba(12, 12, 18, 0.28);
  }
`;

/* ------------------------------------------------------------------ */
/* 앱 아이콘                                                            */
/* ------------------------------------------------------------------ */

export type AppIconName = 'heart' | 'calendar' | 'message' | 'map' | 'photos' | 'check' | 'wallet';

const KOREAN_DAYS = ['일', '월', '화', '수', '목', '금', '토'];

const TONES: Record<AppIconName, string> = {
  heart: 'linear-gradient(160deg, #FF6B8B 0%, #F0284F 100%)',
  message: 'linear-gradient(160deg, #62E36E 0%, #25BE3D 100%)',
  map: 'linear-gradient(160deg, #56B4FF 0%, #1673F0 100%)',
  check: 'linear-gradient(160deg, #FFB84D 0%, #FF8A00 100%)',
  wallet: '#1C1C1E',
  calendar: '#FFFFFF',
  photos: '#FFFFFF',
};

export const AppIcon = ({ name }: { name: AppIconName }) => {
  const { year, month, day } = weddingConfig.date;

  return (
    <Icon $tone={TONES[name]} aria-hidden="true">
      {name === 'calendar' && (
        <>
          <small>{KOREAN_DAYS[new Date(year, month - 1, day).getDay()]}</small>
          <strong>{day}</strong>
        </>
      )}
      {name === 'photos' && <Wheel />}
      {name === 'heart' && (
        <svg viewBox="0 0 24 24">
          <path d="M12 20.5s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.7a4.3 4.3 0 0 1 7.5 2.7c0 5.5-7.5 10.1-7.5 10.1z" />
        </svg>
      )}
      {name === 'message' && (
        <svg viewBox="0 0 24 24">
          <path d="M12 4.5c-4.7 0-8.5 3.1-8.5 7 0 2.2 1.2 4.1 3.1 5.4-.2 1-.7 2-1.5 2.8 1.7-.1 3.2-.7 4.3-1.6.8.2 1.7.3 2.6.3 4.7 0 8.5-3.1 8.5-7s-3.8-6.9-8.5-6.9z" />
        </svg>
      )}
      {name === 'map' && (
        <svg viewBox="0 0 24 24">
          <path
            fillRule="evenodd"
            d="M12 21s-6.5-5.9-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.1-6.5 11-6.5 11zm0-8.6a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"
          />
        </svg>
      )}
      {name === 'check' && (
        <svg viewBox="0 0 24 24" className="stroke">
          <path d="M6 12.5l4 4 8-9" />
        </svg>
      )}
      {name === 'wallet' && (
        <svg viewBox="0 0 24 24">
          <rect x="4.5" y="6" width="15" height="4" rx="1.2" fill="#2F9BFF" />
          <rect x="4.5" y="9" width="15" height="4" rx="1.2" fill="#FFC531" />
          <rect x="4.5" y="12" width="15" height="6" rx="1.2" fill="#35C75A" />
        </svg>
      )}
    </Icon>
  );
};

const Icon = styled.span<{ $tone: string }>`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.375rem;
  height: 2.375rem;
  border-radius: 0.5625rem;
  background: ${(props) => props.$tone};
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);

  svg {
    width: 1.375rem;
    height: 1.375rem;
    fill: #fff;
  }

  svg.stroke {
    fill: none;
    stroke: #fff;
    stroke-width: 2.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  small {
    font-size: 0.5rem;
    font-weight: 700;
    line-height: 1;
    color: #f0284f;
  }

  strong {
    margin-top: 0.0625rem;
    font-size: 1.25rem;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.03em;
    color: #0c0c0d;
  }
`;

/* 사진 앱 아이콘: 색이 도는 바퀴 */
const Wheel = styled.i`
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  background: conic-gradient(#ff5e57, #ffb340, #ffe14d, #5fd66a, #4bb7ff, #7a6bff, #e45bd6, #ff5e57);
  -webkit-mask: radial-gradient(circle, transparent 28%, #000 30%);
  mask: radial-gradient(circle, transparent 28%, #000 30%);
`;
