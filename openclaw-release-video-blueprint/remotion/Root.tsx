import React from 'react';
import {Composition} from 'remotion';
import {ReleaseVideo} from './Video';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ReleaseVideo"
      component={ReleaseVideo}
      fps={30}
      width={1080}
      height={1920}
      durationInFrames={900}
      defaultProps={{
        srtPlan: [],
        bullets: {changes: ['A', 'B', 'C'], fixes: ['X', 'Y']},
        version: '0.0.0',
        audioSrc: '',
      }}
    />
  );
};
