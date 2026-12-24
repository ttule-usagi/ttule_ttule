import React, { useCallback, useEffect, useRef } from 'react';

export const useDragScroll = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  const isDragging = useRef<boolean>(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);
  const moveX = useRef(0); // 이동 임계값 처리용

  // 마우스로 클릭 시작
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    // 현재 클릭된 값이 없으면 중단
    if (!ref.current) return;

    // 드래그가 가능한 planitem 위에서는 허용X
    const target = e.target as HTMLElement;
    if (target.closest('[data-drag-item]')) return;

    // 클릭된 값이 있으면 드래그 시작 위치 저장(좌측에서 시작)
    isDragging.current = true;
    moveX.current = 0; // 드래그 시작할 때마다 임계값 초기화
    startX.current = e.pageX - ref.current.offsetLeft;
    scrollLeft.current = ref.current.scrollLeft;

    // 드래그중임을 표시하기 위해 스타일 지정
    ref.current.style.cursor = 'grabbing';
    ref.current.style.userSelect = 'none';
  }, []);

  const stopDrag = useCallback(() => {
    isDragging.current = false;
    if (!ref.current) return;
    ref.current.style.cursor = 'grab';
    ref.current.style.removeProperty('user-select');
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      // 이동 거리를 계속 업데이트
      const dist = x - startX.current;
      moveX.current = dist; // 임계값에 현재 위치 저장(클릭 방지)
      el.scrollLeft = scrollLeft.current - dist;
    };

    // 마우스 휠 이벤트 추가
    const handleWheel = (e: WheelEvent) => {
      // 가로로 스크롤할 내용이 없으면 기본 동작(세로 스크롤)에 맡깁니다
      if (el.scrollWidth <= el.clientWidth) return;

      const target = e.target as HTMLElement;
      if (target.closest('[data-vertical-scroll]')) return; // 안에서는 원래 세로 스크롤 그대로 둠

      // 맥 좌우 스와이프 유지
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        return;
      }

      if (e.deltaY !== 0) {
        e.preventDefault();
        // 휠 세로 이동량 계산 - 휠 내리면 오른쪽 스크롤, 휠 올리면 왼쪽 스크롤
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener('mousemove', handleMouseMove, { passive: false });
    el.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const onClick = useCallback((e: React.MouseEvent) => {
    // 8px 이상 움직였다면(드래그중이면) 클릭 무시
    if (Math.abs(moveX.current) > 8) {
      e.stopPropagation();
    }
  }, []);

  return {
    ref,
    onMouseDown,
    onMouseUp: stopDrag, // 드래그 종료 감지
    onMouseLeave: stopDrag, // 마우스가 컴포넌트 밖으로 나가면 드래그 종료
    onClick,
    style: { cursor: 'grab' }, // 기본 커서를 손 모양으로 설정
  };
};
