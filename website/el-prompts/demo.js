const samples=[
 ["Summarize the meeting and tell me who does what.","What happens if nobody took ownership of a task?"],
 ["Extract action items from {{notes}}. Return a table with Task, Owner and Due date. Use only explicit commitments. Write “Unassigned” for missing owners and “No date” for missing deadlines. If there are no commitments, return “No action items”.","The revised prompt specifies exactly how to handle missing information."],
 ["Input  ·  “We agreed to update the FAQ by Friday.”\nExpected  ·  Update the FAQ | Unassigned | Friday\n\nInput  ·  “Should we redesign the FAQ?”\nExpected  ·  No action items","These are test cases with expected answers. No model was called."],
 ["استخرج المهام المتفق عليها من {{notes}} في جدول يحتوي على المهمة والمسؤول والموعد. استخدم الالتزامات الصريحة فقط. إذا غاب اسم المسؤول اكتب «غير محدد»، وإذا غاب الموعد اكتب «بلا موعد». إذا لم تُذكر التزامات اكتب «لا توجد مهام».","أبقينا اسم المتغيّر كما هو حتى يعمل القالب مع البيانات نفسها."]
]
const buttons=[...document.querySelectorAll('[data-sample]')]
const sample=document.querySelector('#sample'),note=document.querySelector('#note'),copy=document.querySelector('#copy')
buttons.forEach((b,i)=>b.onclick=()=>{
 buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
 sample.textContent=samples[i][0]
 note.textContent=samples[i][1]
 for(const block of [sample,note]){block.lang=i===3?'ar':'en';block.dir='auto'}
 copy.textContent='Copy'
})
copy.onclick=async()=>{try{await navigator.clipboard.writeText(sample.textContent);copy.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents(sample);const s=getSelection();s.removeAllRanges();s.addRange(r);copy.textContent='Text selected'}}
