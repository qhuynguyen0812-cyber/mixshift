'use strict'
const $=id=>document.getElementById(id)
const video=$('demo')
const scenes=[
 [0,'Seven of eight learners spot missing information. Four calculate both rates correctly. How many do both?',
 'Trong tám phiếu, bảy phiếu nhận ra còn thiếu dữ kiện và bốn phiếu tính đúng cả hai tỷ lệ. Có bao nhiêu phiếu đúng cả hai phần?'],
 [5,'Class A has three slips with both marks. Each column is a slip. A circle means the learner spotted missing information. A square means both rates were correct.',
 'Lớp A có ba phiếu đủ hai dấu. Mỗi cột là một phiếu. Dấu tròn cho biết bạn ấy nhận ra đề thiếu dữ kiện. Dấu vuông cho biết bạn ấy tính đúng cả hai tỷ lệ.'],
 [10,'In Class B a square moves from the last slip to the fourth. Four slips have both marks, but one has neither. Both classes still have seven circles and four squares.',
 'Ở lớp B, một dấu vuông chuyển từ phiếu cuối sang phiếu thứ tư. Bốn phiếu có đủ hai dấu, nhưng một phiếu không có dấu nào. Tổng vẫn là bảy tròn và bốn vuông.'],
 [15,'The teacher opens “Practise both parts” to model both steps. No class counts travel to the student screen.',
 'Giáo viên chọn “Luyện cả hai phần” để làm mẫu cả hai bước. Màn hình học sinh chỉ hiện bài tập, số liệu lớp được giữ riêng.'],
 [18,'Ferry A was on time on 70 of 100 trips, B on 68 of 100. Which had a higher on-time rate in rough water? The monthly totals cannot tell us.',
 'Tháng trước phà A đúng giờ 70/100 chuyến, phà B đúng giờ 68/100 chuyến. Phà nào đúng giờ nhiều hơn theo tỷ lệ khi sóng lớn? Tổng tháng chưa đủ để kết luận.'],
 [23,'In the first log A was on time on 10 of 20 rough crossings and B on 52 of 80. B leads in rough water by 65% to 50%.',
 'Trong nhật ký đầu, khi sóng lớn A đúng giờ 10/20 chuyến, B đúng giờ 52/80 chuyến. B dẫn trước với 65% so với 50%.'],
 [27,'At 13 of 20 rough crossings, A ties B at 65%. The monthly totals stay fixed.',
 'Nếu A đúng giờ 13/20 chuyến sóng lớn thì cả hai cùng đạt 65%. Tổng tháng vẫn giữ nguyên.'],
 [29,'At 14 rough and 56 calm crossings on time, A wins in rough water. Both logs fit the monthly totals. Ask for the missing counts before choosing.',
 'A đúng giờ 14 chuyến sóng lớn và 56 chuyến sóng êm thì A dẫn đầu khi sóng lớn. Cả hai nhật ký đều khớp với tổng tháng. Cần hỏi thêm số liệu nào?'],
 [34,'Return to the first log. Keep the rates fixed, but give each ferry 60 rough and 40 calm trips. Would B still reach 68%?',
 'Quay lại nhật ký đầu. Giữ nguyên tỷ lệ ở từng nhóm, cho mỗi phà 60 chuyến sóng lớn và 40 chuyến sóng êm. B còn đạt 68% không?'],
 [38,'Choose an explanation before checking the numbers. B did better in both conditions, but A made 80 calm crossings while B made only 20.',
 'Chọn một lời giải thích trước khi xem phép tính. B tốt hơn ở cả hai nhóm, nhưng A có tới 80 chuyến sóng êm trong khi B chỉ có 20.'],
 [42,'A expects 30 + 30 = 60 on-time crossings out of 100. B expects 39 + 32 = 71. An estimate of 68 for B matches the old schedule. Which weights changed?',
 'Với lịch chung, A dự kiến đúng giờ 30 + 30 = 60 chuyến trên 100. B đạt 39 + 32 = 71. Số 68 khớp với lịch cũ của B. Trọng số nào đã thay đổi?'],
 [47,'Use the second log. A now has a 70% rate in both groups. B has 65% in rough water and 80% in calm water. With 199 rough trips out of 300, B leads.',
 'Dùng nhật ký thứ hai. A đạt 70% ở cả hai nhóm. B đạt 65% khi sóng lớn và 80% khi sóng êm. Với 199 chuyến sóng lớn trên 300, B dẫn đầu.'],
 [51,'At 200 rough crossings each ferry expects 210 on-time trips. A gains five percentage points in rough water and loses ten in calm water. Two rough trips balance one calm trip.',
 'Khi có 200 chuyến sóng lớn, mỗi phà dự kiến đúng giờ 210 chuyến. A hơn 5 điểm phần trăm khi sóng lớn và kém 10 điểm khi sóng êm. Hai chuyến sóng lớn cân bằng một chuyến sóng êm.'],
 [55,'At 201 rough crossings A leads. Replacing a single calm crossing with a rough one changed the outcome. Ask the learner to explain why.',
 'Với 201 chuyến sóng lớn, A dẫn đầu. Chỉ cần thay một chuyến sóng êm bằng một chuyến sóng lớn. Hãy giải thích vì sao kết quả đổi chiều.'],
 [58,'Print a blank sheet in English or Vietnamese and ask for two possible logs. These examples are simulated. No classroom trial has been run.',
 'In phiếu trống tiếng Việt hoặc tiếng Anh và yêu cầu lập hai nhật ký khác nhau. Các ví dụ là mô phỏng. Chưa có thử nghiệm trên lớp.']
]
const chapters=[
 [0,'Who got both parts right?','Ai đúng cả hai phần?'],
 [18,'Can the totals decide?','Tổng tháng có đủ không?'],
 [34,'Why does the lead change?','Vì sao đổi bên dẫn đầu?'],
 [47,'When do they tie?','Khi nào hai phà hòa?'],
 [58,'What goes on paper?','Làm gì trên giấy?']
]
let vi=location.hash==='#vi',previous=-1,unavailable=false
let chapterTarget=null,releaseTarget=0
const t=(en,vn)=>vi?vn:en
const set=(id,en,vn)=>$(id).textContent=t(en,vn)
function clock(n){
 const el=document.createElement('time')
 el.dateTime='PT'+n+'S'
 el.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
 return el
}
function sync(){
 // A player may briefly report the previous frame during a chapter seek.
 // Hold the selected caption until the new frame arrives or seeking stalls.
 const now=chapterTarget??(video.currentTime||0)
 const scene=scenes.findLastIndex(s=>s[0]<=now)
 if(scene===previous)return
 previous=scene
 $('caption').textContent=scenes[scene][vi?2:1]
 const current=chapters.findLastIndex(c=>c[0]<=now)
 Array.from($('parts').children).forEach((b,i)=>{
  if(i===current)b.setAttribute('aria-current','step')
  else b.removeAttribute('aria-current')
 })
}
function jump(n){
 clearTimeout(releaseTarget)
 chapterTarget=n
 sync()
 releaseTarget=setTimeout(()=>{chapterTarget=null;sync()},650)
 video.currentTime=n
 video.play().catch(()=>{if(video.error)fallback()})
}
function fallback(){
 unavailable=true
 video.hidden=true
 $('fallback').hidden=false
 $('reading').open=true
 $('parts').hidden=true
 $('chapters').hidden=true
 $('caption').hidden=true
 $('screen').classList.add('text')
}
function render(){
 const lang=vi?'vi':'en'
 document.documentElement.lang=lang
 set('label','Classroom demo · 1 min 03 s · Silent','Demo bài học · 1 phút 03 giây · Không tiếng')
 set('title','Two classes, the same scores','Hai lớp, cùng số điểm')
 document.title='Mixshift · '+$('title').textContent
 set('language','Tiếng Việt','English')
 $('language').lang=vi?'en':'vi'
 $('language').hidden=false
 set('chapters','Jump to a question','Xem theo câu hỏi')
 set('teacher','Compare the classes →','So sánh hai lớp →')
 set('ferry','Try the ferries →','Thử bài hai tuyến phà →')
 set('transcript','Read the full walkthrough','Đọc toàn bộ lời dẫn')
 set('credits','Simulated slips and crossings. Made with OpenAI Codex. No classroom trial yet.','Dữ liệu mô phỏng. Có hỗ trợ từ OpenAI Codex. Chưa thử nghiệm trên lớp.')
 set('file','Download MP4 · 1.4 MB','Tải MP4 · 1,4 MB')
 set('fallback','This browser could not play the video. Read the walkthrough below or download the MP4.','Trình duyệt này chưa phát được video. Anh chị có thể đọc lời dẫn bên dưới hoặc tải tệp MP4.')
 $('home').href='index.html#'+lang
 $('teacher').href='teacher.html#'+lang+'-example'
 $('ferry').href='ferry.html#'+lang+'-both'
 $('parts').replaceChildren(...chapters.map(([n,en,vn])=>{
  const b=document.createElement('button')
  b.append(clock(n),t(en,vn))
  b.onclick=()=>{
   if(unavailable)return
   jump(n)
  }
  return b
 }))
 $('lines').replaceChildren(...scenes.map(([n,en,vn])=>{
  const row=document.createElement('li')
  row.append(clock(n),t(en,vn))
  return row
 }))
 previous=-1
 sync()
}
$('language').onclick=()=>{vi=!vi;location.replace(vi?'#vi':'#en');render()}
window.addEventListener('hashchange',()=>{
 if(vi!==(location.hash==='#vi')){vi=!vi;render()}
})
video.addEventListener('error',fallback)
for(const event of ['timeupdate','seeking','seeked','pause','playing','ended'])video.addEventListener(event,sync)
for(const event of ['pointerdown','keydown'])video.addEventListener(event,()=>{
 clearTimeout(releaseTarget)
 chapterTarget=null
 sync()
})
let wasOpen=false
window.addEventListener('beforeprint',()=>{wasOpen=$('reading').open;$('reading').open=true})
window.addEventListener('afterprint',()=>{$('reading').open=wasOpen})
render()
if(video.error)fallback()
