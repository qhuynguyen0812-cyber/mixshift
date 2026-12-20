'use strict'
const $=id=>document.getElementById(id)
const pair=MixModel.archive
let vi=location.hash==='#vi' || (location.hash!=='#en' && navigator.language.startsWith('vi'))
let first=null,open=false
const t=(en,vn)=>vi?vn:en
const pct=n=>n.toLocaleString(vi?'vi-VN':'en-US',{maximumFractionDigits:1})+'%'
const put=(id,x)=>{$(id).textContent=x}
function list(id,items){
  const entries=items.map(text=>{const li=document.createElement('li');li.textContent=text;return li})
  $(id).replaceChildren(...entries)
}
function plot(){
  const p=Number($('share').value), c=MixModel.compare(pair,p)
  put('ratio',pct(p))
  $('share').setAttribute('aria-valuetext',pct(p)+' '+t('maps','bản đồ'))
  $('shortcuts').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.value)===p))
  $('chart').innerHTML=['a','b'].map(k=>'<div><span class="badge '+k+'">'+k.toUpperCase()+'</span><span class="bar '+k+'"><b style="width:'+c[k].matched+'%"></b></span><b>'+pct(c[k].matched)+'</b></div>').join('')
  put('finding',c.winner==='tie'?t('Both teams reach 65%.','Hai tổ cùng đạt 65%.'):
    c.winner.toUpperCase()+t(' leads by ',' hơn ')+pct(Math.abs(c.gap)).slice(0,-1)+t(' percentage points.',' điểm phần trăm.'))
}
function render(){
  document.documentElement.lang=vi?'vi':'en'
  document.title='Mixshift · '+t('Archive shift','Ca trực thư viện')
  put('lang',vi?'English':'Tiếng Việt')
  put('paper',t('Print blank','In đề'))
  put('stage',t('One week later / 4 min','Sau một tuần / 4 phút'))
  put('title',t('Which team did better on maps?','Tổ nào quét bản đồ đúng hạn hơn?'))
  put('intro',t('Two library teams digitized maps and photos. Each handled 25 items. A librarian wants to compare the share each team finished on time.',
    'Hai tổ thư viện số hóa bản đồ và ảnh. Mỗi tổ xử lý 25 tài liệu. Thủ thư muốn so sánh tỷ lệ hoàn thành đúng hạn.'))
  put('choose',t('1. Decide from the totals','1. Xét số liệu tổng'))
  const names=['A','B',t('Cannot tell','Chưa đủ dữ kiện')]
  const tags=['a','b','u']
  $('totals').innerHTML=pair.map(([x,n,y,m],i)=>'<b><span class="badge '+tags[i]+'">'+names[i]+'</span> '+(x+y)+' / '+(n+m)+'</b>').join('')
  put('question',t('These are on-time totals. Which team had the higher on-time rate for maps?', 'Trên đây là số tài liệu đúng hạn. Riêng bản đồ, tổ nào có tỷ lệ đúng hạn cao hơn?'))
  $('options').innerHTML=names.map((label,i)=>'<label><input type="radio" name="guess" value="'+tags[i]+'"'+(first===tags[i]?' checked':'')+(first?' disabled':'')+'>'+label+'</label>').join('')
  put('fold',t('Cover Part 2 until you have marked your answer. Explain your choice aloud.','Che phần 2 trước khi chọn. Nói rõ lý do em chọn đáp án.'))
  $('continue').hidden=!!first
  $('continue').disabled=true
  put('continue',t('Keep my choice and reveal the counts','Ghi lựa chọn và xem số liệu'))
  $('part2').hidden=!first
  put('split',t('2. Test the librarian’s claim','2. Kiểm tra nhận định của thủ thư'))
  put('cap',t('On time / assigned','Đúng hạn / được giao'))
  $('cols').innerHTML='<tr>'+[t('Team','Tổ'),t('Maps','Bản đồ'),t('Photos','Ảnh')].map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr>'
  $('counts').innerHTML=pair.map(([x,n,y,m],i)=>'<tr><th scope="row">'+names[i]+'</th><td>'+x+' / '+n+'</td><td>'+y+' / '+m+'</td></tr>').join('')
  put('assume',t('“B will lead whenever the teams get the same mix.” Hold both teams’ rates for each type of item fixed. Work on paper before checking.',
    '“Nếu hai tổ có cùng cơ cấu tài liệu thì B luôn hơn.” Giữ nguyên tỷ lệ đúng hạn theo từng loại tài liệu của mỗi tổ. Làm ra giấy rồi mới kiểm tra.'))
  list('prompts',[
    t('Which two counts per team were missing in Part 1? Who led on maps?','Ở phần 1, mỗi tổ còn thiếu hai số nào? Tổ nào hơn khi xét bản đồ?'),
    t('If 30% of each team’s work is maps, what on-time rate should each expect? Show your weights.','Nếu mỗi tổ nhận 30% bản đồ, tỷ lệ đúng hạn dự kiến của từng tổ là bao nhiêu? Ghi phép tính.'),
    t('Find a shared mix where A leads and one where the teams tie. Explain what happens as the share of maps grows.','Tìm một cơ cấu chung để A hơn và một cơ cấu để hai tổ hòa. Giải thích điều gì xảy ra khi tăng tỷ trọng bản đồ.')
  ])
  put('reveal',t('Check my reasoning','Đối chiếu cách làm'))
  $('reveal').hidden=open
  $('key').hidden=!open
  put('privacy',t('Fictional counts. This page keeps only your first choice until reload. Printing always gives a blank worksheet.','Số liệu giả định. Trang chỉ giữ lựa chọn đầu tiên đến khi tải lại. Bản in luôn là đề trống.'))
  if(!open)return
  put('keyTitle',t('A different mix can change the leader','Đổi cơ cấu có thể đổi tổ dẫn đầu'))
  put('firstChoice',t('First choice · ','Lựa chọn đầu · ')+names[tags.indexOf(first)]+'. '+t('Award each explanation one point. Leave omissions unscored.','Mỗi ý giải thích đúng được một điểm. Ghi riêng ý bỏ trống.'))
  list('rubric',[
    t('The totals alone cannot decide. We need the number of maps assigned and the number finished on time. A led on maps, 14/20 versus 2/5.','Tổng chưa đủ. Cần số bản đồ được giao và số bản đồ đúng hạn của mỗi tổ. A hơn ở bản đồ, 14/20 so với 2/5.'),
    t('At 30% maps, A gets 0.3 × 70% + 0.7 × 60% = 63%. B gets 0.3 × 40% + 0.7 × 90% = 75%.','Với 30% bản đồ, A đạt 0,3 × 70% + 0,7 × 60% = 63%. B đạt 0,3 × 40% + 0,7 × 90% = 75%.'),
    t('At 70% maps, A leads 67% to 55%. At 50%, both reach 65%. A gains 30 points on maps and loses 30 on photos. Equal weights cancel the gaps.','Với 70% bản đồ, A hơn, 67% so với 55%. Với 50%, cả hai đạt 65%. A hơn 30 điểm phần trăm ở bản đồ và kém 30 điểm ở ảnh. Hai chênh lệch triệt tiêu khi trọng số bằng nhau.')
  ])
  put('shared',t('Map share for both teams','Tỷ trọng bản đồ chung'))
  put('debrief',t('If you assumed the bus result would repeat, compare the winners in the two columns. Would scanner speed or item condition affect a real comparison?', 'Nếu em nghĩ bài này giống hệt bài xe buýt, hãy xem ai dẫn đầu ở từng cột. Tốc độ máy quét hay tình trạng tài liệu có ảnh hưởng khi so sánh thực tế không?'))
  plot()
}
$('options').onchange=()=>{$('continue').disabled=false}
$('continue').onclick=()=>{
  const selected=$('answer').querySelector(':checked')
  if(!selected||first)return
  first=selected.value
  render()
  $('split').focus()
}
$('reveal').onclick=()=>{
  if(!first)return
  open=true
  render()
  $('keyTitle').focus()
}
$('lang').onclick=()=>{
  const draft=$('answer').querySelector(':checked')?.value
  vi=!vi
  try{history.replaceState(null,'',vi?'#vi':'#en')}catch{}
  render()
  if(draft&&!first){
    $('options').querySelector('[value="'+draft+'"]').checked=true
    $('continue').disabled=false
  }
}
$('shortcuts').onclick=e=>{
  if(!e.target.matches('button[data-value]'))return
  $('share').value=e.target.dataset.value
  plot()
}
$('share').oninput=plot
$('paper').onclick=()=>window.print()
render()
