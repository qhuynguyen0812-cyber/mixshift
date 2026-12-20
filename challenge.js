'use strict'
const {solve,samples,unpack}=RouteLab
const get=id=>document.getElementById(id)
const keys=['a','t','b']
let vi=navigator.language.startsWith('vi'), data, selected, first, bad, example
const t=(en,vn)=>vi?vn:en
const names=k=>({a:t('A leads','A cao hơn'),t:t('Tie','Bằng nhau'),b:t('B leads','B cao hơn')})[k]
const addr=()=>location.href.split('#')[0]+'#'+(vi?'vi':'en')+'-'+data.join('-')
let work
const newWork=()=>({inputs:['',''],shown:false,rows:{},before:null,move:null,inspect:null})
function prove(s){
  return `<details id="proof">
    <summary>${t('Build your own evidence','Tự lập bảng để chứng minh')}</summary>
    <p>${t('Enter how many peak trips arrived on time. Keep both daily totals fixed. Find a different table for each result you claim.','Nhập số chuyến cao điểm đúng giờ. Giữ nguyên tổng mỗi tuyến. Hãy lập một bảng cho mỗi kết quả em chọn.')}</p>
    <form id="tryCounts" novalidate>
      ${['a','b'].map(k=>`<label>${t('Line','Tuyến')} ${k.toUpperCase()} · ${t('out of','trên')} ${s[k].peak}
        <input inputmode="numeric" autocomplete="off" maxlength="16" aria-describedby="tryResult"></label>`).join('')}
      <button class="solid">${t('Test this table','Thử bảng này')}</button>
    </form>
    <div id="tryResult" role="status" aria-atomic="true"></div>
    <div id="myTables"></div>
  </details>`
}
function drawProof(s,focus=false){
  const fields=Array.from(get('tryCounts').querySelectorAll('input'))
  fields.forEach((field,i)=>{
    field.value=work.inputs[i]
    field.removeAttribute('aria-invalid')
  })
  const out=get('tryResult')
  out.textContent=''
  out.removeAttribute('data-invalid')
  if(work.shown){
    const [x,y]=work.inputs.map(v=>/^[0-9]{1,3}$/.test(v)?Number(v):NaN)
    const r=RouteLab.attempt(s,x,y)
    if(r.error){
      const field=fields[r.line==='A'?0:1]
      const why={
        whole:t('Enter zero or a whole number of trips.','Nhập số nguyên không âm.'),
        peak:t('Only '+r.max+' peak trips ran.','Chỉ có '+r.max+' chuyến cao điểm.'),
        day:t('Only '+r.max+' trips were on time all day.','Cả ngày chỉ có '+r.max+' chuyến đúng giờ.'),
        quiet:t('This leaves '+r.required+' on-time trips for '+r.max+' off-peak slots. Try more at peak.',
          'Còn '+r.required+' chuyến đúng giờ nhưng chỉ có '+r.max+' chuyến thấp điểm. Hãy tăng số chuyến cao điểm đúng giờ.')
      }
      out.textContent=r.line+' · '+why[r.error]
      out.dataset.invalid='true'
      field.setAttribute('aria-invalid','true')
      if(focus)field.focus()
    }else{
      work.rows[r.key]=[x,y]
      out.textContent=names(r.key)+' · '+x+' × '+s.b.peak+' = '+r.left+
        (r.key==='a'?' > ':r.key==='b'?' < ':' = ')+r.right+' = '+y+' × '+s.a.peak
    }
  }
  const saved=keys.filter(k=>work.rows[k])
  get('myTables').innerHTML=saved.length?`
    <p>${t('Your latest table for each result. The daily totals stay fixed.','Bảng gần nhất của em cho từng kết quả. Tổng trong ngày vẫn giữ nguyên.')}</p>
    ${saved.map(k=>{
      const [x,y]=work.rows[k]
      const fractions=(row,n)=>n+'/'+row.peak+' · '+(row.total-n)+'/'+row.quiet
      return `<div class="myRow"><b>${names(k)}</b><span>A   ${fractions(s.a,x)}</span><span>B   ${fractions(s.b,y)}</span></div>`
    }).join('')}
    <small>${t('Within each line, read peak first, then off-peak.','Mỗi tuyến ghi cao điểm trước, thấp điểm sau.')}</small>`:''
}
function tieReason(s){
  const {dx,dy,lo,hi,count}=RouteLab.ties(s)
  const rule=t('A tie needs peak counts of ','Muốn bằng nhau, số chuyến đúng giờ cao điểm phải là ')+
    dx+' × k '+t('for A and ','ở A và ')+dy+' × k '+t('for B, using the same whole number k.','ở B với cùng một số nguyên k.')
  const limits=count
    ? t('Both schedules allow ','Cả hai lịch đều cho phép ')+(lo===hi?'k = '+lo:lo+' ≤ k ≤ '+hi)+'.'
    : t('The schedules require ','Hai lịch đòi hỏi ')+'k ≥ '+lo+t(' and ',' và ')+'k ≤ '+hi+t(' at once. No integer works.',' cùng lúc. Không có số nào thỏa mãn.')
  return `<p class="tieRule"><strong>${t('Can the rates tie?','Hai tỷ lệ có thể bằng nhau không?')}</strong> ${rule} ${limits}</p>`
}
function start(){
  const input=unpack(location.hash)
  bad=!!location.hash&&!input
  if(input)vi=input.lang==='vi'
  load(input?input.data:samples[0])
}
function load(values){
  work=newWork()
  data=values.slice()
  checked=false
  first=null
  selected=[]
  example=null
  draw()
}
function pick(values){
  bad=false
  load(values)
  try { history.replaceState(null,'',addr()) }
  catch { if(location.href!==addr()) location.replace(addr()) }
  get('question').focus()
}
function checkBuilder(focus=false){
  const fields=Array.from(get('builder').querySelectorAll('input'))
  const result=RouteLab.readProblem(fields.map(field=>field.value))
  const out=get('error')
  for(const field of fields){
    field.removeAttribute('aria-invalid')
    field.removeAttribute('aria-describedby')
  }
  if(!result.error){
    out.textContent=''
    return result.values
  }
  const line=result.field<3?'A':'B'
  const why=result.error==='period'
    ? t('Enter 1–150 trips for each period.','Nhập 1–150 chuyến cho mỗi khung giờ.')
    : t('On-time trips must be a whole number from 0 to ','Số chuyến đúng giờ phải là số nguyên từ 0 đến ')+result.max+'.'
  const field=fields[result.field]
  const message=line+' · '+why
  if(out.textContent!==message)out.textContent=message
  field.setAttribute('aria-invalid','true')
  field.setAttribute('aria-describedby','error')
  if(focus)field.focus()
  return null
}
function maker(){
  const fields=[t('On time','Đúng giờ'),t('Peak trips','Cao điểm'),t('Off-peak trips','Thấp điểm')]
  return `<details id="make">
    <summary>${t('Teacher · Create a new problem','Giáo viên · Tạo bài mới')}</summary>
    <p>${t('Use invented counts. Enter 1–150 trips per period and the total on time across both periods. Changing the problem clears this attempt.','Dùng số liệu giả định. Nhập 1–150 chuyến mỗi khung giờ và tổng số chuyến đúng giờ cả hai khung. Đổi đề sẽ xóa câu trả lời hiện tại.')}</p>
    <form id="builder" novalidate>
    ${['A','B'].map((line,i)=>`<fieldset><legend>${t('Line','Tuyến')} ${line}</legend>
    ${fields.map((label,j)=>`<label>${label}<input inputmode="numeric" maxlength="8" autocomplete="off" value="${data[i*3+j]}"></label>`).join('')}</fieldset>`).join('')}
    <p id="error" role="alert"></p><button class="solid">${t('Use these counts','Dùng số liệu này')}</button></form>
  </details>`
}
function draw(){
  const s=solve(data)
  document.documentElement.lang=vi?'vi':'en'
  document.title=t('Missing trips','Những chuyến còn thiếu')+' · Mixshift'
  get('lang').textContent=vi?'English':'Tiếng Việt'
  get('lab').innerHTML=`
  <div class="eyebrow">${t('Reasoning lab / 3 min','Thử suy luận / 3 phút')}</div>
  <h1>${t('Which results are possible?','Kết quả nào có thể xảy ra?')}</h1>
  <p class="intro">${t('The depot lost the on-time counts for each period. You have the daily totals and the timetable. Compare the two rush-hour on-time rates.','Bến xe mất số chuyến đúng giờ từng khung. Với tổng số chuyến đúng giờ cả ngày và lịch chạy, hãy so sánh tỷ lệ đúng giờ lúc cao điểm.')}</p>
  ${bad?`<p role="alert" class="note">${t('Invalid link. Showing case 1.','Liên kết không hợp lệ. Đang hiển thị đề 1.')}</p>`:''}
  <div class="cases">${samples.map((v,i)=>`<button data-case="${i}" aria-pressed="${v.join()==data.join()}">${t('Case','Đề')} ${i+1}</button>`).join('')}<span>${t('Cases 1–3 share the same daily totals','Đề 1–3 có cùng tổng số chuyến đúng giờ')}</span></div>
  <div class="duo">
  <section class="manifest">
  <div class="ticket"><b>${t('Day sheet','Bảng trong ngày')}</b><small>${t('Simulation','Mô phỏng')}</small></div>
  ${['a','b'].map(k=>`<div class="line"><span class="badge ${k}">${k.toUpperCase()}</span>
    <div class="mainrate"><b>${s[k].total} / ${s[k].peak+s[k].quiet}</b><small>${t('on time today','chuyến đúng giờ')}</small></div>
    <div class="times"><b>${s[k].peak} ${t('peak','cao điểm')}</b><span>${s[k].quiet} ${t('off-peak','thấp điểm')}</span></div></div>`).join('')}
  </section>
  <form id="answer"><fieldset><legend id="question" tabindex="-1">${t('Check every possible peak result','Chọn tất cả kết quả có thể có lúc cao điểm')}</legend>
  ${keys.map(k=>`<label><input type="checkbox" value="${k}" ${selected.includes(k)?'checked':''}>${names(k)}</label>`).join('')}</fieldset>
  <button class="solid" id="check" ${selected.length?'':'disabled'}>${t('Check my choices','Kiểm tra lựa chọn')}</button></form>
  </div>
  ${prove(s)}
  <div id="review"></div>
  ${maker()}
  <div class="sharing"><button id="copy">${t('Copy problem link','Sao chép liên kết đề')}</button>
  <button id="paper">${first?t('Print review','In kết quả'):t('Print blank worksheet','In phiếu trống')}</button>
  <span role="status" id="status"></span></div>
  <input id="link" aria-label="${t('Problem link','Liên kết đề')}" readonly hidden>
  <p class="fine">${t('Each link contains the six counts and language. Your choices stay on this page.','Mỗi liên kết chứa sáu số liệu và ngôn ngữ. Lựa chọn chỉ lưu tạm trên trang này.')}</p>
  <section class="writing"><strong>1 · </strong>${t('Show your work. Give the peak and off-peak counts for each possible result. Rule out the others.','Ghi cách làm. Cho số chuyến đúng giờ hai khung cho mỗi kết quả có thể xảy ra. Giải thích vì sao loại các kết quả khác.')}
  <div class="ruled" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
  <strong>2 · </strong>${t('Keep line A fixed. Move trips between the two periods on B, keeping both daily totals and 1–150 trips in each period. What is the smallest move that changes whether a tie is possible? Show a new table or explain why no move works.',
  'Giữ nguyên tuyến A. Chuyển chuyến của B giữa hai khung, giữ cả hai tổng trong ngày và 1–150 chuyến mỗi khung. Cần đổi giờ ít nhất mấy chuyến để đổi kết luận về khả năng hòa? Lập bảng mới hoặc giải thích vì sao không thể.')}
  <div class="ruled" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div></section>`
  drawProof(s)
  if(checked)review(false)
  else if(first){
    get('review').textContent=t('Choices changed. Check again to update your review.','Đã đổi lựa chọn. Kiểm tra lại để cập nhật kết quả.')
    get('paper').disabled=true
  }
}
function explanation(s){
  const possible=keys.filter(k=>s.counts[k])
  const correct=a=>a.join()==possible.join()
  const bounds=k=>`${k.toUpperCase()} · ${s[k].min}/${s[k].peak} … ${s[k].max}/${s[k].peak}`
  const missed=possible.filter(k=>!selected.includes(k))
  const extra=selected.filter(k=>!possible.includes(k))
  const reason=!s.counts.t && possible.length===2
    ? t('The ranges overlap. List the fractions in each range one trip at a time. None are equal.','Hai khoảng chồng lên nhau. Liệt kê các phân số khi tăng từng chuyến. Không cặp nào bằng nhau.')
    : possible.length===1
    ? t('Compare the smallest possible rate on each line with the largest on the other. Only one result works.','So tỷ lệ nhỏ nhất của mỗi tuyến với tỷ lệ lớn nhất của tuyến kia. Chỉ có một kết quả phù hợp.')
    : t('Try a different split. Keep the total on time fixed on each line.','Thử đổi cách chia. Giữ nguyên tổng số chuyến đúng giờ mỗi tuyến.')
  return `<div class="review">
    <h2 id="feedback" tabindex="-1">${correct(selected)?t('All possibilities found','Đã tìm đủ các khả năng'):t('Check the missing counts','Xem lại các số còn thiếu')}</h2>
    <p>${t('First choice','Lần đầu')} · ${first.map(names).join(', ')} (${correct(first)?t('correct','đúng'):t('revise','cần xem lại')})</p>
    ${missed.length?`<p>${t('Also possible','Cũng có thể')} · ${missed.map(names).join(', ')}</p>`:''}
    ${extra.length?`<p>${t('Impossible','Không thể')} · ${extra.map(names).join(', ')}</p>`:''}
    <p>${t('For the minimum, put as many on-time trips off-peak as will fit. For the maximum, fill peak first.','Để tìm mức thấp nhất, xếp tối đa chuyến đúng giờ vào giờ thấp điểm. Để tìm mức cao nhất, xếp vào giờ cao điểm trước.')}</p>
    <div class="bounds"><span>${bounds('a')}</span><span>${bounds('b')}</span></div>
    <p>${reason}</p>
    ${tieReason(s)}
    <p class="prior">${t('Tables built before the first check','Bảng đã lập trước lần kiểm tra đầu')} · ${work.before.map(names).join(', ')||t('None yet','Chưa có')}</p>
    <h3>${s.pairs} ${t(s.pairs===1?'possible count table':'possible count tables','bảng số liệu hợp lệ')}</h3>
    <p>${t('Counts describe possibilities. They give no odds. Each result with a positive count has an example.','Số bảng chỉ cho biết các khả năng, không cho biết xác suất. Mỗi kết quả có số bảng lớn hơn 0 đều có ví dụ.')}</p>
    <div class="examples">${keys.map(k=>`<button data-show="${k}" aria-pressed="${k===example}" ${s.counts[k]?'':'disabled'}>${names(k)} · ${s.counts[k]}</button>`).join('')}</div>
    <div id="witness" aria-live="polite"></div>
  </div>`
}
function show(s){
  const [x,y]=s.examples[example]
  get('witness').innerHTML=`<table><caption>${names(example)}</caption><thead><tr><th>${t('Line','Tuyến')}</th><th>${t('Peak','Cao điểm')}</th><th>${t('Off-peak','Thấp điểm')}</th><th>${t('Day','Cả ngày')}</th></tr></thead>
  <tbody>${['a','b'].map((k,i)=>`<tr><th scope="row">${k.toUpperCase()}</th><td><b>${[x,y][i]}/${s[k].peak}</b></td><td>${s[k].total-[x,y][i]}/${s[k].quiet}</td><td>${s[k].total}/${s[k].peak+s[k].quiet}</td></tr>`).join('')}</tbody></table>
  <p>${t('Compare by cross multiplication','So sánh bằng nhân chéo')} · ${x} × ${s.b.peak} = ${x*s.b.peak} ${example==='a'?'&gt;':example==='b'?'&lt;':'='} ${y*s.a.peak} = ${y} × ${s.a.peak}</p>`
}
// This transfer question is independent of the original choices.
// Printing and switching languages must retain the first prediction.
function moveOptions(){
  return {
    one:t('1 trip','1 chuyến'),two:t('2 trips','2 chuyến'),
    more:t('3 or more','Từ 3 chuyến'),never:t('Impossible','Không thể')
  }
}
function moveMarkup(s){
  const canTie=!!s.counts.t
  const question=canTie?t('How few trips would rule out a tie?','Đổi ít nhất mấy chuyến để không thể hòa?'):
    t('How few trips would allow a tie?','Đổi ít nhất mấy chuyến để có thể hòa?')
  const prompt=t('Move B trips between peak and off-peak. Keep A fixed. Preserve the number of trips and on-time arrivals per day, with 1–150 trips per period.',
    'Đổi giờ chạy của tuyến B giữa hai khung. Giữ nguyên lịch A, tổng số chuyến và số chuyến đúng giờ cả ngày của từng tuyến. Mỗi khung có 1–150 chuyến.')
  return '<section class="moves" aria-labelledby="moveTitle"><div class="eyebrow">'+t('One more question','Thử thêm một câu')+
    '</div><h2 id="moveTitle">'+question+'</h2><p>'+prompt+'</p>'+
    '<div id="moveOptions" role="group" aria-labelledby="moveTitle">'+
    Object.entries(moveOptions()).map(([k,title])=>'<button data-guess="'+k+'">'+title+'</button>').join('')+
    '</div><div id="moveReview"></div></section>'
}
function moveChart(focus=false){
  if(!work.move)return
  const s=RouteLab.reschedule(data), options=moveOptions()
  const {minimum:m,closest,now,rows}=s
  const answer=m===null?'never':m===1?'one':m===2?'two':'more'
  const echoed=work.move===answer?t('Correct','Đúng'):t('Revisit','Xem lại')
  const changes=closest.map(r=>r.peak).join(t(' or ',' hoặc '))
  const summary=rows.length===1?t('Only one timetable fits. No trip can move.','Chỉ có một lịch hợp lệ. Không thể đổi giờ chuyến nào.'):
    m===null?t('No allowed timetable changes whether a tie is possible.','Không lịch hợp lệ nào làm thay đổi khả năng hòa.'):
    t('Minimum moves','Số chuyến ít nhất')+' · '+m+'. '+t('B at peak','Số chuyến cao điểm của B')+' '+now.peak+' → '+changes+'.'
  const wrap=get('moveReview')
  get('moveOptions').hidden=true
  if(work.inspect==null)work.inspect=closest[0]?.peak??now.peak
  const first=rows[0].peak, last=rows.at(-1).peak
  const legend=t('A tie is possible','Có thể hòa')
  const density=rows.map(r=>'<i class="'+(r.equal?'yes':'no')+(r.peak===now.peak?' start':'')+'"></i>').join('')
  wrap.innerHTML='<h3 id="moveAnswer" tabindex="-1">'+summary+'</h3>'+
    '<p class="saved">'+t('First prediction','Dự đoán đầu tiên')+' · '+options[work.move]+' · '+echoed+'</p>'+
    '<p>'+t('B peak trips tested','Số chuyến cao điểm của B đã xét')+' · '+first+(first===last?'':'–'+last)+'. '+
    (first===last?t('Both periods are at the same limit.','Cả hai khung đều ở cùng một giới hạn.'):
      t('Each column is a timetable. The outline marks the original. Tap a column or use the slider.','Mỗi cột là một lịch. Viền đậm chỉ lịch gốc. Chạm vào cột hoặc kéo thanh trượt.'))+'</p>'+
    '<div class="moveKey"><i class="yes"></i>'+legend+' <i class="no"></i>'+t('No tie','Không thể hòa')+'</div>'+
    '<div class="moveMap" aria-hidden="true">'+density+'</div>'+
    '<div class="rangeEnds" aria-hidden="true"><span>'+first+'</span><span>'+(first===last?'':last)+'</span></div>'+
    '<label for="newPeak">'+t('Inspect B at peak','Xem số chuyến cao điểm của B')+' <output id="peakValue" for="newPeak"></output></label>'+
    '<input type="range" min="'+first+'" max="'+last+'" value="'+work.inspect+'" id="newPeak" '+(first===last?'disabled':'')+'>'+
    '<div class="moveShortcuts"><button data-peak="'+now.peak+'">'+t('Original','Lịch cũ')+'</button>'+
    closest.map(r=>'<button data-peak="'+r.peak+'">'+t('Nearest','Gần nhất')+' · '+r.peak+'</button>').join('')+'</div>'+
    '<div id="moveProof" role="status" aria-atomic="true"></div>'
  const inspect=p=>{
    const r=rows[p-first]
    work.inspect=p
    get('newPeak').value=p
    get('peakValue').textContent=p
    const state=r.equal?legend:t('No tie','Không thể hòa')
    get('newPeak').setAttribute('aria-valuetext',p+' · '+state)
    const columns=wrap.querySelector('.moveMap')
    columns.querySelector('.seen')?.classList.remove('seen')
    columns.children[p-first].classList.add('seen')
    wrap.querySelectorAll('[data-peak]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.peak===p)))
    const [x,y]=r.witness||[]
    const {lo,hi,dx,dy}=r.proof
    const proof=r.equal?
      t('Peak','Cao điểm')+' · A '+x+'/'+s.a.peak+' = B '+y+'/'+p+'. '+t('Off-peak','Thấp điểm')+' · A '+(s.a.total-x)+'/'+s.a.quiet+', B '+(s.b.total-y)+'/'+r.quiet+'.':
      t('Equal rates need peak counts','Để hòa cần số chuyến đúng giờ cao điểm')+' '+dx+' × k '+t('and','và')+' '+dy+' × k. '+
      t('The totals force','Hai tổng buộc')+' k ≥ '+lo+' '+t('and','và')+' k ≤ '+hi+'.'
    get('moveProof').innerHTML='<b>'+state+' · B '+p+' '+t('peak','cao điểm')+' / '+r.quiet+' '+t('off-peak','thấp điểm')+'</b><p>'+proof+'</p>'
  }
  get('newPeak').oninput=e=>inspect(+e.target.value)
  const map=wrap.querySelector('.moveMap')
  map.onclick=e=>{
    const rect=map.getBoundingClientRect()
    const index=Math.min(rows.length-1,Math.max(0,Math.floor(rows.length*(e.clientX-rect.left)/rect.width)))
    inspect(rows[index].peak)
  }
  wrap.querySelectorAll('[data-peak]').forEach(b=>b.onclick=()=>inspect(+b.dataset.peak))
  inspect(work.inspect)
  let copy=get('moveCopy')
  if(!copy){
    copy=document.createElement('p')
    copy.id='moveCopy'
    copy.className='moveCopy'
    get('witness').after(copy)
  }
  const goal=now.equal?t('Rule out a tie','Loại khả năng hòa'):t('Allow a tie','Cho phép hòa')
  const near=closest[0]
  let evidence=''
  if(near?.equal){
    const [a,b]=near.witness
    evidence=' '+t('Peak','Cao điểm')+' · A '+a+'/'+s.a.peak+' = B '+b+'/'+near.peak+'.'
  }else if(near){
    evidence=' '+t('At','Với')+' B = '+near.peak+', k ≥ '+near.proof.lo+' '+t('and','và')+' k ≤ '+near.proof.hi+'.'
  }
  copy.textContent=goal+' · '+wrap.querySelector('.saved').textContent+' · '+summary+evidence
  if(focus)get('moveAnswer').focus()
}

function review(focus){
  checked=true
  get('paper').disabled=false
  get('paper').textContent=t('Print review','In kết quả')
  const s=solve(data)
  if(!first){
    first=selected.slice()
    work.before=keys.filter(k=>work.rows[k])
  }
  if(!example||focus) example=keys.find(k=>s.counts[k]&&!selected.includes(k))||keys.find(k=>s.counts[k])
  get('review').innerHTML=explanation(s)+moveMarkup(s)
  moveChart()
  show(s)
  if(focus) get('feedback').focus()
}
get('lab').addEventListener('input',e=>{
  if(e.target.form?.id==='builder'){
    if(get('error').textContent)checkBuilder()
    return
  }
  if(e.target.form?.id!=='tryCounts')return
  work.inputs=Array.from(e.target.form.querySelectorAll('input'),f=>f.value)
  work.shown=false
  get('tryResult').textContent=''
  get('tryResult').removeAttribute('data-invalid')
  for(const field of e.target.form.querySelectorAll('input'))field.removeAttribute('aria-invalid')
})
get('lab').addEventListener('change',e=>{
  if(e.target.type!=='checkbox')return
  selected=Array.from(get('answer').querySelectorAll(':checked'),el=>el.value)
  get('check').disabled=!selected.length
  if(first){
    checked=false
    get('review').textContent=t('Choices changed. Check again to update your review.','Đã đổi lựa chọn. Kiểm tra lại để cập nhật kết quả.')
    get('paper').disabled=true
  }
})
get('lab').addEventListener('submit',e=>{
  e.preventDefault()
  if(e.target.id==='tryCounts'){
    work.inputs=Array.from(e.target.querySelectorAll('input'),f=>f.value)
    work.shown=true
    drawProof(solve(data),true)
    return
  }
  if(e.target.id==='answer'){
    if(selected.length)review(true)
    return
  }
  if(e.target.id!=='builder')return
  const values=checkBuilder(true)
  if(values)pick(values)
})
get('lab').addEventListener('click',async e=>{
  const el=e.target.closest('button')
  if(!el)return
  if(el.dataset.guess&&!work.move){work.move=el.dataset.guess;moveChart(true);return}
  if(el.dataset.case!==undefined)pick(samples[Number(el.dataset.case)])
  if(el.dataset.show){
    example=el.dataset.show
    for(const btn of document.querySelectorAll('[data-show]'))btn.setAttribute('aria-pressed',String(btn===el))
    show(solve(data))
  }
  if(el.id==='paper')window.print()
  if(el.id==='copy'){
    const url=addr()
    const box=get('link'),status=get('status')
    box.hidden=true
    try{
      await navigator.clipboard.writeText(url)
      status.textContent=t('Link copied','Đã sao chép')
    }catch{
      box.hidden=false
      box.value=url
      box.select()
      status.textContent=t('Copy the selected link below.','Sao chép liên kết đã chọn bên dưới.')
    }
  }
})
get('lang').onclick=()=>{
  const proofOpen=get('proof').open
  const open=get('make').open
  const hadError=!!get('error').textContent
  const vals=Array.from(get('builder').querySelectorAll('input'),el=>el.value)
  vi=!vi
  draw()
  get('make').open=open
  get('proof').open=proofOpen
  get('builder').querySelectorAll('input').forEach((el,i)=>el.value=vals[i])
  if(hadError)checkBuilder()
  if(!bad)try{ history.replaceState(null,'',addr()) }catch{}
}
let checked=false
window.addEventListener('hashchange',start)
start()
