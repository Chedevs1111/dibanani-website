{
const b=document.body,s=[...document.querySelectorAll('.sheet')],btn=document.querySelector('#present');
let i=0;
/* motion: only pages with data-motion; each slide plays when it comes on screen, and again every time in full screen */
const mo='motion' in b.dataset&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
const play=x=>{x.classList.add('in');x.querySelectorAll('.m').forEach(m=>m.classList.add('in'))};
if(mo){b.classList.add('mo');const each=b.classList.contains('a4')||matchMedia('(max-width:900px)').matches; /* tall pages: item by item */
  const io=new IntersectionObserver(a=>{let n=0;a.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);if(!each)return play(e.target);if(e.target.matches('.m'))e.target.style.setProperty('--d',n++);e.target.classList.add('in')})},{threshold:each?.1:.35});
  const kinds=[['.logo',''],['h1,h2','mo-head'],['.pic','mo-pic'],['.g4>.sw','mo-fill'],['.mid>.ctr>*,.pills li','mo-pop'],['.g3>:has(>.no),.g3>:has(>.bc),.g3>.bc','mo-card'],['.g3>.box,.g4>.box','mo-card'],['.big li,.fact,.g2>div>.bul li','mo-side'],['.g3>.col,.g3>div:not([class])','mo-wipe'],['.sheet>p,.sheet>div>h3,.col>p,.col>h3,.col:not(.box)>div:not(:has(.fact)),.photo .lead,.g2>.box,.g2>.g2,.g2>div:has(>.bul)','mo-rise']];
  s.forEach(x=>{const list=[...x.querySelectorAll(kinds.map(k=>k[0]).join())].filter(m=>!m.closest('.g3>.col')||m.matches('.g3>.col'));
    list.forEach((m,n)=>{m.style.setProperty('--k',kinds.find(k=>m.matches(k[0]))[1]||'none');m.style.setProperty('--d',each?0:n);m.classList.add('m');if(each)io.observe(m)});io.observe(x)})}
const fit=()=>{const p=b.classList.contains('present');
  const z=p?Math.min(innerWidth/1280,innerHeight/720):Math.min(1.25,(document.documentElement.clientWidth-48)/s[0].offsetWidth||1);
  document.documentElement.style.setProperty('--z',z)};
const show=n=>{b.classList.toggle('back',n<i);i=Math.max(0,Math.min(s.length-1,n));s.forEach((x,k)=>x.classList.toggle('now',k===i));if(mo)play(s[i])};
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
