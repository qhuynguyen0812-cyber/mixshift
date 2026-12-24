/* Two yes/no outcomes per problem. Bit 1 is recognizing insufficient
   evidence. Bit 2 is getting BOTH weighted rates right on the first try.
   The board retains a 4 by 4 table of counts, with no roster or raw answers. */
(function(root){
  'use strict'
  const model=typeof module!=='undefined'&&module.exports ? require('./model') : root.MixModel
  const blank=()=>Array(16).fill(0)
  function outcome(stage,response){
    if(stage!==0&&stage!==1)throw new RangeError('Unknown check')
    if(!response||!Array.isArray(response.answers)||response.answers.length!==2||
       !Array.from(response.answers).every(Number.isFinite))throw new TypeError('Need both rates')
    const d=model.diagnose(model.probes[stage],response.pick,response.answers)
    return Number(d.inference)+2*Number(d.grades.every(g=>g==='correct'))
  }
  function pair(before,after){
    if(![before,after].every(k=>Number.isInteger(k)&&k>=0&&k<4))throw new RangeError('Need two completed checks')
    return 4*before+after
  }
  function validate(counts){
    if(!Array.isArray(counts)||counts.length!==16||
       !Array.from(counts).every(n=>Number.isSafeInteger(n)&&n>=0&&n<=999)||
       counts.reduce((n,v)=>n+v,0)>999)throw new RangeError('Expected a small class count')
  }
  function add(counts,before,after){
    validate(counts)
    const result=counts.slice()
    result[pair(before,after)]++
    validate(result)
    return result
  }
  function summary(counts){
    validate(counts)
    const total=counts.reduce((n,v)=>n+v,0)
    const summarize=bit=>{
      const tally={before:0,after:0,gained:0,lost:0,twice:0,neither:0}
      counts.forEach((n,j)=>{
        const first=!!((j>>2)&bit),last=!!((j%4)&bit)
        if(first)tally.before+=n
        if(last)tally.after+=n
        tally[first?(last?'twice':'lost'):(last?'gained':'neither')]+=n
      })
      return tally
    }
    const evidence=summarize(1),rates=summarize(2)
    const both=counts.reduce((n,v,i)=>n+(i%4===3?v:0),0)
    const prompt=total===0?'empty':both===total?'explain':
         evidence.after<rates.after?'evidence':evidence.after>rates.after?'rates':'both'
    return {total,evidence,rates,both,prompt}
  }
  function sample(){
    return [[0,1],[0,1],[2,3],[2,2],[1,3],[1,1],[3,3],[3,1]].reduce((s,p)=>add(s,...p),blank())
  }
  // Two marginal totals cannot tell us how often the skills coincide.
  // Keep this cross-tab inside the teacher view. No individual records.
  function profile(counts) {
    const stats=summary(counts)
    const result=[0,0,0,0]
    counts.forEach((n,cell)=>{result[cell%4]+=n})
    return {size:stats.total, groups:result, focus:stats.prompt}
  }
  function alternate() {
    // Exchange the second evidence bit of 0->1 and 2->2. Preserve every
    // per-skill transition while changing how often the skills coincide.
    const d=sample()
    d[pair(0,1)]--
    d[pair(2,2)]--
    return add(add(d,0,0),2,3)
  }
  // Only simulated classes get a picture of individual slips. Arrange their
  // answers so a single square switches columns between the two pictures.
  function illustration(second){
    if(typeof second!=='boolean')throw new TypeError('Choose an example')
    const [none,evidence,rates,both]=profile(second?alternate():sample()).groups
    return [[3,both],[1,evidence],[2,rates],[0,none]].flatMap(([k,n])=>Array(n).fill(k))
  }
  function csv(counts,example){
    if(typeof example!=='boolean')throw new TypeError('Choose a data source')
    const data=summary(counts)
    if(!data.total)throw new RangeError('No completed pairs')
    const fields=['source','paired_checks','measure','before','after','only_after','only_before','both_checks','neither_check']
    const lines=['evidence','rates'].map(k=>{
      const s=data[k]
      return [example?'simulated':'manual',data.total,k,s.before,s.after,s.gained,s.lost,s.twice,s.neither]
    })
    return [fields,...lines].map(r=>r.join(',')).join('\r\n')+'\r\n'
  }
  const api=Object.freeze({outcome,pair,add,summary,blank,sample,alternate,illustration,profile,csv})
  if(typeof module!=='undefined'&&module.exports)module.exports=api
  else root.MixTally=api
})(globalThis)
