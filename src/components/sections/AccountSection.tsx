'use client';

import React, { useState } from 'react';
import styled from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import { weddingText as TEXT } from '../../config/wedding-text';
import { AccountInfo } from '../../types/wedding';
import { shareableUrl } from '../../lib/guest';
import { fill } from '../../lib/text';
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
    showToast(succeeded ? TEXT.account.copied : TEXT.account.copyFailed);
  };

  const copyWebsiteUrl = async () => {
    // 받는 분 이름(?to=)은 떼고 복사한다. 그대로 두면 다음 사람에게도 그 이름이 뜬다
    const succeeded = await copyText(shareableUrl());
    showToast(succeeded ? TEXT.share.linkCopied : TEXT.share.linkCopyFailed);
  };

  // 웹 공유 API를 사용한 공유 (지원하지 않는 브라우저에서는 주소 복사로 대체)
  const shareWebsite = async () => {
    const shareData = {
      title: weddingConfig.meta.title,
      text: fill(TEXT.share.shareText, { 신랑: invitation.groom.name, 신부: invitation.bride.name }),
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
      title: TEXT.account.groomTitle,
      entries: [
        { person: 'groom', role: TEXT.common.groom, name: invitation.groom.name, account: account.groom },
        { person: 'groomFather', role: TEXT.common.father, name: invitation.groom.father, account: account.groomFather },
        { person: 'groomMother', role: TEXT.common.mother, name: invitation.groom.mother, account: account.groomMother },
      ],
    },
    {
      side: 'bride',
      title: TEXT.account.brideTitle,
      entries: [
        { person: 'bride', role: TEXT.common.bride, name: invitation.bride.name, account: account.bride },
        { person: 'brideFather', role: TEXT.common.father, name: invitation.bride.father, account: account.brideFather },
        { person: 'brideMother', role: TEXT.common.mother, name: invitation.bride.mother, account: account.brideMother },
      ],
    },
  ];

  // 이름이나 계좌번호가 비어 있는 분은 나오지 않는다. 한쪽이 모두 비면 그쪽 칸도 없앤다
  const filled = (value?: string) => Boolean(value && value.trim() !== '');
  const shownSides = sides
    .map((group) => ({ ...group, entries: group.entries.filter((entry) => filled(entry.name) && filled(entry.account.number)) }))
    .filter((group) => group.entries.length > 0);

  return (
    <Section $bgColor={bgColor}>
      <SectionHeading eyebrow="With Heart" />

      {/* 올린 계좌가 하나도 없으면 안내 글과 계좌 칸은 나오지 않고, 아래 공유 단추만 남는다 */}
      {shownSides.length > 0 && (
        <Reveal>
          <Description>{TEXT.account.lead}</Description>
        </Reveal>
      )}

      <Reveal>
        <AccountList>
          {shownSides.map(({ side, title, entries }) => (
            <Accordion
              key={side}
              title={title}
              open={expandedSide === side}
              onToggle={() => toggleSide(side)}
            >
              {entries.map((entry) => (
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
                      {TEXT.account.copy}
                    </CopyButton>
                  </AccountRow>
                ))}
            </Accordion>
          ))}
        </AccountList>
      </Reveal>

      <Reveal>
        <ShareBlock>
          <ShareTitle>{TEXT.share.title}</ShareTitle>
          <KakaoShareButton>{TEXT.share.kakao}</KakaoShareButton>
          <ShareRow>
            <GhostButton type="button" onClick={copyWebsiteUrl}>
              <LinkIcon size={16} />
              {TEXT.share.copyLink}
            </GhostButton>
            <GhostButton type="button" onClick={shareWebsite}>
              <ShareIcon size={16} />
              {TEXT.share.share}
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
