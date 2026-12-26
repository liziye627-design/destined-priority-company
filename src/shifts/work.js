// Hands are independent and all latches stay put for one person playing both hats.
const cycle = (n, interval, length) => (n + interval + length) % length
export const stitchOrder = [0, 2, 4, 3, 1]
export const traces = {
  bowl: [
    [92, 83],
    [124, 113],
    [178, 132],
    [222, 132],
    [276, 113],
    [308, 83],
  ],
  fish: [
    [75, 98],
    [132, 60],
    [203, 67],
    [300, 124],
    [300, 60],
    [203, 116],
    [132, 131],
    [75, 98],
  ],
  map: [
    [82, 118],
    [114, 77],
    [158, 77],
    [197, 118],
    [255, 118],
    [301, 69],
  ],
  time: [
    [103, 64],
    [152, 64],
    [116, 128],
    [230, 128],
    [254, 100],
    [230, 64],
    [206, 100],
    [230, 128],
  ],
}
export function workbench(id) {
  return {
    id,
    locks: [false, false],
    left: 0,
    right: 0,
    gap: false,
    proof: false,
    note: '',
    side: 0,
    petals: [],
    knot: false,
    pattern: null,
    trace: null,
    drawn: 0,
  }
}

export function stepWork(w, action, answer) {
  const side = action[0] === 'r' ? 0 : 1
  const op = action.slice(1)
  const delta = op === '+' ? 1 : op === '-' ? -1 : 0
  const isHand = /^[rb][+!-]$/.test(action)
  const lock = w.locks
  const both = () => lock.every(Boolean)
  const say = (value) => {
    w.note = value
  }
  say('')
  switch (w.id) {
    case 1:
      if (action === 'r!') lock[0] = !lock[0]
      if (side && delta && !lock[1]) w.right = cycle(w.right, delta, 3)
      if (action === 'b!') {
        if (!lock[0]) return say('先听完林夏那句「别贴」。')
        if (w.right !== 1)
          return say(w.right ? '陈屿又把自己裁掉了。把镜头往左挪一格。' : '四十个人都入镜了。往右找一找窗玻璃。')
        lock[1] = !lock[1]
      }
      if (!lock[0]) lock[1] = false
      if (action === 'finish' && both()) return 'glass'
      break
    case 2:
      if (action === 'r!') {
        w.left = Math.min(3, w.left + 1)
        lock[0] = w.left === 3
      }
      if (action === 'b!') {
        if (!lock[0]) return say('花梗还垂着。先给根浇足三滴水，扶稳再翻。')
        w.right = Math.min(2, w.right + 1)
        lock[1] = w.right === 2
      }
      if (both() && ['paper', 'cloth'].includes(action)) return action
      break
    case 3:
      if (!side && delta && !lock[0]) w.left = Math.min(4, Math.max(0, w.left + delta))
      if (action === 'r!') {
        if (w.left !== 3) return say(w.left > 3 ? '太低了，光落在水里了。' : '缺角还在暗处，灯头再往下。')
        lock[0] = !lock[0]
        if (!lock[0]) lock[1] = false
      }
      if (side && delta && !lock[1]) w.right = Math.min(3, Math.max(0, w.right - delta))
      if (action === 'b!') {
        if (w.right !== 3) return say('蓝帽往左走到第三块木板，在缺角旁停下。')
        if (!lock[0]) return say('让红帽先拧紧灯架，再看看脚下。')
        lock[1] = !lock[1]
      }
      if (both() && ['early', 'late'].includes(action)) return action
      break
    case 4:
      if (w.proof) {
        if (action === 'change') w.proof = false
        if (action === 'finish' && both()) return { left: w.left, right: w.right, gap: w.gap, locks: [...lock] }
        break
      }
      if (isHand && delta) {
        if (lock[side]) return say('先松开这边的木夹，就能换一张。')
        const key = side ? 'right' : 'left'
        w[key] = cycle(w[key], delta, 3)
      }
      if (isHand && !delta) lock[side] = !lock[side]
      if (['join', 'gap'].includes(action) && both()) {
        w.gap = action === 'gap'
        w.proof = true
      }
      break
    case 5: {
      const pedal = w.pattern === 'odd' ? 1 : 0
      const size = w.petals.length
      if (action === 'undo') {
        if (w.knot) w.knot = false
        else if (size) w.petals.pop()
        else if (w.side) Object.assign(w, { side: 0, petals: [...stitchOrder], pattern: null })
        break
      }
      if (size === stitchOrder.length) {
        if (!w.side && ['odd', 'twin'].includes(action)) {
          Object.assign(w, { side: 1, pattern: action, left: 4, petals: [] })
        } else if (w.side && action === 'finish') return w.pattern
        break
      }
      if (w.knot) return say('线绕住了，退一针就能松开。')
      if (!isHand) break
      if (side !== pedal && delta) w.left = cycle(w.left, delta, 5)
      if (side === pedal && !delta) {
        if (w.left === stitchOrder[size]) w.petals.push(w.left)
        else {
          w.knot = true
          say('踩早了，线打了个小结。退一针，再转到金色花瓣。')
        }
      }
      break
    }
    case 6: {
      if (!answer) break
      const sit = answer === 'sit'
      if (action === 'r!') {
        if (w.trace) break
        w.left = Math.min(2, w.left + 1)
        lock[0] = w.left === 2
      }
      if (action === 'b!' && !w.trace) {
        if (!lock[0]) return say(sit ? '等热气漫上来，先让红帽倒热汤。' : '先把面和汤分开放，再折纸提手。')
        w.right = Math.min(2, w.right + 1)
        lock[1] = w.right === 2
      }
      if (!both()) break
      if ((sit ? ['bowl', 'fish'] : ['map', 'time']).includes(action)) {
        w.trace = action
        w.drawn = 0
      }
      if (!w.trace) break
      const count = traces[w.trace].length
      if (action === 'undo') {
        if (w.drawn) w.drawn--
        else w.trace = null
      }
      if (action === 'change') Object.assign(w, { drawn: 0, trace: null })
      if ((action === 'b!' || action === 'point' + w.drawn) && w.drawn < count) w.drawn++
      if (action === 'finish' && w.drawn === count) return w.trace
      break
    }
  }
}

export function keyAction(w, key) {
  if (key === 'Space') return 'finish'
  if (key === 'Backspace') return w.proof ? 'change' : 'undo'
  if (key === 'KeyE') return 'r!'
  if (key === 'Enter') return 'b!'
  if (key === 'KeyA' || key === 'KeyW') return 'r-'
  if (key === 'KeyD' || key === 'KeyS') return 'r+'
  if (key === 'ArrowRight' || key === 'ArrowDown') return 'b+'
  if (key === 'ArrowLeft' || key === 'ArrowUp') return 'b-'
}
