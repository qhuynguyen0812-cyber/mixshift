'use strict'
const el=id=>document.getElementById(id)
let vi=location.hash==='#vi'||(location.hash!=='#en'&&navigator.language.startsWith('vi'))
let sample=false, sheet=MixTally.blank(),undo=null,picks=[null,null],notice='',confirming=false
const t=(en,vn)=>vi?vn:en
const set=(id,en,vn)=>el(id).textContent=t(en,vn)
const labels=()=>vi?['Chưa đúng','Dữ kiện','Hai tỷ lệ','Cả hai']:['Neither','Evidence','Rates','Both']
const passNames=()=>vi?['Trước bài','Sau bài']:['Before','After']
const current=()=>sample?MixTally.sample():sheet
function metric(k,counts,total){
 const section=document.createElement('section')
 section.className='track '+k
 const heading=document.createElement('h3')
 heading.textContent=k==='evidence'?t('Spotted missing evidence','Nhận ra thiếu dữ kiện'):t('Calculated both rates','Tính đúng cả hai tỷ lệ')
 section.append(heading)
 for(const [i,f] of ['before','after'].entries()){
  const row=document.createElement('div')
  row.className='route'
  const title=document.createElement('span')
  title.textContent=passNames()[i]
  const track=document.createElement('div'), fill=document.createElement('i')
  track.setAttribute('aria-hidden','true')
  track.className='rail'
  fill.style.width=(total?counts[f]*100/total:0)+'%'
  if(counts[f])fill.className='on'
  track.append(fill)
  const stop=document.createElement('b')
  stop.textContent=total?counts[f]+' / '+total:'—'
  row.append(title,track,stop)
  section.append(row)
 }
 const moves=document.createElement('p')
 moves.className='moves'
 moves.textContent=total?t(counts.gained+' only after  ·  '+counts.lost+' only before',
  counts.gained+' chỉ đúng lần sau  ·  '+counts.lost+' chỉ đúng lần đầu'):t('No completed pairs yet','Chưa có cặp bài nào')
 section.append(moves)
 return section
}
function choices(){
 const items=el('buttons');items.replaceChildren()
 passNames().forEach((name,i)=>{
  const group=document.createElement('fieldset'), legend=document.createElement('legend')
  const stage=i?t('Workshop','Xưởng'):t('Kitchen','Bếp')
  legend.textContent=name+' · '+stage
  group.append(legend)
  const buttons=document.createElement('div')
  buttons.className='options'
  labels().forEach((name,j)=>{
   const b=document.createElement('button')
   b.type='button'
   b.textContent=name
   b.dataset.at=i;b.dataset.value=j
   b.setAttribute('aria-pressed',String(picks[i]===j))
   b.onclick=()=>{
    picks[i]=j
    for(const peer of buttons.children)peer.setAttribute('aria-pressed',String(peer===b))
    notice=''
    drawCounts()
   }
   buttons.append(b)
  })
  group.append(buttons);items.append(group)
 })
}
function drawCounts(){
 const d=MixTally.summary(current())
 el('total').textContent=d.total
 set('boardTitle',d.total===1?'complete pair':'complete pairs','cặp bài đã đủ')
 el('tracks').replaceChildren(metric('evidence',d.evidence,d.total),metric('rates',d.rates,d.total))
 const prompts={
  empty:['Add one slip or try the example. Each line counts a different skill.','Thêm một phiếu hoặc thử lớp mẫu. Mỗi dòng theo dõi một kỹ năng.'],
  evidence:['What numbers would tell us who did better on large orders? Hide the split and ask for the missing counts.','Cần những số nào để biết bên nào làm tốt hơn với đơn lớn? Che bảng chi tiết rồi cho lớp nêu dữ kiện còn thiếu.'],
  rates:['If 60 of 100 orders are large, how much does each column count? Write both products before adding them.','Nếu 60 trong 100 đơn là đơn lớn, mỗi cột có trọng số bao nhiêu? Viết hai phép nhân rồi mới cộng.'],
  both:['Can you name the missing counts and then build a 60/40 comparison? Ask for the reason before doing the math.','Còn thiếu những số nào? Hãy giải thích trước rồi mới so sánh theo cơ cấu 60/40.'],
  explain:['Could the winner change with the same totals? Ask for a second timetable as evidence.','Giữ nguyên số tổng có đổi được bên thắng không? Hãy yêu cầu một lịch khác để chứng minh.']
 }
 set('question',...prompts[d.prompt])
 el('add').disabled=picks.includes(null)||d.total>=999||sample
 el('undo').disabled=!undo||sample
 el('clear').disabled=sample||!d.total
 el('export').disabled=!d.total
 el('print').disabled=!d.total
 if(d.total>=999)set('message','Limit reached. Save the summary.','Đã đủ 999 phiếu. Hãy lưu tổng hợp.')
 else if(notice==='added')set('message','Added · '+d.total+' total','Đã thêm · Tổng '+d.total)
 else if(notice==='undo')set('message','Last entry removed','Đã bỏ phiếu vừa thêm')
 else if(notice==='clear')set('message','Tally cleared','Đã xóa số liệu')

 else set('message','One pair per slip','Mỗi phiếu một cặp')
}
function draw(){
 document.body.classList.toggle('exampleMode',sample)
 document.documentElement.lang=vi?'vi':'en'
 document.title=t('Mixshift · Class tally','Mixshift · Tổng hợp lớp')
 el('lesson').setAttribute('aria-label',t('Open Mixshift in a new tab','Mở bài Mixshift trong thẻ mới'))
 el('lesson').href='index.html#'+(vi?'vi':'en')
 set('help','How to tally','Cách ghi')
 set('language','Tiếng Việt','English')
 set('tag','Mixshift  /  Teacher desk','Mixshift  /  Bàn giáo viên')
 set('title','What needs another example?','Lớp cần luyện thêm phần nào?')
 set('subtitle','Compare two checks from the same learners. Count the reasoning and the arithmetic separately.','So sánh hai lần làm của cùng một nhóm. Tách riêng phần suy luận và phần tính toán.')
 set('manual','My class','Lớp của tôi')
 set('sample','Try example','Thử lớp mẫu')
 el('sources').setAttribute('aria-label',t('Source','Nguồn'))
 el('manual').setAttribute('aria-pressed',String(!sample))
 el('sample').setAttribute('aria-pressed',String(sample))
 el('interactive').hidden=sample;el('example').hidden=!sample
 el('source').textContent=sample?t('Simulated example','Số liệu mô phỏng'):t('Entered by hand','Nhập thủ công')
 el('source').classList.toggle('demo',sample)
 set('followTitle','Ask next','Câu hỏi tiếp theo')
 if(sample){
  set('entryTitle','Walk through the example','Đọc kết quả lớp mẫu')
  set('directions','These eight slips are invented. They stay separate from your class.','Tám phiếu này là ví dụ giả lập, được tách riêng khỏi lớp của bạn.')
  el('example').innerHTML='<div class="sampleNote"><h3>'+t('Follow the orange line','Nhìn vào đường màu cam')+'</h3><p>'+
   t('Four of eight got both rates right on each check. Were they the same four?','Cả hai lần đều có 4 trong 8 bạn tính đúng hai tỷ lệ. Có phải vẫn là 4 bạn ấy?')+
   '</p><p>'+t('Three got both rates right twice. One got them right only after, another only before. Try asking how they chose the weights.','Có 3 bạn tính đúng cả hai lần. Một bạn chỉ đúng lần sau, một bạn khác chỉ đúng lần đầu. Hãy hỏi các bạn đã chọn trọng số thế nào.')+
   '</p></div><button class="primary" id="resume">'+t('Back to my class','Về lớp của tôi')+' →</button>'
  el('resume').onclick=()=>switchSource(false,true)
 }else{
  set('entryTitle','Add an anonymous slip','Thêm phiếu ẩn danh')
  set('directions','Match the two labels on one learner’s slip. Evidence means they chose “Not enough information”. Rates means both calculations were correct.','Chọn hai nhãn trên cùng một phiếu. “Dữ kiện” là chọn đúng “Chưa đủ thông tin”. “Hai tỷ lệ” là tính đúng cả hai.')
 }
 set('add','Add this pair','Thêm cặp bài')
 set('undo','Undo','Hoàn tác')
 set('print','Print','In')
 set('export','Summary CSV','Tải CSV')
 set('clear','Clear','Xóa')
 set('limit','The two problems differ. A change here cannot establish an effect of the lesson.','Hai đề khác nhau. Chưa thể kết luận thay đổi là do bài học.')
 set('privacy','No names or uploads. Refreshing clears this tab. Save totals before leaving.','Không ghi tên hay gửi dữ liệu đi. Tải lại sẽ xóa số liệu trong thẻ. Hãy lưu tổng trước khi rời trang.')
 choices();drawCounts()
}
function switchSource(value,focus=false){
 sample=value
 draw()
 if(focus)el('manual').focus()
}
function showInfo(clear=false){
 confirming=clear
 el('info').returnValue=''
 if(clear){
  set('modalTitle','Clear your class tally?','Xóa số liệu lớp?')
  set('detail','This clears every pair in this tab. Export first if you need a copy.','Mọi cặp bài trong thẻ này sẽ bị xóa. Tải CSV trước nếu cần giữ lại.')
  set('cancel','Keep tally','Giữ lại')
 }else{
  set('modalTitle','Collect two labels','Thu hai nhãn')
  const steps=[
   t('Offer the optional check before showing the bus timetable. After three practice problems, offer the second check.','Mời lớp làm bài tự chọn trước khi mở lịch xe. Sau ba bài vận dụng, mời lớp làm bài thứ hai.'),
   t('In Compare your thinking, open the class slip. Ask for the two labels on paper without names. Skip incomplete pairs. Each learner can decline.','Trong phần So sánh cách suy luận, mở phiếu lớp. Chỉ mời ghi hai nhãn lên giấy, không ghi tên. Bỏ qua phiếu thiếu. Mỗi bạn có thể từ chối.'),
   t('Select both labels here. “Both” means the learner spotted the missing evidence and calculated both rates correctly. Move each paper aside once counted. Two learners may have identical labels.','Chọn cả hai nhãn ở đây. “Cả hai” nghĩa là vừa nhận ra thiếu dữ kiện vừa tính đúng hai tỷ lệ. Để phiếu đã đếm sang bên. Nhiều bạn có thể có cùng hai nhãn.'),
   t('The next question targets the lower count on the second check. Ask for the student’s explanation before interpreting a match. Only group totals are exported.','Câu hỏi tiếp theo ưu tiên kỹ năng có ít lượt đúng hơn ở lần sau. Hỏi cách làm trước khi kết luận. Tệp xuất chỉ chứa số tổng của lớp.')
  ]
  el('detail').replaceChildren(...steps.map((s,i)=>{const p=document.createElement('p');p.textContent=(i+1)+'. '+s;return p}))
  set('cancel','Close','Đóng')
 }
 set('confirm','Clear all','Xóa tất cả')
 el('confirm').hidden=!clear
 el('info').showModal()
}
el('manual').onclick=()=>switchSource(false)
el('sample').onclick=()=>switchSource(true)
el('language').onclick=()=>{
 vi=!vi
 location.hash=vi?'vi':'en'
 draw()
}
window.addEventListener('hashchange',()=>{
 if(['#vi','#en'].includes(location.hash)&&vi!==(location.hash==='#vi')){
  vi=location.hash==='#vi'
  draw()
 }
})
el('help').onclick=()=>showInfo()
el('add').onclick=()=>{
 if(sample||picks.includes(null)||MixTally.summary(sheet).total>=999)return
 const updated=MixTally.add(sheet,...picks)
 undo=sheet;sheet=updated
 notice='added'
 picks=[null,null]
 choices();drawCounts()
 el('buttons').querySelector('button').focus({preventScroll:true})
}
el('undo').onclick=()=>{
 if(!undo||sample)return
 sheet=undo;undo=null;notice='undo'
 drawCounts()
}
el('clear').onclick=()=>{if(!sample)showInfo(true)}
el('info').onclose=()=>{
 if(confirming&&!sample&&el('info').returnValue==='clear'){
  sheet=MixTally.blank();undo=null;picks=[null,null];notice='clear'
  draw()
 }
 confirming=false
}
el('print').onclick=()=>window.print()
el('export').onclick=()=>{
 const url=URL.createObjectURL(new Blob([MixTally.csv(current(),sample)],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a')
 a.download='mixshift-'+(sample?'simulated':'class')+'-summary.csv'
 a.href=url;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}
draw()
