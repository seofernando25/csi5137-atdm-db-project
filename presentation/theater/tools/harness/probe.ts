// Ad-hoc DOM probe: bun tools/harness/probe.ts '<js expression>' [seekSeconds]
import { ensureServer, openView, waitReady } from './lib';
const stop = await ensureServer();
const view = await openView(1920, 1080);
try {
  await waitReady(view);
  if (process.argv[3]) await view.evaluate(`window.__theater.seek(${process.argv[3]})`);
  console.log(JSON.stringify(await view.evaluate(process.argv[2]!)));
  if (process.argv[4]) await Bun.write(process.argv[4], await view.screenshot({ encoding: 'blob' }));
} finally {
  view.close();
  stop();
}
