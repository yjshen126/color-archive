const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function hsv(hue, saturation, brightness) {
  const s = saturation / 100;
  const v = brightness / 100;
  return [5, 3, 1].map(offset => {
    const k = (offset + hue / 60) % 6;
    return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))));
  });
}

function hex(rgb) {
  return "#" + rgb.map(value => value.toString(16).padStart(2, "0")).join("");
}

function lab(rgb) {
  const [r, g, b] = rgb.map(channel => {
    const value = channel / 255;
    return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
  });
  const curve = value => value > .008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116;
  const x = curve((.4124564 * r + .3575761 * g + .1804375 * b) / .95047);
  const y = curve(.2126729 * r + .7151522 * g + .072175 * b);
  const z = curve((.0193339 * r + .119192 * g + .9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

export {hsv,hex}
export const chapters=['天生眼力','色彩记忆','人眼取色器','绝对色感'],sizes=[3,2,2,3],starts=[0,3,5,7]
export const themes=[
 ['落日海岸',[16,351,286,32,322],76,94,'ff9963 ff6557 b473be 663f82'],
 ['冰岛极光',[167,202,260,183,232],64,88,'99fbe2 4fdac2 5582e1 503aab'],
 ['樱花季节',[343,318,273,32,357],42,97,'fff2c6 ffb4c8 d3a2ed 995894'],
 ['夏日汽水',[201,52,161,190,223],77,97,'ffed79 83f8d7 4aa7ff 2c64b5'],
 ['热带雨林',[139,92,165,113,177],72,78,'c4ee76 5cc876 128d75 13424f'],
 ['午夜霓虹',[285,224,329,251,189],82,91,'ff57bd c463ff 4366ff 251442'],
 ['莫奈花园',[105,267,183,334,50],38,84,'ffe6b1 e7aad2 88baa5 716dab'],
 ['复古胶片',[25,8,66,41,353],59,76,'ffc878 d48250 9c5245 5f6935'],
 ['深海梦境',[215,183,249,199,228],73,70,'6becdf 369bce 424ab4 162550'],
 ['甜品工坊',[12,172,308,44,252],45,96,'ffd2a0 ff9dae 99ded8 b493ec']
].map(([name,h,s,v,colors])=>({name,h,s,v,colors:colors.split(' ').map(c=>'#'+c)}))
export const fmt=n=>Math.round(n*10)/10
const rand=n=>Math.floor(Math.random()*n)
const wrap=h=>(h+360)%360
const g=c=>Math.sqrt(c**7/(c**7+25**7))
// CIEDE2000, D65, kL=kC=kH=1
export function delta(p,q){
 const [l,a,b]=lab(p),[m,u,v]=lab(q),rad=Math.PI/180
 const scale=1+.5*(1-g((Math.hypot(a,b)+Math.hypot(u,v))/2))
 const c=Math.hypot(a*scale,b),d=Math.hypot(u*scale,v),C=(c+d)/2
 const h=wrap(Math.atan2(b,a*scale)/rad),k=wrap(Math.atan2(v,u*scale)/rad)
 const dh=c*d?Math.abs(k-h)<=180?k-h:k-h+(k>h?-360:360):0
 const H=c*d?(k+h+(Math.abs(k-h)<=180?0:k+h<360?360:-360))/2:k+h
 const cos=x=>Math.cos(x*rad)
 const t=1-.17*cos(H-30)+.24*cos(2*H)+.32*cos(3*H+6)-.20*cos(4*H-63)
 const L=((l+m)/2-50)**2
 const x=(m-l)/(1+.015*L/Math.sqrt(20+L)),y=(d-c)/(1+.045*C),z=2*Math.sqrt(c*d)*Math.sin(dh*rad/2)/(1+.015*C*t)
 return Math.sqrt(x*x+y*y+z*z-2*g(C)*Math.sin(rad*60*Math.exp(-(((H-275)/25)**2)))*y*z)
}
export function points(ch,d){
 const xs=[1,3,5,8,12,18,25,35,50,70,100],ys=ch===3?[100,99,97,95,92,87,81,73,62,45,15]:[100,98,96,93,89,83,76,68,58,40,15]
 if(d<=1)return 100
 const i=xs.findIndex(x=>x>=d)
 return i<0?15:Math.min(99.9,fmt(ys[i-1]+(ys[i]-ys[i-1])*(d-xs[i-1])/(xs[i]-xs[i-1])))
}
export function nextTheme(history){
 const ids=themes.map((_,i)=>i).filter(i=>!history.includes(i))
 return ids.length?ids[rand(ids.length)]:(history.at(-1)+1+rand(9))%10
}
function near(color,target,d,used){
 let best,err=Infinity
 for(let i=0;i<360;i++){
   const range=Math.ceil(d*1.7+6)
   const rgb=hsv(wrap(target[0]+rand(range*2+1)-range),clamp(target[1]+rand(range*2+1)-range,12,100),clamp(target[2]+rand(range*2+1)-range,30,100))
   const cost=Math.abs(delta(color,rgb)-d)+used.reduce((sum,x)=>sum+Math.max(0,4-delta(x,rgb)),0)
   if(cost<err){best=rgb;err=cost}
   if(cost<.55)break
 }
 return best
}
export function question(theme,i,level=0,prior=[]){
 const t=themes[theme],ch=i<3?0:i<5?1:i<7?2:3
 const idx=i-starts[ch]
 let target,color
 for(let j=0;j<60;j++){
   const h=wrap(t.h[rand(5)]+rand(19)-9)
   const s=clamp(t.s+([8,4,2,6,-4,16,-12,13,-3,-18][i])+rand(13)-6,25,92)
   const v=clamp(t.v+rand(15)-7+(i===0?10:i===9?-12:0),48,98)
   target=[h,s,v];color=hsv(...target)
   if(!prior.some(p=>delta(p,color)<6))break
 }
 const n=level?Math.min(6,2+Math.floor((level-1)/5))**2:[3,4,9,4,6][i]||0
 const right=rand(n)
 let options=[]
 if(!ch){
   let other=near(color,target,level?Math.max(3,18-level*.55):[11,8,5.5][i],[])
   if(!level&&!i){
     // Keep hue fixed on the first card. Shift brightness or saturation.
     let error=Infinity
     for(const sign of [1,-1])for(let k=1;k<=32;k++){
       const alt=hsv(target[0],clamp(target[1]-sign*Math.floor(k*.45),18,96),clamp(target[2]+sign*k,44,100))
       const cost=Math.abs(delta(color,alt)-11)
       if(cost<error){other=alt;error=cost}
     }
   }
   options=Array.from({length:n},(_,j)=>j===right?color:other)
 }else if(ch===1){
   for(const d of (idx?[5,9,13,17,21]:[8,15,24]))options.push(near(color,target,d,options))
   options.sort(()=>Math.random()-.5);options.splice(right,0,color)
 }
 return {ch,idx,i,target,color,right,options,draft:[wrap(target[0]+(rand(2)?1:-1)*(25+rand(46))),38+rand(35),ch===2?target[2]:50+rand(41)]}
}
export function create(theme,solo=-1){
 const set=[]
 for(let i=0;i<10;i++)if(solo<0||i>=starts[solo]&&i<starts[solo]+sizes[solo])set.push(question(theme,i,0,set.map(q=>q.color)))
 return {theme,solo,set,id:Date.now()+'-'+Math.random(),answers:[]}
}
export function summary(answers){
 const rows=chapters.map((name,ch)=>{
   const a=answers.filter(x=>x.ch===ch),hits=a.filter(x=>x.hit).length
   const score=!ch?[65,80,90,100][hits]:fmt(a.reduce((s,x)=>x.score+s,0)/(a.length||1))
   const stars=a.length<sizes[ch]?0:!ch?hits:ch===1?1+hits:score>=95?3:score>=85?2:1
   return {name,score,stars,hits,a}
 })
 const total=fmt(rows.reduce((s,r,i)=>s+r.score*[.2,.25,.3,.25][i],0)),stars=rows.reduce((s,r)=>s+r.stars,0)
 return {rows,total,stars,title:total>=98?'传奇调色师':total>=95?'绝对色感':total>=90?'天生调色师':total>=80?'色彩鉴赏家':'灵感捕手'}
}
const rules=[
 ['catcher','初见色彩','完成一局'],['opening','一眼命中','首题一次选对'],['streak','天生鹰眼','第一章全对'],['expert','过目不忘','第二章全对'],
 ['steady','全能选手','同局四章均达 90 分'],['mixer','调色大师','第三章均达 95 分'],['precision','三轴精调','第四章单题达 98 分'],['absolute','绝对色感','综合达到 95 分'],
 ['spark','一路开挂','同局前五题首次全对'],['crown','满星通关','同局集齐 12 星'],['prism','完美复刻','调色单题满分'],['peak','传奇色感','综合达到 98 分'],
 ['leaf','色谱新秀','集齐 3 个主题'],['orb','万色收藏家','集齐 10 个主题'],['flash','超越自我','刷新综合纪录'],['infinity','极限眼力','极限模式连过 10 关']]
const metals=['f58064','fa84a3','51d0af','55afff','f9bc56','c581fa','8896fc','cedf50','78cfff','ffba49','55dada','ff92c7','83cb64','dc96fc','ff7949','7b99ed']
export const badges=rules.map(([id,name,rule],i)=>({id,name,rule,light:'#fff5de',metal:'#'+metals[i],dark:'#292438'}))
export function complete(profile,run){
 const {rows,total,stars,title}=summary(run.answers),full=run.solo<0
 const p=JSON.parse(JSON.stringify(profile))
 const record=full&&p.best>0&&total>p.best
 rows.forEach((r,i)=>{if(r.a.length)p.chapters[i]={stars:Math.max(p.chapters[i].stars,r.stars),score:Math.max(p.chapters[i].score,r.score)}})
 if(full){
   p.best=Math.max(p.best,total);p.count++
   p.album[run.theme]={total,stars,title,colors:run.answers.map(a=>hex(a.color)),serial:p.count}
   p.next=nextTheme(Object.keys(p.album).map(Number))
   if(p.next===run.theme)p.next=(run.theme+1+rand(9))%10
 }
 const count=Object.keys(p.album).length
 const wins=[full,rows[0].a[0]?.hit,rows[0].hits===3,rows[1].hits===2,full&&rows.every(r=>r.score>=90),rows[2].a.length===2&&rows[2].a.every(x=>x.score>=95),rows[3].a.some(x=>x.score>=98),full&&total>=95,full&&rows[0].hits+rows[1].hits===5,full&&stars===12,run.answers.some(a=>a.ch>=2&&a.score===100),full&&total>=98,count>=3,count>=10,record,false]
 const fresh=badges.filter((b,i)=>wins[i]&&!p.ids.includes(b.id)).map(b=>b.id)
 p.ids.push(...fresh)
 return {p,fresh,record}
}

// Local preview only. Replace with a measured percentile before release.
export function percentile(score){
 const curve=[[0,0],[60,17.08],[75,52.26],[85,82.19],[90,91.47],[92,93.70],[95,97.62],[98,99.31],[100,99.99]]
 const i=curve.findIndex(([s])=>s>=score)
 if(i<=0)return i===0?'0.00%':'99.99%'
 const [l,a]=curve[i-1],[h,b]=curve[i]
 return (a+(b-a)*(score-l)/(h-l)).toFixed(2)+'%'
}
