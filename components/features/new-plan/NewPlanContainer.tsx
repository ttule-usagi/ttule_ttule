'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

import FadeUp from '@/components/common/FadeUp';
import { Icon } from '@/components/common/Icon';
import { useGetOrRefreshEditToken } from '@/hooks/invite-member/useGetOrRefreshEditToken';
import { useNewPlanForm } from '@/hooks/new-plan/useNewPlanForm';
import { useCountries, useDestinations } from '@/hooks/useStaticData';
import { createNewPlan } from '@/lib/actions/plan';
import { RESOURCE_ROUTE } from '@/lib/constants/ResourceType';
import { getErrorMessage, RpcError, RpcErrorMessage } from '@/types/errors';

import DestinationAnswer from './plan-answer/DestinationAnswer';
import PlanNameAnswer from './plan-answer/PlanNameAnswer';
import ScheduleAnswer from './plan-answer/ScheduleAnswer';
import SkipButton from './plan-answer/SkipButton';
import PlanQuestion from './plan-question/PlanQuestion';

export default function NewPlanContainer() {
  const { state, dispatch } = useNewPlanForm();
  const { mutate: refreshToken } = useGetOrRefreshEditToken();

  const router = useRouter();
  const bottomRef = useRef<HTMLDivElement>(null);

  const [copied, setCopied] = useState(false);
  const [selectOpen, setSelectOpen] = useState(false);

  const { data: countries } = useCountries(selectOpen);
  const { data: destinations } = useDestinations(selectOpen);

  const groups = useMemo(() => {
    if (!countries || !destinations) return [];
    const countryMap = new Map<string, string>(countries.map((c) => [c.countryCode, c.label]));
    const grouped = new Map<string, { groupLabel: string; options: { label: string; value: string }[] }>();
    for (const dest of destinations) {
      const countryLabel = countryMap.get(dest.countryCode) ?? dest.countryCode;
      if (!grouped.has(dest.countryCode)) {
        grouped.set(dest.countryCode, { groupLabel: countryLabel, options: [] });
      }
      grouped.get(dest.countryCode)!.options.push({
        label: dest.city,
        value: `${dest.countryCode}:${dest.city}`,
      });
    }
    return Array.from(grouped.values());
  }, [countries, destinations]);

  const nextStep = (currentStep: number) => {
    if (state.step !== currentStep) return;
    dispatch({ type: 'NEXT_STEP' });
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [state.step]);

  const submitPlan = async (title: string) => {
    if (state.planId || state.isPending) return;

    const [, city] = state.destination.split(':');
    dispatch({ type: 'SUBMIT_START' });

    const res = await createNewPlan({
      title: title || city || '제목 없음',
      destination: city,
      departure_date: state.scheduleMode === 'date' ? state.startDate : null,
      arrival_date: state.scheduleMode === 'date' ? state.endDate : null,
      is_date_undecided: state.scheduleMode === 'undecided',
      total_days: state.scheduleMode === 'undecided' ? state.totalDays : null,
    });

    if (!res.success) {
      dispatch({ type: 'SUBMIT_ERROR', error: res.error.message });
      return;
    }
    refreshToken(
      { id: res.data.planId, type: 'plan' },
      {
        onSuccess: (token) => {
          const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
          if (!baseUrl) {
            console.error('NEXT_PUBLIC_BASE_URL이 설정되지 않았습니다.');
            dispatch({ type: 'SUBMIT_ERROR', error: '초대 링크 생성에 실패했습니다.' });
            return;
          }

          const editLink = `${baseUrl}/${RESOURCE_ROUTE['plan']}/${res.data.planId}?invite_token=${token}`;

          dispatch({
            type: 'SUBMIT_SUCCESS',
            planId: res.data.planId,
            inviteToken: editLink,
          });
          nextStep(3);
        },
        onError: (error) => {
          const message =
            error instanceof RpcError
              ? (error.detail ??
                getErrorMessage(error.message as RpcErrorMessage, { subject: '초대 링크', action: '생성' }))
              : getErrorMessage('INTERNAL_ERROR', { subject: '초대 링크', action: '생성' });
          dispatch({ type: 'SUBMIT_ERROR', error: message });
        },
      },
    );
  };

  const handleSubmit = () => {
    submitPlan(state.planName);
  };
  const handleSkip = () => submitPlan('');

  const handleCopy = async () => {
    if (!state.inviteToken) return;
    await navigator.clipboard.writeText(state.inviteToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirm = () => {
    if (!state.planId) return;
    router.replace(`/plan/${state.planId}`);
  };

  const handleBack = () => {
    dispatch({ type: 'RESET' });
    router.back();
  };

  return (
    <div className='relative min-h-screen w-full bg-gradient-to-t from-[#fff1eb] to-[#ace0f9] flex justify-center md:py-10'>
      <div className='relative w-140 min-h-175 md:rounded-lg border border-white bg-gradient-to-b from-[rgba(249,250,251,0.8)] to-[rgba(237,240,243,0.8)] overflow-hidden'>
        {/* 헤더 */}
        <div className='absolute top-0 left-0 w-full h-18 bg-white rounded-t-lg z-10' />
        <div className='absolute top-5 left-5 flex items-center gap-4 z-10'>
          <button
            type='button'
            onClick={() => handleBack()}
          >
            <Icon
              name='ArrowLeft'
              size={32}
              className='text-brand-gray-700 hover:text-brand-blue-500'
            />
          </button>
          <p className='text-typo-sub-title text-brand-blue-800 tracking-[-0.6px]'>새로운 계획 생성하기</p>
        </div>

        {/* 채팅 영역 */}
        <div className='pt-22 pb-16 px-5 flex flex-col gap-6 overflow-y-auto h-full'>
          <FadeUp>
            {state.step >= 1 && (
              <PlanQuestion>{`여행 계획을 시작해볼까요? \n여행하실 지역을 알려주세요.`}</PlanQuestion>
            )}
          </FadeUp>

          {state.step >= 1 && (
            <FadeUp
              delay={0.4}
              className='self-end max-w-[286px] w-full'
            >
              <DestinationAnswer
                value={state.destination}
                onChange={(value) => dispatch({ type: 'SET_DESTINATION', value })}
                groups={groups}
                onOpenChange={setSelectOpen}
                onNext={() => nextStep(1)}
              />
            </FadeUp>
          )}

          {state.step >= 2 && (
            <FadeUp>
              <PlanQuestion>{`언제 출발하실 예정인가요? \n여행 날짜를 선택해주세요.`}</PlanQuestion>
            </FadeUp>
          )}

          {state.step >= 2 && (
            <FadeUp
              delay={0.4}
              className='self-end max-w-71.5 w-full'
            >
              <ScheduleAnswer
                mode={state.scheduleMode}
                onModeChange={(value) => dispatch({ type: 'SET_SCHEDULE_MODE', value })}
                startDate={state.startDate}
                endDate={state.endDate}
                onStartDateChange={(value) => dispatch({ type: 'SET_START_DATE', value })}
                onEndDateChange={(value) => dispatch({ type: 'SET_END_DATE', value })}
                totalDays={state.totalDays}
                onTotalDaysChange={(value) => dispatch({ type: 'SET_TOTAL_DAYS', value })}
                onNext={() => nextStep(2)}
              />
            </FadeUp>
          )}

          {state.step >= 3 && (
            <FadeUp>
              <PlanQuestion>{'딱 여행하기 좋은 시기네요.\n계획의 이름을 정해볼까요?'}</PlanQuestion>
            </FadeUp>
          )}

          {state.step >= 3 && (
            <FadeUp
              delay={0.4}
              className='self-end max-w-71.5 w-full flex flex-col gap-4'
            >
              <PlanNameAnswer
                value={state.planName}
                onChange={(value) => dispatch({ type: 'SET_PLAN_NAME', value })}
                onNext={handleSubmit}
                isPending={state.isPending}
              />
              <SkipButton onClick={handleSkip} />
            </FadeUp>
          )}

          {state.submitError && state.step === 3 && (
            <PlanQuestion>
              <span className='text-red-400'>{state.submitError}</span>
            </PlanQuestion>
          )}

          {state.step >= 4 && (
            <>
              <FadeUp>
                <PlanQuestion>
                  <p>{'좋아요! \n 이 링크로 다른 사람을 초대할 수 있어요.'}</p>
                  <button
                    type='button'
                    onClick={handleCopy}
                    className='flex flex-row items-center mt-2 gap-2 max-w-[stretch] hover:bg-brand-gray-50 cursor-pointer'
                  >
                    <p className='flex-1 text-typo-sm text-brand-gray-700 truncate bg-white  px-3 py-2 rounded-lg'>{`${state.inviteToken}`}</p>
                    <div className='flex-none shrink-0 bg-white p-3 rounded-lg'>
                      <Icon
                        name={copied ? 'Check' : 'Copy'}
                        size={16}
                        className={`cursor-pointer hover:text-brand-gray-700 ${copied ? 'text-brand-blue-500' : 'text-brand-gray-500'}`}
                      />
                    </div>
                  </button>
                </PlanQuestion>
              </FadeUp>

              <FadeUp delay={0.4}>
                <PlanQuestion>
                  {'입력한 내용은 언제든 수정할 수 있어요.\n이제 구체적인 일정을 잡아볼까요?'}
                </PlanQuestion>
              </FadeUp>

              <FadeUp delay={0.2}>
                <SkipButton
                  label='좋아요!'
                  onClick={handleConfirm}
                />
              </FadeUp>
            </>
          )}

          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
}
