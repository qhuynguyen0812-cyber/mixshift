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
