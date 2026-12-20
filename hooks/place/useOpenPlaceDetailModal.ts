import { useSession } from 'next-auth/react';

import { usePlaceSelectionStore } from '@/lib/store/placeSelectionStore';

// 장소 상세 모달 관리 훅
export const useOpenPlaceDetailModal = () => {
  const { status } = useSession();
  const { selectedId, isOpenPlaceModal, setSelectedPlace, clear } = usePlaceSelectionStore();

  const handleClickPlaceItem = (id: string) => {
    if (status !== 'authenticated') return;
    setSelectedPlace(id, true);
  };

  const handleClosePlaceDetailModal = () => {
    clear();
  };

  return {
    isOpenPlaceModal,
    selectedId,
    handleClickPlaceItem,
    handleClosePlaceDetailModal,
  };
};
