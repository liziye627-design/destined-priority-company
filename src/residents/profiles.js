// Indexed exactly like town.residents. The first member of a pair is on the left.
export const profiles = [
  { slug: 'chen-yu', action: 'wipe_lens', cue: '擦镜头', color: '#345273', coat: 0x46648a, skin: 0xf9cfa8, height: 1.02 },
  { slug: 'lin-xia', action: 'hide_sketch', cue: '拿画本挡脸', color: '#aa4134', coat: 0xffeac0, skin: 0xffd7b7, height: 0.97 },
  { slug: 'a-tang', action: 'keep_secret', cue: '嘘，别说', color: '#366440', coat: 0x448060, skin: 0xffc799, height: 0.94 },
  { slug: 'zhu-lan', action: 'draw_thread', cue: '引线', color: '#773d5e', coat: 0x8e5377, skin: 0xf0bd9c, height: 0.99 },
  { slug: 'zhou-ye', action: 'tip_cap', cue: '扶帽递票', color: '#a14719', coat: 0x416496, skin: 0xe5a06b, height: 1.04 },
  { slug: 'xu-zhi', action: 'warm_hands', cue: '捧杯暖手', color: '#8b3042', coat: 0xe09b3b, skin: 0xf9ceae, height: 0.965 },
]

// Include the extra height of the ribbon, peak and cowlick in the projected
// label clearance. Keep the anchor steady while the doll takes a step.
export const streetScale = n => profiles[n.i].height * (n.room ? 0.96 : 0.94)
export const crownHeight = n => [2.01, 2.09, 1.97, 1.88, 2.08, 1.9][n.i] * streetScale(n)
