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
