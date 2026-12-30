'use client';

import { createContext, useContext } from 'react';

/*
 * 디자인 안
 *   film    1안. 스크롤 필름 (검은 바탕, 영화 오프닝)      주소: /
 *   doodle  2안. 낙서 그림 (흰 바탕, 굵은 펜으로 그린 그림)  주소: /2
 *   lock    3안. 잠금화면 (휴대폰 잠금화면과 앱 카드)        주소: /3
 * 색·글꼴은 src/styles/globalStyles.ts 에 안마다 한 묶음씩 있다.
 */
export type Design = 'film' | 'doodle' | 'lock';

export const DesignContext = createContext<Design>('film');

export const useDesign = () => useContext(DesignContext);
