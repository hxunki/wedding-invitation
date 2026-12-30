'use client';

import React from 'react';
import styled from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import { useDesign } from '../design';
import { Reveal, Section, SectionHeading, SectionTone } from '../ui';

interface InvitationSectionProps {
  bgColor?: SectionTone;
}

const hasText = (value?: string) => Boolean(value && value.trim() !== '');

const InvitationSection = ({ bgColor = 'white' }: InvitationSectionProps) => {
  const { invitation } = weddingConfig;
  const design = useDesign();

  // 빈 줄을 기준으로 문단을 나눠 문단마다 차례로 떠오르게 한다
  const paragraphs = invitation.message.split(/\n\s*\n/);

  const families = [
    { ...invitation.groom, role: '신랑', fallbackLabel: '아들' },
    { ...invitation.bride, role: '신부', fallbackLabel: '딸' },
  ];

  return (
    <Section $bgColor={bgColor}>
      <SectionHeading eyebrow="Invitation" title="소중한 분들을 초대합니다" />

      {design === 'lock' ? (
        /* 3안: 두 사람이 보낸 메시지처럼 문단마다 말풍선 하나 */
        <Chat>
          <ChatFrom>
            {invitation.groom.name} ♥ {invitation.bride.name}
          </ChatFrom>
          {paragraphs.map((paragraph, index) => (
            <Reveal key={index} delay={index * 0.12}>
              <Bubble $last={index === paragraphs.length - 1}>{paragraph}</Bubble>
            </Reveal>
          ))}
        </Chat>
      ) : (
        <Message>
          {paragraphs.map((paragraph, index) => (
            <Reveal key={index} delay={index * 0.12}>
              <Paragraph>{paragraph}</Paragraph>
            </Reveal>
          ))}
        </Message>
      )}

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

const Chat = styled.div`
  display: grid;
  justify-items: start;
  gap: 0.375rem;
  text-align: left;
`;

/* 말풍선 위의 보낸 사람 이름 */
const ChatFrom = styled.p`
  margin: 0 0 0.125rem 0.875rem;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--ink-faint);
`;

/* 받은 메시지 말풍선. 마지막 것만 꼬리 쪽 모서리가 뾰족하다 */
const Bubble = styled.p<{ $last: boolean }>`
  padding: 0.6875rem 0.9375rem;
  border-radius: 1.25rem;
  border-bottom-left-radius: ${(props) => (props.$last ? '0.3125rem' : '1.25rem')};
  background-color: #e6e6ea;
  white-space: pre-line;
  font-size: 0.9375rem;
  line-height: 1.6;
  letter-spacing: -0.005em;
  color: var(--ink);
`;

const Ornament = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  margin: 3rem auto;

  /* 3안: 장식 없이 바로 연락처 카드로 이어진다 */
  [data-design='lock'] & {
    display: none;
  }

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

  /* 3안: 흰 연락처 카드 */
  [data-design='lock'] & {
    margin-top: 1.25rem;
    padding: 1.125rem 1rem;
    border-radius: var(--radius);
    background-color: var(--surface);
  }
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
