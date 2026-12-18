import {percentile,hex,themes,badges} from "./color-model";

function paintBadge(context, badge, x, y, size) {
  if (!context) return;
  context.save();
  context.translate(x, y);
  context.scale(size / 160, size / 160);
  context.lineJoin = "round";
  context.lineCap = "round";

  function polygon(vertices) {
    context.beginPath();
    vertices.forEach(([px, py], index) => {
      if (index === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    });
    context.closePath();
  }

  const shell = [[55, 9], [105, 9], [143, 38], [151, 80], [143, 122],
    [105, 151], [55, 151], [17, 122], [9, 80], [17, 38]];
  const metal = context.createLinearGradient(20, 8, 141, 153);
  metal.addColorStop(0, badge.light);
  metal.addColorStop(.35, badge.metal);
  metal.addColorStop(.54, badge.dark);
  metal.addColorStop(.74, badge.metal);
  metal.addColorStop(1, badge.light);
  polygon(shell);
  context.fillStyle = metal;
  context.fill();
  context.strokeStyle = badge.light;
  context.lineWidth = 2;
  context.stroke();

  polygon(shell.map(([px, py]) => [80 + (px - 80) * .87, 80 + (py - 80) * .87]));
  const enamel = context.createRadialGradient(56, 44, 4, 80, 86, 85);
  enamel.addColorStop(0, badge.dark);
  enamel.addColorStop(1, "#151515");
  context.fillStyle = enamel;
  context.fill();
  context.strokeStyle = badge.metal;
  context.lineWidth = 1.4;
  context.stroke();

  context.beginPath();
  context.arc(80, 80, 45, 0, Math.PI * 2);
  context.strokeStyle = badge.metal + "80";
  context.lineWidth = 1.1;
  context.stroke();
  for (let index = 0; index < 12; index++) {
    const angle = index * Math.PI / 6;
    context.beginPath();
    context.arc(80 + 53 * Math.cos(angle), 80 + 53 * Math.sin(angle), index % 3 === 0 ? 2 : 1.1, 0, Math.PI * 2);
    context.fillStyle = index % 3 === 0 ? badge.light : badge.metal;
    context.fill();
  }

  context.strokeStyle = badge.light;
  context.fillStyle = badge.light;
  context.lineWidth = 3;
  const index=badges.findIndex(b=>b.id===badge.id)
  if(index>=8){
    context.translate(80,80)
    const n=index-5
    for(let j=0;j<n;j++){
      context.rotate(Math.PI*2/n)
      polygon([[0,-35],[10,-14],[0,-5],[-10,-14]])
      context.fillStyle=j%2?badge.light:badge.metal
      context.fill();context.stroke()
    }
  }else if (badge.id === "catcher") {
    context.beginPath();
    context.moveTo(48, 80);
    context.bezierCurveTo(67, 57, 93, 57, 112, 80);
    context.bezierCurveTo(93, 103, 67, 103, 48, 80);
    context.stroke();
    context.beginPath();
    context.arc(80, 80, 10, 0, Math.PI * 2);
    context.fill();
  } else if (badge.id === "expert") {
    context.beginPath();
    context.ellipse(80, 80, 34, 13, -.6, 0, Math.PI * 2);
    context.stroke();
    polygon([[80, 57], [98, 80], [80, 103], [62, 80]]);
    context.fill();
    polygon([[80, 66], [91, 80], [80, 94], [69, 80]]);
    context.fillStyle = badge.dark;
    context.fill();
  } else if (badge.id === "mixer") {
    polygon([[80, 49], [111, 103], [49, 103]]);
    context.stroke();
    const prism = context.createLinearGradient(57, 94, 101, 56);
    prism.addColorStop(0, "#82ddeb");
    prism.addColorStop(.55, badge.metal);
    prism.addColorStop(1, badge.light);
    polygon([[80, 63], [98, 95], [62, 95]]);
    context.fillStyle = prism;
    context.fill();
    context.beginPath();
    context.moveTo(47, 76);
    context.lineTo(69, 81);
    context.moveTo(91, 83);
    context.lineTo(113, 72);
    context.stroke();
  } else if (badge.id === "opening") {
    polygon([[83, 46], [56, 85], [76, 85], [70, 113], [105, 72], [84, 72]]);
    context.fill();
    context.beginPath();
    context.moveTo(51, 63);
    context.lineTo(55, 69);
    context.moveTo(108, 93);
    context.lineTo(115, 99);
    context.stroke();
  } else if (badge.id === "streak") {
    for (const [px, py] of [[57, 89], [80, 64], [103, 89]]) {
      polygon([[px, py - 14], [px + 13, py], [px, py + 14], [px - 13, py]]);
      context.fill();
      polygon([[px, py - 6], [px + 5, py], [px, py + 6], [px - 5, py]]);
      context.save();
      context.fillStyle = badge.dark;
      context.fill();
      context.restore();
    }
  } else if (badge.id === "steady") {
    [26, 38, 50, 38, 26].forEach((height, index) => {
      const px = 54 + index * 13;
      context.beginPath();
      context.moveTo(px, 102 - height);
      context.lineTo(px, 102);
      context.lineWidth = 6;
      context.stroke();
    });
  } else if (badge.id === "precision") {
    for (const [angle, tint] of [[0, badge.light], [Math.PI / 3, badge.metal], [2 * Math.PI / 3, "#9fe8ed"]]) {
      context.beginPath();
      context.ellipse(80, 80, 35, 12, angle, 0, Math.PI * 2);
      context.strokeStyle = tint;
      context.stroke();
    }
    context.beginPath();
    context.arc(80, 80, 5, 0, Math.PI * 2);
    context.fill();
  } else {
    polygon([[80, 42], [89, 70], [118, 80], [89, 89],
      [80, 118], [71, 89], [42, 80], [71, 70]]);
    context.fillStyle = metal;
    context.fill();
    context.stroke();
    polygon([[80, 69], [90, 80], [80, 91], [70, 80]]);
    context.fillStyle = badge.light;
    context.fill();
  }
  context.restore();
}

export {paintBadge}
export function landscape(ctx,i){
 const [a,b,c,d]=themes[i].colors
 const grad=ctx.createLinearGradient(0,0,0,300)
 grad.addColorStop(0,c);grad.addColorStop(.54,b);grad.addColorStop(1,a)
 ctx.fillStyle=grad;ctx.fillRect(0,0,800,300)
 function disc(x,y,r,col){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()}
 const x=570+(i%4)*35
 disc(x,124,91,'#ffffff1f');disc(x,124,74,'#ffffff24');disc(x,124,58,'#fff7da')
 for(let j=0;j<12;j++){
   const u=(j*137+i*21)%790,v=(j*97)%145+10
   ctx.fillStyle='#ffffffbb';ctx.fillRect(u,v-4,1,9);ctx.fillRect(u-4,v,9,1)
 }
 for(let j=0;j<4;j++){
   ctx.beginPath();ctx.moveTo(0,300)
   for(let k=0;k<=800;k+=2){
     const y=164+j*32+Math.sin(k/85+i+j*2)*32+Math.cos(k/48+j+i)*15
     ctx.lineTo(k,y)
   }
   ctx.lineTo(800,300);ctx.closePath();ctx.fillStyle=[a,b,c,d][j];ctx.fill()
 }
 function oval(x,y,w,h,r,col){
   ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()
 }
 if(i===1){
   for(let j=0;j<160;j++){
    const x=j*5,y=76+Math.sin(j/21)*43
    const g=ctx.createLinearGradient(x,y-95,x,y+86)
    g.addColorStop(0,'#b6fff000');g.addColorStop(.7,'#a2ffe5bb');g.addColorStop(1,'#97fff000')
    ctx.fillStyle=g;ctx.fillRect(x,y-95,5,181)
   }
 }
 if(i===2||i===6){
   for(let j=0;j<40;j++){
     const x=j*137%810,y=i===2?j*59%170-20:220+j*53%100,r=8+(j*17)%25
     if(i===2&&x>365&&x<675)continue
     for(let k=0;k<5;k++){
       const z=k*Math.PI*.4+j
       oval(x+r*Math.cos(z),y+r*Math.sin(z),r,r*.66,z,j%2?a:'#ffdfeb')
     }
     disc(x,y,r*.44,'#ffcb72')
   }
 }
 if(i===3||i===8){
   for(let j=1;j<38;j++){
     const x=j*163%800,y=j*49%280,r=5+j*13%31
     disc(x,y,r,'#ffffff4d');disc(x-r*.35,y-r*.37,r*.23,'#ffffffbd')
   }
   if(i===8)for(let j=0;j<8;j++){
    const x=240+j*133%395,y=65+j*43%90
    oval(x,y,23,9,-.15,a);oval(x-23,y+4,6,12,0,a)
   }
 }
 if(i===4){
   for(let j=0;j<24;j++){
     const x=j*89%800,r=28+j*23%72
     oval(x,268,r*.42,r,(j%5-2)*.4,j%2?d:c)
     if(j%4===0)oval(x,261,23,67,.28,b)
   }
 }
 if(i===5){
   for(let j=0;j<25;j++){
    const h=40+(j*79)%149,x=j*34
    ctx.fillStyle=d;ctx.fillRect(x,300-h,35,h)
    ctx.fillStyle=j%2?a:b;ctx.fillRect(x,300-h,34,3)
    for(let u=0;u<h-24;u+=18)ctx.fillRect(x+7,314-h+u,15,4)
   }
 }
 if(i===7){
   ctx.fillStyle='#271c25';ctx.fillRect(0,0,800,32);ctx.fillRect(0,268,800,32)
   for(let j=0;j<21;j++){ctx.fillStyle=a;ctx.fillRect(j*40+8,7,22,18);ctx.fillRect(j*40+8,275,22,18)}
 }
 if(i===9){
   for(let j=0;j<6;j++){
     const x=80+120*j,y=130+j*67%100
     for(let k=0;k<5;k++)oval(x,y+k*13,65,23,-.22,[b,d,'#fff9e1',d,a][k])
   }
 }
}
export function drawScoreCard(ctx,{theme,total,stars,title,colors,serial}){
 ctx.fillStyle='#141418';ctx.fillRect(0,0,720,900)
 const text=(s,x,y,size,color='#fff8ef',align='left')=>{ctx.textAlign=align;ctx.fillStyle=color;ctx.font='bold '+size+'px "PingFang SC",sans-serif';ctx.fillText(s,x,y)}
 text('绝对色感测试',40,64,30);text('NO. '+String(serial).padStart(3,'0'),680,64,25,'#cecbd4','right')
 ctx.save();ctx.translate(40,104);ctx.scale(.8,.8);landscape(ctx,theme);ctx.restore()
 colors.forEach((color,i)=>{ctx.fillStyle=color;ctx.fillRect(40+i*64,344,64,32)})
 text(themes[theme].name,40,427,30);text(stars+' / 12 ★',680,427,25,'#ffda99','right')
 text('超越了',360,523,33,'#fff8ef','center')
 text(percentile(total),360,670,146,'#ffda99','center')
 text('的玩家',360,730,33,'#fff8ef','center')
 ctx.fillStyle='#46454b';ctx.fillRect(40,778,640,1)
 text(title,40,853,40);text(total+' 分',680,853,48,'#fff8ef','right')
}
