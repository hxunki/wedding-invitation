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
`;

const FooterContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 26rem;
  margin: 0 auto;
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
`;

const ClosingMessage = styled.p`
  margin-top: 1.25rem;
  white-space: pre-line;
  font-size: 0.9375rem;
  line-height: 1.9;
  opacity: 0.72;
`;

const Signature = styled.p`
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin-top: 2.25rem;
  font-size: 1.0625rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.14em;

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
`;

const Credits = styled.p`
  margin-top: 0.25rem;
  font-size: 0.6875rem;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.35);

  [data-design='doodle'] & {
    color: rgba(28, 28, 28, 0.45);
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
