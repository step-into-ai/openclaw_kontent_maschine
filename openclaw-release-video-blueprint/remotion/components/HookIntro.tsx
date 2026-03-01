import React from 'react';
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig, staticFile } from 'remotion';

export const HookIntro: React.FC<{version: string; logoSrc?: string; dateText?: string}> = ({version, logoSrc, dateText}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({fps, frame, config: {damping: 22, stiffness: 120}, durationInFrames: 30});
  const op = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  const now = dateText || new Date().toLocaleDateString('de-DE');

  return (
    <div style={{display:'flex', flexDirection:'column', alignItems:'center'}}>
      <div style={{color:'#c3d2ea', fontSize:30, fontWeight:700, marginBottom:22, letterSpacing:0.3}}>Stand {now}</div>
      <div style={{width: 950, minHeight: 1280, borderRadius: 38, border: '2px solid rgba(79,141,255,0.55)', background: 'linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))', boxShadow: '0 0 90px rgba(79,141,255,0.2), 0 20px 50px rgba(0,0,0,0.45)', padding: '70px', transform: `scale(${interpolate(p,[0,1],[0.9,1])})`, opacity: op}}>
      {logoSrc ? <Img src={staticFile(logoSrc)} style={{width: 220, height: 220, objectFit: 'contain', marginBottom: 30}} /> : null}
      <div style={{color: '#f3f7ff', fontSize: 84, fontWeight: 800, letterSpacing: -1}}>UPDATE</div>
      <div style={{color: '#f3f7ff', fontSize: 56, marginTop: 18, fontWeight: 700}}>OpenCLAW {version}</div>
      <div style={{color: '#afbdd3', fontSize: 34, marginTop: 30}}>Folgende Änderungen sind mit inbegriffen.</div>
      </div>
    </div>
  );
};
