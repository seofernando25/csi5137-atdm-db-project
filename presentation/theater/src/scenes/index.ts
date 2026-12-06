// Ordered list of scene modules. M0: only the throwaway demo scene.

import type { Scene } from '../engine/state';
import { demoScene } from './demo';
import { s01 } from './s01-vote';

export const scenes: Scene[] = [s01, demoScene];
