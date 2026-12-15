{
const b=document.body,s=[...document.querySelectorAll('.sheet')],btn=document.querySelector('#present');
let i=0;
const fit=()=>{const p=b.classList.contains('present');
  const z=p?Math.min(innerWidth/1280,innerHeight/720):Math.min(1.25,(document.documentElement.clientWidth-48)/s[0].offsetWidth||1);
  document.documentElement.style.setProperty('--z',z)};
const show=n=>{i=Math.max(0,Math.min(s.length-1,n));s.forEach((x,k)=>x.classList.toggle('now',k===i))};
const stop=()=>{b.classList.remove('present');fit();s[i].scrollIntoView({block:'center'})};
btn?.addEventListener('click',()=>{b.classList.add('present');show(0);fit();document.documentElement.requestFullscreen?.().catch(()=>{})});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&b.classList.contains('present'))stop()});
document.addEventListener('keydown',e=>{if(!b.classList.contains('present'))return;
  if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();show(i+1)}
  else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(e.key)){e.preventDefault();show(i-1)}
  else if(e.key==='Escape'&&!document.fullscreenElement)stop()});
s.forEach(x=>x.addEventListener('click',e=>{if(b.classList.contains('present')&&!e.target.closest('a'))show(i+(e.clientX<innerWidth/3?-1:1))}));
addEventListener('resize',fit);fit();
}
