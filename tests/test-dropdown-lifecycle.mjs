import fs from 'node:fs';import assert from 'node:assert/strict';import {JSDOM} from 'jsdom';
const code=fs.readFileSync(new URL('../autofill.js',import.meta.url),'utf8');
for(const mode of ['commit','no-commit','stuck','rollback','aria-only']){
 const dom=new JSDOM('<label>民族<input readonly role="combobox" aria-controls="p1" id="eth"></label><label>政治面貌<input readonly role="combobox" aria-controls="p2" id="pol"></label><div id="p1" role="listbox" hidden><div role="option">汉族</div></div><div id="p2" role="listbox" hidden><div role="option">群众</div></div>',{runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,d=w.document;w.CSS={escape:String};let secondOpened=false;
 for(const [id,pop,value] of [['eth','p1','汉族'],['pol','p2','群众']]){
  const el=d.getElementById(id),popup=d.getElementById(pop);
  el.addEventListener('click',()=>{popup.hidden=false;if(id==='pol')secondOpened=true;});
  popup.firstElementChild.addEventListener('click',()=>{if(mode==='commit'){w.setTimeout(()=>{el.value=value;popup.hidden=true;},80);}else if(mode==='rollback'){el.value=value;popup.hidden=true;w.setTimeout(()=>el.value='',80);}else if(mode==='aria-only'){popup.firstElementChild.setAttribute('aria-selected','true');popup.hidden=true;}else if(mode==='no-commit')popup.hidden=true;});
 }
 w.__RESUME_PULSE_PROFILE__={ethnicity:'汉族',politicalStatus:'群众'};const stats=await w.eval(code);
 if(mode==='commit'){assert.equal(stats.filled,2);assert.equal(stats.dropdownBlocked,0);}
 else {assert.equal(stats.filled,0);assert.equal(d.querySelector('#eth').style.outline,'');}
 if(mode==='stuck'){assert.equal(secondOpened,false);assert.equal(stats.dropdownBlocked,1);}
 w.close();
}
console.log('Dropdown lifecycle: delayed commit verified, ignored click rejected, unclosed popup stops following dropdowns');

const bare=new JSDOM('<div role="combobox" aria-controls="menu">请选择政治面貌</div><div role="listbox" id="menu" hidden><div role="option">团员</div></div><div role="combobox" aria-label="民族">满族</div><label>工作描述<textarea></textarea></label><label>实习描述<textarea></textarea></label>',{runScripts:'outside-only',pretendToBeVisual:true}).window;
bare.CSS={escape:String};
const [politics,ethnicity]=bare.document.querySelectorAll('[role=combobox]');
const menu=bare.document.getElementById('menu');
let opened=0;
politics.onclick=()=>{menu.hidden=false;};
ethnicity.onclick=()=>opened++;
menu.firstChild.onclick=()=>{politics.textContent='请选择政治面貌团员';menu.hidden=true;};
bare.__RESUME_PULSE_PROFILE__={politicalStatus:'共青团员',ethnicity:'汉族',workExperience:[{detail:'甲'},{detail:'乙'}]};
await bare.eval(code);
assert.equal(politics.textContent,'请选择政治面貌团员');
assert.equal(opened,0);
assert.deepEqual([...bare.document.querySelectorAll('textarea')].map(el=>el.value),['甲','乙']);
bare.close();
