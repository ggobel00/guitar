import { chromium } from 'playwright';
import fs from 'fs';
// usage: node r.mjs jobs.json  -> jobs: [{name, tex, ts, lines, mode}]
const jobs = JSON.parse(fs.readFileSync(process.argv[2]));
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox'] });
const p = await b.newPage({ viewport:{ width:740, height:400 } });
await p.goto('http://localhost:8790/r.html');
for (const j of jobs) {
  const r = await p.evaluate(([t,ts,l,m]) => window.renderTex(t,ts,l,m), [j.tex, j.ts, j.lines, j.mode]);
  console.log(j.name, r); if (r!=='OK') continue;
  await p.waitForTimeout(300);
  const el = await p.$('#out'); await el.screenshot({ path:`/tmp/h/${j.name}.png` });
}
await b.close();
