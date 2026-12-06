// client/src/components/Legend.jsx
import React from 'react';

export default function Legend() {
  return (
    <div className="legend-box">
      <div className="legend-title">[범례]</div>
      <div className="legend-row"><span className="dot" style={{ background: '#1e3a8a' }} /> 본당</div>
      <div className="legend-row"><span className="dot" style={{ background: '#dc2626' }} /> 성지</div>
      <div className="legend-row"><span className="dot" style={{ background: '#d97706' }} /> 교구청</div>
      <div className="legend-row"><span className="line" style={{ background: '#111827', height: '4px' }} /> 교구경계</div>
      <div className="legend-row"><span className="line" style={{ background: '#1d4ed8', height: '6px' }} /> <strong>대리구 구분선</strong></div>
      <div className="legend-row"><span className="line" style={{ background: '#c2410c', height: '2px' }} /> 지구경계</div>
      <div className="legend-row"><span className="line" style={{ background: '#475569', height: '1px' }} /> 본당경계</div>
      <div className="legend-row"><span className="dot" style={{ background: '#a855f7', borderRadius: '2px' }} /> 정자동주교좌 (대리구 비소속)</div>
    </div>
  );
}