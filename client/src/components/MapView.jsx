// client/src/components/MapView.jsx
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// 레이어 쌓는 순서 (아래 → 위): 지구 → 본당 경계 → 별도 영역(주교좌) → 교구/대리구 경계선 → 마커(600)
const PANES = { district: 410, parishArea: 420, separate: 430, boundary: 440 };

const STYLE = {
  diocese: { color: '#111827', weight: 5, opacity: 0.9 },
  splitCasing: { color: '#ffffff', weight: 12, opacity: 0.9 }, // 굵은 선이 어떤 배경에서도 보이도록 흰 테두리
  split: { color: '#1d4ed8', weight: 7, opacity: 1 },
  separate: { color: '#7e22ce', weight: 2, fillColor: '#a855f7', fillOpacity: 0.35 },
  parishArea: { color: '#475569', weight: 1, opacity: 0.75, fillColor: '#ffffff', fillOpacity: 0 },
  parishAreaHover: { color: '#0f172a', weight: 3, opacity: 1, fillOpacity: 0.15 }
};

export default function MapView({ boundaries, districts, parishAreas, places, layers, mapFocus, activePlaceId }) {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const boundaryRef = useRef(L.layerGroup());
  const districtRef = useRef(L.layerGroup());
  const parishAreaRef = useRef(L.layerGroup());
  const placeRef = useRef(L.layerGroup());
  const markersRef = useRef({});
  const [zoom, setZoom] = useState(10);

  useEffect(() => {
    const map = L.map(mapElRef.current).setView([37.285, 127.22], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    Object.entries(PANES).forEach(([name, z]) => {
      map.createPane(name).style.zIndex = String(z);
    });

    boundaryRef.current.addTo(map);
    districtRef.current.addTo(map);
    parishAreaRef.current.addTo(map);
    placeRef.current.addTo(map);

    map.on('zoomend', () => setZoom(map.getZoom()));
    mapRef.current = map;
    return () => map.remove();
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const toggle = (on, ref) => (on ? map.addLayer(ref.current) : map.removeLayer(ref.current));
    toggle(layers.boundary, boundaryRef);
    toggle(layers.district, districtRef);
    toggle(layers.parishArea, parishAreaRef);
    toggle(layers.places, placeRef);
  }, [layers]);

  // 교구 외곽선 / 별도 영역(정자동주교좌) / 대리구 구분선 (서버 /api/boundaries)
  useEffect(() => {
    const group = boundaryRef.current;
    group.clearLayers();

    boundaries
      .filter((b) => b.kind === 'separate')
      .forEach((b) => {
        L.polygon(b.coords, { ...STYLE.separate, pane: 'separate' })
          .bindTooltip(b.name, { sticky: true })
          .addTo(group);
      });

    boundaries
      .filter((b) => b.kind === 'diocese')
      .forEach((b) => {
        L.polygon(b.coords, { ...STYLE.diocese, pane: 'boundary', fill: false, interactive: false }).addTo(group);
      });

    boundaries
      .filter((b) => b.kind === 'split')
      .forEach((b) => {
        L.polyline(b.coords, { ...STYLE.splitCasing, pane: 'boundary', interactive: false }).addTo(group);
        L.polyline(b.coords, { ...STYLE.split, pane: 'boundary' })
          .bindTooltip(b.name, { sticky: true })
          .addTo(group);
      });
  }, [boundaries]);

  // 지구 영역
  useEffect(() => {
    const group = districtRef.current;
    group.clearLayers();
    districts.forEach((d) => {
      if (!Array.isArray(d.coords) || d.coords.length === 0) return;
      const poly = L.polygon(d.coords, {
        pane: 'district',
        color: '#c2410c',
        weight: 2,
        fillColor: d.color || '#2563eb',
        fillOpacity: 0.14
      }).addTo(group);
      poly.bindPopup(`<strong>${d.name}</strong> (제${d.vicariate}대리구)`);
    });
  }, [districts]);

  // 본당 관할구역 경계 (서버 /api/places/areas, 사이트의 range 데이터). 222개라 canvas 로 그린다
  useEffect(() => {
    const group = parishAreaRef.current;
    group.clearLayers();
    const renderer = L.canvas({ pane: 'parishArea' });

    parishAreas.forEach((a) => {
      if (!Array.isArray(a.area) || a.area.length < 3) return;
      const label = a.separate
        ? `${a.name} (대리구 비소속)`
        : `${a.name} · 제${a.vicariate}대리구 ${a.districtName}`;
      const poly = L.polygon(a.area, { ...STYLE.parishArea, pane: 'parishArea', renderer })
        .bindTooltip(label, { sticky: true })
        .addTo(group);
      poly.on('mouseover', () => poly.setStyle(STYLE.parishAreaHover));
      poly.on('mouseout', () => poly.setStyle(STYLE.parishArea));
    });
  }, [parishAreas]);

  useEffect(() => {
    const group = placeRef.current;
    group.clearLayers();
    markersRef.current = {};

    const size = zoom >= 13 ? 22 : zoom >= 11 ? 16 : 12;
    const fontSize = zoom >= 13 ? 11 : 9;

    places.forEach((p) => {
      const bg = p.type === 'curia' ? '#d97706' : p.type === 'shrine' ? '#dc2626' : p.separate ? '#7e22ce' : '#1e3a8a';
      const symbol = p.type === 'curia' ? '★' : p.type === 'shrine' ? '✚' : '✝';
      const icon = L.divIcon({
        className: '',
        html: `<div class="pin-marker" style="width:${size}px;height:${size}px;background:${bg};font-size:${fontSize}px;">${symbol}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
      });

      const belong = p.separate ? '대리구 비소속 (주교좌)' : `제${p.vicariate}대리구 · ${p.districtName}`;
      const marker = L.marker([p.lat, p.lng], { icon }).addTo(group);
      marker.bindPopup(`
        <div style="min-width:200px;line-height:1.5;">
          <span style="font-size:11px;font-weight:700;color:${p.separate ? '#7e22ce' : '#1d4ed8'};">${belong}</span><br/>
          <strong style="font-size:14px;">${p.name}</strong><br/>
          <p style="font-size:12px;color:#475569;margin:4px 0;">${p.desc || ''}</p>
          <div style="font-size:11px;color:#64748b;">📍 ${p.address || ''}</div>
        </div>
      `);
      markersRef.current[p.id] = marker;
    });
  }, [places, zoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapFocus?.center) return;
    map.setView(mapFocus.center, mapFocus.zoom || 11);
    if (activePlaceId && markersRef.current[activePlaceId]) {
      markersRef.current[activePlaceId].openPopup();
    }
  }, [mapFocus, activePlaceId]);

  return <div ref={mapElRef} className="map-canvas" />;
}
