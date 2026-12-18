import Cover from './Cover'
import React,{useState,useEffect,useRef} from 'react'
import {View as V,Text as T,Image,Slider} from '@tarojs/components'
import Taro,{useDidShow,useDidHide} from '@tarojs/taro'
import {percentile,chapters,sizes,themes,badges,create,summary,points,fmt,hsv,hex,delta,complete,question} from './color-model'
import {medals} from './medals'
import {covers} from './covers'
import './game.css'

type Run=ReturnType<typeof create>&{audio?:boolean}
type Props={surface:'preview'|'face'|'landing',resume?:Run,open?:(r:Run)=>Promise<void>,sound?:(name:string,rate:number)=>void,poster?:(data:any)=>void}
const init={chapters:chapters.map(()=>({stars:0,score:0})),best:0,album:{},count:0,next:0,ids:[],max:0}
const key='color-gallery:v9:'
function read(k:string,f:any){try{return Taro.getStorageSync(key+k)||f}catch{return f}}
function write(k:string,v:any){try{Taro.setStorageSync(key+k,v)}catch{}}
function event(id:string,name:string,i:number,data={}){write('events',[...read('events',[]).slice(-999),{id,name,i,time:Date.now(),...data}])}
const format=(n:number)=>String(n).padStart(2,'0')
const stars=(n:number)=>'★'.repeat(n)+'☆'.repeat(3-n)
const rgb=(v:number[])=>hsv(v[0],v[1],v[2])
const ring=(v:number)=>'linear-gradient(to right,'+[0,60,120,180,240,300,360].map(h=>hex(hsv(h,100,v))).join(',')+')'
function Strip({colors}:{colors:string[]}){return <V className="strip">{colors.map((c,i)=><V key={i} style={{backgroundColor:c}}/>)}</V>}
function praise(n:number,i:number){
 const lines=n===100?['眼睛里藏了支取色笔！','完美复刻，满分！','太绝了，原色重现！']:n>=95?['神了！这都能调出来！','人眼取色器就是你！','这手色感，太惊艳了！','这点色差都能拿捏！','你把颜色记进眼睛里了！']:n>=85?['漂亮，色感很稳！','这抹颜色抓得真准！','手感越来越好了！']:n>=60?['好样的，抓住感觉了！','这次的配色很有灵气！','这抹颜色也很漂亮！']:['收下这抹新颜色','又为色谱添了一笔']
 return lines[i%lines.length]
}
export default function Game({surface,resume,open,sound,poster}:Props){
 const [p,setP]=useState(()=>read('profile',init))
 const [run,R]=useState<Run>(()=>resume?.answers?.length===1&&resume.set.length===10?resume:create(p.next))
 const {theme,id,answers,set,solo}=run,t=themes[theme]
 const [step,I]=useState(answers.length),[phase,P]=useState('home'),[panel,S]=useState(''),[visible,F]=useState(true)
 const [audio,A]=useState(run.audio ?? true),[miss,M]=useState(-1),[selection,U]=useState(-1),[count,C]=useState(3)
 const [channels,H]=useState([0,0,0]),[fresh,G]=useState<string[]>([]),[record,D]=useState(false),[busy,B]=useState('')
 const [detail,L]=useState(-1),[level,Z]=useState(0),[extreme,X]=useState<any>(null)
 const lock=useRef(false),enabled=useRef(audio),started=useRef(0),moved=useRef(false)
 enabled.current=audio
 const q=extreme||set[step],{ch,idx,i}=q, end=idx===sizes[ch]-1
 const [chosen,choose]=useState(p.next)
 const card=surface==='face'||(surface==='preview'&&!level&&!step&&solo<0&&phase!=='result')
 const last=answers[answers.length-1],report=summary(answers),row=report.rows[ch],num=Object.keys(p.album).length
 const colors=answers.map(a=>hex(a.color))
 const fx=(name:string,rate=1)=>{if(enabled.current)sound?.(name,rate)}
 const toggle=()=>{A(!audio);sound?.(audio?'':'toggle',1)}
 const persist=(v:any)=>{setP(v);write('profile',v)}
 useDidHide(()=>{F(false);sound?.('',1)})
 useDidShow(()=>F(true))
 useEffect(()=>()=>sound?.('',1),[])
 useEffect(()=>{if(phase==='home')return;started.current=Date.now();moved.current=false;event(id,'start',i,{solo,level,theme});if(resume&&resume.id===id&&step===1)event(id,'landed',i)},[id,step,level])
 function start(which=-1,chosen=p.next){
   if(phase!=='home')event(id,'replay',i,{which});choose(chosen);Z(0);X(null);R(create(chosen,which));I(0);S('');L(-1);G([]);D(false);M(-1);U(-1);C(3);lock.current=false;P(which>0?'memory':'pick')
 }
 function rush(n:number){
   X(question(theme,0,n));Z(n);P('pick');U(-1);M(-1);S('');lock.current=false
 }
 function finish(){
   const res=complete(p,run)
   persist(res.p);G(res.fresh);D(res.record);P('result');fx(res.fresh.length?'badge':'result')
   event(id,'finish',i,{solo,score:solo<0?report.total:row.score})
 }
 useEffect(()=>{
   if(!visible||panel)return
   if(phase==='memory'){
     C(3);fx('count3')
     const timers=[2,1].map(n=>setTimeout(()=>{C(n);fx('count'+n)},(3-n)*1000))
     timers.push(setTimeout(()=>{lock.current=false;H(q.draft);P(ch===1?'pick':'mix');fx('ready')},3000))
     return ()=>timers.forEach(clearTimeout)
   }
   if(phase==='feedback'&&surface!=='face'){
     const timer=setTimeout(()=>{
       if(level){if(selection===q.right)rush(level+1);else P('over');return}
       if(step===set.length-1){finish();return}
       I(step+1);M(-1);U(-1);C(3);lock.current=false;P(set[step+1].ch?'memory':'pick')
     },level?selection===q.right?280:950:ch===0&&!end?750:end?2200:1850)
     return ()=>clearTimeout(timer)
   }
 },[id,step,phase,visible,panel,level])
 function submit(j:number){
   if(lock.current||panel||!visible||!['pick','mix'].includes(phase)||j>=0&&j===miss)return
   const correct=j===q.right
   if(!ch&&!level&&!correct&&miss<0){M(j);fx('answer');event(id,'retry',i);return}
   lock.current=true;U(j)
   if(level){
     const max=Math.max(p.max,level-(correct?0:1))
     if(max>p.max)persist({...p,max,ids:max>=10&&!p.ids.includes('infinity')?[...p.ids,'infinity']:p.ids})
     fx(correct?'high':'answer');P('feedback');return
   }
   const color=j<0?rgb(channels):q.options[j],dist=delta(q.color,color)
   const score=!ch?correct?miss<0?100:80:65:ch===1?correct?100:fmt(Math.max(65,100-1.4*dist)):points(ch,dist)
   const hit=!ch?correct&&miss<0:score===100
   const a={score,hit,ch,i,color,original:q.color}
   R({...run,answers:[...answers,a]});P('feedback')
   fx(score===100?'perfect':score>=95?'high':'answer',score===100?1+idx*.12:1)
   event(id,'submit',i,{score,ms:Date.now()-started.current})
 }
 async function enter(){
   if(!open||busy==='进入中…')return
   B('进入中…');event(id,'open',0);let timer:any
   try{await Promise.race([open({...run,audio}),new Promise((_,reject)=>{timer=setTimeout(reject,4000)})]);B('')}
   catch{B('重新进入')}finally{clearTimeout(timer)}
 }
 function pad(e:any){
   const pt=e.touches?.[0];if(!pt)return
   if(!moved.current){moved.current=true;event(id,'pad_touch',i)}
   Taro.createSelectorQuery().select('#pad').boundingClientRect((box:any)=>{
     const b=Array.isArray(box)?box[0]:box
     const pos=(n:number)=>Math.min(1,Math.max(n,0))
     if(b?.width&&!lock.current)H(old=>[Math.round(360*pos((pt.clientX-b.left)/b.width)),Math.round(100*(1-pos((pt.clientY-b.top)/b.height))),old[2]])
   }).exec()
 }
 const gradients=[ring(100),'linear-gradient(to right,'+hex(hsv(0,0,channels[2]))+','+hex(hsv(channels[0],100,channels[2]))+')','linear-gradient(to right,black,'+hex(hsv(channels[0],channels[1],100))+')']
 const playing=!['result','over'].includes(phase),feedback=phase==='feedback'
 const side=level?Math.sqrt(q.options.length):[3,2,3,2,3][i]
 const medal=badges.find(b=>b.id===fresh[fresh.length-1])||badges.find(b=>b.id===['streak','expert','mixer','precision'][ch])!
 const full=solo<0,preview=playing&&phase!=='ended'&&full&&!level
 const action=(text:string,fn:()=>void,cls='primary')=><V className={cls} onClick={fn}><T>{text}</T></V>
 const tabs=<V className="tabs">{['主题','徽章','练习','极限'].map((name,n)=><V key={name} className={panel===name?'active':''} onClick={()=>{L(-1);S(name)}}><T>{name}{n===0?' '+num+'/10':n===1?' '+p.ids.length+'/16':''}</T></V>)}</V>
 const posterOf=(a:any,k:number)=>{event(id,'poster',i);poster?.({...a,theme:k})}
 const home=()=>{choose(p.next);S('');L(-1);P('home');Z(0);X(null)}
 const close=()=>{if(phase==='ended'){home();return}S('');L(-1)}
 const speaker=<V className="speaker" aria-label={audio?'关闭声音':'开启声音'} onClick={toggle}>
   <Image src={'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#eeeef2" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="'+(audio?'M16 8a6 6 0 010 8M19 5a10 10 0 010 14':'M16 10l5 5m0-5l-5 5')+'"/></svg>')}/>
 </V>
 if(phase==='home'&&!panel)return <Cover n={chosen} choose={choose} begin={()=>{fx('ready');start(-1,chosen)}} panel={S} speaker={speaker} profile={p}/>
 const selecting=panel==='下一关'
 const scoreTop=feedback&&!level&&<V className="scoreTop">
    <T className="big">{last.score}<T className="unit"> 分</T></T>
    {end&&<V className="chapter"><T className="gold">{stars(row.stars)}</T><T>本章 {row.score} 分</T></V>}
 </V>
 const hint=full&&report.stars===11?'还差 1 星满星':full&&report.total<95&&report.total>=90?'差 '+fmt(95-report.total)+' 分到 95':'' 
 const title=level?'极限辨色':chapters[ch]
 return <V key={panel||phase+step+level} className={'v9 '+(card&&!panel?'compact':'full')+' '+phase} __lynx_timing_flag="__lynx_timing_actual_fmp">
 {panel?<>
   <V className="line bar">{action(phase==='ended'?'‹ 返回封面':'‹ 返回',close,'back')}<T>色觉档案</T></V>
   {panel==='退出'?<V className="center"><T className="h">挑战已暂停</T><T className="muted">重新开始或结束后，本局进度不会保存</T>{action('继续',close)}{action('重新开始',()=>level?rush(1):start(solo,theme),'restart')}{action('结束',()=>{P('ended');S('徽章');L(-1);sound?.('',1)},'stop')}</V>:<>
   {tabs}
   {(panel==='主题'||selecting)&&<>
    <T className="h">{selecting?'下一关 · 选择主题':'主题图鉴'}</T>
    <T className="muted">{phase==='home'?'在封面切换主题，完成四章即可收藏':selecting?'点击任一主题开始，通关后点亮色谱':num<10?(preview?'本局':'下一局')+'通关点亮「'+themes[preview?theme:p.next].name+'」':'已集齐全部主题，重玩可更新色谱'}</T>
    <V className="album">{themes.map((a,k)=>{
      const own=p.album[k]
      return <V key={k} className={'world '+(own?'':'locked')+(selecting&&k===p.next?' suggested':'')} onClick={()=>selecting?start(-1,k):L(k)}>
        <Image src={covers[k]} className="art"/><T>{a.name}</T>
        <T className="small">{own?own.total+' 分 · '+own.stars+' ★':selecting&&p.next===k?'推荐 · 未解锁':phase==='home'?'未解锁':(preview?theme:p.next)===k?'待点亮 · '+(preview?'本局':'下一局'):'未解锁'}</T>
      </V>
    })}</V>
    {detail>=0&&<V className="overlay" onClick={()=>L(-1)}><V className="popup">
      <Image src={covers[detail]} className="art"/><T className="h">{themes[detail].name}</T>
      {p.album[detail]?<><Strip colors={p.album[detail].colors}/>{action('生成收藏海报',()=>posterOf(p.album[detail],detail))}</>:<><Strip colors={themes[detail].colors}/><T className="muted">未解锁 · 完成该主题的四章十题即可收藏。</T></>}
      <T className="small">轻触关闭</T></V></V>}
   </>}
   {panel==='徽章'&&<><T className="h">徽章墙</T>{badges.map(b=><V key={b.id} className="line achievement"><Image className={'mini '+(p.ids.includes(b.id)?'':'dim')} src={medals[b.id]}/><V className="grow"><T>{b.name}</T><T className="small">{b.rule}</T></V><T className="small">{p.ids.includes(b.id)?'已点亮':'未解锁'}</T></V>)}</>}
   {panel==='练习'&&<><T className="h">单章挑战</T><T className="muted">{p.count?'可补星和解锁技巧徽章，综合纪录只计完整挑战。':'完成首次四章挑战后解锁'}</T>
    {chapters.map((name,k)=><V className="line practice" key={k} onClick={()=>p.count&&start(k)}><T>{name}</T><T className="gold">{stars(p.chapters[k].stars)}</T><T>{p.count?p.chapters[k].score+' ›':'未解锁'}</T></V>)}</>}
   {panel==='极限'&&<V className="center"><T className="h">极限辨色</T><T className="big">{p.max}</T><T>最高连续过关</T><T className="muted">找出不同色块，选错即结束。每过五关增加色块，最多 36 块。</T>{p.count?action('开始挑战',()=>rush(1)):<T>完整通关一次后解锁</T>}</V>}
   </>}
 </>:<>
 {(!card||!playing)&&<V className="line bar">
  {action(playing?'‹ 退出':'‹ 返回封面',()=>playing?S('退出'):home(),'back')}
  <T>{level?'最高 '+p.max+' 关':t.name}</T>{speaker}</V>}
 {playing&&!card&&!level&&<>
   <V className="rail">{chapters.map((n,k)=><V key={n} className={k===ch?'current':k<ch&&full?'passed':''}><T>{n}</T></V>)}</V>
   <V className="line meta"><T>{format(ch+1)}　/　{title}</T><T>{idx+1} / {sizes[ch]}</T></V>
 </>}
 {(phase==='pick'||feedback&&!ch)&&<>
   {card&&<V className="line faceTop"><V className="mark">{t.colors.map(c=><V key={c} style={{backgroundColor:c}}/>)}</V><T>{t.name}　01 / 03</T></V>}
   {scoreTop}
   <V className="center question">
    {(!feedback||level)&&<T className="h">{level?'第 '+level+' 关':ch?'刚才是哪种颜色？':!idx?'哪一块颜色不同？':idx===1?'再找出不同的那块':'这次，藏得更深了'}</T>}
    <V className={'grid cols'+side}>{q.options.map((c:number[],j:number)=><V key={j} aria-label={'色块 '+(j+1)} className={'tile '+(miss===j?'faded ':'')+(feedback&&j===q.right?'correct':feedback&&selection===j?'wrong':'')} style={{backgroundColor:hex(c)}} onClick={()=>submit(j)}/>)}</V>
    <T className={feedback?'reward':'muted'}>{feedback?selection!==q.right?'亮框里是答案':miss>=0?'找到了，漂亮！':level?'连续命中 ×'+level:idx&&answers.every(a=>a.hit)?'连续命中 ×'+(idx+1):'一眼命中！':miss>=0?'换一块试试':ch?'点击刚才记住的颜色':level?'找出唯一不同的颜色':'轻触不同的色块'}</T>
   </V>
   {card&&surface==='face'&&feedback?action(busy||'继续挑战  →',enter):card?<V className="line faceBottom">{surface==='face'?<T>绝对色感</T>:action('主题图鉴  '+num+'/10',()=>S('主题'),'back')}{speaker}</V>:null}
 </>}
 {phase==='memory'&&<V className="center memoryBox"><T className="h">{i===9?'记住最后一抹色彩':'记住这个颜色'}</T>
   {visible&&<><V className="target" style={{backgroundColor:hex(q.color)}}/><T key={count} className="digit">{count}</T><V className="clock"><V className="drain"/></V></>}
 </V>}
 {phase==='mix'&&<V className="center studio"><T className="h">{i===9?'最后一色，交给你了':'调出刚才的颜色'}</T>
   <V className="sample" style={{backgroundColor:hex(rgb(channels))}}/>
   {ch===2?<V id="pad" style={{backgroundImage:'linear-gradient(to top,'+hex(hsv(0,0,channels[2]))+',transparent),'+ring(channels[2])}} onTouchStart={pad} onTouchMove={pad}><V className="knob" style={{left:channels[0]/3.6+'%',top:100-channels[1]+'%',backgroundColor:hex(rgb(channels))}}/></V>:
    ['色相','饱和度','明度'].map((name,k)=>{
     const change=(e:any)=>H(prev=>prev.map((v,j)=>k===j?e.detail.value:v))
     return <V key={k} className="axis"><V className="line"><T>{name}</T><T>{channels[k]}{k?'%':'°'}</T></V><V className="track" style={{backgroundImage:gradients[k]}}><Slider min={0} max={k?100:360} value={channels[k]} blockSize={24} activeColor="transparent" backgroundColor="transparent" onChange={change} onChanging={change}/></V></V>
    })}
   {action('确认颜色',()=>submit(-1))}
 </V>}
 {feedback&&ch>0&&<>{scoreTop}<V className="center">

   <T className="reward">{ch===1?(last.hit?'这眼力，真准！':'两块放一起，看看差别'):praise(last.score,i)}</T>
   <V className="compare">{[q.color,last.color].map((c,k)=><V key={k} className="half"><V style={{backgroundColor:hex(c)}}/><T>{k?ch===1?'你选的':'你调的':'原色'}</T></V>)}</V>
 </V></>}
 {feedback&&end&&!level&&<V className="chapter"><T className="muted">{!full?'本章挑战完成':['看得准，也记得住吗？','没有选项，也能调回来吗？','下一章，明度也交给你','正在生成你的色觉档案'][ch]}</T></V>}
 {playing&&!card&&!level&&<V className="dots">{set.map((_,k)=><V key={k} style={{backgroundColor:colors[k]||'#303034'}}/>)}</V>}
 {phase==='over'&&<V className="center"><T className="h">连续通过</T><T className="big">{level-1} 关</T><T className="muted">个人纪录 {p.max} 关</T>{action('再来一次',()=>rush(1))}{action('返回封面',home,'secondary')}</V>}
 {phase==='result'&&<>
   <V className="line hero"><V className="grow"><T className="h">{full?report.title:row.name}</T><T className="big">{full?report.total:row.score}<T className="unit"> 分</T></T>{full&&<T className="rank">超越了 <T className="percent">{percentile(report.total)}</T> 的玩家</T>}<T className="gold">{full?report.stars+' / 12 ★':stars(row.stars)}　{record?'刷新个人纪录':full?'最佳 '+p.best:'单章成绩'}</T></V>
   {fresh.length>0&&<V className="badge" onClick={()=>S('徽章')}><Image className="medal" src={medals[medal.id]}/><T className="small">{medal.name} · 新获{fresh.length}枚</T></V>}</V>
   {full&&<V className="ticket" onClick={()=>S('主题')}><Image src={covers[theme]} className="art"/><V className="line stamp"><T>{t.name}</T><T>已收藏 {num}/10 ›</T></V><Strip colors={colors}/></V>}
   {report.rows.map((r,k)=>r.a.length>0&&<V key={k}>
    <V className="line stat" onClick={()=>L(detail===k?-1:k)}><T>{r.name}</T><T className="gold">{stars(r.stars)}</T><T>{r.score}　{detail===k?'−':'＋'}</T></V>
    {detail===k&&<><V className="line pair"><T>原色</T><T>你的颜色</T><T>{k?'得分':'首次命中'}</T></V>{r.a.map(a=><V key={a.i} className="line pair"><V style={{backgroundColor:hex(a.original)}}/><V style={{backgroundColor:hex(a.color)}}/><T>{k?a.score:a.hit?'是':'否'}</T></V>)}</>}
   </V>)}
   {tabs}
   {(num===10||hint)&&<T className="small goal">{num===10?'主题已集齐 · 下一局更新色谱':hint}</T>}
   {action('下一关  →',()=>{L(-1);S('下一关')})}
   {full?action('保存色谱海报',()=>posterOf(p.album[theme],theme),'secondary'):action('再练一次',()=>start(solo),'secondary')}
 </>}
 </>}
 </V>
}
