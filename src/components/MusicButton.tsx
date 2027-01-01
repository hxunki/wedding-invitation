'use client';

import { useEffect, useRef, useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { weddingConfig } from '../config/wedding-config';
import { weddingText as TEXT } from '../config/wedding-text';
import { onBgmToggle, publishBgm } from '../lib/bgm';
import { useDesign } from './design';

/*
 * 배경음악 버튼 (화면 오른쪽 위에 떠 있다)
 *   - 음원은 설정 파일(wedding-config.ts)의 music.src 에 적힌 파일이다.
 *     그 파일이 실제로 없으면 버튼 자체가 나오지 않는다.
 *   - 휴대폰 브라우저는 소리를 저절로 재생하지 못하게 막기 때문에, 누른 뒤에만 재생된다.
 *   - 다른 앱·탭으로 넘어가면 멈추고, 돌아오면 이어서 재생한다.
 *   - 4안(음악 플레이어)은 화면의 재생 단추가 이 버튼 대신 음악을 켜고 끈다. (src/lib/bgm.ts)
 */

/* 처음에 "음악 켜기" 글자를 보여 주는 시간(초). 지나면 아이콘만 남는다 */
const HINT_SECONDS = 8;
/* 켤 때 소리가 서서히 커지는 시간(밀리초) */
const FADE_MS = 900;
const FADE_STEP_MS = 40;
const DEFAULT_VOLUME = 0.5;

interface MusicConfig {
  src?: string;
  volume?: number;
}

const MusicButton = () => {
  const { src, volume } = (weddingConfig as { music?: MusicConfig }).music ?? {};
  const targetVolume = Math.min(1, Math.max(0, volume ?? DEFAULT_VOLUME));

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  // 사용자가 켜 둔 상태인지 (다른 탭에 다녀왔을 때 이어서 재생할지 판단한다)
  const wantsPlay = useRef(false);

  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hint, setHint] = useState(true);
  const design = useDesign();

  // 음원 파일이 실제로 있는지 확인한다 (내용은 받지 않고 있는지만 묻는다)
  useEffect(() => {
    if (!src) return;
    let alive = true;

    fetch(src, { method: 'HEAD' })
      .then((response) => {
        if (alive && response.ok) setAvailable(true);
      })
      .catch(() => {
        // 확인하지 못하면 버튼을 보여 주지 않는다
      });

    return () => {
      alive = false;
    };
  }, [src]);

  useEffect(() => {
    if (!available) return;
    const timer = setTimeout(() => setHint(false), HINT_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [available]);

  useEffect(() => {
    const onVisibilityChange = () => {
      const audio = audioRef.current;
      if (!audio) return;

      if (document.hidden) audio.pause();
      else if (wantsPlay.current) audio.play().catch(() => undefined);
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (fadeRef.current !== null) clearTimeout(fadeRef.current);
      audioRef.current?.pause();
    };
  }, []);

  // 화면 그리기에 맞춘 타이머(requestAnimationFrame)는 화면이 가려지면 멈춰서
  // 소리가 0에 머물 수 있다. 그래서 일반 타이머로 소리를 키운다.
  const fadeIn = (audio: HTMLAudioElement) => {
    const startedAt = performance.now();

    const step = () => {
      const progress = Math.min(1, (performance.now() - startedAt) / FADE_MS);
      audio.volume = targetVolume * progress;
      fadeRef.current = progress < 1 ? window.setTimeout(step, FADE_STEP_MS) : null;
    };

    if (fadeRef.current !== null) clearTimeout(fadeRef.current);
    fadeRef.current = window.setTimeout(step, FADE_STEP_MS);
  };

  const toggle = () => {
    if (!src) return;
    setHint(false);

    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio(src);
      audio.loop = true;
      audio.addEventListener('play', () => setPlaying(true));
      audio.addEventListener('pause', () => setPlaying(false));
      audioRef.current = audio;
    }

    if (!audio.paused) {
      wantsPlay.current = false;
      audio.pause();
      return;
    }

    wantsPlay.current = true;
    audio.volume = 0;
    const player = audio;
    player
      .play()
      .then(() => fadeIn(player))
      .catch(() => {
        // 브라우저가 재생을 막았거나 파일을 읽지 못했다
        wantsPlay.current = false;
      });
  };

  // 다른 단추(4안의 재생 단추 등)가 보낸 켜기·끄기 요청을 받고, 지금 상태를 알려 준다
  const toggleRef = useRef(toggle);
  toggleRef.current = toggle;

  useEffect(() => onBgmToggle(() => toggleRef.current()), []);

  useEffect(() => {
    publishBgm({ available, playing });
  }, [available, playing]);

  // 4안은 화면 아래의 작은 플레이어가 이 버튼 노릇을 한다
  if (!available || design === 'player') return null;

  return (
    <Button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? '배경음악 끄기' : '배경음악 켜기'}
      $open={hint && !playing}
    >
      <Label $open={hint && !playing} aria-hidden="true">
        {TEXT.music.turnOn}
      </Label>
      <Icon $playing={playing} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" fill="currentColor" />
          {playing ? (
            <>
              <path className="wave near" d="M15.2 9a4.2 4.2 0 0 1 0 6" />
              <path className="wave far" d="M18 6.2a8.2 8.2 0 0 1 0 11.6" />
            </>
          ) : (
            <path d="m15.5 9 6 6m0-6-6 6" strokeWidth="2" />
          )}
        </svg>
      </Icon>
    </Button>
  );
};

const Button = styled.button<{ $open: boolean }>`
  position: fixed;
  /* 1안: 첫 화면 위쪽 검은 띠 바로 아래 */
  top: calc(max(3rem, 7svh) + 0.875rem);
  /* PC에서는 가운데 놓인 청첩장(너비 430px)의 오른쪽 안쪽에 맞춘다 */
  right: max(1rem, calc(50vw - 215px + 1rem));
  z-index: 40;
  display: flex;
  align-items: center;
  height: 2.5rem;
  min-width: 2.5rem;
  padding: 0 0.5625rem 0 ${(props) => (props.$open ? '0.875rem' : '0.5625rem')};
  border: var(--edge-w) solid var(--edge);
  border-radius: 999px;
  background-color: color-mix(in srgb, var(--surface) 90%, transparent);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
  color: var(--ink);
  cursor: pointer;
  transition: padding 0.5s var(--ease), transform 0.15s ease;

  &:active {
    transform: scale(0.94);
  }

  /* 2안: 맨 위 구석 */
  [data-design='doodle'] & {
    top: calc(0.875rem + env(safe-area-inset-top, 0px));
    border-width: 2px;
    background-color: var(--paper);
  }

  /* 5~8안: 맨 위 구석 */
  [data-design='story'] &,
  [data-design='series'] &,
  [data-design='delivery'] &,
  [data-design='receipt'] & {
    top: calc(0.875rem + env(safe-area-inset-top, 0px));
  }

  /* 5안: 위쪽 넘김 막대 아래, 이름 줄의 오른쪽 */
  [data-design='story'] & {
    top: calc(1.5rem + env(safe-area-inset-top, 0px));
    height: 2.125rem;
    min-width: 2.125rem;
    border-color: transparent;
    background-color: rgba(20, 20, 24, 0.4);
    color: #ffffff;
  }

  /* 3안: 맨 위 구석, 알림 카드와 같은 반투명 유리 */
  [data-design='lock'] & {
    top: calc(0.875rem + env(safe-area-inset-top, 0px));
    border-color: transparent;
    background-color: rgba(246, 246, 246, 0.72);
    -webkit-backdrop-filter: blur(20px) saturate(170%);
    backdrop-filter: blur(20px) saturate(170%);
  }
`;

const Label = styled.span<{ $open: boolean }>`
  max-width: ${(props) => (props.$open ? '5rem' : '0')};
  margin-right: ${(props) => (props.$open ? '0.5rem' : '0')};
  overflow: hidden;
  font-size: 0.75rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.04em;
  white-space: nowrap;
  opacity: ${(props) => (props.$open ? 1 : 0)};
  transition: max-width 0.5s var(--ease), margin-right 0.5s var(--ease), opacity 0.3s ease;
`;

const ripple = keyframes`
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
`;

/* 스피커 아이콘: 꺼져 있으면 ×, 켜져 있으면 소리 물결이 번갈아 깜빡인다 */
const Icon = styled.span<{ $playing: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.375rem;
  height: 1.375rem;

  ${(props) =>
    props.$playing &&
    css`
      .wave {
        animation: ${ripple} 1.4s ease-in-out infinite;
      }

      .wave.far {
        animation-delay: 0.35s;
      }
    `}

  @media (prefers-reduced-motion: reduce) {
    .wave {
      animation: none;
    }
  }
`;

export default MusicButton;
