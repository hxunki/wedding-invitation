'use client';

import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import { weddingText as TEXT } from '../../config/wedding-text';
import { LockIcon, UnlockIcon } from '../ui';

/*
 * 예식장 지도 (네이버 지도 · 카카오 지도)
 *   - 키가 들어 있는 지도만 쓴다. 둘 다 있으면 지도 위에 고르는 단추가 생긴다.
 *       네이버: NEXT_PUBLIC_NAVER_MAP_CLIENT_ID
 *       카카오: NEXT_PUBLIC_KAKAO_JS_KEY (카카오톡 공유와 같은 키. 카카오 개발자 사이트에서 카카오맵을 켜야 한다)
 *   - 먼저 보여 줄 지도는 설정 파일(wedding-config.ts)의 venue.mapProvider 로 정한다.
 *   - 한쪽이 열리지 않으면(키 오류, 등록 안 된 주소 등) 다른 쪽으로 저절로 넘어간다.
 *     둘 다 안 되면 안내 글만 보여 준다. 아래의 지도 앱 단추는 키와 상관없이 늘 열린다.
 */

type Provider = 'kakao' | 'naver';

interface MapHandle {
  setInteractive: (enabled: boolean) => void;
}

interface Place {
  name: string;
  latitude: number;
  longitude: number;
  zoom: number; // 네이버 지도 기준 줌 (클수록 가깝다)
}

const KEYS: Record<Provider, string> = {
  naver: (process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID || '').trim(),
  kakao: (process.env.NEXT_PUBLIC_KAKAO_JS_KEY || '').trim(),
};

// 비어 있거나 "your_..." 같은 예시 값이면 키가 없는 것으로 본다
const hasKey = (provider: Provider) => KEYS[provider] !== '' && !/^your[_-]/i.test(KEYS[provider]);

/* eslint-disable @typescript-eslint/no-explicit-any */
interface MapWindow {
  naver?: any;
  kakao?: any;
  navermap_authFailure?: () => void;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

const mapWindow = () => window as unknown as MapWindow;

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] || char);

// 장소명 말풍선 + 핀 (기본 마커 대신 청첩장 톤에 맞춘 마커). 맨 아래 동그라미의 가운데가 예식장 위치다
const markerHtml = (name: string, wrapperStyle: string) => `
  <div style="${wrapperStyle}display:flex;flex-direction:column;align-items:center;pointer-events:none;">
    <div style="padding:7px 13px;border-radius:999px;background:#18181C;color:#fff;font-family:var(--font-body);font-size:12.5px;font-weight:500;letter-spacing:0.02em;line-height:1.3;white-space:nowrap;box-shadow:0 6px 16px rgba(0,0,0,0.22);">${escapeHtml(name)}</div>
    <div style="width:1px;height:10px;background:#18181C;"></div>
    <div style="width:12px;height:12px;border-radius:50%;background:var(--accent);border:2px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,0.35);box-sizing:border-box;"></div>
  </div>`;

// ── 네이버 지도 ─────────────────────────────────────────────
const NAVER_ERROR_LAYER = 'div[style*="position: absolute; z-index: 100000000"]';

let naverLoading: Promise<void> | null = null;
let naverAuthFailed = false;
const naverAuthListeners = new Set<() => void>();

const loadNaver = () => {
  if (naverAuthFailed) return Promise.reject(new Error('네이버 지도 인증 실패'));
  if (mapWindow().naver?.maps) return Promise.resolve();

  if (!naverLoading) {
    naverLoading = new Promise<void>((resolve, reject) => {
      // 키가 틀렸거나 등록하지 않은 주소면 네이버 지도가 이 함수를 부른다
      mapWindow().navermap_authFailure = () => {
        naverAuthFailed = true;
        naverAuthListeners.forEach((listener) => listener());
      };

      const script = document.createElement('script');
      script.async = true;
      script.src = `https://openapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(KEYS.naver)}`;
      script.onload = () => resolve();
      script.onerror = () => {
        naverLoading = null;
        script.remove();
        reject(new Error('네이버 지도 스크립트 로드 실패'));
      };
      document.head.appendChild(script);
    });
  }
  return naverLoading;
};

// 지도를 잠갔을 때/풀었을 때의 조작 옵션
const naverInteraction = (enabled: boolean) => ({
  draggable: enabled,
  pinchZoom: enabled,
  scrollWheel: enabled,
  keyboardShortcuts: enabled,
  disableDoubleTapZoom: !enabled,
  disableDoubleClickZoom: !enabled,
  disableTwoFingerTapZoom: !enabled,
});

const createNaver = (container: HTMLElement, place: Place): MapHandle => {
  const { maps } = mapWindow().naver;
  const position = new maps.LatLng(place.latitude, place.longitude);

  const map = new maps.Map(container, {
    center: position,
    zoom: place.zoom,
    zoomControl: false,
    scaleControl: false,
    mapDataControl: false,
    ...naverInteraction(false),
  });

  new maps.Marker({
    position,
    map,
    icon: {
      content: markerHtml(place.name, 'position:absolute;transform:translate(-50%,calc(-100% + 6px));'),
      anchor: new maps.Point(0, 0),
    },
  });

  return { setInteractive: (enabled) => map.setOptions(naverInteraction(enabled)) };
};

// ── 카카오 지도 ─────────────────────────────────────────────
const KAKAO_TIMEOUT_MS = 8000;

let kakaoLoading: Promise<void> | null = null;

const loadKakao = () => {
  if (mapWindow().kakao?.maps?.Map) return Promise.resolve();

  if (!kakaoLoading) {
    kakaoLoading = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      const fail = (reason: string) => {
        clearTimeout(timer);
        kakaoLoading = null;
        script.remove();
        reject(new Error(reason));
      };
      const timer = setTimeout(() => fail('카카오 지도 응답 없음'), KAKAO_TIMEOUT_MS);

      script.async = true;
      script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(KEYS.kakao)}&autoload=false`;
      script.onload = () => {
        const { kakao } = mapWindow();
        if (!kakao?.maps?.load) {
          fail('카카오 지도 스크립트 오류');
          return;
        }
        kakao.maps.load(() => {
          clearTimeout(timer);
          resolve();
        });
      };
      // 키가 틀렸거나, 카카오맵을 켜지 않았거나, 등록하지 않은 주소면 여기로 온다
      script.onerror = () => fail('카카오 지도 스크립트 로드 실패');
      document.head.appendChild(script);
    });
  }
  return kakaoLoading;
};

// 네이버 줌(클수록 가깝다)을 카카오 레벨(작을수록 가깝다)로 바꾼다
const kakaoLevel = (naverZoom: number) => Math.min(14, Math.max(1, Math.round(20 - naverZoom)));

const createKakao = (container: HTMLElement, place: Place): MapHandle => {
  const { maps } = mapWindow().kakao;
  const position = new maps.LatLng(place.latitude, place.longitude);

  const map = new maps.Map(container, {
    center: position,
    level: kakaoLevel(place.zoom),
    draggable: false,
    scrollwheel: false,
    disableDoubleClick: true,
    disableDoubleClickZoom: true,
    keyboardShortcuts: false,
  });
  map.setZoomable(false);

  new maps.CustomOverlay({
    map,
    position,
    content: markerHtml(place.name, 'transform:translateY(6px);'),
    xAnchor: 0.5,
    yAnchor: 1,
    clickable: false,
  });

  return {
    setInteractive: (enabled) => {
      map.setDraggable(enabled);
      map.setZoomable(enabled);
    },
  };
};

const LOADERS: Record<Provider, () => Promise<void>> = { naver: loadNaver, kakao: loadKakao };
const CREATORS: Record<Provider, (container: HTMLElement, place: Place) => MapHandle> = {
  naver: createNaver,
  kakao: createKakao,
};
const LABELS: Record<Provider, string> = { naver: TEXT.venue.mapNaver, kakao: TEXT.venue.mapKakao };

const VenueMap = () => {
  const { venue } = weddingConfig;
  const first: Provider = venue.mapProvider === 'naver' ? 'naver' : 'kakao';
  const order: Provider[] = first === 'naver' ? ['naver', 'kakao'] : ['kakao', 'naver'];

  const canvasRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<MapHandle | null>(null);
  const [failed, setFailed] = useState<Record<Provider, boolean>>({ naver: false, kakao: false });
  const [picked, setPicked] = useState<Provider>(first);
  const [ready, setReady] = useState(false);
  // 지도 위에서 스크롤하다 화면이 멈추지 않도록 기본은 잠금 상태
  const [unlocked, setUnlocked] = useState(false);
  const unlockedRef = useRef(unlocked);
  unlockedRef.current = unlocked;

  const candidates = order.filter((provider) => hasKey(provider) && !failed[provider]);
  // 고른 지도를 쓸 수 없으면 남은 지도 가운데 첫 번째를 쓴다
  const active: Provider | null = candidates.includes(picked) ? picked : candidates[0] ?? null;

  const { name } = venue;
  const { latitude, longitude } = venue.coordinates;
  const zoom = parseFloat(venue.mapZoom) || 16;

  useEffect(() => {
    const container = canvasRef.current;
    if (!active || !container) return;

    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const giveUp = () => {
      if (alive) setFailed((current) => ({ ...current, [active]: true }));
    };

    if (active === 'naver') naverAuthListeners.add(giveUp);

    setReady(false);
    LOADERS[active]()
      .then(() => {
        if (!alive) return;
        const handle = CREATORS[active](container, { name, latitude, longitude, zoom });
        // 지도를 바꿔도 잠금을 풀어 둔 상태는 그대로 이어 간다
        if (unlockedRef.current) handle.setInteractive(true);
        handleRef.current = handle;
        setReady(true);

        if (active === 'naver') {
          // 인증 오류를 알려 주는 함수가 불리지 않는 경우에 대비해, 네이버 지도가 띄우는 오류 레이어도 살핀다
          [1200, 3000].forEach((delay) => {
            timers.push(
              setTimeout(() => {
                if (document.querySelector(NAVER_ERROR_LAYER)) giveUp();
              }, delay)
            );
          });
        }
      })
      .catch((error) => {
        console.warn(error);
        giveUp();
      });

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      naverAuthListeners.delete(giveUp);
      handleRef.current = null;
      container.innerHTML = '';
    };
  }, [active, name, latitude, longitude, zoom]);

  // 잠금 상태가 바뀌면 지도 조작 가능 여부를 반영
  useEffect(() => {
    if (ready) handleRef.current?.setInteractive(unlocked);
  }, [unlocked, ready]);

  if (!active) {
    return (
      <MapFrame data-no-tap="true">
        <MapFallback>
          <FallbackPin aria-hidden="true" />
          <strong>{venue.name}</strong>
          <span>{TEXT.venue.mapFailed}</span>
        </MapFallback>
      </MapFrame>
    );
  }

  return (
    <MapFrame data-no-tap="true" data-map={active}>
      <MapCanvas ref={canvasRef} />
      {!ready && <MapLoading>{TEXT.venue.mapLoading}</MapLoading>}

      {candidates.length > 1 && (
        <MapSwitch role="group" aria-label={TEXT.venue.mapSwitch}>
          {candidates.map((provider) => (
            <MapSwitchButton
              key={provider}
              type="button"
              aria-pressed={provider === active}
              $on={provider === active}
              onClick={() => setPicked(provider)}
            >
              {LABELS[provider]}
            </MapSwitchButton>
          ))}
        </MapSwitch>
      )}

      {ready && (
        <MapLockButton type="button" onClick={() => setUnlocked((current) => !current)} aria-pressed={unlocked}>
          {unlocked ? <UnlockIcon /> : <LockIcon />}
          {unlocked ? TEXT.venue.mapLock : TEXT.venue.mapUnlock}
        </MapLockButton>
      )}
    </MapFrame>
  );
};

const MapFrame = styled.div`
  position: relative;
  height: 18.5rem;
  max-width: 26rem;
  margin: 2rem auto 0;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius);
  background-color: var(--ivory);
  overflow: hidden;
  /* 사파리에서 둥근 모서리 밖으로 지도가 삐져나오지 않게 */
  isolation: isolate;
`;

const MapCanvas = styled.div`
  width: 100%;
  height: 100%;
`;

const MapLoading = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  color: var(--ink-faint);
`;

const MapSwitch = styled.div`
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 5;
  display: inline-flex;
  padding: 0.1875rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius-pill);
  background-color: var(--surface);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
`;

const MapSwitchButton = styled.button<{ $on: boolean }>`
  padding: 0.3125rem 0.6875rem;
  border: 0;
  border-radius: var(--radius-pill);
  background-color: ${(props) => (props.$on ? 'var(--ink)' : 'transparent')};
  color: ${(props) => (props.$on ? 'var(--surface)' : 'var(--ink-soft)')};
  font-size: 0.75rem;
  font-weight: var(--w-strong);
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.25s ease, color 0.25s ease;
`;

const MapLockButton = styled.button`
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.4375rem 0.75rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius-pill);
  background-color: var(--surface);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  font-size: 0.75rem;
  font-weight: var(--w-strong);
  color: var(--ink);
  cursor: pointer;
`;

const MapFallback = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  height: 100%;
  padding: 1.5rem;

  strong {
    font-size: 1rem;
    font-weight: var(--w-strong);
    color: var(--ink);
  }

  span {
    font-size: 0.8125rem;
    color: var(--ink-faint);
  }
`;

const FallbackPin = styled.i`
  width: 12px;
  height: 12px;
  margin-bottom: 0.5rem;
  border-radius: 50%;
  background-color: var(--accent);
  box-shadow: 0 0 0 6px var(--accent-soft);
`;

export default VenueMap;
