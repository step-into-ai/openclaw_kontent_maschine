import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const CtaOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({fps, frame, config: {damping: 18, stiffness: 160}, durationInFrames: 28});
  const y = interpolate(p, [0, 1], [40, 0]);
  const op = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <div style={{width: 950, minHeight: 1280, borderRadius: 38, border: '2px solid rgba(79,141,255,0.55)', background: 'linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.03))', boxShadow: '0 0 90px rgba(79,141,255,0.2), 0 20px 50px rgba(0,0,0,0.45)', padding: '70px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', opacity: op}}>
      <div style={{color: '#f3f7ff', fontSize: 64, fontWeight: 800, marginBottom: 26}}>Wenn du kein Update mehr verpassen willst</div>
      <div style={{transform: `translateY(${y}px)`}}>
        <button style={{border: 'none', borderRadius: 999, background: 'linear-gradient(90deg,#4f8dff,#7a63ff)', color: 'white', fontWeight: 800, fontSize: 40, padding: '24px 56px', boxShadow: '0 10px 30px rgba(79,141,255,0.4)'}}>Abonnieren klicken</button>
      </div>
    </div>
  );
};
