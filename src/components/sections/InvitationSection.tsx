'use client';

import React from 'react';
import styled from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import { Reveal, Section, SectionHeading, SectionTone } from '../ui';

interface InvitationSectionProps {
  bgColor?: SectionTone;
}

const hasText = (value?: string) => Boolean(value && value.trim() !== '');

const InvitationSection = ({ bgColor = 'white' }: InvitationSectionProps) => {
  const { invitation } = weddingConfig;

  // 빈 줄을 기준으로 문단을 나눠 문단마다 차례로 떠오르게 한다
  const paragraphs = invitation.message.split(/\n\s*\n/);

  const families = [
    { ...invitation.groom, role: '신랑', fallbackLabel: '아들' },
    { ...invitation.bride, role: '신부', fallbackLabel: '딸' },
  ];

  return (
    <Section $bgColor={bgColor}>
      <SectionHeading eyebrow="Invitation" title="소중한 분들을 초대합니다" />

      <Message>
        {paragraphs.map((paragraph, index) => (
          <Reveal key={index} delay={index * 0.12}>
            <Paragraph>{paragraph}</Paragraph>
          </Reveal>
        ))}
      </Message>

      <Reveal>
        <Ornament aria-hidden="true">
          <span />
          <i />
          <span />
        </Ornament>
      </Reveal>

      <Reveal>
        <FamilyList>
          {families.map((person) => {
            const parents = [person.father, person.mother].filter(hasText);

            return (
              <FamilyRow key={person.role}>
                {parents.length > 0 ? (
                  <>
                    <Parents>{parents.join(' · ')}</Parents>
                    <Relation>의 {person.label || person.fallbackLabel}</Relation>
                  </>
                ) : (
                  <Relation>{person.role}</Relation>
                )}
                <Name>{person.name}</Name>
              </FamilyRow>
            );
          })}
        </FamilyList>
      </Reveal>
    </Section>
  );
};

const Message = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
  max-width: 22rem;
  margin: 0 auto;
`;

const Paragraph = styled.p`
  white-space: pre-line;
  font-size: 0.9688rem;
  line-height: 2.15;
  letter-spacing: 0.02em;
  color: var(--ink);
`;

const Ornament = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  margin: 3rem auto;

  span {
    width: 2.75rem;
    height: 1px;
    background-color: var(--line);
  }

  i {
    width: 5px;
    height: 5px;
    background-color: var(--accent);
    transform: rotate(45deg);
    opacity: 0.8;
  }
`;

const FamilyList = styled.div`
  display: grid;
  grid-template-columns: minmax(0, auto) auto auto;
  justify-content: center;
  align-items: baseline;
  column-gap: 0.5rem;
  row-gap: 0.875rem;
  line-height: 1.6;
`;

/* 줄마다 [부모님 | 관계 | 이름] 세 칸이 위아래로 맞춰지도록 칸만 빌려 쓴다 */
const FamilyRow = styled.p`
  display: contents;
`;

const Parents = styled.span`
  grid-column: 1;
  text-align: right;
  font-size: 0.9688rem;
  letter-spacing: 0.04em;
  color: var(--ink);
`;

const Relation = styled.span`
  grid-column: 2;
  white-space: nowrap;
  font-size: 0.8125rem;
  color: var(--ink-faint);

  /* 2안: 가는 손글씨라 조금 크고 진하게 */
  [data-design='doodle'] & {
    font-size: 0.9375rem;
    color: var(--ink-soft);
  }
`;

const Name = styled.strong`
  grid-column: 3;
  margin-left: 0.25rem;
  text-align: left;
  white-space: nowrap;
  font-size: 1.1875rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.1em;
  color: var(--ink);
`;

export default InvitationSection;
