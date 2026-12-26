import { rainProps } from '../rain-model.js'
import { isRaining, onStreet, foldTime, rainSide } from '../rain.js'
import { group, shadow, ball, glow, material, sin, cos, clamp, PI, TAU } from '../craft.js'
import { joint, sew, sides } from './sewing.js'
import { profiles, streetScale } from './profiles.js'
import { face } from './face.js'
import { hair } from './hair.js'
import { costume, leg, arm } from './wardrobe.js'
import { belongings } from './props.js'

export function residentDoll(parent, i) {
  const profile = profiles[i]
  const root = joint(parent, profile.slug)
  const body = joint(root, 'Torso')
  const head = joint(body, 'Head', 0, 1.293, 0)
  head.scale.set([0.98, 0.96, 1.044, 0.97, 1.02, 0.955][i],
    [1.01, 1.015, 0.975, 1.025, 1, 1.025][i], 1)
  const expression = face(head, i, profile.skin)
  const coiffure = hair(head, i)
  const fabric = costume(body, i, profile)
  const feet = sides.map((s) => leg(root, i, s))
  const hands = sides.map((s) => arm(body, i, s, profile))
  const hold = belongings(body, i, hands, profile)
  // Permanent 3D white camellia lapel brooch for Zhu Lan (i === 3) once Wish 1 is delivered!
  let brooch = null
  if (i === 3) {
    // Keep this pin out of the merged coat so an old save can reveal it.
    brooch = joint(body, 'Camellia_pin', 0.142, 0.808, 0.208)
    brooch.rotation.set(-0.16, 0.42, -0.1)
    brooch.scale.setScalar(1.16)
    const petalMat = material(0xfffdf5, 'matte')
    const centerMat = material(0xf6be4c, 'matte')
    const leafMat = material(0x639d6e, 'matte')
    ball(brooch, leafMat, -0.045, -0.025, -0.01, 0.042, 0.022, 0.015, 10)
    ball(brooch, leafMat, 0.045, -0.02, -0.01, 0.042, 0.022, 0.015, 10)
    for (let k = 0; k < 5; k++) {
      const a = (k * TAU) / 5
      ball(brooch, petalMat, sin(a) * 0.038, cos(a) * 0.038, 0.01, 0.034, 0.034, 0.02, 10)
    }
    ball(brooch, centerMat, 0, 0, 0.02, 0.02, 0.02, 0.018, 10)
    brooch.visible = false
  }
  shadow(root, 0, 0.013, 0, 1.28, 0.85, 0.54)
  sew(root)

  const lean = [0.031, -0.063, -0.097, 0.056, 0.053, -0.045][i]
  const nod = [0.22, 0.13, -0.16, 0.15, -0.13, 0.127][i]
  const stepSize = [0.49, 0.56, 0.6, 0.39, 0.635, 0.43][i]
  const bounceSize = [0.038, 0.056, 0.066, 0.024, 0.044, 0.027][i]
  const shyGesture = [0.84, 1, 0.91, 0.17, 1, 0.94][i]
  function pose(t, walk = 0, gesture = 0, smile = 0, stride = 7 * t + i * 1.84, shy = 0, shock = 0, cuddle = 0) {
    const breathing = sin(t * 2.18 + i * 0.83)
    const step = sin(stride) * walk
    const bounce = Math.abs(step)
    gesture += (shyGesture - gesture) * shy
    body.position.set(step * 0.024, 0.012 * breathing + bounceSize * bounce, 0)
    body.rotation.set(0.035 * walk - 0.038 * shock, -0.093 * step, 0.014 * breathing + cuddle * 0.13)
    head.rotation.set(-0.071 + 0.018 * breathing + nod * gesture - smile * 0.042 + shy * 0.072 - 0.1 * shock,
      0.052 * sin(1.52 * t + i) + 0.05 * step + (i % 2 ? 0.17 : -0.17) * shy,
      lean * (1 + gesture + shy) * (1 - walk) - 0.044 * step + cuddle * 0.24)
    expression(t, smile, shy, shock)
    coiffure?.(t, walk, gesture)
    fabric?.(t, walk, gesture)
    hold(t, walk, gesture, step)
    feet.forEach((foot, k) => {
      const swing = (k ? -1 : 1) * step
      foot.rotation.x = stepSize * swing
      foot.position.y = 0.423 - 0.041 * Math.abs(swing) + 0.052 * Math.max(0, sin(stride + k * Math.PI + 1.57)) * walk
    })
  }
  pose(0)
  function perform(t, style, intensity = 1, stride) {
    pose(t, style === 'walk' ? 1 : 0, style === profile.action ? intensity : 0,
      style === 'smile' ? intensity : 0, stride, style === 'shy' ? intensity : 0, style === 'shock' ? intensity : 0)
  }
  return { root, pose, perform, brooch, hands }
}

// The album and all three streets reuse these exact dolls. Never move the
// simulation to pose for the book, and never advance NPC schedules in it.
export function streetCast(scene) {
  const root = group(scene)
  const dolls = []
  const rain = rainProps(root)
  // Floating warm rose-gold heart halo shown between lovers during live 3D confession beats!
  const loveHalo = group(root)
  const heartMat = material(0xf36c5e, 'matte')
  ball(loveHalo, heartMat, -0.055, 0.03, 0, 0.072, 0.072, 0.05, 14)
  ball(loveHalo, heartMat, 0.055, 0.03, 0, 0.072, 0.072, 0.05, 14)
  ball(loveHalo, heartMat, 0, -0.045, 0, 0.088, 0.092, 0.05, 14)
  const heartGlow = glow(loveHalo, 0, 0, 0, 1.35, 0xffc688, 0.46)
  loveHalo.visible = false
  root.visible = false
  function show(i, visible) {
    if (!visible) {
      if (dolls[i]) dolls[i].root.visible = false
      return null
    }
    const doll = (dolls[i] ??= residentDoll(root, i))
    doll.root.visible = true
    return doll
  }
  return {
    root,
    hitUmbrella:rain.hit,
    elevation: i => dolls[i]?.root.position.y ?? 0,
    ferry(s, time, spots) {
      root.visible = true
      rain.root.visible = false
      loveHalo.visible = false
      for (const n of s.world.people) {
        const clerk = n.i === 4
        const doll = show(n.i, clerk || n.i === 3)
        if (!doll) continue
        const place = clerk ? spots.purser : spots.windowSeat
        const gesture = clamp(1 - (s.t - (clerk ? s.deck.gesture : s.deck.cupAt)) / 2.5, 0, 1)
        if (doll.brooch) doll.brooch.visible = n.completed > 0 || s.world.history.includes(2)
        doll.root.scale.setScalar(0.98)
        doll.root.position.set(place.x + (clerk ? 0 : 0.085), clerk ? 0 : 0.08, place.z + (clerk ? 0.23 : 0.52))
        doll.root.rotation.y = clerk ? 0.13 * sin(time) : -0.42
        doll.pose(time, 0, gesture + 0.18 * (1 + sin(time * 1.4)), gesture)
      }
    },
    town(s) {
      root.visible = true
      loveHalo.visible = false
      for (const n of s.world.people) {
        const doll = show(n.i, (n.room || null) === (s.shop || null))
        if (!doll) continue
        const { root: model, pose, brooch } = doll
        if (brooch) brooch.visible = n.completed > 0 || s.world.history.includes(2)
        const walk = clamp(n.walk, 0, 1)
        const beat = clamp(0.5 + 1.13 * sin(s.t * 1.06 + n.i * 2.37), 0, 1)
        const reacting = n.reaction ? clamp(n.reactionUntil - s.world.elapsed, 0, 1) : 0
        const emote = n.emote && s.t < n.emote.until ? n.emote : null
        const emoteAge = emote ? Math.max(0, s.t - emote.at) : 0
        let hopY = 0
        let spinY = 0
        let smileBoost = reacting
        let gestureBoost = beat * (1 - walk)
        let cuddle = 0
        if (n.completed > 0 && walk < 0.05) {
          const mate = s.world.people[n.friend]
          if (mate && (mate.room || null) === (n.room || null) && Math.hypot(mate.x - n.x, mate.z - n.z) < 1.35) {
            smileBoost = Math.max(smileBoost, 0.72)
            cuddle = mate.x > n.x ? -0.45 : 0.45
          }
        }
        if (emote) {
          if (emote.kind === 'shock' && emoteAge < 1.9) {
            const decay = 1 - emoteAge / 1.9
            hopY = Math.abs(sin(emoteAge * 15)) * 0.42 * decay
            spinY = sin(emoteAge * 18) * 0.46 * decay
            gestureBoost = 1
          } else if (emote.kind === 'shy') {
            const decay = clamp(1 - emoteAge / 4.2, 0.15, 1)
            hopY = walk > 0.1 ? Math.abs(sin(emoteAge * 14)) * 0.12 * decay : 0
            spinY = sin(emoteAge * 7) * 0.24 * decay
            smileBoost = Math.max(smileBoost, 0.55)
          } else if ((emote.kind === 'happy' || emote.kind === 'warm') && emoteAge < 3.4) {
            const decay = 1 - emoteAge / 3.4
            hopY = Math.abs(sin(emoteAge * 8.5)) * 0.22 * decay
            smileBoost = 1
            gestureBoost = 0.85
          }
        }
        const rainy = n.i < 2 && onStreet(s) && isRaining(s)
        const m = rainy && s.rainMeet
        const side = rainy ? rainSide(s,n.i) : 0
        const borrowed = m && m.taken === n.i
        const startle = borrowed ? clamp(1 - (s.t - m.takenAt) / 1.4, 0, 1) : 0
        if (startle) {
          hopY += 0.19 * Math.abs(sin((s.t-m.takenAt)*9)) * startle
          spinY += sin((s.t-m.takenAt)*13) * startle * 0.22
          gestureBoost = 0.86
        }
        if (m && m.sharedAt != null) {
          smileBoost = 0.86
          cuddle = side * 0.35
          gestureBoost = n.i ? 0.22 : 0.12
        }
        model.scale.setScalar(streetScale(n))
        model.position.set(n.x, hopY, n.z)
        model.rotation.y = n.angle + spinY
        if (m && !walk && !n.room) model.rotation.y = -side * (m.sharedAt != null ? 0.42 : 0.68) + spinY
        const shy = emote?.kind === 'shy' ? clamp((4.2 - emoteAge) / 0.7, 0, 1) : 0
        const shock = emote?.kind === 'shock' ? clamp((1.9 - emoteAge) / 0.4, 0, 1) : 0
        pose(s.t, walk, gestureBoost, smileBoost * (1 - shy), undefined, shy, Math.max(shock,startle), cuddle)
        if (rainy && (!borrowed || s.t - m.takenAt < foldTime * 0.4))
          doll.hands[side < 0 ? 1 : 0].reach(-side * 0.31, 0.82, 0.46)
      }
      rain.update(s,dolls)
    },
    confess(t, conf) {
      root.visible = true
      rain.root.visible = false
      const [aId, bId] = conf.scene.actors
      for (let i = 0; i < 6; i++) show(i, i === aId || i === bId)
      const st = conf.scene.stage
      const beat = conf.scene.beats[conf.idx] || conf.scene.beats[0]
      const progress = clamp(conf.beatAge / 0.68, 0, 1)
      const lean = beat.pose === 'lean' ? progress * progress * (3 - 2 * progress) : 0
      const step = beat.pose === 'stepIn' || beat.pose === 'lean' ? 0.52 * sin(PI * progress) : 0
      for (const [sideIdx, id] of [aId, bId].entries()) {
        const side = sideIdx ? 1 : -1
        const doll = dolls[id]
        if (!doll) continue
        if (doll.brooch) doll.brooch.visible = conf.idx >= 2
        const speaking = beat.actor === id
        const scale = profiles[id].height * 0.98
        doll.root.scale.setScalar(scale)
        doll.root.position.set(st.x + side * conf.curSpread, 0, st.z)
        doll.root.rotation.y = -side * (0.94 - 0.7 * lean)
        const cuddle = (side > 0 ? 0.92 : -0.44) * lean + (beat.pose === 'confess' ? -side * 0.18 : 0)
        const smileAmt = beat.mood === 'love' ? 1 : beat.mood === 'warm' ? 0.45 : 0.24
        const gestureAmt = speaking ? 0.68 + 0.22 * sin(t * 3.4) : 0.14
        doll.pose(t, step, gestureAmt, smileAmt, 7 * t + id * 1.84, 0, 0, cuddle)
      }
      const showHeart = beat.pose === 'confess' || beat.pose === 'lean'
      loveHalo.visible = showHeart
      if (showHeart) {
        const pulse = 0.92 + 0.14 * sin(t * 3.2)
        loveHalo.position.set(st.x, 2.24 + 0.12 * sin(t * 2.2), st.z + 0.12)
        loveHalo.scale.setScalar(pulse)
        loveHalo.rotation.y = sin(t * 1.4) * 0.35
        heartGlow.material.opacity = 0.36 + 0.18 * sin(t * 3.2)
      }
    },
    album(page, t, angle, action, people) {
      root.visible = true
      rain.root.visible = false
      loveHalo.visible = false
      for (const [i, profile] of profiles.entries()) {
        const doll = show(i, Math.floor(i / 2) + 1 === page)
        if (!doll) continue
        if (doll.brooch) doll.brooch.visible = people[i].completed > 0
        const side = i % 2 ? 1 : -1
        doll.root.scale.setScalar(profile.height)
        doll.root.position.set(side * 0.775, 0, 0)
        doll.root.rotation.y = angle - side * 0.19
        const style = ['idle', 'walk', profile.action, 'smile', 'shy', 'shock'][action]
        doll.perform(t + 1.05, style, action === 2 ? 0.5 + 0.5 * cos(t * 2.22) : 1)
      }
    },
  }
}
