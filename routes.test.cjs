'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const {samples,solve,unpack}=require('./routes.js')
test('the same monthly rates allow three distinct answer sets',()=>{
  assert.deepEqual(samples.map(v=>solve(v).counts),[
    {a:5,t:1,b:2}, {a:3,t:0,b:1}, {a:4,t:0,b:0}
  ])
  for(const v of samples) for(const lang of ['en','vi'])
    assert.deepEqual(unpack('#'+lang+'-'+v.join('-')),{lang,data:v})
})
test('compare with explicit trip allocations in every schedule with 1 to 6 trips per period',()=>{
  const rows=[]
  for(let p=1;p<=6;p++) for(let q=1;q<=6;q++) {
    for(let total=0;total<=p+q;total++) {
      const choices=[]
      for(let x=0;x<=p;x++) for(let y=0;y<=q;y++) if(x+y===total) choices.push(x)
      rows.push({v:[total,p,q],choices})
    }
  }
  const outcomes=new Set()
  for(const a of rows) for(const b of rows) {
    const s=solve([...a.v,...b.v])
    const possible={a:[],b:[],t:[]}
    for(const x of a.choices) for(const y of b.choices) {
      const diff=x/a.v[1]-y/b.v[1]
      possible[diff>0?'a':diff<0?'b':'t'].push([x,y])
    }
    assert.equal(s.pairs,a.choices.length*b.choices.length)
    for(const key of ['a','b','t']) {
      assert.equal(s.counts[key],possible[key].length)
      assert.deepEqual(s.examples[key],possible[key][0]||null)
    }
    outcomes.add(Object.keys(possible).filter(k=>possible[k].length).join(''))
  }
  assert.equal(rows.length**2,82944)
  assert.equal(outcomes.size,7)
})
test('extremes, large products and empty results',()=>{
  assert.equal(solve([150,150,150,150,150,150]).pairs,22801)
  assert.deepEqual(solve([0,1,1,0,2,2]).counts,{a:0,b:0,t:1})
  assert.deepEqual(solve([300,150,150,0,150,150]).examples.a,[150,0])
})
test('reject broken link, invalid ranges, sparse input and markup',()=>{
  for(const v of [null,[],Array(6),[2,1,1,3,1,1],[0,0,1,1,1,1],[0,1,1,0,1,151],[0.5,1,1,1,1,1],[-1,2,3,4,5,6]])
    assert.throws(()=>solve(v))
  for(const h of ['','#en-1-2-3-4-5','#en-9-1-1-1-1-1','#en-1-1-1-1-1-1<svg>','#en-1-1-1-1-1-1-1','#vi-1-1-1-1-1-0'])
    assert.equal(unpack(h),null)
})
