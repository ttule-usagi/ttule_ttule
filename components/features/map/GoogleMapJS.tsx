'use client';

import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useEffect, useRef, useState } from 'react';

import { MD_QUERY } from '@/lib/constants/responsive';
import { usePlaceSelectionStore } from '@/lib/store/placeSelectionStore';
import { CATEGORY_COLORS, CATEGORY_EMOJI } from '@/lib/utils/placeCategory';
import type { PlaceCategory } from '@/types/corePlace';

interface MapCoordinate {
  corePlaceId: string;
  lat: number;
  lng: number;
  placeName: string;
  category: PlaceCategory | null;
}

interface GoogleMapJSProps {
  coordinates: MapCoordinate[];
  // plan_item이 없을 때 나라 중심 좌표
  defaultCenter?: { lat: number; lng: number };
  defaultZoom?: number;
}

export default function GoogleMapJS({
  coordinates,
  defaultCenter = { lat: 37.5665, lng: 126.978 }, // 기본: 서울
  defaultZoom = 12,
}: GoogleMapJSProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<
    Map<string, { marker: google.maps.marker.AdvancedMarkerElement; markerDiv: HTMLDivElement }>
  >(new Map());
  const selectedId = usePlaceSelectionStore((s) => s.selectedId);
  const prevSelectedRef = useRef<string | null>(null);
  const router = useRouter();
  const { status } = useSession();
  const authRef = useRef(false);

  // 지도 초기화
  // 지도 초기화 완료 여부를 상태로 관리
  const [isMapReady, setIsMapReady] = useState(false);

  // 인증 ref 갱신용 effect
  useEffect(() => {
    authRef.current = status === 'authenticated';
  }, [status]);

  useEffect(() => {
    if (!mapRef.current) return;
    if (mapInstanceRef.current) return;

    let cancelled = false;

    const checkGoogle = setInterval(() => {
      if (typeof google === 'undefined' || !google.maps || typeof google.maps.importLibrary !== 'function') return;
      clearInterval(checkGoogle);

      const initMap = async () => {
        if (cancelled) return; // ← 언마운트 후 실행 방지

        const { Map } = (await google.maps.importLibrary('maps')) as google.maps.MapsLibrary;

        if (cancelled) return; // ← await 후에도 체크
        if (!mapRef.current) return;

        mapInstanceRef.current = new Map(mapRef.current!, {
          center: coordinates.length > 0 ? { lat: coordinates[0].lat, lng: coordinates[0].lng } : defaultCenter,
          zoom: coordinates.length > 0 ? 13 : defaultZoom,
          mapId: process.env.NEXT_PUBLIC_GOOGLE_JS_MAP_ID,
          zoomControl: true,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
        });

        setIsMapReady(true);
      };

      initMap();
    }, 100);

    return () => {
      cancelled = true; // ← 언마운트 시 플래그
      clearInterval(checkGoogle);
    };
  }, []);

  // 마커 업데이트 — isMapReady가 true일 때만 실행
  useEffect(() => {
    if (!isMapReady || !mapInstanceRef.current) return;

    const updateMarkers = async () => {
      const { AdvancedMarkerElement } = (await google.maps.importLibrary('marker')) as google.maps.MarkerLibrary;

      markersRef.current.forEach(({ marker }) => (marker.map = null));
      markersRef.current.clear();

      if (coordinates.length === 0) return;

      coordinates.forEach((coord) => {
        if (!coord.corePlaceId || markersRef.current.has(coord.corePlaceId)) return; // id 없거나 중복 마커 있으면 제거
        const category = coord.category as PlaceCategory | null;
        const bgColor = category ? CATEGORY_COLORS[category] : '#C0C8E0';
        const emoji = category ? CATEGORY_EMOJI[category] : '📍';

        // 마커 외부 div
        const markerDiv = document.createElement('div');
        markerDiv.style.cssText = `
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          font-size: 11px;
          transition: font-size 0.15s
        `;

        // 원형 배경
        const circle = document.createElement('div');
        circle.style.cssText = `
          width: 3.27em;
          width: round(3.27em, 2px);
          height: 3.27em;
          height: round(3.27em, 2px);
          border-radius: 50%;
          background: ${bgColor};
          border: 2px solid white;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        `;

        // 이모지 span → circle 안에
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'font-mona12';
        // 해상도 저하 방지를 위해 이모지 폰트 사이즈 직접 지정
        emojiSpan.textContent = emoji;
        emojiSpan.style.fontSize = '1.8182em';
        emojiSpan.style.lineHeight = '1';
        // Mona12 글리프의 오른쪽/위쪽 1픽셀 여백 보정 (1/24em, 가로는 육안 보정)
        emojiSpan.style.transform = 'translate(0.06em, -0.042em)';
        circle.appendChild(emojiSpan);

        // 장소 이름 라벨
        const label = document.createElement('div');
        label.style.cssText = `
          position: absolute;
          left: calc(100% + 0.55em);
          top: 0;
          bottom: 0;
          height: fit-content;
          margin: auto 0;
          background: white;
          border-radius: 0.36em;
          padding: 0.2em 0.55em;
          font-size: 1em;
          color: #374151;
          white-space: nowrap;
         
        `;
        label.textContent = coord.placeName;
        circle.appendChild(label);

        // 아래 꼭지
        const pin = document.createElement('div');
        pin.style.cssText = `
          position: relative;
          margin-top: -1px;
          width: 0;
          height: 0;
          border-left: 0.55em solid transparent;
          border-right: 0.55em solid transparent;
          border-top: 0.73em solid #ffffff;
          border-top: round(0.73em, 1px) solid #ffffff;
        `;

        // markerDiv에 순서대로 append
        markerDiv.appendChild(circle); // 1. 원
        markerDiv.appendChild(pin); // 2. 꼭지

        const marker = new AdvancedMarkerElement({
          map: mapInstanceRef.current!,
          position: { lat: coord.lat, lng: coord.lng },
          content: markerDiv,
          title: coord.placeName,
          gmpClickable: true,
        });

        // 마커 클릭: 모달 띄우기 위한 corePlaceId 세팅
        marker.addEventListener('gmp-click', () => {
          const canOpenModal = window.matchMedia(MD_QUERY).matches && authRef.current; // 권한 없거나, 모바일이면 모달 오픈 X
          usePlaceSelectionStore.getState().setSelectedPlace(coord.corePlaceId, canOpenModal);
        });

        markersRef.current.set(coord.corePlaceId, { marker, markerDiv });
      });

      if (coordinates.length > 1) {
        const bounds = new google.maps.LatLngBounds();
        coordinates.forEach((coord) => bounds.extend({ lat: coord.lat, lng: coord.lng }));
        mapInstanceRef.current!.fitBounds(bounds, 80);
      } else if (coordinates.length === 1) {
        mapInstanceRef.current!.setCenter({ lat: coordinates[0].lat, lng: coordinates[0].lng });
        mapInstanceRef.current!.setZoom(15);
      }
    };

    updateMarkers();
  }, [isMapReady, coordinates, router]);

  // 포커싱
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // 이전 선택 장소 해제
    if (prevSelectedRef.current) {
      const prev = markersRef.current.get(prevSelectedRef.current);
      if (prev) {
        prev.markerDiv.style.fontSize = '11px';
        prev.marker.zIndex = null;
      }
    }

    if (!selectedId) {
      prevSelectedRef.current = null;
      return;
    }
    const target = markersRef.current.get(selectedId);
    if (!target?.marker.position) return;

    map.panTo(target.marker.position);
    if ((map.getZoom() ?? 0) < 10) map.setZoom(12);
    target.markerDiv.style.fontSize = '12.1px';
    target.marker.zIndex = 1000;
    prevSelectedRef.current = selectedId;
  }, [selectedId, isMapReady]);

  // 현재 지도 화면 이탈하면 장소 선택 초기화
  useEffect(() => {
    return () => usePlaceSelectionStore.getState().clear();
  }, []);

  return (
    <div
      ref={mapRef}
      className='w-full h-full'
    />
  );
}
