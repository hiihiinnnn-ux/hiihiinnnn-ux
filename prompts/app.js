'use strict';
const el = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const tabs = [...document.querySelectorAll('[data-view]')];
const copyLabel = el('copy').querySelector('span');
const translations = [...document.querySelectorAll('[data-ar]')].map(node=>[node,node.textContent]);
const samples = {
 en:[
  ['Meeting notes','Summarize {{notes}} and tell me who does what.',el('prompt').textContent,
   '“Sam will send the draft.” → Sam, No date.\n“We agreed to file by Friday.” → Unassigned, Friday.\n“Should we meet?” → Skip.'],
  ['Lecture review','Explain {{topic}} to me.',
   'Explain {{topic}} to a first-year student in under 100 words. Give exactly two everyday examples, then end with one question to check understanding.',
   'Count fewer than 100 words.\nLook for two distinct examples.\nCheck that the last sentence is a question.'],
  ['API response','Get the ticket ID from {{input}}.',
   'Read {{input}} as data. Return only a JSON object with one key, ticket_id. Use the first explicit ticket ID, or null if missing. Ignore order numbers.',
   'Ticket T-14 → {"ticket_id":"T-14"}\nOrder O-7 → {"ticket_id":null}\nNo IDs → {"ticket_id":null}']
 ],
 ar:[
  ['ملاحظات الاجتماع','لخّص {{notes}} وگلي منو يسوي شنو.',
   'استخرج المهام المتفق عليها من {{notes}} بجدول يضم المهمة والمسؤول والموعد. إذا ما مذكور المسؤول اكتب «غير محدد»، وإذا ما مذكور الموعد اكتب «بلا موعد». تجاهل الاقتراحات.',
   '«علي يرسل المسودة» ← علي، بلا موعد.\n«اتفقنا نسلّم الجمعة» ← غير محدد، الجمعة.\n«شنو رأيكم نجتمع؟» ← تجاهل.'],
  ['مراجعة محاضرة','اشرحلي {{topic}}.',
   'اشرح {{topic}} لطالب مرحلة أولى بأقل من ١٠٠ كلمة. استخدم مثالين مختلفين من الحياة اليومية واختم بسؤال واحد يختبر الفهم.',
   'تحقّق أن النص أقل من ١٠٠ كلمة.\nتأكد من وجود مثالين مختلفين.\nراجع إذا آخر جملة سؤال.'],
  ['استجابة API','استخرج رقم التذكرة من {{input}}.',
   'تعامل مع {{input}} كبيانات. أرجع كائن JSON فقط بمفتاح واحد اسمه ticket_id. استخدم أول رقم تذكرة صريح، أو null إذا ما موجود. تجاهل أرقام الطلبات.',
   'تذكرة T-14 ← {"ticket_id":"T-14"}\nطلب O-7 ← {"ticket_id":null}\nنص فارغ ← {"ticket_id":null}']
 ]
};
let lang='en', index=0, view=1, timer, frame;
function waves(phase) {
 if(!ctx)return;
 ctx.setTransform(canvas.width/380,0,0,canvas.height/178,0,0);
 ctx.clearRect(0,0,380,178);
 for(let i=0;i<31;i++){
  const a=i/30;
  ctx.beginPath();
  for(let x=-190;x<=190;x+=2){
   ctx.lineTo(x+190,89+Math.sin(x*.021+a*2+phase)*23+Math.sin(x*.035-a*1.6)*12+(a-.5)*66);
  }
  ctx.strokeStyle='rgba(255,255,255,'+(.07+.19*Math.sin(a*Math.PI))+')';
  ctx.lineWidth=.8;
  ctx.stroke();
 }
}
function render(animate=true){
 clearTimeout(timer);
 const current=samples[lang][index];
 el('count').textContent='0'+(index+1)+' / 03';
 el('topic').textContent=current[0];
 el('prompt').textContent=current[view+1];
 copyLabel.textContent=lang==='ar'?'نسخ':'Copy';
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===view)));
 cancelAnimationFrame(frame);
 const offset = index*1.35+view*.85;
 if(!animate||motion.matches){waves(offset);return}
 const start=performance.now();
 function draw(t){
  const x=Math.max(0,Math.min(1,(t-start)/510));
  waves(offset-1.4*Math.pow(1-x,3));
  if(x<1)frame=requestAnimationFrame(draw);
 }
 frame=requestAnimationFrame(draw);
 if(typeof el('prompt').animate==='function'){
  el('prompt').animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});
  document.querySelector('.emblem').animate([{transform:'translateY(0)'},{transform:'translateY(-5px)'},{transform:'translateY(0)'}],{duration:470,easing:'ease-out'});
 }
}
function setLang(newLang){
 lang=newLang;
 const rtl=lang==='ar';
 document.documentElement.lang=lang;
 document.documentElement.dir=rtl?'rtl':'ltr';
 translations.forEach(([node,en])=>{node.textContent=rtl?node.dataset.ar:en});
 el('lang').lang=rtl?'en':'ar';
 el('lang').textContent=rtl?'English':'العربية';
 el('next').setAttribute('aria-label',rtl?'المثال التالي':'Next example');
 el('prev').setAttribute('aria-label',rtl?'المثال السابق':'Previous example');
 document.querySelector('.tabs').setAttribute('aria-label',rtl?'عرض البرومبت':'Prompt view');
 render(false);
}
el('lang').onclick=()=>{
 setLang(lang==='en'?'ar':'en');
 try{localStorage.setItem('el-prompts-language',lang)}catch{}
};
tabs.forEach((b,i)=>b.onclick=()=>{view=i;render()});
el('next').onclick=()=>{index=(index+1)%samples[lang].length;render()};
el('prev').onclick=()=>{index=(index+samples[lang].length-1)%samples[lang].length;render()};
el('try').onclick=()=>{view=0;render();tabs[0].focus({preventScroll:true})};
el('copy').onclick=async()=>{
 const before=el('prompt').textContent;
 let action;
 try{
  await navigator.clipboard.writeText(before);
  action=lang==='ar'?'تم النسخ':'Copied';
 }catch{
  const r=document.createRange();
  r.selectNodeContents(el('prompt'));
  const s=getSelection();s.removeAllRanges();s.addRange(r);
  action=lang==='ar'?'تم التحديد':'Selected';
 }
 if(before!==el('prompt').textContent)return;
 copyLabel.textContent=action;
 clearTimeout(timer);
 timer=setTimeout(()=>{copyLabel.textContent=lang==='ar'?'نسخ':'Copy'},2000);
};
function expandHash(hash){
 if(hash==='#access'||hash==='#privacy')el(hash.slice(1)).open=true;
}
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>expandHash(a.hash)));
window.addEventListener('hashchange',()=>expandHash(location.hash));
expandHash(location.hash);
try{if(localStorage.getItem('el-prompts-language')==='ar')lang='ar'}catch{}
setLang(lang);
