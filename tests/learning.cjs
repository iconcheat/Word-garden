const fs=require('fs'),assert=require('node:assert/strict');
const els={},window=globalThis,navigator={onLine:false},localStorage={getItem(){},setItem(){},removeItem(){}},document={getElementById:id=>els[id]??={style:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},showModal(){},close(){}},querySelectorAll:()=>[],addEventListener(){}};
window.addEventListener=()=>{};
const Audio=class{pause(){}play(){return Promise.resolve()}},fetch=async()=>({arrayBuffer:()=>null}),confirm=()=>true;
const source=fs.readFileSync('app.js','utf8').split('(async()=>{try{db=await openDB()')[0];
eval(source+`
(async()=>{
const original=fresh(),id=original.sets[0].words[0].id;
original.stats[id]={attempts:2,correct:2,wrong:0,streak:2,last:'correct'};
state=validateBackup(original);showHome();
assert.equal(progress(active()).done,1);
let first=player();editPlayer();$('nickname').value='bee';$('playerForm').onsubmit({preventDefault(){}});
assert.equal(progress(active()).done,0);
assert.equal(state.players.length,2);
const w=active().words[0],t=Date.now();
assert.equal(dueWords(active(),t).length,20);
scheduleRecall(w,true,true,t);awardRecall(w,true,true);
assert.equal(learningStat(w).level,1);assert.equal(todayStats().stars,1);assert.equal(dueWords(active(),t).length,19);
scheduleRecall(w,true,true,t);awardRecall(w,true,true);assert.equal(learningStat(w).level,1);assert.equal(todayStats().stars,1);
scheduleRecall(w,true,true,t+86400001);assert.equal(learningStat(w).level,2);
scheduleRecall(w,false,true,t+86400002);assert.equal(learningStat(w).level,0);
scheduleRecall(w,true,false,t+86400003);assert.equal(learningStat(w).level,0);
startDaily();assert.equal(game.words.length,5);assert.equal(game.mode,'fill');
for(const word of ['aaaaaa','ice cream','e-mail','a','abcdefghijklmnopqrstuvwxyzabcdefghijklmn','apple']){
 screen='game';game={mode:'fill',words:[{word,id}],index:0,results:[]};prepare();assert.equal(tiles.length,10);
 assert(!app.innerHTML.includes('id="answer"'));
 for(let pos of fillPositions){let k=tiles.findIndex((c,i)=>!selectedTiles.includes(i)&&c===word[pos].toUpperCase());assert(k>=0);selectedTiles.push(k)}
 check();assert(locked)
}
const src='12345678-1234-1234-1234-123456789abc';
const data={source:src,sets:[{id:'starter',name:'Pilot',words:[{id:'a'.repeat(32),word:'apple',hint:'แอปเปิล',emoji:'🍎',image:''}]}]};
const downloaded=await normalizeCatalog(data);assert(downloaded[0].words[0].id.startsWith('cloud-'));
state.sets.push(downloaded[0]);state.active=downloaded[0].id;
cloud={url:'https://script.google.com/macros/s/example/exec',key:'a'.repeat(64),source:src,sendScores:true};
start('fill');for(let pos of fillPositions)selectedTiles.push(tiles.findIndex((c,i)=>!selectedTiles.includes(i)&&c===currentWord().word[pos].toUpperCase()));
check();nextWord();assert.equal(state.syncQueue.length,1);assert.equal(state.syncQueue[0].results[0].wordId,'a'.repeat(32));assert(!JSON.stringify(state).includes(cloud.key));
let backup=validateBackup(JSON.parse(JSON.stringify(state)));assert.equal(backup.syncQueue.length,1);assert.deepEqual(backup.sets.at(-1).remote,downloaded[0].remote);assert.equal(backup.players[1].stats[w.id].stars,1);
assert.equal(first.history.length,0);showParent();historyView();$('resetStats').onclick();assert.equal(player().history.length,0);assert.equal(first.stats[id].correct,2);assert.equal(state.syncQueue.length,0);
assert(!validEndpoint('https://evil.example/macros/s/test/exec'));assert(validEndpoint(cloud.url));
const link='#room=example.'+src+'.'+'b'.repeat(64);
assert(!parseRoom(link+'x'));assert(!parseRoom('#room=https://evil.'+src+'.'+'b'.repeat(64)));
cloud=null;storeInvite(link);showHome();await syncRoom();assert(!cloud);
navigator.onLine=true;callCloud=async c=>{assert.equal(c.url,'https://script.google.com/macros/s/example/exec');return data};
await syncRoom();assert.equal(cloud.sendScores,false);assert.equal(readInvite(),'');assert.equal(active().name,'Pilot');
cloud.sendScores=true;storeInvite(link);await syncRoom();assert(cloud.sendScores);
data.sets[0].name='Updated';await syncRoom(true);assert.equal(active().name,'Updated');
console.log('PASS room invite, offline retry, consent, refresh');
console.log('PASS learning, migration, adaptive fill, anonymous queue, backup, isolation');
process.exit()
})().catch(e=>{console.error(e);process.exit(1)})
`);
