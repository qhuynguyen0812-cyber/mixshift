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
  // The teacher can save four group counts. No individual records.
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
  // The first activity can differ even when both skill totals match.
  // The class sees just the topic. Keep group counts inside the teacher's note.
  function lesson(counts){
    const {groups,size,focus}=profile(counts)
    if(!size)return null
    const [none,onlyEvidence,onlyRates,both]=groups
    const start=none?'both':focus
    const approach=none?'model':both===size?'extend':
      onlyEvidence&&onlyRates?'swap':onlyEvidence?'weight':'contrast'
    return {groups,size,start,approach}
  }
  function note(counts,example,language){
    if(typeof example!=='boolean'||!['en','vi'].includes(language))
      throw new TypeError('Choose the source and language')
    const plan=lesson(counts)
    if(!plan)throw new RangeError('No completed pairs')
    const {groups,size,start,approach}=plan
    const [none,left,right,both]=groups
    const t=(en,vi)=>language==='vi'?vi:en
    const step={
      model:t('Model both steps. Ask which counts are missing, then give both ferries the same mix of trips.',
        'Làm mẫu cả hai bước. Hỏi còn thiếu số liệu nào, rồi cho hai phà chạy cùng cơ cấu chuyến.'),
      swap:t('Ask partners to switch roles. One explains the missing counts. The other explains the weights.',
        'Mời từng cặp đổi vai. Một bạn nêu dữ kiện còn thiếu, bạn kia giải thích trọng số.'),
      weight:t('Write each product before adding. Which denominator gives the rate for that group?',
        'Viết từng phép nhân trước khi cộng. Mẫu số nào dùng để tính tỷ lệ cho mỗi nhóm?'),
      contrast:t('Keep both totals. Build two logs with different rough-water leaders.',
        'Giữ hai số tổng. Lập hai nhật ký sao cho mỗi phà dẫn đầu một lần khi sóng lớn.'),
      extend:t('Ask for a prediction before moving the slider. Why does one trip break the tie?',
        'Cho lớp dự đoán trước khi kéo thanh trượt. Vì sao chỉ một chuyến đã phá thế hòa?')
    }
    const prompt={
      both:t('Give two logs with the same totals. Use the first log to compare the ferries on a 60/40 schedule.',
             'Lập hai nhật ký có cùng số tổng. Dùng nhật ký đầu để so sánh hai phà theo cơ cấu 60/40.'),
      evidence:t('Show two possible winners in rough water with the same monthly totals.',
                 'Chứng minh mỗi phà đều có thể dẫn đầu khi sóng lớn dù số tổng tháng giữ nguyên.'),
      rates:t('Explain what changes when both ferries make 60 rough and 40 calm crossings.',
              'Giải thích điều gì thay đổi khi hai phà cùng chạy 60 chuyến sóng lớn và 40 chuyến sóng êm.'),
      explain:t('Explain the tie at 200 rough trips in the last log. Predict 199 and 201.',
                'Giải thích điểm hòa ở 200 chuyến sóng lớn trong nhật ký cuối. Dự đoán ở 199 và 201.')
    }
    const title=example?t('SIMULATION','MÔ PHỎNG'):t('MANUAL TALLY','NHẬP THỦ CÔNG')
    return [
      'Mixshift  /  '+title,
      t('Keep this note private. Small groups may be identifiable.','Giữ ghi chú này riêng tư. Nhóm nhỏ vẫn có thể bị nhận diện.'),
      '',t('AFTER THE LESSON','SAU BÀI HỌC')+'  ·  '+size+t(size===1?' paired check':' paired checks',' cặp bài'),
      both+'  '+t('Both parts','Cả hai phần'),
      left+'  '+t('Evidence only','Chỉ dữ kiện'),
      right+'  '+t('Rates only','Chỉ hai tỷ lệ'),
      none+'  '+t('Neither part','Chưa đúng phần nào'),
      '',t('NEXT LESSON','TIẾT TIẾP THEO'),step[approach],
      'ferry.html#'+language+'-'+start,
      '',t('CHECK WITHOUT HINTS','KIỂM TRA KHÔNG GỢI Ý'),prompt[start],
      t('Ask for a worked explanation. Record missing attempts separately.',
        'Yêu cầu trình bày cách làm. Ghi riêng số phiếu bỏ trống.'),
      t('These results alone cannot establish a teaching effect.',
        'Các số liệu này chưa đủ để kết luận về hiệu quả giảng dạy.'),''
    ].join('\r\n')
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
  const api=Object.freeze({outcome,pair,add,summary,blank,sample,alternate,illustration,profile,csv,lesson,note})
  if(typeof module!=='undefined'&&module.exports)module.exports=api
  else root.MixTally=api
})(globalThis)
