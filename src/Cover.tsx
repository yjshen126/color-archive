import React,{useRef} from 'react'
import {themes} from './color-model'
import {printScene} from './scene'
import './cover.css'
const names=['Sunset Coast','Iceland Aurora','Cherry Blossom','Summer Soda','Rainforest','Midnight Neon','Monet’s Garden','Vintage Film','Deep Sea','Candy Studio']
function Art({index}){
 const ref=React.useRef<HTMLCanvasElement>(null)
 React.useLayoutEffect(()=>{printScene(ref.current,index,themes[index].colors)},[index])
 return <canvas width="900" height="620" ref={ref}/>
}
export default function Cover({n,choose,begin,panel,speaker,profile}){
 const touch=useRef(0)
 const move=(d:number)=>choose((n+d+10)%10)
 const stars=profile.chapters.reduce((s,c)=>s+c.stars,0)
 return <section className="cover" style={{'--tint':themes[n].colors[1]} as React.CSSProperties}>
 <header><strong><svg width="24" height="24" viewBox="0 0 24 24">{['#ff906d','#ffda91','#9380fb','#70d8c6'].map((fill,i)=><rect key={i} x={i%2*11+2} y={i<2?2:13} width="9" height="9" rx="2" fill={fill} transform="rotate(-12 12 12)"/>)}</svg>色觉档案</strong>{speaker}</header>
 <div className="intro"><small>COLOR ARCHIVE</small><h1>发现你的色彩天赋</h1></div>
 <div className="deck" tabIndex={0} aria-label="选择主题" onKeyDown={e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}}
 onPointerDown={e=>{touch.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}} onPointerUp={e=>{const d=e.clientX-touch.current;if(Math.abs(d)>32)move(d<0?1:-1)}}>
 {[-1,1].map(d=><div key={d} className={'leaf '+(d<0?'left':'right')}><Art index={(n+d+10)%10}/></div>)}
 <article key={n} aria-live="polite"><Art index={n}/>
 <div className="inks">{themes[n].colors.map((c,i,a)=><React.Fragment key={c}><i style={{background:c}}/>{i<3&&<i style={{background:'color-mix(in srgb,'+c+','+a[i+1]+')'}}/>}</React.Fragment>)}</div>
 <footer><div>{themes[n].name}<small>{names[n]}</small></div><code>{String(n+1).padStart(2,'0')} <span>/ 10</span></code></footer>
 </article></div>
 <nav><button aria-label="上一个主题" onClick={()=>move(-1)}>‹</button>
 {themes.map((t,i)=><button className="pip" key={i} aria-label={t.name} aria-pressed={n===i} onClick={()=>choose(i)}/>)}
 <button aria-label="下一个主题" onClick={()=>move(1)}>›</button></nav>
 <button className="begin" onClick={begin}>开始游戏 <svg width="23" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none"><path d="M2 12h19m-8-8 8 8-8 8"/></svg></button>
 <div className="links"><button onClick={()=>panel('主题')}>主题图鉴</button><b/><button onClick={()=>panel('徽章')}>徽章墙</button></div>
 <aside>个人最佳　{profile.count?profile.best:'—'}　·　<span>★</span> {stars} / 12</aside>
 </section>
}
