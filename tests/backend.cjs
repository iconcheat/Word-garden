const fs=require('fs'),assert=require('node:assert/strict'),crypto=require('crypto');
const store={},sheets={},records={};
const props={getProperty:k=>store[k],setProperty:(k,v)=>store[k]=v,setProperties:o=>Object.assign(store,o)};
const PropertiesService={getScriptProperties:()=>props};
const Utilities={DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(a,s)=>[...crypto.createHash(a).update(s).digest()],getUuid:()=>crypto.randomUUID(),base64Encode:b=>Buffer.from(b).toString('base64')};
const lock={waitLock(){},releaseLock(){},tryLock(){return true}},LockService={getScriptLock:()=>lock};
function sheet(name){
 const sh={name,getLastRow(){return (records[sh.name]||[]).length},getMaxRows:()=>1000,insertRowsAfter(){},setName(n){sh.name=n;sheets[n]=sh},getRange(r,c,n=1,m=1){
  if(r==='B3'){r=3;c=2}
  return {setValues(values){const table=records[sh.name]??=[];for(let i=0;i<values.length;i++){table[r-1+i]??=[];for(let j=0;j<values[i].length;j++)table[r-1+i][c-1+j]=values[i][j]}return this},getValues(){return (records[sh.name]||[]).slice(r-1,r-1+n).map(row=>row.slice(c-1,c-1+m))},setBackground(){return this},setFontColor(){return this},setFontWeight(){return this},setValue(v){this.setValues([[v]])}}
 },setFrozenRows(){},autoResizeColumns(){},setColumnWidth(){},setColumnWidths(){}}
 return sh
}
const SpreadsheetApp={create(){return ss},openById(){return ss},flush(){}},ss={getSheets:()=>[sheet('Sheet1')],insertSheet(n){return sheets[n]=sheet(n)},getSheetByName:n=>sheets[n],getId:()=>'test-sheet',getUrl:()=>'https://example.test'};
const ContentService={MimeType:{JSON:'json'},createTextOutput:s=>({setMimeType:()=>JSON.parse(s)})},DriveApp={getFileById(){throw Error('no image')}};
eval(fs.readFileSync('backend/Code.gs','utf8')+`
setupWordGarden();const key=records.Setup[2][1];
const post=(o)=>doPost({postData:{contents:JSON.stringify(o)}});
assert.equal(post({action:'catalog',key:'wrong'}).error,'UNAUTHORIZED');
const cat=post({action:'catalog',key});assert.equal(cat.sets[0].words.length,20);
const event={id:crypto.randomUUID(),playerId:crypto.randomUUID(),setId:'starter',mode:'fill',at:Date.now(),seconds:5,limit:0,total:1,results:[{wordId:cat.sets[0].words[0].id,correct:true,solved:true}]};
assert.deepEqual(post({action:'submit',key,events:[event]}).accepted,[event.id]);
assert.deepEqual(post({action:'submit',key,events:[event]}).accepted,[event.id]);assert.equal(records.Scores.length,2);
assert.equal(records.Scores[1][8],1);
const bad={...event,id:crypto.randomUUID(),results:[{wordId:'b'.repeat(32),correct:true,solved:true}]};assert.deepEqual(post({action:'submit',key,events:[bad]}).rejected,[bad.id]);
assert.equal(post({action:'readScores',key}).error,'BAD_ACTION');
rotatePairingKey();assert.equal(post({action:'catalog',key}).error,'UNAUTHORIZED');assert(post({action:'catalog',key:records.Setup[2][1]}).ok)
console.log('PASS backend auth, catalog, score validation, idempotency, key rotation');
`)
