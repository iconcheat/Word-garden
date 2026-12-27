// Word Garden Phase 3 — standalone Google Apps Script. Run setupWordGarden once.
// No credentials, student names or private data belong in the public repository.
const HEADERS={
 Vocabulary:['set_id','set_name','word','hint_th','emoji','drive_image_id','enabled'],
 Scores:['event_id','received_at','played_at','player_id','set_id','mode','seconds','limit','score','total','answered','results_json'],
 Setup:['field','value']
};
const STARTER=[['apple','แอปเปิล','🍎'],['banana','กล้วย','🍌'],['cat','แมว','🐱'],['dog','สุนัข','🐶'],['fish','ปลา','🐟'],['bird','นก','🐦'],['rabbit','กระต่าย','🐰'],['elephant','ช้าง','🐘'],['lion','สิงโต','🦁'],['tiger','เสือ','🐯'],['car','รถยนต์','🚗'],['bus','รถบัส','🚌'],['book','หนังสือ','📚'],['sun','พระอาทิตย์','☀️'],['moon','พระจันทร์','🌙'],['star','ดาว','⭐'],['milk','นม','🥛'],['house','บ้าน','🏠'],['pencil','ดินสอ','✏️'],['flower','ดอกไม้','🌼']];
function hash_(x){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,x,Utilities.Charset.UTF_8).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('')}
function setupWordGarden(){
 const props=PropertiesService.getScriptProperties();
 const lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
  if(props.getProperty('SHEET_ID')){console.log('Existing spreadsheet: https://docs.google.com/spreadsheets/d/'+props.getProperty('SHEET_ID'));return}
  const ss=SpreadsheetApp.create('Word Garden — Pilot database');
  const vocab=ss.getSheets()[0];vocab.setName('Vocabulary');
  Object.keys(HEADERS).forEach(name=>{
   const sh=name==='Vocabulary'?vocab:ss.insertSheet(name);
   sh.getRange(1,1,1,HEADERS[name].length).setValues([HEADERS[name]]).setBackground('#26734E').setFontColor('#ffffff').setFontWeight('bold');
   sh.setFrozenRows(1);sh.autoResizeColumns(1,HEADERS[name].length);
  });
  vocab.getRange(2,1,STARTER.length,7).setValues(STARTER.map(w=>['starter','คำศัพท์ตัวอย่าง',...w,'',true]));
  vocab.setColumnWidth(2,200);vocab.setColumnWidth(4,150);
  const token=Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,'');
  const source=Utilities.getUuid();props.setProperties({SHEET_ID:ss.getId(),TOKEN_HASH:hash_(token),SOURCE_ID:source});
  ss.getSheetByName('Setup').getRange(2,1,4,2).setValues([['source_id',source],['pairing_key',token],['status','Pilot: scores are practice only'],['privacy','Keep this spreadsheet private']]);ss.getSheetByName('Setup').setColumnWidths(1,2,280);
  SpreadsheetApp.flush();console.log('Spreadsheet: '+ss.getUrl());console.log('Pairing key is in the private Setup tab.');
 }finally{lock.releaseLock()}
}
function rotatePairingKey(){
 const props=PropertiesService.getScriptProperties(),ss=spreadsheet_();
 const token=Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,'');
 props.setProperty('TOKEN_HASH',hash_(token));ss.getSheetByName('Setup').getRange('B3').setValue(token);
}
function spreadsheet_(){const id=PropertiesService.getScriptProperties().getProperty('SHEET_ID');if(!id)throw Error('NOT_SETUP');return SpreadsheetApp.openById(id)}
function json_(body){return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON)}
function doGet(){return json_({ok:true,service:'Word Garden pilot',version:1})}
function doPost(e){
 try{
  const raw=e&&e.postData&&e.postData.contents;
  if(!raw||raw.length>200000)return json_({ok:false,error:'BAD_REQUEST'});
  const req=JSON.parse(raw),props=PropertiesService.getScriptProperties();
  if(typeof req.key!=='string'||!/^[a-f0-9]{64}$/.test(req.key)||hash_(req.key)!==props.getProperty('TOKEN_HASH'))return json_({ok:false,error:'UNAUTHORIZED'});
  const ss=spreadsheet_(),source=props.getProperty('SOURCE_ID');
  if(req.action==='catalog')return json_({ok:true,source,sets:catalog_(ss,true)});
  if(req.action==='submit')return json_({ok:true,source,...submit_(ss,req.events)});
  return json_({ok:false,error:'BAD_ACTION'});
 }catch(err){console.error(String(err));return json_({ok:false,error:'SERVER_ERROR'})}
}
function vocabulary_(ss){
 const sh=ss.getSheetByName('Vocabulary'),last=sh.getLastRow();
 return last<2?[]:sh.getRange(2,1,Math.min(last-1,5000),7).getValues()
}
function wordId_(set,word){return hash_(set+'|'+word).slice(0,32)}
function catalog_(ss,images){
 const sets=new Map();let imageBudget=3000000;
 for(const row of vocabulary_(ss)){
  const [setId,name,value,hint,emoji,imageId,enabled]=row,word=String(value).trim().toLowerCase(),id=String(setId).trim();
  if(enabled!==true&&String(enabled).toLowerCase()!=='true')continue;
  if(!/^[A-Za-z0-9_-]{1,60}$/.test(id)||!name||word.length>50||!/^[a-z]+(?:[ -][a-z]+)*$/.test(word))continue;
  if(!sets.has(id))sets.set(id,{id,name:String(name).slice(0,100),words:[]});
  const list=sets.get(id).words,wid=wordId_(id,word);
  if(list.length>=500||list.some(w=>w.id===wid))continue;
  let image='';
  if(images&&imageId&&imageBudget>0){
   try{
    const blob=DriveApp.getFileById(String(imageId).trim()).getBlob(),bytes=blob.getBytes(),type=blob.getContentType();
    if(/^image\/(png|jpeg|webp|gif)$/.test(type)&&bytes.length<=180000&&bytes.length<=imageBudget){
     image='data:'+type+';base64,'+Utilities.base64Encode(bytes);imageBudget-=bytes.length;
    }
   }catch(_){/* invalid or inaccessible image: text clue remains */}
  }
  list.push({id:wid,word,hint:String(hint||'').slice(0,150),emoji:String(emoji||'').slice(0,20),image});
 }
 return [...sets.values()]
}
function safeId_(s){return typeof s==='string'&&/^[a-zA-Z0-9-]{8,100}$/.test(s)}
function validEvent_(r){
 if(!r||!safeId_(r.id)||!safeId_(r.playerId)||typeof r.setId!=='string'||!/^[A-Za-z0-9_-]{1,60}$/.test(r.setId)||!['daily','review','tiles','fill','timed','test'].includes(r.mode))return false;
 if(!['at','seconds','limit','total'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)||r.at>8640000000000000||r.total<1||r.total>500||r.seconds>86400||![0,30,60,120].includes(r.limit))return false;
 return Array.isArray(r.results)&&r.results.length<=r.total&&r.results.every(x=>x&&typeof x.wordId==='string'&&/^[a-f0-9]{32}$/.test(x.wordId)&&typeof x.correct==='boolean'&&typeof x.solved==='boolean'&&(!x.correct||x.solved))&&new Set(r.results.map(x=>x.wordId)).size===r.results.length
}
function submit_(ss,events){
 if(!Array.isArray(events)||events.length>20)throw Error('BAD_EVENTS');
 const lock=LockService.getScriptLock();
 if(!lock.tryLock(9000))return {accepted:[],rejected:[],retry:true};
 try{
  const sh=ss.getSheetByName('Scores'),last=sh.getLastRow(),accepted=[],rejected=[],rows=[];
  const ids=new Set(last>1?sh.getRange(2,1,last-1,1).getValues().flat():[]);
  const known=new Map();for(const row of vocabulary_(ss)){const id=String(row[0]).trim(),word=String(row[2]).trim().toLowerCase();if(!known.has(id))known.set(id,new Set());known.get(id).add(wordId_(id,word))}
  for(const event of events){
   if(!validEvent_(event)){if(safeId_(event&&event.id))rejected.push(event.id);continue}
   if(ids.has(event.id)){accepted.push(event.id);continue}
   if(!known.has(event.setId)||!event.results.every(r=>known.get(event.setId).has(r.wordId))){rejected.push(event.id);continue}
   const score=event.results.filter(x=>event.mode==='timed'?x.solved:x.correct).length;
   rows.push([event.id,new Date(),new Date(event.at),event.playerId,event.setId,event.mode,event.seconds,event.limit,score,event.total,event.results.length,JSON.stringify(event.results)]);
   ids.add(event.id);accepted.push(event.id)
  }
  if(rows.length){if(last+rows.length>sh.getMaxRows())sh.insertRowsAfter(sh.getMaxRows(),Math.max(500,last+rows.length-sh.getMaxRows()));sh.getRange(last+1,1,rows.length,HEADERS.Scores.length).setValues(rows);SpreadsheetApp.flush()}
  return {accepted,rejected}
 }finally{lock.releaseLock()}
}
