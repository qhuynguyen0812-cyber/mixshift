'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const {samples,solve,unpack,ties,attempt,readProblem}=require('./routes.js')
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
      const key=diff>0?'a':diff<0?'b':'t'
      possible[key].push([x,y])
      const trial=attempt(s,x,y)
      assert.equal(trial.key,key)
      assert.deepEqual(trial.rest,[a.v[0]-x,b.v[0]-y])
    }
    const {dx,dy,lo,hi,count}=ties(s)
    assert.equal(count,possible.t.length)
    assert.deepEqual(Array.from({length:count},(_,i)=>[dx*(lo+i),dy*(lo+i)]),possible.t)
    assert.equal(count===0,lo>hi)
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

test('overlap alone cannot create half a trip',()=>{
  const s=solve(samples[1])
  assert.deepEqual(ties(s),{dx:2,dy:5,lo:1,hi:0,count:0})
  assert.deepEqual(attempt(s,1,3),{key:'b',left:5,right:6,rest:[4,0]})
  assert.equal(attempt(s,1,2).key,'a')
  assert.deepEqual(attempt(s,1,1),{error:'quiet',line:'B',required:2,max:1})
})
test('diagnose the first broken capacity even if both rows fail',()=>{
  const s=solve(samples[1])
  assert.equal(attempt(s,0,0).line,'A')
  assert.deepEqual(attempt(s,3,3),{error:'peak',line:'A',max:2})
  assert.deepEqual(attempt(s,1,4),{error:'day',line:'B',max:3})
  for(const invalid of [0.5,NaN,-1,'1',null,undefined,Infinity])
    assert.deepEqual(attempt(s,1,invalid),{error:'whole',line:'B'})
})
test('ties include zero, full capacity and unequal denominators',()=>{
  assert.equal(ties(solve([150,150,150,150,150,150])).count,151)
  assert.deepEqual(ties(solve([0,150,150,0,149,1])),{dx:150,dy:149,lo:0,hi:0,count:1})
  assert.deepEqual(ties(solve([6,4,4,9,6,6])),{dx:2,dy:3,lo:1,hi:2,count:2})
})

test('teacher entries identify the exact field and keep existing counts intact',()=>{
  const source=['5','2','4','3','5','1']
  for(const field of [0,1,2,3,4,5]){
    for(const bad of ['','-1','1.5',' 2','2 ','1e2','١','0000',null,NaN,Infinity,undefined]){
      const row=source.slice()
      row[field]=bad
      const before=row.slice()
      assert.deepEqual(readProblem(row),field%3?{field,error:'period'}:{field,error:'total',max:6})
      assert.deepEqual(row,before)
    }
  }
  assert.throws(()=>readProblem(source.slice(1)),TypeError)
  assert.deepEqual(readProblem(['7','2','4','3','5','1']),{error:'total',field:0,max:6})
  assert.deepEqual(readProblem(['5','2','4','3','1','1']),{error:'total',field:3,max:2})
  assert.deepEqual(readProblem(['5','0','4','3','151','1']),{error:'period',field:1})
  assert.deepEqual(readProblem(['5','2','4','3','151','1']),{error:'period',field:4})
})
test('the published link can reproduce every accepted teacher limit',()=>{
  for(const peak of [1,2,149,150])for(const quiet of [1,2,149,150]){
    for(const total of [0,1,peak+quiet-1,peak+quiet]){
      const values=[total,peak,quiet,peak+quiet-total,quiet,peak]
      const result=readProblem(values.map(v=>String(v).padStart(3,'0')))
      assert.deepEqual(result,{values})
      for(const language of ['en','vi']){
        assert.deepEqual(unpack('#'+language+'-'+result.values.join('-')),{lang:language,data:values})
      }
    }
  }
})

// This oracle uses no gcd, range formula or RouteLab enumeration.
const {reschedule}=require('./routes.js')
test('one rescheduled departure makes an exact tie possible in case 2',()=>{
  const s=reschedule(samples[1])
  assert.equal(s.now.equal,false)
  assert.equal(s.minimum,1)
  assert.deepEqual(s.closest.map(r=>[r.peak,...r.witness]),[[4,1,2]])
  assert.deepEqual(s.rows.map(r=>r.equal),[true,true,true,true,false])
  assert.equal(reschedule([0,1,1,0,1,1]).minimum,null)
  assert.equal(reschedule([0,1,1,2,1,1]).minimum,null)
  assert.equal(reschedule([0,1,1,0,150,150]).rows.length,1)
})
test('correct when there are two equally near alternatives or only a distant solution',()=>{
  const s=reschedule([2,2,1,2,3,7])
  assert.equal(s.minimum,1)
  assert.deepEqual(s.closest.map(r=>r.peak),[2,4])
  const far=reschedule([0,1,1,2,1,7])
  assert.equal(far.minimum,6)
  assert.deepEqual(far.closest.map(r=>r.peak),[7])
  const t=reschedule([1,1,1,150,150,150])
  assert.equal(t.minimum,null)
  assert.throws(()=>reschedule([1,0,1,2,1,2]),RangeError)
  assert.throws(()=>reschedule([1.1,1,1,2,1,2]),TypeError)
})
test('every rescheduled tie and minimum agrees with direct allocation for 82944 starting timetables',()=>{
  let starts=0, alternatives=0, both=0, distant=0
  for(let p=1;p<=6;p++)for(let q=1;q<=6;q++)for(let a=0;a<=p+q;a++)
  for(let u=1;u<=6;u++)for(let v=1;v<=6;v++)for(let b=0;b<=u+v;b++){
    const data=Object.freeze([a,p,q,b,u,v])
    const s=reschedule(data)
    assert.equal(s.rows.length,u+v-1)
    const truth=[]
    for(let t=1;t<u+v;t++){
      const eq=[]
      for(let x=0;x<=p;x++)for(let y=0;y<=t;y++)
        if(x*t===p*y && a>=x && a-x<=q && b>=y && b-y<=u+v-t)eq.push([x,y])
      truth.push(eq.length>0)
      const r=s.rows[t-1]
      assert.equal(r.peak,t)
      assert.equal(r.quiet,u+v-t)
      assert.equal(r.equal,eq.length>0)
      assert.equal(r.proof.count,eq.length)
      if(eq.length){
        assert.equal(r.witness[0],eq[0][0])
        assert.equal(r.witness[1],eq[0][1])
      }else assert.equal(r.witness,null)
      alternatives++
    }
    const changes=truth.flatMap((isTie,i)=>isTie===truth[u-1]?[]:[Math.abs(i+1-u)])
    const minimum=changes.length?Math.min(...changes):null
    assert.equal(s.minimum,minimum)
    const expected=truth.flatMap((eq,i)=>eq!==truth[u-1]&&Math.abs(i+1-u)===minimum?[i+1]:[])
    assert.deepEqual(s.closest.map(r=>r.peak),expected)
    if(expected.length===2)both++
    if(minimum>=3)distant++
    starts++
  }
  assert.equal(starts,82944)
  assert.deepEqual([alternatives,both,distant],[558144,3957,17687])
  console.log({starts,alternatives,both,distant})
})
test('rescheduling never leaves the 1–150 domain at the upper edge',()=>{
  for(const n of [2,149,150,151,152,298,299,300]){
    const p=Math.min(150,n-1)
    for(const b of [0,1,n-1,n]){
      const s=reschedule([101,149,150,b,p,n-p])
      assert.equal(s.rows.length,Math.min(150,n-1)-Math.max(1,n-150)+1)
      for(const r of s.rows){
        assert.ok(r.peak>=1 && r.peak<=150 && r.quiet>=1 && r.quiet<=150)
        assert.equal(r.peak+r.quiet,n)
        const checked=solve([101,149,150,b,r.peak,r.quiet])
        assert.equal(r.proof.count,checked.counts.t)
        if(r.witness)assert.equal(attempt(checked,...r.witness).key,'t')
      }
    }
  }
})
