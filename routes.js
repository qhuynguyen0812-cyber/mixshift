/* Each row is [on time all day, rush-hour trips, off-peak trips]. */
(function (root) {
  'use strict'
  const samples = [
    [5,2,4,3,3,3],
    [5,2,4,3,5,1],
    [5,5,1,3,5,1]
  ]
  function limits(row) {
    const [total,peak,quiet] = row
    if (peak < 1 || quiet < 1 || peak > 150 || quiet > 150 || total < 0 || total > peak + quiet)
      throw new RangeError('Impossible counts')
    return {total,peak,quiet,min:Math.max(0,total-quiet),max:Math.min(peak,total)}
  }
  function solve(values) {
    if (!Array.isArray(values) || values.length !== 6 || !Array.from(values).every(Number.isInteger))
      throw new TypeError('Use six integers')
    const a=limits(values.slice(0,3)), b=limits(values.slice(3))
    const examples={a:null,t:null,b:null}, counts={a:0,t:0,b:0}
    let pairs=0
    // Enumerate count tables once each. The products never exceed 22,500.
    for(let x=a.min;x<=a.max;x++) {
      for(let y=b.min;y<=b.max;y++) {
        const d=x*b.peak-y*a.peak
        const key=d>0?'a':d<0?'b':'t'
        counts[key]++
        pairs++
        if(!examples[key]) examples[key]=[x,y]
      }
    }
    return {a,b,pairs,counts,examples}
  }
  function unpack(hash) {
    if(!/^#(?:en|vi)(?:-[0-9]{1,3}){6}$/.test(hash)) return null
    const data=hash.slice(4).split('-').map(Number)
    try { solve(data) } catch { return null }
    return {lang:hash.slice(1,3), data}
  }
  // Every tie has x = (p/g)k and y = (q/g)k with g = gcd(p,q).
  // Intersect the allowable integer k ranges, without comparing rounded rates.
  function ties({a,b}){
    let g=a.peak, r=b.peak
    while(r) [g,r]=[r,g%r]
    const dx=a.peak/g, dy=b.peak/g
    const lo=Math.max(Math.ceil(a.min/dx),Math.ceil(b.min/dy))
    const hi=Math.min(Math.floor(a.max/dx),Math.floor(b.max/dy))
    return {dx,dy,lo,hi,count:Math.max(0,hi-lo+1)}
  }
  function attempt({a,b},x,y){
    for(const [row,n,line] of [[a,x,'A'],[b,y,'B']]){
      if(!Number.isInteger(n)||n<0)return {error:'whole',line}
      if(n>row.peak)return {error:'peak',line,max:row.peak}
      if(n>row.total)return {error:'day',line,max:row.total}
      if(n<row.min)return {error:'quiet',line,required:row.total-n,max:row.quiet}
    }
    const left=x*b.peak, right=y*a.peak
    return {key:left>right?'a':left<right?'b':'t',left,right,rest:[a.total-x,b.total-y]}
  }
  // Parse raw teacher input before updating the shared problem or the student's work.
  function readProblem(raw) {
    if(!Array.isArray(raw)||raw.length!==6)throw new TypeError('Use six fields')
    const values=Array.from(raw,v=>typeof v==='string' && /^[0-9]{1,3}$/.test(v)?Number(v):NaN)
    for(const i of [0,3]){
      for(const field of [i+1,i+2]){
        if(!(values[field]>=1 && values[field]<=150))return {field,error:'period'}
      }
      const max=values[i+1]+values[i+2]
      if(!(values[i]>=0 && values[i]<=max))return {field:i,error:'total',max}
    }
    return {values}
  }
  // Hold A and B's daily margins fixed. Test all legal peak allocations of B.
  // Removing a tie means that no feasible on-time allocation can tie.
  function reschedule(values) {
    const {a,b}=solve(values)
    const n=b.peak+b.quiet
    const rows=[]
    for(let p=Math.max(1,n-150);p<=Math.min(150,n-1);p++){
      const row=limits([b.total,p,n-p])
      const proof=ties({a,b:row})
      const equal=proof.count>0
      rows.push({
        peak:p,quiet:n-p,moves:Math.abs(p-b.peak),equal,proof,
        witness:equal?[proof.dx*proof.lo,proof.dy*proof.lo]:null
      })
    }
    const now=rows.find(r=>r.peak===b.peak)
    const changed=rows.filter(r=>r.equal!==now.equal)
      .sort((l,r)=>l.moves-r.moves || l.peak-r.peak)
    const minimum=changed.length?changed[0].moves:null
    return {a,b,now,rows,minimum,closest:changed.filter(r=>r.moves===minimum)}
  }
  const api={reschedule,samples,solve,unpack,attempt,ties,readProblem}
  if(typeof module!=='undefined' && module.exports) module.exports=api
  else root.RouteLab=api
})(globalThis)
