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

/*
 * 카카오 JavaScript SDK v2.
 * 예전 v1(kakao.min.js, Kakao.Link)은 2026년 12월 31일에 지원이 끝났다.
 * 버전을 올릴 때는 주소의 버전과 integrity 값을 함께 바꾼다
 * (https://developers.kakao.com/docs/ko/javascript/download 의 "SRI 해시 복사").
 */
const KAKAO_SDK = {
  src: "https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js",
  integrity: "sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj",
};

const KAKAO_KEY = process.env.NEXT_PUBLIC_KAKAO_JS_KEY || "";

// 설치된 타입(@types)은 v1 기준이라 Kakao.Share 가 없다. 여기서 쓰는 만큼만 적어 둔다
interface KakaoSdk {
  init: (key: string) => void;
  isInitialized: () => boolean;
  Share?: { sendDefault: (settings: Record<string, unknown>) => void };
}

const getKakao = () => (window as unknown as { Kakao?: KakaoSdk }).Kakao;

// 공유 단추가 한 화면에 여러 개 있어도 SDK 는 한 번만 불러온다
let sdkLoading: Promise<void> | null = null;

const loadKakao = () => {
  if (getKakao()) return Promise.resolve();
  if (!sdkLoading) {
    sdkLoading = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = KAKAO_SDK.src;
      script.integrity = KAKAO_SDK.integrity;
      script.crossOrigin = "anonymous";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        sdkLoading = null;
        script.remove();
        reject(new Error("카카오 SDK를 불러오지 못했습니다"));
      };
      document.head.appendChild(script);
    });
  }
  return sdkLoading;
};

/** SDK 가 준비됐으면 공유 기능을 돌려준다. 아직 초기화 전이면 여기서 초기화한다 */
const kakaoReady = () => {
  const kakao = getKakao();
  if (!kakao || !KAKAO_KEY) return null;
  // v2 는 init 을 해야 Kakao.Share 가 생긴다
  if (!kakao.isInitialized()) kakao.init(KAKAO_KEY);
  return (kakao.isInitialized() && kakao.Share) || null;
};

const KakaoShareButton = ({ children }: Props) => {
  useEffect(() => {
    loadKakao()
      .then(kakaoReady)
      .catch((error) => console.error(error));
  }, []);

  const shareKakao = () => {
    const share = kakaoReady();
    if (!share) {
      // 아직 못 불러왔으면 다시 불러 둔다 (다음에 누를 때는 된다)
      loadKakao().catch(() => undefined);
      alert(TEXT.share.kakaoNotReady);
      return;
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
    // 지금 보고 있는 안(예: /3)의 주소를 보낸다
    const pageUrl = kakaoShareUrl(siteUrl);

    share.sendDefault({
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
