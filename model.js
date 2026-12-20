/* One row is [peak successes, peak trials, quiet successes, quiet trials]. */
(function (root) {
  'use strict'
  function measure(row, share) {
    if (!Array.isArray(row) || row.length !== 4 || !Array.from(row).every(Number.isSafeInteger))
      throw new TypeError('Use four integer counts')
    const [x, n, y, m] = row
    if (n <= 0 || m <= 0 || n > 100000 || m > 100000 || x < 0 || y < 0 || x > n || y > m)
      throw new RangeError('Invalid group counts')
    if (!Number.isInteger(share) || share < 0 || share > 100)
      throw new RangeError('Use a whole percent from 0 to 100')
    const numerator = share * x * m + (100 - share) * y * n
    const denominator = m * n
    return {
      raw: 100 * (x + y) / (n + m), weight: 100 * n / (m + n),
      peak: 100 * x / n, quiet: 100 * y / m, matched: numerator / denominator,
      numerator, denominator
    }
  }
  function compare(pair, share) {
    if (!Array.isArray(pair) || pair.length !== 2) throw new TypeError('Need two rows')
    const [a,b] = pair.map(r => measure(r, share))
    const diff = BigInt(a.numerator)*BigInt(b.denominator) - BigInt(b.numerator)*BigInt(a.denominator)
    return {a,b, winner: diff > 0n ? 'a' : diff < 0n ? 'b' : 'tie',
      gap: Number(diff) / (a.denominator * b.denominator)}
  }
  const bus = [[48,80,19,20],[10,20,72,80]]
  // Two variations of three independent transfer items. Exact results to 0.1 percentage point.
  const sets = [
    [
      {context:'quiz', share:60, pair:[[52,80,19,20],[12,20,72,80]]},
      {context:'sort', share:30, pair:[[10,20,64,80],[56,80,19,20]]},
      {context:'print',share:50, pair:[[56,80,16,20],[12,20,72,80]]}
    ], [
      {context:'quiz', share:40, pair:[[11,20,68,80],[52,80,18,20]]},
      {context:'sort', share:70, pair:[[60,80,19,20],[10,20,68,80]]},
      {context:'print',share:50, pair:[[11,20,72,80],[52,80,16,20]]}
    ]
  ]
  // Move successes between time slots while preserving all four margins.
  function redistribute(row, peak) {
    measure(row, 0)
    const [x,n,y,m] = row
    const redistributed = [peak,n,x+y-peak,m]
    measure(redistributed, 0)
    return redistributed
  }
  // Separate from the six practice items. Never send or persist an answer.
  const probes = [
    {pair:[[56,80,18,20],[12,20,68,80]],share:40},
    {pair:[[11,20,64,80],[52,80,17,20]],share:60}
  ]
  function diagnose(probe, pick, answers) {
    const {pair,share}=probe
    const c=compare(pair,share)
    if (!['a','b','u'].includes(pick) || !Array.isArray(answers) || answers.length!==2)
      throw new RangeError('Incomplete check')
    const grades=['a','b'].map((k,i)=>{
      const v=answers[i], r=c[k]
      if (!Number.isFinite(v) || v<0 || v>100) throw new RangeError('Invalid percent')
      if (v===r.matched) return 'correct'
      if (v===r.raw) return 'raw'
      if (v===(r.peak+r.quiet)/2) return 'mean'
      if (v===measure(pair[i],100-share).matched) return 'swapped'
      return 'other'
    })
    return {inference:pick==='u',grades}
  }
  const archive=[[14,20,3,5],[2,5,18,20]]
  const api = {bus, archive, measure, compare, sets, redistribute, probes, diagnose}
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.MixModel = api
})(globalThis)
