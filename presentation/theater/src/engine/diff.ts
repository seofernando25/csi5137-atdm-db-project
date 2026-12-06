// diff(a, b) classifies every id: persist / born / dies / becomes.
// An undeclared birth or death is a build error, not a runtime pop.

import type { Node, StageState } from './state';

export interface Persist {
  id: string;
  from: Node;
  to: Node;
}
export interface Born {
  id: string;
  node: Node;
}
export interface Dies {
  id: string;
  node: Node;
}
export interface Becomes {
  from: string;
  to: string;
}

export interface Diff {
  persist: Persist[];
  born: Born[];
  dies: Dies[];
  becomes: Becomes[];
}

export function diff(a: StageState, b: StageState): Diff {
  const persist: Persist[] = [];
  const born: Born[] = [];
  const dies: Dies[] = [];
  const becomes: Becomes[] = [];
  const ids = new Set([...Object.keys(a.nodes), ...Object.keys(b.nodes)]);

  for (const id of ids) {
    const an = a.nodes[id];
    const bn = b.nodes[id];
    if (an && bn) {
      if (an.kind !== bn.kind) {
        throw new Error(`state spine: id "${id}" changed kind ${an.kind} -> ${bn.kind}`);
      }
      persist.push({ id, from: an, to: bn });
    } else if (bn) {
      if (!bn.born) throw new Error(`state spine: undeclared birth of "${id}"`);
      born.push({ id, node: bn });
    } else if (an) {
      if (!an.dies) throw new Error(`state spine: undeclared death of "${id}"`);
      dies.push({ id, node: an });
    }
  }

  const bornById = new Map(born.map((b) => [b.id, b]));
  for (const d of dies) {
    const becomesTo = d.node.dies?.becomes;
    if (!becomesTo) continue;
    const b = bornById.get(becomesTo);
    if (!b) {
      throw new Error(`state spine: "${d.id}" becomes "${becomesTo}" but it is never born`);
    }
    if (b.node.born?.becomesFrom !== d.id) {
      throw new Error(
        `state spine: "${d.id}" becomes "${becomesTo}" but its birth does not name it`,
      );
    }
    becomes.push({ from: d.id, to: becomesTo });
  }
  for (const b of born) {
    const from = b.node.born?.becomesFrom;
    if (!from) continue;
    if (!dies.some((d) => d.id === from && d.node.dies?.becomes === b.id)) {
      throw new Error(`state spine: "${b.id}" becomesFrom "${from}" without a matching death`);
    }
  }

  return { persist, born, dies, becomes };
}
