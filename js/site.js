{
const EMAIL='admin@dibanani.co.za';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

/* mobile menu */
const menu=$('.menu'),nav=$('#nav');
if(menu&&nav){
  menu.addEventListener('click',()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus()}});
}

/* validation helpers */
function check(form){
  let first=null;
  $$('[required]',form).forEach(el=>{
    const box=el.closest('.f')||el.closest('.check')||el.parentElement;
    const err=box&&$('.err',box.closest('.f')||box);
    let msg='';
    if(el.type==='checkbox'&&!el.checked) msg='Please tick this box to continue.';
    else if(el.type==='file'&&!el.files.length) msg='Attach your CV.';
    else if(el.type==='file'&&!/\.(pdf|docx?)$/i.test(el.files[0].name)) msg='Choose a PDF or Word file.';
    else if(el.type==='file'&&el.files[0].size>5*1024*1024) msg='Your CV must be 5 MB or smaller.';
    else if(el.type!=='checkbox'&&el.type!=='file'&&!el.value.trim()) msg='This is required.';
    else if(el.type==='email'&&!/^\S+@\S+\.\S+$/.test(el.value)) msg='Enter a valid email address.';
    el.setAttribute('aria-invalid',msg?'true':'false');
    if(err) err.textContent=msg;
    if(msg&&!first) first=el;
  });
  if(first) first.focus();
  return !first;
}
document.addEventListener('input',e=>{const el=e.target;if(el.getAttribute('aria-invalid')==='true'){el.setAttribute('aria-invalid','false');const f=el.closest('.f');const er=f&&$('.err',f);if(er)er.textContent=''}});

function mailto(subject,lines){return 'mailto:'+EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n'))}

/* Send to send.php. 'ok' = emailed, 'retry' = the visitor can fix it (message shown), 'fail' = offer their own email app. */
async function send(form,fields){
  const btn=$('[type=submit]',form),err=$('.formerr',form),label=btn.textContent,fd=new FormData();
  Object.entries({...fields,consent:'yes',website:$('[name=website]',form).value}).forEach(([k,v])=>fd.append(k,v));
  err.textContent='';btn.disabled=true;btn.textContent='Sending...';
  try{
    const r=await fetch('send.php',{method:'POST',body:fd}),j=await r.json();
    if(r.ok&&j.ok)return 'ok';
    if(r.status<500&&j.error){err.textContent=j.error;return 'retry'}
    return 'fail';
  }catch{return 'fail'}
  finally{btn.disabled=false;btn.textContent=label}
}

/* job application */
const app=$('#applyForm');
if(app){
  app.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!check(app))return;
    const v=id=>$('#'+id).value.trim();
    const cv=$('#cv').files[0];
    const href=mailto('Application: '+app.dataset.role,[
      'Role: '+app.dataset.role,'Name: '+v('name'),'Email: '+v('email'),'Phone: '+v('phone'),
      'SANC number: '+(v('sanc')||'not given'),'','Message:',v('msg')||'-','','CV: '+(cv?cv.name:'')+' (attached)']);
    const res=await send(app,{form:'application',role:app.dataset.role,name:v('name'),email:v('email'),phone:v('phone'),sanc:v('sanc'),msg:v('msg'),cv});
    if(res==='retry')return;
    const out=$(res==='ok'?'#applyDone':'#applyFail');
    out.hidden=false;
    $('#applyName').textContent=v('name').split(' ')[0];
    $('#applyMail').href=href;
    $('#applyCv').textContent=cv?cv.name:'your CV';
    app.hidden=true;
    out.focus();
  });
}

/* share */
const copyBtn=$('#copyLink');
if(copyBtn){copyBtn.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);copyBtn.textContent='Link copied'}catch{copyBtn.textContent='Copy failed: use the address bar'}})}
const wa=$('#waShare');
if(wa){wa.href='https://wa.me/?text='+encodeURIComponent(document.title+' '+location.href)}

/* quote stepper */
const q=$('#quoteForm');
if(q){
  const steps=$$('.step',q),bars=$$('.prog li');let i=0;
  const show=(n,focus=true)=>{steps.forEach((s,k)=>s.hidden=k!==n);bars.forEach((b,k)=>b.classList.toggle('on',k<=n));i=n;const h=$('h2',steps[n]);if(h&&focus){h.setAttribute('tabindex','-1');h.focus()}};
  const valid=()=>{
    if(!check(steps[i]))return false;
    if(i===1&&!$$('input[name=svc]:checked',q).length){$('#svcErr').textContent='Pick at least one service, or "Not sure yet".';return false}
    $('#svcErr').textContent='';return true;
  };
  $$('[data-next]',q).forEach(b=>b.addEventListener('click',()=>{if(valid()){if(i===1)summary();show(i+1)}}));
  $$('[data-back]',q).forEach(b=>b.addEventListener('click',()=>show(i-1)));
  function data(){
    const v=id=>$('#'+id).value.trim();
    return [['Company',v('co')],['Contact person',v('cname')],['Email',v('cemail')],['Phone',v('cphone')],['Site location',v('site')],
      ['Services',$$('input[name=svc]:checked',q).map(c=>c.value).join(', ')],
      ['Number of employees',($('input[name=size]:checked',q)||{}).value||'Not given'],['Notes',v('notes')||'-']];
  }
  function summary(){
    const box=$('#sum');box.textContent='';
    data().forEach(([k,val])=>{const d=document.createElement('div');const s=document.createElement('span');s.textContent=k;const b=document.createElement('b');b.textContent=val;d.append(s,b);box.append(d)});
  }
  q.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!check(steps[i]))return;
    const d=data(),val=k=>d.find(r=>r[0]===k)[1],ref=leadRef();
    const res=await send(q,{form:'quote',company:val('Company'),name:val('Contact person'),email:val('Email'),phone:val('Phone'),site:val('Site location'),services:val('Services'),size:val('Number of employees'),notes:$('#notes').value.trim(),ref});
    if(res==='retry')return;
    $('#quoteMail').href=mailto('Quote request '+ref+': '+d[0][1],[...d.map(([k,v])=>k+': '+v),'Reference: '+ref]);
    const waText=['Hi Dibanani, I would like a quote.','',...d.map(([k,v])=>k+': '+v),'','#QUOTE · Ref '+ref+' · from website quote form'].join('\n');
    $$('#quoteWa,#quoteWa2').forEach(a=>{if(WA)a.href=waLink(waText)});$$('.qref').forEach(b=>b.textContent=ref);
    track('quote_submit',{result:res});
    q.hidden=true;$('.prog').hidden=true;const done=$(res==='ok'?'#quoteDone':'#quoteFail');done.hidden=false;done.focus();
  });
  show(0,false);
}


/* ---------- WhatsApp CRM ----------
   Every chat starts with a reference and a #TAG so Dibanani can label it in WhatsApp Business
   (labels: New enquiry > Quote sent > Booked > Done > Annual recall). */
const dock=$('.wa-dock'),WA=dock?dock.dataset.wa:'';
const leadRef=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return 'DB-'+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+'-'+Math.random().toString(36).slice(2,5).toUpperCase()};
const waLink=text=>'https://wa.me/'+WA+'?text='+encodeURIComponent(text);
const pageName=()=>{const f=location.pathname.split('/').pop().replace('.html','');return !f||f==='index'?'home page':f.replace(/-/g,' ')+' page'};
const track=(name,params)=>{try{window.gtag&&gtag('event',name,params);window.dataLayer&&dataLayer.push({event:name,...params})}catch{}};
if(dock){
  const fab=$('.wa-fab',dock),panel=$('#waPanel'),form=$('#waForm');
  const open=o=>{panel.hidden=!o;fab.setAttribute('aria-expanded',o);dock.classList.toggle('open',o);if(o){$('#waName').focus();track('whatsapp_open',{page:pageName()})}else fab.focus()};
  fab.addEventListener('click',()=>open(panel.hidden));
  $('.wa-x',panel).addEventListener('click',()=>open(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)open(false)});
  // Plain WhatsApp links open the short form first, so every chat arrives tagged.
  $$('[data-wa-open]').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();open(true)}));
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const name=$('#waName').value.trim();
    if(!name){$('#waErr').textContent='Please add your name.';$('#waName').setAttribute('aria-invalid','true');$('#waName').focus();return}
    $('#waErr').textContent='';
    const topic=$('input[name=topic]:checked',form),co=$('#waCo').value.trim(),msg=$('#waMsg').value.trim(),ref=leadRef();
    const text=['Hi Dibanani, '+topic.nextElementSibling.textContent.toLowerCase()+' please.','','Name: '+name,co?'Company: '+co:'',msg?'Message: '+msg:'','','#'+topic.value+' · Ref '+ref+' · from '+pageName()].filter((l,k,a)=>l||a[k-1]).join('\n');
    track('whatsapp_lead',{topic:topic.value,page:pageName()});
    window.open(waLink(text),'_blank','noopener');
    open(false);
  });
}

/* footer year */
const y=$('#yr');if(y)y.textContent=new Date().getFullYear();

  // Light-bending glass: only desktop Chromium does this well. Phones and other browsers keep the plain blur.
  if(navigator.userAgentData?.brands.some(b=>b.brand==='Chromium')&&matchMedia('(min-width:861px)').matches)document.documentElement.classList.add('refract');

  // Hero video: stays on the still image for reduced motion or data saver, until the visitor presses play.
  const v=document.getElementById('heroVideo'),vb=document.getElementById('vbtn');
  if(v&&vb){
    const label=()=>{vb.textContent=v.paused?'Play video':'Pause video'};
    v.addEventListener('play',label);v.addEventListener('pause',label);
    vb.addEventListener('click',()=>v.paused?v.play():v.pause());
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData)v.play().catch(()=>{});
    label();
  }

  // Full logo at the top of the page, short logo once the visitor scrolls. Two limits, so it never flickers.
  const hdr=$('.hdr'),fit=()=>hdr.classList.toggle('small',scrollY>(hdr.classList.contains('small')?20:110));
  addEventListener('scroll',fit,{passive:true});fit();

  /* ---------- motion ---------- */
  const root=document.documentElement,moves=root.classList.contains('anim');
  if(moves){
    const io=new IntersectionObserver(es=>es.forEach(e=>{
      if(!e.isIntersecting)return;
      const t=e.target;io.unobserve(t);t.classList.add('in');
      // Clean up afterwards so hover effects and sticky panels behave normally.
      if(!t.matches('.brand'))setTimeout(()=>t.classList.remove('rv','split-w','in'),2600);
    }),{rootMargin:'0px 0px -8% 0px'});
    // Headings arrive word by word.
    $$('main h1,.band h2').filter(h=>!h.closest('.card,.jd')).forEach(h=>{
      [...h.childNodes].filter(n=>n.nodeType===3).forEach(n=>{
        const parts=n.textContent.split(/(\s+)/).map((x,k)=>{if(!x.trim())return x;const w=document.createElement('span');w.className='w';w.textContent=x;w.style.setProperty('--d',k*.035+'s');return w});
        n.replaceWith(...parts);
      });
      h.classList.add('split-w');io.observe(h);
    });
    $$('.tests svg,.facts svg,.ic svg').forEach(g=>$$('path,circle,rect',g).forEach(x=>{if(x.getAttribute('fill')?.startsWith('#'))return;x.setAttribute('pathLength',1);x.classList.add('dr')}));
    const groups=['.hero .copy>:not(h1),.tests>div,.vbtn','.phead .wrap>:not(h1)','.band .wrap>.eyebrow,.band .wrap>.lead','.svc','.st','.split>div:first-child>:not(h2)','.photo>.im','.facts>div','.job','.ctaband','.map>*','.jd>article>*','.jd .card','.ftr .cols>div'];
    groups.forEach(g=>$$(g).forEach((el,k)=>{if(el.hidden)return;el.classList.add('rv');el.style.setProperty('--d',(k%4)*.09+(g.startsWith('.hero')?.25:0)+'s');io.observe(el)}));
    $$('.ftr .brand').forEach(b=>io.observe(b));

    // Parallax: each photo is taller than its frame and slides inside it.
    const layers=[...$$('.bg').map(el=>[el,el.parentElement]),...$$('.im img').map(el=>[el,el.parentElement])];
    const facts=$('.photo .facts'),inds=$('.inds ul'),stepsEl=$('.steps'),top=$('.totop'),copy=$('.hero .copy');
    let queued=false;
    const frame=()=>{
      queued=false;
      const vh=innerHeight,y=scrollY,pos=el=>{const r=el.getBoundingClientRect();return{r,p:Math.max(-1,Math.min(1,(r.top+r.height/2-vh/2)/vh)),near:r.bottom>-100&&r.top<vh+100}};
      const L=layers.map(([el,host])=>[el,pos(host)]),f=facts&&pos(facts),n=inds&&pos(inds.parentElement),s=stepsEl&&pos(stepsEl);
      root.style.setProperty('--page',(y/Math.max(1,root.scrollHeight-vh)).toFixed(4));
      L.forEach(([el,q])=>{if(q.near)el.style.translate=`0 ${(-q.p*q.r.height*.115).toFixed(1)}px`});
      if(f?.near)facts.style.translate=`0 ${(f.p*36).toFixed(1)}px`;
      if(n?.near)inds.style.setProperty('--mq',(-22+n.p*24).toFixed(2)+'%');
      if(s?.near)stepsEl.style.setProperty('--p',Math.max(0,Math.min(1,(vh*.85-s.r.top)/(vh*.55))).toFixed(3));
      if(copy&&y<vh){copy.style.opacity=Math.max(0,1-y/(vh*.8)).toFixed(3);copy.style.translate=`0 ${(y*.16).toFixed(1)}px`}
      top.classList.toggle('on',y>900);
    };
    const queue=()=>{if(!queued){queued=true;requestAnimationFrame(frame)}};
    addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);frame();

    if(matchMedia('(hover:hover)').matches)$$('.svc,.st').forEach(c=>{
      c.classList.add('tilt');
      c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
        c.style.setProperty('--rx',((.5-y)*5).toFixed(2)+'deg');c.style.setProperty('--ry',((x-.5)*6).toFixed(2)+'deg');c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%')});
      c.addEventListener('pointerleave',()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')});
    });
    root.classList.add('ready');
  }else addEventListener('scroll',()=>$('.totop').classList.toggle('on',scrollY>900),{passive:true});

  // Underline the menu link for the section on screen.
  const secs=$$('#services,#about,#visit');
  if(secs.length){const so=new IntersectionObserver(es=>es.forEach(e=>$(`.nav a[href$="#${e.target.id}"]`)?.classList.toggle('on',e.isIntersecting)),{rootMargin:'-45% 0px -50% 0px'});secs.forEach(x=>so.observe(x))}

  // Google map: loaded only when the visitor gets near it.
  const map=$('#map');
  if(map){
    document.addEventListener('securitypolicyviolation',e=>{if(/google/.test(e.blockedURI))$('iframe',map)?.remove()});
    new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();
      const f=document.createElement('iframe');f.src=map.dataset.src;f.title='Map showing Dibanani at 22 Camp Street, Saldanha';f.referrerPolicy='no-referrer-when-downgrade';f.allowFullscreen=true;map.append(f)},{rootMargin:'300px'}).observe(map);
    $('#copyAddr').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText($('#addr').textContent);b.textContent='Address copied'}catch{b.textContent='Copy failed'}setTimeout(()=>b.textContent='Copy address',2500)});
  }
}
