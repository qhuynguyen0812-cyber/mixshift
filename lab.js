'use strict'
const $ = id => document.getElementById(id)
const {bus,compare,sets} = MixModel
let vi = location.hash==='#vi'||(location.hash!=='#en'&&navigator.language.startsWith('vi')), page = 0, form = 0, mix = 50
let guess, firstGuess, split, explanation, marks = [], errors = [], latest = null
const t = (en,vn) => vi ? vn : en
const pct = n => Number(n.toFixed(2)).toLocaleString(vi?'vi-VN':'en-US')+'%'
const label = key => ({a:'A',b:'B',tie:t('Tie','Bằng nhau'),u:t('Not enough information','Chưa đủ thông tin')})[key]
const route = k => `<span class="badge ${k}">${k.toUpperCase()}</span>`
const trip = () => [t('Rush hour','Cao điểm'),t('Off-peak','Thấp điểm')]
const stageNames = () => [t('Predict','Dự đoán'),t('Inspect','Phân tích'),t('Remix','Thử nghiệm'),t('Apply','Vận dụng')]
function draw(focus=true) {
  document.documentElement.lang=vi?'vi':'en'
  document.title=t('Mixshift · The commuter lab','Mixshift · Phòng học xe buýt')
  $('lang').textContent=vi?'English':'Tiếng Việt'
  $('guide').textContent=t('Teacher guide','Giáo viên')
  $('reset').setAttribute('aria-label',$('reset').title=t('Restart lesson','Học lại từ đầu'))
  $('close').setAttribute('aria-label',t('Close','Đóng'))
  $('steps').innerHTML=stageNames().map((n,j)=>`<li ${j===page?'aria-current="step"':''} class="${j<page?'done':''}"><i>${j<page?'✓':j+1}</i>${n}</li>`).join('')
  $('create').textContent=t('Create a problem ↗','Tạo bài mới ↗')
  $('create').href='challenge.html#'+(vi?'vi':'en')+'-5-2-4-3-3-3'
  $('foot').textContent=t('Simulated data  /  Saved only on this screen','Dữ liệu mô phỏng  /  Chỉ lưu tạm trên trang này')
  $('probeSlot').innerHTML=(page===0&&!firstGuess&&probes.length===0)||probes.length===2 ? probeButton() : ''
  $('method').textContent=t('How the math works','Cách tính')
  $('lesson').innerHTML=[predict,inspect,remix,apply][page]()
  if(page===2) updateMix()
  if(focus){$('title').focus({preventScroll:true}); window.scrollTo(0,0)}
}
function head(title,sub) {
  return `<h1 id="title" tabindex="-1">${title}</h1><p class="intro">${sub}</p>`
}
function choice(key,options,pick) {
  return `<div class="choices">${options.map(([value,name])=>`<button class="option ${pick===value?'chosen':''}" data-item="${key}" data-value="${value}" aria-pressed="${pick===value}"><i></i>${name}</button>`).join('')}</div>`
}
const next = (name,enabled=true,action='next')=>`<button type="button" class="primary" data-action="${action}" ${enabled?'':'disabled'}>${name} <span aria-hidden="true">→</span></button>`
const back = ()=>`<button class="back" data-action="back">← ${t('Back','Quay lại')}</button>`
function predict(){
 const c=compare(bus,50)
 return head(t('Which bus would you take?','Bạn sẽ chọn tuyến xe nào?'),t('Two lines, the same stops. The depot tracked 100 trips on each line last month.','Hai tuyến cùng đi qua các trạm giống nhau. Tháng trước, bến xe ghi nhận 100 chuyến mỗi tuyến.'))+
 `<div class="grid"><article class="poster">${street()}
 <div class="board"><div class="eyebrow">${t('Central Station','Bến Trung Tâm')} <span>⟶</span> ${t('Campus','Đại học')}</div>
 ${['a','b'].map(k=>`<div class="row">${route(k)}<div class="stat"><b>${t('Line ','Tuyến ')+label(k)}</b><small>${c[k].raw}${t(' of 100 on time','/100 chuyến đúng giờ')}</small></div><span class="rate">${pct(c[k].raw)}</span></div>`).join('')}
 </div></article>
 <article class="task"><div class="eyebrow">${t('Your prediction','Dự đoán của bạn')}</div>
 <h2>${t('Which line was more reliable at rush hour?','Tuyến nào đúng giờ hơn vào giờ cao điểm?')}</h2>
 <p>${t('Use only the totals on the board. You’ll get the full timetable next.','Chỉ dùng số liệu tổng trên bảng. Bạn sẽ xem chi tiết ở bước sau.')}</p>
 ${choice('guess',[['a',t('Line A','Tuyến A')],['b',t('Line B','Tuyến B')],['u',label('u')]],guess)}
 ${next(t('Reveal timetable','Xem bảng chi tiết'),!!guess)}
 </article></div>`
}
function table(pair,names,transfer=false){
 return `<table><caption>${transfer?t('Successes / attempts','Thành công / số lần'):t('On time / total','Đúng giờ / tổng số')}</caption><thead><tr><th scope="col">${transfer?t('Group','Nhóm'):t('Line','Tuyến')}</th>${names.map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${pair.map((r,i)=>{
 const v=MixModel.measure(r,50)
 return `<tr><th scope="row">${route(i?'b':'a')}</th><td>${r[0]} / ${r[1]}<strong>${pct(v.peak)}</strong></td><td>${r[2]} / ${r[3]}<strong>${pct(v.quiet)}</strong></td></tr>`
 }).join('')}</tbody></table>`
}
function inspect(){
 const first=guess==='u'?t('Correct. The totals hid the schedule.','Đúng rồi. Tổng số đã che mất lịch chạy.'):guess==='a'?t('A did better, but the totals alone couldn’t prove it.','A đúng giờ hơn, nhưng riêng số tổng chưa chứng minh được điều đó.'):t('B led overall. Look what happens within each time slot.','B dẫn đầu khi gộp chung. Hãy xem riêng từng khung giờ.')
 return head(t('One month, two stories','Một tháng, hai câu chuyện'),first)+
 `<div class="grid"><article class="card">${table(bus,trip())}
 <h3>${t('When each line ran','Lịch chạy từng tuyến')}</h3>
 ${['a','b'].map(k=>{const n=compare(bus,50)[k].weight;return `<div class="mixbar">${route(k)}<div class="stacks"><b style="width:${n}%">${n}</b><span>${100-n}</span></div></div>`}).join('')}
 <div class="legend"><span>◼ ${trip()[0]}</span><span>◻ ${trip()[1]}</span></div>
 <button class="proof" data-action="proof">${t('Can the same totals tell another story?','Cùng số tổng có thể cho kết luận khác?')} ↗</button></article>
 <article class="task"><div class="eyebrow">${t('Across 100 trips','Trong 100 chuyến')}</div>
 <h2>${t('How can B win overall?','Vì sao B dẫn đầu khi gộp chung?')}</h2>
 <p>${t('A leads at rush hour (60% vs 50%) and off-peak (95% vs 90%). Yet B wins 82% to 67% across all trips.','A hơn vào cả giờ cao điểm (60% so với 50%) và thấp điểm (95% so với 90%). Gộp lại, B hơn với 82% so với 67%.')}</p>
 ${choice('split',[['more',t('B ran more trips in total.','Tổng số chuyến của B lớn hơn.')],['mix',t('B ran more of its trips off-peak.','B chạy nhiều chuyến hơn vào giờ thấp điểm.')],['mean',t('The totals must be wrong.','Chắc số liệu tổng bị sai.')]],split)}
 <div id="hint" aria-live="polite">${splitHint()}</div>
 ${next(t('Match the schedules','Thử cùng lịch chạy'),split==='mix')}${back()}</article></div>`
}
function splitHint(){
 return !split?'':split==='mix'?t('Exactly. B ran 80 trips in the easier time slot, A only 20. This reversal is Simpson’s paradox.','Chính xác. B chạy 80 chuyến vào khung giờ thuận lợi hơn, A chỉ có 20. Đây là nghịch lý Simpson.'):split==='more'?t('Add both denominators in each row. Both lines ran 100 trips. Try again.','Cộng hai mẫu số mỗi dòng. Cả hai đều chạy 100 chuyến. Thử lại nhé.'):t('Add the successes. A has 48 + 19 and B has 10 + 72. Look at the bars.','Cộng số chuyến đúng giờ. A có 48 + 19, B có 10 + 72. Hãy xem biểu đồ.')
}
function remix(){
 return head(t('Give both lines the same schedule','Cho hai tuyến cùng lịch chạy'),t('Keep each time slot’s on-time rate fixed. Change how often both lines run at rush hour.','Giữ nguyên tỷ lệ đúng giờ trong từng khung giờ. Thay đổi tỷ trọng chuyến cao điểm của cả hai tuyến.'))+
 `<div class="grid"><article class="card">
 <label class="range" for="mix">${t('Rush-hour share','Tỷ trọng cao điểm')} <output id="ratio" for="mix"></output></label>
 <input type="range" id="mix" min="0" max="100" step="1" value="${mix}">
 <div class="preset">${[0,20,50,80,100].map(x=>`<button data-pick="${x}">${x}%</button>`).join('')}</div>
 <div id="rates"></div><div id="diff" role="status"></div>
 <p class="micro">${t('These are weighted estimates. The schedule was changed on paper only.','Đây là ước tính có trọng số. Lịch chạy chỉ thay đổi trong mô hình.')}</p></article>
 <article class="task"><div class="eyebrow">${t('Test a claim','Kiểm tra giả thuyết')}</div>
 <h2>${t('Can B ever lead on a shared schedule?','B có thể hơn khi cùng lịch chạy không?')}</h2>
 <p>${t('Try both ends of the slider. Find a reason that works for every mix.','Thử hai đầu thanh trượt. Tìm lý do đúng với mọi tỷ trọng.')}</p>
 ${choice('explanation',[['some',t('Yes, if most trips are off-peak.','Có, nếu phần lớn chuyến là thấp điểm.')],['one',t('No, because A leads at 50%.','Không, vì A hơn khi tỷ trọng là 50%.')],['all',t('No, A leads in both time slots.','Không, A hơn trong cả hai khung giờ.')]],explanation)}
 <div id="hint" aria-live="polite">${mixHint()}</div>
 ${next(t('Try a new example','Thử tình huống mới'),explanation==='all')}${back()}</article></div>`
}
function mixHint(){
 return !explanation?'':explanation==='all'?t('Right. A’s lead is a weighted average of 5 and 10 percentage points, so it stays positive.','Đúng. Khoảng cách là trung bình có trọng số của 5 và 10 điểm phần trăm nên luôn dương.'):explanation==='some'?t('At 0% rush hour, A scores 95% and B scores 90%. Try again.','Khi không chạy cao điểm, A đạt 95% và B đạt 90%. Thử lại nhé.'):t('One setting cannot prove all the others. What is true at both ends?','Một tỷ trọng chưa chứng minh được mọi trường hợp. Hai đầu thanh có điểm chung gì?')
}
function updateMix(){
 const c=compare(bus,mix)
 $('ratio').textContent=pct(mix)
 $('mix').value=mix
 $('mix').setAttribute('aria-valuetext',pct(mix)+' '+trip()[0])
 $('rates').innerHTML=['a','b'].map(k=>`<div class="weighted"><div>${route(k)} <strong>${pct(c[k].matched)}</strong></div>
 <div class="bar ${k}"><b style="width:${c[k].matched}%"></b></div>
 <small>${pct(mix)} × ${pct(c[k].peak)} + ${pct(100-mix)} × ${pct(c[k].quiet)}</small></div>`).join('')
 $('diff').textContent=t('A leads by ','A hơn ')+pct(c.gap).slice(0,-1)+t(' percentage points',' điểm phần trăm')
 document.querySelectorAll('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.pick)===mix))
}
function scenario(key) {
  return {
    quiz:[t('Quiz scores','Điểm bài tập'),t('Two classes attempted different questions. Compare their success rates.','Hai lớp làm các câu hỏi khác nhau. So sánh tỷ lệ trả lời đúng.'),t('Hard','Khó'),t('Easy','Dễ')],
    sort:[t('Parcel sorting','Phân loại hàng'),t('Two sorting teams handle different parcels. Compare their accuracy.','Hai nhóm phân loại các kiện khác nhau. So sánh tỷ lệ phân loại đúng.'),t('Bulky','Cồng kềnh'),t('Small','Nhỏ')],
    print:[t('Print jobs','In tài liệu'),t('Two printers handle different files. Compare their success rates.','Hai máy in xử lý các tệp khác nhau. So sánh tỷ lệ in thành công.'),t('Photos','Ảnh'),t('Text','Văn bản')]
  }[key]
}
function recordTable(){
 return `<table class="summary"><caption>${t('First attempts · version ','Lần đầu trả lời · bộ ')}${form+1}</caption>
 <thead><tr><th>${t('Case','Bài')}</th><th>${t('Yours','Bạn tính')}</th><th>${t('Expected','Đáp án')}</th></tr></thead>
 <tbody>${marks.map((entry,i)=>{
 const item=sets[form][i], c=compare(item.pair,item.share)
 return `<tr><th>${entry.ok?'✓':'×'} ${scenario(item.context)[0]}</th><td>${pct(entry.a)}<br>${pct(entry.b)}</td><td>${pct(c.a.matched)}<br>${pct(c.b.matched)}</td></tr>`
 }).join('')}</tbody></table>`
}
let itemIndex=0, unlocked=false
function apply(){
 if (itemIndex===3){
  const score=marks.filter(m=>m.ok).length
  return head(t('Your field notes','Ghi chép của bạn'),t('Each row shows A first and B second. A case earns one point when both rates are right on the first try.','Mỗi dòng ghi A trước, B sau. Mỗi bài được một điểm nếu cả hai tỷ lệ đều đúng ở lần đầu.'))+
  `<div class="grid"><article class="card"><h2>${score} / 3 · ${t('Transfer check','Bài vận dụng')}</h2>${recordTable()}
  <p>${t('Initial prediction','Dự đoán ban đầu')} · ${label(firstGuess)}</p>
  <p>${t('Steps revisited','Bước cần thử lại')} · ${errors.length?[...new Set(errors)].map(e=>e==='split'?stageNames()[1]:stageNames()[2]).join(', '):t('None','Không')}</p>
  </article><article class="task"><div class="eyebrow">${t('Take it further','Suy nghĩ thêm')}</div>
  <h2>${t('What do the totals hide?','Tổng số đã che điều gì?')}</h2>
  <p>${t('Before comparing two rates, check which groups are in the denominators. Use the actual mix for a historical total and a shared mix for a matched comparison.','Trước khi so tỷ lệ, hãy xem các nhóm trong mẫu số. Dùng cơ cấu thực tế để mô tả quá khứ và cơ cấu chung để so sánh cùng điều kiện.')}</p>
  <p>${t('Can we claim the bus line caused the difference? What else might matter?','Có thể kết luận tuyến xe là nguyên nhân tạo ra khác biệt không? Còn yếu tố nào khác?')}</p>
  ${probes.length===1?'<p>'+probeButton()+'</p>':''}
  <p><a class="proof" target="_blank" rel="noopener" href="challenge.html#${vi?'vi':'en'}-5-2-4-3-5-1">${t('Can one trip make a tie possible? ↗','Đổi giờ một chuyến có thể tạo kết quả hòa? ↗')}</a></p>
  ${next(t('Print results','In kết quả'),true,'print')}
  <button class="back" data-action="again">${t('Try the other set','Thử bộ bài còn lại')}</button></article></div>`
 }
 const item=sets[form][itemIndex],s=scenario(item.context),q=item.share
 return head(s[0],s[1])+`<div class="grid"><article class="card">${table(item.pair,s.slice(2),true)}
 <h3>${t('Target mix for both groups','Cơ cấu chung cho hai nhóm')}</h3><div class="stacks target"><b style="width:${q}%">${pct(q)}</b><span>${pct(100-q)}</span></div>
 <div class="legend"><span>◼ ${s[2]}</span><span>◻ ${s[3]}</span></div>
 </article><article class="task">
 <div class="eyebrow">${t('Check ','Bài ')}${itemIndex+1} / 3 · ${t('Set ','Bộ ')}${form+1}</div>
 <h2>${t('What rates would you expect?','Tỷ lệ dự kiến là bao nhiêu?')}</h2>
 <p>${t('Use the same mix for both. Enter percentages to one decimal place if needed.','Dùng cùng cơ cấu cho cả hai. Điền phần trăm, giữ một chữ số thập phân nếu cần.')}</p>
 <form id="exercise"><div class="fields">${['a','b'].map(k=>`<label>${label(k)} <input id="answer-${k}" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="?" value="${unlocked?pct(compare(item.pair,q)[k].matched).slice(0,-1):''}" ${unlocked?'readonly':''}> %</label>`).join('')}</div>
 <div id="hint" role="status">${latest===false?invalidRate():marks[itemIndex]?feedback(item,unlocked?undefined:latest):''}</div>
 ${unlocked?next(itemIndex===2?t('See results','Xem kết quả'):t('Next case','Bài kế'),true,'item'):'<button class="primary">'+t('Check my rates','Kiểm tra')+'</button>'}
 </form>${itemIndex===0&&!marks.length?back():''}</article></div>`
}
function feedback(item,current){
 const c=compare(item.pair,item.share),m=current||marks[itemIndex]
 if(!unlocked){
  const k=m.a!==c.a.matched?'a':'b'
  const avg=m[k]===(c[k].peak+c[k].quiet)/2
  const raw=m[k]===c[k].raw
  return t('Check ','Xem lại ')+label(k)+'. '+(raw?t('That matches a historical total.','Đó là số tổng cũ.'):avg?t('A simple average assumes an even split.','Trung bình cộng giả định hai phần bằng nhau.'):t('Weight each column first.','Hãy tính trọng số từng cột.'))+
   ` ${pct(item.share)} × ${pct(c[k].peak)} + ${pct(100-item.share)} × ${pct(c[k].quiet)}.`
 }
 return (m.ok?t('Correct on the first try.','Đúng ngay lần đầu.'):t('Correct after revision.','Đã sửa đúng.'))+' '+t('Original','Ban đầu')+' '+pct(c.a.raw)+' / '+pct(c.b.raw)+'. '+t('Matched','Cùng cơ cấu')+' '+pct(c.a.matched)+' / '+pct(c.b.matched)+' · '+(c.winner==='tie'?label('tie'):label(c.winner)+t(' leads',' cao hơn'))+'.'
}
const invalidRate=()=>t('Use 0 to 100, with at most one decimal place.','Nhập từ 0 đến 100, tối đa một chữ số thập phân.')
function check(e){
 e.preventDefault()
 if(unlocked)return
 const item=sets[form][itemIndex], c=compare(item.pair,item.share)
 const result={ok:true}
 for(const k of ['a','b']){
  const input=$('answer-'+k), v=input.value.trim().replace(',','.')
  if(!/^\d{1,3}(\.\d)?$/.test(v)||Number(v)>100){
   latest=false
   $('hint').textContent=invalidRate()
   input.focus();return
  }
  result[k]=Number(v)
  if(result[k]!==c[k].matched)result.ok=false
 }
 latest=result
 if(!marks[itemIndex])marks.push(result)
 unlocked=result.ok
 if(unlocked){
   draw(false)
   const el=$('hint');el.tabIndex=-1;el.focus()
 }else{
  $('hint').textContent=feedback(item,result)
  $('answer-'+(result.a!==c.a.matched?'a':'b')).select()
 }
}
function panel(title,body){
 $('sheetBody').innerHTML=`<h2 id="sheetTitle">${title}</h2>`+body
 $('sheet').showModal()
}
function openProof(){
 const [x,n,y,m]=bus[1], lo=Math.max(0,x+y-m), hi=Math.min(n,x+y)
 panel(t('Keep the totals. Change the winner.','Giữ tổng số, đổi thứ hạng'),`
 <p>${t('B still has 82 on-time trips. Swap one on-time trip in one slot for a late trip in the other. What is the smallest rush-hour count that puts B ahead?','B vẫn có 82 chuyến đúng giờ. Đổi một chuyến đúng giờ ở khung này với một chuyến trễ ở khung kia. Cần ít nhất bao nhiêu chuyến đúng giờ cao điểm để B vượt A?')}</p>
 <label for="swaps" class="range">${t('B on time at rush hour','B đúng giờ cao điểm')} <output id="held" for="swaps"></output></label>
 <input id="swaps" type="range" min="${lo}" max="${hi}" value="${x}">
 <div class="preset">${[lo,x,16,hi].map(v=>`<button data-swap="${v}">${v===x?t('Original','Gốc'):v}</button>`).join('')}</div>
 <div id="proofTable"></div>
 <p class="note" id="finding" role="status"></p>
 <details><summary>${t('Why only 19 possibilities?','Vì sao chỉ có 19 cách?')}</summary>
 <p>${t('At most 80 successes fit off-peak, so at least 2 of 82 must be at rush hour. At most 20 fit at rush hour. A has 60%, so 12 out of 20 ties A and 13 is the first win for B.','Tối đa 80 chuyến đúng giờ lúc thấp điểm, nên ít nhất 2 trong 82 chuyến phải ở giờ cao điểm. Giờ cao điểm chỉ có 20 chuyến. A đạt 60% nên B hòa ở 12/20 và bắt đầu vượt ở 13/20.')}</p></details>`)
 const set=v=>{
   const pair=[bus[0],MixModel.redistribute(bus[1],v)]
   const c=compare(pair,100)
   $('swaps').value=v
   $('held').textContent=v+' / '+n
   $('proofTable').innerHTML=table(pair,trip())
   $('finding').textContent=t('Rush hour','Cao điểm')+' · '+(c.winner==='tie'?label('tie'):label(c.winner)+t(' leads',' dẫn đầu'))+' · A 60% / B '+pct(c.b.peak)+'. '+t('Monthly totals','Cả tháng')+' · A '+pct(c.a.raw)+' / B '+pct(c.b.raw)+'.'
   document.querySelectorAll('[data-swap]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.swap===v)))
 }
 $('swaps').oninput=e=>set(+e.target.value)
 document.querySelectorAll('[data-swap]').forEach(b=>b.onclick=()=>set(+b.dataset.swap))
 set(x)
}
let probes=[], draftCheck=null
function slipMarkup(){
 if(probes.length!==2)return ''
 const names=vi?['Chưa đúng','Dữ kiện','Hai tỷ lệ','Cả hai']:['Neither','Evidence','Rates','Both']
 const values=probes.map((response,i)=>names[MixTally.outcome(i,response)])
 return `<details class="classSlip"><summary>${t('Class slip · optional','Phiếu lớp · tự chọn')}</summary>
 <p>${t('If you choose to take part, copy these two labels on one slip. Leave your name off. No answers are sent.','Nếu muốn tham gia, hãy chép hai nhãn này lên cùng một phiếu, không ghi tên. Trang không gửi câu trả lời đi.')}</p>
 <div class="slipPair">${values.map((v,i)=>`<div><small>${i?t('After · Workshop','Sau bài · Xưởng'):t('Before · Kitchen','Trước bài · Bếp')}</small><strong>${v}</strong></div>`).join('')}</div>
 <p class="micro">${t('Evidence means you spotted missing information. Rates means both calculations were correct. Both means you did both.','Dữ kiện là nhận ra còn thiếu thông tin. Hai tỷ lệ là tính đúng cả hai phép tính. Cả hai là đạt cả hai tiêu chí.')}</p>
 </details>`
}
function probeButton(){
 const caption=[t('Before · 2 min check','Trước bài · 2 phút'),t('After · 2 min check','Sau bài · 2 phút'),t('Compare both checks','So sánh hai lần')][probes.length]
 return `<button type="button" class="probeLink" data-action="probe">${caption} ↗</button>`
}
function openProbe(){
 const i=probes.length
 if(i===0&&(page!==0||firstGuess))return
 if(i===1&&(page!==3||itemIndex!==3))return
 const stage=[t('Before the lesson','Trước bài học'),t('After the lesson','Sau bài học'),t('Compare your thinking','So sánh cách suy luận')][i]
 if(i===2){
   panel(stage,`<p>${t('These are your first answers to two different problems. A change alone cannot show that the lesson caused it.','Đây là câu trả lời đầu tiên cho hai bài khác nhau. Chưa thể quy thay đổi cho bài học.')}</p>`+
    slipMarkup()+probes.map((p,j)=>{
      const q=MixModel.probes[j], c=compare(q.pair,q.share), d=MixModel.diagnose(q,p.pick,p.answers)
      const tips={correct:t('Correct','Đúng'),raw:t('Matches the historical total','Trùng tỷ lệ gộp'),mean:t('Matches an equal split','Trùng cách chia đều'),swapped:t('Matches the weights in reverse','Trùng cách đảo trọng số'),other:t('Recheck each weight','Kiểm tra lại trọng số')}
      return `<section class="note"><h3>${j+1} · ${j?t('Workshop','Xưởng'):t('Kitchen','Bếp')}</h3>
      <p>${t('With totals only','Chỉ xem số tổng')} · ${label(p.pick)} ${d.inference?'✓':'×'}</p>
      ${['a','b'].map((k,n)=>`<p><b>${label(k)} · ${pct(p.answers[n])} → ${pct(c[k].matched)}</b> · ${tips[d.grades[n]]}<br><small>${pct(q.share)} × ${pct(c[k].peak)} + ${pct(100-q.share)} × ${pct(c[k].quiet)}</small></p>`).join('')}</section>`
    }).join('')+`<p>${t('Neither total tells you the large-order winner. Explain which counts were missing. A numerical match is a clue, so describe how you calculated each rate.','Cả hai lần đều thiếu dữ kiện để biết ai hơn ở đơn lớn. Còn thiếu những số nào? Hai kết quả trùng nhau chỉ là gợi ý. Hãy giải thích cách tính của bạn.')}</p>`)
   return
 }
 const q=MixModel.probes[i], c=compare(q.pair,q.share)
 const setting=i?t('Two workshops completed these orders on time.','Hai xưởng hoàn thành đúng hạn số đơn sau.'):t('Two kitchens completed these orders on time.','Hai bếp hoàn thành đúng hạn số đơn sau.')
 // The first choice must survive closing the sheet once the split is visible.
 const p=draftCheck??(draftCheck={})
 function render(){
  const chosen=!!p.pick
  const markup=`<p>${setting} <b>A · ${c.a.raw}/100 &nbsp; B · ${c.b.raw}/100</b></p>`+
   (chosen?`${table(q.pair,[t('Large','Lớn'),t('Small','Nhỏ')],true)}
   <p>${t('Estimate each on-time percentage if both handle','Tính tỷ lệ đúng hạn nếu cả hai cùng xử lý')} <b>${pct(q.share)} ${t('large orders.','đơn lớn.')}</b></p>
   <form id="probeForm"><div class="fields">${['a','b'].map(k=>`<label>${label(k)}<input id="probe-${k}" inputmode="decimal" autocomplete="off" maxlength="6"> %</label>`).join('')}</div>
   <p id="probeError" role="alert"></p><button class="primary">${t('Record my answers','Ghi câu trả lời')}</button></form>`
   :`<h3>${t('From these totals alone, who had the higher on-time rate for large orders?','Chỉ với số tổng, bên nào có tỷ lệ đúng hạn cao hơn khi xử lý đơn lớn?')}</h3>
   <div class="choices">${['a','b','u'].map(k=>`<button class="option" data-probe="${k}">${label(k)}</button>`).join('')}</div>
   <p class="micro">${t('Optional. Feedback appears after both checks. Responses stay in this tab until reset or reload.','Tự chọn. Xem nhận xét sau hai lần làm. Câu trả lời chỉ ở trong thẻ này đến khi đặt lại hoặc tải lại.')}</p>`)
  if(!$('sheet').open)panel(stage,markup)
  else{
   $('sheetBody').innerHTML=`<h2 id="sheetTitle" tabindex="-1">${stage}</h2>`+markup
   $('sheetTitle').focus()
  }
  if(!chosen){
   document.querySelectorAll('[data-probe]').forEach(b=>b.onclick=()=>{p.pick=b.dataset.probe;render()})
   return
  }
  for(const k of ['a','b']){
   const node=$('probe-'+k)
   node.value=p[k]??''
   node.oninput=()=>{p[k]=node.value}
  }
  $('probeForm').onsubmit=e=>{
   e.preventDefault()
   const inputs=[$('probe-a'),$('probe-b')]
   const values=inputs.map(el=>el.value.trim().replace(',','.'))
   const bad=values.findIndex(v=>!/^\d{1,3}(\.\d)?$/.test(v)||Number(v)>100)
   if(bad>=0){
    $('probeError').textContent=t('Use 0 to 100, with at most one decimal place.','Nhập từ 0 đến 100, tối đa một chữ số thập phân.')
    inputs[bad].focus()
    return
   }
   if(p!==draftCheck||probes.length!==i)return
   probes.push({pick:p.pick,answers:values.map(Number)})
   draftCheck=null
   $('sheet').close()
   if(i===0){
    $('probeSlot').innerHTML=''
    $('guide').focus()
    panel(t('First check saved here','Đã ghi lần đầu'),`<p>${t('Close this panel and try the bus lesson. Take the second check at the end to see feedback.','Đóng bảng này và thử bài xe buýt. Làm lần hai sau bài học để xem nhận xét.')}</p>`)
   }else{
    draw(false)
    $('probeSlot').querySelector('button').focus()
    openProbe()
   }
  }
 }
 render()
}
function guide(){
 panel(t('A 10-minute lesson','Bài học 10 phút'),`<h3>${t('Goal · ages 14+','Mục tiêu · từ 14 tuổi')}</h3>
 <p>${t('Students will distinguish a historical total from a comparison under a shared mix and justify an answer with two weighted rates. They need fractions and percentages.','Người học phân biệt tỷ lệ thực tế với tỷ lệ cùng cơ cấu, rồi dùng hai tỷ lệ có trọng số để giải thích. Cần biết phân số và phần trăm.')}</p>
 <a class="proof classBoard" target="_blank" rel="noopener" href="teacher.html#${vi?'vi':'en'}">${t('Open the class tally ↗','Mở bảng tổng hợp lớp ↗')}</a>
 <p>${t('Try the eight simulated slips first. For a class, use only the two labels on each voluntary slip. No learner data is sent to the board.','Thử tám phiếu mẫu trước. Khi dạy, chỉ dùng hai nhãn trên mỗi phiếu tự nguyện. Trang học không gửi dữ liệu lên bảng.')}</p>
 <a class="proof" target="_blank" rel="noopener noreferrer" href="ferry.html#${vi?'vi':'en'}-both">${t('Teach with two ferries ↗','Luyện với hai tuyến phà ↗')}</a>
  <p>${t('Ask for two logs with the same totals and opposite winners. Then ask why the lead changes. This separate tab has a blank worksheet and no class counts.','Yêu cầu lập hai nhật ký cùng số tổng nhưng khác bên dẫn đầu. Hỏi vì sao kết quả đổi. Thẻ mới có đề in trắng và không có số liệu lớp.')}</p>
  <p>${t('Optional paired check. Before predicting, take the kitchen check below the bus board. At the end, take the workshop check. Compare the first answers before discussing the reasoning.','Bài kiểm tra hai lần tùy chọn. Trước khi dự đoán, làm bài về hai bếp dưới bảng xe buýt. Cuối bài làm bài về hai xưởng. So sánh câu trả lời ban đầu trước khi thảo luận.')}</p>
 <h3>${t('Before showing the split · 2 min','Trước khi xem chi tiết · 2 phút')}</h3>
 <p>${t('Ask for a silent prediction. What additional counts would you request? A correct guess without evidence is still a guess.','Yêu cầu từng bạn dự đoán. Cần biết thêm số liệu nào? Đoán đúng mà thiếu bằng chứng vẫn chỉ là đoán.')}</p>
 <h3>${t('In pairs · 4 min','Theo cặp · 4 phút')}</h3>
 <p>${t('One student defends B for the observed month. The other defends A for a rider who travels only at peak hours. Swap roles and compare a shared schedule. Ask why testing a single mix is insufficient.','Một bạn bảo vệ B cho tháng đã qua. Bạn kia bảo vệ A cho hành khách chỉ đi giờ cao điểm. Đổi vai và thử cùng lịch. Tại sao chỉ thử một tỷ trọng là chưa đủ?')}</p>
 <p><a class="proof" href="${$('create').href}" target="_blank" rel="noopener">${t('Create a problem with different trip counts ↗','Tự tạo bài với số chuyến khác ↗')}</a></p>
 <p><a class="proof" target="_blank" rel="noopener" href="challenge.html#${vi?'vi':'en'}-5-2-4-3-5-1">${t('Try a schedule with no tie ↗','Thử một lịch không thể hòa ↗')}</a> ${t('After checking the first answer, ask for the fewest trips B must move to make a tie possible. Ask for a pair of equal fractions.','Sau khi kiểm tra, hỏi cần đổi giờ ít nhất mấy chuyến của B để có thể hòa. Yêu cầu học sinh nêu hai phân số bằng nhau.')}</p>
 <p><a class="proof" href="archive.html#${vi?'vi':'en'}" target="_blank" rel="noopener">${t('One week later · Archive shift ↗','Sau một tuần · Ca trực thư viện ↗')}</a> ${t('Print the blank page. Cover Part 2 until learners commit to a choice. Use the key after collecting their explanations.','In đề trống. Che phần 2 đến khi từng bạn chọn xong. Đối chiếu đáp án sau khi thu phần giải thích.')}</p>
 <h3>${t('Exit check · 4 min','Đánh giá cuối giờ · 4 phút')}</h3>
 <p>${t('Use set 1 independently. Print the summary before resetting. Use set 2 another day. Score the explanation separately. Give one point each for naming the unequal mix, justifying the range with both endpoints, and naming a possible confounder such as weather.','Làm bộ 1 độc lập. In kết quả trước khi đặt lại. Hôm khác làm bộ 2. Chấm riêng phần giải thích. Mỗi ý một điểm nếu nêu được cơ cấu khác nhau, chứng minh khoảng chênh bằng hai đầu mút và chỉ ra yếu tố gây nhiễu như thời tiết.')}</p>
 <details><summary>${t('Teacher answer key','Đáp án cho giáo viên')}</summary>
 <p>${t('The totals alone are insufficient. A leads by 5 to 10 percentage points on any shared mix.','Tổng số chưa đủ. A luôn hơn từ 5 đến 10 điểm phần trăm khi cùng cơ cấu.')}</p>
 ${sets.map((set,j)=>`<p>${j+1} · A / B<br>${set.map(i=>{const c=compare(i.pair,i.share);return scenario(i.context)[0]+' '+pct(c.a.matched)+' / '+pct(c.b.matched)}).join('<br>')}</p>`).join('')}
 </details>`)
}
function restart(other=false){
 if($('sheet').open)$('sheet').close()
 form=other?1-form:0
 page=other?3:0
 if (!other){probes=[];draftCheck=null;firstGuess=guess=split=explanation=undefined;mix=50;errors=[]}
 itemIndex=0;marks=[];unlocked=false;latest=null;draw()
}
$('guide').onclick=guide
function chooseLanguage(nextLanguage){
 if(nextLanguage===vi)return
 const vals=['a','b'].map(k=>$('answer-'+k)?.value)
 vi=nextLanguage;draw(false)
 if(!unlocked)vals.forEach((v,i)=>{if(v)$('answer-'+(i?'b':'a')).value=v})
}
$('lang').onclick=()=>{
 chooseLanguage(!vi)
 location.hash=vi?'vi':'en'
}
window.addEventListener('hashchange',()=>{
 if(['#vi','#en'].includes(location.hash)){
  if($('sheet').open)$('sheet').close()
  chooseLanguage(location.hash==='#vi')
 }
})
$('reset').onclick=()=>panel(t('Restart the lesson?','Học lại từ đầu?'),'<p>'+t('This clears the answers on this page.','Các câu trả lời trên trang sẽ bị xóa.')+'</p>'+next(t('Restart','Học lại'),true,'reset'))
$('method').onclick=()=>panel(t('How the math works','Cách tính'),`<p>${t('The raw rate counts every recorded trip once. For A, (48 + 19) ÷ (80 + 20) = 67%.','Tỷ lệ thực tế tính mỗi chuyến đã ghi nhận một lần. Tuyến A có (48 + 19) ÷ (80 + 20) = 67%.')}</p>
 <p>${t('For a shared rush-hour fraction p, multiply each rush-hour rate by p and each off-peak rate by 1 − p. Add the two products. Example at an even split, 0.5 × 60% + 0.5 × 95% = 77.5%.','Với tỷ trọng cao điểm p, nhân tỷ lệ cao điểm với p và tỷ lệ thấp điểm với 1 − p rồi cộng lại. Khi chia đều, 0,5 × 60% + 0,5 × 95% = 77,5%.')}</p>
 <p>${t('All counts are invented for this lesson. A matched estimate assumes stable rates within each time slot. It cannot establish causation or guarantee future performance.','Mọi số liệu được tạo để học. Phép so sánh giả định tỷ lệ trong từng khung giờ ổn định. Không thể suy ra quan hệ nhân quả hay bảo đảm kết quả tương lai.')}</p>`)
document.addEventListener('submit',e=>{if(e.target.id==='exercise')check(e)})
document.addEventListener('input',e=>{if(e.target.id==='mix'){mix=+e.target.value;updateMix()}})
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {item,value,action,pick}=b.dataset
 if(pick!=null){mix=Number(pick);updateMix();return}
 if(item){
  if(item==='guess')guess=value
  if(item==='split')split=value
  if(item==='explanation')explanation=value
  const ok=page===0||page===1&&split==='mix'||page===2&&explanation==='all'
  if(!ok) errors.push(item)
  document.querySelectorAll('.option').forEach(el=>{el.classList.toggle('chosen',el===b);el.setAttribute('aria-pressed',el===b)})
  if($('hint'))$('hint').textContent=page===1?splitHint():mixHint()
  document.querySelector('.primary').disabled=!ok
 }
 if(action==='proof')openProof()
 if(action==='probe')openProbe()
 if(action==='next'){
  if(!page&&!firstGuess){firstGuess=guess;draftCheck=null}
  page++;draw()
 }
 if(action==='back'){page--;draw()}
 if(action==='item'){itemIndex++;unlocked=false;latest=null;draw()}
 if(action==='again')restart(true)
 if(action==='reset')restart()
 if(action==='print')window.print()
})
draw(false)
