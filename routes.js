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
  const api={samples,solve,unpack}
  if(typeof module!=='undefined' && module.exports) module.exports=api
  else root.RouteLab=api
})(globalThis)
