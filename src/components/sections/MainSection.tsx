'use client';

import React from 'react';
import styled from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import dynamic from 'next/dynamic';
import { useDesign } from '../design';
import HeroFilm from '../hero/HeroFilm';

// 2안의 첫 화면은 2안을 열 때만 내려받는다
const HeroDoodle = dynamic(() => import('../hero/HeroDoodle'));
const HeroLock = dynamic(() => import('../hero/HeroLock'));

const watermarkId = weddingConfig.meta._jwk_watermark_id || 'JWK-NonCommercial';

/* 첫 화면은 디자인 안마다 다르다 (src/components/hero) */
const MainSection = () => {
  const design = useDesign();

  return (
    <MainSectionContainer className={`wedding-container jwk-${watermarkId.slice(0, 8)}-main`}>
      {design === 'doodle' ? <HeroDoodle /> : design === 'lock' ? <HeroLock /> : <HeroFilm />}
      <HiddenWatermark aria-hidden="true">{watermarkId}</HiddenWatermark>
    </MainSectionContainer>
  );
};

const MainSectionContainer = styled.div`
  position: relative;
  width: 100%;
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
