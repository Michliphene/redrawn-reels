import React from 'react';
import {AbsoluteFill, Audio, Composition, Still, staticFile} from 'remotion';
import {Kola, KolaCover, T} from './Kola';
import {Guides} from './lib';
const K: React.FC<{guides?: boolean; mute?: boolean}> = ({guides, mute}) => <AbsoluteFill style={{background: '#000'}}><Kola />{mute ? null : <Audio src={staticFile('001-kola/mix.wav')} />}{guides ? <Guides /> : null}</AbsoluteFill>;
export const Root = () => <>
  <Composition id="kola" component={K} width={1080} height={1920} fps={30} durationInFrames={Math.round(T.duration * 30)} defaultProps={{}} />
  <Still id="kola-cover" component={KolaCover} width={1080} height={1920} />
</>;
