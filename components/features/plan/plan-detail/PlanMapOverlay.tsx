'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { Icon } from '@/components/common/Icon';
import { useGetPlanDetail } from '@/hooks/plan/useGetPlanDetail';
import { useGetScheduleItems } from '@/hooks/plan/useGetScheduleItems';
import { DESTINATIONS } from '@/lib/utils/destinations';
import { changeMapDay, closeMapDay } from '@/lib/utils/mapDayParam';
import { PlaceCategory } from '@/types/corePlace';

import GoogleMapEmbed from '../../map/GoogleMapEmbed';
import GoogleMapJS from '../../map/GoogleMapJS';

/** 처음 열기 전에는 지도를 만들지 않고, 한 번 연 뒤에는 숨겨서 재사용합니다 */
export default function PlanMapOverlay({ planId }: { planId: string }) {
  const param = Number(useSearchParams().get('day'));
  const day = Number.isInteger(param) && param > 0 ? param : null;

  const [lastDay, setLastDay] = useState(day);
  if (day !== null && day !== lastDay) setLastDay(day);

  if (lastDay === null) return null;

  return (
    <MapDayView
      planId={planId}
      day={lastDay}
      isOpen={day !== null}
    />
  );
}

function MapDayView({ planId, day, isOpen }: { planId: string; day: number; isOpen: boolean }) {
  const { data } = useGetPlanDetail(planId);
  const { plan, schedules, items: firstScheduleItems } = data;

  const index = Math.min(day, schedules.length) - 1;
  const schedule = schedules[index];

  const { data: items } = useGetScheduleItems(planId, schedule.id, index === 0 ? firstScheduleItems : undefined);

  // 다음 일차를 불러오는 동안에는 이전 좌표를 유지해 지도가 다시 생성되지 않게 합니다
  const signature = items
    ? `${schedule.id}:${items.map((i) => `${i.id}@${i.latitude},${i.longitude}`).join('|')}`
    : null;
  const [shown, setShown] = useState<{
    signature: string;
    coordinates: { lat: number; lng: number; placeName: string; corePlaceId: string; category: PlaceCategory | null }[];
  } | null>(null);

  if (items && signature && signature !== shown?.signature) {
    setShown({
      signature,
      coordinates: items
        .filter((item) => item.latitude && item.longitude)
        .map((item) => ({
          lat: item.latitude!,
          lng: item.longitude!,
          placeName: item.placeName,
          corePlaceId: item.placeId,
          category: item.placeCategory as PlaceCategory | null,
        })),
    });
  }

  const destination =
    DESTINATIONS.find((c) => c.city === plan.destination) ?? DESTINATIONS.find((c) => c.city === '서울')!;

  // scheduleDate 필드명은 실제 타입에 맞게 확인해 주세요 (날짜 미정이면 표시하지 않습니다)
  const date = schedule.scheduleDate ? new Date(schedule.scheduleDate) : null;
  const dateLabel = date ? `${date.getMonth() + 1}.${date.getDate()}(${'일월화수목금토'[date.getDay()]})` : null;

  return (
    <div
      className={`fixed inset-0 flex flex-col bg-white ${isOpen ? 'z-50' : 'pointer-events-none -z-10 opacity-0'}`}
      inert={!isOpen}
    >
      <header className='relative flex h-14 shrink-0 items-center justify-center'>
        <button
          type='button'
          onClick={closeMapDay}
          aria-label='일정으로 돌아가기'
          className='absolute left-4 size-8'
        >
          <Icon
            name='ArrowLeft'
            size={32}
            className=''
          />
        </button>
        <h2 className='typo-sub-title tracking-[-0.03em] text-brand-blue-800'>지도뷰</h2>
      </header>

      <div className='flex shrink-0 items-center justify-center gap-1.5 bg-brand-blue-700 px-4 py-2 tracking-[-0.02em] text-white'>
        <span className='text-typo-base-bold'>{index + 1}일차</span>
        {dateLabel && <span className='text-typo-description'>{dateLabel}</span>}
      </div>

      <div className='flex shrink-0 justify-center gap-1.5 bg-brand-gray-100 py-2'>
        {schedules.map((s, i) => (
          <span
            key={s.id}
            className={`size-[7px] rounded-full ${i === index ? 'bg-brand-blue-700' : 'bg-brand-gray-300'}`}
          />
        ))}
      </div>

      <div className='relative min-h-0 flex-1'>
        <div className='absolute inset-0'>
          {shown &&
            (shown.coordinates.length > 0 ? (
              <GoogleMapJS
                coordinates={shown.coordinates}
                defaultCenter={{ lat: destination.latitude, lng: destination.longitude }}
                defaultZoom={5}
              />
            ) : (
              <GoogleMapEmbed
                mode='view'
                center={`${destination.latitude},${destination.longitude}`}
                zoom='11'
              />
            ))}
        </div>

        {index > 0 && (
          <button
            type='button'
            onClick={() => changeMapDay(index)}
            aria-label='이전 일차'
            className='absolute left-4 top-1/2 z-10 size-8 -translate-y-1/2'
          >
            <Icon
              name='PageLeft'
              size={32}
              className='text-neon-green hover:text-neon-hover'
            />
          </button>
        )}
        {index < schedules.length - 1 && (
          <button
            type='button'
            onClick={() => changeMapDay(index + 2)}
            aria-label='다음 일차'
            className='absolute right-4 top-1/2 z-10 size-8 -translate-y-1/2'
          >
            <Icon
              name='PageRight'
              size={32}
              className='text-neon-green hover:text-neon-hover'
            />
          </button>
        )}
      </div>
    </div>
  );
}
