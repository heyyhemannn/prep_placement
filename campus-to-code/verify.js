import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { plan, resources, roles, strands } from './plan.js';
import { quizFor, telugu } from './practice.js';

assert.equal(plan.length,90);
assert.equal(plan[0].date,'2026-12-15');
assert.equal(plan.at(-1).date,'2027-03-14');
assert.equal(new Set(plan.map(d=>d.date)).size,90);
assert.deepEqual(plan.filter(d=>d.event==='College MUN').map(d=>d.date),['2026-12-18','2026-12-19']);
assert.equal(plan.find(d=>d.date==='2027-01-02').minutes,0);
assert.equal(plan.filter(d=>d.event==='Annual fest').length,6);
assert.equal(plan.find(d=>d.date==='2027-01-07').event,'IIITH internship');
assert(roles.length>=6);
for (const [track,{items}] of Object.entries(strands)) {
  items.forEach((item,i)=>{
    for (const value of Object.values(item)) assert(value?.length,track+' '+i);
    for (const [label,url] of resources(track,i)) {
      assert(label && new URL(url).protocol==='https:');
    }
  });
  if(telugu[track]) assert.equal(telugu[track].length,items.length);
}
for (const day of plan) {
  assert(day.task && day.englishTask && strands.technical.items[day.tech]);
  for (const round of [0,1,2,3,4,5,6,7,8]) {
    for(const {question,answer,choices,explanation} of quizFor(day,round)) {
      assert(question && explanation && choices.includes(answer));
      assert.equal(new Set(choices).size,4);
    }
  }
}
const manifest = JSON.parse(await readFile(new URL('./manifest.webmanifest',import.meta.url),'utf8'));
for (const icon of manifest.icons) {
  const png = await readFile(new URL(icon.src,import.meta.url));
  assert.equal(png.readUInt32BE(16),Number(icon.sizes.split('x')[0]));
}
console.log('Verified calendar, event dates, lesson content, resource URLs, quiz choices and install icons.');

const {labs, partsFor}=await import('./labs.js');
for (const lab of labs) {
  const parts=partsFor(lab);
  assert.equal(parts.length,5,lab[0]);
  assert(parts.every(part=>!part.includes('[[')),lab[0]);
}
for (const [track,group] of Object.entries(strands)) {
  group.items.forEach((_,i)=>{
    const links=resources(track,i);
    assert(links.some(([,url])=>url.includes('youtube.com/watch?v=')));
    assert(links.every(([,url])=>!url.includes('results?')));
  });
}
assert.equal(new Set(plan.map(d=>d.tech)).size,strands.technical.items.length);
console.log('All topics have direct videos and all guided labs have two expressions.');

const {capture,combine,applyEntries}=await import('./sync.js');
const original={scores:{quiz:2},completed:{},notes:{day1:'first'}};
const base=capture(original,{},1);
const phone=capture({...original,completed:{today:true},scores:{quiz:3}},base,2);
const laptop=capture({...original,notes:{day1:'second'}},base,3);
const merged=combine(phone,laptop);
assert.deepEqual(merged,combine(laptop,phone));
assert.deepEqual(merged,combine(merged,phone));
const result={scores:{}};
applyEntries(result,merged);
assert.equal(result.xp,30);
assert.equal(result.notes.day1,'second');
assert.equal(result.completed.today,true);
assert.equal(combine(merged,capture({...original,completed:{today:false}},phone,4))['completed/today'].value,false);
console.log('Offline merge, retry, revision and score checks passed.');
