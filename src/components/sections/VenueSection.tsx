'use client';

import React, { useState } from 'react';
import styled from 'styled-components';
import Image from 'next/image';
import { weddingConfig } from '../../config/wedding-config';
import { weddingText as TEXT } from '../../config/wedding-text';
import {
  Accordion,
  BusIcon,
  CarIcon,
  PhoneIcon,
  Reveal,
  Section,
  SectionHeading,
  SectionTone,
  SubwayIcon,
} from '../ui';
import VenueMap from './VenueMap';

interface VenueSectionProps {
  bgColor?: SectionTone;
}

type ShuttleSide = 'groom' | 'bride';

const VenueSection = ({ bgColor = 'white' }: VenueSectionProps) => {
  const { venue } = weddingConfig;

  const [expandedShuttle, setExpandedShuttle] = useState<ShuttleSide | null>(null);

  const toggleShuttle = (shuttle: ShuttleSide) => {
    setExpandedShuttle((current) => (current === shuttle ? null : shuttle));
  };

  // 길찾기 링크
  const navigateToNaver = () => {
    const naverMapsUrl = `https://map.naver.com/p/directions/-/-/-/walk/place/${venue.placeId}?c=${venue.mapZoom},0,0,0,dh`;
    window.open(naverMapsUrl, '_blank', 'noopener,noreferrer');
  };

  const navigateToKakao = () => {
    const { latitude, longitude } = venue.coordinates;
    const name = encodeURIComponent(venue.name);
    window.open(`https://map.kakao.com/link/to/${name},${latitude},${longitude}`, '_blank', 'noopener,noreferrer');
  };

  const navigateToGoogle = () => {
    const { latitude, longitude } = venue.coordinates;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`, '_blank', 'noopener,noreferrer');
  };

  const navigateToTmap = () => {
    const { latitude, longitude } = venue.coordinates;
    const name = encodeURIComponent(venue.name);

    // TMAP 앱 실행 시도 후, 앱이 없으면 TMAP 웹사이트로 이동
    window.location.href = `tmap://route?goalname=${name}&goaly=${latitude}&goalx=${longitude}`;
    setTimeout(() => {
      if (document.hidden) return; // 앱이 실행되었으면 아무것도 하지 않음
      window.location.href = 'https://tmap.co.kr';
    }, 1000);
  };

  const navigators = [
    { label: TEXT.venue.naver, icon: '/images/map/naver-map.png', onClick: navigateToNaver },
    { label: TEXT.venue.kakao, icon: '/images/map/kakao-map.png', onClick: navigateToKakao },
    { label: TEXT.venue.google, icon: '/images/map/google-map.png', onClick: navigateToGoogle },
    // public/images/map/tmap-map.png 이 네이버 아이콘과 같은 파일이라 글자 아이콘으로 대신한다
    { label: TEXT.venue.tmap, icon: null, onClick: navigateToTmap },
  ];

  const shuttles = [
    { side: 'groom' as const, title: TEXT.venue.groomShuttle, info: venue.groomShuttle },
    { side: 'bride' as const, title: TEXT.venue.brideShuttle, info: venue.brideShuttle },
  ];

  return (
    <Section $bgColor={bgColor}>
      <SectionHeading eyebrow="Location" />

      <Reveal>
        <VenueName>{venue.name}</VenueName>
        <VenueAddress>{venue.address}</VenueAddress>
        <VenueTel href={`tel:${venue.tel}`}>
          <PhoneIcon size={14} />
          {venue.tel}
        </VenueTel>
      </Reveal>

      <Reveal>
        <VenueMap />

        <NavigatorList>
          {navigators.map((navigator) => (
            <NavigatorButton key={navigator.label} type="button" onClick={navigator.onClick}>
              {navigator.icon ? (
                <Image src={navigator.icon} alt="" width={30} height={30} />
              ) : (
                <Monogram aria-hidden="true">T</Monogram>
              )}
              <span>{navigator.label}</span>
            </NavigatorButton>
          ))}
        </NavigatorList>
      </Reveal>

      <Reveal>
        <InfoCard>
          <InfoRow>
            <InfoIcon>
              <SubwayIcon />
            </InfoIcon>
            <div>
              <InfoLabel>{TEXT.venue.subway}</InfoLabel>
              <InfoText>{venue.transportation.subway}</InfoText>
            </div>
          </InfoRow>
          <InfoRow>
            <InfoIcon>
              <BusIcon />
            </InfoIcon>
            <div>
              <InfoLabel>{TEXT.venue.bus}</InfoLabel>
              <InfoText>{venue.transportation.bus}</InfoText>
            </div>
          </InfoRow>
          <InfoRow>
            <InfoIcon>
              <CarIcon />
            </InfoIcon>
            <div>
              <InfoLabel>{TEXT.venue.parking}</InfoLabel>
              <InfoText>{venue.parking}</InfoText>
            </div>
          </InfoRow>
        </InfoCard>
      </Reveal>

      {/* 신랑·신부측 배차 안내 - 정보가 있을 때만 표시 */}
      {shuttles.some((shuttle) => shuttle.info) && (
        <Reveal>
          <ShuttleList>
            {shuttles.map(
              ({ side, title, info }) =>
                info && (
                  <Accordion
                    key={side}
                    title={title}
                    open={expandedShuttle === side}
                    onToggle={() => toggleShuttle(side)}
                  >
                    <ShuttleContent>
                      <ShuttleItem>
                        <InfoLabel>{TEXT.venue.shuttlePlace}</InfoLabel>
                        <InfoText>{info.location}</InfoText>
                      </ShuttleItem>
                      <ShuttleItem>
                        <InfoLabel>{TEXT.venue.shuttleTime}</InfoLabel>
                        <InfoText>{info.departureTime}</InfoText>
                      </ShuttleItem>
                      <ShuttleItem>
                        <InfoLabel>{TEXT.venue.shuttleGuide}</InfoLabel>
                        <ShuttleContact>
                          <InfoText>
                            {info.contact.name} ({info.contact.tel})
                          </InfoText>
                          <ShuttleCallButton href={`tel:${info.contact.tel}`}>
                            <PhoneIcon size={13} />
                            {TEXT.venue.shuttleCall}
                          </ShuttleCallButton>
                        </ShuttleContact>
                      </ShuttleItem>
                    </ShuttleContent>
                  </Accordion>
                )
            )}
          </ShuttleList>
        </Reveal>
      )}
    </Section>
  );
};

const VenueName = styled.h3`
  font-size: 1.1875rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.06em;
  color: var(--ink);
`;

const VenueAddress = styled.p`
  margin-top: 0.625rem;
  white-space: pre-line;
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--ink-soft);
`;

const VenueTel = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  margin-top: 0.875rem;
  padding: 0.375rem 0.875rem;
  border-radius: var(--radius-pill);
  background-color: var(--accent-soft);
  color: var(--accent-deep);
  font-size: 0.875rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.03em;
`;

const NavigatorList = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
  max-width: 26rem;
  margin: 0.75rem auto 0;
`;

const NavigatorButton = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0.875rem 0.25rem 0.75rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius-sm);
  background-color: var(--surface);
  box-shadow: var(--shadow-btn);
  cursor: pointer;
  transition: border-color 0.25s ease, transform 0.15s ease;

  img {
    border-radius: 8px;
  }

  span {
    font-size: 0.75rem;
    font-weight: var(--w-strong);
    line-height: 1.2;
    color: var(--ink-soft);
    white-space: nowrap;
  }

  &:active {
    transform: scale(0.96);
  }

  @media (hover: hover) {
    &:hover {
      border-color: var(--accent);
    }
  }
`;

const Monogram = styled.i`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background-color: var(--accent);
  color: var(--on-accent);
  font-family: var(--font-display);
  font-style: var(--display-style);
  font-weight: var(--display-weight);
  font-size: 1.0625rem;
  line-height: 1;
`;

const InfoCard = styled.div`
  max-width: 26rem;
  margin: 2rem auto 0;
  padding: 0 1.25rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius);
  background-color: var(--surface);
  box-shadow: var(--shadow-card);
  text-align: left;
`;

const InfoRow = styled.div`
  display: flex;
  gap: 0.875rem;
  padding: 1.25rem 0;

  & + & {
    border-top: 1px solid var(--line);
  }
`;

const InfoIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  margin-top: 0.125rem;
  color: var(--accent);
`;

const InfoLabel = styled.p`
  font-size: 0.9375rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.03em;
  color: var(--ink);

  [data-design='doodle'] & {
    font-size: 1.0625rem;
  }
`;

const InfoText = styled.p`
  margin-top: 0.25rem;
  white-space: pre-line;
  font-size: 0.875rem;
  line-height: 1.7;
  color: var(--ink-soft);

  [data-design='doodle'] & {
    font-size: 0.9375rem;
  }
`;

const ShuttleList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 26rem;
  margin: 0.75rem auto 0;
`;

const ShuttleContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem;
`;

const ShuttleItem = styled.div``;

const ShuttleContact = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const ShuttleCallButton = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  margin-top: 0.25rem;
  padding: 0.25rem 0.625rem;
  border-radius: var(--radius-pill);
  background-color: var(--accent-soft);
  color: var(--accent-deep);
  font-size: 0.75rem;
  font-weight: var(--w-strong);
`;

export default VenueSection;
