import React from 'react';
import {Audio, Composition, Still, staticFile, AbsoluteFill} from 'remotion';
import {FPS, W, H, Guides} from './lib';
import {Redrawn, RedrawnCover, T as TR} from './Redrawn';
import {Ungraded, UngradedCover, T as TU} from './Ungraded';
import {Sillage, SillageCover, T as TS} from './Sillage';
const wrap = (C: React.FC, id: string): React.FC<{guides?: boolean; mute?: boolean}> => ({guides, mute}) => <AbsoluteFill style={{background: '#000'}}><C />{mute ? null : <Audio src={staticFile(id + '/mix.wav')} />}{guides ? <Guides /> : null}</AbsoluteFill>;
const R = wrap(Redrawn, 'redrawn'), U = wrap(Ungraded, 'ungraded'), S = wrap(Sillage, 'sillage');
const f = (T: {duration: number}) => Math.ceil(T.duration * FPS);
export const Root = () => <>
  <Composition id="redrawn" component={R} width={W} height={H} fps={FPS} durationInFrames={f(TR)} defaultProps={{}} />
  <Composition id="ungraded" component={U} width={W} height={H} fps={FPS} durationInFrames={f(TU)} defaultProps={{}} />
  <Composition id="sillage" component={S} width={W} height={H} fps={FPS} durationInFrames={f(TS)} defaultProps={{}} />
  <Still id="redrawn-cover" component={RedrawnCover} width={W} height={H} />
  <Still id="ungraded-cover" component={UngradedCover} width={W} height={H} />
  <Still id="sillage-cover" component={SillageCover} width={W} height={H} />
</>;
