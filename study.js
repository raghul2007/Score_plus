const examExtras={
 tamil:[['July 2026',1,3,3,8,'left',70]],
 maths:[['July 2026',12,13,13,19,'right',67],['June 2023',372,373,373,379,'right',66],['September 2021',546,547,547,553,'right',52],['Paper · pp. 2–11',2,11],['Paper · pp. 381–390',381,390],['Paper · pp. 916–927',916,927],['Paper · pp. 928–938',928,938],['Paper · pp. 939–949',939,949]],
 english:[['July 2026',1,4,5,8],['June 2023',233,236,236,240,'right',65],['September 2021',284,287,287,291,'right',34],['Paper 8221',241,248],['Paper 8911',249,256],['Paper 6111',257,264]],
 science:[['July 2026',1,3,3,8,'left',68],['July 2023',369,370,371,376],['Paper 8229',377,384],['Paper 8919',385,392]],
 social:[['July 2026',1,2,2,8,'right',26],['July 2023',364,365,365,371,'right',58],['Paper 8926',353,363],['Paper 8236',372,383]]
}
let examName='',sheetSet=null,reviewing=false
const fullSets=papers.filter(t=>n!='tamil'||t=='2026'),otherSets=examExtras[n],archiveTamil=['2025','2024','2023','2022']
function chooseExam(){
 let v=$('view')
 if(mock){renderAttempt();return}
 v.innerHTML=pattern()+'<p>Choose a session. Write on paper or type your answers. Use the printed instructions for choices and attempt limits. Your timer keeps running while you use other sections of this page.</p><h3>Exam sessions</h3><div class=exams>'+fullSets.map((y,i)=>button(y+'<small>'+Q.filter(a=>a.label==y).length+' cards · '+minutes(y)+' min</small>','newAttempt('+i+',false)')).join('')+'</div><h3>Supplementary papers & original scans</h3><p>These use the supplied pages, including alternate scans of some listed sessions. Unconfirmed dates are shown by paper code or page range.</p><div class=exams>'+otherSets.map(([y,a,b,c],i)=>button(y+'<small>180 min · '+(c?'Printed solutions':'Paper only')+'</small>','newAttempt('+i+',true)')).join('')+'</div>'+(n=='tamil'?'<h3>Historical Tamil papers</h3><p>These four full papers use an earlier syllabus. Only matched questions appear in the current revision bank.</p><div class=exams>'+archiveTamil.map((y,i)=>button(y+' · Archive<small>180 min · Original paper</small>','newAttempt('+i+',2)')).join('')+'</div>':'')+button('Timed page range','customPaper()')
}
function minutes(t){return n=='social'&&t=='2019 Model'?150:180}
function newAttempt(i,type){
 sheetSet=type===2?[archiveTamil[i]+' · Archive',1,D.archive[archiveTamil[i]].length,0,0,'archive',archiveTamil[i]]:type?otherSets[i]:null
 examName=sheetSet?sheetSet[0]:fullSets[i];examList=sheetSet?[]:Q.filter(a=>a.label==examName)
 mock=true;focusUntil=0;deadline=Date.now()+minutes(examName)*60000;examAnswers={};attempt={};renderAttempt();tick()
}
function customPaper(){
 let a=+prompt('First collection page'),b=+prompt('Last collection page')
 if(!a||!b)return
 if(b<a||b-a>49||!D.pages.includes(a)||!D.pages.includes(b))return alert('Select a valid range of up to 50 pages.')
 otherSets.push(['Pages '+a+'–'+b,a,b]);newAttempt(otherSets.length-1,true);otherSets.pop()
}
function renderAttempt(){
 $('space').scrollIntoView({behavior:'instant'})
 if(!sheetSet){renderExam();$('view').insertAdjacentHTML('afterbegin','<h3>'+examName+' · '+minutes(examName)+' minutes</h3>');return}
 let [t,a,b,c,d,side,p]=sheetSet,html=''
 for(let j=a;j<=b;j++){
 let src=side=='archive'?D.archive[p][j-1]:dataURL(j)
 let mask=j==b&&b==c?'<i style="top:'+p+'%;bottom:0;left:'+(side=='left'?0:50)+'%;right:0"></i>'+(side=='left'?'<i style="inset:0 0 0 50%"></i>':''):''
 html+='<div class=examPage onclick="this.classList.toggle(\'big\')"><div class=sheet><img loading=lazy alt="Exam page '+(j-a+1)+'" src="'+src+'">'+mask+'</div></div><textarea aria-label="Answer page '+j+'" placeholder="Type answers for this page or work on paper" oninput="examAnswers['+j+']=this.value">'+esc(examAnswers[j])+'</textarea>'
 }
 $('view').innerHTML='<h3>'+t+'</h3><p>Tap a page to zoom. Follow the printed question numbers.</p>'+html+button('Submit & review','finish()','primary')
}
function endAttempt(){
 if(!mock)return
 if(!sheetSet){finishCards();$('view').insertAdjacentHTML('afterbegin','<h3>'+examName+' · Review</h3>');return}
 mock=false;deadline=0;$('modal').close();go(15);let [t,a,b,c,d,side,p]=sheetSet
 let links='';if(c)for(let j=c;j<=d;j++)links+=reader(j,'Key · '+j)
 $('view').innerHTML=box('<h3>'+t+' · Review</h3>'+row(links||button('Compare with question bank','go(23)'))+'<p>'+(c?'Compare your answers with the printed key.':'No separate key is attached to this scan. Check your work against the question bank or with your teacher.')+'</p>'+Object.entries(examAnswers).map(([j,x])=>'<div class=answer>'+esc(x)+'</div>').join('')+'<input placeholder="Self-assessed marks" type=number min=0 max=100 id=paperGrade> '+button('Save result','paperScore()','primary'))+button('Choose another paper','go(15)')
 tick()
}
function paperScore(){let val=$('paperGrade').value,m=n=='science'?75:100;if(val===''||+val<0||+val>m)return alert('Enter a score from 0 to '+m);st.history.push(today()+' · '+examName+' · '+val+' / '+m);save();go(20)}
const labTitle={science:'Diagram sketchbook',maths:'Graph practice',english:'Poetry recall',tamil:'மனப்பாடப் பயிற்சி',social:'Timeline challenge'}
function lab(){
 const v=$('view');v.innerHTML='<h3>'+labTitle[n]+'</h3><div class="exercise box" id=exercise></div>'
 if(n=='science')sketch()
 if(n=='maths')graph()
 if(n=='social')chronology()
 if(n=='english'||n=='tamil')recite()
}
function sketch(){
 let f=Object.entries(D.diagrams)
 $('exercise').innerHTML='<p>Choose a diagram. Draw it from memory, label the parts, then reveal the reference.</p><select aria-label="Diagram" onchange="sketchPad();$(\'example\').src=this.value;$(\'compare\').open=false">'+f.map(([k,x])=>'<option value="'+x+'">'+esc(k)+'</option>').join('')+'</select> '+button('Clear','sketchPad()')+'<br><br><canvas width=850 height=540 id=board></canvas><details id=compare><summary>Compare with diagram</summary><img id=example src="'+f[0][1]+'"></details>'+row(button('Numerical questions','go(25)')+reader(733,'Worked problems')+reader(350,'Practicals'))
 sketchPad()
}
function sketchPad(){let a=$('board'),c=a.getContext('2d');c.fillStyle='#f8fcff';c.fillRect(0,0,850,540);c.strokeStyle='#134765';c.lineWidth=3.2;c.lineCap='round'
 const pt=e=>[e.offsetX*850/a.clientWidth,e.offsetY*540/a.clientHeight]
 a.onpointerdown=e=>{a.setPointerCapture(e.pointerId);c.beginPath();c.moveTo(...pt(e))};a.onpointermove=e=>{if(a.hasPointerCapture(e.pointerId)){c.lineTo(...pt(e));c.stroke()}}}
function graph(){
 $('exercise').innerHTML='<p>Adjust the coefficients of y = ax² + bx + c. Set a to zero for a straight line.</p>'+['a','b','c'].map((k,j)=>'<label>'+k+' <input style="width:75px" id="coef'+j+'" type=number min=-99 max=99 step=.5 value="'+[1,0,-4][j]+'" oninput="drawPlot()"></label> ').join('')+'<p id=roots></p><canvas id=board width=660 height=500></canvas><p id=vals></p>'+row(button('Graphs & constructions','go(25)')+reader(228,'Coordinate geometry'))
 drawPlot()
}
function drawPlot(){let [a,b,c]=[0,1,2].map(i=>+$('coef'+i).value),ctx=$('board').getContext('2d'),f=x=>a*x*x+b*x+c
 ctx.fillStyle='#f4fbff';ctx.fillRect(0,0,660,500);ctx.fillStyle='#153b52';ctx.font='14px Arial'
 for(let i=-12;i<=12;i++){ctx.strokeStyle=i?'#d2e0ec':'#254767';ctx.beginPath();ctx.moveTo(330+i*28,0);ctx.lineTo(330+i*28,500);ctx.moveTo(0,250+i*28);ctx.lineTo(660,250+i*28);ctx.stroke();if(i%2==0){ctx.fillText(i,332+28*i,268);if(i)ctx.fillText(i,308,254-i*28)}}
 ctx.strokeStyle='#087b75';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=660;i++)ctx.lineTo(i,250-28*f((i-330)/28));ctx.stroke()
 let disc=b*b-4*a*c,fmt=x=>+x.toFixed(3)
 $('roots').textContent='x-intercepts · '+(a?disc<0?'No real roots':disc==0?fmt(-b/(2*a)):[-1,1].map(s=>fmt((-b+s*Math.sqrt(disc))/(2*a))).join(', '):b?fmt(-c/b):c?'None':'Every x')+'   /   y-intercept · '+c
 $('vals').textContent=[-2,-1,0,1,2].map(x=>'('+x+', '+fmt(f(x))+')').join('     ')}
function chronology(){
 let events=[[1914,'First World War begins'],[1915,'Gandhi returns to India'],[1916,'Lucknow Pact'],[1919,'Jallianwala Bagh massacre'],[1920,'Non-Cooperation Movement'],[1927,'Simon Commission appointed'],[1930,'Dandi March'],[1935,'Government of India Act'],[1940,'Lahore Resolution'],[1942,'Quit India Movement'],[1947,'Indian independence'],[1950,'Constitution comes into force']]
 let group=shuffle(events).slice(0,5),sorted=group.slice().sort((a,b)=>a[0]-b[0]),j=0
 $('exercise').innerHTML='<p>Choose the earliest event first. Place all five in chronological order.</p><div id=events class=list>'+group.map((x,i)=>button(x[1],'eventPick('+i+',this)')).join('')+'</div><p id=hint></p><div class=timeLine id=line></div>'+row(button('Shuffle events','chronology()')+reader(898,'Timeline reference')+button('Past timeline questions','go(25)'))
 window.eventPick=(i,b)=>{let x=group[i];if(x!=sorted[j]){$('hint').textContent='An earlier event remains. Try again.';return}b.disabled=true;b.hidden=true;$('line').insertAdjacentHTML('beforeend','<div><b>'+x[0]+'</b> · '+x[1]+'</div>');$('hint').textContent=++j==5?'All five in order.':j+' / 5'}
}
function recite(){
 let a=shuffle(Q.filter(a=>a.y&&(n=='english'?a.n==45:[21,34].includes(a.n))))[0]
 $('exercise').innerHTML=pill(a.label+' · Q'+a.n)+stem(a)+'<p>Write from memory, then compare with the supplied answer.</p><textarea id=draft oninput="countLines()"></textarea><p id=wc></p><details><summary>Compare answer</summary>'+answer(a)+'</details>'+row(source(a)+button('Next prompt','recite()')+button('Writing practice','go(25)'))
}
function countLines(){let a=$('draft').value;$('wc').textContent=a.split(/\n/).filter(x=>x.trim()).length+' lines · '+a.split(/\s+/).filter(Boolean).length+' words'}
function original(id,step=0){
 const a=by[id],key=a.fig
 const group=/^s?\d+-\d+$/.test(key)?Object.keys(D.A).filter(k=>k.split('-')[0]===key.split('-')[0]).sort((x,y)=>+x.split('-')[1]- +y.split('-')[1]):[key]
 const i=group.indexOf(key)+step
 if(i<0||i>=group.length)return
 show(D.A[group[i]],a.label+' · Q'+a.n+' · '+(i+1)+' / '+group.length)
 const bar=$('paper').previousElementSibling
 for(const dir of [-1,1]){
 if(!group[i+dir])continue
 const b=document.createElement('button');b.textContent=dir<0?'‹ Previous':'Next ›';b.onclick=()=>original(id,step+dir);bar.append(b)
 }
}
