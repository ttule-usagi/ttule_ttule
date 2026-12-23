import DropDown from '@/components/common/Dropdown';
import AuthorityWrapper from '@/components/features/AuthorityWrapper';
import { usePlanPlaceListStore } from '@/lib/store/planPlaceListStore';
import { usePlanSearchStore } from '@/lib/store/planSearchStore';
import { Role } from '@/types/shareOption';

import { AddPlaceItemButton } from './AddPlaceItemButton';

export default function AddPlaceItem({
  hasSession,
  myRole,
  OnOpenNewMemo,
}: {
  hasSession: boolean;
  myRole: Role | null;
  OnOpenNewMemo: () => void;
}) {
  const { triggerFocus } = usePlanSearchStore();
  const { open } = usePlanPlaceListStore();

  return (
    <>
      {hasSession && (
        <AuthorityWrapper
          role={myRole}
          requiredRole='editor'
        >
          <div className='z-10 w-full *:w-full [&>*>button]:w-full'>
            <DropDown>
              <DropDown.Trigger>
                <AddPlaceItemButton />
              </DropDown.Trigger>

              <DropDown.Menu>
                <DropDown.Item onClick={open}>리스트에서 장소 가져오기</DropDown.Item>
                <DropDown.Item onClick={triggerFocus}>검색에서 장소 가져오기</DropDown.Item>
                <DropDown.Item onClick={OnOpenNewMemo}>장소 없는 일정 만들기</DropDown.Item>
              </DropDown.Menu>
            </DropDown>
          </div>
        </AuthorityWrapper>
      )}
    </>
  );
}
