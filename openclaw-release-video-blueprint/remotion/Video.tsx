import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  spring,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from 'remotion';
import {HookIntro} from './components/HookIntro';
import {CtaOutro} from './components/CtaOutro';

type Segment = {tag: string; start: number; end: number};
type Bullets = {changes: string[]; fixes: string[]};

const ACCENT = '#4f8dff';
const FG = '#f3f7ff';
const MUTED = '#afbdd3';

export const ReleaseVideo: React.FC<{
  srtPlan: Segment[];
  bullets: Bullets;
  version: string;
  audioSrc: string;
  logoSrc?: string;
  dateText?: string;
}> = ({srtPlan, bullets, version, audioSrc, logoSrc, dateText}) => {
  const {fps} = useVideoConfig();
  const byTag = Object.fromEntries(srtPlan.map((s) => [s.tag, s]));

  const intro = byTag.INTRO;
  const ch1 = byTag.CH1;
  const ch2 = byTag.CH2;
  const ch3 = byTag.CH3;
  const fxTitle = byTag.FX_TITLE;
  const fx1 = byTag.FX1;
  const fx2 = byTag.FX2;
  const cta = byTag.CTA;

  return (
    <AbsoluteFill
      style={{
        fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif',
        background: 'linear-gradient(165deg, #0c1119 0%, #131a2d 50%, #0f1320 100%)',
      }}
    >
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 70% 52% at 50% 35%, rgba(79,141,255,0.16) 0%, rgba(79,141,255,0.00) 100%)',
        }}
      />

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}

      {intro ? (
        <Sequence from={secToFrame(intro.start, fps)} durationInFrames={Math.max(1, secToFrame(intro.end - intro.start, fps))}>
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
            <HookIntro version={version} logoSrc={logoSrc} dateText={dateText} />
          </AbsoluteFill>
        </Sequence>
      ) : null}

      {ch1 && fxTitle ? (
        <Sequence from={secToFrame(ch1.start, fps)} durationInFrames={Math.max(1, secToFrame(fxTitle.start - ch1.start, fps))}>
          <SlideProgressive
            title="Changes"
            version={version}
            bullets={bullets.changes}
            thresholds={[
              0,
              Math.max(0, secToFrame(ch2 ? ch2.start - ch1.start : 0, fps)),
              Math.max(0, secToFrame(ch3 ? ch3.start - ch1.start : 0, fps)),
            ]}
          />
        </Sequence>
      ) : null}

      {fxTitle && cta ? (
        <Sequence from={secToFrame(fxTitle.start, fps)} durationInFrames={Math.max(1, secToFrame(cta.start - fxTitle.start, fps))}>
          <SlideProgressive
            title="Fixes"
            version={version}
            bullets={bullets.fixes}
            thresholds={[
              Math.max(0, secToFrame(fx1 ? fx1.start - fxTitle.start : 0, fps)),
              Math.max(0, secToFrame(fx2 ? fx2.start - fxTitle.start : 0, fps)),
            ]}
          />
        </Sequence>
      ) : null}

      {cta ? (
        <Sequence from={secToFrame(cta.start, fps)} durationInFrames={Math.max(1, secToFrame(cta.end - cta.start, fps))}>
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
            <CtaOutro />
          </AbsoluteFill>
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

const SlideProgressive: React.FC<{
  title: string;
  version: string;
  bullets: string[];
  thresholds: number[];
}> = ({title, version, bullets, thresholds}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cardIn = spring({fps, frame, config: {damping: 24, stiffness: 120}, durationInFrames: 24});
  const cardScale = interpolate(cardIn, [0, 1], [0.92, 1]);
  const cardOpacity = interpolate(frame, [0, 7], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div
        style={{
          width: 950,
          minHeight: 1280,
          borderRadius: 36,
          border: '2px solid rgba(79,141,255,0.55)',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.03))',
          boxShadow: '0 0 90px rgba(79,141,255,0.18), 0 20px 50px rgba(0,0,0,0.45)',
          padding: '64px 70px',
          transform: `scale(${cardScale})`,
          opacity: cardOpacity,
        }}
      >
        <div style={{color: FG, fontSize: 72, fontWeight: 800, letterSpacing: -1}}>OpenCLAW</div>
        <div style={{color: FG, fontSize: 44, marginTop: 10, fontWeight: 600}}>Version {version}</div>
        <div
          style={{
            color: MUTED,
            fontSize: 42,
            marginTop: 28,
            paddingBottom: 22,
            borderBottom: '1px solid rgba(79,141,255,0.3)',
            fontWeight: 700,
          }}
        >
          {title}
        </div>

        <div style={{marginTop: 46}}>
          {bullets.map((t, i) => {
            const startAt = thresholds[i] ?? 0;
            const visible = frame >= startAt;
            return <Bullet key={`${i}-${t}`} text={t} revealFrom={startAt} hidden={!visible} />;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Bullet: React.FC<{text: string; revealFrom: number; hidden: boolean}> = ({text, revealFrom, hidden}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = Math.max(0, frame - revealFrom);
  const p = spring({fps, frame: local, config: {damping: 26, stiffness: 170}, durationInFrames: 24});
  const x = interpolate(p, [0, 1], [-90, 0]);
  const op = hidden ? 0 : interpolate(p, [0, 0.2, 1], [0, 0.8, 1]);

  return (
    <div style={{display: 'flex', alignItems: 'flex-start', transform: `translateX(${x}px)`, opacity: op, marginBottom: 28}}>
      <span style={{color: ACCENT, fontSize: 48, marginRight: 14, lineHeight: '1.3'}}>•</span>
      <span style={{color: FG, fontSize: 39, lineHeight: 1.42, fontWeight: 500}}>{text}</span>
    </div>
  );
};

function secToFrame(sec: number, fps: number) {
  return Math.max(0, Math.round(sec * fps));
}
