// Appended to the solo stage entry, with the same controls and rendering loop.
// The operator watches the game and presses the normal buttons. No save or quest writes.
function initShow(){
  const starts=[0,0,40,65,100,130,170,200,220,248,285]
  const lobby=$('lobby'),display=$('runClock'),bar=$('bar'),label=$('pauseLabel')
  let phase='lobby',segment=0,origin=0,elapsed=0,actions=new Set()
  let held=null,showTime=false,wasPlaying=false,barTimer=0,pausedAtTime=0
  const player=()=>window.stageState()
  function stamp(t){
    return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
  }
  function tap(code){key(code);release(code)}
  function lift(){if(held)release(held);held=null}
  function hideControls(){
    bar.hidden=true
    if(phase==='run'||phase==='end')document.body.classList.add('idle')
  }
  function hint(){
    clearTimeout(barTimer)
    document.body.classList.remove('idle')
    if(phase==='lobby')return
    bar.hidden=false
    $('toggleRun').textContent=phase==='end'?'再演一次':phase==='paused'?'继续':'暂停'
    barTimer=setTimeout(hideControls,2100)
  }
  function once(id,t,fn){
    if(elapsed<t||actions.has(id))return
    actions.add(id);fn()
  }
  function clearHold(){lift();escapeInput();stopped=false;label.hidden=true;last=performance.now()}
  function jump(n){
    clearHold();actions=new Set();phase=n?'run':'lobby'
    segment=n;elapsed=starts[n];origin=performance.now()-elapsed*1000
    lobby.hidden=!!n;display.hidden=!showTime||!n
    document.body.classList.remove('idle');hideControls()
    go(n)
    if(n===1&&view==='capsule')tap('KeyE')
    if(n===0)$('begin').focus({preventScroll:true,focusVisible:false})
  }
  function pause(){
    if(phase!=='run')return
    phase='paused';pausedAtTime=performance.now();stopped=true
    wasPlaying=view==='cinema'&&!film.ended&&!film.paused
    if(wasPlaying)film.pause()
    silence();label.hidden=false
    document.getAnimations().forEach(a=>{if(a.playState==='running'){a.pause();a.pausedForShow=true}})
    hint()
  }
  function resume(){
    if(phase!=='paused')return
    const now=performance.now()
    origin+=now-pausedAtTime;last=now;stopped=false;phase='run';label.hidden=true
    document.getAnimations().forEach(a=>{if(a.pausedForShow){a.play();a.pausedForShow=false}})
    if(wasPlaying&&view==='cinema'&&!film.ended)film.play().catch(()=>pause())
    hideControls()
  }
  function toggle(){
    if(phase==='run')pause()
    else if(phase==='paused')resume()
    else jump(1)
  }
  function meter(from,to,i,action,code,done){
    if(done||elapsed<from||elapsed>to){if(held===code)lift();return}
    const actor=g.players[i]
    if(actor.route.length)return
    if(!held){held=code;key(code)}
    const op=actor.work
    if(!op||op.key!==action){held=null;return}
    const [lo,hi]=actionsForShow[action].target
    if(op.level>=lo+(hi-lo)*.42&&op.level<=hi)lift()
  }
  function update(){
    if(phase!=='run')return
    const now=performance.now()
    elapsed=Math.max(starts[segment],(now-origin)/1000)
    if(showTime)set(display,stamp(elapsed)+' / 4:45')
    if(elapsed>=285){
      phase='end';lift();hideControls()
      return
    }
    if(elapsed>=starts[segment+1]){
      if(segment===2&&card===2&&view==='framing'&&w.locks.every(Boolean))tap('Space')
      ++segment
      lift()
      if(segment!==card)go(segment)
    }
    if(view==='cinema'){
      if(!$('waitPlay').hidden){wasPlaying=true;pause();wasPlaying=true}
      return
    }
    if(segment===1){
      if(view==='capsule'&&g.state.capsule.stage==='open')once('take',15,()=>tap('KeyE'))
      if(view==='phonograph'&&g.state.phase==='tune')
        meter(22,28,0,'needle','KeyE',g.state.needle)
    }
    if(segment===2&&view==='framing'){
      once('ask',46,()=>tap('KeyE'))
      once('glass',54,()=>tap('ArrowRight'))
      once('both',59,()=>tap('Enter'))
    }
    if(segment===3&&view==='fan'){
      const wet=g.state.effects.includes('rain')
      if(!wet)meter(70,84,0,'rain','KeyE',false)
      else meter(85,95,1,'wind','Enter',g.state.sharedUmbrella)
      if(elapsed>89&&!g.state.sharedUmbrella)once('wind-replay',89.2,()=>{lift();go(3,false,true)})
    }
    if(segment===9&&view==='family'){
      const s=roof.snapshot()
      if(s.stage==='rig'){
        once('rig0',249,()=>tap('KeyE'));once('rig1',250,()=>tap('Enter'))
      }
      if(s.stage==='pose'){
        once('pose0',253,()=>tap('KeyE'));once('pose1',254,()=>tap('Enter'))
        if(s.ready.every(Boolean)&&!actions.has('step'))once('count1',256,()=>tap('Space'))
        if(actions.has('step'))once('back',262,()=>tap('KeyE'))
        if(actions.has('back')&&s.ready.every(Boolean))once('count2',265,()=>tap('Space'))
      }
      if(s.stage==='count')once('step',257,()=>{held='KeyS';key('KeyS')})
      if(held==='KeyS'&&elapsed>=257.42)lift()
      if(elapsed>=271)once('photo-replay',271,()=>go(9,false,true))
    }
  }
  function drive(){
    try{update()}catch(e){lift();fail(e)}
    requestAnimationFrame(drive)
  }
  function startShow(){
    if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})
    jump(1)
  }
  $('begin').onclick=startShow
  $('previous').onclick=()=>jump(Math.max(1,segment-1))
  $('next').onclick=()=>jump(Math.min(9,segment+1))
  $('restart').onclick=()=>jump(0)
  $('toggleRun').onclick=toggle
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    const c=e.code
    if(!/^(Space|Enter|Digit[0-9]|Numpad[0-9]|Key[FMTRDGNVB]|ArrowRight|ArrowLeft|PageUp|PageDown)$/.test(c))return
    e.preventDefault()
    if(e.repeat)return
    if(c==='Space'||c==='Enter')return phase==='lobby'?startShow():toggle()
    if(/^(Digit|Numpad)/.test(c))return jump(+c.slice(-1))
    if(c==='KeyT'){showTime=!showTime;display.hidden=!showTime||!segment;set(display,stamp(elapsed)+' / 4:45');return}
    if(c==='KeyF'||c==='KeyM'||(c==='KeyG'||c==='KeyD')&&view==='print')return tap(c)
    if(['ArrowRight','PageDown','KeyN'].includes(c))return jump(Math.min(segment+1,9))
    if(['ArrowLeft','PageUp','KeyB'].includes(c))return jump(Math.max(segment-1,0))
    if(c==='KeyR')return jump(segment)
    if(c==='KeyV'&&segment){if(phase==='paused')resume();lift();go(segment,false,true)}
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  document.addEventListener('pointermove',e=>{if(e.clientY>innerHeight*.86||!bar.hidden)hint()})
  document.addEventListener('click',e=>{if(e.target.closest('button,a')||phase==='lobby')return;if(phase==='paused')resume();else hint()})
  window.roadshowState=()=>({segment,phase,elapsed,held,actions:[...actions],card:player().card})
  lobby.hidden=false
  requestAnimationFrame(drive)
}
const actionsForShow=actions
requestAnimationFrame(boot)
