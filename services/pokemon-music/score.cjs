/* Makes the story's music from score.js: node services/pokemon-music/score.cjs [home battle ...]
   Needs Playwright (with Chromium) and ffmpeg. */
const { execFileSync, execSync, spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const EDGE = .15, ONLY = process.env.ONLY?.split(',').map(Number), OUT = process.env.OUT || path.join(__dirname, '../../posts/pokemon-sorter/music');
(async () => {
  const browser = await chromium.launch(), first = await browser.newPage();
  await first.setContent('<p>'); await first.addScriptTag({ path: path.join(__dirname, 'score.js') });
  const all = await first.evaluate(() => Object.entries(PokemonScore.PIECES).map(([k, p]) => [k, p.loud])), want = process.argv.slice(2);
  const make = async ([name, loud]) => {
    const page = await browser.newPage(); page.on('pageerror', e => console.log(name, e.message));
    await page.setContent('<p>'); await page.addScriptTag({ path: path.join(__dirname, 'score.js') });
    const text = await page.evaluate(async ([name, edge, only]) => {
      const loop = await PokemonScore.render(name, only), L = loop.getChannelData(0), R = loop.getChannelData(1), extra = Math.round(edge * 44100), n = loop.length, out = new Float32Array((n + extra * 2) * 2);
      for (let i = 0; i < n + extra * 2; i++) { const j = (i - extra + n) % n; out[i * 2] = L[j]; out[i * 2 + 1] = R[j]; }
      const bytes = new Uint8Array(out.buffer); let text = ''; for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(text);
    }, [name, EDGE, ONLY]);
    await page.close();
    const raw = path.join(os.tmpdir(), `score-${name}.f32`), input = ['-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', raw]; fs.writeFileSync(raw, Buffer.from(text, 'base64'));
    // As loud as the piece asks for, measured the way ears hear it, and never past the top.
    const said = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...input, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString(), now = +said.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold[\s\S]*?$/m)?.[1] || +[...said.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)[1], range = [...said.matchAll(/LRA:\s+(-?[\d.]+) LU/g)].at(-1)[1];
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...input, '-af', `volume=${(ONLY ? +process.env.GAIN : loud - now).toFixed(2)}dB,alimiter=limit=.89:level=false`, '-c:a', 'libmp3lame', '-b:a', '112k', path.join(OUT, `story-${name}.mp3`)]);
    console.log(name, 'was', now, 'LUFS, range', range);
  };
  const list = all.filter(([k]) => !want.length || want.includes(k)); for (let i = 0; i < list.length; i += 4) await Promise.all(list.slice(i, i + 4).map(make));
  await browser.close();
})();
