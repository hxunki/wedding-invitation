'use client';

import React from 'react';
import styled from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import { useDesign } from '../design';
import { DoodleHeart } from '../doodle/art';

const watermarkId = weddingConfig.meta._jwk_watermark_id || 'JWK-NonCommercial';

const jwk_checkNonCommercial = () => {
  console.log(`Watermark: ${watermarkId.slice(0, 5)}`);
};

const pad = (value: number) => String(value).padStart(2, '0');

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { date, invitation } = weddingConfig;
  const design = useDesign();
  
  return (
    <FooterContainer>
      {/* WeddingInvitation-Footer-NonCommercial DO NOT CHANGE*/}
      <FooterContent>
        {design === 'doodle' && <FooterHeart />}
        <ThankYou>Thank you</ThankYou>
        <ClosingMessage>
          함께해 주시는 모든 분들께{'\n'}감사의 마음을 전합니다
        </ClosingMessage>
        <Signature>
          <span>{invitation.groom.name}</span>
          <i aria-hidden="true">&amp;</i>
          <span>{invitation.bride.name}</span>
        </Signature>
        <SignatureDate>
          {date.year}. {pad(date.month)}. {pad(date.day)}
        </SignatureDate>

        <Copyright>© {currentYear} Hyunmin Park</Copyright>
        {/* 템플릿 라이선스(CC BY-NC-ND)의 저작자 표시 */}
        <Credits>Template by Jawon Koo</Credits>
        <HiddenAttribution data-jwk-id={watermarkId}>
          NonCommercial
        </HiddenAttribution>
      </FooterContent>
    </FooterContainer>
  );
};

const FooterContainer = styled.footer`
  padding: 4.5rem 1.75rem calc(2.5rem + env(safe-area-inset-bottom, 0px));
  background-color: var(--footer-bg);
  color: var(--footer-ink);
  transition: background-color 0.6s ease;
  text-align: center;

  /*
   * 3안: 처음의 잠금화면으로 돌아와 끝난다.
   * 한 화면을 통째로 차지하고, 시계가 있던 자리에 감사 인사가, 맨 아래에 두 사람 이름이 온다.
   * (여기까지 내려오면 배경 사진이 다시 또렷해진다: src/components/lock/art.tsx)
   */
  [data-design='lock'] & {
    position: relative;
    display: flex;
    min-height: 100vh;
    min-height: 100svh;
    padding-top: calc(4.5rem + env(safe-area-inset-top, 0px));
    text-shadow: 0 1px 16px rgba(0, 0, 0, 0.4);
  }
`;

const FooterContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 26rem;
  margin: 0 auto;

  [data-design='lock'] & {
    flex: 1;
    width: 100%;
  }
`;

/* 2안: 맺음 인사 위의 하트 낙서 */
const FooterHeart = styled(DoodleHeart)`
  width: 2.5rem;
  height: 2.3125rem;
  margin-bottom: 1rem;
  rotate: -8deg;
`;

const ThankYou = styled.p`
  font-family: var(--font-display);
  font-style: var(--display-style);
  font-weight: var(--display-weight);
  font-size: 2rem;
  line-height: 1.1;
  letter-spacing: 0.01em;

  /* 3안: 잠금화면의 시계만큼 크게 */
  [data-design='lock'] & {
    font-size: 3.5rem;
    font-weight: 650;
    letter-spacing: -0.035em;
  }
`;

const ClosingMessage = styled.p`
  margin-top: 1.25rem;
  white-space: pre-line;
  font-size: 0.9375rem;
  line-height: 1.9;
  opacity: 0.72;

  [data-design='lock'] & {
    margin-top: 0.75rem;
    font-size: 1rem;
    font-weight: 500;
    line-height: 1.6;
    opacity: 0.94;
  }
`;

const Signature = styled.p`
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin-top: 2.25rem;
  font-size: 1.0625rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.14em;

  /* 3안: 이름은 화면 맨 아래로 내린다 */
  [data-design='lock'] & {
    margin-top: auto;
    padding-top: 2rem;
    letter-spacing: 0.04em;
  }

  i {
    font-family: var(--font-display);
    font-style: var(--display-style);
    font-size: 0.9375rem;
    letter-spacing: 0;
    opacity: 0.7;
  }
`;

const SignatureDate = styled.p`
  margin-top: 0.375rem;
  font-family: var(--font-display);
  font-style: var(--display-style);
  font-weight: var(--display-weight);
  font-size: 0.9375rem;
  letter-spacing: 0.06em;
  opacity: 0.6;

  [data-design='lock'] & {
    font-weight: 500;
    letter-spacing: 0.02em;
    opacity: 0.85;
  }
`;

const Copyright = styled.p`
  margin-top: 3.5rem;
  padding-top: 1.5rem;
  width: 100%;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.5);

  /* 2안은 바탕이 밝다 */
  [data-design='doodle'] & {
    border-top-color: rgba(28, 28, 28, 0.2);
    color: rgba(28, 28, 28, 0.6);
  }

  /* 3안은 사진 위라서 조금 더 또렷하게 */
  [data-design='lock'] & {
    margin-top: 1.5rem;
    border-top-color: rgba(255, 255, 255, 0.3);
    color: rgba(255, 255, 255, 0.78);
  }
`;

const Credits = styled.p`
  margin-top: 0.25rem;
  font-size: 0.6875rem;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.35);

  [data-design='doodle'] & {
    color: rgba(28, 28, 28, 0.45);
  }

  [data-design='lock'] & {
    color: rgba(255, 255, 255, 0.62);
  }
`;

const HiddenAttribution = styled.div`
  position: absolute;
  opacity: 0;
  height: 1px;
  width: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  user-select: none;
  pointer-events: none;
`;

export default Footer;
