'use client';

import React from 'react';
import styled from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import { weddingText as TEXT } from '../../config/wedding-text';
import { fill } from '../../lib/text';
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
        <ThankYou>{TEXT.footer.thanks}</ThankYou>
        <ClosingMessage>{TEXT.footer.message}</ClosingMessage>
        <Signature>
          <span>{invitation.groom.name}</span>
          <i aria-hidden="true">&amp;</i>
          <span>{invitation.bride.name}</span>
        </Signature>
        <SignatureDate>
          {date.year}. {pad(date.month)}. {pad(date.day)}
        </SignatureDate>

        {design === 'receipt' && (
          <>
            <Barcode aria-hidden="true" />
            <BarcodeNote>{TEXT.receipt.barcodeNote}</BarcodeNote>
          </>
        )}

        <Copyright>{fill(TEXT.footer.copyright, { 올해: currentYear, 신랑: invitation.groom.name, 신부: invitation.bride.name })}</Copyright>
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

  /* 4안: 아래에 붙어 있는 작은 플레이어에 가리지 않게 */
  [data-design='player'] & {
    padding-bottom: calc(6.5rem + env(safe-area-inset-bottom, 0px));
  }

  /* 5안: 마지막 장. 화면 가운데에 놓는다 */
  [data-design='story'] & {
    display: flex;
    align-items: center;
    min-height: calc(100vh - 10rem);
    min-height: calc(100dvh - 10rem);
    padding-top: 1rem;
    padding-bottom: 1rem;
  }

  /* 7안: 카드 아래의 맺음말 */
  [data-design='delivery'] & {
    padding-top: 3rem;
  }

  /* 8안: 영수증의 끝. 점선으로 나누고, 아래는 톱니 모양으로 뜯긴 자리 */
  [data-design='receipt'] & {
    position: relative;
    width: min(88%, 22rem);
    margin: 0 auto;
    padding: 2.25rem 1.125rem 2.5rem;
    -webkit-mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 0.875rem 100%;
    mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 0.875rem 100%;
  }

  [data-design='receipt'] &::before {
    content: '';
    position: absolute;
    top: 0;
    right: 1.125rem;
    left: 1.125rem;
    border-top: 1.5px dashed rgba(20, 20, 22, 0.55);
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

/* 8안: 영수증 맨 아래의 바코드 */
const Barcode = styled.div`
  width: 100%;
  height: 2.75rem;
  margin-top: 2.25rem;
  background-image: repeating-linear-gradient(
    90deg,
    #141416 0 2px,
    transparent 2px 4px,
    #141416 4px 5px,
    transparent 5px 8px,
    #141416 8px 11px,
    transparent 11px 12px,
    #141416 12px 13px,
    transparent 13px 17px
  );
`;

const BarcodeNote = styled.p`
  margin-top: 0.5rem;
  font-size: 0.6875rem;
  font-weight: 550;
  letter-spacing: 0.02em;
`;

const Copyright = styled.p`
  margin-top: 3.5rem;
  padding-top: 1.5rem;
  width: 100%;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.5);

  /* 2안·7안·8안은 바탕이 밝다 */
  [data-design='doodle'] &,
  [data-design='delivery'] &,
  [data-design='receipt'] & {
    border-top-color: rgba(28, 28, 28, 0.2);
    color: rgba(28, 28, 28, 0.6);
  }

  /* 8안: 바코드 바로 아래라 선 없이 붙인다 */
  [data-design='receipt'] & {
    margin-top: 1.25rem;
    padding-top: 0;
    border-top: 0;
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

  [data-design='doodle'] &,
  [data-design='delivery'] &,
  [data-design='receipt'] & {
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
