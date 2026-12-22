import React from "react";

export const BloodDropsSample: React.FC<{ x?: number; y?: number; scale?: number; opacity?: number }> = ({
  x = 0,
  y = 0,
  scale = 1,
  opacity = 1,
}) => (
  <svg viewBox="0 0 1280 720" width="100%" height="100%" opacity={opacity}>
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs><linearGradient id="bd_bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#172540"></stop><stop offset="62%" stopColor="#9abbd9"></stop><stop offset="100%" stopColor="#eef6fc"></stop></linearGradient></defs><rect width="1280" height="720" fill="url(#bd_bg)"></rect><path d="M0,468 Q320,432 640,456 T1280,450 L1280,555 L0,555 Z" fill="#f6fbff"></path><rect x="0" y="542" width="1280" height="178" fill="#05060b"></rect><line x1="0" y1="544" x2="1280" y2="544" stroke="#36496b" strokeWidth="2"></line><g><ellipse cx="470" cy="492" rx="45.239999999999995" ry="18.792" fill="#ff2a4b" opacity="0.28"></ellipse><ellipse cx="470" cy="492" rx="31.199999999999996" ry="12.96" fill="#c90e2b"></ellipse><ellipse cx="466" cy="490" rx="13.727999999999998" ry="5.184000000000001" fill="#ff7389" opacity="0.65"></ellipse></g><g><ellipse cx="640" cy="492" rx="50.68095238095234" ry="21.14238095238094" fill="#ff2a4b" opacity="0.28"></ellipse><ellipse cx="640" cy="492" rx="34.95238095238093" ry="14.580952380952372" fill="#c90e2b"></ellipse><ellipse cx="636" cy="490" rx="15.379047619047608" ry="5.832380952380949" fill="#ff7389" opacity="0.65"></ellipse></g>
    </g>
  </svg>
);
