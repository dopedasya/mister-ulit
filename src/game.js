const $=s=>document.querySelector(s), modal=$('dialog'), road=$('#road')
const icons={
 volume:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 help:'M9 9a3 3 0 1 1 5 2.2q-2 1-2 3 M12 18v.1 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8z',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M7 12l3 3 7-7',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 15v2',
 beat:'M2 12h5l3-9 4 18 3-9h5',time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2'
}
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const songs=['Перший біток','Нічний двіж','Повний рознос'], bpm=[96,120,150], beats=[64,88,120]
function cover(i){
 const c=['#21f7de','#eb62ff','#ff712c'][i]
 let art=[
 '<g transform="rotate(-19 50 50)"><rect x="10" y="24" width="80" height="54" rx="5" stroke="white" stroke-width="2"/><rect x="16" y="30" width="68" height="32" rx="3" fill="'+c+'"/><path d="M17 35h66M17 39h66" stroke="#112432" stroke-width="2"/><rect x="25" y="44" width="50" height="14" rx="7"/><circle cx="33" cy="51" r="5" fill="white"/><circle cx="67" cy="51" r="5" fill="white"/><path d="M25 77l4-11h42l4 11" stroke="'+c+'"/></g>',
 '<circle cx="53" cy="42" r="29" fill="#ffd1fa"/>'+Array.from({length:13},(_,j)=>'<rect x="'+(j*8)+'" y="'+(22+(j*37)%24+Math.sin(j/4)*32)+'" width="9" height="90"/>').join('')+'<path stroke="#fe77ff" stroke-width="3" stroke-dasharray="3 4" d="M5 42v54M14 58v40M22 68v32M78 52v44M91 34v64M65 70v30"/><path d="M48 100l10-35-3 35" fill="white"/>',
 '<path d="M50 4L18 60h24L29 99 89 34H63L81 4Z" stroke="#190e16" stroke-width="7" fill="#fff444"/><path d="M56 10L30 53h21L42 78 76 40H55L67 10" fill="white"/>'
 ][i]
 return '<svg viewBox="0 0 100 100"><defs><linearGradient id="g'+i+'" x2=".5" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="#111329"/></linearGradient></defs><rect width="100" height="100" fill="url(#g'+i+')"/><g fill="#090e1d">'+Array.from({length:22},(_,j)=>'<path opacity=".6" d="M50 50L-32 -3L-25 8Z" transform="rotate('+j*16.36+' 50 50)"/>').join('')+art+'</g></svg>'
}
let level=0,best=[0,0,0],silent=false,mode='menu'
try{best=JSON.parse(localStorage.ulitRecords)||best}catch{}
function menu(){
 mode='menu';modal.close();document.body.className='';$('main').hidden=false;$('#stage').hidden=true;$('#shout').hidden=true
 $('#help').innerHTML=icon('help');$('#help').ariaLabel='Шо тут робить?'
 $('#list').innerHTML=songs.map((name,i)=>{
 let locked=i>0&&best[i-1]<70, selected=i===level
 return '<button class="track '+(selected?'selected':'')+'" '+(locked?'disabled':'')+' aria-pressed="'+selected+'"><div class="cover">'+cover(i)+'</div><div class="desc"><div class="tag">ЛЕВЕЛ 0'+(i+1)+(best[i]?' • '+best[i]+'%':'')+'</div><div class="name">'+name+'</div><div class="meta">'+icon('beat')+bpm[i]+' BPM <i></i>'+icon('time')+'0:'+Math.round(beats[i]*60/bpm[i])+'</div></div><div class="state">'+icon(locked?'lock':selected?'check':'play')+'</div></button>'
 }).join('')
 document.querySelectorAll('.track').forEach((el,i)=>el.onclick=()=>{level=i;menu()})
 $('#start').innerHTML=icon('play')+'Погнали!'
}
function popup(title,copy,label,action,back=true){
 modal.innerHTML='<h2>'+title+'</h2><p>'+copy+'</p><button class="go">'+label+'</button>'+(back?'<button class="back">Назад до левелів</button>':'')
 $('dialog .go').onclick=()=>{modal.close();action()}
 if(back)$('.back').onclick=()=>{stop();menu()}
 modal.showModal()
}
let ctx,out,voices,noise,beat,zero,chart,end,next,score,hits,combo,record,frame,voice,until
function sound(){ $('#sound').innerHTML=icon(silent?'mute':'volume');if(out)out.gain.value=silent?0:.68 }
$('#sound').onclick=()=>{silent=!silent;sound()}
function init(){
 ctx=new AudioContext({latencyHint:'interactive'});out=ctx.createGain();out.connect(ctx.destination)
 noise=ctx.createBuffer(1,ctx.sampleRate*.2,ctx.sampleRate)
 let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 voices=Promise.all(['V.wav','R.wav','D.wav'].map(s=>ctx.decodeAudioData(Uint8Array.from(atob(s.split(',')[1]),x=>x.charCodeAt(0)).buffer)))
}
function synth(t,f,d,v,type='sine',slide){
 let o=f?ctx.createOscillator():ctx.createBufferSource(),g=ctx.createGain()
 if(f){o.type=type;o.frequency.value=f;if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d)}
 else o.buffer=noise
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(out);o.start(t);o.stop(t+d)
}
function music(n){
 let t=zero+n*beat/2
 if(n<0){if(n%2===0)synth(t,700,.09,.22);return}
 let root=[0,-4,3,-2][(Math.floor(n/8)+level)%4],hz=55*2**((root+level*2)/12)
 if(n%2===0){synth(t,165,.24,.76,'sine',39);synth(t+.045,hz,beat*.84,.33,'triangle')}
 if(n%4===2){synth(t,0,.17,.24);synth(t,182,.13,.3,'sine',115)}
 synth(t,0,.046,n%2?.11:.045)
 if(n%8===0)for(let k of [0,7,15])synth(t,hz*4*2**(k/12),beat*3,.059,'triangle')
 let note=[0,7,12,15,10,7,3,7,12,15,19,12,10,7,3,0][(n+level*3)%16]
 if(n%2===0||level||n%8===7)synth(t,hz*8*2**(note/12),beat*.79,.12,'triangle')
}
const lanes=Array.from('DFJK',(k,i)=>{
 let el=document.createElement('div');el.className='lane';el.innerHTML='<div class="key">'+k+'</div>';road.append(el);return el
})
let samples
async function start(){
 if(mode==='loading')return
 mode='loading';if(!ctx)init()
 await ctx.resume();samples=await voices;sound()
 beat=60/bpm[level];chart=[];score=hits=combo=record=0;until=-Infinity
 road.querySelectorAll('.note').forEach(e=>e.remove())
 for(let n=0;n<beats[level]*2;n++){
 let pos=n%16
 if(pos>=12 || (n%2 && !(level===1&&pos===7||level===2&&[3,7,9].includes(pos))))continue
 let lane=[0,1,2,3,2,1,3,2,1,0,2,3][(chart.length+Math.floor(n/16)*2)%12]
 chart.push({lane,t:n*beat/2,call:pos===10?(Math.floor(n/16)%2?2:1):0})
 }
 zero=ctx.currentTime+4*beat+.1;end=beats[level]*beat;next=-8
 $('main').hidden=true;$('#stage').hidden=false;document.body.className='play'
 $('#help').innerHTML=icon('pause');$('#help').ariaLabel='Пауза';$('#song').textContent=songs[level];$('#judge').textContent='';$('#judge').style.color='var(--y)'
 mode='playing';tick()
}
const hero=$('#hero')
function mouth(frame){
 if(hero.dataset.mouth!==String(frame))hero.dataset.mouth=frame
}
function speak(){
 if(!voice || ctx.currentTime>=voice.ends || silent)return mouth(0)
 // Read a short window of the voice alone at the current playback speed.
 const age=ctx.currentTime-voice.began
 const buf=voice.buffer, data=buf.getChannelData(0)
 const center=Math.floor(age*voice.playbackRate.value*buf.sampleRate)
 const radius=Math.round(.018*buf.sampleRate)
 let energy=0
 for(let i=Math.max(0,center-radius);i<Math.min(data.length,center+radius);i+=4)energy+=data[i]*data[i]
 const rms=Math.sqrt(energy*2/radius)
 const opening=Math.min(1,age/.065,(voice.ends-ctx.currentTime)/.08)
 const threshold=(voice.call===1 ? .69 : .34)-(hero.dataset.mouth==='2' ? .055 : 0)
 mouth(rms<.09?0:rms*opening>threshold?2:1)
}
function tick(){
 speak()
 let t=ctx.currentTime-zero
 while(next<beats[level]*2&&next*beat/2<t+.16)music(next++)
 for(let a of chart){
 if(a.done)continue
 let dt=a.t-t
 if(dt>beat*3.5)break
 if(dt<-.16){a.done=true;a.el?.remove();combo=0;feedback('Мимо!',false);continue}
 if(!a.el){a.el=document.createElement('div');a.el.className='note'+(a.lane%2?' alt':'');a.el.style.left=(2+25*a.lane)+'%';road.append(a.el)}
 a.el.style.top=(84-dt*28/beat)+'%'
 }
 if(t<0&&until<t)$('#judge').textContent=Math.ceil(-t/beat)>4?'':Math.ceil(-t/beat)
 else if(until<t)$('#judge').textContent=''
 if(!voice||ctx.currentTime>voice.ends)$('#shout').hidden=true
 $('#points').textContent=String(score).padStart(6,'0');$('#combo').textContent='КОМБО × '+combo;$('progress').value=Math.max(0,t/end)
 if(t>=end){finish();return}
 frame=requestAnimationFrame(tick)
}
function feedback(word,ok){
 let el=$('#judge');el.textContent=word;el.style.color=ok?'var(--y)':'#ff777e';until=ctx.currentTime-zero+.26
 el.animate([{scale:1.13},{scale:1}],{duration:120})
}
function hit(i){
 if(mode!=='playing')return
 let t=ctx.currentTime-zero
 lanes[i].animate([{background:'#42ffe677'},{background:'transparent'}],180)
 let a=chart.find(a=>!a.done&&a.lane===i&&Math.abs(t-a.t)<=.16)
 if(!a){combo=0;feedback('Мимо!',false);return}
 a.done=true;a.el?.remove();hits++;record=Math.max(record,++combo)
 let perfect=Math.abs(t-a.t)<.08
 score+=(perfect?100:65)+Math.min(combo,30)*2;feedback(perfect?'Чотко!':'Нормас!',true)
 synth(ctx.currentTime,660+i*110,.11,.14)
 if(voice&&voice.ends>ctx.currentTime){
  voice.volume.gain.setTargetAtTime(0,ctx.currentTime,.006)
  voice.stop(ctx.currentTime+.03)
 }
 voice=ctx.createBufferSource();voice.buffer=samples[a.call];voice.playbackRate.value=a.call?(level===2?1.17:1):1.12
 let gain=ctx.createGain();voice.volume=gain;gain.gain.value=.46;voice.connect(gain);gain.connect(out)
 voice.began=ctx.currentTime;voice.call=a.call;voice.start(voice.began);voice.ends=voice.began+voice.buffer.duration/voice.playbackRate.value
 let el=$('#shout');el.hidden=false;el.textContent=['ААААА!','МІСТЕР УЛИТ!','ДЖАААВААА!'][a.call]
 el.animate([{opacity:0,scale:.6},{opacity:1,scale:1.08},{scale:1}],150)
 $('#hero').animate([{filter:'brightness(1.4)'},{filter:'brightness(1)'}],190)
}
function stop(){mouth(0);cancelAnimationFrame(frame);if(!ctx)return;out.disconnect();ctx.close();ctx=null;out=null;voice=null;$('#shout').hidden=true}
function finish(){
 stop();mode='result'
 let pct=Math.floor(100*hits/chart.length),pass=pct>=70,advance=pass&&level<2
 best[level]=Math.max(best[level],pct);try{localStorage.ulitRecords=JSON.stringify(best)}catch{}
 popup(pass?(advance?'Єсть! Левел твій!':'Всьо, ти легенда!'):'Шо, ще разок?',score+' балів · Макс. комбо × '+record+'<br>Влучань '+hits+' з '+chart.length+' ('+pct+'%)'+(pass?'':'<br>Шоб пройти, нада хоча б 70%'),advance?'Далі погнали!':'Давай ще!',()=>{if(advance)level++;start()})
}
function pause(){
 if(mode!=='playing')return
 mode='paused';mouth(0);cancelAnimationFrame(frame);ctx.suspend()
 popup('Біт на паузі','Як блок доїде до кнопки внизу, жми D, F, J, K або тицяй по доріжці.','Їдем далі!',()=>{mode='playing';const active=ctx;active.resume().then(()=>{if(ctx===active&&mode==='playing')tick()}).catch(err=>{if(ctx===active)console.error(err)})})
}
$('#help').onclick=()=>mode==='menu'?popup('Шо тут робить?','Як блок наїде на кнопку внизу, жми D, F, J або K. Можна й мишкою чи пальцем тицять по тій самій доріжці.<br><br>Шоб пройти левел, нада влучить хоча б у 70% блоків. Пауза — на пробіл.','Всьо ясно!',()=>{},false):pause()
$('#start').onclick=start
modal.oncancel=e=>{e.preventDefault();if(mode==='result')menu();else $('dialog .go').click()}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
document.onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='Space'&&['playing','paused'].includes(mode)){e.preventDefault();mode==='paused'?$('dialog .go').click():pause();return}
 if(mode!=='playing')return
 if(e.code==='Escape'){e.preventDefault();pause()}
 let i=['KeyD','KeyF','KeyJ','KeyK'].indexOf(e.code);if(i>=0)hit(i)
}
road.onpointerdown=e=>{e.preventDefault();let r=road.getBoundingClientRect();hit(Math.min(3,Math.floor((e.clientX-r.left)*4/r.width)))}
sound();menu()
