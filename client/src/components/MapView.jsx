// client/src/components/MapView.jsx
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const DIOCESE_OUTER = [
  [37.458, 126.895], [37.475, 127.095], [37.575, 127.145], [37.625, 127.335],
  [37.635, 127.785], [37.415, 127.765], [37.165, 127.765], [37.115, 127.555],
  [37.115, 127.440], [36.915, 127.420], [36.915, 127.145], [36.920, 126.810],
  [37.060, 126.730], [37.275, 126.680], [37.425, 126.710], [37.458, 126.895]
];

const VICARIATE_SPLIT = [
  [37.475, 127.095], [37.405, 127.055], [37.355, 127.038],
  [37.295, 127.085], [37.205, 127.085], [37.115, 127.150], [36.915, 127.145]
];

export default function MapView({ districts, places, layers, mapFocus, activePlaceId }) {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const boundaryRef = useRef(L.layerGroup());
  const districtRef = useRef(L.layerGroup());
  const placeRef = useRef(L.layerGroup());
  const markersRef = useRef({});
  const [zoom, setZoom] = useState(10);

  useEffect(() => {
    const map = L.map(mapElRef.current).setView([37.285, 127.22], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    boundaryRef.current.addTo(map);
    districtRef.current.addTo(map);
    placeRef.current.addTo(map);

    L.polyline(DIOCESE_OUTER, { color: '#111827', weight: 5, opacity: 0.85 }).addTo(boundaryRef.current);
    L.polyline(VICARIATE_SPLIT, { color: '#1d4ed8', weight: 4.5, opacity: 0.9 })
      .bindTooltip('제1대리구 / 제2대리구 경계선', { sticky: true })
      .addTo(boundaryRef.current);

    map.on('zoomend', () => setZoom(map.getZoom()));
    mapRef.current = map;
    return () => map.remove();
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    layers.boundary ? map.addLayer(boundaryRef.current) : map.removeLayer(boundaryRef.current);
    layers.district ? map.addLayer(districtRef.current) : map.removeLayer(districtRef.current);
    layers.places ? map.addLayer(placeRef.current) : map.removeLayer(placeRef.current);
  }, [layers]);

  useEffect(() => {
    const group = districtRef.current;
    group.clearLayers();
    districts.forEach((d) => {
      if (!Array.isArray(d.coords)) return;
      const poly = L.polygon(d.coords, {
        color: '#c2410c',
        weight: 2,
        fillColor: d.color || '#2563eb',
        fillOpacity: 0.14
      }).addTo(group);
      poly.bindPopup(`<strong>${d.name}</strong> (제${d.vicariate}대리구)`);
    });
  }, [districts]);

  useEffect(() => {
    const group = placeRef.current;
    group.clearLayers();
    markersRef.current = {};

    const size = zoom >= 13 ? 22 : zoom >= 11 ? 16 : 12;
    const fontSize = zoom >= 13 ? 11 : 9;

    places.forEach((p) => {
      const bg = p.type === 'curia' ? '#d97706' : p.type === 'shrine' ? '#dc2626' : '#1e3a8a';
      const symbol = p.type === 'curia' ? '★' : p.type === 'shrine' ? '✚' : '✝';
      const icon = L.divIcon({
        className: '',
        html: `<div class="pin-marker" style="width:${size}px;height:${size}px;background:${bg};font-size:${fontSize}px;">${symbol}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
      });

      const marker = L.marker([p.lat, p.lng], { icon }).addTo(group);
      marker.bindPopup(`
        <div style="min-width:200px;line-height:1.5;">
          <span style="font-size:11px;font-weight:700;color:#1d4ed8;">제${p.vicariate}대리구 · ${p.districtName}</span><br/>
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