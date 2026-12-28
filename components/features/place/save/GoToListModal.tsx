'use client';

import { useRouter } from 'next/navigation';

import CancelButton from '@/components/common/CancelButton';
import ConfirmButton from '@/components/common/ConfirmButton';
import ModalBox from '@/components/common/Modal/ModalBox';
import { MOVE_CONFIRM_KEY } from '@/lib/constants/moveConfirmKey';
import { useModalStore } from '@/lib/store/modalStore';
import { dismissForOneDay } from '@/lib/utils/dismissUntil';

export default function GoToListModal({ listId }: { listId: string }) {
  const router = useRouter();
  const { close } = useModalStore();

  return (
    <ModalBox
      isCloseIcon={false}
      width={320}
    >
      <ModalBox.ModalContent>
        <div className='pt-4 pb-3'>
          <p>장소를 리스트에 추가했어요.</p> <p>해당 리스트로 이동할까요?</p>
        </div>
        <button
          type='button'
          className='text-typo-caption text-brand-gray-400 underline'
          onClick={() => {
            dismissForOneDay(MOVE_CONFIRM_KEY);
            close();
          }}
        >
          하루 동안 보지 않기
        </button>
      </ModalBox.ModalContent>

      <ModalBox.ModalBottomContent>
        <CancelButton
          text='나중에'
          onClick={close}
        />
        <ConfirmButton
          text='이동하기'
          onClick={() => {
            router.push(`/places/${listId}`);
            close();
          }}
        />
      </ModalBox.ModalBottomContent>
    </ModalBox>
  );
}
