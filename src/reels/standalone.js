import { theatre } from './player.js'
import { wake, sound } from '../sound.js'
let muted = false
theatre(document.querySelector('main'), {
  onMute(v) {
    muted = v
    wake(!v)
  },
  unlock() {
    wake(!muted)
  },
  foley: sound,
})
document.addEventListener('visibilitychange', () => wake(!document.hidden && !muted))
