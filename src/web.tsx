import React,{useEffect} from 'react'
export const Text="span",Image="img"
export function View({onTouchStart,onTouchMove,__lynx_timing_flag, ...rest}:any){
  const pointer=(e:any)=>onTouchStart?.({touches:[e]})
  return <div {...rest} {...(onTouchStart?{onPointerDown:(e:any)=>{e.currentTarget.setPointerCapture(e.pointerId);pointer(e)},onPointerMove:(e:any)=>{if(e.buttons)pointer(e)}}:{})} {...(rest.onClick?{role:"button",tabIndex:0,onKeyDown:(e:any)=>{if(["Enter"," "].includes(e.key)){e.preventDefault();rest.onClick()}}}:{})}/>
}
export const Slider=({min,max,value,onChange}:any)=><input type="range" min={min} max={max} value={value} onChange={e=>onChange({detail:{value:+e.target.value}})}/>
function visibility(fn:any,hide:boolean){
  useEffect(()=>{const listener=()=>{if(document.hidden===hide)fn()};document.addEventListener("visibilitychange",listener);return()=>document.removeEventListener("visibilitychange",listener)},[])
}
export const useDidHide=(f:any)=>visibility(f,true),useDidShow=(f:any)=>visibility(f,false)
export default {
  getStorageSync:(k:string)=>JSON.parse(localStorage.getItem(k)||"null"),
  setStorageSync:(k:string,v:any)=>localStorage.setItem(k,JSON.stringify(v)),
  createSelectorQuery(){return {select:(s:string)=>({boundingClientRect:(f:any)=>({exec:()=>f(document.querySelector(s)?.getBoundingClientRect())})})}}
}
