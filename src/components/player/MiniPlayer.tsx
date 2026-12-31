'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import Image from 'next/image';
import { motion, useScroll } from 'framer-motion';
import { useBgm } from '../../lib/bgm';
import { heroData } from '../hero/shared';
import { weddingText as TEXT } from '../../config/wedding-text';

/*
 * 4안: 화면 아래에 붙어 있는 작은 플레이어.
 * 첫 화면을 지나 내려오면 나타나고, 지금 읽고 있는 구역을 "재생 중인 곡"으로 보여 준다.
 *   - 왼쪽을 누르면 맨 위(앨범 표지)로 돌아간다.
 *   - 음원이 있으면 재생·정지 단추가, 그 옆에는 다음 곡(다음 구역) 단추가 있다.
 *   - 맨 위의 가는 선은 청첩장을 얼마나 읽었는지다.
 */

interface Track {
  /** 구역 번호 (첫 화면과 가사는 1번 곡) */
  number: number;
  title: string;
  /** 다음 구역의 머리말. 마지막 곡이면 없다 */
  next: Element | null;
}

const FIRST: Track = { number: 1, title: TEXT.player.title, next: null };
const pad = (value: number) => String(value).padStart(2, '0');

const MiniPlayer = () => {
  const hero = heroData();
  const bgm = useBgm();
  const { scrollYProgress } = useScroll();

  const [shown, setShown] = useState(false);
  const [track, setTrack] = useState<Track>(FIRST);

  // 내려온 만큼에 따라 "지금 곡"을 고른다. 구역은 나중에 내려받아지므로 매번 새로 찾는다
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setShown(window.scrollY > window.innerHeight * 0.7);

      const heads = Array.from(document.querySelectorAll('[data-section]'));
      const line = window.innerHeight * 0.55;
      let current = -1;
      heads.forEach((head, index) => {
        if (head.getBoundingClientRect().top < line) current = index;
      });

      // 맨 앞 머리말(가사)까지는 1번 곡이다
      const title = current > 0 ? heads[current].querySelector('h2')?.textContent : null;
      setTrack({
        number: Math.max(1, current + 1),
        title: title || FIRST.title,
        next: heads[Math.max(1, current + 1)] ?? null,
      });
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const next = () =>
    (track.next?.closest('section') ?? track.next)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <Dock $shown={shown} aria-hidden={!shown}>
      <Line style={{ scaleX: scrollYProgress }} />
      <Now type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} tabIndex={shown ? 0 : -1}>
        <Thumb>
          <Image src={hero.image} alt="" fill sizes="48px" style={{ objectFit: 'cover', objectPosition: 'center 82%' }} />
        </Thumb>
        <span>
          <b>{track.title}</b>
          <small>
            {TEXT.player.track} {pad(track.number)} · {hero.groom} · {hero.bride}
          </small>
        </span>
      </Now>
      {bgm.available && (
        <Round type="button" onClick={bgm.toggle} aria-label={bgm.playing ? '일시 정지' : '재생'} tabIndex={shown ? 0 : -1}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {bgm.playing ? <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /> : <path d="M8.5 5.2v13.6L19.5 12z" />}
          </svg>
        </Round>
      )}
      {track.next && (
        <Round type="button" onClick={next} aria-label="다음 곡" tabIndex={shown ? 0 : -1}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M16.6 5H19v14h-2.4zM4 5.6v12.8L15 12z" />
          </svg>
        </Round>
      )}
    </Dock>
  );
};

const Dock = styled.div<{ $shown: boolean }>`
  position: fixed;
  right: max(0.625rem, calc(50vw - 215px + 0.625rem));
  bottom: calc(0.625rem + env(safe-area-inset-bottom, 0px));
  left: max(0.625rem, calc(50vw - 215px + 0.625rem));
  z-index: 30;
  display: flex;
  align-items: center;
  gap: 0.125rem;
  padding: 0.5rem 0.5rem 0.5rem 0.5rem;
  overflow: hidden;
  border-radius: 0.875rem;
  background-color: rgba(44, 44, 50, 0.86);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  backdrop-filter: blur(20px) saturate(160%);
  box-shadow: 0 0.75rem 2rem rgba(0, 0, 0, 0.45);
  color: #ffffff;
  opacity: ${({ $shown }) => ($shown ? 1 : 0)};
  transform: translateY(${({ $shown }) => ($shown ? '0' : '1.25rem')});
  pointer-events: ${({ $shown }) => ($shown ? 'auto' : 'none')};
  transition: opacity 0.35s ease, transform 0.45s var(--ease);
`;

const Line = styled(motion.i)`
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 2px;
  background-color: #ffffff;
  transform-origin: left center;
`;

const Now = styled.button`
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.625rem;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  text-align: left;
  cursor: pointer;

  span {
    min-width: 0;
  }

  b,
  small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  b {
    font-size: 0.875rem;
    font-weight: 650;
    line-height: 1.35;
  }

  small {
    font-size: 0.6875rem;
    font-weight: 450;
    line-height: 1.35;
    opacity: 0.66;
  }
`;

const Thumb = styled.i`
  position: relative;
  flex: 0 0 2.625rem;
  height: 2.625rem;
  overflow: hidden;
  border-radius: 0.375rem;
`;

const Round = styled.button`
  display: grid;
  flex: 0 0 2.75rem;
  place-items: center;
  height: 2.75rem;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;

  &:active {
    transform: scale(0.9);
  }

  svg {
    width: 1.625rem;
    height: 1.625rem;
    fill: currentColor;
  }
`;

export default MiniPlayer;
