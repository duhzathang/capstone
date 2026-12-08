'use strict';
const app = document.querySelector('#app');
const state = {
  mode:'kids', page:'home', step:0, feeling:null, entries:[], draft:'',
  reveal:false, checked:{kids:{},teen:{}}, custom:{kids:[],teen:[]},
  breathStarted:0, timer:null, grounding:0, preview:0, confirming:false, buddy:'buddy'
};
const tiles = {
  kids:[
    ['procedure','♧','My Blood Draw','What to expect','#fff1bd'],
    ['guide','▤','Step-by-Step Guide','See what happens','#d0f4ec'],
    ['breath','≋','Breathe & Relax','Practice together','#ffe1eb'],
    ['feelings','☺','How Do I Feel?','Pick a feeling','#eadcfb'],
    ['plan','✓','My Plan','Get ready together','#dceefe'],
    ['care','♡','Caregiver Support','Tips for your grown-up','#ffedcf'],
    ['preview','⌗','Room Preview','Look around with Buddy','#e8e0fc']
  ],
  teen:[
    ['procedure','♧','About the Blood Draw','What it is and what to expect'],
    ['plan','✓','Preparation Checklist','Make a plan that works for you'],
    ['journal','▤','Feelings Journal','Write privately, without scores'],
    ['breath','≋','Coping Tools','Guided breathing and grounding'],
    ['feelings','☺','Feelings Check-In','Put a word to how you feel'],
    ['privacy','♙','Privacy & Control','Choose what stays with you'],
    ['care','♡','Caregiver Support','Ask for the support you want'],
    ['preview','⌗','Room Preview','Look around the room']
  ]
};
const steps = [
  ['🪑','Get seated','Sit down and rest your arm. You can ask whether your grown-up can sit nearby.','You’ll sit with your arm supported. Let staff know if needles have made you feel faint before.'],
  ['🫧','Clean the spot','A soft band may go around your arm. The wipe might feel cool.','A stretchy band may be placed around your upper arm to help staff find a vein. They’ll clean the spot with a wipe.'],
  ['🩹','A quick pinch','A small needle takes a little blood for the test. You might feel a pinch.','A small needle collects a sample into one or more tubes. You might feel a pinch or sting. Ask for a heads-up or look away if you prefer.'],
  ['⭐','All finished','The needle comes out. You may get gauze or a bandage.','Staff remove the needle and put pressure on the spot with gauze. They may cover it with a bandage.']
];
const feelings = [['🙂','Okay'],['😟','Worried'],['😢','Sad'],['😠','Frustrated'],['😶','Unsure']];
const feelingReplies = ['You can take the next step when you’re ready.','Try telling your support person what worries you most.','It’s okay to want some company right now.','You can ask for a moment to settle.','Try asking one question about what will happen.'];
const grounding = ['Notice five things you can see.','Notice four things you can feel.','Notice three things you can hear.','Notice two things you can smell.','Notice one thing you can taste.'];

const references = '<p class="field"><a href="https://medlineplus.gov/lab-tests/what-you-need-to-know-about-blood-testing/" target="_blank" rel="noopener noreferrer">Blood testing information from MedlinePlus</a></p>';
const isTeen = () => state.mode === 'teen';
const safe = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const go = (page,label,style='outline') => '<button class="'+style+'" data-go="'+page+'">'+label+'</button>';
const action = (name,label,style='outline',value='') => '<button class="'+style+'" data-action="'+name+'" data-value="'+value+'">'+label+'</button>';
const panel = (title,body) => go('home','‹ Home','back')+'<section class="panel"><h1 tabindex="-1">'+title+'</h1>'+body+'</section>';
const actions = (...items) => '<div class="actions">'+items.join('')+'</div>';
const note = content => '<div class="note">'+content+'</div>';
const buddies = [
  {id:'buddy', name:'Buddy', kind:'puppy', src:'assets/buddy.jpg', alt:'Buddy, a cheerful puppy in aviator goggles, waves hello.'},
  {id:'pip', name:'Pip', kind:'bunny', src:'assets/pip.jpg', alt:'Pip, a cheerful bunny in a blue scarf, waves hello.'},
  {id:'mochi', name:'Mochi', kind:'bear', src:'assets/mochi.jpg', alt:'Mochi, a cheerful bear in a blue scarf, waves hello.'},
  {id:'nori', name:'Nori', kind:'cat', src:'assets/nori.jpg', alt:'Nori, a cheerful cat in a blue scarf, waves hello.'}
];
const buddyLines = {
  procedure:'will stay while you learn what happens.',
  guide:'is with you for every step.',
  breath:'will breathe along with you.',
  feelings:'is glad you noticed how you feel.',
  plan:'can help you get ready.',
  care:'can sit with you and your grown-up.',
  preview:'will look around the room with you.'
};
const chosen = () => buddies.find(item => item.id === state.buddy);
function palFace(id){
  const pal = buddies.find(item => item.id===id);
  return '<img class="pal-photo" alt="" src="'+pal.src+'">';
}
function fullBody(pal){
  const ears={
    buddy:'<ellipse cx="18" cy="30" rx="11" ry="15" fill="#8d5a3c"/><ellipse cx="62" cy="30" rx="11" ry="15" fill="#8d5a3c"/>',
    pip:'<ellipse cx="24" cy="14" rx="7" ry="20" fill="#f7c3d0" stroke="#e7a0b4" stroke-width="1"/><ellipse cx="56" cy="14" rx="7" ry="20" fill="#f7c3d0" stroke="#e7a0b4" stroke-width="1"/>',
    mochi:'<circle cx="16" cy="32" r="12" fill="#c4896a"/><circle cx="64" cy="32" r="12" fill="#c4896a"/>',
    nori:'<polygon points="14,38 8,10 30,28" fill="#e0b07a"/><polygon points="66,38 72,10 50,28" fill="#e0b07a"/>'
  }[pal.id]||'';
  const goggles=pal.id==='buddy'
    ? '<rect x="20" y="28" width="40" height="11" rx="5" fill="#c9844a"/><circle cx="30" cy="33" r="7" fill="#9fd8f2" stroke="#5c4030" stroke-width="2"/><circle cx="50" cy="33" r="7" fill="#9fd8f2" stroke="#5c4030" stroke-width="2"/>'
    : '';
  return '<svg class="body" viewBox="0 0 80 132" aria-hidden="true">'+
    '<ellipse cx="28" cy="120" rx="9" ry="5" fill="#f3d2b8"/><ellipse cx="52" cy="120" rx="9" ry="5" fill="#f3d2b8"/>'+
    '<rect x="22" y="78" width="12" height="40" rx="6" fill="#ffe9d6" stroke="#2a3350" stroke-width="1.4"/>'+
    '<rect x="46" y="78" width="12" height="40" rx="6" fill="#ffe9d6" stroke="#2a3350" stroke-width="1.4"/>'+
    '<rect x="8" y="64" width="12" height="26" rx="6" fill="#ffe9d6" stroke="#2a3350" stroke-width="1.4"/>'+
    '<rect x="60" y="48" width="12" height="28" rx="6" fill="#ffe9d6" stroke="#2a3350" stroke-width="1.4"/>'+
    '<rect x="16" y="56" width="48" height="34" rx="16" fill="#fff6ee" stroke="#2a3350" stroke-width="1.6"/>'+
    '<path d="M18 62c8 12 36 12 44 0 1 16-8 24-22 24S17 78 18 62z" fill="#5eb4e0" stroke="#2a3350" stroke-width="1.2"/>'+
    '<polygon points="40,68 47,84 40,78 33,84" fill="#ffd15c" stroke="#c4841a" stroke-width="1.2"/>'+
    ears+
    '<circle cx="40" cy="40" r="22" fill="#fff6ee" stroke="#2a3350" stroke-width="1.6"/>'+
    goggles+
    '<circle cx="32" cy="44" r="3.1" fill="#241c16"/><circle cx="33" cy="43" r="1" fill="#fff"/>'+
    '<circle cx="48" cy="44" r="3.1" fill="#241c16"/><circle cx="49" cy="43" r="1" fill="#fff"/>'+
    '<ellipse cx="40" cy="51" rx="4" ry="3" fill="#5c4030"/>'+
    '<path d="M33 55c4 5 10 5 14 0" fill="none" stroke="#e07a7a" stroke-width="2" stroke-linecap="round"/>'+
    '<circle cx="25" cy="50" r="3.2" fill="#ffb7c0"/><circle cx="55" cy="50" r="3.2" fill="#ffb7c0"/>'+
    '</svg>';
}
function companion(page){
  if(isTeen()) return '';
  const pal = chosen();
  return '<div class="companion"><span class="pop stand">'+fullBody(pal)+'</span><p><strong>'+pal.name+'</strong> '+buddyLines[page]+'</p></div>';
}
function home(){
  const pal = chosen();
  const hero = isTeen()
    ? '<div class="hero-copy"><span class="kicker">Blood draw preparation</span><h1 tabindex="-1">Prepare at your own pace.</h1><p>Know what to expect and choose what helps you feel ready.</p></div>'
    : '<div class="hero-copy"><span class="kicker">Your blood draw buddy</span><h1 tabindex="-1">Hi, I’m '+pal.name+'!</h1><p>Let’s get ready for your blood draw, one little step at a time.</p></div><div class="art"><img alt="'+pal.alt+'" src="'+pal.src+'"></div>';
  const choose = isTeen()?'':'<p class="pick-label">Choose who comes with you</p><div class="picker" role="group" aria-label="Choose a companion">'+buddies.map(item=>'<button type="button" class="pick" data-action="buddy" data-value="'+item.id+'" aria-pressed="'+(state.buddy===item.id)+'"><span class="pal">'+palFace(item.id)+'</span><span>'+item.name+'</span></button>').join('')+'</div>';
  return '<section class="hero">'+hero+'</section>'+choose+'<h2 class="section-head">'+(isTeen()?'Preparation and support':'What shall we do together?')+'</h2><div class="grid">'+tiles[state.mode].map(([id,icon,title,detail,color])=>'<button class="tile" data-go="'+id+'" style="--tile:'+(color||'#fff')+'"><span class="icon" aria-hidden="true">'+icon+'</span><span><strong>'+title+'</strong><small>'+detail+'</small></span></button>').join('')+'</div>';
}
function procedure(){
  return panel(isTeen()?'About the Blood Draw':'My Blood Draw',companion('procedure')+'<p>'+(isTeen()?'A blood draw takes a small sample, usually from a vein in your arm. The lab tests the sample to help your care team check your health.':'A nurse or another helper takes a little blood so the lab can learn more about how your body is doing.')+'</p>'+note('<strong>Before your visit</strong><p>Follow your care team’s instructions about eating, drinking, and medicines.</p>')+actions(go('guide','See the steps','primary'),go('plan','Open checklist'))+references);
}
function guide(){
  const [icon,title,kid,teen] = steps[state.step];
  return panel('Step-by-Step Guide',companion('guide')+'<div class="steps" aria-label="Choose a step">'+steps.map((step,index)=>'<button data-action="step" data-value="'+index+'" aria-label="Step '+(index+1)+', '+step[1]+'"'+(index===state.step?' aria-current="step"':'')+'>'+(index+1)+'</button>').join('')+'</div><div class="stepcard" aria-live="polite"><span class="stepicon" aria-hidden="true">'+icon+'</span><span class="kicker">Step '+(state.step+1)+' of '+steps.length+'</span><h2>'+title+'</h2><p>'+(isTeen()?teen:kid)+'</p></div>'+actions(state.step>0?action('step','Previous step','outline',state.step-1):'',state.step<steps.length-1?action('step','Next step','primary',state.step+1):go('home','Done','primary')));
}
function breath(){
  const pal = chosen();
  return panel(isTeen()?'Coping Tools':'Breathe & Relax',companion('breath')+'<p>Follow the circle if that feels comfortable. You can stop whenever you like.</p><div class="breath-stage" id="breath-stage"><div class="breath-pal">'+fullBody(pal)+'</div><div class="orb" id="orb" role="status">Ready</div></div><p id="breath-count">Three rounds of gentle breathing.</p>'+actions('<button class="primary" data-action="start" id="start">Start breathing</button><button class="outline" data-action="stop" id="stop" disabled>Stop</button>',isTeen()?go('ground','Try grounding'):''));
}
function setBreath(breathingIn){
  document.querySelector('#orb')?.classList.toggle('in',breathingIn);
  document.querySelector('#breath-stage')?.classList.toggle('in',breathingIn);
}
function tick(){
  const elapsed = Math.floor((Date.now()-state.breathStarted)/1000);
  if(elapsed>=24){endBreathing('Finished','You’ve finished the exercise. Take a moment before moving on.');return;}
  const orb = document.querySelector('#orb');
  const phase = elapsed%8<4?'Breathe in':'Breathe out';
  if(orb.textContent!==phase) orb.textContent = phase;
  setBreath(elapsed%8<4);
  document.querySelector('#breath-count').textContent = 'Round '+(Math.floor(elapsed/8)+1)+' of 3 · '+(4-elapsed%4)+' seconds';
}
function endBreathing(label,message){
  clearInterval(state.timer); state.timer=null;
  const orb=document.querySelector('#orb');
  if(!orb || !label)return;
  orb.textContent=label;
  setBreath(false);
  document.querySelector('#breath-count').textContent=message;
  document.querySelector('#start').disabled=false;
  document.querySelector('#stop').disabled=true;
}
function ground(){
  return panel('Grounding','<p>Look around and move through each prompt at your own pace.</p>'+note('<div role="status"><span class="kicker">Prompt '+(state.grounding+1)+' of 5</span><h2>'+grounding[state.grounding]+'</h2></div>')+actions(state.grounding?action('ground','Back','outline',state.grounding-1):'',state.grounding<4?action('ground','Next','primary',state.grounding+1):go('breath','Finish','primary')));
}
function checkIn(){
  const picked=state.feeling;
  return panel(isTeen()?'Feelings Check-In':'How Do I Feel?',companion('feelings')+'<p>How are you feeling about the blood draw right now?</p><div class="choices" role="group" aria-label="Choose a feeling">'+feelings.map(([emoji,label],index)=>'<button data-action="feeling" data-value="'+index+'" aria-pressed="'+(picked===index)+'">'+(isTeen()?'':'<span aria-hidden="true">'+emoji+'</span> ')+label+'</button>').join('')+'</div>'+(picked===null?'':note('<p role="status">'+feelingReplies[picked]+'</p>'))+actions(go('breath','Try breathing'),isTeen()?go('journal','Open journal'):'',picked!==null?action('feeling','Clear selection','quiet','clear'):''));
}
function plan(){
  const defaults=isTeen()?['Check any instructions from the clinic','Choose who I want with me','Plan whether to watch or look away','Think of one question to ask']:['Ask my grown-up what the clinic said','Pick a comfort item','Choose what I’ll look at','Practice a slow breath'];
  const list=[...defaults,...state.custom[state.mode]];
  return panel(isTeen()?'Preparation Checklist':'My Plan',companion('plan')+'<p>Tick the steps you have already thought through. Imagined details are welcome.</p>'+list.map((item,index)=>'<label class="item"><input type="checkbox" data-check="'+index+'" '+(state.checked[state.mode][index]?'checked':'')+'><span>'+safe(item)+'</span></label>').join('')+'<form id="plan-form"><label for="task">Add a checklist item</label><input id="task" name="task" type="text" maxlength="100" required placeholder="Example: Pack headphones">'+actions('<button class="primary">Add item</button>',action('untick','Clear checkmarks'))+'</form>');
}
function care(){
  return panel('Caregiver Support',companion('care')+'<p>Make a simple plan together and give your child or teen space to say what helps.</p><details open><summary>Explain what might happen</summary><p>Use short, honest language. You might say, “You may feel a pinch. I’ll be there with you.”</p></details><details><summary>Offer a choice</summary><p>Ask if they want to watch, look away, talk, or hold a comfort item. Check with staff about what’s possible.</p></details><details><summary>Ask the care team</summary><p>Tell them about previous difficult experiences or fainting. Ask what comfort options are available and whether a support person can stay.</p></details>'+actions(go('plan','Make a plan together'),go('guide','Read the steps together'))+'<p class="field"><a href="https://www.schn.health.nsw.gov.au/factsheets/blood-tests-and-venepuncture" target="_blank" rel="noopener noreferrer">Blood test guidance from Sydney Children’s Hospitals Network</a></p>');
}
function journal(){
  return panel('Feelings Journal','<p>Write what would help you feel ready. Imagined details are enough, and your words stay on this page until you refresh or close it.</p><form id="journal-form"><label for="entry">What would help you feel more prepared?</label><textarea id="entry" name="entry" maxlength="500" required placeholder="Example: I’d like a heads-up before the blood draw.">'+safe(state.draft)+'</textarea>'+actions('<button class="primary">Save entry</button>',go('privacy','Privacy and control'))+'</form><div class="field" id="journal-list">'+(state.entries.length?'<h2>Saved entries</h2>'+action('visibility',state.reveal?'Hide entries':'Show entries')+(state.reveal?state.entries.map((entry,index)=>'<article class="entry"><p>'+safe(entry)+'</p>'+actions(action('delete','Delete entry','quiet',index))+'</article>').join(''):note('<p>'+state.entries.length+' '+(state.entries.length===1?'entry':'entries')+' hidden.</p>')):'<p>No entries yet.</p>')+'</div>');
}
function privacy(){
  return panel('Privacy & Control','<p>This is a quiet place to practice, so please use imagined details. A made-up worry or a pretend name is enough. Nothing you write should be a real name, a real date, or private medical information.</p><p>Your journal, the feeling you choose, and your checklist stay on this screen. They are cleared when you refresh or close the page, and Dream Buddy never sends them anywhere else.</p>'+note('<h2>You choose what is seen</h2><p>Journal entries remain hidden when you leave the journal. If you want someone you trust to read one, you can reveal it on your own screen. That choice is yours alone.</p>')+actions(isTeen()?go('journal','Open journal'):'',action('reset','Clear my notes'))+(state.confirming?note('<p role="status">Clear your journal entries, the feeling you chose, and both checklists? This cannot be undone.</p>'+actions(action('confirm-reset','Clear my notes','primary'),action('cancel-reset','Keep them'))):''));
}
const roomItems = [
  {title:'Blood draw chair', copy:'This is where you may sit with your arm supported. You can ask where your support person can stand or sit.', point:[-0.95,1.47,0.0]},
  {title:'Sample tubes', copy:'These small capped tubes hold the sample that goes to the lab.', point:[1.63,1.3,-0.55]},
  {title:'Gauze and bandage', copy:'Staff may use gauze and a bandage to cover the spot after the blood draw.', point:[1.42,1.02,0.3]}
];
function preview(){
  return panel('Explore the blood draw room',
    companion('preview')+'<p>'+chosen().name+' walks around the room in 3D. Move your phone and the view follows. You can also drag to look around, then select a marker to learn about an item.</p>'+
    '<div class="room-shell"><div class="room" id="room-model" tabindex="0" aria-label="Room preview. Move your phone or use the arrow keys to look around.">'+
    '<canvas aria-hidden="true"></canvas>'+
    roomItems.map((item,index)=>'<button class="marker" type="button" data-action="preview" data-value="'+index+'" aria-label="'+item.title+'" aria-pressed="false">+</button>').join('')+
    '</div><div class="room-controls" role="group" aria-label="Room controls">'+
    action('room-turn','Rotate left','outline','-1')+action('room-turn','Rotate right','outline','1')+
    action('room-zoom','Zoom in','outline','1')+action('room-zoom','Zoom out','outline','-1')+
    action('room-reset','Reset view')+action('motion','Buddy follows your phone')+'</div>'+
    '<div class="steps room-tabs" role="group" aria-label="Room items">'+
    roomItems.map((item,index)=>action('preview',item.title,'outline',index)).join('')+
    '</div>'+note('<div id="room-info" role="status"></div>')+'</div>');
}

function selectRoomItem(index){
  state.preview=index;
  const item=roomItems[index];
  document.querySelector('#room-info').innerHTML='<h2>'+item.title+'</h2><p>'+item.copy+'</p>';
  for(const button of document.querySelectorAll('[data-action="preview"]')){
    const selected=Number(button.dataset.value)===index;
    if(button.classList.contains('marker')) button.setAttribute('aria-pressed',String(selected));
    else if(selected) button.setAttribute('aria-current','true');
    else button.removeAttribute('aria-current');
  }
}

function makeRoom(){
  const faces=[];
  function block(x,y,z,width,height,depth,color){
    const vertices=[[x,y,z],[x+width,y,z],[x+width,y,z+depth],[x,y,z+depth],
      [x,y+height,z],[x+width,y+height,z],[x+width,y+height,z+depth],[x,y+height,z+depth]];
    const sides=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];
    const lighting=[.62,1.12,.76,.89,1,.82];
    for(const [index,side] of sides.entries()){
      faces.push({points:side.map(i=>vertices[i]),color:'rgb('+color.map(value=>Math.min(255,Math.round(value*lighting[index]))).join(',')+')'});
    }
  }
  const navy=[69,96,126], teal=[87,157,174], steel=[152,169,186], white=[235,240,244];
  // The tiled platform grounds the furniture while the model rotates.
  block(-2.7,-.17,-2,5.4,.17,4,[142,170,194]);
  for(let x=0;x<9;x++){
    for(let z=0;z<7;z++){
      block(-2.68+x*.596,0,-1.98+z*.566,.582,.025,.55,(x+z)%2?[188,211,226]:[208,227,238]);
    }
  }
  // Chair base, seat, back, foot support and padded armrests.
  block(-1.63,.025,-.64,1.24,.12,1.75,navy);
  block(-1.2,.145,-.31,.38,.52,.67,steel);
  block(-1.6,.64,-.56,1.17,.24,1.03,teal);
  block(-1.59,.82,-.62,1.15,.87,.25,teal);
  block(-1.49,1.65,-.62,.95,.16,.24,[105,177,185]);
  block(-1.49,.26,.46,.94,.12,.34,navy);
  for(const x of [-1.66,-.57]){
    block(x,.82,.12,.12,.23,.12,steel);
    block(x-.08,1.05,-.31,.29,.105,.69,navy);
  }
  // Rolling cart, tube rack and gauze tray.
  for(const x of [1.07,2.03])for(const z of [-.83,.46]){
    block(x,.025,z,.12,.13,.12,navy);
    block(x,.15,z,.09,.79,.09,steel);
  }
  block(1.03,.38,-.89,1.15,.07,1.43,steel);
  block(1.0,.89,-.91,1.22,.12,1.47,white);
  block(1.22,1.01,-.72,.8,.12,.34,[141,165,185]);
  for(const [i,cap] of [[0,[143,107,191]],[1,[106,158,186]],[2,[202,135,136]]]){
    block(1.31+i*.2,1.13,-.62,.102,.19,.11,[221,227,242]);
    block(1.30+i*.2,1.32,-.63,.122,.067,.13,cap);
  }
  block(1.18,1.01,-.04,.79,.05,.46,[162,191,210]);
  block(1.25,1.06,.05,.32,.073,.26,white);
  block(1.65,1.06,.08,.23,.04,.27,[212,174,140]);
  // Low cabinet with drawers and a window-height screen at the back.
  block(-2.24,.025,-1.77,1.64,.74,.59,[172,195,212]);
  block(-2.29,.76,-1.81,1.74,.1,.65,white);
  for(const height of [.27,.53])block(-1.61,height,-1.19,.37,.046,.055,navy);
  block(.25,.025,-1.47,.51,.09,.45,navy);
  block(.47,.115,-1.31,.07,1.39,.07,steel);
  block(.12,1.35,-1.38,.78,.48,.12,navy);
  block(.18,1.41,-1.255,.66,.36,.025,[132,198,201]);
  return faces;
}
const modelFaces=makeRoom();
let roomView=null;
function buddyFaces(now){
  const faces=[];
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t=reduce?0:now/1000;
  const path=t*0.85;
  const step=Math.sin(t*6.4);
  const bob=reduce?0:Math.abs(Math.cos(t*6.4))*0.04;
  const px=0.32+Math.cos(path)*0.36;
  const pz=0.1+Math.sin(path)*0.28;
  const u=1.7;
  const yaw=Math.atan2(-Math.sin(path), Math.cos(path));
  const cream=[255,236,220], brown=[141,90,60], scarf=[94,180,224], star=[255,209,92];
  const nose=[92,64,48], dark=[36,28,22], blush=[255,170,180], lens=[159,216,242];
  function world(p){
    const c=Math.cos(yaw), s=Math.sin(yaw);
    return [px+p[0]*c-p[2]*s, p[1]+bob, pz+p[0]*s+p[2]*c];
  }
  function spinX(p, angle){
    const c=Math.cos(angle), s=Math.sin(angle);
    return [p[0], p[1]*c-p[2]*s, p[1]*s+p[2]*c];
  }
  function box(w,h,d,color,toLocal){
    const hw=w/2, hh=h/2, hd=d/2;
    const pts=[[-hw,-hh,-hd],[hw,-hh,-hd],[hw,-hh,hd],[-hw,-hh,hd],[-hw,hh,-hd],[hw,hh,-hd],[hw,hh,hd],[-hw,hh,hd]]
      .map(point=>world(toLocal(point)));
    const sides=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];
    const lighting=[.72,1.08,.8,.92,1,.84];
    sides.forEach((side,index)=>{
      faces.push({points:side.map(i=>pts[i]), color:'rgb('+color.map(value=>Math.min(255,Math.round(value*lighting[index]))).join(',')+')'});
    });
  }
  const at=(x,y,z)=>point=>[point[0]+x, point[1]+y, point[2]+z];
  function limb(x,y,z,w,h,d,color,angle){
    box(w,h,d,color,point=>{
      const hung=[point[0], point[1]-h/2, point[2]];
      const swung=spinX(hung, angle);
      return [swung[0]+x, swung[1]+y, swung[2]+z];
    });
  }
  limb(-0.11*u,0.46*u,0,0.13*u,0.38*u,0.13*u,cream,step*0.55);
  limb(0.11*u,0.46*u,0,0.13*u,0.38*u,0.13*u,cream,-step*0.55);
  limb(-0.24*u,0.78*u,0,0.1*u,0.28*u,0.1*u,cream,-step*0.45);
  limb(0.24*u,0.86*u,0,0.1*u,0.3*u,0.1*u,cream,step*0.45-0.35);
  box(0.42*u,0.36*u,0.28*u,cream,at(0,0.64*u,0));
  box(0.34*u,0.12*u,0.3*u,scarf,at(0,0.78*u,0.02*u));
  box(0.12*u,0.12*u,0.06*u,star,at(0.02*u,0.7*u,0.16*u));
  box(0.34*u,0.32*u,0.3*u,cream,at(0,1.08*u,0));
  const kind=chosen().id;
  if(kind==='pip'){
    box(0.08*u,0.34*u,0.08*u,blush,at(-0.12*u,1.32*u,0));
    box(0.08*u,0.34*u,0.08*u,blush,at(0.12*u,1.32*u,0));
  }else if(kind==='nori'){
    box(0.1*u,0.16*u,0.08*u,brown,at(-0.16*u,1.28*u,0));
    box(0.1*u,0.16*u,0.08*u,brown,at(0.16*u,1.28*u,0));
  }else if(kind==='mochi'){
    box(0.14*u,0.14*u,0.1*u,brown,at(-0.18*u,1.16*u,0));
    box(0.14*u,0.14*u,0.1*u,brown,at(0.18*u,1.16*u,0));
  }else{
    box(0.12*u,0.2*u,0.08*u,brown,at(-0.2*u,1.02*u,0));
    box(0.12*u,0.2*u,0.08*u,brown,at(0.2*u,1.02*u,0));
    box(0.12*u,0.08*u,0.04*u,lens,at(-0.08*u,1.22*u,0.14*u));
    box(0.12*u,0.08*u,0.04*u,lens,at(0.08*u,1.22*u,0.14*u));
    box(0.28*u,0.05*u,0.05*u,brown,at(0,1.22*u,0.12*u));
  }
  box(0.06*u,0.06*u,0.04*u,dark,at(-0.07*u,1.08*u,0.15*u));
  box(0.06*u,0.06*u,0.04*u,dark,at(0.07*u,1.08*u,0.15*u));
  box(0.08*u,0.06*u,0.06*u,nose,at(0,1.0*u,0.16*u));
  box(0.08*u,0.16*u,0.08*u,cream,at(0,0.7*u,-0.2*u));
  return faces;
}
function mountRoom(){
  const stage=document.querySelector('#room-model');
  const canvas=stage.querySelector('canvas');
  const markers=Array.from(stage.querySelectorAll('.marker'));
  const ctx=canvas.getContext('2d');
  if(!ctx){
    stage.hidden=true;
    selectRoomItem(0);
    return;
  }
  const defaultAngle=-.32;
  let angle=defaultAngle, zoom=1, drag=null, frame=0;
  function onOrient(event){
    if(event.gamma==null)return;
    angle=defaultAngle+event.gamma*0.018;
  }
  function draw(now){
    const {width,height}=stage.getBoundingClientRect();
    if(!width || !height)return;
    const density=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(width*density);
    canvas.height=Math.round(height*density);
    ctx.setTransform(density,0,0,density,0,0);
    const scale=Math.min(width/6.3,height/4.3)*zoom;
    const cosine=Math.cos(angle), sine=Math.sin(angle);
    function project([x,y,z]){
      const horizontal=x*cosine-z*sine;
      const depth=x*sine+z*cosine;
      const distance=11-depth*.85-y*.53;
      const perspective=11/distance;
      return [width*.5+horizontal*scale*perspective,height*.62+(depth*.53-y*.85)*scale*perspective,distance];
    }
    const projected=modelFaces.concat(buddyFaces(now||performance.now())).map(face=>{
      const points=face.points.map(project);
      return {points,color:face.color,depth:points.reduce((sum,p)=>sum+p[2],0)/points.length};
    }).sort((first,second)=>second.depth-first.depth);
    ctx.fillStyle='#43597726';
    ctx.beginPath();
    ctx.ellipse(width*.5,height*.78,Math.min(width*.43,scale*2.6),scale*.63,0,0,Math.PI*2);
    ctx.fill();
    for(const face of projected){
      ctx.beginPath();
      face.points.forEach(([x,y],index)=>index?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle=face.color;
      ctx.strokeStyle='#2a335066';
      ctx.lineWidth=.6;
      ctx.fill();
      ctx.stroke();
    }
    roomItems.forEach((item,index)=>{
      const [x,y]=project(item.point);
      const marker=markers[index];
      marker.style.left=Math.min(width-22,Math.max(22,x))+'px';
      marker.style.top=Math.min(height-22,Math.max(22,y-20))+'px';
    });
  }
  function turn(amount){angle+=amount;}
  stage.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0 || event.target.closest('button'))return;
    drag={id:event.pointerId,x:event.clientX};
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('dragging');
  });
  stage.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return;
    turn((event.clientX-drag.x)*.009);
    drag.x=event.clientX;
  });
  stage.addEventListener('lostpointercapture',()=>{
    drag=null;
    stage.classList.remove('dragging');
  });
  stage.addEventListener('keydown',event=>{
    if(event.target!==stage || !['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    turn(event.key==='ArrowLeft'?-.24:.24);
  });
  const observer=new ResizeObserver(draw);
  observer.observe(stage);
  window.addEventListener('deviceorientation',onOrient);
  roomView={
    turn,
    zoom(amount){zoom=Math.max(.8,Math.min(1.35,zoom+amount));draw();},
    reset(){angle=defaultAngle;zoom=1;draw();},
    async follow(){
      const ask=window.DeviceOrientationEvent;
      if(ask && typeof ask.requestPermission==='function'){
        const answer=await ask.requestPermission();
        if(answer!=='granted')return;
      }
      window.addEventListener('deviceorientation',onOrient);
    },
    dispose(){
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('deviceorientation',onOrient);
    }
  };
  selectRoomItem(state.preview);
  (function loop(now){
    draw(now);
    frame=requestAnimationFrame(loop);
  })(performance.now());
}
const pages={home,procedure,guide,breath,ground,feelings:checkIn,plan,care,journal,privacy,preview};
function render(focus=false){
  document.body.classList.toggle('teen',isTeen());
  for(const mode of ['kids','teen']) document.querySelector('#'+mode).setAttribute('aria-pressed',String(state.mode===mode));
  roomView?.dispose();
  roomView=null;
  for(const tab of document.querySelectorAll('.tabs button')){
    if(tab.dataset.go===state.page) tab.setAttribute('aria-current','page');
    else tab.removeAttribute('aria-current');
  }
  app.innerHTML=pages[state.page]();
  if(state.page==='preview')mountRoom();
  if(focus){
    app.querySelector('h1').focus({preventScroll:true});
    document.querySelector('.phone-scroll').scrollTo(0,0);
  }
}
function navigate(page){
  endBreathing();
  state.page=page;
  state.reveal=false;
  state.confirming=false;
  if(page==='guide')state.step=0;
  if(page==='ground')state.grounding=0;
  if(page==='preview')state.preview=0;
  render(true);
}
for(const mode of ['kids','teen']) document.querySelector('#'+mode).addEventListener('click',()=>{
  if(state.mode===mode)return;
  state.mode=mode;
  navigate('home');
});
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {go:page,action:name,value}=button.dataset;
  if(page){navigate(page);return;}
  if(!name)return;
  switch(name){
    case 'start':
      state.breathStarted=Date.now();
      document.querySelector('#start').disabled=true;
      document.querySelector('#stop').disabled=false;
      document.querySelector('#stop').focus();
      tick();
      state.timer=setInterval(tick,150);
      return;
    case 'stop':
      endBreathing('Stopped','Start again whenever you’re ready.');
      document.querySelector('#start').focus();
      return;
    case 'step': state.step=Number(value); break;
    case 'ground': state.grounding=Number(value); break;
    case 'preview': selectRoomItem(Number(value)); return;
    case 'room-turn': roomView?.turn(Number(value)*.24); return;
    case 'room-zoom': roomView?.zoom(Number(value)*.15); return;
    case 'room-reset': roomView?.reset(); return;
    case 'motion': roomView?.follow(); return;
    case 'feeling': state.feeling=value==='clear'?null:Number(value); break;
    case 'buddy': state.buddy=value; break;
    case 'visibility': state.reveal=!state.reveal; break;
    case 'delete': state.entries.splice(Number(value),1); break;
    case 'untick':
      state.checked[state.mode]={};
      app.querySelectorAll('[data-check]').forEach(input=>{input.checked=false;});
      return;
    case 'reset': state.confirming=true; break;
    case 'cancel-reset': state.confirming=false; break;
    case 'confirm-reset':
      Object.assign(state,{entries:[],draft:'',feeling:null,checked:{kids:{},teen:{}},custom:{kids:[],teen:[]},confirming:false});
      render(true);
      app.querySelector('.panel').insertAdjacentHTML('beforeend',note('<p role="status">Your notes have been cleared.</p>'));
      return;
  }
  render();
  const target=app.querySelector('[data-action="'+name+'"][data-value="'+value+'"]');
  (target || app.querySelector('h1')).focus({preventScroll:true});
});
app.addEventListener('change',event=>{
  if(event.target.hasAttribute('data-check'))state.checked[state.mode][event.target.dataset.check]=event.target.checked;
});
app.addEventListener('input',event=>{
  if(event.target.id==='entry')state.draft=event.target.value;
  event.target.setCustomValidity?.('');
});
app.addEventListener('submit',event=>{
  event.preventDefault();
  const journalForm=event.target.id==='journal-form';
  const field=event.target.elements[journalForm?'entry':'task'];
  const value=field.value.trim();
  if(!value){field.setCustomValidity('Enter a few words first.');field.reportValidity();return;}
  if(journalForm){
    state.entries.unshift(value);
    state.draft='';
    render();
    document.querySelector('#entry').focus();
    document.querySelector('#journal-list').insertAdjacentHTML('afterbegin','<p role="status">Your entry has been saved.</p>');
  } else {
    state.custom[state.mode].push(value);
    render();
    document.querySelector('#task').focus();
  }
});
function paintClock(){
  const clock=document.querySelector('#clock');
  if(!clock)return;
  clock.textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
}
paintClock();
setInterval(paintClock,30000);
render();
