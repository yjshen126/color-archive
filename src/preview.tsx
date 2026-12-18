import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import Game from "./Game";
import {drawScoreCard} from "./score-card";
import sounds from "./sounds";
let playing=new Set<HTMLAudioElement>();
function sound(name:string,speed:number){
  if(!name){playing.forEach(a=>a.pause());playing.clear();return}
  const a=new Audio(sounds[name]);a.preservesPitch=false;a.playbackRate=speed;playing.add(a);a.onended=()=>playing.delete(a);a.play().catch(()=>playing.delete(a));
}
function poster(data:any){
  const canvas=document.createElement("canvas");canvas.width=720;canvas.height=900;
  drawScoreCard(canvas.getContext("2d"),data);
  const url=canvas.toDataURL();
  document.querySelector("img#poster").src=url;
  document.querySelector("a").href=url;
  document.querySelector("dialog").showModal()
}
createRoot(document.querySelector("main")).render(<Game surface="landing" sound={sound} poster={poster}/>)
