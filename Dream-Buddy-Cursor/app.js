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
  {id:'buddy', name:'Buddy', kind:'puppy', src:'assets/buddy.jpg', body:'assets/buddy-body.png', alt:'Buddy, a cheerful puppy in aviator goggles, waves hello.'},
  {id:'pip', name:'Pip', kind:'bunny', src:'assets/pip.jpg', body:'assets/pip-body.png', alt:'Pip, a cheerful bunny in a blue scarf, waves hello.'},
  {id:'mochi', name:'Mochi', kind:'bear', src:'assets/mochi.jpg', body:'assets/mochi-body.png', alt:'Mochi, a cheerful bear in a blue scarf, waves hello.'},
  {id:'nori', name:'Nori', kind:'cat', src:'assets/nori.jpg', body:'assets/nori-body.png', alt:'Nori, a cheerful cat in a blue scarf, waves hello.'}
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
function companion(page){
  if(isTeen() || page==='breath' || page==='preview') return '';
  const pal = chosen();
  return '<p class="with-buddy"><strong>'+pal.name+'</strong> '+buddyLines[page]+'</p>';
}
function placeCorner(){
  document.querySelector('.corner-buddy')?.remove();
  if(isTeen() || !buddyLines[state.page] || state.page==='breath' || state.page==='preview') return;
  const pal = chosen();
  const node = document.createElement('div');
  node.className = 'corner-buddy';
  node.setAttribute('aria-hidden','true');
  node.innerHTML = '<img alt="" src="'+pal.body+'">';
  document.querySelector('.phone-screen').append(node);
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
  return panel(isTeen()?'Coping Tools':'Breathe & Relax','<p class="breath-lead">'+pal.name+' breathes with you. Follow the circle if that feels comfortable. You can stop whenever you like.</p><div class="breath-stage" id="breath-stage"><img class="breath-pal" alt="" src="'+pal.body+'"><div class="orb-wrap"><div class="orb" id="orb" role="status">Ready</div></div></div><p id="breath-count">Three rounds of gentle breathing.</p>'+actions('<button class="primary" data-action="start" id="start">Start breathing</button><button class="outline" data-action="stop" id="stop" disabled>Stop</button>',isTeen()?go('ground','Try grounding'):''));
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
  {title:'Blood draw chair', copy:'This is where you may sit with your arm supported. You can ask where your support person can stand or sit.', point:[-1.5,1.47,0.0]},
  {title:'Sample tubes', copy:'These small capped tubes hold the sample that goes to the lab.', point:[2.53,1.3,-0.55]},
  {title:'Gauze and bandage', copy:'Staff may use gauze and a bandage to cover the spot after the blood draw.', point:[2.32,1.02,0.3]}
];
function preview(){
  return panel('Explore the blood draw room',
    companion('preview')+'<p>Tap Use phone motion, then move the phone and '+chosen().name+' walks. Hold it still and '+chosen().name+' stays put. Drag to look left, right, up, and down.</p>'+
    '<div class="room-shell"><div class="room" id="room-model" tabindex="0" aria-label="Room preview. Move your phone and '+chosen().name+' walks. Drag to look left, right, up, and down.">'+
    '<canvas aria-hidden="true"></canvas>'+
    roomItems.map((item,index)=>'<button class="marker" type="button" data-action="preview" data-value="'+index+'" aria-label="'+item.title+'" aria-pressed="false">+</button>').join('')+
    '</div><p id="motion-note">Phone motion is off until you allow it.</p><div class="room-controls" role="group" aria-label="Room controls">'+
    action('motion','Use phone motion','primary')+
    action('fullscreen','Full screen')+
    action('room-turn','Rotate left','outline','-1')+action('room-turn','Rotate right','outline','1')+
    action('room-zoom','Zoom in','outline','1')+action('room-zoom','Zoom out','outline','-1')+
    action('room-reset','Reset view')+'</div>'+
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
  const chairShift=-0.55, cartShift=0.9;
  function tile(x,z,size,dark){
    const y=0.02;
    floorFaces.push({points:[[x,y,z],[x+size,y,z],[x+size,y,z+size],[x,y,z+size]],dark});
  }
  const tileSize=0.5, tileGap=0.05, tileStep=tileSize+tileGap;
  for(let x=0;x<40;x++){
    for(let z=0;z<48;z++){
      tile(-10+x*tileStep,-16+z*tileStep,tileSize,(x+z)%2===1);
    }
  }
  function chair(x,y,z,width,height,depth,color){block(x+chairShift,y,z,width,height,depth,color);}
  function cart(x,y,z,width,height,depth,color){block(x+cartShift,y,z,width,height,depth,color);}
  // Chair base, seat, back, foot support and padded armrests.
  chair(-1.63,.025,-.64,1.24,.12,1.75,navy);
  chair(-1.2,.145,-.31,.38,.52,.67,steel);
  chair(-1.6,.64,-.56,1.17,.24,1.03,teal);
  chair(-1.59,.82,-.62,1.15,.87,.25,teal);
  chair(-1.49,1.65,-.62,.95,.16,.24,[105,177,185]);
  chair(-1.49,.26,.46,.94,.12,.34,navy);
  for(const x of [-1.66,-.57]){
    chair(x,.82,.12,.12,.23,.12,steel);
    chair(x-.08,1.05,-.31,.29,.105,.69,navy);
  }
  // Rolling cart, tube rack and gauze tray.
  for(const x of [1.07,2.03])for(const z of [-.83,.46]){
    cart(x,.025,z,.12,.13,.12,navy);
    cart(x,.15,z,.09,.79,.09,steel);
  }
  cart(1.03,.38,-.89,1.15,.07,1.43,steel);
  cart(1.0,.89,-.91,1.22,.12,1.47,white);
  cart(1.22,1.01,-.72,.8,.12,.34,[141,165,185]);
  for(const [i,cap] of [[0,[143,107,191]],[1,[106,158,186]],[2,[202,135,136]]]){
    cart(1.31+i*.2,1.13,-.62,.102,.19,.11,[221,227,242]);
    cart(1.30+i*.2,1.32,-.63,.122,.067,.13,cap);
  }
  cart(1.18,1.01,-.04,.79,.05,.46,[162,191,210]);
  cart(1.25,1.06,.05,.32,.073,.26,white);
  cart(1.65,1.06,.08,.23,.04,.27,[212,174,140]);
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
const floorFaces=[];
const modelFaces=makeRoom();
const roomObstacles=[
  {minX:-2.65,maxX:0.08,minZ:-1.05,maxZ:1.55},
  {minX:0.46,maxX:3.11,minZ:-1.3,maxZ:1.05},
  {minX:-2.4,maxX:-0.2,minZ:-1.95,maxZ:-0.55},
  {minX:-0.15,maxX:1.25,minZ:-1.85,maxZ:-0.45}
];
function buddyBlocked(x,z){
  if(x<-2.15||x>2.2||z<-1.5||z>1.55)return true;
  return roomObstacles.some(box=>x>box.minX&&x<box.maxX&&z>box.minZ&&z<box.maxZ);
}
let roomView=null;
function cutOutCharacter(img){
  const canvas=document.createElement('canvas');
  canvas.width=img.width;
  canvas.height=img.height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx)return {canvas:img,sx:0,sy:0,sw:img.width,sh:img.height};
  ctx.drawImage(img,0,0);
  const frame=ctx.getImageData(0,0,canvas.width,canvas.height);
  const data=frame.data;
  const w=canvas.width, h=canvas.height;
  const seen=new Uint8Array(w*h);
  const queue=[];
  function isSky(i){
    const r=data[i], g=data[i+1], b=data[i+2];
    if(g>70 && g>r+30 && g>b+30)return true;
    if(b>r+6 && b>150 && g>140)return true;
    if(g>r+12 && g>=b-15 && g>100 && r<220)return true;
    if(Math.min(r,g,b)>186 && b+8>=r && b>170)return true;
    return false;
  }
  for(let x=0;x<w;x++){queue.push(x,0,x,h-1);}
  for(let y=0;y<h;y++){queue.push(0,y,w-1,y);}
  for(let n=0;n<queue.length;n+=2){
    const x=queue[n], y=queue[n+1];
    if(x<0||y<0||x>=w||y>=h)continue;
    const p=y*w+x;
    if(seen[p])continue;
    seen[p]=1;
    if(!isSky(p*4))continue;
    data[p*4+3]=0;
    queue.push(x-1,y,x+1,y,x,y-1,x,y+1);
  }
  ctx.putImageData(frame,0,0);
  let minX=w, minY=h, maxX=0, maxY=0;
  for(let y=0;y<h;y++){
    for(let x=0;x<w;x++){
      if(data[(y*w+x)*4+3]<24)continue;
      if(x<minX)minX=x;
      if(y<minY)minY=y;
      if(x>maxX)maxX=x;
      if(y>maxY)maxY=y;
    }
  }
  if(maxX<minX)return {canvas,sx:0,sy:0,sw:w,sh:h};
  const pad=6;
  const sx=Math.max(0,minX-pad), sy=Math.max(0,minY-pad);
  return {canvas,sx,sy,sw:Math.min(w-sx,maxX-minX+1+pad*2),sh:Math.min(h-sy,maxY-minY+1+pad*2)};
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
  let angle=defaultAngle, zoom=1, pitchDrag=0, pitchTilt=0, drag=null, frame=0;
  const buddy={x:0.3,z:0.22,phase:0,moving:false};
  let lastMove=0, heardMotion=false, lastFrame=performance.now();
  const sensor={gamma:null,beta:0,neutralBeta:null,spin:null,spinAt:0,lastG:null,lastB:0,lastT:0};
  const palImg=new Image();
  let palReady=false, palCut=null;
  palImg.onload=()=>{palCut=cutOutCharacter(palImg);palReady=true;draw();};
  palImg.src=chosen().body;
  function walkBy(dx,dz){
    if(Math.hypot(dx,dz)<0.0004)return;
    const nextX=buddy.x+dx, nextZ=buddy.z+dz;
    let moved=false;
    if(!buddyBlocked(nextX,nextZ)){buddy.x=nextX;buddy.z=nextZ;moved=true;}
    else if(!buddyBlocked(nextX,buddy.z)){buddy.x=nextX;moved=true;}
    else if(!buddyBlocked(buddy.x,nextZ)){buddy.z=nextZ;moved=true;}
    if(!moved)return;
    buddy.phase+=Math.hypot(dx,dz)*18;
    buddy.moving=true;
    lastMove=performance.now();
  }
  function motionNote(text){
    const note=document.querySelector('#motion-note');
    if(note)note.textContent=text;
  }
  function listenForMotion(){
    window.removeEventListener('deviceorientation',onOrient);
    window.removeEventListener('devicemotion',onMotion);
    window.addEventListener('deviceorientation',onOrient,{passive:true});
    window.addEventListener('devicemotion',onMotion,{passive:true});
  }
  function stepFromPhone(side,forward){
    const c=Math.cos(angle), s=Math.sin(angle);
    walkBy(side*c+forward*s, side*s-forward*c);
  }
  function noteMotion(){
    if(heardMotion)return;
    heardMotion=true;
    motionNote(chosen().name+' is using this phone’s motion. Hold still and they stay put.');
  }
  function onOrient(event){
    if(event.gamma==null)return;
    sensor.gamma=event.gamma;
    sensor.beta=event.beta||0;
    noteMotion();
  }
  function onMotion(event){
    const spin=event.rotationRate;
    if(!spin || (spin.beta==null && spin.gamma==null))return;
    sensor.spin={a:spin.alpha||0,b:spin.beta||0,g:spin.gamma||0};
    sensor.spinAt=performance.now();
    noteMotion();
  }
  function applyPhone(now){
    const dt=Math.min(0.05,Math.max(0,(now-lastFrame)/1000));
    lastFrame=now;
    if(sensor.gamma!=null)angle=defaultAngle+sensor.gamma*0.012;
    if(!drag && sensor.beta!=null){
      if(sensor.neutralBeta==null)sensor.neutralBeta=sensor.beta;
      const tilt=sensor.beta-sensor.neutralBeta;
      const dead=6;
      const shifted=Math.abs(tilt)<=dead?0:tilt-Math.sign(tilt)*dead;
      const target=Math.max(-0.2,Math.min(0.2,shifted*0.008));
      pitchTilt+=(target-pitchTilt)*0.18;
    }
    const spin=sensor.spin && now-sensor.spinAt<100 ? sensor.spin : null;
    if(spin){
      if(Math.hypot(spin.a,spin.b,spin.g)<22)return;
      const gain=0.011*dt;
      stepFromPhone(-spin.g*gain, spin.b*gain);
      return;
    }
    if(sensor.gamma==null)return;
    if(sensor.lastG==null){sensor.lastG=sensor.gamma;sensor.lastB=sensor.beta;sensor.lastT=now;return;}
    const elapsed=(now-sensor.lastT)/1000;
    sensor.lastT=now;
    if(elapsed<=0)return;
    const dg=sensor.gamma-sensor.lastG, db=sensor.beta-sensor.lastB;
    sensor.lastG=sensor.gamma;
    sensor.lastB=sensor.beta;
    if(Math.hypot(dg,db)/elapsed<18)return;
    stepFromPhone(-dg*0.01, db*0.01);
  }
  function draw(now){
    if(now-lastMove>220)buddy.moving=false;
    const {width,height}=stage.getBoundingClientRect();
    if(!width || !height)return;
    const density=Math.min(window.devicePixelRatio||1,2);
    const nextW=Math.round(width*density), nextH=Math.round(height*density);
    if(canvas.width!==nextW || canvas.height!==nextH){canvas.width=nextW;canvas.height=nextH;}
    ctx.setTransform(density,0,0,density,0,0);
    ctx.clearRect(0,0,width,height);
    const viewing=stage.closest('.room-shell');
    const full=viewing.classList.contains('fill-screen')||document.fullscreenElement===viewing;
    const scale=Math.min(width/(full?4.5:10.2),height/(full?6:12))*zoom;
    const look=Math.max(-0.2,Math.min(0.2,pitchDrag+pitchTilt));
    const horizon=height*0.36-scale*1.05+look*height;
    const cosine=Math.cos(angle), sine=Math.sin(angle);
    function project([x,y,z]){
      const horizontal=x*cosine-z*sine;
      const depth=x*sine+z*cosine+3.2;
      const distance=11-depth*.85-y*.53;
      if(distance<0.45)return null;
      const perspective=11/distance;
      return [width*.5+horizontal*scale*perspective,horizon+(depth*.53-y*.85)*scale*perspective,distance];
    }
    let darkPen=false, lightPen=false;
    const darkPath=new Path2D(), lightPath=new Path2D();
    for(const face of floorFaces){
      const points=face.points.map(project);
      if(points.some(point=>!point))continue;
      let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
      for(const [x,y] of points){
        if(x<minX)minX=x; if(x>maxX)maxX=x; if(y<minY)minY=y; if(y>maxY)maxY=y;
      }
      if(maxX<0||minX>width||maxY<0||minY>height)continue;
      const path=face.dark?darkPath:lightPath;
      if(face.dark)darkPen=true; else lightPen=true;
      points.forEach(([x,y],index)=>index?path.lineTo(x,y):path.moveTo(x,y));
      path.closePath();
    }
    if(lightPen){ctx.fillStyle='#d7e7f2';ctx.fill(lightPath);}
    if(darkPen){ctx.fillStyle='#8eb4cc';ctx.fill(darkPath);}
    const feet=project([buddy.x,0.02,buddy.z]);
    const head=project([buddy.x,1.75,buddy.z]);
    const buddyDepth=feet&&head?(feet[2]+head[2])/2:0;
    const projected=modelFaces.map(face=>{
      const points=face.points.map(project);
      if(points.some(point=>!point))return null;
      return {points,color:face.color,plain:face.plain,depth:points.reduce((sum,p)=>sum+p[2],0)/points.length};
    }).filter(Boolean).sort((first,second)=>second.depth-first.depth);
    let drewBuddy=false;
    function drawBuddy(){
      drewBuddy=true;
      if(!palReady||!feet||!head)return;
      const bob=buddy.moving?Math.abs(Math.sin(buddy.phase))*6:0;
      const aspect=palCut.sw/palCut.sh;
      const spriteH=Math.abs(feet[1]-head[1]);
      const spriteW=spriteH*aspect;
      const left=feet[0]-spriteW*0.48;
      const top=feet[1]-spriteH-bob;
      ctx.fillStyle='#24324a22';
      ctx.beginPath();
      ctx.ellipse(feet[0],feet[1]-1,spriteW*0.26,Math.max(3,spriteW*0.07),0,0,Math.PI*2);
      ctx.fill();
      ctx.drawImage(palCut.canvas,palCut.sx,palCut.sy,palCut.sw,palCut.sh,left,top,spriteW,spriteH);
    }
    for(const face of projected){
      if(!drewBuddy && face.depth<buddyDepth)drawBuddy();
      ctx.beginPath();
      face.points.forEach(([x,y],index)=>index?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle=face.color;
      ctx.fill();
      if(!face.plain){
        ctx.strokeStyle=face.color;
        ctx.lineWidth=.65;
        ctx.stroke();
      }
    }
    if(!drewBuddy)drawBuddy();
    roomItems.forEach((item,index)=>{
      const point=project(item.point);
      if(!point)return;
      const [x,y]=point;
      const marker=markers[index];
      marker.style.left=Math.min(width-22,Math.max(22,x))+'px';
      marker.style.top=Math.min(height-22,Math.max(22,y-20))+'px';
    });
  }
  function turn(amount){angle+=amount;}
  const shell=stage.closest('.room-shell');
  function fullButton(){return document.querySelector('[data-action="fullscreen"]');}
  function syncFullLabel(){
    const button=fullButton();
    if(!button)return;
    const open=document.fullscreenElement===shell || shell.classList.contains('fill-screen');
    button.textContent=open?'Exit full screen':'Full screen';
  }
  function onFullChange(){syncFullLabel();draw();}
  stage.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0 || event.target.closest('button'))return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY};
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('dragging');
  });
  stage.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return;
    turn((event.clientX-drag.x)*.009);
    pitchDrag=Math.max(-0.2,Math.min(0.2,pitchDrag+(drag.y-event.clientY)*.0032));
    drag.x=event.clientX;
    drag.y=event.clientY;
  });
  stage.addEventListener('lostpointercapture',()=>{
    drag=null;
    stage.classList.remove('dragging');
  });
  stage.addEventListener('keydown',event=>{
    if(event.target!==stage || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
    event.preventDefault();
    if(event.key==='ArrowLeft'||event.key==='ArrowRight')turn(event.key==='ArrowLeft'?-.24:.24);
    else pitchDrag=Math.max(-0.2,Math.min(0.2,pitchDrag+(event.key==='ArrowUp'?0.06:-0.06)));
  });
  const observer=new ResizeObserver(draw);
  observer.observe(stage);
  const needsAsk=(typeof DeviceOrientationEvent!=='undefined' && typeof DeviceOrientationEvent.requestPermission==='function') || (typeof DeviceMotionEvent!=='undefined' && typeof DeviceMotionEvent.requestPermission==='function');
  if(!needsAsk){
    listenForMotion();
    motionNote('Move this phone and '+chosen().name+' walks. Hold it still and they stay put.');
  }else motionNote('Tap Use phone motion and allow access. Then move the phone.');
  document.addEventListener('fullscreenchange',onFullChange);
  roomView={
    turn,
    zoom(amount){zoom=Math.max(.8,Math.min(1.35,zoom+amount));draw();},
    reset(){angle=defaultAngle;zoom=1;pitchDrag=0;pitchTilt=0;sensor.neutralBeta=sensor.beta;buddy.x=0.3;buddy.z=0.22;buddy.moving=false;draw();},
    async follow(){
      const pending=[];
      try{
        if(typeof DeviceOrientationEvent!=='undefined' && typeof DeviceOrientationEvent.requestPermission==='function')pending.push(DeviceOrientationEvent.requestPermission());
        if(typeof DeviceMotionEvent!=='undefined' && typeof DeviceMotionEvent.requestPermission==='function')pending.push(DeviceMotionEvent.requestPermission());
      }catch{motionNote('This phone blocked motion. Allow motion for this site in Settings, then try again.');return;}
      const answers=await Promise.all(pending.map(ask=>ask.catch(()=>'denied')));
      if(answers.includes('denied')){motionNote('Motion stays off until you allow it for this site.');return;}
      listenForMotion();
      motionNote(needsAsk?'Move the phone and '+chosen().name+' walks.':'Move this phone. Holding still keeps '+chosen().name+' in place.');
    },
    async toggleFull(){
      const open=document.fullscreenElement===shell || shell.classList.contains('fill-screen');
      if(open){
        shell.classList.remove('fill-screen');
        if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});
        syncFullLabel();
        return;
      }
      const request=shell.requestFullscreen||shell.webkitRequestFullscreen;
      try{
        if(request)await request.call(shell);
        else shell.classList.add('fill-screen');
      }catch{
        shell.classList.add('fill-screen');
      }
      syncFullLabel();
    },
    dispose(){
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('deviceorientation',onOrient);
      window.removeEventListener('devicemotion',onMotion);
      document.removeEventListener('fullscreenchange',onFullChange);
      shell.classList.remove('fill-screen');
    }
  };
  selectRoomItem(state.preview);
  (function loop(now){
    applyPhone(now);
    draw(now);
    frame=requestAnimationFrame(loop);
  })(performance.now());
}
const pages={home,procedure,guide,breath,ground,feelings:checkIn,plan,care,journal,privacy,preview};
function render(focus=false){
  document.body.classList.toggle('teen',isTeen());
  document.body.classList.toggle('ar',state.page==='preview');
  for(const mode of ['kids','teen']) document.querySelector('#'+mode).setAttribute('aria-pressed',String(state.mode===mode));
  roomView?.dispose();
  roomView=null;
  for(const tab of document.querySelectorAll('.tabs button')){
    if(tab.dataset.go===state.page) tab.setAttribute('aria-current','page');
    else tab.removeAttribute('aria-current');
  }
  app.innerHTML=pages[state.page]();
  placeCorner();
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
    case 'fullscreen': roomView?.toggleFull(); return;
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
