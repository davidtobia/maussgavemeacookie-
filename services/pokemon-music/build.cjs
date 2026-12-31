/* Makes the game's music files from synth.js: node services/pokemon-music/build.cjs [theme rap ...]
   Needs Playwright (with Chromium) and ffmpeg. */
const { execFileSync, execSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const EDGE = .15, OUT = path.join(__dirname, '../../posts/pokemon-sorter/music');
(async () => {
  const browser = await chromium.launch();
  const make = async style => {
    const page = await browser.newPage();
    await page.setContent('<p>');
    await page.addScriptTag({ path: path.join(__dirname, 'synth.js') });
    const sound = Buffer.from(await page.evaluate(async ([style, edge]) => {
      const loop = (await PokemonSynth.render(style)).getChannelData(0), extra = Math.round(edge * 44100), n = loop.length;
      const out = new Float32Array(n + extra * 2);
      for (let i = 0; i < out.length; i++) out[i] = loop[(i - extra + n) % n];
      const bytes = new Uint8Array(out.buffer);
      let text = '';
      for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
      return btoa(text);
    }, [style, EDGE]), 'base64');
    const raw = path.join(os.tmpdir(), `${style}.f32`);
    fs.writeFileSync(raw, sound);
    const samples = new Float32Array(sound.buffer.slice(sound.byteOffset, sound.byteOffset + sound.length));
    const peak = samples.reduce((most, v) => Math.max(most, Math.abs(v)), 0);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', raw, '-af', `volume=${.84 / peak}`, '-c:a', 'libmp3lame', '-b:a', '96k', path.join(OUT, `${style}.mp3`)]);
    console.log(style, 'peak', peak.toFixed(2));
  };
  await Promise.all((process.argv.length > 2 ? process.argv.slice(2) : ['theme', 'chip', 'trap', 'dub', 'rap']).map(make));
  await browser.close();
})();
