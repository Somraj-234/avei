import React from 'react';
import { Composition } from 'remotion';
import { Teaser } from './Film';
export const Root: React.FC = () => <Composition id="Film" component={Teaser} durationInFrames={450} fps={30} width={1920} height={1080} />;
