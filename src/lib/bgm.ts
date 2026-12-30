'use client';

import { useEffect, useState } from 'react';

/*
 * 배경음악을 화면의 다른 단추에서도 켜고 끌 수 있게 이어 주는 통로.
 * 소리를 실제로 내는 곳은 MusicButton 하나뿐이고,
 * 4안의 재생 단추나 6안의 "재생" 단추는 여기로 "켜 줘 / 꺼 줘"만 보낸다.
 */

const TOGGLE = 'bgm:toggle';
const STATE = 'bgm:state';

export interface BgmState {
  /** 음원 파일이 실제로 있는지 */
  available: boolean;
  /** 지금 소리가 나고 있는지 */
  playing: boolean;
}

let current: BgmState = { available: false, playing: false };

/** MusicButton 이 지금 상태를 알린다 */
export const publishBgm = (state: BgmState) => {
  current = state;
  window.dispatchEvent(new Event(STATE));
};

/** MusicButton 이 "켜 줘 / 꺼 줘" 요청을 듣는다. 돌려주는 함수를 부르면 그만 듣는다 */
export const onBgmToggle = (handler: () => void) => {
  window.addEventListener(TOGGLE, handler);
  return () => window.removeEventListener(TOGGLE, handler);
};

/** 다른 단추에서 쓰는 값: 음악이 있는지, 나오는 중인지, 켜고 끄기 */
export const useBgm = () => {
  const [state, setState] = useState<BgmState>({ available: false, playing: false });

  useEffect(() => {
    const sync = () => setState(current);
    sync();
    window.addEventListener(STATE, sync);
    return () => window.removeEventListener(STATE, sync);
  }, []);

  return { ...state, toggle: () => window.dispatchEvent(new Event(TOGGLE)) };
};
