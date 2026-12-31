'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import Image from 'next/image';
import { weddingConfig } from '../../config/wedding-config';
import { weddingText as TEXT } from '../../config/wedding-text';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  Reveal,
  Section,
  SectionHeading,
  SectionTone,
} from '../ui';
import { Design, useDesign } from '../design';
import { DoodleHeart } from '../doodle/art';
import GalleryStrip from './GalleryStrip';

interface GallerySectionProps {
  bgColor?: SectionTone;
}

const pad = (value: number) => String(value).padStart(2, '0');

/* 옆으로 넘기기(scroll) 또는 바둑판(grid) */
const GALLERY_LAYOUTS: Partial<Record<Design, 'scroll' | 'grid'>> = {
  doodle: 'scroll',
  lock: 'grid',
  player: 'scroll',
  story: 'grid',
  series: 'scroll',
  delivery: 'grid',
  receipt: 'grid',
};

const GallerySection = ({ bgColor = 'white' }: GallerySectionProps) => {
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // 스크롤 레이아웃에서 가운데에 와 있는 사진 번호
  const [activeIndex, setActiveIndex] = useState(0);
  // 확대 보기 중인 사진 번호 (-1 이면 닫힘)
  const [expandedIndex, setExpandedIndex] = useState(-1);
  const [isExpandedImageLoading, setIsExpandedImageLoading] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // 2안(낙서 그림)은 필름 스트립 대신, 사진을 좌우로 한 장씩 넘겨 보는 방식을 쓴다
  const design = useDesign();
  // 안마다 사진을 보여 주는 방식이 정해져 있다. 1안만 설정 파일의 gallery.layout 을 따른다
  const galleryLayout =
    design === 'film' ? weddingConfig.gallery.layout || 'strip' : GALLERY_LAYOUTS[design] ?? 'grid';
  const isExpanded = expandedIndex >= 0;

  // API에서 갤러리 이미지 목록 가져오기 (실패하면 설정 파일의 목록 사용)
  useEffect(() => {
    const fetchGalleryImages = async () => {
      try {
        const response = await fetch('/api/gallery');
        if (!response.ok) throw new Error('갤러리 이미지를 불러오는데 실패했습니다');

        const data = await response.json();
        setImages(data.images && data.images.length > 0 ? data.images : weddingConfig.gallery.images);
      } catch (err) {
        console.error('갤러리 이미지 로드 오류:', err);
        setImages(weddingConfig.gallery.images);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGalleryImages();
  }, []);

  /* ---------------------------- 스크롤 레이아웃 ---------------------------- */

  // 가로 스크롤 위치로부터 가운데 사진 번호 계산
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const center = container.scrollLeft + container.clientWidth / 2;
    let closest = 0;
    let closestDistance = Infinity;

    Array.from(container.children).forEach((child, index) => {
      const element = child as HTMLElement;
      // 맨 끝의 손글씨 쪽지는 사진이 아니므로 번호를 세지 않는다
      if (element.dataset.note) return;
      const distance = Math.abs(element.offsetLeft + element.offsetWidth / 2 - center);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = index;
      }
    });

    setActiveIndex(closest);
  }, []);

  const scrollToIndex = (index: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const target = container.children[Math.max(0, Math.min(images.length - 1, index))] as
      | HTMLElement
      | undefined;
    if (!target) return;

    container.scrollTo({
      left: target.offsetLeft - (container.clientWidth - target.offsetWidth) / 2,
      behavior: 'smooth',
    });
  };

  /* ------------------------------ 확대 보기 ------------------------------ */

  const openExpanded = (index: number) => {
    setExpandedIndex(index);
    setIsExpandedImageLoading(true);
    document.body.style.overflow = 'hidden';
  };

  const closeExpanded = useCallback(() => {
    setExpandedIndex(-1);
    setIsExpandedImageLoading(false);
    document.body.style.overflow = '';
    // 열 때 쌓아 둔 히스토리 항목 정리
    if (window.history.state && window.history.state.expandedImage) {
      window.history.back();
    }
  }, []);

  const goToPreviousImage = useCallback(() => {
    if (expandedIndex <= 0) return;
    setExpandedIndex(expandedIndex - 1);
    setIsExpandedImageLoading(true);
  }, [expandedIndex]);

  const goToNextImage = useCallback(() => {
    if (expandedIndex < 0 || expandedIndex >= images.length - 1) return;
    setExpandedIndex(expandedIndex + 1);
    setIsExpandedImageLoading(true);
  }, [expandedIndex, images.length]);

  // 브라우저(안드로이드) 뒤로가기로 확대 보기를 닫을 수 있게 처리
  useEffect(() => {
    if (!isExpanded) return;

    window.history.pushState({ expandedImage: true }, '');

    const handlePopState = () => {
      setExpandedIndex(-1);
      setIsExpandedImageLoading(false);
      document.body.style.overflow = '';
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isExpanded]);

  // 확대 보기: 좌우 스와이프
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!isExpanded || !overlay) return;

    let startX = 0;
    let startY = 0;

    const handleTouchStart = (event: TouchEvent) => {
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    };

    const handleTouchEnd = (event: TouchEvent) => {
      const deltaX = event.changedTouches[0].clientX - startX;
      const deltaY = event.changedTouches[0].clientY - startY;

      // 수평 이동이 더 클 때만 사진 전환
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
        if (deltaX > 0) goToPreviousImage();
        else goToNextImage();
      }
    };

    overlay.addEventListener('touchstart', handleTouchStart, { passive: true });
    overlay.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      overlay.removeEventListener('touchstart', handleTouchStart);
      overlay.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isExpanded, goToPreviousImage, goToNextImage]);

  // 확대 보기: 키보드(←, →, Esc)와 마우스 휠
  useEffect(() => {
    if (!isExpanded) return;

    let lastWheelAt = 0;
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      // 트랙패드처럼 휠 이벤트가 연달아 들어와도 한 번에 한 장씩만 넘긴다
      const now = Date.now();
      if (now - lastWheelAt < 350) return;
      lastWheelAt = now;

      if (event.deltaY > 0) goToNextImage();
      else if (event.deltaY < 0) goToPreviousImage();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goToPreviousImage();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goToNextImage();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        closeExpanded();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('wheel', handleWheel);
    };
  }, [isExpanded, goToPreviousImage, goToNextImage, closeExpanded]);

  // 섹션이 사라질 때 스크롤 잠금이 남지 않도록
  useEffect(
    () => () => {
      document.body.style.overflow = '';
    },
    []
  );

  /* -------------------------------- 렌더 -------------------------------- */

  if (isLoading) {
    return (
      <Section $bgColor={bgColor}>
        <SectionHeading eyebrow="Gallery" />
        <Placeholder>{TEXT.gallery.loading}</Placeholder>
      </Section>
    );
  }

  if (images.length === 0) {
    return (
      <Section $bgColor={bgColor}>
        <SectionHeading eyebrow="Gallery" />
        <Placeholder>{TEXT.gallery.empty}</Placeholder>
      </Section>
    );
  }

  const lightbox = isExpanded && (
      <Lightbox ref={overlayRef} onClick={closeExpanded} data-no-tap="true" aria-modal="true" role="dialog" aria-label="사진 크게 보기">
        <LightboxTop onClick={(event) => event.stopPropagation()}>
          <LightboxCounter>
            {expandedIndex + 1} <i>/</i> {images.length}
          </LightboxCounter>
          <LightboxButton type="button" onClick={closeExpanded} aria-label="닫기">
            <CloseIcon />
          </LightboxButton>
        </LightboxTop>

        <LightboxStage>
          {isExpandedImageLoading && <Spinner aria-hidden="true" />}
          <LightboxImage key={images[expandedIndex]} $isLoading={isExpandedImageLoading}>
            <Image
              src={images[expandedIndex]}
              alt={`확대된 웨딩 갤러리 이미지 ${expandedIndex + 1}`}
              fill
              sizes="100vw"
              quality={90}
              style={{ objectFit: 'contain' }}
              draggable={false}
              onContextMenu={(event) => event.preventDefault()}
              onClick={(event) => event.stopPropagation()}
              onLoad={() => setIsExpandedImageLoading(false)}
              onError={() => setIsExpandedImageLoading(false)}
            />
          </LightboxImage>
        </LightboxStage>

        {expandedIndex > 0 && (
          <LightboxNav
            type="button"
            $side="left"
            onClick={(event) => {
              event.stopPropagation();
              goToPreviousImage();
            }}
            aria-label="이전 사진"
          >
            <ChevronLeftIcon size={22} />
          </LightboxNav>
        )}
        {expandedIndex < images.length - 1 && (
          <LightboxNav
            type="button"
            $side="right"
            onClick={(event) => {
              event.stopPropagation();
              goToNextImage();
            }}
            aria-label="다음 사진"
          >
            <ChevronRightIcon size={22} />
          </LightboxNav>
        )}
      </Lightbox>
  );

  // 스크롤 필름: 내리면 사진이 필름 띠처럼 옆으로 흐른다
  // (이때는 설정 파일의 gallery.layout 값을 쓰지 않는다)
  if (galleryLayout === 'strip') {
    return (
      <>
        <GalleryStrip images={images} onOpen={openExpanded} />
        {lightbox}
      </>
    );
  }

  return (
    <Section $bgColor={bgColor} id="gallery">
      <SectionHeading eyebrow="Gallery" />

      {galleryLayout === 'grid' ? (
        <Reveal>
          <GalleryGrid>
            {images.map((image, index) => (
              <GridItem
                key={image}
                type="button"
                $featured={index % 5 === 0}
                onClick={() => openExpanded(index)}
                aria-label={`사진 ${index + 1} 크게 보기`}
              >
                <Image
                  src={image}
                  alt={`웨딩 갤러리 이미지 ${index + 1}`}
                  fill
                  sizes="(max-width: 430px) 100vw, 430px"
                  quality={85}
                  priority={index < 3}
                  style={{ objectFit: 'cover' }}
                  draggable={false}
                  onContextMenu={(event) => event.preventDefault()}
                />
              </GridItem>
            ))}
          </GalleryGrid>
        </Reveal>
      ) : (
        <Reveal>
          <Carousel ref={scrollContainerRef} onScroll={handleScroll}>
            {images.map((image, index) => (
              <Slide
                key={image}
                type="button"
                $active={index === activeIndex}
                onClick={() => openExpanded(index)}
                aria-label={`사진 ${index + 1} 크게 보기`}
              >
                <Image
                  src={image}
                  alt={`웨딩 갤러리 이미지 ${index + 1}`}
                  fill
                  sizes="(max-width: 430px) 66vw, 284px"
                  quality={85}
                  priority={index < 2}
                  style={{ objectFit: 'cover' }}
                  draggable={false}
                  onContextMenu={(event) => event.preventDefault()}
                />
              </Slide>
            ))}
            {/* 2안: 마지막 사진 뒤에 손글씨 쪽지 한 장 */}
            {design === 'doodle' && (
              <EndNote data-note="true" aria-hidden="true">
                <DoodleHeart />
                <span>{TEXT.gallery.doodleNote}</span>
              </EndNote>
            )}
          </Carousel>

          <CarouselControls>
            <ArrowButton
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="이전 사진"
            >
              <ChevronLeftIcon size={18} />
            </ArrowButton>

            <Counter aria-live="polite">
              <b>{pad(activeIndex + 1)}</b>
              <ProgressTrack aria-hidden="true">
                <ProgressFill style={{ transform: `scaleX(${(activeIndex + 1) / images.length})` }} />
              </ProgressTrack>
              <span>{pad(images.length)}</span>
            </Counter>

            <ArrowButton
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex === images.length - 1}
              aria-label="다음 사진"
            >
              <ChevronRightIcon size={18} />
            </ArrowButton>
          </CarouselControls>

          <Hint>{TEXT.gallery.hint}</Hint>
        </Reveal>
      )}

      {lightbox}
    </Section>
  );
};

const Placeholder = styled.div`
  padding: 3rem 1rem;
  font-size: 0.875rem;
  color: var(--ink-faint);
`;

/* ---------------------------- 스크롤 레이아웃 ---------------------------- */

const Carousel = styled.div`
  /* 사진 한 장의 너비 (화면 너비 기준, 양옆 사진이 살짝 보이도록) */
  --slide: min(66vw, 17.75rem);
  --gap: 0.75rem;

  display: flex;
  align-items: center;
  gap: var(--gap);
  /* 섹션 좌우 여백을 뚫고 화면 끝까지 사진이 이어지도록 */
  margin: 0 -1.75rem;
  padding: 0.75rem 0;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  -ms-overflow-style: none;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  /* 첫 장과 마지막 장도 가운데에 올 수 있도록 양 끝에 빈 칸을 둔다 */
  &::before,
  &::after {
    content: '';
    flex: 0 0 calc((100% - var(--slide)) / 2 - var(--gap));
  }

  @media (max-width: 360px) {
    margin: 0 -1.25rem;
  }

  /* 2안: 삐뚤게 붙인 사진의 모서리가 잘리지 않도록 위아래를 넉넉히 둔다 */
  [data-design='doodle'] & {
    --slide: min(70vw, 18.5rem);
    --gap: 1.125rem;
    padding: 1.5rem 0;
  }
`;

const Slide = styled.button<{ $active: boolean }>`
  position: relative;
  flex: 0 0 var(--slide);
  aspect-ratio: 3 / 4;
  padding: 0;
  border: none;
  border-radius: var(--radius-img);
  background-color: var(--line);
  overflow: hidden;
  cursor: pointer;
  scroll-snap-align: center;
  /* 가운데 사진만 또렷하게, 양옆은 살짝 물러나 보이게 */
  transform: scale(${(props) => (props.$active ? 1 : 0.94)});
  opacity: ${(props) => (props.$active ? 1 : 0.55)};
  box-shadow: ${(props) => (props.$active ? '0 14px 34px rgba(44, 40, 37, 0.16)' : 'none')};
  transition: transform 0.5s var(--ease), opacity 0.5s var(--ease), box-shadow 0.5s var(--ease);

  /* 2안: 펜으로 테두리를 두르고 한 장씩 삐뚤게 붙인다 (옆 사진도 흐리게 하지 않는다) */
  [data-design='doodle'] & {
    border: 2px solid var(--ink);
    box-shadow: none;
    opacity: 1;
    rotate: -1.6deg;
  }

  [data-design='doodle'] &:nth-child(even) {
    rotate: 1.4deg;
  }

  [data-design='doodle'] &:nth-child(3n) {
    rotate: 0.5deg;
  }
`;

/* 2안에서 마지막 사진 뒤에 붙는 손글씨 쪽지 */
const EndNote = styled.div`
  display: flex;
  flex: 0 0 calc(var(--slide) * 0.8);
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.875rem;
  aspect-ratio: 3 / 4;
  rotate: 3deg;
  scroll-snap-align: center;
  font-family: var(--font-display);
  font-size: 1.625rem;
  font-weight: 700;
  line-height: 1.35;
  white-space: pre-line;
  text-align: center;
  color: var(--ink);

  svg {
    width: 3.25rem;
    height: 3rem;
  }
`;

const CarouselControls = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.25rem;
  margin-top: 1.5rem;
`;

const ArrowButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: 50%;
  background-color: var(--surface);
  color: var(--ink);
  cursor: pointer;
  transition: opacity 0.25s ease, border-color 0.25s ease, transform 0.15s ease;

  &:active:not(:disabled) {
    transform: scale(0.94);
  }

  &:disabled {
    opacity: 0.35;
    cursor: default;
  }

  /* 2안: 손으로 그린 동그라미 */
  [data-design='doodle'] & {
    border-width: 2px;
    border-radius: 58% 42% 55% 45% / 46% 56% 44% 54%;
  }

  @media (hover: hover) {
    &:hover:not(:disabled) {
      border-color: var(--accent);
    }
  }
`;

const Counter = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-family: var(--font-display);
  font-style: var(--display-style);
  font-weight: var(--display-weight);
  font-size: 1rem;
  font-variant-numeric: tabular-nums lining-nums;
  color: var(--ink-faint);

  b {
    font-weight: var(--w-strong);
    color: var(--ink);
  }

  [data-design='doodle'] & {
    font-size: 1.25rem;
    color: var(--ink-soft);
  }
`;

const ProgressTrack = styled.span`
  display: block;
  width: 4.5rem;
  height: 1px;
  background-color: var(--line);
  overflow: hidden;

  /* 2안: 펜으로 그은 굵은 선 */
  [data-design='doodle'] & {
    height: 3px;
    border-radius: 2px;
    background-color: #D5D7DC;
  }
`;

const ProgressFill = styled.span`
  display: block;
  width: 100%;
  height: 100%;
  background-color: var(--accent);
  transform-origin: left center;
  transition: transform 0.45s var(--ease);
`;

const Hint = styled.p`
  margin-top: 1.25rem;
  font-size: 0.75rem;
  color: var(--ink-faint);

  [data-design='doodle'] & {
    font-size: 0.875rem;
  }
`;

/* ----------------------------- 그리드 레이아웃 ----------------------------- */

const GalleryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.375rem;
  max-width: 26rem;
  margin: 0 auto;

  /* 2안: 사진을 한 장씩 붙여 놓은 것처럼 사이를 띄운다 */
  [data-design='doodle'] & {
    gap: 1rem 0.875rem;
    padding: 0 0.25rem;
  }

  /* 3안: 휴대폰 사진 앱처럼 정사각형 사진을 세 칸씩 촘촘히 (5안·8안도 같은 모양) */
  [data-design='story'] &,
  [data-design='receipt'] &,
  [data-design='lock'] & {
    grid-template-columns: repeat(3, 1fr);
    gap: 2px;
    border-radius: var(--radius);
    overflow: hidden;
  }
`;

/* 다섯 장마다 한 장은 두 칸을 모두 차지하는 큰 사진으로 리듬을 준다 */
const GridItem = styled.button<{ $featured: boolean }>`
  position: relative;
  grid-column: ${(props) => (props.$featured ? '1 / -1' : 'auto')};
  aspect-ratio: ${(props) => (props.$featured ? '4 / 5' : '3 / 4')};
  padding: 0;
  border: none;
  border-radius: var(--radius-img);
  background-color: var(--line);
  overflow: hidden;
  cursor: pointer;

  img {
    transition: transform 0.8s var(--ease);
  }

  /* 2안: 펜으로 테두리를 두르고 조금씩 삐뚤게 붙인다 */
  [data-design='doodle'] & {
    border: 2px solid var(--ink);
    rotate: -1.2deg;
  }

  [data-design='doodle'] &:nth-child(even) {
    rotate: 1.5deg;
  }

  [data-design='doodle'] &:nth-child(3n) {
    rotate: 0.6deg;
  }

  /* 8안: 영수증에 찍힌 사진처럼 흑백으로. 눌러서 크게 보면 원래 색이다 */
  [data-design='receipt'] & img {
    filter: grayscale(1) contrast(1.25) brightness(1.05);
  }

  /* 3안: 큰 사진 없이 모두 같은 크기 (둥근 모서리는 바깥 틀이 맡는다) */
  [data-design='story'] &,
  [data-design='receipt'] &,
  [data-design='lock'] & {
    grid-column: auto;
    aspect-ratio: 1;
    border-radius: 0;
  }

  @media (hover: hover) {
    &:hover img {
      transform: scale(1.04);
    }
  }
`;

/* ------------------------------- 확대 보기 ------------------------------- */

const overlayIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const imageIn = keyframes`
  from { opacity: 0; transform: scale(0.985); }
  to { opacity: 1; transform: scale(1); }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const Lightbox = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  background-color: #141210;
  animation: ${overlayIn} 0.3s ease both;
  touch-action: pan-y pinch-zoom;
`;

const LightboxTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  padding: calc(0.75rem + env(safe-area-inset-top, 0px)) 0.75rem 0.5rem 1.25rem;
  color: #fff;
`;

const LightboxCounter = styled.p`
  font-family: var(--font-display);
  font-style: var(--display-style);
  font-weight: var(--display-weight);
  font-size: 1rem;
  letter-spacing: 0.06em;
  font-variant-numeric: lining-nums;
  color: rgba(255, 255, 255, 0.9);

  i {
    margin: 0 0.25rem;
    opacity: 0.5;
  }
`;

const LightboxButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border: none;
  border-radius: 50%;
  background: none;
  color: #fff;
  cursor: pointer;
`;

const LightboxStage = styled.div`
  position: relative;
  flex: 1;
  min-height: 0;
  margin-bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px));
`;

const LightboxImage = styled.div<{ $isLoading: boolean }>`
  position: absolute;
  inset: 0;
  opacity: ${(props) => (props.$isLoading ? 0.4 : 1)};
  transition: opacity 0.3s ease;
  animation: ${imageIn} 0.45s var(--ease) both;
`;

const LightboxNav = styled.button<{ $side: 'left' | 'right' }>`
  position: absolute;
  top: 50%;
  ${(props) => props.$side}: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-top: -1.375rem;
  border: none;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.12);
  color: #fff;
  cursor: pointer;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
`;

const Spinner = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 1;
  width: 2rem;
  height: 2rem;
  margin: -1rem 0 0 -1rem;
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-top-color: #fff;
  border-radius: 50%;
  animation: ${spin} 0.9s linear infinite;
`;

export default GallerySection;
