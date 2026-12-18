const fs=require("fs"), es=require("esbuild"), {chromium}=require("playwright");
process.chdir(__dirname);
(async()=>{
const browser=await chromium.launch();
try{
const page=await browser.newPage();
await page.addScriptTag({content:es.buildSync({stdin:{contents:'export {landscape,paintBadge} from "./score-card";export {themes,badges} from "./color-model"',resolveDir:__dirname},bundle:true,write:false,globalName:"art"}).outputFiles[0].text});
const medals=await page.evaluate(()=>Object.fromEntries(art.badges.map(b=>{const c=document.createElement('canvas');c.width=c.height=200;art.paintBadge(c.getContext("2d"),b,0,0,200);return [b.id,c.toDataURL()]})));
const covers=await page.evaluate(()=>art.themes.map((t,i)=>{const c=document.createElement('canvas');c.width=800;c.height=300;art.landscape(c.getContext('2d'),i);return c.toDataURL('image/jpeg',.91)}))
fs.writeFileSync("covers.js","export const covers="+JSON.stringify(covers))
fs.writeFileSync("medals.js","export const medals="+JSON.stringify(medals))
}finally{await browser.close()}
const sounds=Object.fromEntries(fs.readdirSync('sounds').filter(f=>f.endsWith('.wav')).map(f=>[f.split('.')[0],"data:audio/wav;base64,"+fs.readFileSync("sounds/"+f).toString("base64")]));
fs.writeFileSync("sounds.js","export default "+JSON.stringify(sounds));
const built=es.buildSync({absWorkingDir:__dirname,entryPoints:["preview.tsx"],bundle:true,write:false,outfile:"app.js",minify:true,define:{"process.env.NODE_ENV":'"production"'},nodePaths:(process.env.NODE_PATH||'').split(':'),alias:{"@tarojs/taro":"./web.tsx","@tarojs/components":"./web.tsx"}});
const [js,css]=built.outputFiles;
fs.writeFileSync("../index.html",fs.readFileSync("shell.html","utf8")+"<style>"+css.text+"</style><script>"+js.text.replace(/<\/script/gi,"<\\/script")+"</script></html>")
})()
