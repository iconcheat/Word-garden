'use strict';
const $=id=>document.getElementById(id), app=$('app');
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sample=[
['apple','แอปเปิล','🍎'],['banana','กล้วย','🍌'],['cat','แมว','🐱'],['dog','สุนัข','🐶'],['fish','ปลา','🐟'],['bird','นก','🐦'],['rabbit','กระต่าย','🐰'],['elephant','ช้าง','🐘'],['lion','สิงโต','🦁'],['tiger','เสือ','🐯'],['car','รถยนต์','🚗'],['bus','รถบัส','🚌'],['book','หนังสือ','📚'],['pencil','ดินสอ','✏️'],['sun','พระอาทิตย์','☀️'],['moon','พระจันทร์','🌙'],['star','ดาว','⭐'],['flower','ดอกไม้','🌷'],['milk','นม','🥛'],['house','บ้าน','🏠']];
// Built-in offline clue dictionary; the original starter set remains 20 words.
const clueLibrary=new Map([...sample,
['orange','ส้ม','🍊'],['grape','องุ่น','🍇'],['watermelon','แตงโม','🍉'],['strawberry','สตรอว์เบอร์รี','🍓'],['pineapple','สับปะรด','🍍'],['mango','มะม่วง','🥭'],['pear','ลูกแพร์','🍐'],['peach','ลูกพีช','🍑'],['lemon','มะนาวเหลือง','🍋'],['carrot','แครอต','🥕'],['potato','มันฝรั่ง','🥔'],['tomato','มะเขือเทศ','🍅'],['corn','ข้าวโพด','🌽'],['bread','ขนมปัง','🍞'],['rice','ข้าว','🍚'],['egg','ไข่','🥚'],['cheese','ชีส','🧀'],['cake','เค้ก','🍰'],['ice cream','ไอศกรีม','🍦'],['water','น้ำ','💧'],['cup','ถ้วย','☕'],['spoon','ช้อน','🥄'],['fork','ส้อม','🍴'],['plate','จาน','🍽️'],['bear','หมี','🐻'],['monkey','ลิง','🐒'],['giraffe','ยีราฟ','🦒'],['zebra','ม้าลาย','🦓'],['horse','ม้า','🐴'],['cow','วัว','🐄'],['pig','หมู','🐷'],['sheep','แกะ','🐑'],['duck','เป็ด','🦆'],['chicken','ไก่','🐔'],['frog','กบ','🐸'],['turtle','เต่า','🐢'],['butterfly','ผีเสื้อ','🦋'],['bee','ผึ้ง','🐝'],['ant','มด','🐜'],['snake','งู','🐍'],['train','รถไฟ','🚆'],['plane','เครื่องบิน','✈️'],['boat','เรือ','⛵'],['bicycle','จักรยาน','🚲'],['school','โรงเรียน','🏫'],['hospital','โรงพยาบาล','🏥'],['chair','เก้าอี้','🪑'],['bed','เตียง','🛏️'],['door','ประตู','🚪'],['window','หน้าต่าง','🪟'],['clock','นาฬิกา','🕒'],['bag','กระเป๋า','🎒'],['scissors','กรรไกร','✂️'],['ruler','ไม้บรรทัด','📏'],['pen','ปากกา','🖊️'],['shirt','เสื้อเชิ้ต','👕'],['shoes','รองเท้า','👟'],['hat','หมวก','🧢'],['tree','ต้นไม้','🌳'],['rain','ฝน','🌧️'],['cloud','เมฆ','☁️'],['snow','หิมะ','❄️'],['rainbow','สายรุ้ง','🌈'],['mountain','ภูเขา','⛰️'],['beach','ชายหาด','🏖️'],['happy','มีความสุข','😊'],['sad','เศร้า','😢'],['angry','โกรธ','😠'],['sleep','นอนหลับ','😴'],['run','วิ่ง','🏃'],['swim','ว่ายน้ำ','🏊'],['dance','เต้น','💃'],['read','อ่าน','📖'],['write','เขียน','✍️'],['listen','ฟัง','👂'],['eat','กิน','🍽️'],['drink','ดื่ม','🥤'],['jump','กระโดด',''],['between','อยู่ระหว่างสองสิ่ง',''],['behind','อยู่ด้านหลัง',''],['before','ก่อนหน้า',''],['after','หลังจาก',''],['always','เสมอ',''],['never','ไม่เคย',''],['beautiful','สวยงาม',''],['kind','ใจดี',''],['careful','ระมัดระวัง',''],['quiet','เงียบ',''],['different','แตกต่าง',''],['together','ด้วยกัน',''],['because','เพราะว่า',''],['friend','เพื่อน',''],['family','ครอบครัว',''],['teacher','ครู',''],['student','นักเรียน',''],['homework','การบ้าน',''],['classroom','ห้องเรียน',''],['table','โต๊ะ','']
].map(row=>[row[0],{hint:row[1],emoji:row[2]}]));
function clue(w){const known=clueLibrary.get(w.word.toLowerCase());return {hint:w.hint||known?.hint||'',emoji:w.emoji||known?.emoji||'',image:w.image||''}}
const wordOK=s=>/^[a-zA-Z]{1,40}(?:[ -][a-zA-Z]{1,40})*$/.test(s)&&s.length<=50;
const validImage=s=>typeof s==='string'&&/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s);
const fresh=()=>{const id=uid();return {version:1,active:id,sets:[{id,name:'คำศัพท์ชุดแรก',words:sample.map(([word,hint,emoji])=>({id:uid(),word,hint,emoji,image:''}))}],stats:{}}};
let db,state,screen='home',game=null,feedback='',toastTimer,selectedTiles=[],fillPositions=[],tiles=[],locked=false,answered=false,saveQueue=Promise.resolve(),storageOK=true;
const modes={tiles:['🧩','เรียงตัวอักษร','เลือกตัวอักษรมาประกอบคำ'],fill:['🔤','เติมคำที่หาย','เติมตัวอักษรให้ครบ'],timed:['⏱️','แข่งกับเวลา','เรียงตัวอักษรให้ได้มากที่สุดก่อนหมดเวลา'],test:['🏆','ทดสอบก่อนสอบ','ทำทุกคำแล้วดูคะแนน']};
let roundClock=null,advanceClock=null;
let musicOn=true,effectsOn=true,mediaUnlocked=false,speaking=false,answerTimer=null,lastAttempt=null,audioCtx=null,sfxBuffers={};
try{musicOn=localStorage.getItem('wg-music')!=='off';effectsOn=localStorage.getItem('wg-effects')!=='off'}catch{}
const bgm=new Audio('./assets/garden-music.mp3'),goodSound=new Audio('./assets/correct.mp3'),badSound=new Audio('./assets/wrong.mp3');
bgm.loop=true;bgm.preload='auto';goodSound.preload=badSound.preload='auto';
function soundButtons(){for(const [id,on,label,icon] of [['musicBtn',musicOn,'เพลงประกอบ','🎵'],['effectsBtn',effectsOn,'เสียงเอฟเฟกต์','🔔']]){const b=$(id);if(!b)continue;b.textContent=icon;b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',label+(on?' เปิดอยู่':' ปิดอยู่'));b.title=label+(on?' เปิดอยู่':' ปิดอยู่');b.classList.toggle('muted',!on)}}
function player(){return state.players.find(p=>p.id===state.playerId)||state.players[0]}
function newPlayer(name,stats={}){return {id:uid(),name,stats,history:[]}}
function upgrade(data){
 if(!data.players?.length){
  const first=newPlayer('ผู้เล่น 1',data.stats||{})
  data.players=[first];data.playerId=first.id;delete data.stats
 }
 data.version=2;return data
}
function dropStats(w){for(const p of state.players)delete p.stats[w.id]}
function profileRow(){
 return '<div class="players"><button id="choosePlayer" class="secondary">🐣 '+esc(player().name)+' ▾</button><button class="secondary" id="scores">📊 ประวัติคะแนน</button></div>'
}
function bindProfile(){
 $('choosePlayer').onclick=choosePlayer
 $('scores').onclick=()=>historyView()
}
function refreshProfile(){closeModal();save();screen==='parent'?showParent():showHome()}
function choosePlayer(){
 modal('ใครกำลังเล่นอยู่?','<div class="roster">'+state.players.map((p,i)=>'<button class="'+(player()===p?'primary':'secondary')+'" data-player="'+i+'">'+(player()===p?'✓ ':'')+esc(p.name)+'</button>').join('')+'</div><p class="subtle">ใช้คำศัพท์ร่วมกัน แต่แยกคะแนนในเครื่องนี้</p><div class="actions"><button class="primary" id="addPlayer">＋ เพิ่มผู้เล่น</button><button class="secondary" id="renamePlayer">เปลี่ยนชื่อคนที่เลือก</button></div>')
 document.querySelectorAll('[data-player]').forEach(b=>b.onclick=()=>{state.playerId=state.players[+b.dataset.player].id;refreshProfile()})
 $('addPlayer').onclick=()=>editPlayer()
 $('renamePlayer').onclick=()=>editPlayer(player())
}
function editPlayer(p){
 modal(p?'เปลี่ยนชื่อ':'เพิ่มผู้เล่น','<form id="playerForm"><label>ชื่อเล่น<input required maxlength="30" id="nickname" value="'+esc(p?.name||'')+'"></label><p id="nameError" role="alert"></p><button class="primary">บันทึก</button></form>')
 $('playerForm').onsubmit=e=>{
  e.preventDefault();const name=$('nickname').value.trim()
  if(!name||state.players.some(x=>x!==p&&x.name.toLowerCase()===name.toLowerCase()))return $('nameError').textContent='กรุณาตั้งชื่อที่ไม่ซ้ำกับผู้เล่นคนอื่น'
  if(p)p.name=name
  else{const fresh=newPlayer(name);state.players.push(fresh);state.playerId=fresh.id}
  refreshProfile()
 }
}
function logRound(){
 if(!game?.startedAt||game.logged||lesson)return
 game.logged=true
 const now=Date.now(),timed=isTimed()
 player().history.unshift({at:now,mode:game.review?'review':game.mode,set:active().name,seconds:Math.max(0,Math.min(game.duration||Infinity,Math.ceil((now-game.startedAt)/1000))),limit:game.duration||0,score:game.results.filter(r=>timed?r.solved:r.correct).length,total:game.words.length})
 save()
}
function historyView(page=0){
 const p=player(),rows=p.history,from=page*10
 const fmt=new Intl.DateTimeFormat('th-TH',{dateStyle:'medium',timeStyle:'short'})
 modal('📊 '+p.name+' · '+rows.length+' รอบ','<p class="subtle">รอบที่จบแล้ว · ล่าสุดอยู่ด้านบน</p>'+ (rows.slice(from,from+10).map(r=>'<div class="scoreRow"><div><b>'+(r.mode==='review'?'ฝึกซ้ำ':modes[r.mode][1])+(r.limit?' '+r.limit+' วิ':'')+'</b> · '+esc(r.set)+'<br><small>'+fmt.format(r.at)+' · ใช้เวลา '+timeLabel(r.seconds)+'</small></div><strong>'+r.score+' / '+r.total+'</strong></div>').join('')||'<p>จบเกมรอบแรกแล้วคะแนนจะปรากฏที่นี่ 🌱</p>')+'<div class="actions">'+(page?'<button class="secondary" id="newer">ใหม่กว่า</button>':'')+(rows.length>from+10?'<button class="secondary" id="older">เก่ากว่า</button>':'')+'</div><p class="subtle">แข่งกับเวลานับคำที่ทำสำเร็จ โหมดอื่นนับคำที่ถูกครั้งแรก</p>'+(screen==='parent'?'<button class="secondary" id="resetStats">ล้างสถิติของ '+esc(p.name)+'</button>':''))
 if($('older'))$('older').onclick=()=>historyView(page+1)
 if($('newer'))$('newer').onclick=()=>historyView(page-1)
 if($('resetStats'))$('resetStats').onclick=()=>{
  if(!confirm('ล้างคะแนน ประวัติ และคำที่ต้องฝึกซ้ำทุกชุดของ '+p.name+' เท่านั้น? คำศัพท์ยังอยู่ การล้างนี้ย้อนกลับไม่ได้'))return
  p.stats={};p.history=[];refreshProfile()
 }
}
function validateBackup(x){
 if(x?.version===1)return upgrade(validateLegacy(x))
 if(x?.version!==2||!Array.isArray(x.players)||!x.players.length)throw Error('ข้อมูลผู้เล่นไม่ถูกต้อง')
 const ids=new Set(),names=new Set()
 const base=validateLegacy({...x,version:1,stats:{}})
 delete base.stats
 base.players=x.players.map(p=>{
  if(typeof p.id!=='string'||!p.id||ids.has(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>30||names.has(p.name.toLowerCase())||!Array.isArray(p.history))throw Error('ข้อมูลผู้เล่นไม่ถูกต้อง')
  ids.add(p.id);names.add(p.name.toLowerCase())
  const {stats}=validateLegacy({...x,version:1,stats:p.stats})
  const history=p.history.map(r=>{
   if(!(r.mode==='review'||Object.hasOwn(modes,r.mode))||typeof r.set!=='string'||!['at','seconds','limit','score','total'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)||r.at>8640000000000000||r.score>r.total)throw Error('ประวัติคะแนนไม่ถูกต้อง')
   return r
  })
  return {id:p.id,name:p.name,stats,history}
 })
 base.playerId=ids.has(x.playerId)?x.playerId:base.players[0].id
 return upgrade(base)
}
let rushSource=null
function syncMusic(){
 const play=mediaUnlocked&&musicOn&&!speaking&&!document.hidden
 const left=screen==='game'&&isTimed()?(game.deadline-Date.now())/1000:Infinity
 const rush=left<=10&&left>0&&sfxBuffers.rush&&audioCtx?.state==='running'
 if(play&&!rush)bgm.play().catch(()=>{});else bgm.pause()
 if(rushSource&&(!rush||!play)){rushSource.stop();rushSource=null}
 if(play&&rush&&!rushSource){
  const src=audioCtx.createBufferSource();src.buffer=sfxBuffers.rush;src.connect(audioCtx.destination)
  src.start(0,Math.max(0,10-left));rushSource=src
 }
}
function tickClock(left){
 const step=left<=5?250:left<=10?500:1000
 const beat=Math.ceil((game.deadline-Date.now())/step)
 const key=step+'-'+beat
 if(game.beat===key||left<=0)return
 game.beat=key
 if(left<=10)syncMusic()
 if(!effectsOn||speaking||document.hidden||audioCtx?.state!=='running')return
 const t=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain()
 o.frequency.value=beat%2?1050:830;o.frequency.exponentialRampToValueAtTime(380,t+.04)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.095,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.049)
 o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.05)
}

const sfxLoads={rush:fetch('./assets/rush.mp3').then(r=>r.arrayBuffer()).catch(()=>null),correct:fetch('./assets/correct.mp3').then(r=>r.arrayBuffer()).catch(()=>null),wrong:fetch('./assets/wrong.mp3').then(r=>r.arrayBuffer()).catch(()=>null)};
function unlockMedia(){mediaUnlocked=true;syncMusic();try{if(!audioCtx){const C=window.AudioContext||window.webkitAudioContext;if(C){audioCtx=new C();for(const [key,load] of Object.entries(sfxLoads))load.then(data=>data&&audioCtx.decodeAudioData(data)).then(buf=>{if(buf)sfxBuffers[key]=buf}).catch(()=>{})}}audioCtx?.resume().catch(()=>{})}catch{}}
function effect(correct){if(!effectsOn)return;const buf=sfxBuffers[correct?'correct':'wrong'];if(buf&&audioCtx?.state==='running'){const src=audioCtx.createBufferSource();src.buffer=buf;src.connect(audioCtx.destination);src.start();return}const el=correct?goodSound:badSound;try{el.currentTime=0;el.play().catch(()=>{})}catch{}}
document.addEventListener('pointerdown',unlockMedia,{once:true});document.addEventListener('keydown',unlockMedia,{once:true});
document.addEventListener('click',()=>{if(!mediaUnlocked||audioCtx?.state!=='running'||(musicOn&&bgm.paused&&!speaking))unlockMedia()},{capture:true});
document.addEventListener('visibilitychange',syncMusic);
$('musicBtn').onclick=()=>{musicOn=!musicOn;mediaUnlocked=true;try{localStorage.setItem('wg-music',musicOn?'on':'off')}catch{}soundButtons();syncMusic()};
$('effectsBtn').onclick=()=>{effectsOn=!effectsOn;try{localStorage.setItem('wg-effects',effectsOn?'on':'off')}catch{}soundButtons();if(effectsOn)effect(true)};
soundButtons();
function cancelCheck(){clearTimeout(answerTimer);answerTimer=null}
function stopRoundTimers(){clearInterval(roundClock);clearTimeout(advanceClock);roundClock=advanceClock=null}
function isTimed(){return game?.mode==='timed'}
function tileMode(mode){return mode==='tiles'||mode==='timed'}
function remaining(){return isTimed()?Math.max(0,Math.ceil((game.deadline-Date.now())/1000)):0}
function timeLabel(sec){return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}
function updateRoundClock(){if(screen!=='game'||!isTimed())return;const left=remaining();tickClock(left);const label=$('timeLeft'),bar=$('timeBar'),panel=$('timePanel');if(label&&label.textContent!==timeLabel(left))label.textContent=timeLabel(left);if(bar)bar.style.width=(100*left/game.duration)+'%';if(panel)panel.classList.toggle('urgent',left<=10);if(left===0){game.expired=game.results.length<game.words.length;showResults()}}
function nextWord(){if(lesson){moveLesson(1);return}clearTimeout(advanceClock);advanceClock=null;if(screen!=='game'||!game)return;if(isTimed()&&remaining()===0){updateRoundClock();return}game.index++;if(game.index>=game.words.length)showResults();else prepare()}
function pickDuration(){modal('⏱️ แข่งกับเวลา','<p>เรียงตัวอักษรให้ถูกให้ได้มากที่สุดก่อนหมดเวลา</p><p class="subtle">🎵 10 วินาทีสุดท้าย เพลงจะเปลี่ยนและนาฬิกาจะเดินเร็วขึ้น</p><div class="time-options"><button class="secondary" data-duration="30">30 วินาที</button><button class="primary" data-duration="60">60 วินาที</button><button class="secondary" data-duration="120">2 นาที</button></div><p class="subtle">ตอบผิดลองใหม่ได้ • ตอบถูกไปข้อถัดไปทันที</p>');document.querySelectorAll('[data-duration]').forEach(b=>b.onclick=()=>{const seconds=+b.dataset.duration;closeModal();start('timed',false,seconds)})}
function resetAttempt(){cancelCheck();lastAttempt=null;feedback=''}
function notify(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3500)}
function openDB(){return new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('IndexedDB unavailable'));let req=indexedDB.open('word-garden',1);req.onupgradeneeded=()=>req.result.createObjectStore('data');req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error);req.onblocked=()=>rej(new Error('Database blocked'))})}
function readDB(){return new Promise((res,rej)=>{let tx=db.transaction('data');let req=tx.objectStore('data').get('state');req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error)})}
function save(){const copy=JSON.parse(JSON.stringify(state));saveQueue=saveQueue.catch(()=>{}).then(()=>new Promise((res,rej)=>{if(!db){try{localStorage.setItem('word-garden-v1',JSON.stringify(copy));res()}catch(e){rej(e)}return}let tx=db.transaction('data','readwrite');tx.objectStore('data').put(copy,'state');tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)})).then(()=>{storageOK=true;status()}).catch(()=>{storageOK=false;status();notify('บันทึกไม่สำเร็จ กรุณาสำรองข้อมูลก่อนปิดเกม')});return saveQueue}
function status(){$('offlineStatus').innerHTML='<span></span> '+(!storageOK?'บันทึกไม่สำเร็จ':navigator.onLine?'บันทึกในเครื่อง':'ออฟไลน์ · บันทึกในเครื่อง')}
function active(){return state.sets.find(s=>s.id===state.active)||state.sets[0]}
function stat(w){return player().stats[w.id]||{attempts:0,correct:0,wrong:0,streak:0,last:''}}
function mastered(w){return stat(w).streak>=2}
function retry(w){return stat(w).wrong>0&&stat(w).streak<2}
function progress(s){let total=s.words.length,done=s.words.filter(mastered).length,review=s.words.filter(retry).length;return {total,done,review,pct:total?Math.round(done/total*100):0}}
function pic(w){const c=clue(w);return validImage(c.image)?'<img src="'+esc(c.image)+'" alt="ภาพคำใบ้">':c.emoji?esc(c.emoji):'<span class="no-picture">'+(c.hint?'💡':'🎧')+'</span>'}
function setOptions(){return state.sets.map(s=>'<option value="'+esc(s.id)+'" '+(s.id===active().id?'selected':'')+'>'+esc(s.name)+' ('+s.words.length+' คำ)</option>').join('')}
function shuffle(a){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const [cueMap,lessons]=[{"k": [0.0, 0.475], "ae": [0.655, 0.2070625], "t": [1.0420625, 0.44], "k_ae_t": [1.6620625, 0.245625], "d_ao": [2.0876875, 0.3901875], "g": [2.657875, 0.240125], "d_ao_g": [3.078, 0.55675], "f": [3.81475, 0.45], "ih": [4.44475, 0.1745], "sh": [4.79925, 0.2486875], "f_ih_sh": [5.2279375, 0.4146875], "b_er": [5.822625, 0.3635], "d": [6.366125, 0.2610625], "b_er_d": [6.8071875, 0.297375], "aa_r": [7.2845625, 0.43325], "k_aa_r": [7.8978125, 0.4531875], "b_ah": [8.531, 0.2745], "s": [8.9855, 0.2336875], "b_ah_s": [9.3991875, 0.4845625], "b_uh": [10.06375, 0.2665625], "b_uh_k": [10.5103125, 0.354875], "ah": [11.0451875, 0.192625], "n": [11.4178125, 0.209375], "s_ah_n": [11.8071875, 0.500875], "m": [12.4880625, 0.23425], "uw": [12.9023125, 0.22375], "m_uw_n": [13.3060625, 0.563625], "s_t_aa_r": [14.0496875, 0.587125], "ih_l_k": [14.8168125, 0.3553125], "m_ih_l_k": [15.352125, 0.5933125], "hh": [16.1254375, 0.405], "aw": [16.7104375, 0.2541875], "hh_aw_s": [17.144625, 0.6091875], "ae_p": [17.9338125, 0.3221875], "ax_l": [18.436, 0.4074375], "ae_p_ax_l": [19.0234375, 0.642375], "b_ax": [19.8458125, 0.2604375], "n_ae": [20.28625, 0.3514375], "n_ax": [20.8176875, 0.257875], "b_ax_n_ae_n_ax": [21.2555625, 0.489625], "r_ae_b": [21.9251875, 0.3458125], "ih_t": [22.451, 0.284875], "r_ae_b_ih_t": [22.915875, 0.405125], "eh_l": [23.501, 0.484875], "ax": [24.165875, 0.18775], "f_ax_n_t": [24.533625, 0.3526875], "eh_l_ax_f_ax_n_t": [25.0663125, 0.532625], "l_ay": [25.7789375, 0.372], "ax_n": [26.3309375, 0.339125], "l_ay_ax_n": [26.8500625, 0.4525], "t_ay": [27.4825625, 0.351125], "g_er": [28.0136875, 0.3846875], "t_ay_g_er": [28.578375, 0.4733125], "p_eh_n": [29.2316875, 0.489375], "s_ax_l": [29.9010625, 0.5068125], "p_eh_n_s_ax_l": [30.587875, 0.732], "f_l_aw": [31.499875, 0.484875], "er": [32.16475, 0.2354375], "f_l_aw_er": [32.5801875, 0.48075], "p": [33.2409375, 0.47], "sh_ih_p": [33.8909375, 0.3060625], "ey_k": [34.377, 0.487], "k_ey_k": [35.044, 0.3906875]}, {"cat": [["c", "a", "t"], ["k", "ae", "t"], "k_ae_t", false], "dog": [["do", "g"], ["d_ao", "g"], "d_ao_g", false], "fish": [["f", "i", "sh"], ["f", "ih", "sh"], "f_ih_sh", false], "bird": [["bir", "d"], ["b_er", "d"], "b_er_d", false], "car": [["c", "ar"], ["k", "aa_r"], "k_aa_r", false], "bus": [["bu", "s"], ["b_ah", "s"], "b_ah_s", false], "book": [["boo", "k"], ["b_uh", "k"], "b_uh_k", false], "sun": [["s", "u", "n"], ["s", "ah", "n"], "s_ah_n", false], "moon": [["m", "oo", "n"], ["m", "uw", "n"], "m_uw_n", false], "star": [["s", "t", "ar"], ["s", "t", "aa_r"], "s_t_aa_r", false], "milk": [["m", "ilk"], ["m", "ih_l_k"], "m_ih_l_k", false], "house": [["h", "ou", "se"], ["hh", "aw", "s"], "hh_aw_s", false], "apple": [["ap", "ple"], ["ae_p", "ax_l"], "ae_p_ax_l", true], "banana": [["ba", "na", "na"], ["b_ax", "n_ae", "n_ax"], "b_ax_n_ae_n_ax", true], "rabbit": [["rab", "bit"], ["r_ae_b", "ih_t"], "r_ae_b_ih_t", true], "elephant": [["el", "e", "phant"], ["eh_l", "ax", "f_ax_n_t"], "eh_l_ax_f_ax_n_t", true], "lion": [["li", "on"], ["l_ay", "ax_n"], "l_ay_ax_n", true], "tiger": [["ti", "ger"], ["t_ay", "g_er"], "t_ay_g_er", true], "pencil": [["pen", "cil"], ["p_eh_n", "s_ax_l"], "p_eh_n_s_ax_l", true], "flower": [["flow", "er"], ["f_l_aw", "er"], "f_l_aw_er", true], "ship": [["sh", "i", "p"], ["sh", "ih", "p"], "sh_ih_p", false], "cake": [["c", "ake"], ["k", "ey_k"], "k_ey_k", false]}];
const tips={cat:'ฟังเสียงสั้นตรงกลาง แล้วเลือก a',dog:'เสียงท้ายคำนี้เขียนด้วย g',fish:'s กับ h อยู่ด้วยกันแทนเสียงเดียว',ship:'เริ่มด้วย sh สองตัว หนึ่งเสียง',bird:'สังเกต ir ตรงกลางคำ',car:'จบด้วย ar เหมือนคำว่า star',star:'เริ่มด้วย s ตามด้วย t แล้วจบด้วย ar',milk:'ฟังท้ายคำให้ดี มี l ก่อน k',bus:'เสียงตรงกลางเขียนด้วย u',book:'มี o สองตัว ลองเทียบเสียงกับ moon',moon:'มี o สองตัว เสียงต่างจาก book',sun:'ฟังเสียงตรงกลางที่เขียนด้วย u',house:'สังเกต ou และ e ท้ายคำที่ไม่ออกเสียงแยก',apple:'มี p ติดกันสองตัว และลงท้ายด้วย le',banana:'นับ a ให้ครบสามตัว',rabbit:'มี b ติดกันสองตัว',elephant:'ph ในคำนี้แทนเสียงเดียวกับ f',lion:'ขึ้นต้นด้วย li แล้วต่อด้วย on',tiger:'สังเกต i ในช่วงแรก และ er ท้ายคำ',pencil:'c ในคำนี้ออกเสียงเหมือน s',flower:'สังเกต ow ตรงกลาง แล้วจบด้วย er',cake:'e ท้ายคำช่วยให้ a ออกเสียงยาว'};
const alphabet=[[0.0, 0.24175], [0.42175, 0.35175], [0.9535, 0.3191875], [1.4526875, 0.341875], [1.9745625, 0.22025], [2.3748125, 0.3119375], [2.86675, 0.4078125], [3.4545625, 0.52475], [4.1593125, 0.225], [4.5643125, 0.4183125], [5.162625, 0.364625], [5.70725, 0.4819375], [6.3691875, 0.4120625], [6.96125, 0.3974375], [7.5386875, 0.216875], [7.9355625, 0.3925625], [8.508125, 0.3515], [9.039625, 0.4335625], [9.6531875, 0.4105], [10.2436875, 0.339125], [10.7628125, 0.3785625], [11.321375, 0.296], [11.797375, 0.8474375], [12.8248125, 0.415125], [13.4199375, 0.36], [13.9599375, 0.3416875]];
let alphabetBuffer,lesson=null,lessonBuffer,playingCue,lessonToken=0;
function silenceLesson(){
 lessonToken++;
 if(playingCue){try{playingCue.stop()}catch{}playingCue=null}
 if(lesson){window.speechSynthesis?.cancel();speaking=false;syncMusic()}
 document.querySelectorAll('.part.lit,.letterName.lit').forEach(b=>b.classList.remove('lit'))
}
function leaveLesson(){if(lesson){silenceLesson();lesson=null}}
function speakText(text,rate,token){
 return new Promise(resolve=>{
 if(!window.speechSynthesis){notify('เสียงอ่านไม่พร้อมใช้งานบนเครื่องนี้');resolve();return}
 const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=rate;
 const voices=speechSynthesis.getVoices();const v=voices.find(x=>x.lang==='en-US'&&x.localService);if(v)u.voice=v;
 u.onend=resolve;u.onerror=()=>{if(token===lessonToken)notify('เล่นเสียงไม่ได้ ลองเปิดเสียงภาษาอังกฤษในเครื่อง');resolve()};speechSynthesis.speak(u)
 })
}
async function playLesson(kind,which){
 if(!lesson)return;
 silenceLesson();const token=lessonToken,w=lesson.words[lesson.i],data=Object.hasOwn(lessons,w.word)?lessons[w.word]:null;
 speaking=true;unlockMedia();syncMusic();
 const highlight=i=>document.querySelectorAll('.part').forEach((b,j)=>b.classList.toggle('lit',i===j));
 try{
 if(kind==='names'){
 if(!audioCtx)throw Error('audio');
 await audioCtx.resume();
 if(!alphabetBuffer)alphabetBuffer=await audioCtx.decodeAudioData(await (await fetch('./assets/abc.mp3')).arrayBuffer());
 for(const [i,c] of [...w.word.toLowerCase()].entries()){
  if(token!==lessonToken)return;
  if(!/[a-z]/.test(c))continue;
  document.querySelectorAll('.letterName').forEach((b,j)=>b.classList.toggle('lit',i===j));
  const [from,length]=alphabet[c.charCodeAt(0)-97];
  await new Promise(resolve=>{
   const src=audioCtx.createBufferSource();
   playingCue=src;src.buffer=alphabetBuffer;src.connect(audioCtx.destination);
   src.onended=resolve;src.start(0,from,length)
  });
  await new Promise(done=>setTimeout(done,290))
 }
 }else if(!data){
 await speakText(w.word,kind==='slow'?.55:.85,token)
 }else{
 if(!audioCtx)throw Error('unavailable');
 await audioCtx.resume();
 if(token!==lessonToken)return;if(!lessonBuffer)lessonBuffer=await audioCtx.decodeAudioData(await (await fetch('./assets/lesson.mp3')).arrayBuffer());
 const seq=kind==='parts'?[...data[1],data[2]]:kind==='one'?[data[1][which]]:[data[2]];
 for(const [i,key] of seq.entries()){
 if(token!==lessonToken)return;
 const [from,length]=cueMap[key];highlight(kind==='one'?which:kind==='parts'?i:-1);
 await new Promise(resolve=>{const src=audioCtx.createBufferSource();playingCue=src;src.buffer=lessonBuffer;src.playbackRate.value=kind==='slow'?.85:1;src.connect(audioCtx.destination);src.onended=resolve;src.start(0,from,length)});
 if(i<seq.length-1)await new Promise(done=>setTimeout(done,230))
 }
 }
 }catch{if(token===lessonToken){if(kind==='names')notify('โหลดเสียงตัวอักษรไม่ได้ ลองเปิดเกมออนไลน์อีกครั้ง');else await speakText(w.word,.78,token)}}
 finally{if(token===lessonToken){highlight(-1);document.querySelectorAll('.letterName').forEach(b=>b.classList.remove('lit'));speaking=false;syncMusic()}}
}
function beginLesson(){
 if(!active().words.length)return;
 stopRoundTimers();cancelCheck();screen='lesson';lesson={words:[...active().words],i:0,stage:0};drawLesson();playLesson('word')
}
function drawLesson(){
 const l=lesson,w=l.words[l.i],d=Object.hasOwn(lessons,w.word)?lessons[w.word]:null,c=clue(w),parts=d?d[0]:[...w.word],guided=l.stage===1;
 const letters=[...w.word].map(a=>'<span class="letterName">'+esc(a===' '?' ':a)+'</span>').join('');
 app.innerHTML='<div class="wrap"><section class="game"><div class="gamebar"><button id="exitLesson" class="secondary">กลับ</button><div class="progress"><div style="width:'+100*(l.i+1)/l.words.length+'%"></div></div><strong>'+(l.i+1)+' / '+l.words.length+'</strong></div><section class="gamecard lesson"><span class="tag">'+(guided?'ลองเรียงตามตัวอย่าง':'ฟังแล้วพูดตาม')+'</span><div class="clue"><div class="picture">'+pic(w)+'</div><strong>'+esc(c.hint||'ฟังแล้วพูดตาม')+'</strong></div><h1 lang="en">'+letters+'</h1><div class="lessonSounds"><button id="whole">🔊 ฟังทั้งคำ</button><button id="names">ฟังชื่อตัวอักษร</button></div>'+
 (guided?'<div id="copyLine"></div><div id="copyKeys"></div><div id="copyHint" role="status">แตะตัวอักษรตามคำด้านบน</div>':
 d?'<p>'+ (d[3]?'แตะฟังทีละพยางค์':'แตะฟังทีละส่วน')+'</p><div class="lessonParts">'+parts.map((p,i)=>'<button class="part" data-part="'+i+'">'+esc(p)+'</button>').join('')+'</div><p>'+esc(tips[w.word])+'</p><button class="secondary" id="blend">🔊 ฟังแยกแล้วรวมคำ</button>':'<p>ฟังคำช้า ๆ แล้วลองพูดตาม</p><button id="slow" class="secondary">🔊 ฟังช้า ๆ</button>')+
 '<div class="actions"><button class="primary" id="goLesson">'+(guided?'ลองสะกดเอง':'ฝึกเรียงตาม')+'</button></div><div class="lessonNav"><button class="text-btn" id="prevLesson" '+(l.i?'':'disabled')+'>คำก่อนหน้า</button><button class="text-btn" id="nextLesson">'+(l.i+1===l.words.length?'จบบทเรียน':'คำถัดไป')+'</button></div></section></section></div>';
 $('exitLesson').onclick=showHome;$('whole').onclick=()=>playLesson('word');$('names').onclick=()=>playLesson('names');
 if($('blend'))$('blend').onclick=()=>playLesson('parts');
 if($('slow'))$('slow').onclick=()=>playLesson('slow');
 document.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>playLesson('one',+b.dataset.part));
 $('prevLesson').onclick=()=>moveLesson(-1);$('nextLesson').onclick=()=>moveLesson(1);
 $('goLesson').onclick=()=>{silenceLesson();if(!guided){l.stage=1;drawLesson()}else{game={mode:'tiles',words:[w],index:0,results:[],firstTry:true};screen='game';prepare()}};
 if(guided){
 const target=w.word.replace(/[^a-z]/gi,''),keys=shuffle([...target]);let n=0;
 const paint=()=>{$('copyLine').textContent=target.slice(0,n)+'·'.repeat(target.length-n);$('goLesson').disabled=n!==target.length};
 paint();$('copyKeys').innerHTML=keys.map(a=>'<button class="tile">'+esc(a)+'</button>').join('');
 document.querySelectorAll('#copyKeys button').forEach((b,i)=>b.onclick=()=>{
 if(keys[i]!==target[n]){$('copyHint').textContent='ลองหา '+target[n]+' อีกครั้งนะ';return}
 n++;b.disabled=true;paint();$('copyHint').textContent=n===target.length?'เก่งมาก! ลองปิดคำแล้วสะกดเอง':'ต่อไปหา '+target[n];if(n===target.length)playLesson('word')
 })
 }
}
function moveLesson(step){
 silenceLesson();lesson.i+=step;
 if(lesson.i>=lesson.words.length){showHome();notify('จบบทเรียนแล้ว 🌱');return}
 screen='lesson';game=null;lesson.stage=0;drawLesson();playLesson('word')
}

function showHome(){leaveLesson();cancelCheck();stopRoundTimers();screen='home';game=null;syncMusic();const s=active(),p=progress(s);app.innerHTML='<div class="wrap">'+profileRow()+'<section class="hero"><div><div class="eyebrow">🌼 MY LITTLE ENGLISH GARDEN</div><h1>คำศัพท์สนุก ๆ<br>มาเล่นกันเถอะ!</h1><p>เลือกเกมที่ชอบ แล้วฝึกสะกดคำภาษาอังกฤษ<br>เก่งขึ้นอีกนิดทุกวัน</p></div><div class="hero-art" aria-hidden="true"><div class="orb"></div>🐻<span class="spark">✿</span><span class="letter">A</span><span class="letter b">B</span></div></section><div class="section-head"><h2>วันนี้อยากเล่นอะไร?</h2><div class="set-picker"><label for="setSelect" class="subtle">ชุดคำศัพท์</label><select id="setSelect">'+setOptions()+'</select></div></div><button class="learnStart" id="learnStart" '+(!p.total?'disabled':'')+'><span>📖</span><b>ห้องเรียนคำศัพท์</b><small>ฟังเสียง • เรียงตาม • ลองสะกดเอง</small></button><div class="modes">'+Object.entries(modes).map(([id,[icon,name,desc]])=>'<button class="mode" data-mode="'+id+'" '+(!p.total?'disabled':'')+'><span class="mode-icon">'+icon+'</span><strong>'+name+'</strong><span class="subtle">'+desc+'</span></button>').join('')+'</div><div class="section-head"><h2>สวนของหนู 🌿</h2><span class="subtle">'+esc(s.name)+'</span></div><section class="summary-card"><div><h3>เติบโตไปด้วยกัน</h3><div class="progress"><div style="width:'+p.pct+'%"></div></div><span class="mini">'+p.done+' จาก '+p.total+' คำที่จำได้ (ถูกติดกัน 2 ครั้ง)</span></div><div><div class="count">'+p.done+'</div><div class="subtle">จำได้แล้ว</div></div><div><div class="count warm">'+p.review+'</div><div class="subtle">คำที่ควรฝึกซ้ำ</div></div><button class="primary" id="reviewBtn" '+(!p.review?'disabled':'')+'>🌱 ฝึกคำที่ตอบผิด</button></section></div>'; bindProfile();$('learnStart').onclick=beginLesson;$('setSelect').onchange=e=>{state.active=e.target.value;save();showHome()};document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>b.dataset.mode==='timed'?pickDuration():start(b.dataset.mode));$('reviewBtn').onclick=()=>start('tiles',true)}
function start(mode,review=false,duration=60){stopRoundTimers();const s=active();let words=shuffle(s.words.filter(w=>!review||retry(w)));if(!words.length)return notify('ยังไม่มีคำศัพท์ในชุดนี้');game={startedAt:Date.now(),mode,review,words,index:0,results:[],firstTry:true};if(mode==='timed'){game.duration=[30,60,120].includes(duration)?duration:60;game.startedAt=Date.now();game.deadline=game.startedAt+game.duration*1000;game.expired=false}screen='game';prepare();if(isTimed()){roundClock=setInterval(updateRoundClock,50);updateRoundClock()}}
function prepare(){resetAttempt();const w=game.words[game.index];selectedTiles=[];feedback='';answered=false;locked=false;game.firstTry=true;const letters=w.word.toUpperCase().split('').filter(c=>/[A-Z]/.test(c));const filler=Array.from({length:Math.min(3,Math.max(1,10-letters.length))},()=>String.fromCharCode(65+Math.floor(Math.random()*26)));tiles=shuffle([...letters,...filler]);let pos=w.word.split('').map((c,i)=>/[a-z]/i.test(c)?i:-1).filter(i=>i>=0);fillPositions=shuffle(pos).slice(0,Math.min(10,Math.max(1,Math.ceil(pos.length/3)))).sort((a,b)=>a-b);
if(game.mode==='fill'){
 const required=fillPositions.map(i=>w.word[i].toUpperCase())
 const others=shuffle([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(c=>!required.includes(c)))
 tiles=shuffle([...required,...others.slice(0,10-required.length)])
}
renderGame()}
function currentWord(){return game.words[game.index]}
function audio(w){if(!('speechSynthesis'in window))return notify('อุปกรณ์นี้ไม่รองรับเสียงอ่าน');try{speechSynthesis.cancel();speaking=true;syncMusic();const u=new SpeechSynthesisUtterance(w.word);u.lang='en-US';u.rate=.82;let voices=speechSynthesis.getVoices();let voice=voices.find(v=>v.lang==='en-US'&&v.localService)||voices.find(v=>v.lang.startsWith('en')&&v.localService)||voices.find(v=>v.lang==='en-US');if(voice)u.voice=voice;u.onend=()=>{speaking=false;syncMusic()};u.onerror=()=>{speaking=false;syncMusic();notify('เสียงอ่านไม่พร้อมใช้งาน ลองตรวจการตั้งค่าเสียงของเครื่อง')};speechSynthesis.speak(u)}catch{speaking=false;syncMusic();notify('เสียงอ่านไม่พร้อมใช้งาน')}}
function renderGame(){const w=currentWord(),c=clue(w),mode=game.mode,test=mode==='test';let chars=w.word.toUpperCase().split(''),letters=chars.filter(c=>/[A-Z]/.test(c));let picked=selectedTiles.map(i=>tiles[i]);let j=0;let html='<div class="wrap"><section class="game"><div class="gamebar"><button class="secondary" id="quit">‹ กลับ</button><div class="progress"><div style="width:'+Math.round(lesson?lesson.i/lesson.words.length*100:game.index/game.words.length*100)+'%"></div></div><strong>'+ (lesson?lesson.i+1:game.index+1)+' / '+(lesson?lesson.words.length:game.words.length)+'</strong></div>'+(isTimed()?'<div class="timer-panel '+(remaining()<=10?'urgent':'')+'" id="timePanel" aria-live="off"><div class="timer-top"><span>⏱️ เวลาที่เหลือ</span><strong id="timeLeft">'+timeLabel(remaining())+'</strong><span>⭐ '+game.results.filter(r=>r.solved).length+' คำ</span></div><div class="timer-track"><div id="timeBar" style="width:'+100*remaining()/game.duration+'%"></div></div></div>':'')+'<div class="gamecard '+(locked?'locked':'')+'"><span class="tag">'+(game.review?'ฝึกคำที่ตอบผิด':modes[mode][1])+'</span><h1>'+(!c.hint&&!c.emoji&&!c.image?'Listen and spell!':'What is this?')+'</h1><div class="clue"><div class="picture">'+pic(w)+'</div><strong>'+esc(c.hint||(c.emoji||c.image?'ดูภาพแล้วสะกดคำ':'ฟังเสียงแล้วสะกดคำศัพท์'))+'</strong></div>'+((!test||(!c.hint&&!c.emoji&&!c.image))?'<button id="speak" class="audio">🔊 ฟังเสียงภาษาอังกฤษ</button>':'<p class="subtle">ทดสอบความจำ โดยไม่มีเสียงอ่าน</p>');
if(tileMode(mode)){html+='<div class="slots" aria-label="ตัวอักษรที่เลือก">'+chars.map(c=>{if(!/[A-Z]/.test(c))return '<span class="slot">'+esc(c===' '?'·':c)+'</span>';let i=j++,val=picked[i];return '<button class="slot '+(val?'filled':'')+'" data-slot="'+i+'" '+(!val||locked?'disabled':'')+' aria-label="ช่อง '+(i+1)+'">'+(val||'·')+'</button>'}).join('')+'</div><div class="letters">'+tiles.map((c,i)=>'<button class="tile" data-tile="'+i+'" '+(selectedTiles.includes(i)||selectedTiles.length>=letters.length||locked?'disabled':'')+'>'+c+'</button>').join('')+'</div>'}
else if(mode==='fill'){
 html+='<div class="slots">'+chars.map((c,i)=>{
  const n=fillPositions.indexOf(i)
  if(n<0)return '<span class="slot filled">'+esc(c===' '?'·':c)+'</span>'
  return '<button class="slot gapKey '+(picked[n]?'filled':n===picked.length?'focusGap':'')+'" data-slot="'+n+'" '+(!picked[n]||locked?'disabled':'')+' aria-label="ช่องว่าง '+(n+1)+'">'+(picked[n]||'_')+'</button>'
 }).join('')+'</div><div class="subtle">แตะตัวอักษรเติมจากซ้ายไปขวา</div><div class="fillGrid">'+tiles.map((c,i)=>'<button class="tile" data-tile="'+i+'" '+(selectedTiles.includes(i)||locked?'disabled':'')+'>'+c+'</button>').join('')+'</div>'
}
else{html+='<div class="subtle">พิมพ์คำศัพท์ภาษาอังกฤษ ('+letters.length+' ตัวอักษร)</div><input class="answer-input" id="answer" aria-label="คำตอบภาษาอังกฤษ" placeholder="Type here" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" '+(locked?'disabled':'')+'>'}
html+=(!locked?'<div class="auto-note">✨ สะกดครบแล้วตรวจคำตอบให้เลย</div>':'')+'<div class="feedback '+(feedback.startsWith('⭐')?'good':feedback?'bad':'')+'" id="feedback" role="status">'+esc(feedback)+'</div><div class="actions">'+(locked?(isTimed()?'<span class="auto-note">กำลังไปข้อถัดไป…</span>':'<button class="primary" id="next">'+(lesson?(lesson.i+1===lesson.words.length?'จบบทเรียน':'เรียนคำถัดไป'):game.index+1===game.words.length?'ดูผลการเล่น':'ข้อถัดไป')+'</button>'):'<button class="secondary" id="clear">ล้างคำตอบ</button>')+'</div>'+(!test&&!locked?'<button class="text-btn" id="skip">'+(isTimed()?'ข้ามคำนี้':'ขอเฉลย / ข้ามคำนี้')+'</button>':'')+'</div></section></div>';app.innerHTML=html;
$('quit').onclick=()=>{if(confirm('กลับหน้าหลักและจบรอบนี้ไหม?'))showHome()};if($('speak'))$('speak').onclick=()=>lesson?playLesson('word'):audio(w);document.querySelectorAll('[data-tile]').forEach(b=>b.onclick=()=>{selectedTiles.push(+b.dataset.tile);resetAttempt();renderGame();check()});document.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{selectedTiles.splice(+b.dataset.slot,1);resetAttempt();renderGame()});if($('clear'))$('clear').onclick=()=>{selectedTiles=[];resetAttempt();if($('answer')){$('answer').value='';$('feedback').textContent='';$('answer').focus()}else renderGame()};if($('answer')){const input=$('answer');input.addEventListener('input',e=>{if(e.isComposing)return;resetAttempt();$('feedback').textContent='';answerTimer=setTimeout(check,220)});input.addEventListener('compositionend',()=>{resetAttempt();answerTimer=setTimeout(check,220)});input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!locked){cancelCheck();check()}})};if($('next'))$('next').onclick=nextWord;if($('skip'))$('skip').onclick=()=>{cancelCheck();if(isTimed()&&remaining()===0){updateRoundClock();return}record(false);effect(false);finish(false,'คำนี้สะกดว่า '+w.word.toUpperCase())};}
function record(correct){const w=currentWord(),s=stat(w);s.attempts++;if(correct){s.correct++;s.streak++}else{s.wrong++;s.streak=0} s.last=correct?'correct':'wrong';player().stats[w.id]=s;save()}
function finish(correct,message){if(answered)return;answered=true;locked=true;game.results.push({word:currentWord().word,correct:correct&&game.firstTry,solved:correct});feedback=message;renderGame();if(isTimed()){advanceClock=setTimeout(nextWord,650)}}
function check(){cancelCheck();if(screen!=='game'||!game||locked)return;if(isTimed()&&remaining()===0){updateRoundClock();return}const w=currentWord(),mode=game.mode;let value,expected;if(tileMode(mode)){value=selectedTiles.map(i=>tiles[i]).join('');expected=w.word.replace(/[^a-z]/gi,'')}else if(mode==='fill'){value=selectedTiles.map(i=>tiles[i]).join('');expected=fillPositions.map(i=>w.word[i]).join('')}else{value=$('answer')?.value||'';expected=w.word}value=value.trim().toLowerCase();expected=expected.toLowerCase();if(!value||value.length<expected.length||lastAttempt===value)return;lastAttempt=value;const correct=value===expected;record(correct);effect(correct);if(correct){finish(true,'⭐ เก่งมาก! '+w.word.toUpperCase())}else if(mode==='test'){finish(false,'คำตอบที่ถูกคือ '+w.word.toUpperCase())}else{game.firstTry=false;feedback='ยังไม่ถูก ลองใหม่อีกครั้งนะ 🌱';if(tileMode(mode)||mode==='fill'){selectedTiles=[];lastAttempt=null;renderGame()}$('feedback').textContent=feedback;$('feedback').className='feedback bad';$('feedback').animate?.([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:240});}}
function showResults(){cancelCheck();stopRoundTimers();screen='results';syncMusic();logRound();const timed=isTimed(),good=game.results.filter(r=>r.correct).length,total=game.results.length,solved=game.results.filter(r=>r.solved).length,all=game.words.length;let elapsed=timed?Math.min(game.duration,Math.max(0,Math.ceil((Date.now()-game.startedAt)/1000))):0;let title=timed?(game.expired?'หมดเวลาแล้ว เก่งมาก!':'สำเร็จ! ทำครบทุกข้อแล้ว'):'เก่งมาก ทำครบแล้ว!';let score=timed?solved:good,denom=timed?all:total;
app.innerHTML='<div class="wrap"><div class="results"><div class="big">🏆</div><h1>'+title+'</h1>'+(timed?'<div class="timed-result"><div><span>สะกดสำเร็จ</span><strong>'+solved+' / '+all+' คำ</strong></div><div><span>ใช้เวลา</span><strong>'+timeLabel(elapsed)+'</strong></div></div><p>ถูกตั้งแต่ครั้งแรก '+good+' คำ · ยังไม่จบ '+(all-total)+' คำ</p>':'<p>ตอบถูกตั้งแต่ครั้งแรก <strong>'+good+' / '+total+'</strong> คำ</p>')+'<div class="progress" style="max-width:440px;margin:auto"><div style="width:'+Math.round(score/Math.max(1,denom)*100)+'%"></div></div><div class="result-list">'+game.results.map(r=>'<div class="result-row"><span>'+esc(r.word)+'</span><span style="color:'+((timed?r.solved:r.correct)?'#21785e':'#a56b20')+'">'+((timed?r.solved:r.correct)?'✓ ถูก':'🌱 ฝึกเพิ่ม')+'</span></div>').join('')+'</div><div class="actions"><button class="secondary" id="resultHome">หน้าหลัก</button><button class="primary" id="again">เล่นอีกครั้ง</button></div></div></div>';$('resultHome').onclick=showHome;$('again').onclick=()=>start(game.mode,game.review,game.duration)}
function modal(title,html){$('dialogTitle').textContent=title;$('dialogBody').innerHTML=html;if(!$('dialog').open)$('dialog').showModal()}
function closeModal(){$('dialog').close()}
$('closeDialog').onclick=closeModal;
function showParent(){leaveLesson();cancelCheck();stopRoundTimers();screen='parent';game=null;syncMusic();let s=active(),p=progress(s);app.innerHTML='<div class="wrap">'+profileRow()+'<div class="section-head"><div><h1 style="margin:0;font-size:29px">จัดการคำศัพท์</h1><span class="subtle">เพิ่มคำศัพท์จากคุณครู และดูพัฒนาการของลูก</span></div><button class="secondary" id="backHome">กลับหน้าเล่นเกม</button></div><div class="parent-layout"><aside class="panel"><h3>ชุดคำศัพท์</h3><div class="parent-nav">'+state.sets.map(t=>'<button class="set-item '+(t.id===s.id?'active':'')+'" data-set="'+esc(t.id)+'"><span>'+esc(t.name)+'</span><span class="mini">'+t.words.length+'</span></button>').join('')+'<button class="secondary" id="newSet">＋ สร้างชุดใหม่</button></div><div class="toolbar"><button id="export" class="secondary">↓ สำรองข้อมูล</button><button id="import" class="secondary">↑ นำเข้าข้อมูล</button><input type="file" id="importFile" accept=".json,application/json" class="hide"></div><p class="mini">ข้อมูลอยู่ในอุปกรณ์นี้ ไม่ถูกส่งขึ้นเซิร์ฟเวอร์ กรุณาสำรองเป็นระยะ</p></aside><div class="panel"><div class="section-head" style="margin:0 0 8px"><div><h2>'+esc(s.name)+'</h2><span class="subtle">'+s.words.length+' คำ</span></div><button class="secondary" id="renameSet">เปลี่ยนชื่อ</button></div><div class="report-grid"><div><span class="mini">ทั้งหมด</span><b>'+p.total+'</b></div><div><span class="mini">จำได้แล้ว</span><b>'+p.done+'</b></div><div><span class="mini">ฝึกซ้ำ</span><b>'+p.review+'</b></div></div><div class="toolbar"><button class="primary" id="addWord">＋ เพิ่มคำ</button><button class="secondary" id="bulk">＋ เพิ่มหลายคำ</button><button class="secondary danger" id="deleteSet">ลบชุดนี้</button></div>'+ (s.words.length?s.words.map(w=>{let t=stat(w);return '<div class="word-row"><div class="thumb">'+pic(w)+'</div><div><strong>'+esc(w.word)+'</strong><span class="subtle">'+esc(clue(w).hint||'ฟังแล้วสะกด · เพิ่มคำใบ้ภายหลังได้')+'</span><div class="word-stats">ถูก '+t.correct+' · ผิด '+t.wrong+' · '+(mastered(w)?'จำได้แล้ว':retry(w)?'ฝึกอีกครั้ง':'กำลังเรียนรู้')+'</div></div><div class="word-actions"><button class="secondary" data-edit="'+esc(w.id)+'">แก้ไข</button><button class="secondary danger" data-del="'+esc(w.id)+'">ลบ</button></div></div>'}).join(''):'<div class="empty">ยังไม่มีคำศัพท์ เพิ่มคำแรกได้เลย</div>')+'</div></div></div>';
bindProfile();$('backHome').onclick=showHome;document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{state.active=b.dataset.set;save();showParent()});$('newSet').onclick=()=>editSet();$('renameSet').onclick=()=>editSet(s);$('addWord').onclick=()=>editWord();$('bulk').onclick=bulkAdd;$('deleteSet').onclick=()=>{if(!confirm('ลบชุด '+s.name+' และประวัติคำศัพท์ทั้งหมดของชุดนี้ไหม?'))return;s.words.forEach(w=>dropStats(w));state.sets=state.sets.filter(t=>t.id!==s.id);if(!state.sets.length)state.sets.push({id:uid(),name:'ชุดคำศัพท์ใหม่',words:[]});state.active=state.sets[0].id;save();showParent()};document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editWord(s.words.find(w=>w.id===b.dataset.edit)));document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{let w=s.words.find(w=>w.id===b.dataset.del);if(confirm('ลบคำว่า '+w.word+' ไหม?')){s.words=s.words.filter(t=>t.id!==w.id);dropStats(w);save();showParent()}});$('export').onclick=exportData;$('import').onclick=()=>$('importFile').click();$('importFile').onchange=importData}
function editSet(s){modal(s?'เปลี่ยนชื่อชุดคำศัพท์':'สร้างชุดคำศัพท์ใหม่','<form id="setForm"><div class="field"><label for="setName">ชื่อชุดคำศัพท์</label><input id="setName" value="'+esc(s?.name||'')+'" required maxlength="100" placeholder="เช่น คำศัพท์สัปดาห์ที่ 2"></div><button class="primary" type="submit">บันทึก</button></form>');$('setForm').onsubmit=e=>{e.preventDefault();let name=$('setName').value.trim();if(!name)return;if(s)s.name=name;else{let t={id:uid(),name,words:[]};state.sets.push(t);state.active=t.id}save();closeModal();showParent()}}
function compressImage(file){return new Promise((res,rej)=>{if(!file||!file.type.startsWith('image/'))return rej(new Error('กรุณาเลือกไฟล์รูป'));let img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{try{let ratio=Math.min(1,480/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio));let ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.8))}catch(e){rej(e)}finally{URL.revokeObjectURL(url)}};img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('เปิดรูปนี้ไม่ได้ ลองใช้ JPG หรือ PNG'))};img.src=url})}
function editWord(w){let image=w?.image||'',uploading=false;modal(w?'แก้ไขคำศัพท์':'เพิ่มคำศัพท์','<form id="wordForm"><div class="field"><label for="word">คำภาษาอังกฤษ</label><input id="word" value="'+esc(w?.word||'')+'" required maxlength="50" placeholder="apple" autocapitalize="off"></div><div class="field"><label for="hint">คำใบ้ภาษาไทย</label><input id="hint" value="'+esc(w?.hint||'')+'" maxlength="150" placeholder="แอปเปิล"></div><div class="field"><label for="emoji">ภาพอีโมจิ (เว้นว่างได้)</label><input id="emoji" value="'+esc(w?.emoji||'')+'" maxlength="20" placeholder="🍎"></div><div class="field"><label for="photo">ไม่มีอีโมจิ? เลือกรูปจากอุปกรณ์</label><input id="photo" type="file" accept="image/*"><div id="photoPreview">'+(image?'<img class="preview-image" src="'+esc(image)+'" alt="รูปที่เลือก">':'')+'</div><button type="button" class="secondary" id="removeImage">เอารูปออก</button></div><button class="primary" id="saveWord" type="submit">บันทึกคำศัพท์</button></form>');$('photo').onchange=async e=>{if(!e.target.files[0])return;uploading=true;$('saveWord').disabled=true;try{image=await compressImage(e.target.files[0]);$('photoPreview').innerHTML='<img class="preview-image" src="'+esc(image)+'" alt="รูปที่เลือก">'}catch(err){notify(err.message)}finally{uploading=false;$('saveWord').disabled=false}};$('removeImage').onclick=()=>{image='';$('photo').value='';$('photoPreview').innerHTML=''};$('wordForm').onsubmit=e=>{e.preventDefault();if(uploading)return;const word=$('word').value.trim().toLowerCase(),hint=$('hint').value.trim(),emoji=$('emoji').value.trim();if(!wordOK(word))return notify('ใช้ A–Z เท่านั้น (ใช้ช่องว่างหรือขีดกลางได้)');if(active().words.some(t=>t.id!==w?.id&&t.word===word))return notify('มีคำนี้อยู่แล้วในชุด');const known=clueLibrary.get(word);if(w){if(w.word!==word)dropStats(w);Object.assign(w,{word,hint:hint||known?.hint||'',emoji:emoji||known?.emoji||'',image})}else active().words.push({id:uid(),word,hint:hint||known?.hint||'',emoji:emoji||known?.emoji||'',image});save();closeModal();showParent()}}
function bulkAdd(){modal('เพิ่มคำศัพท์หลายคำ','<form id="bulkForm"><p class="subtle">วางคำศัพท์หนึ่งคำต่อบรรทัด ใส่คำใบ้และอีโมจิแยกด้วยเครื่องหมาย | ได้</p><div class="field"><textarea id="bulkText" required placeholder="apple | แอปเปิล | 🍎&#10;dog | สุนัข | 🐶&#10;book | หนังสือ | 📚"></textarea><small>คำที่รู้จักจะเติมคำใบ้และอีโมจิให้อัตโนมัติ คำอื่นใช้เสียงอ่านเล่นได้ทันที แล้วค่อยเพิ่มรูปหรือคำใบ้</small></div><button class="primary" type="submit">เพิ่มคำศัพท์ทั้งหมด</button></form>');$('bulkForm').onsubmit=e=>{e.preventDefault();let lines=$('bulkText').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),existing=new Set(active().words.map(w=>w.word)),added=[],invalid=[];for(let line of lines){let [word,hint='',emoji='']=line.split('|').map(x=>x.trim());word=word.toLowerCase();if(!wordOK(word)){invalid.push(line);continue}if(existing.has(word))continue;let known=clueLibrary.get(word);added.push({id:uid(),word,hint:hint.slice(0,150)||known?.hint||'',emoji:emoji.slice(0,20)||known?.emoji||'',image:''});existing.add(word)}if(invalid.length){notify('ตรวจรูปแบบคำ: '+invalid.slice(0,3).join(', '));return}active().words.push(...added);save();closeModal();showParent();notify('เพิ่ม '+added.length+' คำ (ข้ามคำซ้ำอัตโนมัติ)')}}
function exportData(){let blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='word-garden-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('เตรียมไฟล์สำรองแล้ว')}
function validateLegacy(x){if(!x||x.version!==1||!Array.isArray(x.sets)||!x.sets.length||x.sets.length>200||!x.stats||typeof x.stats!=='object'||Array.isArray(x.stats))throw Error('ไฟล์สำรองไม่ถูกต้อง');let ids=new Set(),stats={},sets=x.sets.map(s=>{if(typeof s.id!=='string'||!/^[a-zA-Z0-9-]{1,100}$/.test(s.id)||ids.has(s.id)||typeof s.name!=='string'||!s.name.trim()||!Array.isArray(s.words)||s.words.length>5000)throw Error('ชุดคำศัพท์ไม่ถูกต้อง');ids.add(s.id);let words=s.words.map(w=>{if(typeof w.id!=='string'||!/^[a-zA-Z0-9-]{1,100}$/.test(w.id)||ids.has(w.id)||typeof w.word!=='string'||!wordOK(w.word)||typeof w.hint!=='string'||typeof w.emoji!=='string'||(w.image&&!validImage(w.image)))throw Error('ข้อมูลคำศัพท์ไม่ถูกต้อง');ids.add(w.id);let t=x.stats[w.id];if(t&&['attempts','correct','wrong','streak'].every(k=>Number.isSafeInteger(t[k])&&t[k]>=0))stats[w.id]={attempts:t.attempts,correct:t.correct,wrong:t.wrong,streak:t.streak,last:t.last==='correct'?'correct':'wrong'};return{id:w.id,word:w.word.toLowerCase(),hint:w.hint.slice(0,150),emoji:w.emoji.slice(0,20),image:w.image||''}});return{id:s.id,name:s.name.slice(0,100),words}});return{version:1,active:sets.some(s=>s.id===x.active)?x.active:sets[0].id,sets,stats}}
async function importData(e){const file=e.target.files[0];if(!file)return;try{if(file.size>100*1024*1024)throw Error('ไฟล์ใหญ่เกิน 100 MB');let data=validateBackup(JSON.parse(await file.text()));if(!confirm('นำเข้าไฟล์สำรองและแทนที่ข้อมูลปัจจุบันทั้งหมดไหม? ควรสำรองข้อมูลปัจจุบันก่อน'))return;state=data;await save();showParent();notify(storageOK?'นำเข้าข้อมูลสำเร็จ':'นำเข้าแล้ว แต่ยังบันทึกไม่สำเร็จ')}catch(err){notify(err.message||'นำเข้าข้อมูลไม่ได้')}finally{e.target.value=''}}
$('homeBtn').onclick=()=>{if(screen==='game'&&!confirm('ออกจากรอบนี้ไหม?'))return;showHome()};$('parentBtn').onclick=()=>{if(screen==='game'&&!confirm('ออกจากรอบนี้ไหม?'))return;showParent()};$('installBtn').onclick=()=>modal('ติดตั้ง Word Garden','<p>บน iPhone หรือ iPad:</p><ol><li>เปิดเว็บไซต์นี้ด้วย <strong>Safari</strong></li><li>แตะปุ่มแชร์ <strong>↑</strong></li><li>เลือก <strong>เพิ่มไปยังหน้าจอโฮม</strong></li><li>เปิดไอคอน Word Garden จากหน้าจอโฮม</li></ol><p class="notice">เปิดเกมออนไลน์ครั้งแรกให้โหลดเสร็จก่อน จากนั้นเล่นออฟไลน์ได้เมื่อระบบแคชพร้อม เสียงอ่านขึ้นกับเสียงที่ติดตั้งบนเครื่อง</p><p class="subtle">ข้อมูลบนแต่ละอุปกรณ์แยกกัน กรุณาใช้เมนูสำรองและนำเข้าเพื่อย้ายข้อมูล</p>');
window.addEventListener('online',status);window.addEventListener('offline',status);
let updateRegistration=null,hasController=false,updateReady=false,lastUpdateCheck=0,reloadingForUpdate=false;
function reloadFresh(){if(reloadingForUpdate)return;reloadingForUpdate=true;const target=new URL('./',location.href);target.searchParams.set('update',Date.now().toString());location.replace(target.href)}
async function manualUpdate(){if(!navigator.onLine)return notify('ต้องเชื่อมต่ออินเทอร์เน็ตเพื่อตรวจอัปเดต');if(screen==='game'&&!confirm('อัปเดตตอนนี้จะจบรอบที่กำลังเล่น ต้องการอัปเดตไหม?'))return;await saveQueue;if(!storageOK)return notify('บันทึกข้อมูลยังไม่สำเร็จ กรุณาสำรองข้อมูลก่อนอัปเดต');try{if(updateRegistration)await updateRegistration.update()}catch{}reloadFresh()}
async function tryUpdate(){if(!updateRegistration||!navigator.onLine||Date.now()-lastUpdateCheck<60000)return;lastUpdateCheck=Date.now();try{await updateRegistration.update()}catch{}}
function initUpdater(){hasController=!!navigator.serviceWorker.controller;
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hasController&&!reloadingForUpdate){updateReady=true;notify('มีเวอร์ชันใหม่พร้อมแล้ว กดตรวจอัปเดตเพื่อเปิดใหม่');if(screen==='home'&&!$('dialog').open&&storageOK)saveQueue.then(()=>{if(screen==='home'&&!$('dialog').open&&storageOK)reloadFresh()})}hasController=true});
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{updateRegistration=reg;tryUpdate()}).catch(()=>notify('ยังไม่สามารถเตรียมโหมดออฟไลน์ได้'));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tryUpdate()});window.addEventListener('online',tryUpdate)}
if($('updateBtn'))$('updateBtn').onclick=manualUpdate;
(async()=>{try{db=await openDB();state=await readDB()}catch{db=null;try{state=JSON.parse(localStorage.getItem('word-garden-v1'))}catch{}}if(!state||!state.sets?.length){state=fresh()}if(!state.players?.length){upgrade(state);await save()}status();showHome();if('serviceWorker'in navigator&&location.protocol!=='file:')initUpdater()})();
