// Ordered list of scene modules. M0: only the throwaway demo scene.

import type { Scene } from '../engine/state';
import { demoScene } from './demo';
import { s01 } from './s01-vote';
import { s02 } from './s02-no-answer-key';
import { s03 } from './s03-ask-twice';

export const scenes: Scene[] = [s01, s02, s03, demoScene];
