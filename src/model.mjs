import {create,complete,delta,summary,points,hex} from './color-model.js'
import assert from 'node:assert/strict'
let p={chapters:Array.from({length:4},()=>({stars:0,score:0})),best:0,album:{},count:0,next:0,ids:[],max:0}
let minimum=100
for(let j=0;j<150;j++){
 const run=create(p.next)
 assert.equal(run.set.length,10)
 assert.equal(run.set.filter(q=>q.ch===3).length,3)
 for(const q of run.set){
   if(q.i<5)assert.equal(q.options.filter(c=>hex(c)===hex(q.color)).length,1)
   if(!q.i)assert.ok(delta(q.color,q.options[(q.right+1)%3])<12)
   if(!q.i)minimum=Math.min(minimum,delta(q.color,q.options[(q.right+1)%3]))
   run.answers.push({ch:q.ch,hit:true,score:100,color:q.color})
 }
 assert.equal(summary(run.answers).stars,12)
 if(j<10)assert(!p.album[p.next])
 const prior=p.next;p=complete(p,run).p;assert.notEqual(prior,p.next)
 assert.equal(p.best,100)
}
assert.equal(Object.keys(p.album).length,10)
assert.ok(minimum>9 && minimum<12)
for(let ch=2;ch<=3;ch++)for(let d=0;d<100;d+=.1)assert.ok(points(ch,d)>=points(ch,d+.1))
const practice=create(1,3)
practice.answers=practice.set.map(q=>({ch:3,hit:false,score:85,color:q.color}))
const after=complete(p,practice).p
assert.equal(after.count,p.count);assert.deepEqual(after.album,p.album)
console.log('150 runs OK, minimum first delta',minimum)
