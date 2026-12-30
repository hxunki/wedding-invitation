'use client';

import React, { useState } from 'react';
import styled from 'styled-components';
import { weddingConfig } from '../../config/wedding-config';
import { PrimaryButton, Reveal, Section, SectionHeading, SectionTone } from '../ui';

interface RsvpSectionProps {
  bgColor?: SectionTone;
}

const RsvpSection = ({ bgColor = 'white' }: RsvpSectionProps) => {
  const [formData, setFormData] = useState({
    name: '',
    isAttending: null as boolean | null,
    guestCount: 1,
    side: '' as 'BRIDE' | 'GROOM' | '',
    hasMeal: null as boolean | null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // 식사 여부 옵션 표시 설정
  const showMealOption = weddingConfig.rsvp?.showMealOption ?? true;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleAttendingChange = (value: boolean) => {
    setFormData({
      ...formData,
      isAttending: value,
      guestCount: value ? 1 : 0,
      // 참석하지 않으면 식사 여부도 null로 설정
      hasMeal: value ? formData.hasMeal : null,
    });
  };

  const handleSideChange = (side: 'BRIDE' | 'GROOM') => {
    setFormData({
      ...formData,
      side,
    });
  };

  const handleMealChange = (value: boolean) => {
    setFormData({
      ...formData,
      hasMeal: value,
    });
  };

  const handleGuestCountChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData({
      ...formData,
      guestCount: parseInt(e.target.value, 10),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || formData.isAttending === null || !formData.side) {
      setSubmitStatus({
        success: false,
        message: '이름, 참석 여부, 신부/신랑측 여부를 모두 입력해주세요.',
      });
      return;
    }
    
    if (showMealOption && formData.isAttending && formData.hasMeal === null) {
      setSubmitStatus({
        success: false,
        message: '식사 여부를 선택해주세요.',
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // 현재 시간을 직접 한국 시간으로 생성
      const now = new Date();
      
      // Slack 웹훅으로 메시지 전송
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          side: formData.side === 'BRIDE' ? '신부측' : '신랑측',
          isAttending: formData.isAttending,
          guestCount: formData.isAttending ? formData.guestCount : 0,
          hasMeal: formData.isAttending ? formData.hasMeal : false,
          timestamp: now.toISOString(),
        }),
      });
      
      if (response.ok) {
        setSubmitStatus({
          success: true,
          message: '참석 여부가 성공적으로 전송되었습니다. 감사합니다.',
        });
        setFormData({
          name: '',
          isAttending: null,
          guestCount: 1,
          side: '',
          hasMeal: null,
        });
      } else {
        throw new Error('서버 응답 오류');
      }
    } catch (error) {
      console.error('RSVP 제출 오류:', error);
      setSubmitStatus({
        success: false,
        message: '참석 여부 전송 중 오류가 발생했습니다. 다시 시도해 주세요.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Section $bgColor={bgColor}>
      <SectionHeading eyebrow="R.S.V.P." title="참석 여부 회신" />
      
      <Reveal>
        <RsvpDescription>
          소중한 날에 함께해 주실 수 있는지 알려주세요.<br />
          정성을 다해 준비할 수 있도록<br />
          참석 여부를 알려주시면<br />
          진심으로 감사하겠습니다.
        </RsvpDescription>
      </Reveal>
      
      {submitStatus && (
        <StatusMessage $success={submitStatus.success.toString()} role="status">
          {submitStatus.message}
        </StatusMessage>
      )}
      
      <Reveal>
      <RsvpForm onSubmit={handleSubmit}>
        <FormGroup>
          <Label htmlFor="name">이름</Label>
          <Input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="이름을 입력해 주세요"
            required
          />
        </FormGroup>
        
        <FormRow>
          <FormColumn>
            <Label as="p">신랑/신부측</Label>
            <AttendanceButtons>
              <AttendanceButton 
                type="button"
                $selected={formData.side === 'GROOM'}
                onClick={() => handleSideChange('GROOM')}
              >
                신랑측
              </AttendanceButton>
              <AttendanceButton 
                type="button"
                $selected={formData.side === 'BRIDE'}
                onClick={() => handleSideChange('BRIDE')}
              >
                신부측
              </AttendanceButton>
            </AttendanceButtons>
          </FormColumn>

          <FormColumn>
            <Label as="p">참석 여부</Label>
            <AttendanceButtons>
              <AttendanceButton 
                type="button"
                $selected={formData.isAttending === true}
                onClick={() => handleAttendingChange(true)}
              >
                참석
              </AttendanceButton>
              <AttendanceButton 
                type="button"
                $selected={formData.isAttending === false}
                onClick={() => handleAttendingChange(false)}
              >
                불참
              </AttendanceButton>
            </AttendanceButtons>
          </FormColumn>
        </FormRow>
        
        {formData.isAttending && (
          <FormRow>
            <FormColumn>
              <Label htmlFor="guestCount">참석 인원</Label>
              <Select
                id="guestCount"
                name="guestCount"
                value={formData.guestCount}
                onChange={handleGuestCountChange}
              >
                {[1, 2, 3, 4, 5].map((num) => (
                  <option key={num} value={num}>
                    {num}명
                  </option>
                ))}
              </Select>
            </FormColumn>
            
            {showMealOption && (
              <FormColumn>
                <Label as="p">식사 여부</Label>
                <AttendanceButtons>
                  <AttendanceButton 
                    type="button"
                    $selected={formData.hasMeal === true}
                    onClick={() => handleMealChange(true)}
                  >
                    식사 함
                  </AttendanceButton>
                  <AttendanceButton 
                    type="button"
                    $selected={formData.hasMeal === false}
                    onClick={() => handleMealChange(false)}
                  >
                    식사 안 함
                  </AttendanceButton>
                </AttendanceButtons>
              </FormColumn>
            )}
          </FormRow>
        )}
        
        <SubmitButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? '전송 중...' : '회신하기'}
        </SubmitButton>
      </RsvpForm>
      </Reveal>
    </Section>
  );
};

const RsvpDescription = styled.p`
  margin-bottom: 2.25rem;
  font-size: 0.9375rem;
  line-height: 2;
  color: var(--ink-soft);
`;

const StatusMessage = styled.div<{ $success: string }>`
  max-width: 26rem;
  margin: 0 auto 1.5rem;
  padding: 0.875rem 1rem;
  border-radius: var(--radius-sm);
  text-align: center;
  font-size: 0.875rem;
  background-color: ${props => props.$success === 'true' ? 'var(--accent-soft)' : '#F8ECEC'};
  color: ${props => props.$success === 'true' ? 'var(--accent-deep)' : '#A8484F'};
`;

const RsvpForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  max-width: 26rem;
  margin: 0 auto;
  padding: 1.75rem 1.25rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius);
  background-color: var(--surface);
  text-align: left;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const FormRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
`;

const Label = styled.label`
  font-size: 0.8125rem;
  font-weight: var(--w-strong);
  letter-spacing: 0.04em;
  color: var(--ink-soft);
`;

const fieldStyle = `
  width: 100%;
  min-height: 3rem;
  padding: 0 0.875rem;
  border: var(--edge-w) solid var(--edge);
  border-radius: var(--radius-sm);
  background-color: var(--paper);
  /* 16px 미만이면 아이폰에서 입력할 때 화면이 확대된다 */
  font-size: 1rem;
  color: var(--ink);
  transition: border-color 0.25s ease;

  &::placeholder {
    color: var(--ink-faint);
  }

  &:focus {
    outline: none;
    border-color: var(--accent);
  }
`;

const Input = styled.input`
  ${fieldStyle}
`;

const AttendanceButtons = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
`;

const AttendanceButton = styled.button<{ $selected?: boolean }>`
  min-height: 3rem;
  padding: 0 0.75rem;
  border: 1px solid ${props => props.$selected ? 'var(--accent)' : 'var(--line)'};
  border-radius: var(--radius-sm);
  background-color: ${props => props.$selected ? 'var(--accent)' : 'var(--paper)'};
  color: ${props => props.$selected ? 'var(--on-accent)' : 'var(--ink-soft)'};
  font-size: 0.9375rem;
  font-weight: var(--w-strong);
  cursor: pointer;
  transition: background-color 0.25s ease, border-color 0.25s ease, color 0.25s ease, transform 0.15s ease;
  
  &:active {
    transform: scale(0.97);
  }
`;

const Select = styled.select`
  ${fieldStyle}
`;

const SubmitButton = styled(PrimaryButton)`
  width: 100%;
  margin-top: 0.5rem;
`;

export default RsvpSection;
