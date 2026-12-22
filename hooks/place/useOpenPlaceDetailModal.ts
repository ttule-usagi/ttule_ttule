import { useSession } from 'next-auth/react';
import { useEffect } from 'react';

import { MD_QUERY } from '@/lib/constants/responsive';
import { usePlaceSelectionStore } from '@/lib/store/placeSelectionStore';

import { useMediaQuery } from '../useMediaQuery';

// 장소 상세 모달 관리 훅
export const useOpenPlaceDetailModal = () => {
  const { status } = useSession();
  const { selectedId, isOpenPlaceModal, setSelectedPlace, clear } = usePlaceSelectionStore();
  const isDesktop = useMediaQuery(MD_QUERY);

  const handleClickPlaceItem = (id: string) => {
    if (status !== 'authenticated') return;
    setSelectedPlace(id, true);
  };

  const handleClosePlaceDetailModal = () => {
    clear();
  };

  // 데스크탑 -> 모바일 사이즈로 변경 시 모달만 닫기
  useEffect(() => {
    if (isDesktop) return;
    const { isOpenPlaceModal, closeModal } = usePlaceSelectionStore.getState();
    if (isOpenPlaceModal) closeModal();
  }, [isDesktop]);

  return {
    isOpenPlaceModal,
    selectedId,
    handleClickPlaceItem,
    handleClosePlaceDetailModal,
  };
};
