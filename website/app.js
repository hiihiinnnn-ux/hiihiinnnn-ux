'use strict';
const controls = [...document.querySelectorAll('[data-filter]')];
const projects = [...document.querySelectorAll('[data-category]')];
function filterProjects(category) {
  controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  projects.forEach(project => { project.hidden = category !== 'all' && !project.dataset.category.split(' ').includes(category); });
}
controls.forEach(button => button.addEventListener('click', () => filterProjects(button.dataset.filter)));

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const dock = [...document.querySelectorAll('[data-workbench]')];
const panels = [...document.querySelectorAll('[data-panel]')];
const previews = {
  ai: {name:'EL.ai', kind:'AI platform', url:'https://elsai.space/'},
  vpn: {name:'E-VPN', kind:'Developer VPN', url:'https://vpn.e-os.space/'},
  os: {name:'EL-OS', kind:'Genesis 0.0.4', url:'https://e-os.space/'},
  elyn: {name:'ELYN', kind:'Systems programming language', url:'https://github.com/hiihiinnnn-ux/ELYN'},
  graph: {name:'EL Graph', kind:'Agent workflows', url:'https://graph.elsai.space/'},
  darb: {name:'DARB', kind:'Transport application', url:'#project-darb'}
};
function selectPreview(key) {
  if (!previews[key]) return;
  const details = previews[key];
  dock.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.workbench === key)));
  panels.forEach(p => {
    p.hidden = p.dataset.panel !== key;
    p.classList.remove('switch-in');
    if (!p.hidden && !motion.matches) {
      requestAnimationFrame(() => { if (!p.hidden) p.classList.add('switch-in'); });
    }
  });
  document.getElementById('wb-name').textContent = details.name;
  document.getElementById('wb-kind').textContent = details.kind;
  const link = document.getElementById('wb-link');
  link.href = details.url;
  if (details.url.startsWith('#')) { link.removeAttribute('target'); link.removeAttribute('rel'); }
  else { link.target='_blank'; link.rel='noopener noreferrer'; }
}
dock.forEach((button, index) => {
  button.addEventListener('click', () => selectPreview(button.dataset.workbench));
  button.addEventListener('keydown', event => {
    if (!['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? dock.length-1 : (index + (event.key==='ArrowRight'?1:-1) + dock.length)%dock.length;
    dock[next].focus(); selectPreview(dock[next].dataset.workbench);
  });
});
const darb = document.querySelector('[data-project="darb"]');
if (darb) darb.id='project-darb';
document.getElementById('wb-link')?.addEventListener('click', e => { if(e.currentTarget.getAttribute('href')?.startsWith('#')) filterProjects('all'); });

const stage = document.querySelector('.wb-stage');
function resetStage() {
  if (!stage) return;
  stage.style.removeProperty('--rx'); stage.style.removeProperty('--ry');
}
stage?.addEventListener('pointermove', event => {
  if (motion.matches || event.pointerType !== 'mouse') return;
  const r=stage.getBoundingClientRect();
  stage.style.setProperty('--rx', ((.5-(event.clientY-r.top)/r.height)*7).toFixed(2)+'deg');
  stage.style.setProperty('--ry', (((event.clientX-r.left)/r.width-.5)*9).toFixed(2)+'deg');
});
stage?.addEventListener('pointerleave', resetStage);
const progress=document.querySelector('.reading-progress span');
let frame=0;
function updateProgress() {
  frame=0;
  const distance=document.documentElement.scrollHeight-innerHeight;
  progress?.style.setProperty('transform','scaleX('+(distance>0?Math.min(1,Math.max(0,scrollY/distance)):0)+')');
}
function queueProgress(){ if(!frame) frame=requestAnimationFrame(updateProgress); }
addEventListener('scroll',queueProgress,{passive:true}); addEventListener('resize',queueProgress,{passive:true});
queueProgress();

const intro = document.getElementById('intro');
let introTimer=0, exitTimer=0;
function finishIntro(){
  if (!intro || intro.hidden) return;
  clearTimeout(introTimer);
  if (intro.classList.contains('intro-open')) return;
  intro.classList.add('intro-open');
  exitTimer=setTimeout(()=>{intro.hidden=true;intro.classList.remove('intro-open');},570);
}
function playIntro(){
  if(!intro||motion.matches) return;
  clearTimeout(introTimer); clearTimeout(exitTimer);
  intro.hidden=true;
  intro.classList.remove('intro-open');
  void intro.offsetWidth;
  intro.hidden=false;
  introTimer=setTimeout(finishIntro,1050);
}
intro?.querySelector('.intro-skip')?.addEventListener('click',finishIntro);
document.querySelector('.replay-intro')?.addEventListener('click',()=>{if(!motion.matches){window.scrollTo({top:0,behavior:'instant'});playIntro();}});
addEventListener('keydown',e=>{if(e.key==='Escape' && intro && !intro.hidden) finishIntro();});
try{
  if(!sessionStorage.getItem('el-portfolio-intro-v2')&&!motion.matches){
    sessionStorage.setItem('el-portfolio-intro-v2','1'); playIntro();
  }
}catch{ /* The portfolio remains usable with storage disabled. */ }
motion.addEventListener('change',()=>{if(motion.matches&&intro){clearTimeout(introTimer);clearTimeout(exitTimer);intro.hidden=true;intro.classList.remove('intro-open');resetStage();}});
