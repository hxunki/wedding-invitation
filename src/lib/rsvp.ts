'use client';

/*
 * 참석 창을 화면 어디에서나 열 수 있게 이어 주는 통로.
 * 창은 RsvpSheet 하나뿐이고, 구역의 단추나 첫 화면의 단추는 여기로 "열어 줘"만 보낸다.
 */

const OPEN = 'rsvp:open';

/** 참석 창을 연다. attending 을 주면 "참석 / 불참"이 미리 골라져 있다 */
export const openRsvp = (attending?: boolean) => {
  window.dispatchEvent(new CustomEvent(OPEN, { detail: { attending } }));
};

/** RsvpSheet 가 "열어 줘" 요청을 듣는다. 돌려주는 함수를 부르면 그만 듣는다 */
export const onRsvpOpen = (handler: (attending?: boolean) => void) => {
  const listener = (event: Event) => handler((event as CustomEvent<{ attending?: boolean }>).detail?.attending);
  window.addEventListener(OPEN, listener);
  return () => window.removeEventListener(OPEN, listener);
};
