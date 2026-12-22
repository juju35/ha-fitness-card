// Records the animated states into screenshots/*.gif (needs ffmpeg).
// Usage: npm install && npm run build && node scripts/screenshots/animations.mjs
// CSS animations are paused and stepped frame by frame — each one by a fraction of its own cycle, so every GIF
// loops cleanly whatever the machine's speed.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cardClip, iconsFor, launch, mountCard, openPage, root } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

const FPS = 20;
const WIDTH = 460;

const frameName = (i) => `f${String(i).padStart(3, "0")}.png`;

// Every decoded frame (RGBA) and its timing, as ffmpeg's per-frame MD5 list: equal lists, same animation.
const decodedFrames = (file) =>
  execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, "-pix_fmt", "rgba", "-f", "framemd5", "-"], { encoding: "utf8" })
    .split("\n")
    .filter((line) => line && !line.startsWith("#"))
    .join("\n");

// A deterministic GIF: frames stepped in paused animations (never the clock), the palette computed from those frames
// only, ordered (Bayer) dithering, bit-exact muxing. The file in place is only replaced when its decoded frames differ:
// GIF bytes can still vary with the ffmpeg build, and an unchanged animation must not show up as a change to commit.
// `once`: played a single time, as in the card.
const encode = (dir, out, once) => {
  const gif = join(dir, "out.gif");
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(dir, "f%03d.png"),
    "-vf", `scale=${WIDTH + 32}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`,
    "-fflags", "+bitexact", "-flags", "+bitexact", "-loop", once ? "-1" : "0", gif,
  ]);
  const target = `${root}${out}`;
  const loops = (file) => readFileSync(file).includes("NETSCAPE2.0");
  const same = existsSync(target) && loops(target) === loops(gif) && decodedFrames(target) === decodedFrames(gif);
  if (!same) copyFileSync(gif, target);
  console.log(`${out}${same ? " (unchanged)" : ""}`);
};

// Steps every CSS animation of the page to `frac` of its own cycle, and every SVG clock (the runner's stride,
// an SVG animation) to `frac` of `seconds`: a GIF of one cycle loops seamlessly.
// document.getAnimations() does not reach into shadow roots here, so the cards' trees are walked by hand. The
// animations are taken from each root (the document and every shadow root): a root's getAnimations() also returns
// those of ::before / ::after, which an element's own getAnimations() leaves out (they kept running in the capture).
// `once`: an animation that plays once (the rings filling up), stepped by the time since it started.
const step = (page, frac, seconds, once) =>
  page.evaluate(([f, secs, once]) => {
    const anims = new Set();
    const walk = (root) => {
      for (const a of root.getAnimations()) anims.add(a);
      for (const el of root.querySelectorAll("*")) {
        if (el.localName === "svg" && el.setCurrentTime) {
          el.pauseAnimations();
          el.setCurrentTime((3 + f) * secs);
        }
        if (el.shadowRoot) walk(el.shadowRoot);
      }
    };
    walk(document);
    for (const a of anims) {
      a.pause();
      if (once) {
        // The delay counts what had gone by at the last redraw: taken off, so that every run starts from empty rings.
        const gone = Number.parseFloat(a.effect.target.closest("[style*='--gd']")?.style.getPropertyValue("--gd")) || 0;
        a.currentTime = f * secs * 1000 + gone;
        continue;
      }
      const d = a.effect.getComputedTiming().duration;
      a.currentTime = (3 + f) * d;
    }
  }, [frac, seconds, once]);

// Two animation frames: the paused SVG clocks are only sampled at the next rendering, and a screenshot taken right after
// setCurrentTime() can still show the previous time on some runs (a byte-different GIF without any change to the card).
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

// One cycle of the card's CSS animations, stepped frame by frame.
const recordCycle = async (page, dir, seconds, once) => {
  const clip = await cardClip(page, WIDTH);
  const frames = Math.round(FPS * seconds);
  for (let i = 0; i < frames; i++) {
    await step(page, i / frames, seconds, once);
    await settle(page);
    await step(page, i / frames, seconds, once);
    await page.screenshot({ path: join(dir, frameName(i)), clip, animations: "allow" });
  }
};

// ── The GIFs ─────────────────────────────────────────────────────────────────
const browser = await launch();

// The runner on the trail (one stride of 0.8 s, stepped with the page's SVG clock), and the rings filling up when the card
// comes into view (four strides, the rings full for the last ones).
const RINGS = { show_energy: false, show_measures: false, show_activities: false, show_week: false };
for (const theme of ["light", "dark"]) {
  const dark = theme === "dark";
  const suffix = dark ? "-dark" : "";
  for (const [tag, name, scene, seconds, own] of [["fitness-mini-card", "fitness-runner", "watch", 0.8], ["fitness-card", "fitness-rings", "older", 3.2, RINGS]]) {
    const { hass, config } = setup({ scene, theme, config: own ?? {} });
    const page = await openPage(browser, { theme, width: WIDTH, icons: iconsFor([]), label: `${name}${suffix}`, ws: pageScript() });
    await mountCard(page, { tag, hass, config, dark });
    await page.waitForTimeout(400);
    const dir = mkdtempSync(join(tmpdir(), "fitness-frames-"));
    await recordCycle(page, dir, seconds, !!own);
    encode(dir, `screenshots/${name}${suffix}.gif`, !!own);
    rmSync(dir, { recursive: true });
    await page.close();
  }
}

await browser.close();
