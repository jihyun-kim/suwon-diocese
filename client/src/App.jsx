import React, { useEffect, useState, useCallback } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView';
import Legend from './components/Legend';
import './styles/main.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const INITIAL_VIEW = { center: [37.285, 127.22], zoom: 10 };

export default function App() {
  const [boundaries, setBoundaries] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [parishAreas, setParishAreas] = useState([]);
  const [places, setPlaces] = useState([]);
  const [vicariate, setVicariate] = useState(0);
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [placeType, setPlaceType] = useState('parish'); // 기본값: 222개 본당 중심 조회
  const [searchQuery, setSearchQuery] = useState('');
  // district: 지구 경계선 (지구 경계 버튼으로 켜고 끈다, 처음에는 꺼짐)
  const [layers, setLayers] = useState({ boundary: true, district: false, parishArea: true, places: true });
  const [mapFocus, setMapFocus] = useState(INITIAL_VIEW);
  const [activePlaceId, setActivePlaceId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/districts`)
      .then((r) => r.json())
      .then((d) => setDistricts(d.districts || []))
      .catch((err) => console.error(err));
    fetch(`${API_BASE}/api/boundaries`)
      .then((r) => r.json())
      .then((d) => setBoundaries(d.boundaries || []))
      .catch((err) => console.error(err));
    fetch(`${API_BASE}/api/places/areas`)
      .then((r) => r.json())
      .then((d) => setParishAreas(d.areas || []))
      .catch((err) => console.error(err));
  }, []);

  const loadPlaces = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (vicariate !== 0) params.set('vicariate', String(vicariate));
      if (selectedDistrict !== 'ALL') params.set('district', selectedDistrict);
      if (placeType !== 'ALL') params.set('type', placeType);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());

      const res = await fetch(`${API_BASE}/api/places?${params.toString()}`);
      const data = await res.json();
      setPlaces(data.places || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [vicariate, selectedDistrict, placeType, searchQuery]);

  useEffect(() => {
    loadPlaces();
  }, [loadPlaces]);

  // 지구 선택: 해당 지구 경계를 강조하고 지구 전체가 보이게 이동. 'ALL' 이면 선택 해제
  const handleSelectDistrict = (d) => {
    if (!d) {
      setSelectedDistrict('ALL');
      return;
    }
    setSelectedDistrict(d.name);
    setMapFocus({ center: d.center, zoom: 12, districtCode: d.code, ts: Date.now() });
  };

  const handleSelectPlace = (p) => {
    setActivePlaceId(p.id);
    setMapFocus({ center: [p.lat, p.lng], zoom: 15, placeCode: p.code, ts: Date.now() });
  };

  const handleReset = () => {
    setVicariate(0);
    setSelectedDistrict('ALL');
    setPlaceType('parish');
    setSearchQuery('');
    setActivePlaceId(null);
    setMapFocus({ ...INITIAL_VIEW, ts: Date.now() });
  };

  return (
    <div className="app-shell">
      <Header count={places.length} placeType={placeType} onReset={handleReset} />
      <div className="main-container">
        <Sidebar
          districts={districts}
          places={places}
          loading={loading}
          vicariate={vicariate}
          onChangeVicariate={(v) => {
            setVicariate(v);
            setSelectedDistrict('ALL');
          }}
          selectedDistrict={selectedDistrict}
          onChangeDistrict={(name) => handleSelectDistrict(districts.find((d) => d.name === name))}
          placeType={placeType}
          onChangePlaceType={setPlaceType}
          searchQuery={searchQuery}
          onChangeSearchQuery={setSearchQuery}
          layers={layers}
          onToggleLayer={(k) => setLayers((prev) => ({ ...prev, [k]: !prev[k] }))}
          onSelectDistrict={handleSelectDistrict}
          onSelectPlace={handleSelectPlace}
        />
        <MapView
          boundaries={boundaries}
          districts={districts}
          parishAreas={parishAreas}
          places={places}
          layers={layers}
          selectedDistrict={selectedDistrict}
          mapFocus={mapFocus}
          activePlaceId={activePlaceId}
        />
        <button
          className={`district-toggle ${layers.district ? 'active' : ''}`}
          onClick={() => setLayers((prev) => ({ ...prev, district: !prev.district }))}
          title="지구 경계선과 지구 이름을 지도에 표시합니다"
        >
          {layers.district ? '지구 경계 숨기기' : '지구 경계 보기'}
        </button>
        <Legend />
      </div>
    </div>
  );
}