'use client';

import React from 'react';
import styled from 'styled-components';
import { weddingText as TEXT } from '../../config/wedding-text';
import { openRsvp } from '../../lib/rsvp';
import { lines } from '../../lib/text';
import { GhostButton, PrimaryButton, Reveal, Section, SectionHeading, SectionTone } from '../ui';

interface RsvpSectionProps {
  bgColor?: SectionTone;
}

/**
 * 참석 여부 구역: 물음 하나와 단추 둘만 둔다.
 * 단추를 누르면 아래에서 참석 창(src/components/rsvp/RsvpSheet.tsx)이 올라온다.
 */
const RsvpSection = ({ bgColor = 'white' }: RsvpSectionProps) => (
  <Section $bgColor={bgColor}>
    <SectionHeading eyebrow="R.S.V.P." />

    <Reveal>
      <Lead>{lines(TEXT.rsvp.lead)}</Lead>
    </Reveal>

    <Reveal>
      <Choices>
        <PrimaryButton type="button" onClick={() => openRsvp(true)}>
          {TEXT.rsvp.yes}
        </PrimaryButton>
        <GhostButton type="button" onClick={() => openRsvp(false)}>
          {TEXT.rsvp.no}
        </GhostButton>
      </Choices>
    </Reveal>
  </Section>
);

const Lead = styled.p`
  margin-bottom: 1.75rem;
  font-size: 0.9375rem;
  line-height: 1.9;
  color: var(--ink-soft);

  /* 머리말이 왼쪽에 붙는 안은 글도 왼쪽에 맞춘다 */
  [data-design='lock'] &,
  [data-design='player'] &,
  [data-design='story'] &,
  [data-design='series'] &,
  [data-design='delivery'] & {
    text-align: left;
  }

  [data-design='doodle'] & {
    font-size: 1.0625rem;
  }

  [data-design='story'] & {
    font-size: 1.0625rem;
    line-height: 1.75;
  }
`;

const Choices = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  max-width: 24rem;
  margin: 0 auto;

  button {
    min-height: 3.25rem;
    padding: 0 0.5rem;
  }

  /* 5안: 한 장을 통째로 쓰므로 단추를 크게 위아래로 쌓는다 */
  [data-design='story'] & {
    grid-template-columns: 1fr;
    gap: 0.625rem;
    max-width: none;
  }

  [data-design='story'] & button {
    min-height: 3.75rem;
    font-size: 1.0625rem;
  }
`;

export default RsvpSection;
