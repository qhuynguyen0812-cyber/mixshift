'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const {compare,measure,sets,bus}=require('./model.js')

test('Original counts and historical shares',()=>{
  const {a,b}=compare(bus,50)
  assert.deepEqual([a.raw,a.weight,a.peak,a.quiet,a.matched],[67,80,60,95,77.5])
  assert.deepEqual([b.raw,b.weight,b.peak,b.quiet,b.matched],[82,20,50,90,70])
})
test('Same totals, opposite rush-hour ranking',()=>{
  const alternative=[bus[0],[16,20,66,80]]
  assert.equal(compare(alternative,100).winner,'b')
  assert.equal(compare(bus,100).winner,'a')
  assert.equal(compare(alternative,100).b.raw,82)
})
test('All integer schedules agree with a ten-thousand-trip expansion',()=>{
  for(let p=0;p<=100;p++){
    const c=compare(bus,p)
    const selected = Array.from({length:100},(_,i)=> i<p ? [60,50] : [95,90])
    assert.equal(c.a.matched,selected.reduce((a,b)=>a+b[0],0)/100)
    assert.equal(c.b.matched,selected.reduce((a,b)=>a+b[1],0)/100)
    assert.equal(c.winner,'a')
    assert.equal(c.gap,(500+5*p)/100)
  }
})
test('Independent answer key for all six practice cases',()=>{
 const expected = [[77,72],[71,87.5],[75,75],[73,80],[81,60.5],[72.5,72.5]]
 sets.flat().forEach((x,i)=>{
  const {a,b}=compare(x.pair,x.share)
  assert.deepEqual([a.matched,b.matched],expected[i])
 })
})
test('Each set includes an inversion, a control and a tie',()=>{
 for(const set of sets){
  const kinds=set.map(item=>{
    const {a,b,winner}=compare(item.pair,item.share)
    if (winner==='tie') return 'tie'
    return (a.raw>b.raw)===(winner==='a') ? 'same' : 'flip'
  })
  assert.deepEqual(kinds.sort(),['flip','same','tie'])
 }
})
test('A repeated row, rescaled rows and a tie do not create a preference',()=>{
 const x=[3,7,2,9],y=[6,14,4,18]
 for(let p=0;p<=100;p++){
   assert.equal(compare([x,y],p).winner,'tie')
   assert.equal(compare([x,x],p).gap,0)
 }
})
test('Non-integer rates retain a strict winner even when displays round alike',()=>{
 const c=compare([[1,99999,0,99998],[1,100000,0,100000]],1)
 assert.equal(c.a.matched.toFixed(3),c.b.matched.toFixed(3))
 assert.equal(c.winner,'a')
})
test('Reject impossible or undefined counts',()=>{
 for(const row of [[2,1,0,1],[0,0,1,2],[-1,10,2,9],[1,2,3,0],[0,1,7,2],[0,1,0,100001]])assert.throws(()=>measure(row,0),RangeError)
 for(const row of [[],['1',1,0,1],[1,2,0.5,1],null])assert.throws(()=>measure(row,0),TypeError)
 for(const p of [-1,101,3.14,NaN,'20'])assert.throws(()=>compare(bus,p),RangeError)
})

test('The slider spans every feasible timetable for B exactly once',()=>{
 const {redistribute}=require('./model.js')
 const cases=[]
 for(let x=0;x<=20;x++)for(let y=0;y<=80;y++) if(x+y===82) cases.push([x,20,y,80])
 assert.equal(cases.length,19)
 const rows=cases.map(([x])=>redistribute(bus[1],x))
 assert.deepEqual(rows,cases)
 for(const [x,n,y,m] of rows) {
   const ranks=compare([bus[0],[x,n,y,m]],100)
   assert.equal(ranks.winner,x<12?'a':x===12?'tie':'b')
   assert.equal(ranks.b.raw,82)
 }
 for(const x of [-1,0,1,21,2.5,'8',NaN]) assert.throws(()=>redistribute(bus[1],x))
 assert.deepEqual(bus[1],[10,20,72,80])
})
test('Both checks hide the winner and separate reasoning from calculation',()=>{
 const {probes,diagnose}=require('./model.js')
 const key=[[82,75],[65,73]]
 probes.forEach((probe,i)=>{
  const [a,b]=probe.pair
  const totals=probe.pair.map(([x,n,y,m])=>x+y)
  const choices=probe.pair.map(([x,n,y,m],j)=>[Math.max(0,totals[j]-m)/n,Math.min(n,totals[j])/n])
  assert.ok(choices[0][0]<choices[1][1] && choices[0][1]>choices[1][0])
  assert.deepEqual(diagnose(probe,'u',key[i]),{inference:true,grades:['correct','correct']})
  assert.deepEqual(diagnose(probe,'a',totals),{inference:false,grades:['raw','raw']})
  const mean=([x,n,y,m])=>50*x/n+50*y/m
  const reversed=([x,n,y,m])=>(100-probe.share)*x/n+probe.share*y/m
  assert.deepEqual(diagnose(probe,'b',[mean(a),reversed(b)]).grades,['mean','swapped'])
  assert.deepEqual(diagnose(probe,'u',[0,100]).grades,['other','other'])
  for(const v of [null,[],[NaN,10],[0,-1],[101,20]])assert.throws(()=>diagnose(probe,'a',v))
  assert.throws(()=>diagnose(probe,'',key[i]))
 })
})

test('archive transfer changes leader exactly once across all 101 map shares',()=>{
  const {archive}=require('./model.js')
  assert.deepEqual(archive,[[14,20,3,5],[2,5,18,20]])
  for(let p=0;p<=100;p++){
    const {a,b,winner}=compare(archive,p)
    assert.deepEqual([a.raw,b.raw],[68,80])
    assert.equal(a.matched,(600+p)/10)
    assert.equal(b.matched,(180-p)/2)
    assert.equal(winner,p<50?'b':p>50?'a':'tie')
  }
})
test('sparse and non-integer rows cannot contaminate the percentage display',()=>{
  assert.throws(()=>measure([,20,3,5],50),TypeError)
  assert.throws(()=>measure([1.5,20,3,5],50),TypeError)
})
