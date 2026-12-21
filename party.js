const party=document.querySelector('#party')
const pen=party.getContext('2d')
let frameId,hop
function stopParty(){
 cancelAnimationFrame(frameId)
 hop?.cancel()
 party.hidden=true
}
function celebrate(){
 stopParty()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 hop=document.querySelector('#pair img').animate([
  {transform:'translateY(0)'},{transform:'translateY(-20px) rotate(-5deg)'},
  {transform:'scale(1.08,.94)'},{transform:'translateY(-11px) rotate(4deg)'},{transform:'none'}
 ],{duration:950,easing:'ease-out'})
 const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2)
 party.width=w*d
 party.height=h*d
 party.hidden=false
 pen.scale(d,d)
 const colors=['#ff405b','#ffad36','#ffe68f','#ff709f','#49d8b1','#fff5ce']
 const start=performance.now()
 const sparks=[]
 // Angles sample either a heart outline or a circular shell.
 function shell(delay,x,y,r,heart,color){
  for(let i=0;i<88;i++){
   const a=i*Math.PI/44
   const dx=heart?Math.sin(a)**3:Math.cos(a)
   const dy=heart?(-13*Math.cos(a)+5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a))/16:Math.sin(a)
   const distance=r*(heart?.99+Math.random()*.04:.5+Math.random()*.6)
   sparks.push({delay,x:x*w,y:y*h,dx:dx*distance,dy:dy*distance,color:i%5?color:'#fff7b3'})
  }
 }
 const r=Math.min(w*.19,h*.18)
 shell(0,.18,.32,r,false,colors[1])
 shell(180,.82,.26,r,false,colors[4])
 shell(640,.5,.22,r,true,colors[0])
 shell(1350,.17,.52,r*.8,true,colors[3])
 shell(1550,.83,.45,r*.8,true,colors[0])
 shell(2250,.5,.21,r,true,colors[0])
 const confetti=Array.from({length:135},(_,i)=>({
  x:Math.random()*w,y:-Math.random()*h*.85,speed:.26+Math.random()*.22,
  angle:Math.random()*6,color:colors[i%colors.length]
 }))
 function paint(now){
  const ms=now-start
  pen.clearRect(0,0,w,h)
  for(const p of sparks){
   const t=(ms-p.delay)/1350
   if(t<0||t>1)continue
   const k=1-(1-t)**4
   const x=p.x+k*p.dx,y=p.y+k*p.dy+54*t*t
   pen.globalAlpha=Math.min(1,(1-t)*2)
   pen.strokeStyle=p.color
   pen.lineWidth=3
   pen.lineCap='round'
   pen.beginPath()
   pen.moveTo(x,y)
   pen.lineTo(x-p.dx*.17*(1-k),y-p.dy*.17*(1-k)-2)
   pen.stroke()
  }
  const t=ms/1000
  pen.globalAlpha=Math.min(1,Math.max(0,5-t))
  for(const p of confetti){
   const y=p.y+t*h*p.speed
   if(y<0||y>h)continue
   pen.save()
   pen.translate(p.x+35*Math.sin(4*t+p.angle),y)
   pen.rotate(p.angle+3*t)
   pen.fillStyle=p.color
   pen.fillRect(-3,-5,6*Math.cos(8*t+p.angle),10)
   pen.restore()
  }
  if(ms<5000)frameId=requestAnimationFrame(paint)
  else stopParty()
 }
 frameId=requestAnimationFrame(paint)
}
