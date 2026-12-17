(async()=>{
  const p=window.__RESUME_PULSE_PROFILE__||{};
  delete window.__RESUME_PULSE_PROFILE__;
  const options=window.__RESUME_PULSE_OPTIONS__||{};delete window.__RESUME_PULSE_OPTIONS__;
  const overwrite=Boolean(options.overwrite);
  const lists={education:p.education||[],workExperience:p.workExperience||[],campusExperience:p.campusExperience||[],projects:p.projects||[],languages:p.languages||[],awards:p.awards||[],competitions:p.competitions||[],certificates:p.certificates||[],publications:p.publications||[],family:p.family||[]};
  const compact=value=>String(value||"").toLowerCase().replace(/四/g,"4").replace(/六/g,"6").replace(/八/g,"8").replace(/[\s_\-:：/（）()【】\[\].·*]/g,"");
  const textOf=node=>String(node?.innerText||node?.textContent||"").trim();
  const labelText=node=>{
    if(!node)return '';
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:item=>item.nodeType===1&&item.matches('input,select,textarea,[role="listbox"],button,script,style')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    let output='',count=0,item;while((item=walker.nextNode())&&++count<=160&&output.length<240)if(item.nodeType===3)output+=' '+item.textContent;
    return output.trim();
  };
  const precedingHeading=el=>{
    let node=el;
    for(let depth=0;node&&depth<5;depth++,node=node.parentElement){
      let previous=node.previousElementSibling;
      for(let i=0;previous&&i<4;i++,previous=previous.previousElementSibling){
        if(previous.querySelector?.('input,select,textarea'))continue;
        if(/^(父亲|母亲|配偶|家庭关系)$/.test(textOf(previous)))return textOf(previous);
        const heading=previous.matches?.("h1,h2,h3,h4,h5,legend,.title,[class*='title'],[class*='Title']")?previous:previous.querySelector?.("h1,h2,h3,h4,h5,legend,.title,[class*='title'],[class*='Title']");
        if(heading&&textOf(heading))return textOf(heading);
      }
    }
    return "";
  };
  const sac=location.hostname==='sac2027campus.zhaopin.com';
  const sacLabel=el=>{
    const row=el.closest('.form-item');
    if(!row)return '';
    const label=row.querySelector('.custom_itemLabel .labelTxt,.labelTxt');
    return label?.closest('.form-item')===row?compact(textOf(label)):'';
  };
  const localLabel=el=>{
    if(sac&&sacLabel(el))return sacLabel(el);
    const declared=el.getAttribute('cname');
    if(declared)return compact(declared);
    const definition=el.closest('dd')?.previousElementSibling;
    if(definition?.tagName==='DT')return compact(labelText(definition));
    if(el.type==='radio'){
      const cell=el.closest('td,th'),group=el.closest('.form-item,.field,.ant-form-item,.el-form-item');
      if(cell?.previousElementSibling)return compact(labelText(cell.previousElementSibling));
      if(group)return compact(labelText(group));
    }
    const explicit=[...(el.labels||[])].map(labelText).join(' ')||labelText(el.closest('label'))||el.getAttribute('aria-label')||el.getAttribute('data-label');
    if(explicit)return compact(explicit);
    const cell=el.closest('td,th');
    const table=cell?.closest('table');
    const header=table?.tHead?.rows[table.tHead.rows.length-1];
    if(header&&cell.parentElement.cells.length===header.cells.length&&[...header.cells].every(item=>item.colSpan===1&&item.rowSpan===1)){
      const heading=compact(labelText(header.cells[cell.cellIndex]));if(heading)return heading;
    }
    if(cell?.previousElementSibling&&!cell.previousElementSibling.querySelector('input,select,textarea')){
      const previousLabel=compact(labelText(cell.previousElementSibling));
      if(previousLabel&&!/^\d+$/.test(previousLabel))return previousLabel;
    }
    const component=el.closest('hc-form-component');
    if(component){const fieldLabel=component.querySelector('label');if(fieldLabel&&labelText(fieldLabel))return compact(labelText(fieldLabel));}
    const group=el.closest('.form-item,.field,.ant-form-item,.el-form-item,.layui-form-item');
    if(group){
      const gText=compact(labelText(group));
      // 整组文本里含多个不同字段的强特征词 → 是多列/嵌套结构，不能当成本字段标签
      const strongCount=[/紧急联系人/,/出生日期|出生年月/,/身份证/,/毕业院校|学校名称/,/手机号码|手机号/,/电子邮箱|邮箱/,/政治面貌/,/婚姻状况/,/性别/].filter(re=>re.test(gText)).length;
      if(gText.length<=30&&strongCount<=1)return gText;
    }
    // Unbound labels often sit above several layout wrappers. Only accept a
    // direct label in the nearest single-field container, never a whole row.
    for(let node=el.parentElement,depth=0;node&&depth<5;node=node.parentElement,depth++){
      const labels=[...node.children].filter(child=>child.matches('label')&&!child.htmlFor&&!child.contains(el));
      const controls=[...node.querySelectorAll('input:not([type="hidden"]),select,textarea')];
      if(labels.length===1&&controls.length===1&&controls[0]===el){
        const value=compact(labelText(labels[0]));if(value)return value;
      }
      if(controls.length>1)break;
    }
    const hint=compact(el.placeholder||'').replace(/^请输入|^请选择|^选择/,'');
    if(hint.length>=2&&hint.length<=24&&!/^(输入|选择|yyyy|说明)/i.test(hint))return hint;
    // sibling 兜底只在“单一标签 + 单一控件”的干净结构里可靠。
    // 若父容器内有多个并列文本兄弟（如同一行多列 “手机号码 电子邮箱 input”），
    // 取紧邻文本会把相邻列当成标签而串位，此时宁可不取。
    const parent=el.parentElement;
    const textSiblings=parent?[...parent.children].filter(child=>child!==el&&!child.matches('input,select,textarea,button,label')&&!child.querySelector?.('input,select,textarea')&&textOf(child)):[];
    if(textSiblings.length>1)return '';
    for(const sibling of [el.previousElementSibling,el.parentElement?.previousElementSibling]){
      if(sibling&&!sibling.matches('input,select,textarea')&&!sibling.querySelector('input,select,textarea')&&textOf(sibling).length<100){const value=compact(labelText(sibling));if(value)return value;}
    }
    return '';
  };
  const fieldContext=el=>{
    const direct=localLabel(el);
    if(direct)return compact(direct+' '+precedingHeading(el));
    const labels=(el.labels?[...el.labels].map(labelText).join(" "):"")||labelText(el.closest('label'));
    const byFor=el.id?textOf(document.querySelector(`label[for="${CSS.escape(el.id)}"]`)):"";
    const row=el.closest("tr"),cell=el.closest("td,th");
    const rowChildren=row?[...row.children]:[];
    const cells=rowChildren.map(labelText).join(" ");
    const previousCells=cell?rowChildren.slice(0,rowChildren.indexOf(cell)).map(labelText).join(" "):"";
    const previous=labels?" ":[el.previousElementSibling,el.parentElement?.previousElementSibling,cell?.previousElementSibling].map(textOf).join(" ");
    const group=el.closest(".form-item,.field,.ant-form-item,.el-form-item,.layui-form-item,[class*='formItem'],[class*='field'],li,fieldset,dl");
    const groupText=labels||row?"":labelText(group).slice(0,220);
    // Bare ARIA comboboxes carry their label only in their own text ("请选择民族").
    const ownText=isCombo(el)?textOf(el):'';
    return compact([labels,byFor,el.getAttribute("aria-label"),el.getAttribute("data-label"),el.placeholder,el.name,el.id,el.autocomplete,ownText,previousCells,previous,cells,groupText,textOf(el.closest("fieldset")?.querySelector("legend")),precedingHeading(el)].join(" "));
  };
  const at=(key,index,field)=>lists[key]?.[index]?.[field]||"";
  const rules=[
    {id:"beijingHukouNeed",re:/(是否有北京户口落户需求|北京户口.*需求|进京落户.*需求|落户北京)/,get:()=>p.beijingHukouNeed},
    {id:"emergencyPhone",re:/(紧急联系电话|紧急联系方式|紧急联系人手机|紧急联系人电话)/,get:()=>p.emergencyPhone},
    {id:"emergencyRelation",re:/(紧急联系人关系|与紧急联系人关系|紧急联系人.*关系)/,get:()=>p.emergencyRelation},
    {id:"emergencyName",re:/(紧急联系人姓名|紧急联系人$)/,get:()=>p.emergencyName},
    {id:"familyName",re:/(家庭成员\d*|主要亲属\d*|家庭主要成员\d*|亲属\d*).*(姓名|name)/,get:i=>at("family",i,"name")},
    {id:"familyRelation",re:/(与本人关系|成员关系|亲属关系|亲属称谓|家庭成员\d*称谓)/,get:i=>at("family",i,"relation")},
    {id:"familyBirthday",re:/(家庭成员|主要亲属|家庭主要成员|亲属).*(出生|生日)/,get:i=>at("family",i,"birthday")},
    {id:"familyAge",re:/(家庭成员|主要亲属|家庭主要成员|亲属).*年龄/,get:i=>at("family",i,"age")},
    {id:"familyPolitical",re:/(家庭成员|主要亲属|家庭主要成员|亲属).*政治面貌/,get:i=>at("family",i,"politicalStatus")},
    {id:"familyUnit",re:/(家庭成员|主要亲属|家庭主要成员|亲属).*(工作单位|单位名称)/,get:i=>at("family",i,"workUnit")},
    {id:"familyPosition",re:/(家庭成员|主要亲属|家庭主要成员|亲属).*(职务|职业)/,get:i=>at("family",i,"position")},
    {id:"familyPhone",re:/(家庭成员|主要亲属|家庭主要成员|亲属).*(电话|手机|联系方式)/,get:i=>at("family",i,"phone")},
    {id:"email",re:/(电子邮件|电子邮箱|邮箱|email|mailbox)/,get:()=>p.email},
    {id:"phone",re:/(手机号码|手机|联系电话|手机号|mobile|phone|tel)/,get:()=>p.phone},
    {id:"wechat",re:/(微信号|微信账号|wechat|weixin)/,get:()=>p.wechat},
    {id:"website",re:/(个人主页|个人网站|作品集|portfolio|homepage|website|github|blog)/,get:()=>p.website},
    {id:"idNumber",re:/(身份证号码|身份证号|证件号码|证件号|idnumber|identitynumber)/,get:()=>p.idNumber},
    {id:"idType",re:/(证件类型|证件类别|idtype)/,get:()=>p.idType},
    {id:"formerName",re:/(曾用名|原名|formername)/,get:()=>p.formerName},
    {id:"ethnicity",re:/(民族|ethnicity|ethnicgroup)/,get:()=>p.ethnicity},
    {id:"nationality",re:/(国籍|nationality|citizenship)/,get:()=>p.nationality},
    {id:"politicalDate",re:/(入党时间|入团时间|加入党派时间|政治面貌取得时间)/,get:()=>p.politicalDate},
    {id:"politicalStatus",re:/(政治面貌|党派|政治身份|politicalstatus)/,get:()=>p.politicalStatus},
    {id:"height",re:/(身高|height)/,get:()=>p.height},{id:"weight",re:/(体重|weight)/,get:()=>p.weight},
    {id:"maritalStatus",re:/(婚姻状况|婚姻状态|婚否|maritalstatus)/,get:()=>p.maritalStatus},
    {id:"healthStatus",re:/(健康状况|健康状态|身体状况|healthstatus)/,get:()=>p.healthStatus},
    {id:"birthPlace",re:/(出生地|出生所在地|出生地点|birthplace)/,get:()=>p.birthPlace},
    {id:"householdType",re:/(户口性质|户籍性质|户口类别|householdtype)/,get:()=>p.householdType},
    {id:"hukouType",re:/户籍类型|户口类型/,get:()=>p.hukouType},
    {id:"hukouAddress",re:/户[籍口](?:详细)?地址/,get:()=>p.hukouAddress},
    {id:"hukouLocation",re:/(户口所在地|户籍所在地)/,get:()=>p.hukouLocation},
    {id:"nativePlace",re:/(籍贯|祖籍|nativeplace)/,get:()=>p.nativePlace},
    {id:"studentOrigin",re:/(生源所在地|生源地|studentorigin)/,get:()=>p.studentOrigin},
    {id:"archiveLocation",re:/(档案所在地|档案保管地|人事档案|archivelocation)/,get:()=>p.archiveLocation},
    {id:"candidateType",re:/(人员类别|人员类型|考生类别|毕业生类别|candidatetype)/,get:()=>p.candidateType},
    {id:"communicationAddress",re:/(通信地址|通讯地址|邮寄地址|联系地址|correspondenceaddress|mailingaddress)/,get:()=>p.currentResidence||p.communicationAddress},
    {id:"currentResidence",re:/(常住地址|目前居住地|现居住地|现居地|居住地址|当前住址|currentresidence)/,get:()=>p.currentResidence||p.communicationAddress},
    {id:"postalCode",re:/(邮政编码|邮编|zipcode|postalcode)/,get:()=>p.postalCode},
    {id:"eduSchoolCity",re:/(学校所在城市|学校城市|院校所在地|院校所在城市)/,get:i=>at("education",i,"schoolCity")},
    {id:"eduSchoolType",re:/(学校类型|院校类型|院校类别)/,get:i=>at("education",i,"schoolType")},
    {id:"eduStatus",re:/(学历状态|教育经历.*状态|完成状态|在读状态)/,get:i=>at("education",i,"educationStatus")},
    {id:"eduFaculty",re:/(院系名称|所在院系|学院名称|院系)/,get:i=>at("education",i,"faculty")},
    {id:"eduMajorCategory",re:/(专业类别|专业大类|学科门类)/,get:i=>at("education",i,"majorCategory")},
    {id:"eduDuration",re:/(学制年|学制（年）|学制\(年\)|在校年数|学制)/,get:i=>at("education",i,"duration")},
    {id:"eduAdmissionType",re:/(招生类别|招生类型|入学方式)/,get:i=>at("education",i,"admissionType")},
    {id:"eduGpa",re:/(成绩绩点|平均绩点|绩点|gpa)/,get:i=>at("education",i,"gpa")},
    {id:"eduRank",re:/(专业排名|成绩排名|排名百分比)/,get:i=>at("education",i,"majorRank")},
    {id:"eduJoint",re:/(是否联合培养|联合培养)/,get:i=>at("education",i,"jointTraining")},
    {id:"eduSchool",re:/(毕业院校|学校名称|院校名称|就读学校|学校|university|college|school)/,get:i=>at("education",i,"school")},
    {id:"eduLevel",re:/(最高学历|学历层次|学历|educationlevel)/,get:i=>at("education",i,"level")},
    {id:"eduDegree",re:/(学位名称|所获学位|学位|degree)/,get:i=>at("education",i,"degree")},
    {id:"eduMajor",re:/(专业名称|所学专业|主修专业|专业|major)/,get:i=>at("education",i,"major")},
    {id:"eduStart",re:/(教育开始|入学时间|入学日期|就读开始|edustart)/,get:i=>at("education",i,"start")},
    {id:"eduEnd",re:/(教育结束|毕业时间|毕业日期|就读结束|eduend)/,get:i=>at("education",i,"end")},
    {id:"studyForm",re:/(学习形式|学习方式|教育方式|培养方式|是否全日制|studyform)/,get:i=>at("education",i,"studyForm")},
    {id:"educationType",re:/(学历性质|教育类型|educationtype)/,get:i=>at("education",i,"educationType")},
    {id:"languageName",re:/(外语|语言).*(语种|名称)|语种/,get:i=>at("languages",i,"name")},
    {id:"languageLevel",re:/(外语|语言).*(等级|级别|水平)|外语能力/,get:i=>at("languages",i,"level")},
    {id:"languageCertificate",re:/(外语|语言).*(证书|考试)/,get:i=>at("languages",i,"certificate")},
    {id:"languageScore",re:/(外语|语言).*(成绩|分数)/,get:i=>at("languages",i,"score")},
    {id:"workCompany",re:/(工作|实习|任职|就业).*(公司名称|单位名称|工作单位|实习单位)/,get:i=>at("workExperience",i,"company")},
    {id:"workRole",re:/(工作|实习|任职|就业).*(岗位|职位|职务)/,get:i=>at("workExperience",i,"role")},
    {id:"workStart",re:/(工作|实习|任职).*(开始时间|起始时间|入职时间)/,get:i=>at("workExperience",i,"start")},
    {id:"workEnd",re:/(工作|实习|任职).*(结束时间|截止时间|离职时间)/,get:i=>at("workExperience",i,"end")},
    {id:"campusOrganization",re:/(校园经历|校内经历|学生工作).*(组织名称|单位名称|学校名称|社团名称|组织)/,get:i=>at("campusExperience",i,"organization")},
    {id:"campusRole",re:/(校园经历|校内经历|学生工作).*(职务|角色|职位)/,get:i=>at("campusExperience",i,"role")},
    {id:"campusStart",re:/(校园经历|校内经历|学生工作).*(开始时间|起始时间)/,get:i=>at("campusExperience",i,"start")},
    {id:"campusEnd",re:/(校园经历|校内经历|学生工作).*(结束时间|截止时间)/,get:i=>at("campusExperience",i,"end")},
    {id:"campusDetail",re:/(校园经历|校内经历|学生工作).*(经历描述|工作内容|主要职责|成果)/,get:i=>at("campusExperience",i,"detail")},
    {id:"projectName",re:/(项目经历|项目经验).*(项目名称|项目名|名称)/,get:i=>at("projects",i,"name")},
    {id:"projectRole",re:/(项目经历|项目经验).*(项目角色|担任角色|职务|职责)/,get:i=>at("projects",i,"role")},
    {id:"projectStart",re:/(项目经历|项目经验).*(开始时间|起始时间)/,get:i=>at("projects",i,"start")},
    {id:"projectEnd",re:/(项目经历|项目经验).*(结束时间|截止时间)/,get:i=>at("projects",i,"end")},
    {id:"projectDetail",re:/(项目经历|项目经验).*(项目描述|主要内容|项目内容|项目成果)/,get:i=>at("projects",i,"detail")},
    {id:"awardName",re:/(奖惩名称|奖励名称|奖项名称|荣誉名称|处分名称)/,get:i=>at("awards",i,"name")},
    {id:"awardType",re:/(奖惩类型|奖励处分类型)/,get:i=>at("awards",i,"type")},
    {id:"awardLevel",re:/(奖惩级别|奖励级别|荣誉级别)/,get:i=>at("awards",i,"level")},
    {id:"awardDate",re:/(获奖时间|奖励时间|处分时间|奖惩时间)/,get:i=>at("awards",i,"date")},
    {id:"awardIssuer",re:/(授予单位|颁奖单位|处分单位)/,get:i=>at("awards",i,"issuer")},
    {id:"competitionName",re:/(竞赛名称|比赛名称|大赛名称)/,get:i=>at("competitions",i,"name")},
    {id:"competitionAward",re:/(竞赛奖项|比赛奖项|获奖情况|获奖名次)/,get:i=>at("competitions",i,"award")},
    {id:"competitionLevel",re:/(竞赛级别|比赛级别)/,get:i=>at("competitions",i,"level")},
    {id:"competitionDate",re:/(参赛时间|竞赛时间|比赛时间)/,get:i=>at("competitions",i,"date")},
    {id:"certificateName",re:/(证书名称|资格名称|职业资格|技能证书)/,get:i=>at("certificates",i,"name")},
    {id:"certificateLevel",re:/(证书等级|考试成绩|资格等级)/,get:i=>at("certificates",i,"level")},
    {id:"certificateNumber",re:/(证书编号|资格证号)/,get:i=>at("certificates",i,"number")},
    {id:"certificateDate",re:/(证书取得时间|发证时间|取证时间)/,get:i=>at("certificates",i,"date")},
    {id:"publicationTitle",re:/(论文题目|专著名称|成果名称|论文名称)/,get:i=>at("publications",i,"title")},
    {id:"publicationType",re:/(成果类型|论文类型|著作类型)/,get:i=>at("publications",i,"type")},
    {id:"publicationVenue",re:/(期刊名称|出版社|发表刊物|授权单位)/,get:i=>at("publications",i,"venue")},
    {id:"publicationRank",re:/(作者排序|作者位次|署名顺序)/,get:i=>at("publications",i,"authorRank")},
    {id:"publicationDate",re:/(发表时间|出版时间|授权时间)/,get:i=>at("publications",i,"date")},
    {id:"personalReport",re:/(个人情况报告|个人事项报告|本人情况报告)/,get:()=>p.personalReport},
    {id:"abilityStatement",re:/(请说明本人的能力|本人能力|能力说明|胜任能力)/,get:()=>p.abilityStatement},
    {id:"jobSeekingMethod",re:/(谋职方式|应聘渠道|招聘渠道|获知渠道|招聘信息来源)/,get:()=>p.jobSeekingMethod},
    {id:'acceptTransfer',re:/是否.*(服从|愿意).*调剂/,get:()=>p.acceptTransfer},
    {id:'overseasStudent',re:/是否.*境外留学/,get:()=>p.overseasStudent},
    {id:'hasGraduationCertificate',re:/是否.*(取得|获得).*毕业证/,get:()=>p.hasGraduationCertificate},
    {id:"specialNotes",re:/(特别提示说明|特殊情况说明|其他需要说明|补充说明)/,get:()=>p.specialNotes},
    {id:"employmentStatus",re:/(就业状态|工作状态|目前状态|在职状态|employmentstatus)/,get:()=>p.employmentStatus},
    {id:"summary",re:/(个人优势|自我评价|个人简介|自我介绍|个人总结|summary|profile|aboutme)/,get:()=>p.summary},
    {id:"birthday",re:/(出生日期|生日|出生年月|dateofbirth|birthday|dob)/,get:()=>p.birthday},
    {id:"gender",re:/(性别|gender|sex)/,get:()=>p.gender},
    {id:"name",re:/(中文姓名|真实姓名|应聘者姓名|候选人姓名|本人姓名|姓名|fullname|candidatename|applicantname)/,get:()=>p.name}
  ];
  const custom=(p.customFields||[]).filter(x=>compact(x.label).length>=2&&x.value);
  // Keep the record choice across button clicks, including editors reused for the next member.
  const familyKey=JSON.stringify([p.name,lists.family]);
  const familyState=window.__RESUME_PULSE_FAMILY_STATE__?.key===familyKey?window.__RESUME_PULSE_FAMILY_STATE__:{key:familyKey,next:0,groups:new WeakMap()};
  window.__RESUME_PULSE_FAMILY_STATE__=familyState;
  const familyAssignments=new WeakMap();
  let labelCache=new WeakMap(),controlCache=new WeakMap();
  const cachedControls=(node,kind,build)=>{let entry=controlCache.get(node);if(!entry){entry={};controlCache.set(node,entry);}return entry[kind]||(entry[kind]=build());};
  const familyFields=[[/与本人关系|成员关系|亲属关系|称谓|^关系$/,"relation"],[/姓名|name/i,"name"],[/年龄/,"age"],[/出生|生日/,"birthday"],[/政治面貌|政治身份/,"politicalStatus"],[/工作单位.*职务|单位及职务/,"unitAndPosition"],[/工作单位|单位名称/,"workUnit"],[/职务|职业/,"position"],[/电话|手机|联系方式/,"phone"],[/居住.*国家|居住国/,"residenceCountry"],[/备注/,"notes"]];
  const labelOnly=el=>{if(labelCache.has(el))return labelCache.get(el);const value=localLabel(el);labelCache.set(el,value);return value;};
  // A single Hotjob form can contain the entire resume. Stop at shared
  // ancestors instead of borrowing the identity of a neighbouring card.
  const mixedSections=(node,el)=> {
    const section=el.closest('section,fieldset,[role="group"]');
    return section && node!==section && node.contains(section) &&
      [...node.querySelectorAll('section,fieldset,[role="group"]')].some(other=>
        !other.contains(el)&&!section.contains(other)&&other.querySelector('input,select,textarea'));
  };
  const familyEditorHit=(text,el)=>{
    const label=labelOnly(el);
    // Modern forms use nested divs rather than a form/table. Find the smallest
    // member card with its own relationship and name, excluding sidebar text.
    const controlsIn=node=>cachedControls(node,'family',()=>[...node.querySelectorAll('input,select,textarea,[role="combobox"],.el-select,.ant-select')].filter(item=>!item.disabled&&item.type!=='hidden'&&visible(item)&&!(item.closest(comboSelector)&&item.closest(comboSelector)!==item)));
    const fieldOf=item=>familyFields.find(([pattern])=>pattern.test(labelOnly(item)))?.[1];
    let group=null;
    for(let node=el.parentElement;node&&node!==document.body;node=node.parentElement){
      const items=controlsIn(node),names=items.filter(item=>fieldOf(item)==='name');
      if(mixedSections(node,el)||items.some(item=>/身份证号码|婚姻状况|毕业院校|学校名称|项目名称|最高学历/.test(labelOnly(item))))return null;
      if(names.length===1&&items.some(item=>fieldOf(item)==='relation')){group=node;break;}
    }
    group ||= el.closest('[role="dialog"],dialog,fieldset,form,table')||el.parentElement;
    const structural=controlsIn(group).some(item=>fieldOf(item)==='relation');
    if(!structural&&!/(家庭|亲属|社会关系)/.test(text+textOf(group?.querySelector('legend,h1,h2,h3'))+precedingHeading(group)))return null;
    const field=fieldOf(el);if(!field)return {id:'familyUnknown',value:''};
    const role=familyRoleHit(label);if(role)return role;
    if(roleAliases.some(([,pattern])=>pattern.test(label)))return {id:'familyMissingRole',value:''};
    if(!familyAssignments.has(group)){
      const controls=controlsIn(group);
      const identity=controls.filter(item=>['name','relation'].includes(familyFields.find(([pattern])=>pattern.test(labelOnly(item)))?.[1]));
      // Repeated rows remain handled by the ordinary per-field counters.
      if(identity.filter(item=>fieldOf(item)==='name').length>1)return {id:'familyAmbiguous',value:''};
      const previous=familyState.groups.get(group);
      const hasIdentity=identity.some(item=>!empty(item));
      const relation=identity.find(item=>fieldOf(item)==='relation'&&!empty(item));
      const read=item=>compact(item.tagName==='SELECT'?textOf(item.selectedOptions[0]):isCombo(item)?comboValue(item):item.value);
      const candidates=lists.family.map((member,index)=>({member,index})).filter(({member})=>relation?read(relation)===compact(member.relation):identity.some(item=>fieldOf(item)==='name'&&!empty(item)&&read(item)===compact(member.name)));
      const matched=candidates.length===1?candidates[0].index:-1;
      const explicit=Number.isInteger(options.familyIndex)&&options.familyIndex>=0&&options.familyIndex<lists.family.length?options.familyIndex:null;
      // A selected relationship is authoritative, even if a stale name belongs
      // to the applicant. Unknown/duplicate relationships must never fall back.
      const index=relation?matched:explicit!==null?explicit:matched>=0?matched:previous&&hasIdentity?previous.index:hasIdentity?-1:familyState.next;
      familyAssignments.set(group,{index,controls});
    }
    const assignment=familyAssignments.get(group),member=lists.family[assignment.index];
    return {id:`familyEditor:${field}`,value:member?(field==='age'?ageOf(member):field==='unitAndPosition'?[member.workUnit,member.position].filter(Boolean).join(' / '):member[field]):'',familyGroup:group,familyIndex:assignment.index};
  };
  const ageOf=member=>{if(member?.age)return member.age;const parts=dateParts(member?.birthday||'');if(!parts)return '';const now=new Date(),{year,month,day}=parts;if(!day&&now.getMonth()+1===month)return '';const age=now.getFullYear()-year-(now.getMonth()+1<month||(now.getMonth()+1===month&&now.getDate()<day)?1:0);return age>=0&&age<=120?String(age):'';};
  const roleAliases=[
    ["父亲",/(父亲|爸爸)/],["母亲",/(母亲|妈妈)/],["配偶",/(配偶)/],["丈夫",/(丈夫|先生)/],["妻子",/(妻子|太太)/],["儿子",/(儿子)/],["女儿",/(女儿)/],["兄弟",/(兄弟|哥哥|弟弟)/],["姐妹",/(姐妹|姐姐|妹妹)/],["祖父",/(祖父|爷爷)/],["祖母",/(祖母|奶奶)/],["外祖父",/(外祖父|外公)/],["外祖母",/(外祖母|外婆)/]
  ];
  const familyRoleHit=text=>{const alias=roleAliases.find(([,pattern])=>pattern.test(text));if(!alias)return null;const member=lists.family.find(item=>item.relation===alias[0]||roleAliases.find(entry=>entry[0]===alias[0])?.[1].test(item.relation||""));if(!member)return null;const fields=[[/姓名|name/,"name"],[/年龄/,"age"],[/出生|生日/,"birthday"],[/政治面貌|政治身份/,"politicalStatus"],[/工作单位|单位名称/,"workUnit"],[/职务|职业/,"position"],[/电话|手机|联系方式/,"phone"],[/与本人关系|成员关系|称谓/,"relation"]];const hit=fields.find(([pattern])=>pattern.test(text));if(!hit)return null;return{id:`family:${alias[0]}:${hit[1]}`,value:hit[1]==="age"?ageOf(member):member[hit[1]]};};
  const languageRowHit=(text,el)=>{if(el?.tagName!=="SELECT"||!/(英语能力|外语能力)/.test(text))return null;const row=el.closest("tr,.form-item,.field,.ant-form-item,.el-form-item,.layui-form-item,li,fieldset,dl")||el.parentElement;const selects=[...row.querySelectorAll("select")].filter(visible);if(selects.length<2)return null;const index=selects.indexOf(el);if(index<0)return null;const language=lists.languages.find(item=>/英语|english/i.test(item.name||""))||lists.languages[0];if(!language)return null;const optionText=selects.map(select=>[...select.options].map(option=>textOf(option)).join(" ")).join(" ");if(index===0&&/(CET|大学英语|托福|雅思|英语专业)/i.test(optionText))return{id:"languageCertificate",value:language.certificate};if(index===1)return{id:"languageScore",value:language.score||language.level};return null;};
  // Bind a whole education/work card to one record, not one counter per label.
  const recordKey=JSON.stringify([p.name,lists.education,lists.workExperience,lists.campusExperience,lists.projects,lists.certificates,lists.publications]);
  const records=window.__RESUME_PULSE_RECORDS__?.key===recordKey?window.__RESUME_PULSE_RECORDS__:{key:recordKey,education:{next:0,groups:new WeakMap()},workExperience:{next:0,groups:new WeakMap()},projects:{next:0,groups:new WeakMap()}};
  window.__RESUME_PULSE_RECORDS__=records;
  records.certificates||={next:0,groups:new WeakMap()};
  records.publications||={next:0,groups:new WeakMap()};
  lists.patents=lists.publications.filter(item=>item.type==='专利');
  records.patents||={next:0,groups:new WeakMap()};
  records.campusExperience||={next:0,groups:new WeakMap()};
  const assigned=new WeakMap();
  const mappings={
    patents:[[/专利名称/,'title'],[/专利类别|专利类型/,'patentType'],[/专利状态/,'patentStatus'],[/专利号|申请号/,'identifier'],[/申请日期|申请时间/,'applicationDate'],[/个人排序|发明人排序|作者排序/,'authorRank'],[/授权国家/,'grantCountry'],[/所有者|专利权人/,'owner'],[/申请人/,'applicant'],[/授权日期|授权时间/,'date'],[/保护期限/,'protectionYears'],[/授权机构/,'venue']],
    campusExperience:[[/职务|职位|角色|岗位/,'role'],[/组织|社团|单位名称/,'organization'],[/开始|起始/,'start'],[/结束|截止/,'end'],[/校园经历信息|校内经历信息|经历描述|职责|工作内容|成果/,'detail']],
    projects:[[/项目名称|项目名|项目标题/,'name'],[/项目职责|具体职责|承担.*工作|负责.*工作/,'responsibilities'],[/项目角色|担任.*角色|担任.*职务|项目职务/,'role'],[/所在单位|所属单位|所属公司|单位名称/,'organization'],[/团队规模|团队人数|项目人数/,'teamSize'],[/开始|起始|启动/,'start'],[/结束|截止|完成时间/,'end'],[/项目介绍|项目描述|项目概况|项目内容|项目成果|背景意义/,'detail']],
    workExperience:[[/单位性质|公司性质|企业性质/,'companyType'],[/工作性质|任职性质/,'workType'],[/单位名称|公司名称|企业名称|实习单位|工作单位/,'company'],[/职位|岗位|职务/,'role'],[/开始|起始|入职/,'start'],[/结束|截止|离职/,'end'],[/工作内容|工作描述|主要职责|工作业绩|主要工作|成果/,'detail'],[/工作地区|工作地点|工作城市/,'location'],[/补充说明|备注/,'notes']],
    education:[[/是否.*该段学历/,'hasEducation'],[/专升本/,'upgraded'],[/双学位/,'dualDegree'],[/学生干部/,'studentLeader'],[/专业分类|专业类别|学科门类/,'majorCategory'],[/学校名称|毕业院校|就读学校|学校$/,'school'],[/学历|学历层次/,'level'],[/学位/,'degree'],[/专业/,'major'],[/院系|学院名称/,'faculty'],[/入学|开始|起始/,'start'],[/毕业时间|毕业日期|结束|截止/,'end'],[/全日制|教育方式|学习形式/,'studyForm'],[/统招|招生类别|招生类型/,'admissionType'],[/gpa|绩点|成绩/,'gpa'],[/学制/,'duration']]
  };
  mappings.education.unshift([/学位证书.*号|学位证.*号/,'degreeCertificateNumber'],[/学历证书.*号|毕业证.*号/,'educationCertificateNumber'],[/绩点制|绩点满分|gpa满分/,'gpaScale'],[/研究方向|研究课题|研究.*课题/,'researchTopic'],[/学历形式/,'studyForm'],[/院校中文名称/,'school']);
  mappings.certificates=[[/证书名称/,'name'],[/证书编号/,'number'],[/获取时间|取得时间|取证时间/,'date'],[/颁证机构|颁发机构/,'issuer']];
  mappings.projects.unshift([/主要职责|职责描述/,'responsibilities']);
  mappings.projects.unshift([/项目中职责/,'responsibilities'],[/项目成果/,'outcomes']);
  mappings.publications=[[/论文.*名称|论文题目|成果名称/,'title'],[/研究方向/,'researchDirection'],[/发表状态/,'publicationStatus'],[/所属教育|所属学历/,'educationLevel'],[/作者排序|作者位次|署名顺序/,'authorRank'],[/发表数量/,'publicationCount'],[/年度.*期次|年.*期号/,'yearIssue'],[/核心期刊|收录机构/,'indexingOrganization'],[/发布时间|发表时间|出版时间/,'date'],[/期刊名称|发表刊物|出版社/,'venue']];
  mappings.education.unshift([/是否为?第一学历/,'isFirst'],[/是否为?最高学历/,'isHighest'],[/是否全日制/,'isFullTime'],[/是否统招/,'isUnified'],[/学习方式/,'studyForm']);
  mappings.publications.unshift([/^名称(?:请输入)?$/,'title'],[/作者顺序/,'authorRank'],[/所属期刊/,'venue']);
  mappings.education.unshift([/毕业.*时间|肄业.*时间/,'end'],[/重点院校类型/,'schoolType'],[/标准专业名称/,'major']);
  mappings.education.unshift([/(学校|院校).*(英文|英语)|english.*school/,'schoolEnglish'],[/主修课程|主要课程|所学课程/,'majorCourses'],[/排名.*总人数|专业总人数/,'majorRankTotal'],[/排名.*名次/,'majorRankPosition'],[/专业排名|成绩排名/,'majorRank']);
  const educationField=(el,label)=>{
    label=label.replace(/^最高学历/, '');
    if(/专业代码|专业编码/.test(label))return 'majorCode';
    if(/受教育类型/.test(label))return 'educationType';
    if(/(?:学校|院校)(?:所在城市|城市|所在地|所在地区|地址)/.test(label))return 'schoolCity';
    if(/是否.*学生.*职务/.test(label))return 'hasStudentRole';
    if(/学生.*级别/.test(label))return 'studentRoleLevel';
    if(/学生.*职务|学生.*岗位/.test(label))return 'studentRole';
    if(/学历状态/.test(label))return 'educationStatus';
    if(/毕.*业日期/.test(label))return 'end';
    if(/是否全日制/.test(label))return 'isFullTime';
    if(/专业课程|主修.*课程/.test(label))return 'majorCourses';
    if(/学校校区|院校校区|毕业校区/.test(label))return 'schoolCampus';
    if(/学历开始时间/.test(label))return 'start';
    if(/学分绩点满分/.test(label))return 'gpaScale';
    if(/年级排名/.test(label))return 'gradeRank';
    if(/院校类型/.test(label))return 'institutionType';
    if(/学习形式|学习方式/.test(label))return 'studyForm';
    if(/毕业时间/.test(label))return 'end';
    if(/毕业学校|其他学校|院校名称/.test(label))return 'school';
    let field=mappings.education.find(([pattern])=>pattern.test(label))?.[1];
    if(field==='gpa'||field==='majorRank'){
      const row=el.closest('.el-form-item,.ant-form-item,.form-item,.field,label,td')||el.parentElement;
      const parts=[...row.querySelectorAll('input:not([type="radio"]):not([type="checkbox"]):not([type="hidden"])')].filter(visible);
      if(parts.length===2&&parts.includes(el))field=field==='gpa'?(parts.indexOf(el)===0?'gpa':'gpaScale'):(parts.indexOf(el)===0?'majorRankPosition':'majorRankTotal');
    }
    return field;
  };
  const educationValue=(record,field)=>{
    if(!record)return '';
    if(field==='educationType')return record.educationType||(record.studyForm==='全日制'&&record.admissionType==='统招'?'全日制统分统招':'');
    if(['studentRole','studentRoleLevel'].includes(field)&&record.hasStudentRole!=='是')return '';
    if(field==='gpaScale')return record.gpaScale||(record.gpa&&Number(record.gpa)<=4?'4':'');
    if(field==='isFullTime')return record.studyForm?record.studyForm==='全日制'?'是':'否':'';
    if(field==='isUnified')return record.admissionType?record.admissionType==='统招'?'是':'否':'';
    if(field==='isHighest'||field==='isFirst'){
      const selected=lists.education.filter(item=>item[field]==='是');
      return selected.length===1?(selected[0]===record?'是':'否'):'';
    }
    return record[field];
  };
  familyFields.unshift([/工作部门|所在部门|所属部门|部门/,'department'],[/职位|岗位/,'position'],[/地址|住址/,'address']);
  // Interpret responsibility/outcome phrases only inside a bound work record.
  // A generic “成果” must not borrow employment text in an academic/project form.
  const workNarrative=/(?:工作|实习|任职|岗位|实践).*(?:职责|描述|内容|成果|业绩|贡献|成就)|主要职责|职责描述|负责事项|工作内容描述|实习描述|工作内容及业绩/;
  mappings.workExperience.unshift([workNarrative,'detail']);
  mappings.workExperience.unshift([/所属行业|所处行业|行业类别|行业名称|^行业$/,'industry'],[/国家地区|工作国家|^国家$/,'country'],[/省地区|省份|工作省|^省$/,'province'],[/工作城市|所在城市|^城市|请输入城市/,'city']);
  const recordHit=el=>{
    const local=item=>compact(labelOnly(item)+' '+(item.placeholder||'')+' '+(item.getAttribute('aria-label')||'')).replace(/项目[／]?科研(?=名称|介绍|起止时间)/g,'项目');
    const controls=node=>cachedControls(node,'record',()=>[...node.querySelectorAll('input,select,textarea')].filter(item=>item.type!=='hidden'&&visible(item)));
    let group=null,kind=null;
    for(let node=el.parentElement;node&&node!==document.body;node=node.parentElement){
      if(mixedSections(node,el))break;
      const items=controls(node),labels=items.map(local);
      if(labels.some(t=>/身份证号码|婚姻状况/.test(t)))break;
      if(labels.filter(t=>/^名称(?:请输入)?$/.test(t)).length===1&&labels.some(t=>/发布时间/.test(t))&&/论文|专著/.test(precedingHeading(node)||precedingHeading(el))){group=node;kind='publications';break;}
      if(labels.filter(t=>/项目描述|项目介绍/.test(t)).length===1&&labels.some(t=>/项目中职责|项目职责/.test(t))){group=node;kind='projects';break;}
      if(labels.filter(t=>/专利名称/.test(t)).length===1&&labels.some(t=>/专利类别|专利类型|专利状态|专利号/.test(t))){group=node;kind='patents';break;}
      const campusRoles=labels.filter(t=>/校内.*(?:职务|职位|角色|岗位)|校园.*(?:职务|职位|角色|岗位)/.test(t));
      if(campusRoles.length===1&&labels.some(t=>/校园经历信息|校内经历信息|经历描述|开始时间|结束时间/.test(t))){group=node;kind='campusExperience';break;}
      if(labels.some(t=>/与本人关系|亲属关系/.test(t)))return null;
      const schools=labels.filter(t=>/学校名称|院校名称|毕业院校|毕业学校|就读学校/.test(t)&&!/(^其他|英文|英语|english|校区)/i.test(t)).length;
      const companies=labels.filter(t=>/单位名称|公司名称|企业名称|实习单位|工作单位/.test(t)&&!/证明人|推荐人|联系人/.test(t)).length;
      const projects=labels.filter(t=>/项目名称|项目名|项目标题/.test(t)).length;
      if(labels.filter(t=>/论文.*名称|论文题目|成果名称/.test(t)).length===1&&labels.some(t=>/作者排序|发表状态|研究方向/.test(t))){group=node;kind='publications';break;}
      if(labels.filter(t=>/证书名称/.test(t)).length===1&&labels.some(t=>/证书编号|颁证机构|颁发机构|获取时间/.test(t))){group=node;kind='certificates';break;}
      if(projects===1&&labels.some(t=>/项目角色|从事角色|项目职责|主要工作|主要职责|职责描述|项目介绍|项目描述|团队规模|所在单位及职务承担角色/.test(t))){group=node;kind='projects';break;}
      if(schools===1&&labels.some(t=>/学历|专业/.test(t))){group=node;kind='education';break;}
      if(items.length>=2&&companies===1&&labels.some(t=>/职位|岗位|职务/.test(t)||workNarrative.test(t))){group=node;kind='workExperience';break;}
    }
    if(!group)return null;
    const items=controls(group),label=local(el);
    if(kind==='workExperience'&&/证明人|推荐人|联系人/.test(label))return {id:'workReferenceUnbound',value:''};
    if(!['education','campusExperience'].includes(kind)&&/学生.*(职务|岗位|级别)/.test(label))return {id:'studentRoleUnbound',value:''};
    let field=kind==='education'?educationField(el,label):mappings[kind].find(([pattern])=>pattern.test(label))?.[1];
    if(kind==='projects'&&/从事角色/.test(label))field='role';
    if(kind==='projects'&&/起止时间/.test(label)&&items.filter(item=>/起止时间/.test(local(item))).length===1&&el.matches('input[type="text"],input:not([type]),textarea')&&!isCombo(el))field='projectPeriod';
    if(kind==='projects'&&/主要工作/.test(label))field='responsibilities';
    if(kind==='projects'&&/所在单位及职务承担角色/.test(label))field='organizationAndRole';
    if(kind==='workExperience'&&/实习单位部门及职位/.test(label))field='companyDepartmentRole';
    if(/^(说明|说明请输入)$/.test(label))field='detail';
    if(kind==='workExperience'&&(/所在部门|所属部门|任职部门|部门名称/.test(label)||labelOnly(el)==='部门'))field='department';
    if(field==='gpa'&&!/gpa|绩点/.test(label))return {id:'ambiguousScore',value:''};
    if(!field&&/就读年月|在校时间|起止时间|在职时间/.test(label)){
      const row=el.closest('.el-form-item,.ant-form-item,.form-item,label')||el.parentElement;
      const dates=controls(row);field=dates.length===2?(dates.indexOf(el)===0?'start':'end'):null;
    }
    if(!field)return null;
    if(!assigned.has(group)){
      const state=records[kind],identityField=kind==='campusExperience'?'role':['publications','patents'].includes(kind)?'title':kind==='education'?'school':kind==='projects'||kind==='certificates'?'name':'company';
      const identity=items.find(item=>(kind==='education'?educationField(item,local(item)):mappings[kind].find(([pattern])=>pattern.test(local(item)))?.[1])===identityField&&!/^其他/.test(local(item))&&!(kind==='workExperience'&&/证明人|推荐人|联系人/.test(local(item))));
      const read=item=>item.tagName==='SELECT'?textOf(item.selectedOptions[0]):isCombo(item)?comboValue(item):item.value;
      const rawIdentity=identity&&!empty(identity)?compact(read(identity)):'';
      const identityValue=kind==='education'&&/^(其他|其它)$/.test(rawIdentity)?'':rawIdentity;
      const levelControl=kind==='education'?items.find(item=>mappings[kind].find(([pattern])=>pattern.test(local(item)))?.[1]==='level'):null;
      const levelValue=levelControl&&!empty(levelControl)?compact(read(levelControl)):'';
      const canonicalLevel=value=>compact(value).replace(/硕士研究生/g,'硕士').replace(/博士研究生/g,'博士').replace(/大学本科/g,'本科');
      const matches=lists[kind].map((record,index)=>({record,index})).filter(({record})=>(identityValue||levelValue)&&(!identityValue||compact(record[identityField])===identityValue)&&(!levelValue||canonicalLevel(record.level)===canonicalLevel(levelValue)));
      const previous=state.groups.get(group);
      const nonempty=Boolean(identityValue);
      const requested=kind==='workExperience'&&Number.isInteger(options.workIndex)&&options.workIndex>=0?options.workIndex:null;
      // Saved cards are not inputs. After a reload the in-memory cursor is lost,
      // so inspect nearby read-only cards before choosing a new work record.
      const saved=new Set();
      if(kind==='workExperience'&&!identityValue){
        let budget=12;
        for(let node=group,depth=0;node&&node!==document.body&&depth<3;node=node.parentElement,depth++){
          for(let sibling=node.previousElementSibling;sibling&&budget>0;sibling=sibling.previousElementSibling){
            budget--;
            if(sibling.querySelector('input,select,textarea'))continue;
            const text=compact(labelText(sibling));
            const candidates=lists[kind].map((record,i)=>({record,i})).filter(({record})=>
              record.company&&record.role&&text.includes(compact(record.company))&&text.includes(compact(record.role)));
            if(candidates.length===1)saved.add(candidates[0].i);
          }
        }
      }
      let next=state.next;
      while(saved.has(next))next++;
      const index=requested!==null?requested:matches.length===1?matches[0].index:previous&&nonempty?previous.index:identityValue||levelValue?-1:next;
      assigned.set(group,index);
      if(index>=0&&lists[kind][index])state.next=Math.max(state.next,index+1);
    }
    const index=assigned.get(group),record=lists[kind][index];
    if(!record)return {id:'recordMissing',value:''};
    let value=kind==='education'?educationValue(record,field):record[field];
    if(field==='projectPeriod')value=record.start&&record.end?[record.start,record.end].join(' 至 '):'';
    if(field==='organizationAndRole')value=[record.organization,record.role].filter(Boolean).join(' / ');
    if(field==='companyDepartmentRole')value=[record.company,record.department,record.role].filter(Boolean).join(' / ');
    if(kind==='workExperience'&&!value&&['province','city'].includes(field)){
      const location=String(record.location||'').replace(/[\s/]+/g,'');
      const municipality=location.match(/^(北京市|天津市|上海市|重庆市)/)?.[1];
      const province=municipality||location.match(/^(.+?(?:省|自治区|特别行政区))/)?.[1]||'';
      const remainder=province?location.slice(province.length):location;
      value=field==='province'?province:municipality||remainder.match(/^(.+?(?:市|自治州|地区|盟))/)?.[1]||'';
    }
    if(field==='majorCategory')value=isCombo(el)&&el.closest('.el-cascader')?record.majorCategoryPath||value:value||record.majorCategoryPath;
    if(field==='workType')value=value||(record.type==='实习'?'实习':'');
    // Persist the selection across clicks, including a reused cleared editor.
    records[kind].groups.set(group,{index});
    return {id:`record:${kind}:${field}`,value};
  };
  const places={籍贯:'nativePlace',出生地:'birthPlace',高考生源地:'studentOrigin',生源地:'studentOrigin',户口所在地:'hukouLocation',户籍所在地:'hukouLocation'};
  const placePart=(raw,index)=>{
    const value=String(raw||'').replace(/[\s/、,-]/g,'');
    const direct=value.match(/^(北京|上海|天津|重庆)市?/);
    if(direct)return direct[1]+'市';
    const province=value.match(/^(内蒙古|广西|宁夏|新疆|西藏|河北|山西|辽宁|吉林|黑龙江|江苏|浙江|安徽|福建|江西|山东|河南|湖北|湖南|广东|海南|四川|贵州|云南|陕西|甘肃|青海|台湾)(?:省|壮族自治区|回族自治区|维吾尔自治区|自治区)?/);
    if(!province)return '';
    const city=value.slice(province[0].length);
    return index?(city.match(/^.+?(?:市|自治州|地区|盟)/)?.[0]||city):province[0];
  };
  const locationHit=el=>{
    if(el.tagName!=='SELECT'&&!isCombo(el))return null;
    for(let row=el.parentElement;row&&row!==document.body;row=row.parentElement){
      const controls=cachedControls(row,'places',()=>eligible.filter(item=>row.contains(item)));
      if(controls.length>2)break;
      if(controls.length!==2||!controls.every(item=>item.tagName==='SELECT'||isCombo(item)))continue;
      const titles=compact(textOf(row)).match(/籍贯|出生地|高考生源地|生源地|户口所在地|户籍所在地/g);
      const title=titles?.length===1&&compact(textOf(row)).startsWith(titles[0])?titles[0]:null;
      if(!title||row.querySelectorAll('label').length>1)continue;
      const id=places[title];
      return {id,value:placePart(p[id],controls.indexOf(el))};
    }
    return null;
  };
  const resolve=(text,counters,el)=>{
    if(sac){
      const row=el.closest('.form-item'),label=sacLabel(el);
      if(row){
        if(el.closest('.uni-select--disabled,.uni-easyinput__content.is-disabled,.table-item,.search-lists')||row.querySelector('uni-radio-group')&&el.tagName!=='UNI-RADIO-GROUP')return null;
        if(/验证码|短信|密码|搜索/.test(label+(el.placeholder||''))||el.closest('.search-field,.code_formItem'))return null;
        const keys=new Map([['name','name'],['mobile','phone'],['email','email'],['sex','gender'],['emergency_contact','emergencyName'],['emergency_telephone','emergencyPhone']]);
        const id=keys.get(row.id);
        if(id)return {id,value:p[id]};
        if(label){
          text=label;
          if(!/家庭|亲属|家属|证明人|父亲|母亲|配偶|学校|专业|项目|工作单位/.test(label)){
            const rule=rules.find(item=>item.re.test(label));
            if(rule&&['name','email','phone','gender','ethnicity','nationality','politicalStatus','birthday','maritalStatus','idNumber','emergencyName','emergencyPhone','emergencyRelation','height','weight'].includes(rule.id))return {id:rule.id,value:p[rule.id]};
          }
        }
      }
    }
    const skillLabel=localLabel(el);
    if(/技能名称|技能掌握程度|使用时间总计/.test(skillLabel)){
      let card=null;
      for(let node=el.parentElement;node&&node!==document.body;node=node.parentElement){
        const controls=[...node.querySelectorAll('input,select,textarea')].filter(item=>item.type!=='hidden'&&visible(item));
        if(controls.some(item=>/技能掌握程度/.test(localLabel(item)))&&controls.filter(item=>/技能名称/.test(localLabel(item))).length===1){card=node;break;}
      }
      if(card){
        const names=[...document.querySelectorAll('input,textarea')].filter(item=>visible(item)&&/技能名称/.test(localLabel(item)));
        const name=card.querySelector('input,textarea');
        const record=(p.professionalSkills||[])[names.indexOf(name)];
        const field=/技能名称/.test(skillLabel)?'name':/掌握程度/.test(skillLabel)?'level':'duration';
        return {id:'professionalSkill',value:record?.[field]||''};
      }
    }
    // Railway ability cards reuse identical field names across three categories.
    // Resolve the whole card before generic language-level/certificate rules.
    const ability=el.closest('.Foreign_table');
    if(ability&&ability.querySelector('[name="skilltype"]')){
      const type=ability.querySelector('[name="skilltype"]').value;
      const languageCertificate=item=>/英语|外语|雅思|托福|cet|ielts|toefl/i.test(item.name||'');
      const computerCertificate=item=>/计算机|软件|程序|网络工程|信息系统|软考/i.test(item.name||'');
      const candidates=lists.certificates.filter(item=>type==='1'?languageCertificate(item):type==='2'?computerCertificate(item):!languageCertificate(item)&&!computerCertificate(item));
      const cards=[...document.querySelectorAll('.Foreign_table')].filter(card=>card.querySelector('[name="skilltype"]')?.value===type);
      const index=cards.indexOf(ability);
      const record=candidates[index];
      const language=type==='1'?lists.languages[index]:null;
      const field={skillname:'name',examname:'name',idenorg:'issuer',score:'level',credno:'number',gaintime:'date'}[el.name];
      let value=record?.[field]||'';
      if(type==='1'&&el.name==='skillname')value=language?.name||'';
      if(type==='1'&&el.name==='examname')value=language?.certificate||record?.name||'';
      if(type==='1'&&el.name==='score')value=language?.score||record?.level||'';
      return {id:'railwayAbility',value};
    }
    const fieldLabel=localLabel(el),heading=compact(precedingHeading(el));
    const personalLabel=fieldLabel||compact(el.placeholder).replace(/^请(?:填写|输入|选择)/,'');
    if(!/家属|家庭|亲属/.test(heading)){
      const location=locationHit(el);
      if(location)return location;
    }
    const personalField={...places,户籍地址:'hukouAddress',户口地址:'hukouAddress',户籍类型:'hukouType',户口类型:'hukouType',人事档案存放单位全称:'archiveOrganization',是否接受岗位调剂:'acceptTransfer'}[personalLabel];
    if(personalField&&!/家属|家庭|亲属/.test(heading))return {id:personalField,value:p[personalField]||''};
    const absentKind=/配偶/.test(fieldLabel)?'spouse':/子女|子\/女/.test(fieldLabel)?'children':null;
    if(absentKind){
      const members=lists.family.filter(item=>(absentKind==='spouse'?/配偶|丈夫|妻子/:/子女|儿子|女儿/).test(item.relation||''));
      const absent=p[absentKind==='spouse'?'hasSpouse':'hasChildren']==='否';
      if(absent&&!members.length)return {id:'familyExplicitNone',value:/若没有.*(?:填写|选择).*无/.test(el.placeholder||'')?'无':''};
      if(!members.length)return {id:'familyAbsenceUnknown',value:''};
    }
    if(/是否有.*技能证书/.test(fieldLabel))return {id:'hasProfessionalCertificates',value:p.hasProfessionalCertificates||''};
    const emergencyHint=compact([el.getAttribute('aria-label'),el.placeholder,fieldLabel].filter(Boolean).join(' ')).replace(/[\u200b-\u200f\ufeff]/g,'');
    if(/紧急联系人.*关系|与.*紧急联系人.*关系/.test(emergencyHint))return {id:'emergencyRelation',value:p.emergencyRelation||''};
    if(/是否有.*(学术成果|论文发表)/.test(fieldLabel))return {id:'hasAcademicResults',value:p.hasAcademicResults||''};
    // Emergency contacts are a separate person; missing data must remain blank.
    if(/紧急联系/.test(fieldLabel)||/紧急联系/.test(heading)){
      const field=/电话|手机|联系方式/.test(fieldLabel)?'emergencyPhone':/关系/.test(fieldLabel)?'emergencyRelation':/姓名|联系人/.test(fieldLabel)?'emergencyName':null;
      if(field)return {id:field,value:p[field]||''};
    }
    const familyHeading=/^(父亲|母亲|配偶)$/.test(heading)?heading:null;
    if(familyHeading){
      const member=lists.family.find(item=>compact(item.relation)===familyHeading);
      const field=familyFields.find(([pattern])=>pattern.test(fieldLabel))?.[1];
      return {id:'familyHeading',value:member&&field?(field==='age'?ageOf(member):field==='unitAndPosition'?[member.workUnit,member.position].filter(Boolean).join(' / '):member[field]):''};
    }
    // Never fall through from a certificate number to a degree/education label.
    if(/(学位|学历|毕业).*证.*(号|编码)/.test(fieldLabel))return recordHit(el)||{id:'educationCertificateMissing',value:''};
    const editorHit=familyEditorHit(text,el);if(editorHit)return editorHit;
    if(/部门/.test(fieldLabel)){
      const relation=roleAliases.find(([,pattern])=>pattern.test(fieldLabel));
      if(relation){const member=lists.family.find(item=>item.relation===relation[0]);return {id:'familyDepartment',value:member?.department||''};}
    }
    const roleHit=familyRoleHit(labelOnly(el));if(roleHit)return roleHit;
    if(/^年龄$/.test(fieldLabel))return {id:'age',value:ageOf(p)};
    // Explicit education level outranks array order and any school field.
    const scopedLabel=compact(fieldLabel+' '+(el.getAttribute('aria-label')||'')+' '+(el.placeholder||''));
    if(/第一学历|最高学历|最高学位/.test(scopedLabel)&&!/是否/.test(scopedLabel)){
      const first=/第一学历/.test(fieldLabel);
      const marked=lists.education.filter(item=>item[first?'isFirst':'isHighest']==='是');
      const rank=item=>/博士/.test(item.level)?6:/硕士/.test(item.level)?5:/本科/.test(item.level)?4:/大专|专科/.test(item.level)?3:/高中|中专/.test(item.level)?2:0;
      const best=Math.max(0,...lists.education.map(rank));
      const candidates=first?marked:marked.length?marked:lists.education.filter(item=>best>0&&rank(item)===best);
      // Parse only the local suffix, not repeated placeholder/ARIA phrases.
      const suffix=fieldLabel.replace(/^(第一学历|最高学历|最高学位)/,'');
      const field=/^最高学位$/.test(fieldLabel)?'degree':suffix?educationField(el,suffix):'level';
      return {id:'highestEducationScoped',value:candidates.length===1?educationValue(candidates[0],field):''};
    }
    const level=(scopedLabel.match(/(?:^|请选择|请输入)(博士|硕士|本科|大专|专科|高中)/)||heading.match(/^(博士|硕士|本科|大专|专科|高中)(?:$|.*教育)/))?.[1];
    if(level){
      const candidates=lists.education.filter(item=>new RegExp(level==='大专'||level==='专科'?'大专|专科':level).test(item.level||''));
      let field=educationField(el,fieldLabel);
      if(/学习方式/.test(fieldLabel))field='studyForm';
      if(/海外留学/.test(fieldLabel))field='overseas';
      return {id:'educationLevelScoped',value:candidates.length===1&&field?educationValue(candidates[0],field):''};
    }
    const own=compact(labelOnly(el)+' '+(el.placeholder||'')+' '+(el.getAttribute('aria-label')||''));
    const languageContext=own+' '+compact(precedingHeading(el));
    // Language scores must never fall through to GPA or general certificates.
    if(!/gpa|绩点/.test(own)&&/成绩|分数|得分|score/.test(own)&&/英语|外语|语言|cet|雅思|托福|ielts|toefl/i.test(languageContext)){
      const exam=languageContext.match(/cet[46]|雅思|托福|ielts|toefl/i)?.[0];
      const candidates=lists.languages.filter(item=>exam?compact(item.certificate).includes(exam)||(/雅思|ielts/.test(exam)&&/雅思|ielts/.test(compact(item.certificate)))||(/托福|toefl/.test(exam)&&/托福|toefl/.test(compact(item.certificate))):/英语/.test(languageContext)?/英语|english/i.test(item.name||''):true);
      return {id:'languageScore',value:candidates.length===1?candidates[0].score:''};
    }
    const languageHit=languageRowHit(text,el);if(languageHit)return languageHit;
    const record=recordHit(el);if(record)return record;
    if(/专业代码|专业编码/.test(fieldLabel))return {id:'unboundMajorCode',value:''};
    // Never use per-field array counters for an unbound work description.
    // Only an explicit record selection or a sole record is unambiguous.
    if(workNarrative.test(own)&&!/校园|校内|学生|项目|证明人|推荐人|联系人/.test(own+' '+heading)){
      // 未绑定的独立描述框：按出现顺序依次消费工作记录，不再因为“多段+未选”而全部留空。
      // 单条记录时直接取第一条；显式选择 workIndex 时优先遵从用户选择。
      let index=Number.isInteger(options.workIndex)&&options.workIndex>=0?options.workIndex:-1;
      if(index<0){
        if(lists.workExperience.length===1)index=0;
        else{
          const fields=eligible.filter(item=>workNarrative.test(labelOnly(item)||item.placeholder||''));
          if(fields.length===lists.workExperience.length)index=fields.indexOf(el);

        }
      }
      return {id:'workNarrativeScoped',value:lists.workExperience[index]?.detail||''};
    }
    if(/专利|授权国家|保护期限/.test(fieldLabel))return {id:'patentUnbound',value:''};
    if(/校内.*(?:职务|职位|岗位)|校园经历信息|校内经历信息/.test(fieldLabel))return {id:'campusUnbound',value:''};
    if(/学生.*(职务|岗位|级别)/.test(fieldLabel))return {id:'studentRoleUnbound',value:''};
    if(/(学校|院校).*(英文|英语|校区)|主修课程|主要课程|专业课程|专业排名|年级排名|成绩排名|绩点|gpa/i.test(fieldLabel))return {id:'educationUnbound',value:''};
    if(/是否为?最高学历|是否为?第一学历|是否全日制|是否统招/.test(fieldLabel))return {id:'educationBooleanUnbound',value:''};
    const customHit=custom.find(x=>text.includes(compact(x.label)));if(customHit)return{id:`custom:${customHit.label}`,value:customHit.value};
    const direct=localLabel(el);
    const directRule=rules.find(x=>x.re.test(direct));
    let rule=directRule;
    if(!rule){
      // 全文回退：仅当直接标签为空时才启用。若同一上下文里出现多个不同字段的强特征词，
      // 说明这是“同行多列/整组文本”污染，宁可留空也不猜，避免把相邻字段的值串进来。
      const strong=[/紧急联系人/,/出生日期|出生年月/,/身份证/,/毕业院校|学校名称/,/手机号码/,/电子邮箱/,/政治面貌/,/婚姻状况/];
      const distinct=strong.filter(re=>re.test(text)).length;
      rule=distinct>=2?null:rules.find(x=>x.re.test(text)&&!(x.id==='summary'&&!/个人优势|自我评价|个人简介|自我介绍|个人总结|summary|aboutme/.test(direct)));
    }
    if(!rule)return null;
    let index=counters[rule.id]||0;
    if(/Birthday|birthday|Start$|End$|Date$/.test(rule.id)&&el.tagName==='SELECT'){
      const group=el.closest('tr,label,.form-item,.field,.ant-form-item,.el-form-item')||el.parentElement;
      const cache=counters.dateGroups||(counters.dateGroups=new WeakMap());let entry=cache.get(group);if(!entry){entry={};cache.set(group,entry);}if(entry[rule.id]!==undefined)index=entry[rule.id];else{entry[rule.id]=index;counters[rule.id]=index+1;}
    }else counters[rule.id]=index+1;
    return{id:rule.id,value:rule.get(index)};
  };
  const layoutCapable=document.documentElement.getClientRects().length>0;
  const visible=el=>{if(!el||el.closest('[hidden],[aria-hidden="true"]'))return false;for(let node=el;node;node=node.parentElement){const style=getComputedStyle(node);if(style.display==='none'||style.visibility==='hidden')return false;}return !layoutCapable||el.getClientRects().length>0;};
  const comboSelector=(sac?'.form-item .uni-select,':'')+'[role="combobox"],[aria-haspopup="listbox"],.el-select,.ant-select,.el-cascader,.ivu-select,.next-select,.semi-select,.arco-select';
  const isCombo=el=>el.tagName!=='SELECT'&&(el.matches(comboSelector)||Boolean(el.closest(comboSelector)));
  const scan=()=>[...document.querySelectorAll(`input,textarea,select,${comboSelector}`)].filter(el=>!el.disabled&&el.getAttribute('aria-disabled')!=='true'&&(!el.readOnly||isCombo(el))&&el.type!=="hidden"&&!['password','file','submit','button','reset','checkbox','radio'].includes(el.type)&&visible(el)&&!(el.closest(comboSelector)&&el.closest(comboSelector)!==el)&&!(el.matches('[role="combobox"]')&&el.parentElement?.closest('.el-select,.ant-select,.el-cascader')));
  let eligible=scan();
  // Some sites render a bare <div role="combobox"> with the chosen label in its
  // own textContent ("请选择国籍中国"), not in an input or a framework CSS class.
  // Read that text and strip the placeholder prefix so empty()/confirm() stay correct.
  // Baseline = the placeholder text captured on first read ("请选择国籍").
  // After a choice the bare div reads "请选择国籍中国"; removing the baseline
  // prefix yields the real value "中国". Works for any placeholder wording.
  const comboBaselines=new WeakMap();
  const comboTextValue=el=>{
    if(!el.matches('[role="combobox"],[aria-haspopup="listbox"]'))return '';
    let raw=textOf(el);if(!raw)return '';
    const list=el.querySelector('[role="listbox"],[role="dialog"],ul,ol');
    if(list)raw=raw.replace(textOf(list),'');
    raw=raw.trim();
    if(!comboBaselines.has(el))comboBaselines.set(el,raw.match(/^(?:请选择|请选|选择)(?:国籍|民族|政治面貌|婚姻状况|性别|学历|学位|户籍类型)?/)?.[0]||'');
    const base=comboBaselines.get(el);
    if(base&&raw.startsWith(base))return raw.slice(base.length).trim();
    if(/^(?:请选择|请选|选择|select\b)/i.test(raw))return raw.replace(/^(?:请选择|请选|选择|select\b)/i,'').trim();
    return raw;
  };
  const comboValue=el=>{
    if(sac&&el.matches('.uni-select'))return textOf(el.querySelector('.uni-select__input-text:not(.uni-select__input-placeholder)'));
    const selected=el.querySelector('.ant-select-selection-item,.el-select__selected-item:not(.is-placeholder),.el-input__inner,.ivu-select-selected-value,.next-select-values,.semi-select-selection-text,.arco-select-view-value,input');
    const framework=String(el.value||selected?.value||textOf(selected)||'').trim();
    if(framework)return framework;
    // A bare ARIA combobox (no inner input / framework node) keeps its value in
    // plain text. Only fall back to text when there is no input to trust.
    if(!el.querySelector('input'))return comboTextValue(el);
    return '';
  };
  const empty=el=>el.tagName==="SELECT"?(el.value===''||/(请选择|请选|选择|select|--)/i.test(textOf(el.options[el.selectedIndex]))):isCombo(el)?!comboValue(el)||/^(请选择|选择|请选)/.test(comboValue(el)):String(el.value||"").trim()==="";
  const dateParts=value=>{const match=String(value).trim().match(/^(\d{4})[年./-](\d{1,2})(?:[月./-](\d{1,2}))?[日月]?$/);if(!match)return null;const year=Number(match[1]),month=Number(match[2]),day=match[3]?Number(match[3]):null;if(month<1||month>12||day!==null&&(day<1||day>new Date(year,month,0).getDate()))return null;return {year,month,day};};
  const datePartFor=el=>{
    const hint=[el.name,el.id,el.getAttribute('aria-label'),el.placeholder].join(' ').toLowerCase();
    if(el.tagName!=='SELECT'&&/出生日期|出生年月|yyyy.*mm|dateofbirth|birthday/.test(hint))return null;
    if(/year|年份|出生年(?!月)/.test(hint))return 'year';
    if(/month|月份|出生月/.test(hint))return 'month';
    if(/day|日份|出生日(?!期)/.test(hint)&&!/birthday/.test(hint))return 'day';
    if(el.tagName!=='SELECT')return null;
    const labels=[...el.options].map(textOf).filter(text=>!/(选择|--)/.test(text));
    if(labels.some(text=>/^\d{4}年?$/.test(text)))return 'year';
    if(labels.some(text=>/^\d{1,2}月$/.test(text)))return 'month';
    if(labels.some(text=>/^\d{1,2}日$/.test(text)))return 'day';
    const group=el.closest('tr,label,.form-item,.field,.ant-form-item,.el-form-item')||el.parentElement;
    const selects=[...group.querySelectorAll('select')];
    const yearIndex=selects.findIndex(item=>[...item.options].some(option=>/^\d{4}年?$/.test(textOf(option))));
    if(yearIndex>=0)return ['year','month','day'][selects.indexOf(el)-yearIndex]||null;
    return null;
  };
  const optionToken=value=>compact(value).replace(/^(?:\d{2,6})[、：:\s]+/,'').replace(/族$/,'').replace(/^全国普通高等院校(非?全日制)$/,'$1').replace(/^全日制教育$/,'全日制').replace(/^前?(\d+)[%％]$/,'$1');

  // 常见枚举的近义词组：档案值（如“共青团员”）与页面选项（如“团员”）常不同写法。
  // 同义词按“组”匹配，组内任意两个值视为同一选项；optionToken 归一化后再比较。
  const choiceSynonymGroups=[
    ['是','有','需要','需求','具备','yes'],['否','无','没有','不需要','无需','notneed'],
    ['男','男性'],['女','女性'],
    ['未婚'],['已婚'],['离异','离婚'],
    ['汉族','汉'],['共青团员','团员','共青团'],['中共党员','党员'],
    ['民主党派','民主党派人士'],
    ['全日制','全日制统招','统招全日制'],
    ['应届','应届毕业生','应届生'],['往届','往届生'],
    ['中国','中国大陆','中华人民共和国'],
    ['其他','其它']
  ];
  const synonymTokens=value=>{
    const raw=optionToken(value);if(!raw)return [];
    const group=choiceSynonymGroups.find(g=>g.some(x=>optionToken(x)===raw));
    return (group?group:[value]).map(optionToken).filter(Boolean);
  };
  const sameChoice=(actual,value)=>{
    const a=optionToken(actual),v=optionToken(value);if(!a||!v)return false;
    if(a===v)return true;
    if(synonymTokens(value).includes(a))return true;
    if(/^(非|无|不)/.test(a)!==/^(非|无|不)/.test(v))return false;
    if(value===p.hukouType||synonymTokens(value).length>1)return false;
    if(a.includes(v)||v.includes(a))return true;
    return false;
  };
  const matchChoice=(items,value)=>{const target=optionToken(value);if(!target)return null;const valid=items.filter(item=>!item.disabled&&item.getAttribute?.('aria-disabled')!=='true'&&!/(请选择|请选|--)/.test(textOf(item)));const exact=valid.find(item=>optionToken(textOf(item))===target);if(exact)return exact;if(p.hukouType&&value===p.hukouType)return null;const tokens=synonymTokens(value);const synonym=valid.find(item=>tokens.includes(optionToken(textOf(item))));if(synonym)return synonym;if(tokens.length>1)return null;if(/^\d+$/.test(target))return valid.find(item=>/^\d+$/.test(textOf(item))&&Number(textOf(item))===Number(target))||null;const shortened=value=>optionToken(value).replace(/(特别行政区|壮族自治区|回族自治区|维吾尔自治区|自治区|省|市)$/,'');const region=valid.filter(item=>{const label=shortened(textOf(item));return label.length>=2&&target.includes(label);}).sort((a,b)=>textOf(b).length-textOf(a).length);return region[0]||valid.find(item=>{const label=optionToken(textOf(item));return label.length>=2&&(label.includes(target)||target.includes(label));})||null;};

  const selectOption=(el,value)=>{
    if(/^(全日制|非全日制)$/.test(optionToken(value)))return [...el.options].find(option=>!option.disabled&&optionToken(textOf(option))===optionToken(value))||null;
    if(/^(博士|硕士|学士)(学位)?$/.test(String(value)))return [...el.options].find(option=>!option.disabled&&textOf(option).replace(/学位$/,'')===String(value).replace(/学位$/,''))||null;
    const date=dateParts(value);if(date){const part=datePartFor(el);if(!part||date[part]===null)return null;return [...el.options].find(option=>!option.disabled&&/^\d+[年月日]?$/.test(textOf(option))&&Number(textOf(option).replace(/[年月日]/g,''))===date[part])||null;}
    if(/^\d+(\.\d+)?$/.test(String(value))&&/学制/.test(labelOnly(el)))return [...el.options].find(option=>!option.disabled&&textOf(option).replace(/年$/,'')===String(value))||null;
    return matchChoice([...el.options].filter(option=>option.value!==''),value);
  };
  const highlights=window.__RESUME_PULSE_HIGHLIGHTS__||(window.__RESUME_PULSE_HIGHLIGHTS__=new Map());
  const highlight=el=>{
    let entry=highlights.get(el);
    if(!entry){entry={outline:el.style.getPropertyValue('outline'),priority:el.style.getPropertyPriority('outline'),offset:el.style.outlineOffset,shadow:el.style.getPropertyValue('box-shadow'),shadowPriority:el.style.getPropertyPriority('box-shadow')};highlights.set(el,entry);}
    clearTimeout(entry.timer);el.style.outlineOffset='-2px';el.style.setProperty('outline','2px solid #12b879','important');el.style.setProperty('box-shadow','inset 0 0 0 2px #12b879','important');
    entry.timer=setTimeout(()=>{el.style.setProperty('outline',entry.outline,entry.priority);el.style.outlineOffset=entry.offset;el.style.setProperty('box-shadow',entry.shadow,entry.shadowPriority);highlights.delete(el);},12000);
  };
  const setValue=async(el,value)=>{
    if(value===undefined||value===null||String(value).trim()==="")return false;
    // A searchable school/major selector needs a committed option, not text.
    // Unknown custom widgets must remain manual instead of showing fake success.
    if(el.tagName==='INPUT'&&/如果没有合适|请选择.*其他|其他.*填写完整/.test(localLabel(el)))return false;
    if(/出生日期|出生年月|生日/.test(localLabel(el))&&!dateParts(value))return false;
    if(el.tagName==="SELECT"){const option=selectOption(el,value);if(!option)return false;const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value')?.set;setter?setter.call(el,option.value):el.value=option.value;}
    else{let final=String(value).trim();const date=dateParts(final);if(date){const part=datePartFor(el);if(part){if(date[part]===null)return false;final=String(date[part]);}else{if(el.type==='date'&&date.day===null)return false;const separator=/yyyy\/|yyyy\//i.test(el.placeholder||'')?'/':/yyyy\./i.test(el.placeholder||'')?'.':'-';final=[String(date.year),String(date.month).padStart(2,'0'),...(date.day!==null&&el.type!=='month'?[String(date.day).padStart(2,'0')]:[])].join(separator);}}const proto=el.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;const setter=Object.getOwnPropertyDescriptor(proto,"value")?.set;setter?setter.call(el,final):el.value=final;if(el.value!==final)return false;}
    const expected=el.value;
    for(const type of ["input","change","blur"])el.dispatchEvent(new Event(type,{bubbles:true}));
    await pause(0);
    if(!el.isConnected||el.value!==expected)return false;
    highlight(el);return true;
  };
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  let dropdownStuck=0;

  const fillCombo=async(el,value)=>{
    if(!value||dropdownStuck>=1)return false;
    const listSelector=(sac?'.uni-select__selector,':'')+'[role="listbox"],[role="dialog"],.el-select-dropdown,.ant-select-dropdown,.el-cascader__dropdown,.ivu-select-dropdown,.next-overlay-wrapper,.semi-select-option-list,.arco-select-dropdown';
    const before=new Set([...document.querySelectorAll(listSelector)].filter(visible));
    const input=el.matches('input')?el:el.querySelector('input');const original=input?.value||'';let searched=false;
    const trigger=(sac&&el.querySelector('.uni-select__input-box'))||el.querySelector('.ivu-select-selection,.next-select-inner,.ant-select-selector,.arco-select-view')||input||el;
    trigger.dispatchEvent(new MouseEvent('mousedown',{bubbles:true}));trigger.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));trigger.click();let picked=false;
    const used=new Set(),ownedPopups=new Set();let ambiguous=false,lastChoice=null;
    for(let step=0;step<4;step++){
      let choice=null;
      for(let attempt=0;attempt<5&&!choice;attempt++){
        if(attempt)await pause(60);
        const owners=[el,input,el.querySelector('[role="combobox"]')].filter(Boolean);
        const ids=owners.flatMap(node=>[node.getAttribute('aria-controls'),node.getAttribute('aria-owns')]).filter(Boolean).join(' ').split(/\s+/);
        const linked=ids.map(id=>document.getElementById(id)).filter(visible);
        const candidates=[...document.querySelectorAll(listSelector)].filter(node=>visible(node)&&(!before.has(node)||el.contains(node)));

        const roots=candidates.filter(node=>!candidates.some(parent=>parent!==node&&parent.contains(node)));
        let popups=linked.length?linked:roots.length===1?roots:[];
        if(!linked.length&&roots.length>1){
          // Prefer a root whose options actually contain the target value.
          const hits=roots.filter(node=>[...node.querySelectorAll('[role="option"],.el-select-dropdown__item,.ant-select-item-option,.ivu-select-item,.next-menu-item,.semi-select-option,.arco-select-option')].some(o=>sameChoice(textOf(o),value)));
          if(hits.length===1)popups=hits;else{ambiguous=true;roots.forEach(node=>ownedPopups.add(node));break;}
        }
        popups.forEach(node=>ownedPopups.add(node));
        const choices=popups.flatMap(node=>[...node.querySelectorAll((sac?'.uni-select__selector-item:not(:has(.uni-select__selector__disabled)),':'')+'[role="option"],[role="radio"],label:has(input[type="radio"]),.el-select-dropdown__item,.ant-select-item-option,.el-cascader-node,.ivu-select-item,.next-menu-item,.semi-select-option,.arco-select-option')]).filter(node=>visible(node)&&!used.has(node)&&!node.classList.contains('is-disabled')&&!node.classList.contains('ivu-select-item-disabled'));
        choice=/^(全日制|非全日制)$/.test(optionToken(value))?choices.find(item=>item.getAttribute('aria-disabled')!=='true'&&optionToken(textOf(item))===optionToken(value)):/^(博士|硕士|学士)(学位)?$/.test(String(value))?choices.find(item=>item.getAttribute('aria-disabled')!=='true'&&textOf(item).replace(/学位$/,'')===String(value).replace(/学位$/,'')):matchChoice(choices,value);
        if(!choice&&attempt===2&&!searched&&input&&!input.readOnly&&!el.matches('.el-cascader')){
          const query=String(value).match(/^.+?(?:省|自治区|特别行政区)/)?.[0]||String(value);
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,query);input.dispatchEvent(new Event('input',{bubbles:true}));searched=true;
        }
      }
      if(!choice||ambiguous)break;
      used.add(choice);choice.dispatchEvent(new MouseEvent('mousedown',{bubbles:true}));choice.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));choice.click();picked=true;lastChoice=choice;
      if(!el.matches('.el-cascader'))break;
    }
    // A click is not a commit. Confirm the selected label/value, not search text.
    let confirmed=false;
    for(let attempt=0;picked&&attempt<4;attempt++){
      const selected=el.querySelector('.ant-select-selection-item,.el-select__selected-item:not(.is-placeholder),.ivu-select-selected-value,.next-select-values,.semi-select-selection-text,.arco-select-view-value');
      const actual=selected?textOf(selected):searched?'':comboValue(el);
      confirmed=sameChoice(actual,value);
      if(confirmed)break;await pause(80);
    }
    if(!picked&&searched){Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,original);input.dispatchEvent(new Event('input',{bubbles:true}));}
    if([...ownedPopups].some(visible)){
      trigger.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true}));input?.blur();
      document.body.dispatchEvent(new MouseEvent('mousedown',{bubbles:true}));document.body.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));document.body.dispatchEvent(new MouseEvent('click',{bubbles:true}));
      await pause(100);

      dropdownStuck=[...ownedPopups].some(visible)?dropdownStuck+1:0;
    }
    // Closing/blur can roll back an optimistic label. An option's aria-selected
    // alone is not proof that the form accepted the value.
    if(confirmed){
      input?.blur();
      trigger.dispatchEvent(new FocusEvent('focusout',{bubbles:true}));
      for(let sample=0;sample<2;sample++){
        await pause(80);
        const selected=el.querySelector('.ant-select-selection-item,.el-select__selected-item:not(.is-placeholder),.ivu-select-selected-value,.next-select-values,.semi-select-selection-text,.arco-select-view-value');
        const actual=selected?textOf(selected):searched?'':comboValue(el);
        if(!el.isConnected||!sameChoice(actual,value)){confirmed=false;break;}
      }
    }
    if(!confirmed&&searched&&input?.isConnected){
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,original);
      input.dispatchEvent(new Event('input',{bubbles:true}));
    }
    if(confirmed)highlight(el);
    return confirmed;
  };
  let filled=0,skipped=0,matched=0;const filledElements=new WeakSet(),matchedElements=new WeakSet(),skippedElements=new WeakSet();
  const attemptedCombos=new WeakSet();
  const rejectedInputs=new WeakSet();
  const deadline=Date.now()+90000;let timedOut=false;
  const runPass=async()=>{
    labelCache=new WeakMap();controlCache=new WeakMap();eligible=scan();const counters={};let processed=0;
    for(const el of eligible){
      if(Date.now()>deadline){timedOut=true;break;}
      if(++processed%10===0)await pause(0);
      if(filledElements.has(el)||rejectedInputs.has(el))continue;
      const hit=resolve(fieldContext(el),counters,el);if(!hit)continue;
      if(!matchedElements.has(el)){matched++;matchedElements.add(el);}
      if(!overwrite&&!empty(el)){if(!skippedElements.has(el)){skipped++;skippedElements.add(el);}continue;}
      if(hit.value===undefined||hit.value===null||hit.value==='')continue;
      const combo=isCombo(el);if(combo&&attemptedCombos.has(el))continue;if(combo)attemptedCombos.add(el);
      if(combo?await fillCombo(el,hit.value):await setValue(el,hit.value)){filled++;filledElements.add(el);if(hit.familyGroup){familyState.groups.set(hit.familyGroup,{index:hit.familyIndex});familyState.next=Math.max(familyState.next,hit.familyIndex+1);}}
      else if(!combo&&el.tagName!=='SELECT')rejectedInputs.add(el);
    }
  };
  await runPass();
  for(const delay of [250,500,750]){
    if(timedOut)break;
    const pendingNative=eligible.some(el=>matchedElements.has(el)&&!filledElements.has(el)&&!skippedElements.has(el)&&!isCombo(el));
    const pendingDisabled=[...document.querySelectorAll('select:disabled,input:disabled')].some(visible);
    if(!pendingNative&&!pendingDisabled)break;
    await pause(delay);await runPass();
  }
  if(sac)for(const group of document.querySelectorAll('.form-item uni-radio-group')){
    const choices=[...group.querySelectorAll('.my_radioBox')].filter(visible);
    const checked=node=>node.querySelector('.uni-radio-input-checked,[aria-checked="true"],input:checked');
    if(!choices.length||(!overwrite&&choices.some(checked)))continue;
    const hit=resolve(sacLabel(group),{},group);
    const choice=hit?.value&&choices.find(node=>sameChoice(textOf(node),hit.value));
    if(!choice||choice.querySelector('.uni-radio-input-disabled,[disabled]'))continue;
    choice.querySelector('uni-radio')?.click();
    await pause(100);
    if(checked(choice)){highlight(choice);filled++;matched++;}
  }
  const radioGroups=new Map();document.querySelectorAll('input[type="radio"]:not(:disabled)').forEach(el=>{if(!visible(el))return;if(sac&&el.closest('uni-radio-group'))return;const key=el.name||`__${el.id}`;if(!radioGroups.has(key))radioGroups.set(key,[]);radioGroups.get(key).push(el);});
  for(const group of document.querySelectorAll('[role="radiogroup"]')){
    if(!visible(group))continue;
    const choices=[...group.querySelectorAll('[role="radio"]')].filter(node=>visible(node)&&node.getAttribute('aria-disabled')!=='true'&&!node.querySelector('input[type="radio"]'));
    if(!choices.length||(!overwrite&&choices.some(node=>node.getAttribute('aria-checked')==='true')))continue;
    const hit=resolve(fieldContext(group),{},group);if(!hit?.value)continue;
    const choice=matchChoice(choices,hit.value);if(!choice)continue;
    choice.click();await pause(100);
    if(choice.getAttribute('aria-checked')==='true'){highlight(choice);filledElements.add(choice);filled++;matched++;}
  }
  const radioCounters={};for(const group of radioGroups.values()){
    if(!overwrite&&group.some(x=>x.checked))continue;const hit=resolve(fieldContext(group[0]),radioCounters,group[0]);if(!hit||!hit.value)continue;
    const target=compact(hit.value),yes=/^(是|有|需要|有需求)$/.test(String(hit.value)),no=/^(否|无|不需要|无需)$/.test(String(hit.value));
    const choice=group.find(el=>compact(el.labels?[...el.labels].map(textOf).join(' '):textOf(el.parentElement))===target)||group.find(el=>{const option=compact([el.value,el.labels?[...el.labels].map(textOf).join(" "):"",textOf(el.parentElement)].join(" "));return option===target||(option.includes(target)&&!(target==='全日制'&&option.includes('非全日制')))||(yes&&/(是|有|需要)/.test(option)&&!/(不|无)/.test(option))||(no&&/(否|无|不需要|无需)/.test(option));});
    if(choice){choice.click();await pause(100);if(choice.checked){highlight(choice);filledElements.add(choice);filled++;matched++;}}
  }
  const manual=[...document.querySelectorAll('input[type="file"],input[type="checkbox"][required],input[type="checkbox"][name*="agree" i]')].filter(visible).length;
  // Keep feedback visible after slow dropdowns finish, not just while filling.
  for(const el of eligible)if(filledElements.has(el))highlight(el);
  const missing=eligible.filter(el=>matchedElements.has(el)&&!filledElements.has(el)&&!skippedElements.has(el)).length;
    return {filled,skipped,matched,total:eligible.length,manual,unfilled:missing,unrecognized:eligible.filter(el=>!matchedElements.has(el)).length,dropdownBlocked:Number(dropdownStuck>=1),timedOut:Number(timedOut)};
})()
