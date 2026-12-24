'use strict'
const $=id=>document.getElementById(id)
const F=MixFerry
let entry=F.options(location.hash)
let vi=entry.language==='vi'
const t=(e,v)=>vi?v:e
const set=(id,e,v)=>$(id).textContent=t(e,v)
const pct=x=>Number(x.toFixed(2)).toLocaleString(vi?'vi-VN':'en-US',{maximumFractionDigits:2})+'%'
const startAt=topic=>({rates:2,explain:3})[topic]??0
let step=startAt(entry.topic)
let explanation=null,rough=10,trip=180,visited=new Map(),fields=['',''],checked=null,invalid=false,tied=false
let first=null
const name=k=>({a:'A',b:'B',tie:t('Tie','Hòa'),u:t('Not enough information','Chưa đủ dữ kiện')})[k]
function node(tag,text){
 const n=document.createElement(tag)
 n.textContent=text
 return n
}
function table(rows){
 const tbl=document.createElement('table')
 const tr=tbl.createTHead().insertRow()
 for(const text of [t('On time','Đúng giờ'),t('Ferry A','Phà A'),t('Ferry B','Phà B')]){
  const th=node('th',text)
  th.scope='col';tr.append(th)
 }
 const body=tbl.createTBody()
 for(const [title,a,b] of rows){
  const row=body.insertRow()
  const th=node('th',title);th.scope='row'
  row.append(th,node('td',a),node('td',b))
 }
 return tbl
}
function countRows(x){
 const pair=F.log(x).rows
 return [[t('Rough','Sóng lớn'),...pair.map(([a,n])=>a+' / '+n)],
   [t('Calm','Sóng êm'),...pair.map(([, ,b,m])=>b+' / '+m)],
   [t('All trips','Tất cả'),'70 / 100','68 / 100']]
}
function ratesRows(x){
 const {a,b}=F.log(x)
 return [[t('Rough','Sóng lớn'),pct(a.peak),pct(b.peak)],
   [t('Calm','Sóng êm'),pct(a.quiet),pct(b.quiet)]]
}
function review(...text){$('review').replaceChildren(...text.map(t=>node('p',t)))}
function scope(){
 const labels=[t('The totals','Số tổng'),t('The missing log','Nhật ký còn thiếu'),t('A fair comparison','Cùng cơ cấu chuyến'),t('The tipping point','Mốc đổi kết quả')]
 $('step').textContent='0'+(step+1)+' / 04   ·   '+labels[step]
 $('next').disabled=false
 $('prev').hidden=step===0||(!first&&step===2&&entry.topic==='rates')||(!first&&step===3&&entry.topic==='explain')
 set('prev','Back','Quay lại')
 $('actions').replaceChildren()
 $('shortcuts').replaceChildren()
 $('outcome').textContent=''
 $('review').replaceChildren()
 $('control').hidden=step!==1&&step!==3
 $('figures').className=step===0?'start':''
}
function predict(){
 set('questionTitle','Would you board ferry A?','Bạn sẽ chọn phà A chứ?')
 set('intro','Each ferry made 100 crossings last month. You need to travel in rough water.','Tháng trước mỗi phà chạy 100 chuyến. Hôm nay bạn phải đi khi sóng lớn.')
 set('sceneName','Last month · On-time crossings','Tháng trước · Chuyến đúng giờ')
 $('figures').replaceChildren(table([countRows(10)[2]]))
 set('promptTitle','Which ferry did better in rough water?','Khi sóng lớn, phà nào có tỷ lệ đúng giờ cao hơn?')
 set('task','Use only the two totals. Explain what they let you compare before you choose.','Chỉ dùng hai số tổng. Trước khi chọn, hãy nói rõ hai số này cho phép so sánh điều gì.')
 for(const k of ['a','b','u']){
  const btn=node('button',name(k))
  btn.setAttribute('aria-pressed',String(first===k))
  btn.disabled=first!==null
  btn.onclick=()=>{if(first!==null)return;first=k;draw();$('next').focus()}
  $('actions').append(btn)
 }
 $('next').disabled=first===null
 set('next','Open the log →','Mở nhật ký →')
 if(first!==null)review(t('First choice saved in this tab. What counts would you ask the captains for?', 'Đã giữ lựa chọn đầu trong thẻ này. Bạn cần hỏi hai thuyền trưởng những số liệu nào?'))
}
function control(value,max,stops){
 const input=$('range')
 input.min=0;input.max=max;input.step=1;input.value=value
 $('shortcuts').replaceChildren()
 for(const x of stops){
   const b=node('button',max===20?x+' / 20':String(x))
   b.dataset.pos=x;b.onclick=()=>setPosition(x)
   $('shortcuts').append(b)
 }
 set('rangeLabel',max===20?'A · On time in rough water':'Rough crossings out of 300',
     max===20?'A · Số chuyến đúng giờ khi sóng lớn':'Số chuyến sóng lớn trong 300 chuyến')
 $('minus').setAttribute('aria-label',t('One fewer crossing','Bớt một chuyến'))
 $('plus').setAttribute('aria-label',t('One more crossing','Thêm một chuyến'))
 setPosition(value)
}
function setPosition(v){
 if(step!==1&&step!==3)return
 const x=Math.max(0,Math.min(Number($('range').max),v))
 $('range').value=x
 $('minus').disabled=x===0
 $('plus').disabled=x===Number($('range').max)
 for(const b of $('shortcuts').children)b.setAttribute('aria-pressed',String(Number(b.dataset.pos)===x))
 if(step===1){
  rough=x
  const row=F.log(x)
  if(!visited.has(row.rough))visited.set(row.rough,x)
  $('figures').replaceChildren(table(countRows(x)))
  $('range').setAttribute('aria-valuetext',x+t(' of 20 on time',' trong 20 chuyến đúng giờ'))
  $('outcome').textContent='A '+pct(row.a.peak)+'   ·   B '+pct(row.b.peak)+'   →   '+name(row.rough)
  const proved=visited.has('a')&&visited.has('b')
  const line=x=>'A '+x+'/20 '+(x>13?'>':'<')+' B 52/80'
  review(...(proved?[t('Both logs fit the monthly totals. A different ferry leads in each.','Hai nhật ký khớp cùng số tổng, nhưng mỗi lần một phà dẫn đầu.'),line(visited.get('b'))+'   ·   '+line(visited.get('a')),
   t('The totals alone cannot decide. Ask for rough crossings and on-time rough crossings for each ferry.','Chỉ nhìn số tổng thì chưa thể chọn. Cần số chuyến sóng lớn và số chuyến đúng giờ trong số đó của từng phà.')]:
   [t('Try moving an on-time trip from calm to rough water. The total must stay at 70. Can A beat 65%?','Thử chuyển một chuyến đúng giờ từ nhóm sóng êm sang sóng lớn. Tổng vẫn là 70. Phà A có thể vượt 65% không?')]))
  $('next').disabled=!proved
 }else{
  trip=x
  const q=F.crossing(x)
  if(q.winner==='tie')tied=true
  $('figures').replaceChildren(table([...ratesRows(14),[t('Matched','Cùng cơ cấu'),pct(q.a),pct(q.b)]]))
  $('range').setAttribute('aria-valuetext',x+t(' rough, ',' chuyến sóng lớn, ')+q.calm+t(' calm',' chuyến sóng êm'))
  $('outcome').textContent=x+t(' rough + ',' sóng lớn + ')+q.calm+t(' calm',' sóng êm')+'   →   '+name(q.winner)
  if(tied)review(t('At 200 rough and 100 calm, each expects 210 on-time trips. A gains 5 percentage points in rough water but gives up 10 in calm water. Two rough crossings balance one calm crossing.','Khi có 200 chuyến sóng lớn và 100 chuyến sóng êm, mỗi phà dự kiến đúng giờ 210 chuyến. A hơn 5 điểm phần trăm lúc sóng lớn và kém 10 điểm lúc sóng êm. Hai chuyến sóng lớn bù vừa một chuyến sóng êm.'),
   t('Check 199 and 201. Why does the winner change?','Thử 199 và 201 chuyến. Vì sao bên dẫn đầu thay đổi?'))
  else review(t('Each rough crossing replaces a calm one. Which ferry has a constant rate? Which loses 15 percentage points between conditions?','Mỗi chuyến sóng lớn thay một chuyến sóng êm. Phà nào có tỷ lệ không đổi? Phà nào giảm 15 điểm phần trăm khi sóng lớn?'))
  $('next').disabled=!tied
 }
}
function build(){
 set('questionTitle','Same totals, opposite winners','Giữ số tổng, đổi bên dẫn đầu')
 set('intro','A had 20 rough crossings. B had 80. Only B’s breakdown survived. Build two possible logs for A.','A có 20 chuyến sóng lớn, B có 80. Chỉ phà B còn nhật ký chi tiết. Hãy lập hai nhật ký có thể có cho A.')
 set('sceneName','Possible log · On-time / all trips','Nhật ký giả định · Đúng giờ / tổng')
 set('promptTitle','Make each ferry win once','Cho mỗi phà dẫn đầu một lần')
 set('task','Keep 70 and 68 unchanged. Compare the fractions in the rough row. What changes when you move a single on-time trip?','Giữ nguyên 70 và 68. So sánh các phân số ở hàng sóng lớn. Khi dời một chuyến đúng giờ, kết quả thay đổi thế nào?')
 set('next','Try one shared schedule →','Thử cùng một lịch →')
 control(rough,20,[10,13,14])
}
function worksheet(){
 const out=$('worksheet')
 out.replaceChildren(node('strong',t('Mixshift   /   Two ferries     ·     Practice sheet','Mixshift   /   Hai tuyến phà     ·     Phiếu luyện tập')),
  node('h1',t('Which ferry would you choose?','Bạn sẽ chọn phà nào?')),
  node('p',t('Fictional counts. Cover parts 2–4 before you start. Explain each decision.','Số liệu giả lập. Che phần 2–4 trước khi bắt đầu. Giải thích từng quyết định.')),
  node('h2',t('1   /   Last month','1   /   Tháng trước')),
  node('p',t('A was on time for 70 of 100 crossings. B was on time for 68 of 100. Which ferry did better in rough water? What counts would you request?','A đúng giờ 70/100 chuyến, B đúng giờ 68/100. Phà nào có tỷ lệ đúng giờ cao hơn khi sóng lớn? Cần hỏi thêm số liệu nào?')))
 function lines(){const box=document.createElement('div');box.className='lines';out.append(box)}
 lines()
 out.append(node('h2',t('2   /   Build two possible logs','2   /   Lập hai nhật ký khác nhau')),
  node('p',t('On rough water, B was on time 52 times out of 80. A made 20 rough crossings. Give one possible log where A leads and one where B leads. Preserve both monthly totals.','B đúng giờ 52/80 chuyến sóng lớn. A có 20 chuyến sóng lớn. Lập một nhật ký mà A dẫn đầu và một nhật ký mà B dẫn đầu khi sóng lớn. Giữ nguyên tổng tháng.')))
 lines()
 out.append(node('h2',t('3   /   Use this log for both ferries','3   /   Dùng nhật ký sau cho hai phà')),table(countRows(10)),
  node('p',t('At 60 rough and 40 calm crossings each, estimate both on-time rates. Show each contribution.','Nếu mỗi phà có 60 chuyến sóng lớn và 40 chuyến sóng êm, hãy tính tỷ lệ đúng giờ. Ghi riêng từng phần.')))
 lines()
 out.append(node('h2',t('4   /   One last change','4   /   Thay đổi lần cuối')),
   node('p',t('A now runs on time 70% of the time in both conditions. Keep B’s two rates. Out of 300 crossings each, how many must be rough for a tie? Justify it.','A nay đúng giờ 70% ở cả hai nhóm. Giữ hai tỷ lệ của B. Trong 300 chuyến mỗi phà, cần bao nhiêu chuyến sóng lớn để hòa? Vì sao?')))
 lines()
}

function calculate(){
 set('questionTitle','What if both had 60 rough crossings?','Nếu cả hai cùng có 60 chuyến sóng lớn?')
 set('intro','Start from the log below. Keep each rate fixed. Give both ferries the same 60 rough and 40 calm crossings.','Dùng nhật ký bên dưới. Giữ tỷ lệ của từng nhóm. Mỗi phà có 60 chuyến sóng lớn và 40 chuyến sóng êm.')
 set('sceneName','Practice log · On-time / all trips','Nhật ký mẫu · Đúng giờ / tổng')
 $('figures').replaceChildren(table(countRows(10)))
 set('promptTitle','Estimate both on-time rates','Ước tính tỷ lệ đúng giờ')
 set('task','How many of the 100 trips would be on time for each ferry? Explain the two parts of your calculation.','Với mỗi phà, trong 100 chuyến dự kiến bao nhiêu chuyến đúng giờ? Hãy giải thích hai phần của phép tính.')
 const form=document.createElement('form');form.id='entry'
 const error=node('span',invalid?t('Enter two numbers between 0 and 100. Use up to two decimal places.','Nhập hai số từ 0 đến 100, tối đa hai chữ số thập phân.'):'')
 error.id='error';error.setAttribute('role','alert')
 for(const [i,k] of ['A','B'].entries()){
  const label=node('label',t('Ferry ','Phà ')+k+' (%)')
  const box=document.createElement('input')
  box.id='rate'+k;box.inputMode='decimal';box.maxLength=8;box.autocomplete='off'
  box.value=fields[i];box.readOnly=!!checked
  box.setAttribute('aria-describedby','error')
  box.oninput=()=>{fields[i]=box.value;error.textContent='';invalid=false}
  label.append(box);form.append(label)
 }
 form.append(error)
 const check=node('button',t('Check my estimates','Kiểm tra kết quả'))
 check.type='submit';check.hidden=!!checked;form.append(check)
 form.onsubmit=e=>{
  e.preventDefault()
  if(checked||step!==2)return
  checked=F.readRates(...fields)
  invalid=!checked
  if(invalid){
   error.textContent=t('Enter two numbers from 0 to 100, with at most two decimal places.','Nhập hai số từ 0 đến 100, tối đa hai chữ số thập phân.')
   const k=F.readRates(fields[0],'0')?'B':'A';$('rate'+k).focus();return
  }
  draw()
  document.querySelector('#reasoning button').focus()
 }
 $('actions').append(form)
 $('next').disabled=!checked||explanation===null
 set('next','Find a tie →','Tìm điểm hòa →')
 if(!checked)return
 const reasoning=document.createElement('fieldset')
 reasoning.id='reasoning'
 reasoning.append(node('legend',t('A led last month. B does better in both conditions. How can that happen?','Tháng trước A dẫn đầu. B lại có tỷ lệ cao hơn trong cả hai nhóm. Vì sao?')))
 const options=[
  t('A made more calm crossings.','A đi nhiều chuyến sóng êm hơn.'),
  t('A made more crossings overall.','A đi nhiều chuyến hơn tính chung.'),
  t('Each group counts for half.','Mỗi nhóm chiếm một nửa.')
 ]
 for(const [i,text] of options.entries()){
   const b=node('button',text)
   b.type='button'
   b.disabled=explanation!==null
   if(explanation!==null){
    if(i===0)b.dataset.result='match'
    else if(i===explanation)b.dataset.result='revise'
    if(b.dataset.result)b.prepend(node('span',i===0?t('Supported','Phù hợp'):t('Recheck','Xem lại')))
   }
   b.setAttribute('aria-pressed',String(explanation===i))
   b.onclick=()=>{
    if(explanation!==null)return
    explanation=i;draw();$('review').tabIndex=-1;$('review').focus()
   }
   reasoning.append(b)
 }
 $('actions').append(reasoning)
 if(explanation===null)return
 const messages={
  raw:t('That matches last month. What changed about the schedule?','Trùng tỷ lệ tháng trước. Lịch mới khác ở đâu?'),
  flipped:t('That matches 40 rough crossings. Which group gets 60?','Trùng lịch có 40 chuyến sóng lớn. Nhóm nào có 60 chuyến?'),
  mean:t('That matches a 50/50 split. Are the groups the same size?','Trùng cách chia 50/50. Hai nhóm có bằng nhau không?'),
  show:t('Check which denominator goes with each group.','Kiểm tra mẫu số của từng nhóm.'),
  ok:t('Matches. Explain the weights.','Khớp. Hãy giải thích trọng số.')
 }
 const lines=F.log(10).rows.map((r,i)=>{
  const [u,v]=F.parts(r,60)
  return ['A','B'][i]+'  ·  '+pct(checked.answers[i])+' — '+messages[checked.kind[i]]+'\n'+
     '60 × '+r[0]+'/'+r[1]+' + 40 × '+r[2]+'/'+r[3]+' = '+u+' + '+v+' = '+(u+v)+t(' trips out of 100',' chuyến trên 100')
 })
 const reason=[
  t('Yes. A had 80 calm trips and B only 20. Now both have 40.','Đúng. A có 80 chuyến sóng êm, B chỉ có 20. Bây giờ cả hai cùng có 40.'),
  t('Each made 100 trips. A had 80 calm crossings, B had 20. That gave A more chances in easier conditions.','Mỗi phà đều có 100 chuyến. Hãy đếm chuyến sóng êm. A có 80, B có 20.'),
  t('Half each would mean 50 calm trips. A had 80 and B had 20. The new schedule gives each 40.','Chia đôi thì mỗi phà có 50 chuyến sóng êm. A thực tế có 80, B có 20. Lịch mới cho mỗi phà 40.')
 ]
 review(reason[explanation],...lines)
}
function extend(){
 set('questionTitle','When would the two ferries tie?','Khi nào hai phà hòa nhau?')
 set('intro','A different log still adds up to 70. A was on time for 14 of 20 rough crossings and 56 of 80 calm ones. Keep B’s rates.','Một nhật ký khác vẫn có tổng 70. A đúng giờ 14/20 chuyến sóng lớn và 56/80 chuyến sóng êm. Giữ các tỷ lệ của B.')
 set('sceneName','New log · On-time rates','Nhật ký mới · Tỷ lệ đúng giờ')
 set('promptTitle','Find the balance in 300 trips','Tìm điểm cân bằng trong 300 chuyến')
 set('task','Give both ferries the same number of rough crossings. Predict where the lead changes. Adjust the count with the slider or the arrow keys.','Cho hai phà cùng số chuyến sóng lớn. Dự đoán lúc đổi bên dẫn đầu. Dùng phím mũi tên hoặc kéo thanh trượt.')
 set('next','Start a fresh round','Làm lượt mới')
 control(trip,300,[0,180,210,300])
}
function draw(){
 document.documentElement.lang=vi?'vi':'en'
 document.title=t('Mixshift · Two ferries','Mixshift · Hai tuyến phà')
 $('home').href='index.html#'+(vi?'vi':'en')
 set('topic','Two ferries   /   Class exercise','Hai tuyến phà   /   Bài tập trên lớp')
 set('print','Blank sheet','In đề')
 set('language','Tiếng Việt','English')
 set('note','Fictional trip logs. Estimates assume unchanged rates. Only this tab holds your work. Reload to clear it.','Nhật ký giả lập. Ước tính giả sử tỷ lệ từng nhóm không đổi. Bài làm chỉ ở trong thẻ này. Tải lại để xóa.')
 scope()
 ;[predict,build,calculate,extend][step]()
 worksheet()
}
function move(n){step=n;draw();$('questionTitle').focus()}
function restart(topic){
 first=null;explanation=null;visited.clear();rough=10;trip=180;fields=['',''];checked=null;invalid=false;tied=false
 move(startAt(topic))
}
$('range').oninput=()=>setPosition(Number($('range').value))
$('minus').onclick=()=>setPosition(Number($('range').value)-1)
$('plus').onclick=()=>setPosition(Number($('range').value)+1)
$('language').onclick=()=>{
 vi=!vi
 location.hash=(vi?'vi':'en')+'-'+entry.topic
 draw()
}
window.addEventListener('hashchange',()=>{
 const next=F.options(location.hash)
 const changed=next.topic!==entry.topic
 const translated=vi!==(next.language==='vi')
 entry=next
 vi=entry.language==='vi'
 if(changed)restart(entry.topic)
 else if(translated)draw()
})
$('prev').onclick=()=>{if(step>0)move(step-1)}
$('next').onclick=()=>{
 if($('next').disabled)return
 if(step===3){
  if(entry.topic!=='both'){
   entry={language:vi?'vi':'en',topic:'both'}
   location.replace('#'+entry.language+'-both')
  }
  restart(entry.topic)
 }else move(step+1)
}
$('print').onclick=()=>window.print()
draw()
