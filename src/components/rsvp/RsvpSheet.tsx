'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { weddingConfig } from '../../config/wedding-config';
import { onRsvpOpen } from '../../lib/rsvp';
import { CheckIcon } from '../ui';
import { BottomSheet, Choice, Done, ErrorText, Field, Form, Input, Label, Note, Pair, Seal, Stepper, Submit } from '../sheet';

type Side = 'GROOM' | 'BRIDE';

const MAX_GUESTS = 9;

/**
 * 참석 창: 화면 아래에서 올라오는 한 장.
 * 어디서든 openRsvp() (src/lib/rsvp.ts) 를 부르면 열린다.
 * 창의 틀과 칸 모양은 src/components/sheet.tsx 에 있다.
 */
export default function RsvpSheet() {
  const [open, setOpen] = useState(false);
  const [attending, setAttending] = useState<boolean | null>(null);
  const [side, setSide] = useState<Side | null>(null);
  const [name, setName] = useState('');
  const [count, setCount] = useState(1);
  const [meal, setMeal] = useState<boolean | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const showMeal = weddingConfig.rsvp?.showMealOption ?? true;
  const { groom, bride } = weddingConfig.invitation;

  const close = useCallback(() => setOpen(false), []);

  // 구역의 단추나 첫 화면의 단추가 "열어 줘"를 보내면 연다
  useEffect(
    () =>
      onRsvpOpen((preset) => {
        if (typeof preset === 'boolean') setAttending(preset);
        setError(null);
        setDone(false);
        setOpen(true);
      }),
    []
  );

  // 무엇이든 고치면 앞서 띄운 안내 문구는 지운다
  useEffect(() => {
    setError(null);
  }, [attending, side, name, count, meal]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();

    const trimmed = name.trim();
    if (attending === null) return setError('참석 여부를 골라 주세요.');
    if (!side) return setError('어느 쪽 손님이신지 골라 주세요.');
    if (!trimmed) return setError('성함을 적어 주세요.');
    if (attending && showMeal && meal === null) return setError('식사 여부를 골라 주세요.');

    setError(null);
    setSending(true);

    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmed,
          side: side === 'BRIDE' ? '신부측' : '신랑측',
          isAttending: attending,
          guestCount: attending ? count : 0,
          hasMeal: attending ? meal === true : false,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(data?.message || '');
      }
      setDone(true);
    } catch (reason) {
      console.error('참석 여부 전송 오류:', reason);
      // 서버가 이유를 알려 줬으면(예: 짧은 시간에 여러 번 보냄) 그 말을 보여 준다
      const told = reason instanceof Error ? reason.message : '';
      setError(told || '전송하지 못했습니다. 잠시 뒤에 다시 눌러 주세요.');
    } finally {
      setSending(false);
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={close}
      id="rsvp-title"
      eyebrow="R.S.V.P."
      title={done ? '잘 전해졌습니다' : '참석 여부 알려 주기'}
      sub={
        <>
          {weddingConfig.main.date}
          <br />
          {weddingConfig.venue.name}
        </>
      }
    >
      {done ? (
        <Done>
          <Seal aria-hidden="true">
            <CheckIcon size={30} />
          </Seal>
          <h3>{name.trim()} 님, 고맙습니다</h3>
          <p>
            {attending
              ? `${count}명 참석으로 전해 드렸습니다. 예식장에서 반갑게 뵙겠습니다.`
              : '마음 전해 주셔서 감사합니다. 불참으로 전해 드렸습니다.'}
          </p>
          <Submit type="button" onClick={close}>
            닫기
          </Submit>
        </Done>
      ) : (
        <Form onSubmit={submit} noValidate>
          <Field>
            <Label as="p">참석 여부</Label>
            <Pair>
              <Choice type="button" aria-pressed={attending === true} onClick={() => setAttending(true)}>
                <b>참석할게요</b>
              </Choice>
              <Choice type="button" aria-pressed={attending === false} onClick={() => setAttending(false)}>
                <b>마음만 전할게요</b>
              </Choice>
            </Pair>
          </Field>

          <Field>
            <Label as="p">어느 쪽 손님이신가요</Label>
            <Pair>
              <Choice type="button" aria-pressed={side === 'GROOM'} onClick={() => setSide('GROOM')}>
                <b>신랑 측</b>
                <span>{groom.name}</span>
              </Choice>
              <Choice type="button" aria-pressed={side === 'BRIDE'} onClick={() => setSide('BRIDE')}>
                <b>신부 측</b>
                <span>{bride.name}</span>
              </Choice>
            </Pair>
          </Field>

          <Field>
            <Label htmlFor="rsvp-name">성함</Label>
            <Input
              id="rsvp-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="성함을 적어 주세요"
              autoComplete="name"
              maxLength={20}
            />
          </Field>

          {attending && (
            <Field>
              <Label as="p">참석 인원</Label>
              <Stepper>
                <span>본인 포함</span>
                <div>
                  <button
                    type="button"
                    onClick={() => setCount((value) => Math.max(1, value - 1))}
                    disabled={count <= 1}
                    aria-label="한 명 줄이기"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 12h12" />
                    </svg>
                  </button>
                  <output aria-live="polite">{count}명</output>
                  <button
                    type="button"
                    onClick={() => setCount((value) => Math.min(MAX_GUESTS, value + 1))}
                    disabled={count >= MAX_GUESTS}
                    aria-label="한 명 늘리기"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 12h12M12 6v12" />
                    </svg>
                  </button>
                </div>
              </Stepper>
            </Field>
          )}

          {attending && showMeal && (
            <Field>
              <Label as="p">식사</Label>
              <Pair>
                <Choice type="button" aria-pressed={meal === true} onClick={() => setMeal(true)}>
                  <b>식사할게요</b>
                </Choice>
                <Choice type="button" aria-pressed={meal === false} onClick={() => setMeal(false)}>
                  <b>식사는 안 해요</b>
                </Choice>
              </Pair>
            </Field>
          )}

          {error && <ErrorText role="alert">{error}</ErrorText>}

          <Submit type="submit" disabled={sending}>
            {sending ? '전하는 중…' : '전하기'}
          </Submit>
          <Note>적어 주신 내용은 예식 준비에만 씁니다.</Note>
        </Form>
      )}
    </BottomSheet>
  );
}
