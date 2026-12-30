'use client';

import { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { CopyIcon, GhostButton, PrimaryButton, useToast, copyText } from '../../src/components/ui';
import { cleanGuestName, cleanSiteUrl, guestLink, MAX_NAME_LENGTH } from '../../src/lib/guest';

/*
 * 이름 넣은 주소 만들기 (/links)
 * 신랑·신부가 쓰는 도구다. 받는 분 이름을 한 줄에 한 명씩 적으면
 * 그 사람에게 보낼 주소(…/?to=이름)를 만들어 준다. 하객에게 보내는 페이지가 아니다.
 */

/* 적어 둔 이름을 이 브라우저에만 기억해 둔다 (다른 곳으로 보내지 않는다) */
const STORAGE_KEY = 'wi-guest-names';

/** 줄바꿈·쉼표로 나눈 이름 목록 (빈 줄과 같은 이름은 뺀다) */
const parseNames = (text: string) => {
  const names = text
    .split(/[\n,]/)
    .map(cleanGuestName)
    .filter(Boolean);
  return Array.from(new Set(names));
};

const isLocalAddress = (url: string) => /\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/.test(url);

export default function GuestLinksPage() {
  const [siteUrl, setSiteUrl] = useState('');
  const [text, setText] = useState('');
  const { toast, showToast } = useToast();

  // 청첩장 주소: 배포 주소(NEXT_PUBLIC_SITE_URL)가 있으면 그것, 없으면 지금 열린 곳
  useEffect(() => {
    setSiteUrl(cleanSiteUrl(process.env.NEXT_PUBLIC_SITE_URL || window.location.origin));
    try {
      setText(localStorage.getItem(STORAGE_KEY) ?? '');
    } catch {
      // 저장소를 쓸 수 없는 브라우저에서는 기억하지 않고 넘어간다
    }
  }, []);

  const changeText = (value: string) => {
    setText(value);
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // 위와 같음
    }
  };

  const names = useMemo(() => parseNames(text), [text]);
  const base = cleanSiteUrl(siteUrl);
  const ready = /^https?:\/\/.+/.test(base);
  const links = useMemo(
    () => (ready ? names.map((name) => ({ name, url: guestLink(base, name) })) : []),
    [ready, names, base]
  );

  const copy = async (value: string, message: string) => {
    const succeeded = await copyText(value);
    showToast(succeeded ? message : '복사하지 못했습니다. 주소를 길게 눌러 복사해 주세요');
  };

  // 엑셀·메모장에 붙이기 좋게 "이름(탭)주소" 한 줄씩
  const copyAll = () =>
    copy(links.map(({ name, url }) => `${name}\t${url}`).join('\n'), `${links.length}명의 주소를 복사했습니다`);

  return (
    <Page>
      <Head>
        <small>Guest Links</small>
        <h1>이름 넣은 주소 만들기</h1>
        <p>
          받는 분 이름을 적으면 그분께 보낼 주소를 만들어 드립니다.
          <br />이 주소로 열면 청첩장이 &ldquo;김민수 님께&rdquo;로 시작합니다.
        </p>
      </Head>

      <Field>
        <label htmlFor="site-url">청첩장 주소</label>
        <input
          id="site-url"
          type="url"
          inputMode="url"
          value={siteUrl}
          placeholder="https://청첩장-주소"
          onChange={(event) => setSiteUrl(event.target.value)}
        />
        {isLocalAddress(siteUrl) && (
          <Hint $warn>지금은 내 컴퓨터에서만 열리는 주소입니다. 보내기 전에 배포한 주소로 바꿔 주세요.</Hint>
        )}
        {!ready && siteUrl.trim() !== '' && <Hint $warn>https:// 로 시작하는 주소를 적어 주세요.</Hint>}
      </Field>

      <Field>
        <label htmlFor="guest-names">받는 분 이름 (한 줄에 한 명)</label>
        <textarea
          id="guest-names"
          rows={6}
          value={text}
          placeholder={'김민수\n이서연\n박지훈 부장'}
          onChange={(event) => changeText(event.target.value)}
        />
        <Hint>
          적은 그대로 &ldquo;○○○ 님께&rdquo;로 뜹니다. 한 사람당 {MAX_NAME_LENGTH}자까지이고, 적어 둔 이름은 이 기기에만
          저장됩니다.
        </Hint>
      </Field>

      {ready && (
        <Results>
          <ResultHead>
            <span>
              만든 주소 <b>{links.length}</b>
            </span>
            {links.length > 1 && (
              <PrimaryButton type="button" onClick={copyAll}>
                <CopyIcon size={15} />
                전체 복사
              </PrimaryButton>
            )}
          </ResultHead>

          {links.length === 0 && <Empty>위에 이름을 적으면 여기에 주소가 나옵니다.</Empty>}

          {links.map(({ name, url }) => (
            <Row key={name}>
              <div>
                <strong>{name} 님께</strong>
                {/* 화면에는 읽기 쉽게 한글로 보여 주고, 복사할 때는 어디서나 열리는 형태(%EA…)로 넣는다 */}
                <a href={url} target="_blank" rel="noreferrer">
                  {`${base}/?to=${name}`}
                </a>
              </div>
              <GhostButton type="button" onClick={() => copy(url, `${name} 님 주소를 복사했습니다`)}>
                <CopyIcon size={15} />
                복사
              </GhostButton>
            </Row>
          ))}

          <Row $plain>
            <div>
              <strong>이름 없는 주소</strong>
              <a href={`${base}/`} target="_blank" rel="noreferrer">
                {base}/
              </a>
              <em>단체방처럼 여러 명에게 한 번에 보낼 때 씁니다. &ldquo;소중한 분께&rdquo;로 시작합니다.</em>
            </div>
            <GhostButton type="button" onClick={() => copy(`${base}/`, '이름 없는 주소를 복사했습니다')}>
              <CopyIcon size={15} />
              복사
            </GhostButton>
          </Row>
        </Results>
      )}

      <Foot>주소를 누르면 새 창에서 미리 볼 수 있습니다.</Foot>
      {toast}
    </Page>
  );
}

const Page = styled.main`
  width: 100%;
  max-width: 560px;
  min-height: 100vh;
  margin: 0 auto;
  padding: 4rem 1.5rem 5rem;
  background-color: var(--paper);
`;

const Head = styled.header`
  margin-bottom: 2.75rem;
  text-align: center;

  small {
    font-size: 0.6875rem;
    font-weight: 500;
    letter-spacing: 0.32em;
    text-transform: uppercase;
    color: var(--ink-faint);
  }

  h1 {
    margin-top: 1rem;
    font-size: 1.25rem;
    font-weight: var(--w-heading);
    letter-spacing: 0.12em;
    color: var(--ink);
  }

  p {
    margin-top: 1rem;
    font-size: 0.9375rem;
    line-height: 1.8;
    color: var(--ink-soft);
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.5rem;

  label {
    font-size: 0.8125rem;
    font-weight: var(--w-strong);
    letter-spacing: 0.04em;
    color: var(--ink-soft);
  }

  input,
  textarea {
    width: 100%;
    padding: 0.75rem 0.875rem;
    border: var(--edge-w) solid var(--edge);
    border-radius: var(--radius-sm);
    background-color: var(--surface);
    /* 16px 미만이면 아이폰에서 입력할 때 화면이 확대된다 */
    font-size: 1rem;
    line-height: 1.7;
    color: var(--ink);
    transition: border-color 0.25s ease;

    &::placeholder {
      color: var(--ink-faint);
    }

    &:focus {
      outline: none;
      border-color: var(--accent);
    }
  }

  textarea {
    resize: vertical;
    min-height: 9rem;
  }
`;

const Hint = styled.p<{ $warn?: boolean }>`
  font-size: 0.8125rem;
  line-height: 1.6;
  color: ${(props) => (props.$warn ? 'var(--rose)' : 'var(--ink-faint)')};
`;

const Results = styled.section`
  margin-top: 2.5rem;
  border-top: 1px solid var(--line);
`;

const ResultHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 4.5rem;
  font-size: 0.875rem;
  letter-spacing: 0.04em;
  color: var(--ink-soft);

  b {
    margin-left: 0.375rem;
    font-family: var(--font-display);
    font-size: 1.375rem;
    font-weight: 400;
    color: var(--ink);
  }

  button {
    min-height: 2.5rem;
    font-size: 0.875rem;
  }
`;

const Empty = styled.p`
  padding: 1.5rem 0;
  font-size: 0.875rem;
  color: var(--ink-faint);
`;

const Row = styled.div<{ $plain?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 1rem 0;
  border-top: 1px solid var(--line);
  ${(props) => props.$plain && 'margin-top: 1.5rem; border-top-style: dashed;'}

  > div {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 0;
  }

  strong {
    font-size: 0.9375rem;
    font-weight: var(--w-strong);
    letter-spacing: 0.04em;
    color: var(--ink);
  }

  a {
    overflow: hidden;
    font-size: 0.75rem;
    letter-spacing: 0.01em;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--ink-faint);
  }

  em {
    margin-top: 0.25rem;
    font-size: 0.75rem;
    font-style: normal;
    line-height: 1.6;
    color: var(--ink-faint);
  }

  button {
    flex-shrink: 0;
    min-height: 2.5rem;
    padding: 0 0.875rem;
    font-size: 0.8125rem;
  }
`;

const Foot = styled.p`
  margin-top: 2rem;
  font-size: 0.75rem;
  text-align: center;
  color: var(--ink-faint);
`;
