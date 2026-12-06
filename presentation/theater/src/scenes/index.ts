// Ordered list of scene modules. M0: only the throwaway demo scene.

import type { Scene } from '../engine/state';
import { demoScene } from './demo';

export const scenes: Scene[] = [demoScene];
