// 이 파일에는 두 사람의 정보(이름, 날짜, 장소, 계좌 등)를 적습니다.
// 제목·안내 글·단추 글자 같은 문구는 같은 폴더의 wedding-text.ts 에서 바꿉니다.

const uniqueIdentifier = "JWK-WEDDING-TEMPLATE-V1";

// 갤러리 레이아웃 타입 정의
type GalleryLayout = "strip" | "scroll" | "grid";
type GalleryPosition = "middle" | "bottom";

interface GalleryConfig {
  layout: GalleryLayout;
  position: GalleryPosition;
  images: string[];
}

interface ShuttleInfo {
  location: string;
  departureTime: string;
  contact: {
    name: string;
    tel: string;
  };
}

interface VenueConfig {
  name: string;
  address: string;
  tel: string;
  naverMapId: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  placeId: string;
  mapZoom: string;
  mapProvider?: "kakao" | "naver";
  mapNaverCoordinates: string;
  transportation: {
    subway: string;
    bus: string;
  };
  parking: string;
  groomShuttle?: ShuttleInfo; // 추가
  brideShuttle?: ShuttleInfo; // 추가
}

// ─────────────────────────────────────────────────────────────
// 예식 날짜와 시각 — 여기 한 곳만 고치면 됩니다.
// 첫 화면의 날짜 문구, 달력, 남은 시간이 모두 이 값을 따라 바뀝니다.
// (시각은 24시간 기준: 오후 2시 30분이면 hour 14, minute 30)
// ─────────────────────────────────────────────────────────────
const WEDDING_DATE = {
  year: 2030,
  month: 3,
  day: 31,
  hour: 14,
  minute: 30,
};

const pad2 = (value: number) => String(value).padStart(2, "0");
const weekdayIndex = new Date(WEDDING_DATE.year, WEDDING_DATE.month - 1, WEDDING_DATE.day).getDay();

// 예: "2030년 3월 31일 일요일 14시 30분" (정각이면 "분"은 적지 않는다)
const weddingDateText =
  `${WEDDING_DATE.year}년 ${WEDDING_DATE.month}월 ${WEDDING_DATE.day}일 ` +
  `${["일", "월", "화", "수", "목", "금", "토"][weekdayIndex]}요일 ${WEDDING_DATE.hour}시` +
  (WEDDING_DATE.minute ? ` ${WEDDING_DATE.minute}분` : "");

// 예: "2030.03.31 SUN PM 02:30"
const weddingDisplayDate =
  `${WEDDING_DATE.year}.${pad2(WEDDING_DATE.month)}.${pad2(WEDDING_DATE.day)} ` +
  `${["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][weekdayIndex]} ` +
  `${WEDDING_DATE.hour < 12 ? "AM" : "PM"} ${pad2(WEDDING_DATE.hour % 12 || 12)}:${pad2(WEDDING_DATE.minute)}`;

const baseConfig = {
  // 메타 정보
  meta: {
    title: "hxunki의 결혼식에 초대합니다",
    description: "결혼식 초대장",
    // 주소를 카카오톡 등에 붙였을 때 뜨는 사진 (가로 1200×630).
    // 대표 사진(main.jpeg)을 바꾸면 "node scripts/make-og-image.mjs"로 다시 만든다.
    ogImage: "/images/og.jpg",
    noIndex: true,
    _jwk_watermark_id: uniqueIdentifier,
  },

  // 메인 화면
  main: {
    title: "Love Wedding",
    image: "/images/main.jpeg",
    date: weddingDateText, // 위의 WEDDING_DATE 에서 자동으로 만들어진다
    // 첫 화면(1·2·3안)에 적는 장소 이름. 비워 두면 아래 venue.name 을 그대로 쓴다.
    // 첫 화면에만 짧은 이름을 쓰고 싶을 때 적는다 (예: "HM Wedding")
    venue: "",
  },

  // 소개글
  intro: {
    title: "",
    text: "서로를 바라보며 걸어온\n소중한 발걸음이\n이제 하나의 길로 이어집니다.\n\n사랑과 믿음으로\n새 가정을 이루는 저희 두 사람의\n작은 시작을 알려드립니다."
  },

  // 결혼식 일정
  date: {
    ...WEDDING_DATE, // 파일 위쪽의 WEDDING_DATE 를 고친다
    displayDate: weddingDisplayDate,
  },

  // 장소 정보
  venue: {
    name: "다산한양수자인리버팰리스",
    address: "경기도 남양주시 다산순환로171\n다산한양수자인리버팰리스",
    tel: "02-1234-5678",
    naverMapId: "다산한양수자인", // 네이버 지도 검색용 장소명
    coordinates: {
      latitude: 37.62542225513306,
      longitude: 127.14569987947893,
    },
    placeId: "37411916", // 네이버 지도 장소 ID
    mapZoom: "17", // 지도 줌 레벨
    // 화면 안 지도로 먼저 보여 줄 것: "kakao" 또는 "naver"
    // 키가 둘 다 있으면 지도 위에 고르는 단추가 생기고, 한쪽만 있으면 그 지도만 나옵니다.
    mapProvider: "kakao",
    mapNaverCoordinates: "14141300,4507203,15,0,0,0,dh", // 네이버 지도 길찾기 URL용 좌표 파라미터 (구 형식)
    transportation: {
      subway: "지하철역 1번 출구에서 도보 5분",
      bus: "간선\n 101, 102, 103\n지선\n 1234, 5678",
    },
    parking: "건물 지하 주차장 이용 가능 (2시간 무료)\n외부 주차장: 외부 주차장명",
    // 신랑측 배차 안내
    // groomShuttle: {
    //   location: "",
    //   departureTime: "",
    //   contact: {
    //     name: "",
    //     tel: ""
    //   }
    // },
    // // 신부측 배차 안내
    // brideShuttle: {
    //   location: "",
    //   departureTime: "",
    //   contact: {
    //     name: "",
    //     tel: ""
    //   }
    // }
  } as VenueConfig,

  // 갤러리
  gallery: {
    layout: "strip" as GalleryLayout, // "strip"(필름 스트립: 내리면 사진이 옆으로 흐름), "scroll"(옆으로 넘기기), "grid"(바둑판) 중 선택
    position: "middle" as GalleryPosition, // "middle" (현재 위치) 또는 "bottom" (맨 하단) 선택
    images: [
      "/images/gallery/image2.jpeg",
      "/images/gallery/image3.jpeg",
      "/images/gallery/image9.jpeg",
      "/images/gallery/image8.jpeg",
      "/images/gallery/image1.jpeg",
      "/images/gallery/image4.jpeg",
      "/images/gallery/image5.jpeg",
      "/images/gallery/image6.jpeg",
      "/images/gallery/image7.jpeg",
    ],
  } as GalleryConfig,

  // 초대의 말씀
  invitation: {
    message: "한 줄기 별빛이 되어 만난 인연\n평생을 함께 걸어가려 합니다.\n\n소중한 분들의 축복 속에\n저희 두 사람이 첫 걸음을 내딛습니다.\n\n귀한 시간 내어 함께해 주신다면\n그 어떤 축복보다 값진 선물이 될 것입니다.",
    groom: {
      name: "박xx",
      label: "아들",
      father: "박xx",
      mother: "이xx",
    },
    bride: {
      name: "신부이름",
      label: "딸",
      father: "신부아버지",
      mother: "신부어머니",
    },
  },

  // 두 사람의 이야기 (7안 배송 조회, 8안 영수증에 쓰인다)
  // 지금은 보기용 날짜다. 실제 날짜로 바꾼다.
  story: {
    firstMet: { year: 2025, month: 4 }, // 처음 만난 때
    dating: { year: 2025, month: 6, day: 1 }, // 사귀기 시작한 날 (8안의 "연애 ○○일"을 여기서 센다)
    proposal: { year: 2029, month: 10 }, // 프러포즈한 때
  },

  // 계좌번호
  // 올리고 싶지 않은 분은 number 를 "" 로 비워 두면 그 줄이 나오지 않는다.
  // (초대 글에 성함은 그대로 나온다. 한쪽이 모두 비면 그쪽 칸 전체가 사라진다)
  account: {
    groom: {
      bank: "은행명",
      number: "123-456-789012",
      holder: "신랑이름",
    },
    bride: {
      bank: "은행명",
      number: "987-654-321098",
      holder: "신부이름",
    },
    groomFather: {
      bank: "은행명",
      number: "111-222-333444",
      holder: "신랑아버지",
    },
    groomMother: {
      bank: "은행명",
      number: "555-666-777888",
      holder: "신랑어머니",
    },
    brideFather: {
      bank: "은행명",
      number: "999-000-111222",
      holder: "신부아버지",
    },
    brideMother: {
      bank: "은행명",
      number: "333-444-555666",
      holder: "신부어머니",
    }
  },

  // RSVP 설정
  rsvp: {
    enabled: true, // 참석 여부 구역과 참석 창 표시 여부
    showMealOption: true, // 참석 창에서 식사 여부도 물을지
  },

  // 방명록 (글은 참석 답과 같은 구글 시트의 "방명록" 탭에 쌓인다)
  guestbook: {
    enabled: true, // 방명록 구역 표시 여부
  },

  // 배경음악
  // public/audio 폴더에 음원 파일을 넣으면 오른쪽 위에 "음악 켜기" 버튼이 생긴다.
  // (파일이 없으면 버튼이 나오지 않는다. 자세한 안내는 public/audio/README.txt)
  music: {
    src: "/audio/bgm.mp3", // 음원 파일 위치 (public 폴더 기준)
    volume: 0.5, // 소리 크기: 0(무음) ~ 1(최대)
  },

  // 슬랙 알림 설정
  // 연결 주소는 여기 적지 않는다. 서버만 읽는 환경 변수 SLACK_WEBHOOK_URL 에 넣는다.
  // (이 파일은 화면 코드에도 들어가므로, 여기에 주소를 두면 누구나 볼 수 있다)
  slack: {
    channel: "#wedding-response",
    compactMessage: true, // 슬랙 메시지를 간결하게 표시
  },
};

// ─────────────────────────────────────────────────────────────
// 저장소(GitHub)에 올리고 싶지 않은 정보 — 실명, 전화번호, 계좌번호 등
//
// 이 파일은 저장소에 그대로 올라간다. 올리고 싶지 않은 값은 여기에 적지 말고
//   · 내 컴퓨터:  프로젝트 맨 위 폴더의 wedding-private.json (저장소에 올라가지 않는 파일)
//   · 실제 주소:  Netlify 환경 변수 NEXT_PUBLIC_WEDDING_PRIVATE
// 에 적는다. 거기 적은 값이 위의 값을 덮어쓴다. (모양은 wedding-private.sample.json 참고)
//
// 덮어쓴 값도 청첩장 화면에는 그대로 보인다. 감춰지는 곳은 저장소뿐이다.
// 날짜(WEDDING_DATE)는 이 파일 위쪽에서만 바꾼다.
// ─────────────────────────────────────────────────────────────
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const overlay = <T,>(base: T, extra: unknown): T => {
  if (!isRecord(base) || !isRecord(extra)) return base;

  const merged: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(extra)) {
    const current = merged[key];
    if (current === undefined) merged[key] = value; // 위에 없는 칸 (예: 배차 안내)
    else if (isRecord(current)) merged[key] = overlay(current, value);
    else if (typeof current === typeof value && Array.isArray(current) === Array.isArray(value)) merged[key] = value;
    // 글자 자리에 숫자를 넣는 식으로 종류가 다르면 무시하고 위의 값을 쓴다
  }
  return merged as T;
};

const readPrivate = (): unknown => {
  const raw = process.env.NEXT_PUBLIC_WEDDING_PRIVATE;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    console.error("NEXT_PUBLIC_WEDDING_PRIVATE 를 읽지 못했습니다. JSON 모양이 맞는지 확인해 주세요.");
    return null;
  }
};

export const weddingConfig = overlay(baseConfig, readPrivate());
