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

const rowSac=(id,label,control='<uni-input><input placeholder="请输入内容"></uni-input>')=>`<uni-view class="form-item" id="${id}"><uni-view class="custom_itemLabel"><span class="labelTxt">${label}*</span></uni-view>${control}<span class="ka_field">0/50</span></uni-view>`;
const sacWindow=new JSDOM(rowSac('name','姓名')+rowSac('mobile','手机号码')+rowSac('abc','电子邮箱')+rowSac('emergency_contact','紧急联系人')+rowSac('emergency_telephone','联系方式')+rowSac('otp','短信验证码')+rowSac('sex','性别','<uni-radio-group><uni-label class="my_radioBox"><uni-radio></uni-radio>女</uni-label></uni-radio-group>')+rowSac('nation','民族','<div class="uni-select"><div class="uni-select__input-box"><span class="uni-select__input-text uni-select__input-placeholder">请选择</span></div><div hidden class="uni-select__selector"><div class="uni-select__selector-item">汉族</div></div></div>'),{url:'https://sac2027campus.zhaopin.com/zk/',runScripts:'outside-only',pretendToBeVisual:true}).window;
const findSac=q=>sacWindow.document.querySelector(q);
sacWindow.CSS={escape:String};
findSac('uni-radio').onclick=e=>e.target.setAttribute('aria-checked','true');
findSac('.uni-select__input-box').onclick=()=>findSac('.uni-select__selector').hidden=false;
findSac('.uni-select__selector-item').onclick=()=>{
 const display=findSac('.uni-select__input-text');
 display.classList.remove('uni-select__input-placeholder');display.textContent='汉族';
 findSac('.uni-select__selector').hidden=true;
};
sacWindow.__RESUME_PULSE_PROFILE__={name:'本人',phone:'111',email:'a@example.org',gender:'女',emergencyName:'联系人',emergencyPhone:'222',ethnicity:'汉族'};
await sacWindow.eval(code);
assert.deepEqual([...sacWindow.document.querySelectorAll('input')].map(e=>e.value),['本人','111','a@example.org','联系人','222','']);
assert.equal(findSac('uni-radio').getAttribute('aria-checked'),'true');
assert.equal(findSac('.uni-select__input-text').textContent,'汉族');
sacWindow.close();
