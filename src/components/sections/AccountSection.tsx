'use client';

import React, { useState } from 'react';
import styled from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import { AccountInfo } from '../../types/wedding';
import { shareableUrl } from '../../lib/guest';
import KakaoShareButton from './KakaoShareButton';
import {
  Accordion,
  CopyIcon,
  GhostButton,
  LinkIcon,
  Reveal,
  Section,
  SectionHeading,
  SectionTone,
  ShareIcon,
  copyText,
  useToast,
} from '../ui';

type AccountPerson = 'groom' | 'bride' | 'groomFather' | 'groomMother' | 'brideFather' | 'brideMother';
type AccountSide = 'groom' | 'bride';

interface AccountSectionProps {
  bgColor?: SectionTone;
}

interface AccountEntry {
  person: AccountPerson;
  role: string;
  name: string;
  account: AccountInfo;
}

const AccountSection = ({ bgColor = 'white' }: AccountSectionProps) => {
  const { account, invitation } = weddingConfig;
  const { toast, showToast } = useToast();

  // 계좌 그룹 열림/닫힘 상태 관리
  const [expandedSide, setExpandedSide] = useState<AccountSide | null>(null);

  const toggleSide = (side: AccountSide) => {
    setExpandedSide((current) => (current === side ? null : side));
  };

  const copyAccount = async (entry: AccountEntry) => {
    // 복사할 텍스트: '은행명 계좌번호 예금주'
    const text = `${entry.account.bank} ${entry.account.number} ${entry.account.holder}`;
    const succeeded = await copyText(text);
    showToast(succeeded ? '계좌번호가 복사되었습니다' : '복사하지 못했습니다. 길게 눌러 복사해 주세요');
  };

  const copyWebsiteUrl = async () => {
    // 받는 분 이름(?to=)은 떼고 복사한다. 그대로 두면 다음 사람에게도 그 이름이 뜬다
    const succeeded = await copyText(shareableUrl());
    showToast(succeeded ? '청첩장 주소가 복사되었습니다' : '주소를 복사하지 못했습니다');
  };

  // 웹 공유 API를 사용한 공유 (지원하지 않는 브라우저에서는 주소 복사로 대체)
  const shareWebsite = async () => {
    const shareData = {
      title: weddingConfig.meta.title,
      text: `${invitation.groom.name} ♥ ${invitation.bride.name}의 결혼식에 초대합니다`,
      url: shareableUrl(),
    };

    if (!navigator.share) {
      await copyWebsiteUrl();
      return;
    }

    try {
      await navigator.share(shareData);
    } catch (error) {
      // 사용자가 공유 창을 닫은 경우(AbortError)는 오류가 아니다
      if ((error as Error).name !== 'AbortError') {
        console.error('공유 실패:', error);
      }
    }
  };

  const sides: { side: AccountSide; title: string; entries: AccountEntry[] }[] = [
    {
      side: 'groom',
      title: '신랑 측 계좌번호',
      entries: [
        { person: 'groom', role: '신랑', name: invitation.groom.name, account: account.groom },
        { person: 'groomFather', role: '아버지', name: invitation.groom.father, account: account.groomFather },
        { person: 'groomMother', role: '어머니', name: invitation.groom.mother, account: account.groomMother },
      ],
    },
    {
      side: 'bride',
      title: '신부 측 계좌번호',
      entries: [
        { person: 'bride', role: '신부', name: invitation.bride.name, account: account.bride },
        { person: 'brideFather', role: '아버지', name: invitation.bride.father, account: account.brideFather },
        { person: 'brideMother', role: '어머니', name: invitation.bride.mother, account: account.brideMother },
      ],
    },
  ];

  return (
    <Section $bgColor={bgColor}>
      <SectionHeading eyebrow="With Heart" title="마음 전하실 곳" />

      <Reveal>
        <Description>
          참석이 어려우신 분들을 위해{'\n'}
          계좌번호를 기재하였습니다.{'\n'}
          너그러운 마음으로 양해 부탁드립니다.
        </Description>
      </Reveal>

      <Reveal>
        <AccountList>
          {sides.map(({ side, title, entries }) => (
            <Accordion
              key={side}
              title={title}
              open={expandedSide === side}
              onToggle={() => toggleSide(side)}
            >
              {entries
                // 이름이 비어 있는 분의 계좌는 표시하지 않는다
                .filter((entry) => entry.name && entry.name.trim() !== '')
                .map((entry) => (
                  <AccountRow key={entry.person}>
                    <AccountText>
                      <AccountWho>
                        <em>{entry.role}</em>
                        {entry.account.holder}
                      </AccountWho>
                      <AccountNumber>
                        {entry.account.bank} {entry.account.number}
                      </AccountNumber>
                    </AccountText>
                    <CopyButton type="button" onClick={() => copyAccount(entry)}>
                      <CopyIcon size={14} />
                      복사
                    </CopyButton>
                  </AccountRow>
                ))}
            </Accordion>
          ))}
        </AccountList>
      </Reveal>

      <Reveal>
        <ShareBlock>
          <ShareTitle>청첩장 공유하기</ShareTitle>
          <KakaoShareButton>카카오톡으로 공유하기</KakaoShareButton>
          <ShareRow>
            <GhostButton type="button" onClick={copyWebsiteUrl}>
              <LinkIcon size={16} />
              주소 복사
            </GhostButton>
            <GhostButton type="button" onClick={shareWebsite}>
              <ShareIcon size={16} />
              공유하기
            </GhostButton>
          </ShareRow>
        </ShareBlock>
      </Reveal>

      {toast}
    </Section>
  );
};

const Description = styled.p`
  white-space: pre-line;
  font-size: 0.9375rem;
  line-height: 2;
  color: var(--ink-soft);
`;

const AccountList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 26rem;
  margin: 2.25rem auto 0;
`;

const AccountRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1.25rem;

  & + & {
    border-top: 1px solid var(--line);
  }
`;

const AccountText = styled.div`
  min-width: 0;
`;

const AccountWho = styled.p`
  font-size: 0.9375rem;
  font-weight: var(--w-strong);
  color: var(--ink);

  em {
    margin-right: 0.5rem;
    font-style: normal;
    font-size: 0.8125rem;
    color: var(--accent);
  }
`;

const AccountNumber = styled.p`
  margin-top: 0.125rem;
  font-size: 0.875rem;
  letter-spacing: 0.01em;
  color: var(--ink-soft);
  word-break: break-all;
`;

const CopyButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.3125rem;
  flex-shrink: 0;
  padding: 0.4375rem 0.75rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius-pill);
  background-color: var(--paper);
  font-size: 0.8125rem;
  font-weight: var(--w-strong);
  color: var(--ink-soft);
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.25s ease, color 0.25s ease, transform 0.15s ease;

  &:active {
    transform: scale(0.95);
    border-color: var(--accent);
    color: var(--accent-deep);
  }

  @media (hover: hover) {
    &:hover {
      border-color: var(--accent);
      color: var(--accent-deep);
    }
  }
`;

const ShareBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  max-width: 26rem;
  margin: 3.5rem auto 0;
  padding-top: 3rem;
  border-top: 1px solid var(--line);
`;

const ShareTitle = styled.p`
  margin-bottom: 0.875rem;
  font-size: 1rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.06em;
  color: var(--ink);
`;

const ShareRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.625rem;
`;

export default AccountSection;
