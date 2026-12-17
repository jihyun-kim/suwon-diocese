// client/src/components/Sidebar.jsx
import React from 'react';

export default function Sidebar({
  districts,
  places,
  loading,
  vicariate,
  onChangeVicariate,
  selectedDistrict,
  onChangeDistrict,
  placeType,
  onChangePlaceType,
  searchQuery,
  onChangeSearchQuery,
  layers,
  onToggleLayer,
  onSelectDistrict,
  onSelectPlace
}) {
  const visibleDistricts = districts.filter((d) => vicariate === 0 || d.vicariate === vicariate);

  return (
    <aside className="sidebar">
      <div className="filter-panel">
        <input
          type="text"
          className="search-input"
          placeholder="본당명, 지구명, 주소 검색..."
          value={searchQuery}
          onChange={(e) => onChangeSearchQuery(e.target.value)}
        />
        <div className="tab-row">
          {[
            { id: 0, label: '전체' },
            { id: 1, label: '제1대리구(서)' },
            { id: 2, label: '제2대리구(동)' }
          ].map((t) => (
            <button
              key={t.id}
              className={`tab-btn ${vicariate === t.id ? 'active' : ''}`}
              onClick={() => onChangeVicariate(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="select-row">
          <select
            className="district-select"
            value={selectedDistrict}
            onChange={(e) => onChangeDistrict(e.target.value)}
          >
            <option value="ALL">전체 지구 ({visibleDistricts.length}개)</option>
            {visibleDistricts.map((d) => (
              <option key={d.code} value={d.name}>
                {d.name} (제{d.vicariate}대리구)
              </option>
            ))}
          </select>
          <select
            className="type-select"
            value={placeType}
            onChange={(e) => onChangePlaceType(e.target.value)}
          >
            <option value="parish">본당 (222)</option>
            <option value="ALL">전체 유형</option>
            <option value="shrine">성지</option>
            <option value="curia">교구청</option>
          </select>
        </div>
      </div>

      <div className="layer-bar">
        <label><input type="checkbox" checked={layers.boundary} onChange={() => onToggleLayer('boundary')} /> 경계선</label>
        <label><input type="checkbox" checked={layers.district} onChange={() => onToggleLayer('district')} /> 지구경계</label>
        <label><input type="checkbox" checked={layers.parishArea} onChange={() => onToggleLayer('parishArea')} /> 본당경계</label>
        <label><input type="checkbox" checked={layers.places} onChange={() => onToggleLayer('places')} /> 본당마커</label>
      </div>

      <div className="list-scroll">
        {loading ? (
          <div className="status-msg">불러오는 중...</div>
        ) : (
          <>
            <div className="list-heading">관할 지구 ({visibleDistricts.length})</div>
            {visibleDistricts.map((d) => (
              <div
                key={d.code}
                className={`district-item ${selectedDistrict === d.name ? 'active' : ''}`}
                onClick={() => onSelectDistrict(selectedDistrict === d.name ? null : d)}
              >
                <span className="district-name">
                  <span className="district-swatch" style={{ background: d.color }} />
                  {d.name}
                </span>
                <span className={`vic-pill v${d.vicariate}`}>제{d.vicariate}대리구</span>
              </div>
            ))}

            <div className="list-heading">목록 ({places.length}곳)</div>
            {places.map((p) => (
              <div key={p.id} className="place-row" onClick={() => onSelectPlace(p)}>
                <span className={`type-badge ${p.type}`}>
                  {p.type === 'shrine' ? '성지' : p.type === 'curia' ? '교구청' : '본당'}
                </span>
                <div>
                  <div className="place-name">{p.name}</div>
                  <div className="place-sub">제{p.vicariate}대리구 · {p.districtName}</div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </aside>
  );
}