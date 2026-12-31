/*
 * 받는 분 이름을 주소에 담는 방식:  https://청첩장주소/?to=김민수
 *   - 첫 화면(HeroFilm)이 이 이름을 읽어 "김민수 님께"로 시작한다. 없으면 "소중한 분께".
 *   - 이름을 넣은 주소는 /links 페이지에서 만든다.
 */

const GUEST_PARAM = 'to';

/** 이름으로 받는 글자 수 (너무 긴 값이 화면을 넘치지 않도록) */
export const MAX_NAME_LENGTH = 20;

/** 앞뒤 공백을 떼고, 길이를 맞춘다 */
export const cleanGuestName = (name: string) => name.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH);

/** 지금 열린 주소에서 받는 분 이름을 읽는다. 없으면 null */
export const readGuest = (): string | null => {
  const name = new URLSearchParams(window.location.search).get(GUEST_PARAM);
  return (name && cleanGuestName(name)) || null;
};

/** 청첩장 주소에서 뒤에 붙은 값(?…, #…)과 끝의 / 를 뗀다 */
export const cleanSiteUrl = (siteUrl: string) => siteUrl.trim().replace(/[?#].*$/, '').replace(/\/+$/, '');

/** 청첩장 주소 + 이름 → 그 사람에게 보낼 주소 */
export const guestLink = (siteUrl: string, name: string) =>
  `${cleanSiteUrl(siteUrl)}/?${GUEST_PARAM}=${encodeURIComponent(cleanGuestName(name))}`;

/**
 * 카카오톡 공유에 쓰는 주소: 배포 주소 + 지금 보고 있는 안의 경로 (3안이면 …/3).
 * 받는 분 이름(?to=)은 붙이지 않는다.
 * 카카오는 등록해 둔 주소로만 연결해 주므로, 앞부분은 열린 곳이 아니라 배포 주소를 쓴다.
 */
export const kakaoShareUrl = (siteUrl: string) => {
  const base = cleanSiteUrl(siteUrl) || window.location.origin;
  return `${base}${window.location.pathname.replace(/\/+$/, '')}`;
};

/**
 * 하객이 청첩장을 다른 사람에게 공유할 때 쓰는 주소.
 * 받는 분 이름을 떼어 낸다 (그대로 두면 다음 사람에게도 앞사람 이름이 뜬다).
 */
export const shareableUrl = () => {
  const url = new URL(window.location.href);
  url.searchParams.delete(GUEST_PARAM);
  url.hash = '';
  return url.toString();
};
