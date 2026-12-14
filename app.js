'use strict';
// The public portfolio covers the projects and links featured on github.com/YAMANOE.
const projects = [
 {title:'VOC-360',category:'CIVIC INTELLIGENCE',description:'Three people can report the same water outage in very different words. In this demo FLUX finds the connection and keeps each message with the case.',work:'I connected complaint investigations to evidence checks, procedure retrieval and Arabic PDF reports.',tags:['Arabic NLP','Agents','Evidence review']},
 {title:'Pulga',category:'CRISIS INTELLIGENCE',description:'Two reports can sound contradictory because they refer to different times or places. Explore a city with SCOUT to see how a reviewer might catch the difference.',work:'I built the Agent Council and database foundation, then connected research, debate and human review to executive reporting.',tags:['Multi-agent systems','Research','Human review']},
 {title:'Traffic Intelligence',category:'GEOSPATIAL AI',description:'Bilingual route planning and corridor analysis with checks on the evidence behind a suggested route.',tags:['Routing','Maps','Bilingual search']},
 {title:'Aerial Traffic Analysis',category:'COMPUTER VISION',description:'A drone sees a vehicle in many video frames. Following one vehicle across those frames makes it possible to count a crossing once.',work:'I tracked vehicles, measured zone occupancy and calibrated speed estimates against ground truth.',tags:['Computer vision','Tracking','Traffic analysis']},
 {title:'AgriBot AI',category:'APPLIED MACHINE LEARNING',description:'My graduation project uses sensor data to recommend crops and fertilizer on a Raspberry Pi.',tags:['Machine learning','IoT','Raspberry Pi']},
 {title:'Moodle People & Enrolment',category:'PLATFORM ENGINEERING',description:'A lost connection can make a video player send the same watch event twice. BYTE demonstrates how to count the time a student actually watched.',work:'I built enrolment APIs and bilingual management tools and made sure repeated video events were counted once.',tags:['Moodle','APIs','Analytics','Bilingual UI']},
 {title:'TashreeatCom / RegTech',category:'LEGAL INTELLIGENCE',description:'The RegTech V3 overview covers bilingual legal assistance, obligation extraction and conflict analysis. The source link opens the earlier public version.',tags:['Legal search','Bilingual assistance'],url:'https://github.com/YAMANOE/rag-tech'},
 {title:'NextGen Recommender',category:'RECOMMENDATION SYSTEMS',description:'A recommender that combines embeddings, metadata and feedback, then explains why it picked each result.',tags:['Embeddings','Recommendations'],url:'https://github.com/YAMANOE/recom_sys'},
 {title:'Intelligent Traffic Light',category:'SIMULATION & VISION',description:'A team project combining SUMO traffic simulation and YOLO computer vision for Wadi Saqra.',tags:['SUMO','YOLO','Simulation']},
 {title:'Government Control Tower',category:'AGENT SYSTEMS',description:'A team project exploring how people can review the work of AI agents before acting on it.',tags:['Agents','Human review']},
 {title:'Toxic Text Classification',category:'NATURAL LANGUAGE PROCESSING',description:'A comparison of a bidirectional LSTM and a LoRA-tuned DistilBERT for classifying toxic language.',tags:['BiLSTM','DistilBERT','LoRA'],url:'https://github.com/YAMANOE/nlp_pro1'},
 {title:'Mini-RAG',category:'RETRIEVAL-AUGMENTED GENERATION',description:'A course project exploring how to retrieve relevant material and use it to answer a question.',tags:['RAG','Retrieval'],url:'https://github.com/YAMANOE/mini-rag-1'}
];
const $ = selector => document.querySelector(selector);
const agents = [
 ['BYTE','Code','I check what happens when an API receives a request twice.',5],
 ['SCOUT','Research','I gather evidence and compare competing explanations.',1],
 ['LENS','Vision','I follow vehicles across frames to measure traffic flow.',3],
 ['FLUX','Automation','I connect Arabic messages about the same problem and keep the original reports.',0]
];
const picks=[[1,'Pulga'],[3,'VOC-360'],[2,'Aerial Traffic'],[0,'Moodle']];
const dialog = $('#project');
const contact = $('#contact');
const email = $('#mailApp').getAttribute('href').slice('mailto:'.length);
const contactStatus = $('#contactStatus');
const manualEmail = $('#manualEmail');
$('#gmail').href='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(email);
manualEmail.value=email;

function contactMessage(message=''){
 manualEmail.hidden=true;
 contactStatus.textContent=message;
}
function openContact(){
 contactMessage();
 contact.showModal();
}
$('#closeContact').onclick=()=>contact.close();
contact.addEventListener('click',event=>{
 if(event.target===contact)contact.close();
});
$('#mailApp').onclick=()=>contactMessage('No mail app opened? Use Gmail or copy my email.');
$('#gmail').onclick=()=>contactMessage();
$('#copyEmail').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(email);
  contactMessage('Email copied!');
 }catch{
  contactMessage('Select the address below and copy it manually.');
  manualEmail.hidden=false;
  manualEmail.focus();
  manualEmail.select();
 }
};
manualEmail.onclick=()=>manualEmail.select();
const slugs=projects.map(p=>p.title.toLowerCase().replace(/[^a-z0-9]+/g,'-'));
const featured=picks.map(p=>agents[p[0]][3]);
const order=[...featured,...projects.map((_,i)=>i).filter(i=>!featured.includes(i))];
const dest=id=>'#project/'+slugs[id];
const art=i=>'<span class="art art'+i+'"></span>';
const tags=p=>'<div class="tags">'+p.tags.map(tag=>'<span>'+tag+'</span>').join('')+'</div>';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const root=document.documentElement;
function motion(stop){
 root.classList.toggle('still',stop);
 const title=stop?'Enable motion':'Pause motion';
 $('#motion').setAttribute('aria-label',title);
 $('#motion').title=title;
 window.dispatchEvent(new CustomEvent('motion',{detail:stop}));
}
motion(reduce.matches);
reduce.onchange=e=>motion(e.matches);
$('#motion').onclick=()=>motion(!root.classList.contains('still'));
function reveal(el){
 if(!root.classList.contains('still'))el.animate([{opacity:.15,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'});
}
function mode(list){
 $('#cards').hidden=list;
 $('#archive').hidden=!list;
 $('#gallery').setAttribute('aria-pressed',!list);
 $('#list').setAttribute('aria-pressed',list);
 if(list)$('#search').focus({preventScroll:true});
 reveal(list?$('#archive'):$('#cards'));
}
$('#gallery').onclick=()=>mode(false);
$('#list').onclick=()=>mode(true);
$('#cards').innerHTML=featured.map((id,i)=>`<a class="card" href="${dest(id)}">
<div class="poster">${art(i)}<b>View project</b></div>
<div class="line"><div><small class="mono">0${i+1} / ${projects[id].category}</small><h3>${picks[i][1]}</h3></div><i aria-hidden="true">+</i></div></a>`).join('');
function search(){
 const q=$('#search').value.trim().toLowerCase();
 $('#results').innerHTML=order.filter(id=>{
  const p=projects[id];return [p.title,p.description,p.category,...p.tags].join(' ').toLowerCase().includes(q)
 }).map(id=>`<a href="${dest(id)}" class="row"><span>${projects[id].title}</span><small class="mono">${projects[id].category}</small><i aria-hidden="true">+</i></a>`).join('')||'<p>No matches. Try Python or traffic.</p>';
}
$('#search').oninput=search;search();

const chapters=[
 ['Check the story.', 'A witness says a street is open. A closure notice says otherwise. Scroll to check the timeline in Amman. You can also spin the globe to explore other cities.'],
 ['Find the pattern.', 'Three residents describe the same water outage in different words. Scroll to see how FLUX connects the reports and keeps the original messages.'],
 ['Follow one car.', 'A drone sees the same car in many frames. Scroll to follow the yellow taxi through the crossing, or select another vehicle.'],
 ['Count it once.', 'A student watches 30 seconds of video and loses connection. Scroll to see how BYTE handles a second copy of the same event.']
];
const hints=['Tap SCOUT or a pin · Drag to spin','Tap FLUX or a moving letter','Tap LENS or a car','Tap BYTE or the orange key'];
function explain({index,subject,choice}){
 const examples=[
  ['Amman','road closure','A witness sees cars moving. The closure notice expired before the sighting.'],
  ['Paris','station access','A passenger found the entrance closed. The notice refers to a different entrance.'],
  ['New York','bridge traffic','One report says the bridge is closed. The restriction only applies to trucks.'],
  ['São Paulo','bus service','The timetable shows a stop in service. A newer notice moves it around the corner.'],
  ['Cape Town','water service','One street reports an outage. A citywide update says service is normal. The two cover different areas.'],
  ['Delhi','train service','Two reports list different departure times. One uses the weekend timetable.'],
  ['Tokyo','delivery delays','Two updates appear to disagree. Their timestamps use different time zones.'],
  ['Singapore','airport transfer','A passenger reports a cancelled shuttle. The notice covers one terminal only.']
 ];
 if(index===0){
  const [city,topic,finding]=examples[choice];
  return [city+' · '+topic,finding+' SCOUT flags the discrepancy for review.'];
 }
 if(index===1)return ['Water supply','“'+subject+'” joins the other water complaints. FLUX links them to one investigation and preserves each report.'];
 if(index===2)return [subject+' · 1 crossing','LENS keeps the same tracking ID across 18 frames. The count changes once, when the vehicle crosses the yellow line.'];
 return ['30 seconds saved','BYTE receives the same playback event twice. Only the first copy adds watch time.'];
}
const squads=[[5,7,11],[1,6,9],[3,2,8],[0,4,10]];
const mini=i=>`<span class="mini" data-sprite="${i}" aria-hidden="true"></span>`;
const stage=$('#diorama'),trail=$('#trail'), casePage=$('#case');
const still=()=>root.classList.contains('still');
const clamp=v=>Math.max(0,Math.min(1,v));
function crew(i){
 const [name,role,line,id]=agents[i];
 const k=featured.indexOf(id);
 $('#crew').dataset.agent=i;
 document.querySelectorAll('#crewTabs button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 $('.crewStage .model').dataset.sprite=i;
 $('#agent').innerHTML=`<div class="mono">${role} agent　/　0${i+1}</div><h3>${name}</h3><p>${line}</p><div class="actions"><a class="pill" href="${dest(id)}">Explore ${picks[k][1]}</a><a href="#tour/${k+1}">Play mission</a></div>`;
 reveal($('#agent'));reveal($('.crewStage .model'));
}
const team=$('.team'),portrait=$('.portrait'),portfolioLinks=[];
portrait.insertAdjacentHTML('beforeend',crewLights('hero'));

// Share the featured order with the gallery, the project reader and the tour.
function spotlight(k){
 if(k!=null)team.dataset.attention=picks[k][0];
 else delete team.dataset.attention;
 portfolioLinks.forEach(([pin,link],index)=>{
  pin.classList.toggle('highlight',index===k);
  link.classList.toggle('highlight',index===k);
 });
}
const featuredStrip=$('#featured');
featuredStrip.dataset.count=projects.length+' projects';
picks.forEach(([i,label],k)=>{
 const [name,,,id]=agents[i],number=String(k+1).padStart(2,'0');
 const pin=document.createElement('a'),link=document.createElement('a');
 pin.className='pin p'+i;
 pin.dataset.sprite=i;
 pin.setAttribute('aria-label',name+' — open '+projects[id].title);
 const arrow='<svg class="arrow" aria-hidden="true"><use href="#out"/></svg>';
 pin.innerHTML='<span class="bubble"><span class="number">'+number+'</span><span class="pinName">'+label+arrow+'</span></span>';
 link.innerHTML='<span class="index">'+number+'</span><span class="title">'+label+'</span>'+arrow;
 for(const a of [link,pin]){
  a.href=dest(id);
  a.onfocus=()=>{if(a.matches(':focus-visible'))spotlight(k)};
  a.onblur=()=>spotlight();
  a.onpointerenter=e=>{if(e.pointerType!=='touch')spotlight(k)};
  a.onpointerleave=()=>{if(!a.matches(':focus-visible'))spotlight()};
  a.onpointercancel=()=>spotlight();
 }
 team.append(pin);
 featuredStrip.append(link);
 portfolioLinks.push([pin,link]);
});
agents.forEach(([name],i)=>{
 const b=document.createElement('button');
 b.innerHTML=mini(i)+name;
 b.onclick=()=>crew(i);$('#crewTabs').append(b);
});

// Reveal the hood first and each agent in turn. Keep one intact image beneath
// the highlights, so goggles, fingers and the drawstring never drift apart.
function welcome(){
 if(still()||scrollY>0||location.hash&&location.hash!=='#home'||!CSS.supports('mask-image','radial-gradient(black, transparent)'))return;
 const points=[[53,48,0,26],[30,30,320,20],[86,43,460,24],[21,69,600,27],[59,15,740,23],[50,54,790,120]];
 const start=performance.now();
 const pic=portrait.querySelector('img');
 let frame;
 function clear(){
  cancelAnimationFrame(frame);
  portrait.style.removeProperty('mask-image');
  portrait.style.removeProperty('-webkit-mask-image');
  team.classList.remove('entering');
  team.removeEventListener('focusin',clear);
  team.removeEventListener('pointerdown',clear);
  window.removeEventListener('motion',clear);
 }
 function revealTeam(now){
  const ms=now-start;
  if(still()||scrollY>6||dialog.open||ms>1320){clear();return}
  const mask=points.map(([x,y,delay,max])=>{
   const progress=clamp((ms-delay)/510);
   const radius=max*(1-Math.pow(1-progress,3));
   return 'radial-gradient(circle at '+x+'% '+y+'%, black '+Math.max(0,radius-6)+'%, transparent '+radius+'%)';
  }).join(',');
  portrait.style.maskImage=mask;
  portrait.style.webkitMaskImage=mask;
  frame=requestAnimationFrame(revealTeam);
 }
 if(!pic.complete){
  pic.addEventListener('load',welcome,{once:true});
  return;
 }
 team.addEventListener('focusin',clear);
 team.addEventListener('pointerdown',clear);
 window.addEventListener('motion',clear);
 team.classList.add('entering');
 revealTeam(start);
}
welcome();

crew(0);
let loaded=false, origin=null, chapter=-1, scrollFrame=0;
const findings=[],played=new Set(), stops=[];
const desktop=matchMedia('(min-width: 761px) and (min-height: 661px)');
const rigSlot=$('#rig .mount');
let arrival=false;
function placement(i){return desktop.matches?rigSlot:stops[i].slot}
desktop.onchange=()=>{if(chapter>=0&&chapter<4){placement(chapter).append(stage);go(chapter)}};
function showFinding(detail){
 const result=explain(detail);
 findings[detail.index]=result;
 if(chapter===detail.index){
  describe(chapter);reveal(stops[chapter].content.querySelector('.outcome'));
 }else if(chapter<0){
  const panel=$('#insight');
  if(panel){writeResult(panel,result);reveal(panel)}
 }
}
function writeResult(node,result){
 node.replaceChildren();
 const title=document.createElement('strong'),copy=document.createElement('div');
 title.textContent=(node.id==='insight'?'Demo · ':'')+result[0];copy.textContent=result[1];
 node.append(title,copy);node.hidden=false;
}
stage.addEventListener('discovery',e=>showFinding(e.detail));
stage.addEventListener('resetDemo',e=>{
 if(e.detail?.manual)delete findings[+stage.dataset.index];
 if(chapter>=0&&stops[chapter]){
  const panel=stops[chapter].content.querySelector('.outcome');
  if(panel)panel.hidden=true;
 }else if($('#insight'))$('#insight').hidden=true;
});
function sceneFor(i,into){
 if(into!==stage.parentNode)into.append(stage);
 stage.hidden=false;
 stage.dataset.index=i;
 stage.dataset.arrival=String(arrival);arrival=false;
 stage.dataset.scrub=0;
 stage.querySelector('.model').dataset.sprite=picks[i][0];
 stage.querySelector('.hint').textContent=hints[i];
 stage.querySelector('canvas').setAttribute('aria-label',hints[i]+'. Enter to interact, arrow keys to turn the scene.');
 if(!loaded){
  const script=document.createElement('script');script.src='stage.js?v=scroll3';script.onerror=()=>{loaded=false};document.body.append(script);loaded=true;
 }
 stage.dispatchEvent(new Event('changeScene'));
}
function meters(){
 stops.forEach(({btn},k)=>btn.classList.toggle('done',played.has(k)));
 document.querySelectorAll('.seal').forEach(s=>{
  s.innerHTML=[0,1,2,3].map(k=>`<b class="${played.has(k)?'lit':''}" style="--turn:${90*k}deg"></b>`).join('');
 });
 const count=$('#count');
 count.textContent=played.size===4?'4 / 4   ·   Crew complete':played.size+' / 4   ·   Missions played';
 const missing=$('#missing'),i=[0,1,2,3].find(k=>!played.has(k));
 missing.hidden=i==null;
 if(i!=null){
  missing.textContent='Play '+agents[picks[i][0]][0]+'’s mission';
  missing.onclick=()=>go(i);
 }
}
function collect(k){
 if(k<0||k>=4||played.has(k))return;
 played.add(k);meters();
}
stage.addEventListener('played',()=>collect(+stage.dataset.index));

function describe(i){
 const {content}=stops[i],[title,brief]=chapters[i],[a,project]=picks[i];
 if(!content.children.length){
  content.innerHTML='<div class="mono">'+agents[a][0]+'　/　'+project+'　·　Demo</div>'+
   '<h2>'+title+'</h2><p>'+brief+'</p><div class="outcome" aria-live="polite" hidden></div>'+
   '<a class="caseLink" href="'+dest(featured[i])+'">View '+project+'</a>';
 }
 const outcome=content.querySelector('.outcome');
 if(findings[i])writeResult(outcome,findings[i]);else outcome.hidden=true;
}
['Scout','Flux','Lens','Byte','Yaman'].forEach((name,i)=>{
 const btn=document.createElement('button'),panel=document.createElement('div');
 btn.textContent=name;btn.onclick=()=>go(i);$('#stops').append(btn);
 panel.className='stop';panel.dataset.scene=i;
 panel.innerHTML=i<4?`<article><div class="mission"></div><div class="slot"><div class="model" data-sprite="${picks[i][0]}"></div></div></article>`:
 `<article><div class="mission"><div class="mono" id="count"></div><h2>I’m Yaman.</h2>
 <p>I build the systems behind this crew. My work connects human review, Arabic language tools, computer vision and software engineering.</p>
 <div class="actions"><button class="pill" aria-haspopup="dialog" aria-controls="contact">Let’s talk</button><a href="https://www.linkedin.com/in/yaman-obiedat" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="https://github.com/YAMANOE" target="_blank" rel="noopener noreferrer">GitHub</a></div>
 <button id="missing"></button></div><div class="signOff"><div class="seal"></div><div class="reunion"></div></div></article>`;
 trail.append(panel);
 stops.push({btn,panel,content:panel.querySelector('.mission'),slot:panel.querySelector('.slot')});
 if(i<4)describe(i);
});
const reunion=$('.reunion');
document.querySelectorAll('button[aria-controls="contact"]').forEach(button=>button.onclick=openContact);
reunion.innerHTML='<img src="assets/team.webp" alt="ORQEN and the crew">'+crewLights('final');
reunion.append($('.identity').cloneNode(true));
$('.tourFoot span').innerHTML='<i class="seal" aria-hidden="true"></i><span>Scroll to explore</span>';
meters();

const hand=$('#handoff');
let animationId=0;
function clearHandoff(){
 cancelAnimationFrame(animationId);
 hand.replaceChildren();
 dialog.classList.remove('transferring');
}
function handoff(from,to){
 clearHandoff();
 const kind=Math.min(from,to),back=to<from;
 const fill=['#ffcf59','#ade4c9','#baddf0','#d7c9ff','#ff510e'];
 const fromMark=[
  '<path fill="#ff5419" d="M0 45 C-8 34 -37 3 -37 -18 A37 37 0 0 1 37 -18 C37 3 8 34 0 45Z"/><circle cy="-18" r="14" fill="#fff2df"/>',
  '<rect x="-80" y="-23" width="160" height="46" rx="16" fill="#201e21"/>'+Array.from({length:8},(_,k)=>'<rect x="'+(-72+k*18.6)+'" y="-17" width="13" height="34" rx="6.5" fill="#8b8176"/>').join('')+'<g transform="translate(-28 -24) rotate(-12)"><rect x="-27" y="-16" width="54" height="32" rx="4" fill="#fff2df"/><path d="M-24 -13L0 2L24 -13" fill="none" stroke="#ff5419" stroke-width="3"/></g>',
  '<circle r="28" stroke="#ff5419" stroke-width="7" fill="none"/><path d="M-49 -18v-22h22m54 0h22v22M49 18v22H27m-54 0h-22V18" stroke="#171514" fill="none" stroke-width="7"/>',
  '<rect x="-44" y="-34" width="88" height="68" rx="11" fill="#161514"/><path d="M-19 1L-4 15L23 -14" fill="none" stroke="#9ce5a1" stroke-width="10"/>'
 ];
 const toMark=[
  '<rect x="-56" y="-35" width="112" height="70" rx="8" fill="#fff1dd" stroke="#171514" stroke-width="4"/><path d="M-43 -21L0 7L43 -21" stroke="#ff5419" fill="none" stroke-width="6"/><circle cy="6" r="8" fill="#ff5419"/>',
  '<rect x="-100" y="-28" width="200" height="56" rx="6" fill="#201e21"/><path d="M-100 0H100" fill="none" stroke="#fff2df" stroke-width="4" stroke-dasharray="14 11"/><g id="transit"><rect x="-21" y="4" width="42" height="20" rx="6" fill="#ffbd19"/><rect x="-12" y="6" width="21" height="16" rx="4" fill="#36474d"/></g>',
  '<rect x="-57" y="-43" width="114" height="80" rx="9" fill="#191817"/><path stroke="#191817" d="M0 35V52 M-26 52H26" stroke-width="8"/><path d="M-16 -19L-32 -3L-16 13M16 -19L32 -3L16 13" stroke="#fff1dd" fill="none" stroke-width="7"/>',
  '<circle r="38" fill="none" stroke="#181716" stroke-width="21" stroke-dasharray="56 3.69" transform="rotate(47)"/>'
 ];
 hand.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-114 -114 228 228"><circle id="disc" r="112" fill="'+fill[to]+'"/><g id="markOne">'+fromMark[kind]+'</g><g id="markTwo">'+toMark[kind]+'</g></svg>';
 dialog.classList.add('transferring');
 const art=hand.firstChild,old=$('#markOne'),next=$('#markTwo'),cab=$('#transit');
 const start=performance.now();
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const play=now=>{
  const f=clamp((now-start)/1050),t=back?1-f:f;
  const mixture=smooth((t-.31)/.34);
  art.style.transform='scale('+(smooth(f/.28)*(1-smooth((f-.74)/.26)))+')';
  old.setAttribute('transform','translate(0 '+(-12*Math.sin(t*6.28))+') rotate('+(-mixture*26)+') scale('+(1-.8*mixture)+')');
  next.setAttribute('transform','rotate('+((1-mixture)*40)+') scale('+(.26+.74*mixture)+')');
  old.style.opacity=1-mixture;next.style.opacity=mixture;
  if(cab)cab.setAttribute('transform','translate('+(70-140*smooth((t-.42)/.5))+' 0)');
  if(f<1)animationId=requestAnimationFrame(play);else clearHandoff();
 };
 animationId=requestAnimationFrame(play);
}
function gotoY(i){return stops[i].panel.offsetTop-$('.tourBar').offsetHeight}
function activate(i){
 const previous=chapter;
 chapter=i;dialog.dataset.chapter=i;
 stops.forEach(({btn,panel},k)=>{
  btn.setAttribute('aria-current',k===i?'step':'false');
  panel.classList.toggle('current',k===i);
 });
 $('#prev').disabled=!i;
 const end=i===4;
 $('#skip').textContent=end?'Replay':'Skip';
 $('#advance').textContent=end?'All work':i===3?'Meet Yaman':'Next';
 $('.tourFoot span span').textContent=end?played.size+' of 4 played':'Scroll to explore';
 if(!end){
  sceneFor(i,placement(i));
  describe(i);
 }else stage.hidden=true;
 if(previous>=0&&Math.abs(previous-i)===1&&!still())handoff(previous,i);
 else clearHandoff();
 if(location.hash!=='#tour/'+(i+1))history.replaceState(history.state,'','#tour/'+(i+1));
}
function go(i){
 if(i<0||i>4)return;
 if(i!==chapter)activate(i);
 dialog.scrollTop=gotoY(i);
 updateScene();
}
const reader=makeReader({dialog,stage,featured,projects,squads,agents,picks,dest,mini,collect,still});
function updateScene(){
 scrollFrame=0;
 if(!dialog.open)return;
 if(chapter===-1){
  reader.scroll();
  return;
 }
 const y=dialog.scrollTop;
 const view=dialog.clientHeight-$('.tourBar').offsetHeight-$('.tourFoot').offsetHeight;
 const i=stops.reduce((a,s,k)=>gotoY(k)<=y+view*.5?k:a,0);
 if(i!==chapter)activate(i);
 const t=(y-gotoY(i))/Math.max(1,stops[i].panel.offsetHeight);
 stage.dataset.scrub=clamp(t*2);
 if(i<4&&t>.11&&!findings[i]){
  stage.dispatchEvent(new Event('tourDemo'));
  const choice=[0,0,2,0][i];
  showFinding({index:i,choice,subject:['Amman','المي مقطوعة','Yellow taxi','Playback event'][i]});
  collect(i);
 }
 $('#journey').style.transform='scaleX('+clamp(y/Math.max(1,dialog.scrollHeight-dialog.clientHeight))+')';
}
dialog.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScene)},{passive:true});
let lastWidth=innerWidth;
window.addEventListener('resize',()=>{if(chapter>=0&&Math.abs(innerWidth-lastWidth)>5)go(chapter);lastWidth=innerWidth});
function finish(anchor){
 history.replaceState(null,'','#'+anchor);route();$('#'+anchor).scrollIntoView();
}
function back(){
 if(history.state?.fromPortfolio)history.back();
 else finish(chapter>=0?'home':'work');
}
$('#exit').onclick=back;
$('#prev').onclick=()=>go(chapter-1);
$('#advance').onclick=()=>chapter===4?finish('work'):go(chapter+1);
$('#skip').onclick=()=>{
 if(chapter<4)return go(chapter+1);
 findings.length=0;played.clear();chapters.forEach((_,i)=>describe(i));meters();go(0);
};
dialog.addEventListener('keydown',e=>{
 if(chapter<0||e.target.tagName==='CANVAS'||e.metaKey||e.altKey||e.ctrlKey)return;
 if(e.key==='ArrowRight')go(chapter+1);
 if(e.key==='ArrowLeft')go(chapter-1);
});
function route(){
 reader.close();
 if(contact.open)contact.close();
 const touring=/^#tour[/][1-5]$/.test(location.hash);
 const id=location.hash.startsWith('#project/')?slugs.indexOf(location.hash.slice(9)):-1;
 clearHandoff();
 if(!touring&&id<0){
  if(dialog.open){dialog.close();origin?.focus({preventScroll:true});origin=null}
  chapter=-1;return;
 }
 dialog.classList.toggle('tour',touring);
 $('.bar').hidden=casePage.hidden=touring;
 $('.tourBar').hidden=$('.tourFoot').hidden=trail.hidden=!touring;
 dialog.setAttribute('aria-label',touring?'Interactive tour':projects[id].title);
 if(!dialog.open){origin=document.activeElement;dialog.showModal()}
 if(touring){
  chapter=-1;
  go(Number(location.hash.at(-1))-1);
  $('#exit').focus({preventScroll:true});return;
 }
 chapter=-1;
 const p=projects[id],crewIndex=squads.findIndex(ids=>ids.includes(id)),name=agents[crewIndex][0];
 const i=featured.indexOf(agents[crewIndex][3]);
 $('#copy').textContent='Copy link';
 if(featured.includes(id)){
  casePage.hidden=true;
  reader.mount(i,sceneFor);
  $('#back').focus({preventScroll:true});
  return;
 }
 $('#copyBlock').innerHTML=`<div class="mono">${name}　/　${p.category}</div><h2 id="title">${p.title}</h2>
 <p>${p.description}</p>${tags(p)}
 <a class="pill playMission" href="${dest(featured[i])}">Explore ${name}’s story</a>`;
 stage.hidden=true;casePage.insertBefore(stage,$('#body'));
 const next=order[(order.indexOf(id)+1)%order.length];
 $('#body').innerHTML=`${p.work?'<h3>My contribution</h3><p>'+p.work+'</p>':''}
 ${p.url?'<a class="pill" href="'+p.url+'">View source</a>':''}
 <h3>More with ${name}</h3>
 ${squads[crewIndex].filter(n=>n!==id).map(n=>'<a class="row" href="'+dest(n)+'">'+projects[n].title+'</a>').join('')}
 <button class="more">Next　/　${projects[next].title}</button>`;
 $('#next').onclick=$('.more').onclick=()=>{history.replaceState(history.state,'',dest(next));route()};
 dialog.scrollTop=0;$('#back').focus({preventScroll:true});reveal(casePage);
}
function launch(r,i){
 const target=stage.getBoundingClientRect();
 const f=document.createElement('span');
 f.className='mini launch';f.dataset.sprite=i;f.style.width=r.width+'px';dialog.append(f);
 const dx=target.left+target.width*.32-r.width/2,dy=target.top+target.height*.38-r.width/2;
 const end=Math.min(dy,innerHeight-r.width*1.1);
 f.animate([{transform:`translate(${r.left}px,${r.top}px)`},
 {offset:.42,transform:`translate(${r.left*.62+dx*.38}px,${Math.max(0,Math.min(r.top,end)-76)}px) scale(1.42) rotate(-13deg)`},
 {offset:.83,opacity:1,transform:`translate(${dx}px,${end}px) scale(1.16) rotate(8deg)`},
 {opacity:0,transform:`translate(${dx}px,${end+32}px) scale(.7)`}],
 {duration:850,easing:'cubic-bezier(.26,.64,.28,1)'}).finished.then(()=>f.remove());
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#project/"],a[href^="#tour/"]');
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 const el=a.matches('.pin')?a:a.querySelector('.mini'),r=el?.getBoundingClientRect();
 arrival=!!el&&a.classList.contains('pin');
 spotlight();
 history.pushState({fromPortfolio:true},'',a.hash);route();
 if(r&&!still())launch(r,Number(el.dataset.sprite??el.className.slice(-1)));
});
$('#back').onclick=back;
dialog.oncancel=e=>{e.preventDefault();back()};
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(location.href);$('#copy').textContent='Copied •'}
 catch{window.prompt('Copy project link',location.href)}
};
if(location.hash==='#work')$('#work').scrollIntoView({behavior:'instant'});
const startChapter=Number(new URLSearchParams(location.search).get('tour'));
if(!location.hash&&[1,2,3,4,5].includes(startChapter))history.replaceState(null,'',location.pathname+'#tour/'+startChapter);
addEventListener('hashchange',route);
route();

const menu=$('#menu'),primary=$('#primary');
function setMenu(open){
 primary.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'Close menu':'Open menu');
 if(open)primary.querySelector('a').focus({preventScroll:true});
}
menu.onclick=()=>setMenu(!primary.classList.contains('open'));
document.addEventListener('click',e=>{
 if(primary.classList.contains('open')&&!e.target.closest('#menu,#motion'))setMenu(false);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&primary.classList.contains('open')){
  setMenu(false);menu.focus({preventScroll:true});
 }
});
document.addEventListener('focusin',e=>{
 if(primary.classList.contains('open')&&!e.target.closest('#primary,#menu'))setMenu(false);
});
matchMedia('(max-width:760px)').addEventListener('change',()=>setMenu(false));

// Measure the two real text endpoints only on layout changes. During the handoff,
// inert copies cross the sticky header while the semantic h1 stays in the page.
const words=[...document.querySelectorAll('h1 span')].map((source,i)=>{
 const copy=document.createElement('span');
 copy.className='flyingWord';
 copy.setAttribute('aria-hidden','true');
 copy.textContent=source.textContent;
 copy.hidden=true;
 document.body.append(copy);
 return {source,copy,target:document.querySelectorAll('.signature span')[i]};
});
let distance,previousNameState;
function measureName(){
 const startSize=parseFloat(getComputedStyle($('#name')).fontSize);
 for(const item of words){
  const box=item.source.getBoundingClientRect();
  item.start={x:box.x,y:box.y+scrollY,height:box.height};
  item.end=item.target.getBoundingClientRect();
  item.ratio=parseFloat(getComputedStyle(item.target).fontSize)/startSize;
  item.copy.style.fontSize=startSize+'px';
 }
 distance=Math.max(95,words[1].start.y+words[1].start.height-$('header').offsetHeight);
 previousNameState=null;
 dockName();
}
function dockName(){
 const t=still()?Number(scrollY>=distance):clamp(scrollY/distance);
 if(t===previousNameState)return;
 previousNameState=t;
 const moving=t>0&&t<1;
 root.classList.toggle('flying',moving);
 root.classList.toggle('docked',t===1);
 // Keep the two lines separated until both words fit side by side.
 const [first,last]=words;
 const stack=last.end.y>first.end.y+1;
 const u=stack?t:clamp(t/.8);
 const p=u+u*u-u*u*u;
 const top=first.start.y+(first.end.y-first.start.y)*t;
 const gap=first.start.height*(1-p)+p*(stack?last.end.y-first.end.y:first.end.height*clamp((1-t)/.2));
 for(const word of words){
  const {copy,start,end,ratio}=word;
  copy.hidden=!moving;
  if(!moving)continue;
  const x=start.x+(end.x-start.x)*p;
  const y=word===last?top+gap:top;
  copy.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(1+(ratio-1)*p)+')';
 }
}
measureName();
document.fonts.ready.then(measureName);
new ResizeObserver(measureName).observe($('#home'));
addEventListener('resize',measureName);
addEventListener('motion',measureName);

const cards=Array.from(document.querySelectorAll('.poster'));
const sections=[...document.querySelectorAll('section')];
function scrollState(){
 dockName();
 if(!still()&&!dialog.open){
  const travel=clamp(scrollY/Math.max(innerHeight*.86,$('#home').clientHeight));
  team.style.setProperty('--pull',travel);
  for(const el of cards){
   const r=el.getBoundingClientRect();
   if(r.bottom>0&&r.top<innerHeight)el.style.setProperty('--travel',2*(r.top+r.height/2-innerHeight/2)/(innerHeight+r.height));
  }
 }
 const y=$('header').offsetHeight+12;
 const id=scrollY+innerHeight>=root.scrollHeight-2?'about':sections.filter(s=>s.getBoundingClientRect().top<=y).pop()?.id||'home';
 $('header').className=id;
 $('#progress').style.transform='scaleX('+(scrollY/Math.max(1,root.scrollHeight-innerHeight))+')';
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id));
}
addEventListener('scroll',scrollState,{passive:true});addEventListener('resize',scrollState);scrollState();
const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Amman'});
function tick(){$('time').textContent=clock.format(new Date())}
tick();setInterval(tick,30000);
const follower=$('.follower'),intro=$('.intro');
const hideFollower=()=>follower.classList.remove('show');
const readingArea='button,a,input,dialog,header,footer,h1,h2,h3,p,li,article,.mono,.actions,.belt,.tags';
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||still()){hideFollower();return}
 const x=e.clientX/innerWidth*2-1,y=e.clientY/innerHeight*2-1;
 if(contact.open){hideFollower();return}
 if(dialog.open){hideFollower();if(chapter===4)followEyes(reunion,x,y);return}
 const rect=team.getBoundingClientRect();
 const followX=Math.max(-1,Math.min(1,3*(e.clientX-rect.left)/rect.width-1.59));
 const followY=Math.max(-1,Math.min(1,3*(e.clientY-rect.top)/rect.height-1.2));
 followEyes(team,followX,followY);
 // The intro passes pointer events through to the portrait. Protect its
 // whole text area, including the space occupied by the offset cursor.
 const box=intro.getBoundingClientRect();
 const overIntro=e.clientX<=box.right+4&&e.clientX+48>=box.left&&e.clientY<=box.bottom+4&&e.clientY+40>=box.top;
 if(overIntro||e.target.closest(readingArea)||document.elementFromPoint(e.clientX+31,e.clientY+26)?.closest(readingArea)){
  hideFollower();return;
 }
 follower.style.translate=(e.clientX+16)+'px '+(e.clientY+14)+'px';
 follower.classList.add('show');
});
document.documentElement.onpointerleave=hideFollower;
addEventListener('scroll',hideFollower,{passive:true});
addEventListener('blur',hideFollower);
addEventListener('motion',hideFollower);
