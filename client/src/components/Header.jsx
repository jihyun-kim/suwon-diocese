// client/src/components/Header.jsx
import React from 'react';

export default function Header({ count, placeType, onReset }) {
  const label = placeType === 'parish' ? `본당 ${count}곳` : `장소 ${count}곳`;
  return (
    <header className="top-header">
      <div className="header-left">
        <div className="cross-badge">✝</div>
        <div>
          <h1>천주교 수원교구 대리구·지구 관할도</h1>
          <span className="subtitle">React + MongoDB · {label} 표시</span>
        </div>
      </div>
      <button className="btn-reset" onClick={onReset}>전체 보기</button>
    </header>
  );
}