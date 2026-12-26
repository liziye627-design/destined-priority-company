// Optional silent excerpt of the offline playtest. Each moving frame comes
// from advancing the actual game clock. Still frames simply hold the page
// long enough to read a line. No game state, input or art is substituted.
import { execFileSync } from 'node:child_process'
import { linkSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const holds = {
  '00-welcome': 1.5,
  '00-outtake': 1.8,
  '01-ledger': 2.1,
  '01-action': 1.7,
  '01-letter': 1.3,
  '04-print': 1.9,
  '04-reply': 1.85,
  '02-action': 1.5,
  '03-action': 1.5,
  '06-answer': 2.25,
  '06-meal': 1.1,
  '07-stairs': 1.35,
  '07-choice': 2.5,
  '07-ready': 1,
  '08-friends': 1.65,
  '08-admit': 0.85,
  '08-consent': 2.35,
  '08-end': 2,
  '08-morning': 2.45,
  '08-loft': 1.9,
}

export function recorder(page, step) {
  const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg'
  execFileSync(ffmpeg, ['-version'], { stdio: 'ignore' })
  const temp = mkdtempSync(join(tmpdir(), 'shift-footage-'))
  const output = resolve('dist/有空再拍·八班实机.mp4')
  const fps = 24
  let frame = 0
  const file = () => join(temp, String(frame++).padStart(5, '0') + '.jpg')
  async function still(seconds) {
    const path = file()
    await page.screenshot({ type: 'jpeg', quality: 95, path })
    for (let k = 1; k < Math.round(seconds * fps); k++) linkSync(path, file())
  }
  async function move(ms, seconds = ms / 1000) {
    const n = Math.max(1, Math.round(seconds * fps))
    for (let k = 0; k < n; k++) {
      await step(ms / n)
      await still(1 / fps)
    }
  }
  async function encode() {
    execFileSync(
      ffmpeg,
      [
        '-hide_banner',
        '-v',
        'error',
        '-y',
        '-framerate',
        String(fps),
        '-i',
        join(temp, '%05d.jpg'),
        '-an',
        '-c:v',
        'libx264',
        '-crf',
        '17',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        output,
      ],
      { stdio: 'inherit' },
    )
    execFileSync(ffmpeg, ['-v', 'error', '-xerror', '-i', output, '-f', 'null', '-'], { stdio: 'inherit' })
    console.log(output, frame + ' frames at ' + fps + ' fps, ' + (frame / fps).toFixed(2) + 's')
  }
  return {
    still,
    move,
    encode,
    shot: (name) => holds[name] && still(holds[name]),
    close: () => rmSync(temp, { recursive: true, force: true }),
  }
}
