'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const F=require('./ferry-model')
const T=require('./tally')
test('same skill summaries, distinct overlap, no synthetic write into the manual table',()=>{
 const a=T.sample(),b=T.alternate()
 const s=T.summary(a),t=T.summary(b)
 assert.deepEqual(s.rates,t.rates)
 assert.deepEqual(s.evidence,t.evidence)
 assert.equal(T.csv(a,true),T.csv(b,true))
 assert.deepEqual(T.profile(a).groups,[0,4,1,3])
 assert.deepEqual(T.profile(b).groups,[1,3,0,4])
 assert.deepEqual(T.profile(T.blank()),{size:0,groups:[0,0,0,0],focus:'empty'})
 b.fill(0)
 assert.equal(T.profile(T.sample()).size,8)
 assert.equal(T.profile(T.alternate()).size,8)
})
test('check overlap on all 4096 ordered three-slip classes by counting final labels directly',()=>{
 for(let code=0;code<4096;code++){
  const labels=[code%16,(code>>4)%16,code>>8]
  const freq=[0,0,0,0]
  let counts=T.blank()
  for(const k of labels){
   freq[k%4]++
   counts=T.add(counts,Math.floor(k/4),k%4)
  }
  assert.deepEqual(T.profile(counts).groups,freq)
  assert.equal(T.profile(counts).size,3)
 }
 assert.throws(()=>T.profile(Array(16).fill(-1)))
})
test('every possible first log preserves margins, including 13 as the sole rough tie',()=>{
 const outcomes={a:0,b:0,tie:0}
 for(let x=0;x<=20;x++){
  const v=F.log(x)
  assert.equal(v.a.raw,70)
  assert.equal(v.b.raw,68)
  assert.deepEqual(v.rows[0],[x,20,70-x,80])
  assert.deepEqual(v.rows[1],[52,80,16,20])
  assert.equal(v.rough,x===13?'tie':x<13?'b':'a')
  outcomes[v.rough]++
 }
 assert.deepEqual(outcomes,{a:7,b:13,tie:1})
 for(const x of [-1,21,0.5,NaN,null,'0'])assert.throws(()=>F.log(x))
})
test('all 2,121 mixtures agree with direct multiplication for the fixed historical groups',()=>{
 for(let x=0;x<=20;x++)for(let n=0;n<=100;n++){
  const v=F.log(x,n)
  const A=4*n*x+(100-n)*(70-x)
  const B=n*52+(100-n)*64
  assert.equal(v.a.matched,A/80)
  assert.equal(v.b.matched,B/80)
  assert.equal(v.winner,A===B?'tie':A>B?'a':'b')
 }
 assert.deepEqual(F.parts(F.log(10).rows[0],60),[30,30])
 assert.deepEqual(F.parts(F.log(10).rows[1],60),[39,32])
})
test('all 301 possible counts include one exact tie with a lead change on either side',()=>{
 for(let n=0;n<=300;n++){
  const r=F.crossing(n)
  assert.equal(r.winner,n===200?'tie':n<200?'b':'a')
  assert.equal(r.rough+r.calm,300)
  assert.equal(r.a,70)
  assert.equal(r.b,80-n/20)
 }
 for(const x of [-1,301,.25,NaN,null])assert.throws(()=>F.crossing(x))
})
test('form distinguishes missing entries from zero, and names matches without diagnosing intent',()=>{
 for(const v of ['', ' ', '101','ab','-1','50%','6e1','3/4','0.000','NaN',null])assert.equal(F.readRates(v,'71'),null)
 assert.deepEqual(F.readRates('60,0','71.00').kind,['ok','ok'])
 assert.deepEqual(F.readRates('70','68').kind,['raw','raw'])
 assert.deepEqual(F.readRates('62,5','72.5').kind,['mean','mean'])
 assert.deepEqual(F.readRates('65','74').kind,['flipped','flipped'])
 assert.deepEqual(F.readRates('0','100').kind,['show','show'])
})
test('changing class moves exactly one square, preserving all circle positions and the margins',()=>{
 const a=T.illustration(false),b=T.illustration(true)
 for(const [slips,counts] of [[a,T.sample()],[b,T.alternate()]]){
  assert.equal(slips.length,8)
  assert.deepEqual([0,1,2,3].map(k=>slips.filter(x=>x===k).length),T.profile(counts).groups)
  assert.equal(slips.filter(x=>x&1).length,7)
  assert.equal(slips.filter(x=>x&2).length,4)
 }
 assert.deepEqual(a.map((x,i)=>b[i]-x),[0,0,0,2,0,0,0,-2])
 assert.throws(()=>T.illustration(T.sample()))
})
test('the projector accepts only fixed topics and languages',()=>{
 for(const topic of F.topics)for(const language of ['en','vi'])assert.deepEqual(F.options('#'+language+'-'+topic),{language,topic})
 for(const h of ['#vi-a-3','#vi-rates?count=4','#en-evidence-1','#vi-<test>',''])assert.deepEqual(F.options(h),{language:'en',topic:'both'})
})
