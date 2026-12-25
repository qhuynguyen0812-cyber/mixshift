'use strict'
const test = require('node:test'), assert = require('node:assert/strict')
const T = require('./tally')
test('each label needs the first evidence choice and both first rates',()=>{
 for (const [i,[a,b]] of [[82,75],[65,73]].entries()){
  for(const [pick,bit] of [['u',1],['a',0],['b',0]]){
   for(const [answers,x] of [[[a,b],2],[[a+1,b],0],[[a,b-1],0],[[0,0],0]]){
    assert.equal(T.outcome(i,{pick,answers}),x+bit)
   }
  }
 }
})
test('missing or invalid evidence and incomplete work cannot create a slip',()=>{
 for(const x of [{},{pick:'u'},{pick:'u',answers:[82]},{pick:'u',answers:[82,,]},{pick:'a',answers:[1,null]},{pick:'u',answers:[-1,5]},{pick:'u',answers:[4,101]},{pick:'b',answers:[NaN,4]},{pick:'c',answers:[65,73]}]){
  assert.throws(()=>T.outcome(0,x))
 }
 assert.throws(()=>T.outcome(2,{pick:'u',answers:[65,73]}))
 for(const input of [null,4,1.5,'0',NaN,-1])assert.throws(()=>T.add(T.blank(),input,1))
})
test('the blank state is different from zero correct and cannot be exported',()=>{
 const empty=T.blank(),zero=T.summary(T.add(empty,0,0))
 assert.equal(T.summary(empty).prompt,'empty')
 assert.equal(zero.total,1)
 assert.equal(zero.evidence.after,0)
 assert.equal(zero.prompt,'both')
 assert.throws(()=>T.csv(empty,false))
 assert.throws(()=>T.csv(T.sample()))
})
test('all 16 transitions and repeated labels preserve first and second marginal counts',()=>{
 const labels=[[],['evidence'],['rates'],['evidence','rates']]
 let n=0
 for(let a=0;a<16;a++)for(let b=0;b<16;b++)for(let c=0;c<16;c++){
  const entries=[a,b,c].map(x=>[Math.trunc(x/4),x%4])
  const result=T.summary(entries.reduce((d,e)=>T.add(d,...e),T.blank()))
  for(const skill of ['rates','evidence']){
   const bits=entries.map(x=>x.map(v=>labels[v].includes(skill)))
   const sum=f=>bits.filter(([x,y])=>f(x,y)).length
   assert.deepEqual(result[skill],{before:sum(x=>x),after:sum((x,y)=>y),gained:sum((x,y)=>!x&&y),lost:sum((x,y)=>x&&!y),twice:sum((x,y)=>x&&y),neither:sum((x,y)=>!x&&!y)})
  }
  assert.equal(result.total,3)
  assert.equal(result.both,entries.filter(e=>e[1]===3).length)
  n++
 }
 assert.equal(n,4096)
})
test('prompt follows the weaker outcome on the second question, including ties',()=>{
 for(const [after,question] of ['both','rates','evidence','explain'].entries())
  assert.equal(T.summary(T.add(T.blank(),3,after)).prompt,question)
 assert.equal(T.summary(T.add(T.add(T.blank(),0,1),0,2)).prompt,'both')
})
test('the example has unchanged arithmetic totals but two students with opposite transitions',()=>{
 const d=T.summary(T.sample())
 assert.equal(d.total,8)
 assert.deepEqual(d.rates,{before:4,after:4,twice:3,lost:1,gained:1,neither:3})
 assert.deepEqual(d.evidence,{before:4,after:7,twice:4,lost:0,gained:3,neither:1})
 assert.equal(d.prompt,'rates')
})
test('export contains two aggregates and source, no slip sequence',()=>{
 const example=T.csv(T.sample(),true).trim().split('\r\n')
 assert.equal(example.length,3)
 assert.equal(example[1],'simulated,8,evidence,4,7,3,0,4,1')
 assert.equal(example[2],'simulated,8,rates,4,4,1,1,3,3')
 assert.equal(T.csv(T.add(T.blank(),1,3),false).trim().split('\r\n')[2],'manual,1,rates,0,1,1,0,0,0')
})
test('a stored count can be undone without mutation, duplicates are legitimate',()=>{
 const one=T.add(T.blank(),0,3),two=T.add(one,0,3)
 assert.equal(T.summary(one).total,1)
 assert.equal(T.summary(two).total,2)
 const copy=T.sample();copy[0]=78
 assert.equal(T.summary(T.sample()).total,8)
})
test('no overflow or sparse tallies',()=>{
 const full=T.blank();full[3]=998
 const last=T.add(full,0,3)
 assert.equal(T.summary(last).total,999)
 assert.throws(()=>T.add(last,1,2))
 for(const d of [[],new Array(16),Array(16).fill(63),Array(16).fill(-1),Array(16).fill('1'),Array(16).fill(0.1)])assert.throws(()=>T.summary(d))
})

test('a lesson note retains the decision hidden by identical skill exports',()=>{
 const a=T.sample(),b=T.alternate()
 assert.equal(T.csv(a,true),T.csv(b,true))
 assert.deepEqual(T.lesson(a),{groups:[0,4,1,3],size:8,start:'rates',approach:'swap'})
 assert.deepEqual(T.lesson(b),{groups:[1,3,0,4],size:8,start:'both',approach:'model'})
 for(const lang of ['en','vi']){
   const left=T.note(a,true,lang),right=T.note(b,true,lang)
   assert.notEqual(left,right)
   assert.ok(left.includes('ferry.html#'+lang+'-rates'))
   assert.ok(right.includes('ferry.html#'+lang+'-both'))
   assert.ok(left.includes(lang==='vi'?'3  Cả hai phần':'3  Both parts'))
   assert.ok(right.includes(lang==='vi'?'1  Chưa đúng phần nào':'1  Neither part'))
   assert.ok(!right.includes('http'))
 }
})
test('no empty or malformed lesson note and no classroom identity field',()=>{
 assert.equal(T.lesson(T.blank()),null)
 assert.throws(()=>T.note(T.blank(),false,'en'))
 assert.throws(()=>T.note(T.sample(),false,'de'))
 assert.throws(()=>T.note(T.sample(),'manual','vi'))
 assert.throws(()=>T.note(Array(16).fill(-1),true,'en'))
 const hidden=T.sample()
 hidden.pupil='Ada';hidden.actualName='Ada'
 for(const lang of ['en','vi']){
   const plain=T.note(T.sample(),false,lang)
   assert.equal(T.note(hidden,false,lang),plain)
   assert.ok(plain.includes(lang==='vi'?'NHẬP THỦ CÔNG':'MANUAL TALLY'))
   assert.ok(T.note(hidden,true,lang).includes(lang==='vi'?'MÔ PHỎNG':'SIMULATION'))
   assert.ok(!plain.includes('Ada'))
 }
})
test('all 4,096 three-slip classes route by final evidence, independent of the first round',()=>{
 for(let n=0;n<4096;n++){
  const ids=[n%16,(n>>4)%16,n>>8]
  const d=ids.reduce((v,id)=>T.add(v,Math.floor(id/4),id%4),T.blank())
  const second=ids.map(x=>x%4),count=x=>second.filter(i=>i===x).length
  const [none,evidence,rates,both]=[0,1,2,3].map(count)
  const start=none?'both':both===3?'explain':evidence>rates?'rates':rates>evidence?'evidence':'both'
  const z=T.lesson(d)
  assert.deepEqual(z.groups,[none,evidence,rates,both])
  assert.equal(z.start,start)
  const note=T.note(d,false,'en')
  assert.ok(note.includes('ferry.html#en-'+start))
  assert.deepEqual(note.split('\r\n').slice(4,8).map(v=>parseInt(v,10)),[both,evidence,rates,none])
  const after=second.reduce((v,id)=>T.add(v,0,id),T.blank())
  assert.equal(note,T.note(after,false,'en'))
 }
})
test('the proposal and counts work for one learner and for the largest supported group',()=>{
 for(const [j,expected] of ['model','weight','contrast','extend'].entries()){
  const d=T.add(T.blank(),3,j)
  assert.equal(T.lesson(d).approach,expected)
  assert.ok(!T.note(d,false,'vi').includes('undefined'))
  const full=d.map(x=>x*999)
  assert.equal(T.lesson(full).size,999)
  assert.ok(T.note(full,false,'en').includes('999  '))
 }
})
