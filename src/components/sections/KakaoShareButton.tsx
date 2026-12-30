'use client';

import React, { useEffect, ReactNode } from "react";
import styled from "styled-components";
import { weddingConfig } from "../../config/wedding-config";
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
      alert("Kakao SDK가 아직 준비되지 않았습니다.");
      return;
    }

    window.Kakao.Link.sendDefault({
      objectType: "feed",
      content: {
        title: weddingConfig.meta.title,
        description: "모바일 청첩장에서 확인하세요!",
        imageUrl: `${process.env.NEXT_PUBLIC_SITE_URL}${weddingConfig.meta.ogImage}`,
        link: {
          mobileWebUrl: process.env.NEXT_PUBLIC_SITE_URL || "",
          webUrl: process.env.NEXT_PUBLIC_SITE_URL || "",
        },
      },
      buttons: [
        {
          title: "모바일 청첩장 보기",
          link: {
            mobileWebUrl: process.env.NEXT_PUBLIC_SITE_URL || "",
            webUrl: process.env.NEXT_PUBLIC_SITE_URL || "",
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
