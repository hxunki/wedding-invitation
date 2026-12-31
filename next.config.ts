import fs from 'node:fs';
import path from 'node:path';

/*
 * 저장소에 올리지 않는 정보 (실명·전화·계좌 등).
 * Netlify 에서는 환경 변수 NEXT_PUBLIC_WEDDING_PRIVATE 로 넣고,
 * 내 컴퓨터에서는 맨 위 폴더의 wedding-private.json 파일로 넣는다. (환경 변수가 있으면 그쪽이 먼저다)
 */
const privateInfo = (() => {
  if (process.env.NEXT_PUBLIC_WEDDING_PRIVATE) return process.env.NEXT_PUBLIC_WEDDING_PRIVATE;

  const file = path.join(process.cwd(), 'wedding-private.json');
  if (!fs.existsSync(file)) return undefined;

  try {
    // 줄바꿈과 들여쓰기를 뺀 한 줄로 바꾼다
    return JSON.stringify(JSON.parse(fs.readFileSync(file, 'utf8')));
  } catch {
    console.error('wedding-private.json 을 읽지 못했습니다. JSON 모양이 맞는지 확인해 주세요.');
    return undefined;
  }
})();

/** @type {import('next').NextConfig} */
const nextConfig = {
  compiler: {
    styledComponents: true,
  },

  // "이 사이트는 Next.js 로 만들었다"는 표시를 응답에 붙이지 않는다
  poweredByHeader: false,
  
  // 이미지 최적화 설정
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  
  // 성능 최적화 설정
  // Next.js 15에서는 swcMinify 옵션이 제거되었습니다
  
  // 외부 이미지 도메인 설정 (필요시 추가)
  // images: {
  //   domains: ['example.com'],
  // },
  
  // 환경 변수 설정
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    ...(privateInfo ? { NEXT_PUBLIC_WEDDING_PRIVATE: privateInfo } : {}),
  },
  
  // 캐시 정책을 더 스마트하게 설정
  async headers() {
    // 보안 설정: 모든 주소에 붙인다
    const security = {
      source: '/:path*',
      headers: [
        // 다른 사이트가 이 청첩장을 자기 화면 안에 끼워 넣지 못하게 한다
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
        // 파일 종류를 브라우저가 멋대로 짐작하지 않게 한다
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        // 다른 사이트로 넘어갈 때 받는 분 이름(?to=)이 붙은 주소가 따라가지 않게 한다
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        // 쓰지 않는 기능(카메라·마이크 등)은 꺼 둔다
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), payment=(), usb=()' },
      ],
    };

    // 개발 중에는 캐시 헤더를 붙이지 않는다.
    // (붙이면 브라우저가 CSS·JS를 1년짜리로 저장해, 코드를 고쳐도 옛 화면이 보인다)
    if (process.env.NODE_ENV !== 'production') return [security];

    return [
      security,
      // HTML 파일들은 짧은 캐시 (즉시 업데이트 반영)
      {
        source: '/',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
        ],
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'header',
            key: 'accept',
            value: 'text/html.*',
          },
        ],
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
        ],
      },
      // 정적 에셋들 (이미지, 폰트 등)은 장기간 캐시
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/fonts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // JS/CSS 파일들 (Next.js가 자동으로 해시 추가)
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // API 라우트는 캐시하지 않음
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, max-age=0, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
