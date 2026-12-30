'use client';

import { useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';
import MainSection from './sections/MainSection';
import MusicButton from './MusicButton';
import { Design, DesignContext } from './design';
import { DoodleDefs } from './doodle/art';
import { LockWall } from './lock/art';
import { weddingConfig } from '../config/wedding-config';

// 섹션이 내려받아지는 동안 자리를 잡아 두는 빈 칸 (글자 대신 조용한 여백)
const SectionPlaceholder = () => <div style={{ minHeight: '24rem' }} aria-hidden="true" />;

// 동적 임포트로 코드 분할 및 지연 로딩 적용
const DateSection = dynamic(() => import('./sections/DateSection'), {
  loading: SectionPlaceholder
});

// 지도 API는 클라이언트 사이드에서만 로드되어야 함
const VenueSection = dynamic(() => import('./sections/VenueSection'), {
  ssr: false,
  loading: SectionPlaceholder
});

const GallerySection = dynamic(() => import('./sections/GallerySection'), {
  loading: SectionPlaceholder
});

const InvitationSection = dynamic(() => import('./sections/InvitationSection'));
const RsvpSection = dynamic(() => import('./sections/RsvpSection'));
const AccountSection = dynamic(() => import('./sections/AccountSection'));
const Footer = dynamic(() => import('./sections/Footer'));

/* 휴대폰 브라우저의 주소창 색 (적지 않은 안은 app/layout.tsx 의 기본값인 검정) */
const THEME_COLORS: Partial<Record<Design, string>> = {
  doodle: '#FFFFFF',
};

interface InvitationPageProps {
  /** 어떤 디자인 안으로 그릴지 (src/components/design.tsx) */
  design: Design;
}

/** 청첩장 한 장 전체. 디자인 안만 바꿔서 같은 내용을 그린다 */
export default function InvitationPage({ design }: InvitationPageProps) {
  // 갤러리 위치 설정
  const galleryPosition = weddingConfig.gallery.position || 'middle';
  const showRsvp = weddingConfig.rsvp?.enabled ?? true;

  // 휴대폰 브라우저의 주소창 색을 디자인 바탕색에 맞춘다 (기본값은 1안의 검정)
  useEffect(() => {
    const color = THEME_COLORS[design];
    if (!color) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    const before = meta?.getAttribute('content');
    meta?.setAttribute('content', color);
    return () => {
      if (before) meta?.setAttribute('content', before);
    };
  }, [design]);

  // 실제 렌더링되는 섹션들의 순서를 계산하여 색상 인덱스 결정
  const sectionColorMap = useMemo(() => {
    const sections = [];

    // MainSection은 색상 계산에서 제외 (항상 기본 스타일)
    sections.push('invitation'); // InvitationSection
    sections.push('date'); // DateSection
    sections.push('venue'); // VenueSection

    if (galleryPosition === 'middle') {
      sections.push('gallery-middle'); // GallerySection (middle)
    }

    if (showRsvp) {
      sections.push('rsvp'); // RsvpSection
    }

    sections.push('account'); // AccountSection

    if (galleryPosition === 'bottom') {
      sections.push('gallery-bottom'); // GallerySection (bottom)
    }

    // 각 섹션에 색상 인덱스 할당 (0부터 시작하여 번갈아가며)
    const colorMap: Record<string, 'white' | 'beige'> = {};
    sections.forEach((section, index) => {
      colorMap[section] = index % 2 === 0 ? 'white' : 'beige';
    });

    return colorMap;
  }, [galleryPosition, showRsvp]);

  return (
    <DesignContext.Provider value={design}>
      <Frame data-design={design}>
        {design === 'doodle' && <DoodleDefs />}
        {/* 3안: 화면 뒤에 붙어 있는 배경 사진. 틀의 맨 앞에 있어야 끝까지 따라 내려온다 */}
        {design === 'lock' && <LockWall />}
        <MainSection />
        <InvitationSection bgColor={sectionColorMap['invitation']} />
        <DateSection bgColor={sectionColorMap['date']} />
        <VenueSection bgColor={sectionColorMap['venue']} />
        {galleryPosition === 'middle' && <GallerySection bgColor={sectionColorMap['gallery-middle']} />}
        {showRsvp && <RsvpSection bgColor={sectionColorMap['rsvp']} />}
        <AccountSection bgColor={sectionColorMap['account']} />
        {galleryPosition === 'bottom' && <GallerySection bgColor={sectionColorMap['gallery-bottom']} />}
        <Footer />
        <MusicButton />
      </Frame>
    </DesignContext.Provider>
  );
}

/*
 * 청첩장 본문 틀.
 * 휴대폰에서는 화면을 꽉 채우고, PC·태블릿에서는 휴대폰 너비(430px)로 가운데 정렬해
 * 어떤 기기에서 열어도 같은 비율로 보이게 한다.
 */
const Frame = styled.main`
  position: relative;
  width: 100%;
  max-width: 430px;
  min-height: 100vh;
  margin: 0 auto;
  background-color: var(--paper);
  overflow-x: clip;
  counter-reset: scene;
  transition: background-color 0.6s ease;

  /* 3안: 바탕은 배경 사진이 덮는다 */
  &[data-design='lock'] {
    background-color: #0e0e10;
  }

  @media (min-width: 431px) {
    box-shadow: 0 0 0 1px rgba(44, 40, 37, 0.04), 0 24px 80px rgba(44, 40, 37, 0.14);
  }
`;
