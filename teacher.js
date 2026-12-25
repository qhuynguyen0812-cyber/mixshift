'use strict'
const el=id=>document.getElementById(id)
const landing=/^#(vi|en)(-example)?$/.exec(location.hash)
let vi=landing?landing[1]==='vi':navigator.language.startsWith('vi')
let sample=!!landing?.[2],other=false, sheet=MixTally.blank(),undo=null,picks=[null,null],notice='',confirming=false
const t=(en,vn)=>vi?vn:en
const set=(id,en,vn)=>el(id).textContent=t(en,vn)
const labels=()=>vi?['Chưa đúng','Dữ kiện','Hai tỷ lệ','Cả hai']:['Neither','Evidence','Rates','Both']
const passNames=()=>vi?['Trước bài','Sau bài']:['Before','After']
const current=()=>sample?(other?MixTally.alternate():MixTally.sample()):sheet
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
function showProfile(counts){
 const plan=MixTally.lesson(counts)
 const {size,groups,focus}=MixTally.profile(counts)
 el('saveNote').disabled=!plan
 const block=el('together'),a=el('teach')
 const extra=el('extra')
 extra.hidden=true
 extra.removeAttribute('href')
 extra.textContent=''
 block.hidden=a.hidden=!size
 if(!size){
  a.removeAttribute('href')
  a.textContent=''
  a.removeAttribute('aria-label')
  el('ribbon').replaceChildren()
  for(const id of ['distribution','slips','bounds','insight','reason'])el(id).replaceChildren()
  return
 }
 // The projected exercise gets just a language and a teaching topic.
 const topics={evidence:['Prove it with two logs','Chứng minh bằng hai lịch tàu'],
   rates:['Reweight 100 crossings','Chia lại 100 chuyến phà'],
   both:['Practise both parts','Luyện cả hai phần'],
   explain:['Find the turning point','Tìm mốc đổi kết quả']}
 const first=plan.start
 a.href='ferry.html#'+(vi?'vi':'en')+'-'+first
 a.textContent=t(...topics[first])+' ↗'
 set('noteLabel','Keep the plan for next time','Lưu kế hoạch cho tiết sau')
 set('noteHint','Save the four counts and a question to try next. Keep this note private.',
     'Gồm số phiếu từng nhóm và câu hỏi cho tiết sau. Giữ riêng ghi chú này.')
 set('noteAction','Save lesson note (.txt)','Tải ghi chú (.txt)')
 a.setAttribute('aria-label',a.textContent.slice(0,-2)+t(' · open a separate class exercise in a new tab',' · mở bài tập riêng trong thẻ mới'))
 set('jointTag',sample?'After · simulated slips':'After · your class',sample?'Sau bài · Phiếu mô phỏng':'Sau bài · Lớp của tôi')
 set('jointTitle','How many got both parts right?','Có bao nhiêu bạn đúng cả hai phần?')
 el('classes').hidden=!sample
 el('classes').setAttribute('aria-label',t('Compare simulated classes','So sánh hai lớp mẫu'))
 el('original').setAttribute('aria-pressed',String(!other))
 el('alternate').setAttribute('aria-pressed',String(other))
 set('original','Class A','Lớp A')
 set('alternate','Class B','Lớp B')
 el('slips').hidden=el('bounds').hidden=!sample
 el('slips').replaceChildren()
 if(sample){
  const marks=MixTally.illustration(other)
  for(const [label,flag] of [[t('Evidence','Dữ kiện'),1],[t('Rates','Tỷ lệ'),2]]){
   const row=document.createElement('div'),title=document.createElement('strong')
   title.textContent=label
   row.append(title)
   for(const k of marks){
    const mark=document.createElement('i')
    mark.className=(k&flag?'on':'off')+(k===3?' joint':'')
    row.append(mark)
   }
   el('slips').append(row)
  }
  set('bounds','Seven circles plus four squares give 11 marks on eight slips. At least three slips must have both. At most four can, because there are only four squares.',
      'Có 7 dấu tròn và 4 dấu vuông, tổng cộng 11 dấu trên 8 phiếu. Ít nhất 3 phiếu phải có cả hai dấu. Nhiều nhất là 4 vì chỉ có 4 dấu vuông.')
 }
 const names=vi?['Chưa đúng phần nào','Chỉ dữ kiện','Chỉ hai tỷ lệ','Cả hai phần']:
    ['Neither part','Evidence only','Rates only','Both parts']
 const band=el('ribbon'),list=el('distribution')
 band.replaceChildren();list.replaceChildren()
 for(const k of [3,1,2,0]){
  const shape=document.createElement('i')
  shape.className='part part'+k
  if(groups[k]){
   const piece=shape.cloneNode()
   piece.style.flex=String(groups[k])
   band.append(piece)
  }
  const row=document.createElement('li'),num=document.createElement('strong')
  num.textContent=groups[k]
  shape.setAttribute('aria-hidden','true')
  row.append(shape,names[k],num)
  list.append(row)
 }
 const [none,evidence,rates,both]=groups
 if(first!==focus){
  extra.hidden=false
  extra.href='ferry.html#'+(vi?'vi':'en')+'-'+focus
  extra.textContent=t(...topics[focus])+' ↗'
 }
 if(sample){
  set('insight',other?'Class B · 4 of 8 now get both parts right. One gets neither.':'Class A · 3 of 8 get both parts right. Everyone gets at least one.',
    other?'Lớp B · 4/8 bạn đúng cả hai phần. Một bạn chưa đúng phần nào.':'Lớp A · 3/8 bạn đúng cả hai phần. Mỗi bạn đúng ít nhất một phần.')
  if(other)set('reason','A square moved from the last slip to the fourth. The last slip is now blank. Model both steps for the class.',
     'Dấu vuông từ phiếu cuối chuyển sang phiếu thứ tư. Phiếu cuối giờ không có dấu nào. Thử làm mẫu cả hai bước cho lớp.')
  else set('reason','Each column is one slip. Ask pairs to explain the weights. Switch to class B and watch the fourth and last slips.',
     'Mỗi cột là một phiếu. Mời từng cặp giải thích cách chọn trọng số. Chuyển sang lớp B và quan sát phiếu thứ tư cùng phiếu cuối.')
 }else{
  set('insight',both+' / '+size+' got both parts right. '+(evidence+rates)+' got exactly one.',
    both+' / '+size+' phiếu đúng cả hai phần. '+(evidence+rates)+' phiếu chỉ đúng một phần.')
  if(none)set('reason','Try a worked example with the class. Start by naming the missing counts, then compare two equal schedules.','Thử làm mẫu cùng lớp. Nêu số liệu còn thiếu rồi mới so sánh hai lịch giống nhau.')
  else if(evidence&&rates)set('reason','Ask partners to swap roles. One explains the missing evidence, the other shows the arithmetic. Then switch.','Cho từng cặp đổi vai. Một bạn nêu dữ kiện còn thiếu, bạn kia giải thích phép tính. Sau đó đổi lại.')
  else if(evidence)set('reason','Ask for the two contributions to the total. Which denominator goes with each one?','Yêu cầu tách kết quả thành hai phần. Mỗi phần dùng mẫu số nào?')
  else if(rates)set('reason','Ask for two possible trip logs that give opposite winners without changing the totals.','Yêu cầu lập hai lịch tàu có cùng số tổng nhưng bên dẫn đầu khác nhau.')
  else set('reason','Ask for a counterexample. A correct choice alone can still be a guess.','Yêu cầu đưa ra một phản ví dụ. Một câu trả lời đúng vẫn có thể do đoán.')
 }
}
function drawCounts(){
 const counts=current(),d=MixTally.summary(counts)
 showProfile(counts)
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
 set('question',...prompts[MixTally.lesson(counts)?.start||'empty'])
 if(sample)set('question',other?'How can two logs tell opposite stories? Show the missing counts, then give both ferries the same schedule.':'If 60 of 100 crossings are rough, how much does each group count? Write both products before adding them.',
    other?'Vì sao hai nhật ký có thể cho kết quả trái ngược? Tìm số liệu còn thiếu rồi cho hai phà chạy cùng lịch.':'Nếu 60 trong 100 chuyến có sóng lớn, mỗi nhóm có trọng số bao nhiêu? Viết hai phép nhân rồi mới cộng.')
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
  el('example').innerHTML='<div class="sampleNote"><h3>'+t('Did the same four succeed?','Vẫn là bốn bạn ấy?')+'</h3><p>'+
   t('Both orange bars show 4 out of 8. Only three slips had the right calculations twice.','Hai thanh màu cam cùng ghi 4/8. Chỉ có ba phiếu tính đúng cả hai lần.')+
   '</p><p>'+t('On the second check, seven spotted the missing evidence and four calculated correctly. How many got both right? Can two classes have different answers?','Lần sau có 7 bạn nhận ra dữ kiện còn thiếu và 4 bạn tính đúng. Có bao nhiêu bạn đúng cả hai phần? Hai lớp có thể cho hai kết quả khác nhau không?')+
   '</p></div><button id="jump">'+t('Compare the eight slips','So sánh tám phiếu')+' ↓</button><button class="primary" id="resume">'+t('Back to my class','Về lớp của tôi')+' →</button>'
  el('jump').onclick=()=>{
   el(other?'alternate':'original').focus({preventScroll:true})
   el('together').scrollIntoView({block:'start'})
  }
  el('resume').onclick=()=>switchSource(false,true)
 }else{
  set('entryTitle','Add an anonymous slip','Thêm phiếu ẩn danh')
  set('directions','Match the two labels on one learner’s slip. Evidence means they chose “Not enough information”. Rates means both calculations were correct.','Chọn hai nhãn trên cùng một phiếu. “Dữ kiện” là chọn đúng “Chưa đủ thông tin”. “Hai tỷ lệ” là tính đúng cả hai.')
 }
 set('add','Add this pair','Thêm cặp bài')
 set('undo','Undo','Hoàn tác')
 set('print','Print','In')
 set('export','Skill totals CSV','CSV từng kỹ năng')
 set('clear','Clear','Xóa')
 set('limit','The two problems differ. A change here cannot establish an effect of the lesson.','Hai đề khác nhau. Chưa thể kết luận thay đổi là do bài học.')
 set('privacy','No names or uploads. Refreshing clears this tab. Save totals before leaving.','Không ghi tên hay gửi dữ liệu đi. Tải lại sẽ xóa số liệu trong thẻ. Hãy lưu tổng trước khi rời trang.')
 choices();drawCounts()
}
function switchSource(value,focus=false){
 if(value!==sample)other=false
 sample=value
 // Keep a copied link consistent with the visible mode. No tally or slip
 // data belongs in the URL, and a mode switch must not clear the table.
 const hash='#'+(vi?'vi':'en')+(sample?'-example':'')
 if(location.hash!==hash)location.replace(hash)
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
   t('Start with both skills if any slip missed both. Otherwise review the weaker skill or discuss a tie. Ask for the student’s explanation before interpreting a match. Only group totals are exported.','Nếu có phiếu chưa đúng phần nào ở lần sau, hãy thử cả hai bước. Nếu không, ôn kỹ năng còn yếu hoặc bàn về trường hợp hòa. Hỏi cách làm trước khi kết luận. Tệp xuất chỉ chứa số tổng của lớp.')
  ]
  el('detail').replaceChildren(...steps.map((s,i)=>{const p=document.createElement('p');p.textContent=(i+1)+'. '+s;return p}))
  set('cancel','Close','Đóng')
 }
 set('confirm','Clear all','Xóa tất cả')
 el('confirm').hidden=!clear
 el('info').showModal()
}
for(const id of ['original','alternate'])el(id).onclick=()=>{
 if(!sample)return
 other=id==='alternate'
 drawCounts()
}
el('manual').onclick=()=>switchSource(false)
el('sample').onclick=()=>switchSource(true)
el('language').onclick=()=>{
 vi=!vi
 location.hash=(vi?'vi':'en')+(sample?'-example':'')
 draw()
}
window.addEventListener('hashchange',()=>{
 const hash=/^#(vi|en)(-example)?$/.exec(location.hash)
 if(hash&&(vi!==(hash[1]==='vi')||sample!==!!hash[2])){
  vi=hash[1]==='vi'
  if(sample!==!!hash[2])other=false
  sample=!!hash[2]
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
function download(name,body,type){
 const url=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}))
 const a=document.createElement('a')
 a.download=name
 a.href=url;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}
el('export').onclick=()=>{
 if(!MixTally.summary(current()).total)return
 download('mixshift-'+(sample?'simulated':'class')+'-summary.csv',MixTally.csv(current(),sample),'text/csv')
}
el('saveNote').onclick=()=>{
 const counts=current()
 if(!MixTally.lesson(counts))return
 const lang=vi?'vi':'en'
 const tag=sample?(other?'sample-b':'sample-a'):'class'
 download('mixshift-'+tag+'-'+lang+'.txt',MixTally.note(counts,sample,lang),'text/plain')
}
draw()
