'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { weddingText as TEXT } from '../../config/wedding-text';
import {
  PrimaryButton,
  Reveal,
  Section,
  SectionHeading,
  SectionTone,
  useToast,
} from '../ui';
import { BottomSheet, Counter, ErrorText, Field, Form, Input, Label, Note, Submit, TextArea } from '../sheet';

interface GuestbookSectionProps {
  bgColor?: SectionTone;
}

interface Item {
  name: string;
  message: string;
  /** 남긴 날 (예: "2030-03-01") */
  at: string;
}

const MAX_NAME = 20;
const MAX_MESSAGE = 200;

const today = () => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/**
 * 방명록 구역: 남겨진 글을 옆으로 넘겨 보는 카드로 보여 주고,
 * 단추를 누르면 아래에서 글쓰기 창이 올라온다.
 * 글은 /api/guestbook 을 거쳐 구글 시트의 "방명록" 탭에 쌓인다.
 */
const GuestbookSection = ({ bgColor = 'white' }: GuestbookSectionProps) => {
  const railRef = useRef<HTMLDivElement>(null);
  const { toast, showToast } = useToast();

  // null: 불러오는 중
  const [items, setItems] = useState<Item[] | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 지금 맨 앞에 보이는 카드의 순서 (0부터)
  const [index, setIndex] = useState(0);
  // 마우스로 끌고 있는 동안의 시작 위치
  const drag = useRef<{ x: number; left: number } | null>(null);

  /** 카드 줄이 지금 몇 번째 카드를 보여 주고 있는지 */
  const nearest = useCallback(() => {
    const rail = railRef.current;
    if (!rail || rail.children.length === 0) return 0;

    // 끝까지 밀었으면 마지막 카드다 (마지막 카드는 왼쪽 끝까지 오지 못한다)
    if (rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2) return rail.children.length - 1;

    const origin = rail.getBoundingClientRect().left;
    let best = 0;
    let gap = Infinity;
    Array.from(rail.children).forEach((card, order) => {
      const distance = Math.abs(card.getBoundingClientRect().left - origin);
      if (distance < gap) {
        gap = distance;
        best = order;
      }
    });
    return best;
  }, []);

  /** 몇 번째 카드로 옮긴다 (화살표 단추, 마우스로 끌다 놓았을 때) */
  const goTo = useCallback((order: number) => {
    const rail = railRef.current;
    if (!rail) return;

    const card = rail.children[Math.max(0, Math.min(rail.children.length - 1, order))];
    if (!card) return;

    const left = card.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft;
    rail.scrollTo({ left, behavior: 'smooth' });
  }, []);

  // 마우스는 손가락처럼 밀 수 없어서, 누른 채 끌면 카드 줄이 따라오게 한다
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.dragging = 'true';
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    event.currentTarget.scrollLeft = drag.current.left - (event.clientX - drag.current.x);
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const moved = drag.current.x - event.clientX;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;

    // 조금이라도 분명히 끌었으면 그 방향의 다음 카드로, 아니면 제자리로
    if (Math.abs(moved) > 40) goTo(index + (moved > 0 ? 1 : -1));
    else goTo(index);
  };

  useEffect(() => {
    let alive = true;

    fetch('/api/guestbook')
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error('방명록 응답 오류'))))
      .then((data: { items?: Item[] }) => alive && setItems(Array.isArray(data.items) ? data.items : []))
      .catch(() => alive && setItems([]));

    return () => {
      alive = false;
    };
  }, []);

  // 무엇이든 고치면 앞서 띄운 안내 문구는 지운다
  useEffect(() => {
    setError(null);
  }, [name, message]);

  const close = useCallback(() => setOpen(false), []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();

    const entry = { name: name.trim(), message: message.trim() };
    if (!entry.name) return setError(TEXT.guestbook.needName);
    if (!entry.message) return setError(TEXT.guestbook.needMessage);

    setError(null);
    setSending(true);

    try {
      const response = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...entry, website }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(data?.message || TEXT.guestbook.failed);
      }

      // 방금 남긴 글을 맨 앞에 바로 보여 준다
      setItems((before) => [{ ...entry, at: today() }, ...(before ?? [])]);
      setMessage('');
      setOpen(false);
      showToast(TEXT.guestbook.saved);
      railRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : TEXT.guestbook.failed);
    } finally {
      setSending(false);
    }
  };

  return (
    <Section $bgColor={bgColor}>
      <SectionHeading eyebrow="Guestbook" />

      <Reveal>
        <Lead>{TEXT.guestbook.lead}</Lead>
      </Reveal>

      <Reveal>
        {items && items.length > 0 ? (
          <>
            <Rail
              ref={railRef}
              data-no-tap="true"
              data-single={items.length === 1}
              onScroll={() => !drag.current && setIndex(nearest())}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              {items.map((item, index) => (
                <Card key={`${item.at}-${item.name}-${index}`}>
                  <p>{item.message}</p>
                  <footer>
                    <b>{item.name}</b>
                    <time dateTime={item.at}>{item.at.replace(/-/g, '. ')}</time>
                  </footer>
                </Card>
              ))}
            </Rail>
            {items.length > 1 && <Hint>{TEXT.guestbook.hint}</Hint>}
          </>
        ) : (
          <Empty>{items ? TEXT.guestbook.empty : TEXT.guestbook.loading}</Empty>
        )}
      </Reveal>

      <Reveal>
        <WriteButton type="button" onClick={() => setOpen(true)}>
          {TEXT.guestbook.write}
        </WriteButton>
      </Reveal>

      <BottomSheet
        open={open}
        onClose={close}
        id="guestbook-title"
        eyebrow={TEXT.sections.guestbook.label.toUpperCase()}
        title={TEXT.guestbook.sheetTitle}
        sub={TEXT.guestbook.sheetSub}
      >
        <Form onSubmit={submit} noValidate>
          <Field>
            <Label htmlFor="guestbook-name">{TEXT.guestbook.nameLabel}</Label>
            <Input
              id="guestbook-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={TEXT.guestbook.namePlaceholder}
              autoComplete="name"
              maxLength={MAX_NAME}
            />
          </Field>

          <Field>
            <Label htmlFor="guestbook-message">{TEXT.guestbook.messageLabel}</Label>
            <TextArea
              id="guestbook-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={TEXT.guestbook.messagePlaceholder}
              maxLength={MAX_MESSAGE}
            />
            <Counter>
              {message.length} / {MAX_MESSAGE}
            </Counter>
          </Field>

          {/* 사람에게는 안 보이는 칸. 자동으로 글을 올리는 프로그램만 채운다 */}
          <Trap
            type="text"
            name="website"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          {error && <ErrorText role="alert">{error}</ErrorText>}

          <Submit type="submit" disabled={sending}>
            {sending ? TEXT.guestbook.sending : TEXT.guestbook.send}
          </Submit>
          <Note>{TEXT.guestbook.note}</Note>
        </Form>
      </BottomSheet>

      {toast}
    </Section>
  );
};

const Lead = styled.p`
  margin-bottom: 1.5rem;
  font-size: 0.9375rem;
  line-height: 1.9;
  color: var(--ink-soft);

  /* 머리말이 왼쪽에 붙는 안은 글도 왼쪽에 맞춘다 */
  [data-design='lock'] &,
  [data-design='player'] &,
  [data-design='story'] &,
  [data-design='series'] &,
  [data-design='delivery'] & {
    text-align: left;
  }

  [data-design='doodle'] &,
  [data-design='story'] & {
    font-size: 1.0625rem;
  }
`;

/* 옆으로 넘겨 보는 글 카드 줄 */
const Rail = styled.div`
  display: flex;
  gap: 0.625rem;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  text-align: left;

  &::-webkit-scrollbar {
    display: none;
  }

  > * {
    flex: 0 0 84%;
  }

  &[data-single='true'] > * {
    flex-basis: 100%;
  }

  /* 마우스로 끌 수 있다 (손가락은 원래대로 민다) */
  @media (hover: hover) and (pointer: fine) {
    cursor: grab;

    &[data-single='true'] {
      cursor: auto;
    }
  }

  /* 끄는 동안에는 자석처럼 붙는 동작을 끄고, 글자가 선택되지 않게 한다 */
  &[data-dragging='true'] {
    scroll-snap-type: none;
    cursor: grabbing;
    user-select: none;
  }
`;

const Card = styled.article`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.125rem;
  min-height: 9.5rem;
  padding: 1.125rem 1.125rem 1rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius);
  background-color: var(--surface);
  scroll-snap-align: start;

  p {
    font-size: 0.9375rem;
    line-height: 1.75;
    color: var(--ink);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  footer {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
  }

  b {
    font-size: 0.875rem;
    font-weight: var(--w-strong);
    color: var(--ink);
  }

  time {
    flex-shrink: 0;
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
    color: var(--ink-faint);
  }

  /* 2안: 삐뚤삐뚤한 모서리는 큰 카드에서는 너무 휘어 보여서 조금만 준다 */
  [data-design='doodle'] & {
    border-radius: 1.25rem 0.875rem 1.125rem 0.75rem;
  }

  [data-design='doodle'] & p {
    font-size: 1.0625rem;
  }

  [data-design='doodle'] & b {
    font-size: 1rem;
  }

  [data-design='doodle'] & time {
    font-size: 0.875rem;
  }

  /* 3안·7안: 테두리 없이 면으로만 */
  [data-design='lock'] &,
  [data-design='delivery'] & {
    border-color: transparent;
  }

  /* 8안: 영수증에 붙은 메모처럼 점선 테두리 */
  [data-design='receipt'] & {
    border: 1.5px dashed rgba(20, 20, 22, 0.55);
  }
`;

const Hint = styled.p`
  margin-top: 0.75rem;
  font-size: 0.75rem;
  color: var(--ink-faint);

  [data-design='doodle'] & {
    font-size: 0.875rem;
  }
`;

const Empty = styled.p`
  padding: 2.25rem 1rem;
  border: var(--edge-w) dashed var(--edge);
  border-radius: var(--radius);
  font-size: 0.875rem;
  color: var(--ink-faint);

  [data-design='doodle'] & {
    border-radius: 1.25rem 0.875rem 1.125rem 0.75rem;
    font-size: 1rem;
  }
`;

const WriteButton = styled(PrimaryButton)`
  width: 100%;
  max-width: 24rem;
  min-height: 3.25rem;
  margin-top: 1.25rem;

  [data-design='story'] & {
    max-width: none;
    min-height: 3.5rem;
    font-size: 1rem;
  }
`;

const Trap = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
`;

export default GuestbookSection;
