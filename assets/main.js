(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const icon = id => `<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`;
  const enPage = new URLSearchParams(location.search).get('lang') === 'en';
  let en = false;
  const t = (zh,english) => en ? english : zh;
  const services=[
    [
      ['数控车削','CNC turning'],
      ['车削轴套的内孔、外圆和端面时，需要同时考虑轴和座孔的配合。图纸上请注明配合段长度、内外径公差和同轴度要求。','Turning a bushing involves the bore, outside diameter and end faces. Specify the fit length, bore and shaft tolerances and any concentricity requirements.'],
      '<path d="M5 10h11v45H5zM16 14h7v12h-7M16 39h7v12h-7M23 21h15v5h14v13H38v5H23M38 26v13M30 21v23M9 15v6m0 23v6"/><path class="accent" d="M47 43l8 2 4 10h-8zM44 12a12 12 0 0 1 12 11m-4-3 4 3 3-5"/>'
    ],
    [
      ['数控铣削','CNC milling'],
      ['以法兰上的安装孔和轴上的键槽为例，除了孔径、槽宽和槽深，还要注明孔位分布、定位基准和角度要求。','For flange holes and shaft keyways, specify the bolt circle, datums and angles as well as the hole diameter, slot width and depth.'],
      '<path d="M18 4h28v11l-6 7H24l-6-7zM18 15h28M24 22v6h16v-6M27 28v14h10V28M27 36l10-6m-8 12 8-5M6 45h16v5h20v-5h16v14H6zM6 54h52"/><path class="accent" d="M19 32c-12 8 3 10 4 10m-3-5 3 5-5 2m27-12c12 8-3 10-4 10"/>'
    ],
    [
      ['辊面加工','Roller finishing'],
      ['热辊加工需要确认辊面有效长度、工作温度和粗糙度。槽辊还需提供槽形截面、槽距和过渡圆角。','For heated rollers, specify working length, operating temperature and finish. Include groove profile, pitch and corner radii on grooved rollers.'],
      '<path d="M6 28h9v12H6zM49 28h9v12h-9zM15 19h34v30H15zM20 19v30m24-30v30M25 19v30m5-30v30m5-30v30m5-30v30M4 34h2m52 0h2"/><path class="accent" d="M20 13q12-10 24 0m-1-6 1 6-6-1M44 54q-12 10-24 0m1 6-1-6 6 1"/>'
    ],
    [
      ['尺寸检验','Dimensional inspection'],
      ['以图纸上的基准和公差为依据，核对配合尺寸与关键部位。若项目有指定检验方法或报告格式，请在询价时一并说明。','We review fits and critical dimensions against drawing datums and tolerances. Include any required inspection methods or report formats with your inquiry.'],
      '<path d="M5 17h54v7H5zM10 17V6l6 6v5M33 17v-5l6-6v11M10 24v18l6-5V24M33 24v13l6 5V24M29 14h13v14H29zM47 17v3m5-3v3m-30-3v3"/><circle class="accent" cx="40" cy="45" r="13"/><path class="accent" d="m34 45 4 4 8-9"/>'
    ]
  ];
  const parts=[
    [['精密轴套','Precision bushing'],['请标注内外径公差、配合长度，以及内孔相对外圆的同轴度要求。','Specify bore and outside diameter tolerances, fit length and concentricity requirements.']],
    [['热辊与槽辊','Heated and grooved rollers'],['请注明辊面直径、有效长度、槽形和工作面的粗糙度。','Include roller diameter, working length, groove profile and required surface finish.']],
    [['定位销','Locating pin'],['请标注定位段直径、配合公差、端部倒角和热处理要求。','Identify the locating diameter, fit tolerance, end chamfer and heat treatment.']]
  ];
  const questions=[
    [['询价前需要准备哪些资料？','What should I include in an inquiry?'],['请准备零件图、材料牌号、需求数量和期望交期。在图纸中标明关键尺寸、公差及表面处理要求。如有多个版本，请注明以哪一版为准。','Include a drawing, material grade, quantity and requested delivery date. Mark critical dimensions, tolerances, surface finishes and the applicable revision.']],
    [['只有样件，没有完整图纸怎么办？','Can I start with a sample instead of a drawing?'],['可以先整理样件的正面、侧面和细节照片，附上外形尺寸、用途和配合件信息。正式加工前还需确认尺寸、公差和验收依据。','Start with front, side and detail photos, overall dimensions and a description of the mating parts. Dimensions, tolerances and acceptance criteria must be agreed before machining.']],
    [['打样和批量加工如何分别询价？','How do I request prototype and production pricing?'],['在数量栏填入本次打样件数，再在技术要求中写明后续批量和每批预计数量，便于分别核算材料、工装和加工成本。','Enter the prototype quantity, then add expected batch sizes and repeat volumes in the notes. This lets the two requests account for materials, tooling and machining separately.']],
    [['加工精度和交期怎么确定？','How are tolerances and lead times confirmed?'],['精度要结合材料、零件形状、装夹方式和检测方法评估。交期还取决于备料、工序和数量，请在询价时注明必须满足的要求。','The review considers the material, geometry, workholding and inspection method. Material availability, operations and batch size also affect timing. Flag any firm deadlines.']]
  ];
  const modal=$('#inquiry'), form=$('#rfq'), answer=$('#result'), item=$('#item');
  let attachments=[], example=null;
  function sections(){
    const expanded = all("#services details").map(e=>e.open);
    const open = all('#questions details').map(e=>e.open);
    $('#services').innerHTML=services.map(([name,description,svg],i)=>`<details ${(expanded[i]??(i===0))?'open':''}><summary><svg class="tool" viewBox="0 0 64 64" aria-hidden="true">${svg}</svg><span>${t(...name)}</span>${icon('plus')}</summary><p>${t(...description)}</p></details>`).join('');
    $('#gallery').innerHTML=parts.map(([name,desc],i)=>`<article><div class="photo">${icon('photo')}<span>${t('实物照片预留','Product photo')}</span></div><h3>${t(...name)}</h3><p>${t(...desc)}</p><button type="button" data-rfq="${i}" aria-label="${t('询价 · ','Inquire about ')+t(...name)}">${t('按此类零件询价','Request a Quote')}</button></article>`).join('');
    $('#questions').innerHTML=questions.map(([title,desc],i)=>`<details ${open[i]?'open':''}><summary>${t(...title)}${icon('plus')}</summary><p>${t(...desc)}</p></details>`).join('');
  }
  function language(useEnglish,changeUrl){
    en=useEnglish;
    document.documentElement.lang=t('zh-CN','en');
    document.title=t('郑州驰航精密制造｜精密零件加工与来图定制','Chihang Precision | Custom CNC Machining in Zhengzhou');
    all('[data-en]').forEach(el=>{
      el.dataset.zh??=el.textContent;
      el.textContent=t(el.dataset.zh,el.dataset.en);
    });
    all('[data-ph],[data-label]').forEach(el=>{
      const key=el.hasAttribute('data-ph')?'placeholder':'aria-label';
      el.dataset.original??=el.getAttribute(key);
      el.setAttribute(key,t(el.dataset.original,el.dataset.ph||el.dataset.label));
    });
    all('[data-lang]').forEach(el=>el.setAttribute('aria-pressed', String(el.dataset.lang===t('zh','en'))));
    if(example!==null) item.value=t(...parts[example][0]);
    $('#status').textContent='';
    item.setCustomValidity('');
    sections(); listFiles();
    if(!answer.hidden) compose();
    document.dispatchEvent(new Event('languagechange'));
    if(changeUrl) {
      const url=new URL(location.href);
      if(en) url.searchParams.set('lang','en'); else url.searchParams.delete('lang');
      try{history.replaceState(null,'',url);}catch{}
    }
    updateNavigation();
  }
  const menu=$('#hamburger'), head=$('#header'), links=all('#menu a');
  function navigation(open){
    head.classList.toggle('open',open);
    menu.setAttribute('aria-expanded', String(open));
  }
  function updateNavigation(){
    head.classList.toggle('filled',scrollY>20);
    let active=links[0];
    for (const link of links) if($(link.hash).getBoundingClientRect().top<=head.offsetHeight+60)active=link;
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-3) active=links.at(-1);
    links.forEach(link=>{if(link===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
  }
  window.addEventListener('scroll',updateNavigation,{passive:true});
  window.addEventListener('resize',()=>{if(innerWidth>990) navigation(false);updateNavigation()});
  menu.addEventListener('click',()=>navigation(!head.classList.contains('open')));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&head.classList.contains('open')){navigation(false);menu.focus()}});
  document.addEventListener('click',e=>{
    const lang=e.target.closest('[data-lang]'), quote=e.target.closest('[data-rfq]');
    if(!e.target.closest('#hamburger'))navigation(false);
    if(lang)language(lang.dataset.lang==='en',true);
    if(!quote)return;
    if(quote.dataset.rfq!==''){
      example=Number(quote.dataset.rfq);
      item.value=t(...parts[example][0]);
      item.setCustomValidity('');
    }
    form.hidden=false;answer.hidden=true;
    modal.showModal();
    modal.scrollTop=0;
  });
  item.oninput=()=>{example=null;item.setCustomValidity('')};
  $('#dismiss').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target!==modal)return;const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()});
  $('#files').onchange=e=>{
    for(const file of e.target.files) if(!attachments.includes(file.name))attachments.push(file.name);
    e.target.value='';
    listFiles();
  };
  function listFiles(){
    $('#filenames').replaceChildren();
    attachments.forEach((name,i)=>{
      const row=document.createElement('div'), remove=document.createElement('button');
      remove.type='button';remove.textContent=t('移除','Remove');
      remove.onclick=()=>{attachments.splice(i,1);listFiles()};
      row.append(document.createTextNode(name),remove);
      $('#filenames').append(row);
    });
  }
  function compose(){
    const lines=[t('驰航精密 · 零件加工询价','Chihang Precision · Machining inquiry')];
    const append=(label,value)=>{if(value.trim())lines.push(label+'   '+value.trim())};
    append(t('零件名称','Part'),item.value);
    append(t('数量','Quantity'),$('#quantity').value+t(' 件',' pcs'));
    append(t('材料牌号','Material'),$('#material').value);
    append(t('期望交期','Target delivery'),$('#delivery').value);
    append(t('技术要求','Requirements'),$('#notes').value);
    if(attachments.length)append(t('图纸（另附）','Drawings (sent separately)'),attachments.join(t('、',', ')));
    lines.push('', t('请评估加工可行性、单价和交期，谢谢。','Please confirm feasibility, unit pricing and lead time. Thank you.'));
    $('#draft').value=lines.join('\n');
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!item.value.trim()){
      item.setCustomValidity(t('请输入零件名称','Enter a part name'));item.reportValidity();return;
    }
    compose();form.hidden=true;answer.hidden=false;$('#status').textContent='';modal.scrollTop=0;$('#copy').focus({preventScroll:true});
  });
  $('#edit').onclick=()=>{answer.hidden=true;form.hidden=false;modal.scrollTop=0;item.focus({preventScroll:true})};
  $('#copy').onclick=async()=>{
    const draft=$('#draft');
    let ok=false;
    try{await navigator.clipboard.writeText(draft.value);ok=true}
    catch{draft.focus();draft.select();try{ok=document.execCommand('copy')}catch{}}
    $('#status').textContent=ok?t('已复制，可以粘贴到微信或邮件中。','Copied. Paste the inquiry into a message or email.'):t('已选中内容，请手动复制。','Text selected. Copy it manually.');
  };
  language(enPage,false);
})();
