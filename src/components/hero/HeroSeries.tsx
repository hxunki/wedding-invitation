'use client';

import styled from 'styled-components';
import Image from 'next/image';
import { weddingConfig } from '../../config/wedding-config';
import { useBgm } from '../../lib/bgm';
import { scrollToSection } from '../design';
import { openRsvp } from '../../lib/rsvp';
import { heroData } from './shared';
import { weddingText as TEXT } from '../../config/wedding-text';
import { fill } from '../../lib/text';

/*
 * 6안 첫 화면 — 새 시리즈 공개
 * 영상 서비스의 작품 소개 화면처럼 보인다.
 *   - "재생"을 누르면 (음원이 있을 때) 배경음악이 나오고 1화, 곧 초대 글로 내려간다.
 *   - 회차 목록의 그림을 누르면 그 구역으로 바로 간다.
 */

const HeroSeries = () => {
  const hero = heroData();
  const { year, month, day } = weddingConfig.date;
  const { groom, bride } = weddingConfig.invitation;
  const stills = weddingConfig.gallery.images;
  const bgm = useBgm();

  const showRsvp = weddingConfig.rsvp?.enabled ?? true;
  const showGuestbook = weddingConfig.guestbook?.enabled ?? false;
  const galleryPosition = weddingConfig.gallery.position || 'middle';

  // 아래에 실제로 나오는 구역 순서와 같아야 "○화" 번호가 맞는다 (src/components/InvitationPage.tsx)
  const episodes = [
    { section: 'Invitation', name: TEXT.sections.invitation.episode },
    { section: 'Calendar', name: TEXT.sections.date.episode },
    { section: 'Location', name: TEXT.sections.venue.episode },
    ...(galleryPosition === 'middle' ? [{ section: 'Gallery', name: TEXT.sections.gallery.episode }] : []),
    ...(showRsvp ? [{ section: 'R.S.V.P.', name: TEXT.sections.rsvp.episode }] : []),
    { section: 'With Heart', name: TEXT.sections.account.episode },
    ...(showGuestbook ? [{ section: 'Guestbook', name: TEXT.sections.guestbook.episode }] : []),
    ...(galleryPosition === 'bottom' ? [{ section: 'Gallery', name: TEXT.sections.gallery.episode }] : []),
  ];

  const play = () => {
    if (bgm.available && !bgm.playing) bgm.toggle();
    scrollToSection('Invitation');
  };

  const parents = [
    [groom.father, groom.mother].filter(Boolean).join('·'),
    [bride.father, bride.mother].filter(Boolean).join('·'),
  ].filter(Boolean);

  return (
    <Shell>
      <Poster>
        <Image
          src={hero.image}
          alt="웨딩 메인 사진"
          fill
          priority
          sizes="(max-width: 430px) 100vw, 430px"
          quality={90}
          style={{ objectFit: 'cover', objectPosition: '60% 100%' }}
        />
        <Fade aria-hidden="true" />
      </Poster>

      <Body>
        <Tag>
          <i />
          {TEXT.series.tag}
        </Tag>
        <Title>{TEXT.series.title}</Title>
        <MetaRow>
          <em>{TEXT.series.match}</em>
          <span>{year}</span>
          <span>{TEXT.series.genre}</span>
          <Badge>{TEXT.series.rating}</Badge>
          <span>{TEXT.series.release}</span>
        </MetaRow>

        <Buttons>
          <PlayButton type="button" onClick={play}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
            {TEXT.series.play}
          </PlayButton>
          {showRsvp ? (
            <SubButton type="button" onClick={() => openRsvp(true)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
              {TEXT.series.rsvpButton}
            </SubButton>
          ) : (
            <SubButton type="button" onClick={() => scrollToSection('Location')}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 21s-6.500-6-6.500-10.800a6.500 6.500 0 0 1 13 0C18.500 15 12 21 12 21zm0-8.300a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z"
                  fillRule="evenodd"
                />
              </svg>
              {TEXT.series.venueButton}
            </SubButton>
          )}
        </Buttons>

        <Story>
          {fill(TEXT.series.synopsis, { 년: year, 월: month, 일: day })}
        </Story>
        <Credits>
          <span>{TEXT.series.cast}</span> {groom.name}, {bride.name}
          {parents.length > 0 && (
            <>
              <br />
              <span>{TEXT.series.producers}</span> {parents.join(', ')}
            </>
          )}
        </Credits>

        <RowTitle>{TEXT.series.episodes}</RowTitle>
        <Row>
          {episodes.map((episode, index) => (
            <Episode key={`${episode.section}-${index}`} type="button" onClick={() => scrollToSection(episode.section)}>
              <Still>
                <Image src={stills[index % stills.length] ?? hero.image} alt="" fill sizes="160px" style={{ objectFit: 'cover' }} />
              </Still>
              <b>
                {index + 1}
                {TEXT.series.episodeUnit} {episode.name}
              </b>
            </Episode>
          ))}
        </Row>
      </Body>
    </Shell>
  );
};

const RED = '#f0354f';

const Shell = styled.section`
  position: relative;
  overflow: hidden;
  background-color: #0a0a0c;
  color: #ffffff;
`;

const Poster = styled.div`
  position: relative;
  height: 58vh;
  height: 58svh;
  min-height: 20rem;
`;

const Fade = styled.div`
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(10, 10, 12, 0.4) 0%, rgba(10, 10, 12, 0) 20%),
    linear-gradient(0deg, #0a0a0c 0%, rgba(10, 10, 12, 0.82) 16%, rgba(10, 10, 12, 0) 48%);
`;

const Body = styled.div`
  position: relative;
  margin-top: -5rem;
  padding: 0 1.25rem;
`;

const Tag = styled.p`
  display: flex;
  align-items: center;
  gap: 0.4375rem;
  font-size: 0.75rem;
  font-weight: 650;
  letter-spacing: 0.22em;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.86);

  i {
    width: 0.25rem;
    height: 0.875rem;
    border-radius: 1px;
    background-color: ${RED};
  }
`;

const Title = styled.h1`
  margin-top: 0.375rem;
  font-size: 2.625rem;
  font-weight: 850;
  letter-spacing: -0.05em;
  line-height: 1.15;

  @media (max-width: 360px) {
    font-size: 2.25rem;
  }
`;

const MetaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
  margin-top: 0.625rem;
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.72);

  em {
    font-style: normal;
    font-weight: 700;
    color: #4cd97b;
  }
`;

const Badge = styled.span`
  padding: 0.0625rem 0.3125rem;
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 0.1875rem;
  font-size: 0.6875rem;
  font-weight: 600;
`;

const Buttons = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;

  button {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    height: 2.875rem;
    padding: 0;
    border: 0;
    border-radius: 0.375rem;
    font-size: 1rem;
    font-weight: 700;
    cursor: pointer;
    transition: transform 0.15s ease;
  }

  button:active {
    transform: scale(0.97);
  }

  svg {
    width: 1.375rem;
    height: 1.375rem;
    fill: currentColor;
  }
`;

const PlayButton = styled.button`
  background-color: #ffffff;
  color: #0a0a0c;
`;

const SubButton = styled.button`
  background-color: rgba(255, 255, 255, 0.14);
  color: #ffffff;
`;

const Story = styled.p`
  margin-top: 1.125rem;
  font-size: 0.9375rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.92);
`;

const Credits = styled.p`
  margin-top: 0.625rem;
  font-size: 0.8125rem;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.82);

  span {
    margin-right: 0.25rem;
    color: rgba(255, 255, 255, 0.5);
  }
`;

const RowTitle = styled.h2`
  margin: 1.5rem 0 0.625rem;
  font-size: 1.0625rem;
  font-weight: 750;
  line-height: 1.4;
`;

/* 옆으로 밀어 보는 회차 목록 */
const Row = styled.div`
  display: flex;
  gap: 0.5rem;
  margin: 0 -1.25rem;
  padding: 0 1.25rem 2rem;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Episode = styled.button`
  flex: 0 0 9.5rem;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  text-align: left;
  scroll-snap-align: start;
  cursor: pointer;

  b {
    display: block;
    margin-top: 0.4375rem;
    font-size: 0.8125rem;
    font-weight: 600;
    line-height: 1.4;
  }
`;

const Still = styled.div`
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 0.25rem;
  background-color: #1a1a1d;
`;

export default HeroSeries;
