import { create } from 'zustand';

interface SelectionPlaceStore {
  selectedId: string | null;
  isOpenPlaceModal: boolean;
  setSelectedPlace: (id: string, canOpenModal: boolean) => void;
  closeModal: () => void;
  clear: () => void;
}

export const usePlaceSelectionStore = create<SelectionPlaceStore>((set) => ({
  selectedId: null,
  isOpenPlaceModal: false,
  setSelectedPlace: (id, canOpenModal) => set({ selectedId: id, isOpenPlaceModal: canOpenModal }),
  closeModal: () => set({ isOpenPlaceModal: false }),
  clear: () => set({ selectedId: null, isOpenPlaceModal: false }),
}));
