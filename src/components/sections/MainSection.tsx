'use client';

import React from 'react';
import styled from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import dynamic from 'next/dynamic';
import { Design, useDesign } from '../design';
import HeroFilm from '../hero/HeroFilm';

// 2안의 첫 화면은 2안을 열 때만 내려받는다
const HeroDoodle = dynamic(() => import('../hero/HeroDoodle'));
const HeroLock = dynamic(() => import('../hero/HeroLock'));
const HeroPlayer = dynamic(() => import('../hero/HeroPlayer'));
const HeroStory = dynamic(() => import('../hero/HeroStory'));
const HeroSeries = dynamic(() => import('../hero/HeroSeries'));
const HeroDelivery = dynamic(() => import('../hero/HeroDelivery'));
const HeroReceipt = dynamic(() => import('../hero/HeroReceipt'));

const HEROES: Partial<Record<Design, React.ComponentType>> = {
  doodle: HeroDoodle,
  lock: HeroLock,
  player: HeroPlayer,
  story: HeroStory,
  series: HeroSeries,
  delivery: HeroDelivery,
  receipt: HeroReceipt,
};

const watermarkId = weddingConfig.meta._jwk_watermark_id || 'JWK-NonCommercial';

/* 첫 화면은 디자인 안마다 다르다 (src/components/hero) */
const MainSection = () => {
  const design = useDesign();
  const Hero = HEROES[design] ?? HeroFilm;

  return (
    <MainSectionContainer className={`wedding-container jwk-${watermarkId.slice(0, 8)}-main`}>
      <Hero />
      <HiddenWatermark aria-hidden="true">{watermarkId}</HiddenWatermark>
    </MainSectionContainer>
  );
};

const MainSectionContainer = styled.div`
  position: relative;
  width: 100%;

  /* 5안: 첫 장의 사진이 넘김 틀 전체를 채우도록 기준을 바깥에 둔다 */
  [data-design='story'] & {
    position: static;
  }
`;

const HiddenWatermark = styled.span`
  position: absolute;
  opacity: 0.01;
  font-size: 1px;
  color: rgba(255, 255, 255, 0.01);
  pointer-events: none;
  user-select: none;
  z-index: -9999;
  bottom: 0;
  right: 0;
`;

export default MainSection;
