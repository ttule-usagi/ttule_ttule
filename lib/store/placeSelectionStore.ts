import { create } from 'zustand';

interface SelectionPlaceStore {
  selectedId: string | null;
  isOpenPlaceModal: boolean;
  setSelectedPlace: (id: string, canOpenModal: boolean) => void;
  closeModal: () => void; // 모달만 닫기
  clear: () => void; // 모달, 장소 선택 상태 모두 초기화
}

export const usePlaceSelectionStore = create<SelectionPlaceStore>((set) => ({
  selectedId: null,
  isOpenPlaceModal: false,
  setSelectedPlace: (id, canOpenModal) => set({ selectedId: id, isOpenPlaceModal: canOpenModal }),
  closeModal: () => set({ isOpenPlaceModal: false }),
  clear: () => set({ selectedId: null, isOpenPlaceModal: false }),
}));
