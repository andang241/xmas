const $=s=>document.querySelector(s)
const panels=document.querySelectorAll('section,form')
let revealTimer
function show(step){
 clearTimeout(revealTimer)
 $('#replay').hidden=true
 resetGame()
 stopParty()
 document.body.classList.toggle("booked",step===2)
 panels.forEach((p,i)=>p.hidden=i!==step)
 document.querySelectorAll('footer i').forEach((el,i)=>el.classList.toggle('on',step===i))
 $('footer').ariaLabel='Bước '+(step+1)+' trên 3'
 const title=panels[step].querySelector('h1')
 title.tabIndex=-1
 title.focus()
}
for(let i=0;i<38;i++){
 const f=document.createElement('span')
 f.className='flake'
 f.style.left=Math.random()*98+'%'
 f.style.animationDuration=4+Math.random()*10+'s'
 f.style.animationDelay=-Math.random()*14+'s'
 f.textContent=i%6?'•':'❄'
 f.style.fontSize=(7+Math.random()*14)+'px'
 f.setAttribute('aria-hidden',true)
 $('#sky').after(f)
}
const [day,time]=document.querySelectorAll('input')
const now=new Date(),iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
day.min=iso(now)
day.value=iso(new Date(now.getFullYear()+(now.getMonth()===11&&now.getDate()>24?1:0),11,24))
$('#edit').onclick=()=>show(1)
$('#yes').onclick=async()=>{
 const card=$('main'), question=$('#question')
 if(card.inert)return
 resetGame()
 card.inert=true
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const phrase=$('.phrase'), title=$('form h1')
 const animate=(el,frames,duration)=>reduced?Promise.resolve():
   el.animate(frames,{duration,easing:'ease-in-out'}).finished
 await animate(card,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.72,.08)'}],320)
 card.style.visibility='hidden'
 show(1)
 question.hidden=false
 const zoom=getComputedStyle(phrase).transform
 const glow=getComputedStyle(phrase).textShadow
 await animate(phrase,[{opacity:0,transform:'scale(.65)'},{opacity:1,transform:zoom}],320)
 if(!reduced)await phrase.animate([
  {translate:'0 0',rotate:'0deg'},
  {translate:'0 -9px',rotate:'-2.6deg'},
  {translate:'0 0',rotate:'0deg'},
  {translate:'0 -7px',rotate:'2.6deg'},
  {translate:'0 0',rotate:'0deg'}
 ],{duration:850,iterations:1,easing:'ease-in-out'}).finished

 // Align the floating words with the heading before handing off to the form.
 const from=phrase.getBoundingClientRect(),to=title.getBoundingClientRect()
 const dx=to.left+to.width/2-from.left-from.width/2
 const dy=to.top+to.height/2-from.top-from.height/2
 const origin=to.top+to.height/2-card.getBoundingClientRect().top
 question.classList.add('opening')
 title.style.visibility='hidden'
 card.style.visibility=''
 await Promise.all([
  animate(question,[{backgroundColor:'#0d213d73'},{backgroundColor:'transparent'}],470),
  animate(phrase,[
   {transform:zoom,color:'#ffedbc',textShadow:glow},
   {transform:'translate('+dx+'px,'+dy+'px)',color:'#a01e32',textShadow:'none'}
  ],470),
  animate(card,[
   {clipPath:'ellipse(0% 0% at 50% '+origin+'px)'},
   {clipPath:'ellipse(80% 100% at 50% '+origin+'px)'}
  ],470)
 ])
 question.hidden=true
 question.classList.remove('opening')
 title.style.visibility=''
 card.inert=false
 $('form h1').focus({preventScroll:true})
}
$('#back').onclick=()=>show(0)
const noBtn=$('#no')
const hint=$('#hint'),yes=$('#yes')
const messages=['?????????????', 'Nút này có ấn được đâu', 'Chọn cái khác điiiii', 'Sao cố chấp thế nhỉ :)']
const faces=[
 ['#ffbd68','#e58a43','M29 40l12 6m18 0 12-6M36 47v4m28-4v4M43 64q7-10 14 0'],
 ['#fff9ea','#efc5a8','M29 44l11 5-11 3m42-8-11 5 11 3M43 60q7-7 14 0v6H43Z'],
 ['#bfced8','#859bb3','M28 45h13m18 0h13M36 46v6m28-6v6M45 62l5-3 5 3'],
 ['#f7ceaa','#b77553','M29 40l11 4m20 0 11-4M30 50q6-5 11 0m18 0q6-5 11 0M42 61q4 4 8-2 4 6 8 2']
]
const reaction=$('#reaction')
let turns=0,previousFace=-1,hintTimer
function clearReaction(){
 hint.textContent=''
 reaction.style.visibility='hidden'
}
function resetGame(){
 clearTimeout(hintTimer)
 for(const el of [noBtn,reaction,hint])el.getAnimations().forEach(a=>a.cancel())
 noBtn.className=''
 noBtn.removeAttribute('style')
 clearReaction()
 reaction.hidden=true
 turns=0
}
addEventListener('resize',resetGame)
function burst(el){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const r=el.getBoundingClientRect()
 for(let i=0;i<11;i++){
 const f=document.createElement('span')
 f.textContent=i%2?'♥':'✦'
 f.style.cssText='pointer-events:none;position:fixed;z-index:6;color:'+(i%2?'#ef3857':'#fbb531')+';left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px'
 document.body.append(f)
 f.animate([{},{transform:'translate('+(Math.random()-.5)*225+'px,'+(-40-Math.random()*137)+'px) scale(1.6)',opacity:0}],750+Math.random()*500).onfinish=()=>f.remove()
 }
}
$('#pair').onclick=()=>burst($('#pair'))
function react(){
 const choices=faces.filter((_,i)=>i!==previousFace)
 const face=choices[Math.floor(Math.random()*choices.length)]
 previousFace=faces.indexOf(face)
 reaction.style.setProperty('--fur',face[0])
 reaction.style.setProperty('--stripe',face[1])
 $('#face').innerHTML='<path stroke-width="4" d="'+face[2]+'"/>'
 reaction.style.visibility='visible'
 hint.textContent=messages[turns++%messages.length]
 clearTimeout(hintTimer)
 hintTimer=setTimeout(clearReaction,3200)
 if(quiet.matches)return
 for(const el of [reaction,hint])el.getAnimations().forEach(a=>a.cancel())
 reaction.animate([
  {transform:'translateY(8px) scale(.45) rotate(-15deg)',opacity:0},
  {transform:'translateY(-5px) scale(1.12) rotate(8deg)',opacity:1,offset:.46},
  {transform:'rotate(-5deg)',offset:.75},
  {transform:'none'}
 ],{duration:480,easing:'ease-out'})
 hint.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'})
}
function dodge(){
 const old=noBtn.getBoundingClientRect()
 noBtn.getAnimations().forEach(a=>a.cancel())
 noBtn.className='run'
 reaction.hidden=false
 react()
 const {width:w,height:h}=noBtn.getBoundingClientRect()
 const avoid=[yes,reaction,$('#music'),hint,$('h1'),$('section p')].map(el=>el.getBoundingClientRect())
 const card=$('main').getBoundingClientRect()
 const spots=[]
 for(let y=12;y<=innerHeight-h-12;y+=18){
  for(let x=12;x<=innerWidth-w-12;x+=24){
   if(avoid.some(r=>x<r.right+8&&x+w>r.left-8&&y<r.bottom+8&&y+h>r.top-8))continue
   const distance=Math.hypot(x-old.left,y-old.top)
   const outside=x+w<card.left-8||x>card.right+8||y+h<card.top-8||y>card.bottom+8
   spots.push({x,y,distance,outside})
  }
 }
 const far=spots.filter(p=>p.distance>Math.min(165,innerWidth*.42))
 const free=far.filter(p=>p.outside)
 const pool=free.length?free:far.length?far:spots
 const {x,y}=pool[Math.floor(Math.random()*pool.length)]||{x:12,y:12}
 noBtn.style.left=x+'px'
 noBtn.style.top=y+'px'
 if(quiet.matches)return
 const dx=old.left-x,dy=old.top-y
 noBtn.animate([
  {transform:'translate('+dx+'px,'+dy+'px)'},
  {transform:'translate('+dx*.38+'px,'+(dy*.38-12)+'px) rotate('+(dx>0?-7:7)+'deg)',offset:.56},
  {transform:'none'}
 ],{duration:Math.min(540,315+Math.hypot(dx,dy)*.22),easing:'cubic-bezier(.22,.68,.32,1)'})
}
noBtn.onclick=dodge
const booking=$('form')
const submitButton=booking.querySelector('.primary')
const sendStatus=$('#sendStatus')
const instructions=sendStatus.textContent
function resetStatus(){
 time.setCustomValidity('')
 sendStatus.textContent=instructions
 sendStatus.classList.remove('error')
}
day.oninput=time.oninput=resetStatus
booking.onsubmit=async e=>{
 e.preventDefault()
 if(submitButton.disabled)return
 const when=new Date(day.value+'T'+time.value)
 if(when<=new Date()){time.setCustomValidity('Em chọn giờ hẹn sắp tới nhé!');time.reportValidity();return}
 const data=new FormData(booking)
 const controls=[day,time,$('#back'),submitButton]
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),15000)
 resetStatus()
 controls.forEach(control=>control.disabled=true)
 submitButton.textContent='Đang gửi…'
 try{
  const response=await fetch(booking.action,{
   method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal
  })
  if(!response.ok)throw new Error('Submission rejected')
  const result=await response.json()
  if(result.ok===false || result.errors?.length)throw new Error('Submission failed')
 }catch{
  sendStatus.classList.add('error')
  sendStatus.textContent='Chưa xác nhận được lịch. Em thử lại hoặc nhắn anh nhé!'
  return
 }finally{
  clearTimeout(timeout)
  controls.forEach(control=>control.disabled=false)
  submitButton.textContent='Chốt lịch hẹn'
 }
 $('#result').textContent=time.value+'  ·  '+when.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'})
 $('#copy').textContent='Sao chép lời hẹn'
 show(2)
 revealTimer=setTimeout(reveal,3000)
 celebrate()
}
$('#copy').onclick=async()=>{
 const message='Mình có hẹn rồi! Anh đón em lúc '+time.value+' ngày '+new Date(day.value+'T'+time.value).toLocaleDateString('vi-VN')+' nhé ❤️'
 try{await navigator.clipboard.writeText(message);$('#copy').textContent='Đã sao chép!'}
 catch{window.prompt('Sao chép lời hẹn', message)}
}
let audio,timer
const music=$('#music')
music.onclick=()=>{
 if(timer){clearInterval(timer);timer=null;audio.close()}
 else{
 audio=new AudioContext()
 const tune='eee eee egcde   ffff feeee ddedg  ',notes={c:523,d:587,e:659,f:698,g:784}
 let i=0
 function play(){
 const hz=notes[tune[i++%tune.length]]
 if(!hz)return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.frequency.value=hz;o.connect(g).connect(audio.destination)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.09,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.65)
 o.start();o.stop(t+.66)
 }
 play();timer=setInterval(play,285)
 }
 music.setAttribute('aria-pressed',String(!!timer));music.ariaLabel=timer?'Tắt nhạc':'Bật nhạc'
}


const invitationCard=$('main'), surprise=$('#surprise'), globe=$('#globe')
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const drift=$('.drift')
for(let i=0;i<64;i++){
 const dot=document.createElement('i')
 dot.style.left=Math.random()*100+'%'
 dot.style.animationDuration=3+Math.random()*5+'s'
 dot.style.animationDelay=-Math.random()*8+'s'
 dot.style.width=2+Math.random()*5+'px'
 drift.append(dot)
}
function reveal(){
 stopParty()
 $('#engraving').textContent=$('#result').textContent
 invitationCard.hidden=true
 surprise.hidden=false
 globe.focus({preventScroll:true})
 if(!quiet.matches){
  globe.animate([
   {transform:'scale(.28) rotate(-12deg)',opacity:0},
   {transform:'scale(1.05) rotate(3deg)',opacity:1,offset:.7},
   {transform:'none'}
  ],{duration:780,easing:'ease-out'})
  burst(globe)
 }
}
globe.onclick=()=>{
 if(quiet.matches)return
 globe.animate([{rotate:'0deg'},{rotate:'-7deg'},{rotate:'6deg'},{rotate:'-3deg'},{rotate:'0deg'}],{duration:540})
 burst(globe)
 for(const flake of drift.children){
  flake.animate([{translate:'0 0'},{translate:(Math.random()-.5)*100+'px -85px'},{translate:'0 0'}],
   {duration:900+Math.random()*700,easing:'ease-in-out'})
 }
}
$('#returnSchedule').onclick=()=>{
 surprise.hidden=true
 invitationCard.hidden=false
 $('#replay').hidden=false
 $('#final h1').focus({preventScroll:true})
}
$('#replay').onclick=reveal

// Uniform cubic B-spline: position, velocity and acceleration stay continuous
// through the turns. The last repeated points bring the letter to rest.
function flightFrames(seconds){
 const width=innerWidth,height=innerHeight
 const lens=Math.max(740,Math.min(width,height)*1.2)
 const span=Math.min(width,height*1.95)
 const lift=Math.min(height,width*1.55)
 // Screen composition and camera distance at the control points.
 // Convert to world coordinates before interpolating so distant passes slow down.
 const clearance=Math.min(1,width/height*.32+.67)
 const path=[
  [-1.40,-.52,.85],[-1.02,-.29,.87],[-.30,.14,1.02],
  [.082,.18,1.29],[.30,-.012,1.75],[.275,-.32,2.35],
  [.025,-.257,2.85],[-.17,-.008,2.64],[-.31,.03,2.08],
  [-.202,-.183,1.67],[.003,-.093,1.33],[.088,.077,1.13],
  [.018,.024,.98],[-.008,-.009,.99],[0,0,1],[0,0,1],[0,0,1]
 ].map(([x,y,d],i)=>{
  // Enter from offscreen, then leave room for the corners on narrow screens.
  const reach=i<2?width:span*clearance
  return [x*reach*d,y*lift*d,lens*(1-d)]
 })
 function point(t){
  const u=t*(path.length-3),i=Math.min(Math.floor(u),path.length-4),s=u-i
  const weights=[(1-s)**3,4-6*s*s+3*s**3,1+3*s+3*s*s-3*s**3,s**3]
  return [0,1,2].map(axis=>weights.reduce((v,w,k)=>v+w*path[i+k][axis],0)/6)
 }
 const frames=[],count=Math.round(seconds*60),dt=seconds/count
 const tilt=[-18,-21,13],spin=[0,0,0]
 let prev=point(0)
 for(let n=0;n<=count;n++){
  const t=n/count,now=point(t),[x,y,z]=now
  const [vx,vy,vz]=now.map((v,k)=>(v-prev[k])/dt/lens)
  prev=now
  const fade=Math.min(1,(1-t)*6)
  const gust=Math.sin(2*Math.PI*(3.8*t+.22*Math.sin(5*t)))
  const target=[
   28*Math.tanh(vy-.63*vz)+5*gust,
   -32*Math.tanh(.9*vx)+3*gust,
   19*Math.tanh(.94*vx+.5*vy)+3*Math.sin(t*31)
  ]
  // Damped angular response lets the paper bank and recover after each gust.
  for(let k=0;k<3;k++){
   spin[k]+=((target[k]*fade-tilt[k])*175-spin[k]*20)*dt
   tilt[k]+=spin[k]*dt
  }
  const [pitch,yaw,roll]=tilt.map(v=>v*fade)
  frames.push('perspective('+lens+'px) translate3d('+x+'px,'+y+'px,'+z+'px) '+
   'rotateZ('+roll+'deg) rotateX('+pitch+'deg) rotateY('+yaw+'deg)')
 }
 return frames
}

function flyLetter(){
 const seconds=parseFloat(getComputedStyle(document.body).getPropertyValue('--flight'))
 const flight=seconds*1000
 const frames=flightFrames(seconds)
 // Share a start time with the flap and card, even after a slow page load.
 const introAnimations=document.getAnimations().filter(a=>
  ['release','openLid','innerLid','unfold','tabbyBlink'].includes(a.animationName))
 const clock=document.timeline.currentTime
 if(clock!=null)introAnimations.forEach(a=>a.startTime=clock)
 for(const part of document.querySelectorAll('.mail')){
  const motion=part.animate({transform:frames},{duration:flight,fill:'backwards'})
  if(clock!=null)motion.startTime=clock
 }
}

if(document.body.classList.contains('delivering')){
 invitationCard.inert=true
 flyLetter()
 function finishIntro(){
  if(!document.body.classList.contains("delivering"))return
  document.body.classList.remove('delivering')
  invitationCard.inert=false
  document.removeEventListener('keydown',skipOnEscape)
 }
 function skipOnEscape(event){
  if(event.key==='Escape')finishIntro()
 }
 document.addEventListener('keydown',skipOnEscape)
 invitationCard.addEventListener('animationend',event=>{
  if(event.animationName==='unfold')finishIntro()
 })
 setTimeout(finishIntro,7300)
}
