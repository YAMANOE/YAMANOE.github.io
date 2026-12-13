'use strict';
// All figures and messages in this walkthrough are illustrative. The project
// records in app.js remain the source of the author's actual contributions.
const caseStories = [
 {
  tone:'#ffcd53',label:'Pulga',sector:'Crisis intelligence',place:'Amman',topic:'Road access',
  chapters:[
   ['The question','Is the road open?', 'An old closure notice is circulating again. A witness sees cars on the road. SCOUT has three reports to check before the team sends an update.',
    ['Road bulletin','Closed for repairs'],['Street report','Cars are passing'],['Desk update','Time unknown']],
   ['Source check','Check the clock.', 'The notice covers one night on the same street. The repost left out the date. Put the original reports in order and the conflict starts to make sense.',
    ['Yesterday · 22:00','Closure begins'],['Today · 06:00','Notice expires'],['Today · 08:15','Cars observed']],
   ['Agent Council','Challenge the claim.', 'The research agent finds the original notice. A second agent challenges the conclusion. An expired restriction alone can’t prove the road reopened.',
    ['Research','Find the original'],['Debate','Test the timing'],['Reviewer','Check street evidence']],
   ['Executive brief','Traffic observed.', 'The witness saw traffic after the restriction expired. The reviewer can report what happened at 08:15 without promising the road is still open.',
    ['Supported','Traffic at 08:15'],['Unconfirmed','Current access'],['Next step','Request a fresh update']]
  ],
  insight:['The pin marks Amman, the setting for this fictional example.','Compare the end of the closure with the time the cars passed.','The reviewer can send a claim back when its source is too weak.','The brief separates an observation from a current status.'],
  engineering:['How do you keep a claim tied to its source?', 'Saving the reports alongside the council’s reasoning lets a reviewer check what each conclusion rests on.'],
  system:[['Sources','Keep each report, place and observation time.'],['Research','Retrieve relevant accounts and compare them.'],['Debate','Challenge claims using the original evidence.'],['Human review','Approve the supported findings for the brief.']]
 },
 {
  tone:'#a6e4c2',label:'VOC-360',sector:'Civic intelligence',place:'Amman',topic:'Water supply',
  chapters:[
   ['The question','One outage or three?', 'Three neighbors describe a water problem in different words. FLUX looks for the connection while keeping each person’s message intact.',
    ['07:45','المي مقطوعة'],['08:12','الضغط ضعيف'],['08:30','الحنفية ناشفة']],
   ['Arabic language','Read the signals.', 'Two residents report no water. The third reports low pressure. The symptoms differ, but all three reports refer to the same block and morning.',
    ['Message 01','No water'],['Message 02','Low pressure'],['Message 03','Dry tap']],
   ['Investigation','Link the reports.', 'Shared location and timing make this a candidate for one investigation. FLUX keeps the low-pressure report visible so a reviewer can question that grouping.',
    ['Location','Block 7'],['Time window','45 minutes'],['Original reports','3 preserved']],
   ['Arabic report','One case to review.', 'The report brings the original messages and the relevant procedure together. A reviewer still has to verify the cause before the case can be closed.',
    ['الحالة','قيد المراجعة'],['البلاغات المرتبطة','٣ بلاغات'],['السبب','غير مؤكد']]
  ],
  insight:['Each envelope represents one message, even when the wording is similar.','Location and time matter alongside the exact Arabic wording.','A shared case can still contain different symptoms.','The Arabic report keeps the original messages available to the reviewer.'],
  engineering:['How do you group reports without losing detail?', 'Keep the messages separate and link them to a shared investigation. The reader can trace a summary back to the exact wording of each complaint.'],
  system:[['Messages','Preserve the original Arabic text.'],['Investigation','Compare symptoms, times and locations.'],['Evidence','Check the group against the relevant procedure.'],['Arabic PDF','Present the case and its supporting reports.']]
 },
 {
  tone:'#b9dcf8',label:'Aerial Traffic Analysis',sector:'Computer vision',place:'Drone view',topic:'Traffic flow',
  chapters:[
   ['The question','How many cars?', 'One yellow taxi appears in 18 frames of drone footage. LENS needs to count the crossing without counting the same taxi again in every frame.',
    ['Video sample','18 frames'],['Target','Yellow taxi'],['Counting line','Eastbound']],
   ['Object tracking','Keep one ID.', 'The position changes between frames. The track ID stays the same. LENS follows the taxi toward the yellow line while other cars move through the scene.',
    ['Frame 01','Track 07'],['Frame 05','Track 07'],['Frame 09','Track 07']],
   ['Line crossing','Watch the line.', 'The center of the taxi moves from one side of the line to the other. That change creates a single crossing event for this track and direction.',
    ['Before','West of the line'],['After','East of the line'],['New crossing','+1']],
   ['Traffic count','18 frames. One car.', 'The last frame still shows the taxi. It has already crossed, so the counter stays at one. A separate check compares speed estimates with ground measurements.',
    ['Track 07','18 observations'],['Eastbound','1 crossing'],['Duplicate counts','0']]
  ],
  insight:['The colored frame marks the selected taxi.','An ID connects observations across the video.','Only a change of side produces a crossing.','This sample illustrates counting. Speed calibration uses separate measurements.'],
  engineering:['What makes a traffic count reliable?', 'A detection tells you a car is visible. Following its position over time tells you when it crosses a line or occupies a zone.'],
  system:[['Video','Read successive drone frames.'],['Tracks','Link detections to vehicle IDs.'],['Zones','Measure occupancy and crossings.'],['Calibration','Compare estimated speeds with ground truth.']]
 },
 {
  tone:'#ffae78',label:'Moodle',sector:'People & enrolment',place:'Playback',topic:'Event delivery',
  chapters:[
   ['The question','30 seconds or 60?', 'A student watches half a minute of a lesson. The connection drops before the player gets a reply. BYTE needs to work out how much time to record.',
    ['Lesson','Video 04'],['Time watched','30 seconds'],['Acknowledgment','Connection lost']],
   ['Retry','The player resends.', 'The server already recorded the first message. The player cannot see that, so it retries the same event with the same identifier.',
    ['First delivery','EV-42 · 30 s'],['Retry','EV-42 · 30 s'],['Messages received','2']],
   ['Duplicate check','Match the event.', 'BYTE finds EV-42 in the saved events. It can acknowledge the retry without adding the watch time again.',
    ['Event ID','EV-42'],['Already saved','Yes'],['Extra time','0 seconds']],
   ['Learning record','30 seconds saved.', 'Both deliveries refer to one viewing interval. The student’s record now reflects the time actually watched.',
    ['Deliveries','2'],['Unique events','1'],['Total watched','30 seconds']]
  ],
  insight:['The orange key represents a playback event.','A missing reply can trigger a second delivery.','The matching ID is what makes the retry safe.','The two tiles resolve to one saved interval.'],
  engineering:['How can an API handle a lost reply?', 'A retry must have the same effect as the first successful request. A stable event ID lets the receiver recognize a repeat and return the saved result.'],
  system:[['Player','Send a watch interval with its event ID.'],['API','Accept a delivery or retry.'],['Event record','Check whether this ID is already saved.'],['Analytics','Add the viewing interval once.']]
 }
];

function makeReader({dialog,stage,featured,projects,squads,agents,picks,dest,mini,collect,still}){
 const arrow='<svg class="upRight" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M5 5H19V19"/></svg>';
 const page=document.createElement('div');
 page.id='reader';
 page.hidden=true;
 dialog.querySelector('#case').after(page);
 const bar=dialog.querySelector('.bar'),readout=document.createElement('div');
 readout.className='readTitle';bar.querySelector('#copy').before(readout);
 const meter=document.createElement('div');meter.className='readMeter';bar.append(meter);
 const pause=document.createElement('button');pause.className='readPause';bar.querySelector('#copy').before(pause);
 const view=stage.querySelector('canvas');
 let active=-1,scenes=[],centers=[],step=-1,track,visual,tech,deck,callout,tick,miniNav;
 let reduceMotion=false;
 function syncPause(){
  reduceMotion=stage.querySelector('.pause').getAttribute('aria-pressed')==='true'||(!stage.classList.contains('ready')&&still());
  pause.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="'+(reduceMotion?'M3 1L15 8 3 15Z':'M3 2H6V14H3ZM10 2H13V14H10Z')+'"/></svg>';
  page.classList.toggle('static',reduceMotion);
  pause.setAttribute('aria-label',reduceMotion?'Resume animation':'Pause animation');
  pause.title=pause.getAttribute('aria-label');
 }
 pause.onclick=()=>{stage.querySelector('.pause').click();syncPause();measure()};
 new MutationObserver(()=>{syncPause();scroll()}).observe(stage.querySelector('.pause'),{attributes:true,attributeFilter:['aria-pressed']});
 function escapeStory(){
  if(active<0)return;
  active=step=-1;page.hidden=true;dialog.classList.remove('reading');
  observer.disconnect();
  delete stage.dataset.position;
  dialog.querySelector('#case').insertBefore(stage,dialog.querySelector('#body'));
  page.replaceChildren();
  readout.replaceChildren();
  dialog.style.removeProperty('--paper');
  stage.dispatchEvent(new Event('leaveStory'));
 }
 const observer=new ResizeObserver(()=>measure());
 function measure(){
  if(active<0)return;
  const y=dialog.scrollTop,top=dialog.getBoundingClientRect().top;
  centers=scenes.map(el=>{const r=el.getBoundingClientRect();return r.top-top+y+r.height/2});
  const phone=getComputedStyle(track).display==='block';
  const head=bar.offsetHeight+(phone?visual.offsetHeight:0);
  tick=(head+dialog.clientHeight)/2;
  centers[0]=Math.min(tick,centers[0]);
  scroll();
 }
 function scroll(){
  if(active<0||!centers.length)return;
  const y=dialog.scrollTop,mid=tick+y;
  let part=0;
  for(let n=0;n<3;n++)part+=Math.min(1,Math.max(0,(mid-centers[n])/Math.max(1,centers[n+1]-centers[n])));
  const k=Math.round(part);
  if(k!==step){
   step=k;
   visual.querySelector('.shot').textContent=caseStories[active].chapters[k][0];
   visual.querySelector('.shotCount').textContent='0'+(k+1)+' / 04';
   miniNav.forEach((el,i)=>el.classList.toggle('lit',i<=k));
   scenes.forEach((el,i)=>el.setAttribute('aria-current',i===k?'step':'false'));
   callout.hidden=true;
   if(k===3)collect(active);
  }
  if(!callout.hidden&&Math.abs(y-Number(callout.dataset.at))>32)callout.hidden=true;
  const p=(reduceMotion?k:part).toFixed(4);
  if(stage.dataset.position!==p){
   stage.dataset.position=p;stage.dispatchEvent(new Event('scrubStory'));
  }
  meter.style.transform='scaleX('+Math.min(1,y/Math.max(1,dialog.scrollHeight-dialog.clientHeight))+')';
  const rect=tech.getBoundingClientRect();
  const n=Math.max(0,Math.min(3,Math.floor((dialog.clientHeight*.74-rect.top)*4/Math.max(1,rect.height))));
  deck.forEach((item,i)=>item.classList.toggle('hot',n===i));
 }
 stage.addEventListener('inspectStory',()=>{
  if(active<0)return;
  callout.textContent=caseStories[active].insight[step];
  callout.dataset.at=String(dialog.scrollTop);callout.hidden=!callout.hidden;
 });
 function mount(index,sceneFor){
  escapeStory();active=index;
  const d=caseStories[index],agent=picks[index][0],name=agents[agent][0],id=featured[index],p=projects[id];
  const next=(index+1)%4,nextName=agents[picks[next][0]][0];
  dialog.style.setProperty('--paper',d.tone);
  dialog.classList.add('reading');page.hidden=false;
  readout.innerHTML='<span class="readBrand">'+name+'</span><span class="divide">/</span><strong>'+d.label+'</strong>';
  page.innerHTML=`
  <div class="reel">
   <aside class="visual" aria-label="Animated demonstration">
    <div class="orbitField"><div></div></div>
    <div class="frameLabel mono"><span class="shot"></span><span class="shotCount"></span></div>
    <div class="set"></div>
    <div hidden class="annotation" role="status"></div>
    <div class="frameFoot mono"><span>${d.place}</span><div class="ticks"><b></b><b></b><b></b><b></b></div><span>${d.topic}</span></div>
   </aside>
   <div class="narrative">${d.chapters.map(([small,title,body,...rows],k)=>`
     <div class="beat" role="group" aria-label="Step ${k+1} of 4">
      <div class="beatContent">
       <div class="mono chapterTag"><b>0${k+1}</b> ${k===0?d.sector:small}</div>
       <h2>${title}</h2><p>${body}</p>
       <div class="evidence"><div class="ticketTop mono"><span>${['Sample case','Evidence','Analysis','Demo result'][k]}</span><span>${name} / 0${k+1}</span></div>
        ${rows.map(([a,b])=>'<div class="fact"><span dir="auto">'+a+'</span><strong dir="auto">'+b+'</strong></div>').join('')}
       </div>
       <div class="readOn">${k===0?'Scroll to investigate':k===3?'How I built it':'Scroll to continue'}<span aria-hidden="true">↓</span></div>
      </div>
     </div>`).join('')}</div>
  </div>
  <div class="engineering">
   <div class="mono"><span class="pip"></span> Behind ${d.label}　/　${d.sector}</div>
   <div class="buildNote"><h2>My part<span>.</span></h2><div><p>${p.work}</p>
    <div class="workTags">${p.tags.map(t=>'<span>'+t+'</span>').join('')}</div></div></div>
   <div class="plan"><h3>${d.engineering[0]}</h3><p>${d.engineering[1]}</p></div>
   <div class="system" aria-label="Illustrated system flow">${d.system.map(([a,b],j)=>`<div class="node" tabindex="0"><span class="mono">0${j+1} / 04</span><h4>${a}</h4><p>${b}</p></div>`).join('')}</div>
  </div>
  <div class="keepGoing">
   <div class="mono">More with ${name}</div>
   ${squads[agent].filter(n=>n!==id).map(n=>'<a class="row" href="'+dest(n)+'"><span>'+projects[n].title+'</span>'+arrow+'</a>').join('')}
   <a class="nextWorld" href="${dest(featured[next])}"><div><div class="mono">Next story　/　${nextName}</div><h2>${caseStories[next].label} ${arrow}</h2></div>${mini(picks[next][0])}</a>
  </div>`;
  track=page.querySelector('.reel');visual=page.querySelector('.visual');callout=page.querySelector('.annotation');
  scenes=[...page.querySelectorAll('.beat')];miniNav=[...page.querySelectorAll('.ticks b')];
  tech=page.querySelector('.system');deck=[...tech.children];
  stage.dataset.position='0';
  sceneFor(index,visual.querySelector('.set'));
  view.setAttribute('aria-label',name+' in a sample case. Scroll to follow the story. Drag sideways or use left and right arrows to rotate. Enter for an extra detail.');
  dialog.scrollTop=0;
  syncPause();
  for(const n of [track,visual,dialog,...scenes])observer.observe(n);
  measure();
 }
 return {mount,scroll,close:escapeStory};
}

