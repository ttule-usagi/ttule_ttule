'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Icon } from '@/components/common/Icon';
import { useNewPlaceForm } from '@/hooks/useNewPlaceForm';
import { deleteImage } from '@/lib/actions/storage';
import type { SelectedGooglePlace } from '@/types/googleSearchApiDetail';

import FormBasicGlobal from './FormBasicGlobal';
import FormBasicKorean from './FormBasicKorean';
import FormDetail from './FormDetail';

interface Props {
  place: SelectedGooglePlace;
  onClose: () => void;
  onCancelClose: () => void; // 모달 닫기 요청 콜백 (예: 취소 버튼 클릭 시)
}

export default function NewPlaceFormContainer({ place, onClose, onCancelClose }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState('basic');

  const { state, dispatch, isKorean, handleSubmit, isPending, error } = useNewPlaceForm(place, {
    onSuccess: (placeId, placeName) => {
      onClose();
      router.push(`/places/search?query=${encodeURIComponent(placeName)}`);
    },
  });

  const handleClose = () => {
    if (state.imageUrl) {
      deleteImage(state.imageUrl);
    }
    onCancelClose();
  };

  return (
    <>
      <div className='fixed flex items-center justify-center top-0 left-0 bg-[#424a602b] w-full h-full px-4 z-100'>
        <div
          className='relative flex flex-col h-[80vh] max-h-175 rounded-lg bg-white z-40 w-90 md:w-[clamp(340px,52vw,560px)] px-6 py-7 top-0
      '
        >
          <div className='flex justify-between flex-shrink-0 '>
            <h3 className='text-typo-title text-brand-blue-800'>장소 추가</h3>
            <button
              type='button'
              onClick={handleClose}
              aria-label='닫기'
              className='hover:bg-brand-gray-100 rounded-full'
            >
              <Icon
                name='XClose'
                size={32}
                className='text-brand-gray-500'
              />
            </button>
          </div>

          <div className='mt-6 flex flex-shrink-0 gap-4 items-start text-typo-base text-brand-gray-500 '>
            <button
              onClick={() => setTab('basic')}
              className={`border-b-2  ${tab === 'basic' ? 'text-brand-blue-700 border-b-2 border-brand-blue-700 pb-2' : ' border-brand-gray-0 hover:border-brand-gray-400 pb-2'}`}
            >
              기본 정보
            </button>
            <button
              onClick={() => setTab('detail')}
              className={`border-b-2  ${tab === 'detail' ? 'text-brand-blue-700 border-b-2 border-brand-blue-700 pb-2' : 'border-brand-gray-0 hover:border-brand-gray-400 pb-2'}`}
            >
              세부 정보
            </button>
          </div>
          <div className='relative flex flex-col flex-1 overflow-y-auto pb-22'>
            <form
              id='newPlaceForm'
              onSubmit={handleSubmit}
            >
              <div className={tab === 'basic' ? '' : 'hidden'}>
                {isKorean ? (
                  <FormBasicKorean
                    state={state}
                    dispatch={dispatch}
                    place={place}
                  />
                ) : (
                  <FormBasicGlobal
                    state={state}
                    dispatch={dispatch}
                    place={place}
                  />
                )}
              </div>
              <div className={tab === 'detail' ? '' : 'hidden'}>
                <FormDetail
                  state={state}
                  dispatch={dispatch}
                />
              </div>
            </form>
          </div>
          <div className='flex flex-shrink-0 absolute w-full rounded-b-lg bottom-0 right-0 px-6 py-5 bg-brand-gray-200 flex-row-reverse'>
            {error && (
              <p
                role='alert'
                className='text-red-500 text-typo-description'
              >
                {error}
              </p>
            )}

            <button
              className='w-full md:w-fit py-3 px-9 typo-text-base-bold text-white bg-brand-blue-700 rounded-sm hover:bg-brand-blue-800  cursor-pointer'
              form='newPlaceForm'
              type='submit'
              disabled={isPending}
            >
              {isPending ? '등록 중...' : '등록하기'}
            </button>
            <button
              className='flex-shrink-0 py-3 px-4 md:px-11 mr-4 text-typo-base-bold text-brand-gray-500 rounded-sm cursor-pointer hover:bg-gray-300'
              type='button'
              onClick={handleClose}
            >
              취소
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
