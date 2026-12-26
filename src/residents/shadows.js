// The workshop and the offline paper theatre share these six articulated
// cutouts. All coordinates are local to the feet, looking right.
import { sin, cos, TAU } from '../craft.js'

const inks = ['#354d64', '#9a453d', '#275849', '#693555', '#233d57', '#68324a']
const gold = '#ffe09d'
const ivory = '#fff4ce'
const orange = '#f69448'

export function shadowCast({ oval, stroke, paint, shape }) {
  function flower(c, x, y, r) {
    for (let j = 0; j < 5; j++) {
      const a = TAU * j / 5
      const px = x + r * sin(a), py = y - r * cos(a)
      if (r > 7) oval(c, '#e5a050', px, py, r * 0.85 + 1.45, r + 1.45, a)
      oval(c, ivory, px, py, r * 0.85, r, a)
    }
    oval(c, '#edaa3e', x, y, r * 0.64)
  }

  function head(c, i, t, tilt, camera) {
    const col = inks[i]
    c.save()
    c.translate(camera ? -18 : -6, camera ? -166 : -222)
    c.rotate(tilt + 0.05 * sin(1.95 * t + i))
    shape(c, col, 'M-23 9L-23 -18Q-65 -44 -47 -89Q-27 -135 19 -113Q46 -104 46 -71L57 -56L46 -53Q44 -22 18 -26L14 11Z')
    if (i === 0) {
      shape(c, col, 'M-25 -26L-55 -15L-50 -39L-66 -32L-55 -70L-73 -63Q-67 -106 -28 -115L-45 -130Q-17 -131 -7 -119Q-5 -137 24 -140L7 -118Q37 -117 48 -97L61 -99L46 -74L36 -85L25 -70L21 -95Z')
      shape(c, '#9fbdc5', 'M-54 -85Q-43 -110 -18 -105Q-36 -102 -54 -85')
    } else if (i === 1) {
      c.save()
      c.translate(-44, -89)
      c.rotate(0.12 * sin(t * 2.6))
      shape(c, col, 'M1 -7Q-47 -23 -52 38Q-54 78 -78 82Q-59 90 -37 71L-47 92Q-12 77 -19 34Q-21 13 6 11Z')
      shape(c, '#d3462a', 'M-7 0Q-47 -14 -34 -30Q-20 -40 -5 -9Q4 -34 19 -23Q25 -14 5 -1Q-16 6 -30 36L-27 17L-51 25Q-35 5 -7 0Z')
      oval(c, gold, -5, -4, 7)
      c.restore()
      shape(c, col, 'M2 -98Q17 -73 -6 -38L-8 -28Q15 -46 16 -66L34 -84L50 -77Q42 -109 9 -112Z')
      stroke(c, gold, 3, [-2, -87], [5, -78])
    } else if (i === 2) {
      shape(c, col, 'M36 -95Q7 -141 -40 -117Q-72 -105 -67 -61Q-65 -32 -88 -34Q-78 -20 -60 -22L-72 -12Q-38 -3 -19 -24Q-2 -45 1 -81L12 -71L19 -93L37 -76Z')
      shape(c, '#9aba76', 'M-32 -95Q-27 -122 -12 -124Q-9 -104 -32 -95M-38 -93Q-55 -116 -68 -107Q-62 -95 -38 -93Z')
      flower(c, -39, -89, 11)
    } else if (i === 3) {
      oval(c, col, -53, -40, 28, 29, 0.39)
      shape(c, '#f3ceac', 'M-57 -48Q-53 -91 13 -108Q-16 -88 -27 -80Q-38 -71 -57 -48Z')
      stroke(c, gold, 4, [-84, -61], [-39, -34])
      oval(c, gold, -84, -61, 7)
      stroke(c, gold, 2, [-83, -59], [-85, -29])
      oval(c, ivory, -85, -23, 5)
      oval(c, ivory, -8, -40, 5)
      stroke(c, gold, 3, [-6, -65], [30, -53])
      oval(c, gold, 42, -54, 16, 10, .13)
      oval(c, col, 42, -54, 12, 6, .13)
    } else if (i === 4) {
      shape(c, col, 'M-52 -68L-78 -112Q-54 -137 19 -135L63 -123L51 -93L92 -76Q70 -65 38 -71Z')
      stroke(c, gold, 5, [-55, -83], [48, -84], [79, -75])
      oval(c, gold, 14, -123, 5)
      stroke(c, gold, 3.5, [14, -120], [14, -94])
      stroke(c, gold, 3.5, [5, -114], [23, -114])
      stroke(c, gold, 4, [0, -104], [4, -99], [14, -94], [24, -99], [28, -105])
    } else {
      shape(c, col, 'M-68 -14Q-82 -131 -11 -121Q19 -122 40 -103L51 -80L27 -77L20 -92L16 -76L0 -77L-4 -14Q-35 -4 -68 -14Z')
      shape(c, gold, 'M-31 -100A15 15 0 1 0 -15 -82A14 14 0 0 1 -31 -100Z')
      oval(c, ivory, -18, -101, 3)
      stroke(c, gold, 4, [-26, -70], [18, -67])
      oval(c, gold, 35, -64, 19, 20)
      oval(c, col, 35, -64, 15, 16)
    }
    // A single pin-sized eyelid stays legible on the small workshop screen.
    const eye = i === 3 ? -68 : -64
    stroke(c, ivory, 3.2, [26, eye - 1], [31, eye + 1], [36, eye - 2])
    c.restore()
  }

  function arm(c, col, x, y, elbowX, elbowY, shoulderX = -14) {
    stroke(c, col, 20, [shoulderX, -201], [elbowX, elbowY], [x, y])
    oval(c, gold, elbowX, elbowY, 3.5)
    oval(c, col, x, y, 10)
  }

  function coat(c, i, t) {
    const col = inks[i]
    stroke(c, col, 25, [-29, -106], [-35, -17], [-11, -6])
    stroke(c, col, 26, [17, -107], [29, -13], [57, -6])
    if (i === 1 || i === 2) {
      shape(c, col, 'M-25 -237Q-78 -194 -55 -142L-103 -57Q-33 -33 91 -56Q72 -131 21 -164L24 -221L-2 -237Z')
      shape(c, gold, 'M-91 -62Q-10 -43 80 -61Q16 -36 -91 -62')
      if (i === 2) {
        stroke(c, '#aad9a6', 6, [-39, -211], [1, -142], [-50, -141])
        shape(c, gold, 'M-53 -141Q-98 -174 -82 -136Q-101 -112 -53 -141L-65 -110L-50 -125L-41 -103L-39 -139Z')
        flower(c, 13, -95, 6)
      } else {
        stroke(c, gold, 4, [-34, -219], [-10, -206], [18, -214])
        stroke(c, gold, 5, [-47, -141], [18, -144])
      }
    } else if (i === 3) {
      shape(c, col, 'M-23 -239Q-70 -221 -55 -139L-79 -46L-4 -42L1 -60L11 -43L68 -50L44 -166Q35 -203 13 -234Z')
      stroke(c, gold, 4, [-22, -224], [13, -206], [20, -172])
      for (let j = 0; j < 3; j++) flower(c, -49 + j * 17, -69 - 6 * cos(j * 3), 4)
    } else if (i === 5) {
      shape(c, col, 'M-24 -235Q-75 -212 -60 -170L-87 -59Q2 -39 71 -63Q50 -166 22 -215L8 -237Z')
      shape(c, '#ecb15f', 'M-29 -210L-4 -179L-16 -177L4 -139L11 -197Z')
      stroke(c, gold, 4, [-42, -108], [-11, -114])
      stroke(c, gold, 4, [-26, -115], [-35, -132])
      stroke(c, '#c9584a', 18, [-41, -221], [21, -218])
      c.save()
      c.translate(-40, -221)
      c.rotate(0.09 * sin(t * 2.2))
      shape(c, '#ae393d', 'M0 0Q-36 53 -103 38L-129 50L-115 31L-147 20Q-72 3 -55 8L-1 -11Z')
      stroke(c, gold, 3, [-104, 20], [-98, 36])
      c.restore()
    }
  }

  function photographer(c) {
    const col = inks[0]
    stroke(c, col, 30, [-46, -64], [-82, -9], [-11, -6])
    stroke(c, col, 34, [-49, -63], [48, -98], [84, -12], [105, -11])
    shape(c, col, 'M-48 -190Q-107 -162 -95 -49L-17 -48Q-1 -84 11 -151L-21 -182Z')
    stroke(c, '#e48453', 6, [-43, -161], [-1, -103], [75, -176])
    stroke(c, col, 20, [-49, -144], [-14, -100], [68, -154])
    stroke(c, col, 15, [-13, -147], [12, -103], [103, -157])
    oval(c, gold, -14, -100, 4)
    stroke(c, col, 8, [96, -147], [124, 1])
    stroke(c, col, 8, [96, -147], [72, 1])
    paint(c, col, 49, -218, 88, 68)
    paint(c, col, 73, -227, 32, 14)
    paint(c, col, 137, -203, 18, 39)
    stroke(c, gold, 3, [56, -211], [127, -211], [127, -158], [56, -158], [56, -211])
    oval(c, gold, 92, -184, 15)
    oval(c, col, 92, -184, 11)
    oval(c, ivory, 96, -189, 3.5)
    paint(c, gold, 65, -205, 12, 6)
  }

  function sketch(c, col, t) {
    const l = sin(t * 4) * 5
    stroke(c, col, 14, [-16, -202], [27, -161], [82, -174])
    stroke(c, col, 6, [65, -151], [115, -225], [190, -210], [139, -136], [65, -151])
    stroke(c, col, 6, [102 + l, -180], [62 + l, -222])
    for (let j = 0; j < 7; j++) stroke(c, col, 4, [116 + j * 11, -231 + j * 2], [117 + j * 11, -218 + j * 2])
    stroke(c, col, 15, [3, -204], [31, -151], [93 + l, -186])
    oval(c, gold, 31, -151, 3.5)
  }

  function sew(c, col, t) {
    const lift = (1 + sin(t * 2.5)) * .5
    const x = 59 + 12 * lift, y = -182 - 46 * lift
    oval(c, col, 84, -141, 36)
    oval(c, '#f5d4a8', 84, -141, 29)
    flower(c, 84, -141, 10)
    c.beginPath()
    c.moveTo(84, -142)
    c.quadraticCurveTo(108 - 19 * lift, -150 - 18 * lift, x + 6, y - 10)
    c.strokeStyle = '#bf3d35'
    c.lineWidth = 3
    c.stroke()
    arm(c, col, x, y, 0, -158, 14)
    stroke(c, '#ac6582', 19, [-24, -194], [-14, -135], [57, -124])
    stroke(c, gold, 4, [38, -136], [35, -118])
    oval(c, ivory, -14, -135, 3.5)
    oval(c, col, 59, -124, 10)
    stroke(c, gold, 3, [x - 7, y + 11], [x + 12, y - 19])
  }

  function warmHands(c, col, t) {
    const h = -170 - 18 * sin(t * 1.44)
    shape(c, '#914e36', `M48 ${h - 25}h46l-6 66H54Z`)
    stroke(c, ivory, 7, [46, h - 25], [97, h - 25])
    stroke(c, gold, 5, [53, h - 9], [91, h - 9])
    arm(c, col, 88, h + 16, 54, -129, 12)
    arm(c, col, 57, h + 2, 3, -141)
    for (let j = 0; j < 2; j++) {
      c.beginPath()
      const x = 69 + 14 * j
      c.moveTo(x, h - 36)
      c.bezierCurveTo(x - 13, h - 53, x + 18, h - 51, x + sin(t * 3 + j) * 8, h - 70)
      c.lineWidth = 4
      c.strokeStyle = '#fff2cee6'
      c.stroke()
    }
  }

  return (c, i, x, y, scale, t, pose = 'open') => {
    c.save()
    c.translate(x, y)
    c.scale(scale, Math.abs(scale))
    const col = inks[i]
    let grip
    if (pose === 'camera') photographer(c)
    else if (i === 0 || i === 4) {
      stroke(c, col, 31, [-17, -150], [-42, -11], [-8, -6])
      stroke(c, col, 32, [26, -150], [32, -11], [67, -7])
      shape(c, col, 'M-17 -240Q-63 -214 -53 -104L59 -108Q42 -183 28 -223L4 -241Z')
      if (i === 4) {
        shape(c, orange, 'M-34 -224Q-62 -199 -114 -208L-91 -194L-112 -184Q-64 -177 -41 -205L-32 -211L13 -200L21 -221Z')
        stroke(c, ivory, 5, [-38, -205], [-1, -169], [16, -190])
      } else {
        stroke(c, gold, 4, [-39, -166], [-41, -134], [-12, -138], [-12, -159])
        stroke(c, '#eb8259', 6, [-23, -224], [21, -160])
      }
    } else coat(c, i, t)
    const tilt = pose === 'sketch' || pose === 'sew' ? 0.19 : pose === 'cup' ? 0.12 : -0.065
    head(c, i, t, tilt, pose === 'camera')
    if (pose === 'sketch') sketch(c, col, t)
    else if (pose === 'sew') sew(c, col, t)
    else if (pose === 'cup') warmHands(c, col, t)
    else if (pose !== 'camera') {
      const reach = pose === 'shade' ? 91 : 77
      const h = pose === 'shade' ? -183 : -168 + 13 * sin(t * 2.2)
      if (pose === 'shade') grip = { x: x + reach * scale, y: y + h * Math.abs(scale) }
      if (pose === 'flower') {
        stroke(c, '#40774e', 6, [reach - 7, h + 24], [reach + 15, h - 58])
        oval(c, '#53834d', reach + 22, h - 29, 8, 17, 0.89)
        flower(c, reach + 15, h - 64, 14)
      } else if (pose === 'ticket') {
        paint(c, '#ffcb72', reach - 10, h - 43, 37, 54)
        paint(c, '#cb5433', reach - 10, h - 33, 37, 7)
        paint(c, col, reach - 4, h - 21, 24, 4)
      }
      arm(c, col, reach, h, 23, -145 + 7 * sin(t))
    }
    c.restore()
    return grip
  }
}
