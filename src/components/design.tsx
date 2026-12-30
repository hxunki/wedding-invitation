'use client';

import { createContext, useContext } from 'react';

/*
 * 디자인 안
 *   film      1안. 스크롤 필름 (검은 바탕, 영화 오프닝)          주소: /
 *   doodle    2안. 낙서 그림 (흰 바탕, 굵은 펜으로 그린 그림)      주소: /2
 *   lock      3안. 잠금화면 (휴대폰 잠금화면과 앱 카드)            주소: /3
 *   player    4안. 음악 플레이어 (앨범 표지, 가사, 수록곡)         주소: /4
 *   story     5안. 스토리 (화면을 눌러 한 장씩 넘겨 본다)          주소: /5
 *   series    6안. 새 시리즈 (영상 서비스의 작품 소개와 회차)      주소: /6
 *   delivery  7안. 배송 조회 (택배 조회 화면과 배송 단계)          주소: /7
 *   receipt   8안. 영수증 (길게 이어지는 영수증 한 장)             주소: /8
 * 색·글꼴은 src/styles/globalStyles.ts 에 안마다 한 묶음씩 있다.
 */
export type Design = 'film' | 'doodle' | 'lock' | 'player' | 'story' | 'series' | 'delivery' | 'receipt';

export const DesignContext = createContext<Design>('film');

export const useDesign = () => useContext(DesignContext);

/** 구역 머리말을 찾아 그 구역으로 부드럽게 내려간다 (이름은 SectionHeading 의 eyebrow) */
export const scrollToSection = (eyebrow: string) => {
  const head = document.querySelector(`[data-section="${eyebrow}"]`);
  const section = head?.closest('section') ?? head;
  section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
