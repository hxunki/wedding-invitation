'use client';

import React, { useEffect, ReactNode } from "react";
import styled from "styled-components";
import { weddingConfig } from "../../config/wedding-config";
import { weddingText as TEXT } from "../../config/wedding-text";
import { cleanSiteUrl, kakaoShareUrl } from "../../lib/guest";
import { KakaoIcon } from "../ui";

interface Props {
  children: ReactNode;
}

const KakaoShareButton = ({ children }: Props) => {
  useEffect(() => {
    if (!window.Kakao) {
      const script = document.createElement("script");
      script.src = "https://developers.kakao.com/sdk/js/kakao.min.js";
      script.async = true;
      document.body.appendChild(script);

      script.onload = () => {
        if (window.Kakao && !window.Kakao.isInitialized()) {
          window.Kakao.init(`${process.env.NEXT_PUBLIC_KAKAO_JS_KEY}`);
        }
      };
    } else if (!window.Kakao.isInitialized()) {
      window.Kakao.init(`${process.env.NEXT_PUBLIC_KAKAO_JS_KEY}`);
    }
  }, []);

  const shareKakao = () => {
    if (!window.Kakao || !window.Kakao.Link) {
      alert(TEXT.share.kakaoNotReady);
      return;
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
    // 지금 보고 있는 안(예: /3)의 주소를 보낸다
    const pageUrl = kakaoShareUrl(siteUrl);

    window.Kakao.Link.sendDefault({
      objectType: "feed",
      content: {
        title: weddingConfig.meta.title,
        description: TEXT.share.kakaoDescription,
        imageUrl: `${cleanSiteUrl(siteUrl) || window.location.origin}${weddingConfig.meta.ogImage}`,
        imageWidth: 1200,
        imageHeight: 630,
        link: {
          mobileWebUrl: pageUrl,
          webUrl: pageUrl,
        },
      },
      buttons: [
        {
          title: TEXT.share.kakaoButton,
          link: {
            mobileWebUrl: pageUrl,
            webUrl: pageUrl,
          },
        },
      ],
    });
  };

  return (
    <KakaoButton type="button" onClick={shareKakao}>
      <KakaoIcon size={18} />
      {children}
    </KakaoButton>
  );
};

/* 카카오 공식 버튼 색상 (노랑 #FEE500 / 글자 #191919) */
const KakaoButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  min-height: 3rem;
  padding: 0 1.25rem;
  border: none;
  border-radius: var(--radius-pill);
  background-color: #fee500;
  box-shadow: var(--shadow-btn);

  /* 2안: 다른 버튼처럼 펜 테두리 */
  [data-design='doodle'] & {
    border: var(--edge-w) solid var(--ink);
  }

  color: #191919;
  font-size: 0.9375rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.02em;
  line-height: 1;
  cursor: pointer;
  transition: filter 0.25s ease, transform 0.15s ease;

  &:active {
    transform: scale(0.97);
  }

  @media (hover: hover) {
    &:hover {
      filter: brightness(0.96);
    }
  }
`;

export default KakaoShareButton;
