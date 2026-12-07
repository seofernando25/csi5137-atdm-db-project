// Ordered list of scene modules.

import type { Scene } from '../engine/state';
import { s01 } from './s01-vote';
import { s02 } from './s02-no-answer-key';
import { s03 } from './s03-ask-twice';
import { s04 } from './s04-four-knobs';
import { s05 } from './s05-folding';
import { s06 } from './s06-per-row';
import { s07 } from './s07-the-fork';
import { s08 } from './s08-coddtest-results';
import { s09 } from './s09-tables-have-a-history';
import { s10 } from './s10-the-error';

export const scenes: Scene[] = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10];
