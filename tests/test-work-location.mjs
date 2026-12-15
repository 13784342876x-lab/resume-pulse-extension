import fs from 'node:fs';import assert from 'node:assert/strict';import {JSDOM} from 'jsdom';
const code=fs.readFileSync(new URL('../autofill.js',import.meta.url),'utf8');
const dom=new JSDOM('<div role="dialog"><label>工作单位名称<input id="company"></label><label>职位<input id="role"></label><label>省（地区）<input id="province"></label><label>城市<input id="city"></label><label>所属行业<input id="industry"></label></div>',{runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window,d=w.document;w.CSS={escape:String};const p={nativePlace:'山西省',currentResidence:'上海市',workExperience:[{company:'示例公司',role:'实习生',location:'北京市海淀区',industry:'信息技术服务'}]};
const run=async()=>{w.__RESUME_PULSE_PROFILE__=p;w.__RESUME_PULSE_OPTIONS__={overwrite:true};await w.eval(code);};
await run();assert.equal(d.querySelector('#province').value,'北京市');assert.equal(d.querySelector('#city').value,'北京市');assert.equal(d.querySelector('#industry').value,'信息技术服务');
p.workExperience[0].location='江苏省苏州市工业园区';await run();assert.equal(d.querySelector('#province').value,'江苏省');assert.equal(d.querySelector('#city').value,'苏州市');
p.workExperience[0].location='';p.workExperience[0].industry='';d.querySelector('#province').value='';d.querySelector('#city').value='';d.querySelector('#industry').value='';await run();assert.equal(d.querySelector('#province').value,'');assert.equal(d.querySelector('#city').value,'');assert.equal(d.querySelector('#industry').value,'');
console.log('Work province/city/industry: municipality, province-city and missing data isolation passed');w.close();

const dropdown=values=>`<select><option value="">请选择</option>${values.map(v=>`<option>${v}</option>`).join('')}</select>`;
const rows=['籍贯','出生地','高考生源地','户口所在地'].map(title=>`<div><span>${title}*</span><div>${dropdown(['河北','江苏省','北京市'])}${dropdown(['石家庄市','南京市','北京市'])}</div></div>`).join('');
const page=new JSDOM(`<form>${rows}<label>户籍类型${dropdown(['北京市常住户口','非北京市常住户口'])}</label><label>户籍地址<input></label></form>`,{runScripts:'outside-only',pretendToBeVisual:true}).window;
page.CSS={escape:String};
page.__RESUME_PULSE_PROFILE__={nativePlace:'河北省石家庄市某区',birthPlace:'江苏南京',studentOrigin:'北京市',hukouLocation:'河北省石家庄市',hukouType:'非北京市常住户口',hukouAddress:'示例详细地址'};
await page.eval(code);
assert.deepEqual([...page.document.querySelectorAll('select,input')].map(item=>item.value),['河北','石家庄市','江苏省','南京市','北京市','北京市','河北','石家庄市','非北京市常住户口','示例详细地址']);
page.close();
