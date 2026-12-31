import { Fragment, type ReactNode } from 'react';

/*
 * 문구 설정(src/config/wedding-text.ts)의 글자를 화면에 넣을 때 쓰는 도구.
 * 문구 안의 {이름} 같은 중괄호 말을 실제 값으로 바꾼다.
 * 값이 정해지지 않은 중괄호 말은 적힌 그대로 둔다.
 */

const SLOT = /\{([^{}\s]+)\}/g;

/** 글자만 넣을 때: fill('{이름} 님', { 이름: '김민수' }) → '김민수 님' */
export const fill = (template: string, values: Record<string, string | number> = {}) =>
  template.replace(SLOT, (whole, key: string) => (key in values ? String(values[key]) : whole));

/** 줄바꿈("\n")을 화면의 줄바꿈으로 바꾼다 */
export const lines = (text: string): ReactNode =>
  text.split('\n').map((line, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      {line}
    </Fragment>
  ));

/** 굵은 글자나 그림처럼 글자가 아닌 것을 끼워 넣을 때. 줄바꿈도 함께 살린다 */
export const fillNodes = (template: string, values: Record<string, ReactNode> = {}): ReactNode =>
  template.split(/(\{[^{}\s]+\})/).map((part, index) => {
    const key = part.startsWith('{') && part.endsWith('}') ? part.slice(1, -1) : null;
    return <Fragment key={index}>{key !== null && key in values ? values[key] : lines(part)}</Fragment>;
  });
