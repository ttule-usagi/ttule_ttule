'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { Icon } from '@/components/common/Icon';
import SearchSection from '@/components/common/SearchSection';
import { useGetPlanDetail } from '@/hooks/plan/useGetPlanDetail';
import { useGetPlanMyRole } from '@/hooks/plan/useGetPlanMyRole';
import { useModalStore } from '@/lib/store/modalStore';
import { createViewLink } from '@/lib/utils/invite/createViewLink';
import { Role } from '@/types/shareOption';

import LobbyPlanActionMenu from './lobby/LobbyPlanActionMenu';
import PlanViewToggle from './plan-detail/panelItemDetail/PlanViewToggle';
import PlanViewToggleMobile from './plan-detail/panelItemDetail/PlanViewToggleMobile';

interface PlanHeaderProps {
  planId: string;
  hasSession: boolean;
}

function formatDateRange(departureDate: string | null, arrivalDate: string | null, isDateUndecided: boolean): string {
  if (isDateUndecided || !departureDate || !arrivalDate) return '날짜 미정';
  const fmt = (d: string) => {
    const [, m, day] = d.split('-');
    return `${parseInt(m)}/${parseInt(day)}`;
  };
  return `${fmt(departureDate)}~${fmt(arrivalDate)}`;
}

export default function PlanHeader({ planId, hasSession }: PlanHeaderProps) {
  const searchParams = useSearchParams();
  const isVertical = searchParams.get('view') === 'vertical';

  const { data } = useGetPlanDetail(planId);
  const { plan, members } = data;

  const dateRange = formatDateRange(plan.departureDate, plan.arrivalDate, plan.isDateUndecided);
  const { open } = useModalStore();

  const { data: myRole } = useGetPlanMyRole(planId);
  const AUTHORIZED_ROLES: Role[] = ['master', 'editor'];

  const [isSearchOpened, setIsSearchOpened] = useState(false);
  const searchToggle = () => {
    setIsSearchOpened(!isSearchOpened);
  };

  return (
    <div>
      <div
        className={`absolute top-0 right-0 flex gap-4 items-end md:p-5 z-10 w-full md:w-auto ${isVertical ? 'fixed z-30' : ''}`}
      >
        {/* 홈/레이아웃 모드 전환 버튼 */}
        <div className='hidden md:flex gap-3 items-center shrink-0'>
          <Link href='/lobby'>
            <div className='flex items-center justify-center size-12 rounded-lg bg-brand-blue-400 hover:bg-brand-blue-700 shadow-lg p-2'>
              <Icon
                name='Luggage'
                size={32}
                className='text-white'
              />
            </div>
          </Link>
          <PlanViewToggle
            planId={planId}
            mode={'pc'}
          />
        </div>

        {/* 계획 정보 카드 */}
        <div className='bg-white md:rounded-lg md:shadow-lg px-4 py-2 flex items-center justify-between flex-1 w-full md:max-w-115 md:min-w-95.5 md:w-[39vw] '>
          <div className='flex flex-col md:flex-row md:items-center md:gap-2'>
            {/* 계획 제목 */}
            <p className='text-typo-base-bold md:text-typo-sub-title text-brand-blue-600 truncate max-w-50'>
              {plan.title}
            </p>

            {/* 멤버 프로필 이미지 */}
            <div className='hidden md:flex items-center'>
              {members.slice(0, 3).map((member, index) => (
                <div
                  key={member.userId}
                  className='relative size-6 rounded-full overflow-hidden border-2 border-white'
                  style={{ marginLeft: index === 0 ? 0 : -8, zIndex: members.length - index }}
                >
                  {member.profileImageUrl ? (
                    <Image
                      src={member.profileImageUrl}
                      alt={member.username}
                      fill
                      sizes='24px'
                      className='object-cover'
                    />
                  ) : (
                    <div className='w-full h-full bg-brand-blue-100 flex items-center justify-center'>
                      <span className='text-[10px] text-brand-blue-700 font-semibold'>
                        {member.username.slice(0, 1)}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* 날짜 */}
            <p className='text-typo-caption md:text-typo-base text-brand-blue-600 whitespace-nowrap'>{dateRange}</p>
          </div>

          {/* 체크/설정 버튼 */}
          <div className='flex gap-3 items-center shrink-0'>
            {/* <button aria-label='체크'>
            <Icon
              name='CheckboxChecked'
              size={32}
              className='text-brand-blue-600'
            />
          </button> */}
            <Link
              href={'/lobby'}
              className='block rounded-lg md:hidden hover:bg-brand-blue-50'
            >
              <Icon
                name='Luggage'
                size={32}
                className='text-brand-blue-700'
              />
            </Link>
            <button
              aria-label='Search'
              onClick={searchToggle}
              className='md:hidden rounded-lg hover:bg-brand-blue-50'
            >
              <Icon
                name='Search'
                size={32}
                className='text-brand-blue-700'
              />
            </button>
            <div className='block md:hidden'>
              <PlanViewToggleMobile planId={planId} />
            </div>
            {hasSession && (
              <LobbyPlanActionMenu
                id={planId}
                type='detail'
                myRole={data.myRole}
                planName={data.plan.title}
              />
            )}
            {!AUTHORIZED_ROLES.includes(myRole as Role) && (
              <Icon
                name='Share'
                size={32}
                className='text-brand-blue-700 rounded-sm cursor-pointer hover:bg-brand-blue-50'
                onClick={() =>
                  open({ type: 'shareLink', props: { type: 'VIEW', link: createViewLink(planId, 'plan') } })
                }
              />
            )}
          </div>
        </div>
      </div>
      <div
        className={`fixed top-14 w-full flex flex-row pb-5 items-end bg-brand-blue-50/80 md:hidden
    transition-all duration-300 ease-out motion-reduce:transition-none z-20 backdrop-blur-xs
    ${isSearchOpened ? 'translate-y-0 visible drop-shadow-lg' : '-translate-y-full invisible '}`}
      >
        <SearchSection />
        <button onClick={searchToggle}>
          <Icon
            name='XClose'
            size={32}
            className='text-brand-blue-600 mb-2 mr-4'
          />
        </button>
      </div>
    </div>
  );
}
