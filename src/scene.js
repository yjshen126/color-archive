// Seeded screen prints, drawn at 900 × 620.
export function printScene(canvas,n,p){
 const c=canvas.getContext('2d')
 let seed=812+n
 const r=()=> (seed=seed*16807%2147483647)/2147483647
 const grad=(a,b,...colors)=>{let g=c.createLinearGradient(0,a,0,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 const oval=(x,y,w,h,f,angle=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,angle,0,7);c.fill()}
 const path=(d,f)=>{c.fillStyle=f;c.fill(new Path2D(d))}
 const night=[1,5,8].includes(n)
 const ink=['#241c48','#102540','#52254e','#16477b','#082e38','#100d32','#39375a','#382d33','#121443','#733974'][n]
 box(0,0,900,620,grad(0,370,...(n===0?['#845396','#f57778','#ff9b61','#ffe49c']:night?[ink,p[2],p[1]]:[p[3],p[1],p[0]])))
 if(night)for(let i=0;i<120;i++)oval(r()*900,r()*290,2*r(),2,'#ffffffbd')
 if(n===1||n===8)for(let x=0;x<900;x+=2){
 const y=170+Math.sin(x/95)*64
 box(x,0,2,y,grad(0,y,'#58ffe000','#6affe264'))
 }
 const sun=n===0?565:470+100*Math.sin(n)
 oval(sun,246,116,116,'#ffecad30');oval(sun,246,94,94,'#fff5c8')
 for(let i=0;i<30;i++)oval(r()*900,70+r()*258,r()*150,1+r()*5,'#fff4d536',-.034)
 for(let j=0;j<3;j++){
 let d='M0 400'
 for(let x=0;x<=930;x+=15)d+='L'+x+' '+(295+j*31+Math.cos(x/85+n+j)*26+Math.sin(x/42)*9+r()*8)
 path(d+'V410H0Z',[p[1],p[2],p[3]][j])
 }
 if(n===5)for(let x=0;x<900;x+=38){
 const y=130+r()*190
 box(x,y,36,400-y,ink);for(let k=y+10;k<370;k+=11)if(r()>.4)box(x+6,k,24,3,p[0])
 }
 box(0,376,900,244,grad(376,620,n===0?'#ff996e':p[1],p[3]))
 for(let i=0;i<600;i++){
 const y=r()*245,x=r()*900
 box(x,376+y,5+r()*65,1+r()*4,Math.abs(x-sun+20)<r()*(80+y*.6)?'#fff4beaa':r()<.6?'#fff8dc38':ink+'29')
 }
 path('M900 285L840 302 825 322 780 336 757 372 665 402 900 411Z',p[3])
 path('M0 254L74 273 98 309 176 322 236 376 274 380 312 429 367 450 0 476Z',p[3])
 if(n===0||n===7){
 path('M146 336 L159 162H190L201 336Z','#ffebc3')
 path('M177 162H190L201 336H178Z','#ffb480')
 path('M153 249L156 211H194L196 249Z','#df463f')
 path('M149 158H199V170H149ZM155 155V126H193V155H186V132H162V155ZM146 124L174 102L202 124Z M168 279H177V296H168Z',ink)
 box(173,88,3,25,ink);box(103,303,125,36,'#fff2d5')
 path('M87 307L106 282H149V307ZM194 281H227L245 307H194Z','#c13e44')
 }
 path('M0 300L93 339 208 328 254 360 314 373 326 412 395 454 254 463 183 494 125 544 0 563Z',ink)
 path('M900 422Q764 470 727 529L587 570 443 620H900Z M0 479L260 555 451 620H0Z',ink)
 for(let i=0;i<8;i++){
 c.save();c.translate(305+r()*135,74+r()*124);c.rotate(r()-.5);c.scale(.5+r(),1)
 path('M-18 -6Q-6 -6 0 1Q5 -5 19 -4Q7 -2 0 6Q-5 0 -18 -6',ink);c.restore()
 }
 if([2,4,6,9].includes(n))for(let i=0;i<155;i++){
 const x=r()*900,y=610+r()*110-150*Math.pow((x-450)/450,2)
 if(n===4)oval(x,y,18,100,r()<.5?p[2]:ink,r()*2-1)
 else{
 for(let j=0;j<5;j++)oval(x+15*Math.cos(j*1.257),y+15*Math.sin(j*1.257),13,11,i%2?p[1]:p[0])
 oval(x,y,6,6,'#ffb551')
 }
 }
 if(n===3||n===8)for(let i=0;i<40;i++){
 const x=r()*900,y=r()*620,s=5+r()*54
 oval(x,y,s,s,'#ffffff39');oval(x-s*.4,y-s*.5,s*.28,s*.12,'#fffaffaa',-.6)
 }
 const image=c.getImageData(0,0,900,620)
 for(let i=0;i<image.data.length;i+=4){const noise=(r()-.5)*22;for(let j=0;j<3;j++)image.data[i+j]+=noise}
 c.putImageData(image,0,0)
}
