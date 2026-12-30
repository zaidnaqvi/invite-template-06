'use strict';
const $=id=>document.getElementById(id);
const music=$('music'),sound=$('sound');
let opened=false;
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function syncMusic(){const playing=!music.paused;sound.setAttribute('aria-label',playing?'Pause background music':'Play background music');sound.setAttribute('aria-pressed',String(playing));$('soundLabel').textContent=playing?'Sound on':'Sound off';}
function playMusic(){const p=music.play();if(p?.catch)p.catch(syncMusic);syncMusic();}
music.addEventListener('play',syncMusic);music.addEventListener('pause',syncMusic);music.addEventListener('error',syncMusic);sound.addEventListener('click',()=>music.paused?playMusic():music.pause());
function ripple(parent,x,y,count=3){
 if(reduced())return;
 for(let i=0;i<count;i++){
  const ring=document.createElement('span');ring.className='water-ripple';ring.style.left=x+'px';ring.style.top=y+'px';ring.style.animationDelay=i*.13+'s';parent.append(ring);setTimeout(()=>ring.remove(),2100);
 }
}
function position(e,target){
 const r=target.getBoundingClientRect();
 if(e.detail===0||(!e.clientX&&!e.clientY))return [r.width/2,r.height/2];
 return [Math.max(0,Math.min(r.width,e.clientX-r.left)),Math.max(0,Math.min(r.height,e.clientY-r.top))];
}
$('cover').addEventListener('click',e=>{
 if(opened)return;opened=true;
 playMusic();
 const pos=position(e,$('cover'));ripple($('coverRipples'),pos[0],pos[1],4);
 $('cover').classList.add('opening');document.body.classList.remove('sealed');$('main').inert=false;$('main').removeAttribute('aria-hidden');
 window.scrollTo(0,0);
 setTimeout(()=>{$('cover').classList.add('finished');$('cover').setAttribute('aria-hidden','true');const h=$('main').querySelector('.name h1');h.tabIndex=-1;h.focus({preventScroll:true});},reduced()?80:1660);
});
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}}),{threshold:.1});
document.querySelectorAll('.reveal').forEach(e=>observer.observe(e));
const time=new Date('2027-02-20T19:00:00+05:30').getTime();
function countdown(){const ms=Math.max(0,time-Date.now());const n=[Math.floor(ms/86400000),Math.floor(ms/3600000)%24,Math.floor(ms/60000)%60,Math.floor(ms/1000)%60];['days','hours','minutes','seconds'].forEach((k,i)=>$(k).textContent=String(n[i]).padStart(2,'0'));}
countdown();setInterval(countdown,1000);
const events={majlis:{title:'Majlis-e-Imam Hussain (A.S.)',start:'20270219T143000Z',end:'20270219T163000Z',venue:'Rose Garden Hall, Rajkot'},nikah:{title:'Aarif & Sana — Nikah',start:'20270220T133000Z',end:'20270220T153000Z',venue:'Pearl Banquet, Rajkot'}};
function esc(s){return s.replace(/\\/g,'\\\\').replace(/,/g,'\\,').replace(/;/g,'\\;').replace(/\n/g,'\\n');}
document.querySelectorAll('[data-ics]').forEach(btn=>btn.addEventListener('click',()=>{
 const key=btn.dataset.ics,e=events[key];if(!e)return;const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//A River of Blessings//Nikah Invitation//EN','BEGIN:VEVENT','UID:'+key+'-aarif-sana-2027@river','DTSTAMP:'+stamp,'DTSTART:'+e.start,'DTEND:'+e.end,'SUMMARY:'+esc(e.title),'LOCATION:'+esc(e.venue),'END:VEVENT','END:VCALENDAR'];
 const b=new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}),url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download=key+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}));
const pond=$('pond'),flowers=$('pondFlowers');
let count=0;
$('pondTouch').addEventListener('click',e=>{
 const p=position(e,pond);pond.classList.add('touched');
 ripple(flowers,p[0],p[1],3);
 const img=document.createElement('img');img.src='assets/lotus.webp';img.alt='';img.className='floating-lotus';
 const rect=pond.getBoundingClientRect();
 img.style.left=Math.min(rect.width-27,Math.max(27,p[0]))+'px';img.style.top=Math.min(rect.height-27,Math.max(27,p[1]))+'px';
 img.style.setProperty('--dx',((Math.random()-.5)*100)+'px');img.style.setProperty('--rot',((Math.random()-.5)*85)+'deg');
 flowers.append(img);while(flowers.querySelectorAll('.floating-lotus').length>9)flowers.querySelector('.floating-lotus')?.remove();
 if(!reduced())setTimeout(()=>img.remove(),6300);
 count++;
 $('blessingStatus').textContent=count===1?'May Allah bless our union. Touch the water again to float another lotus.':'May Allah grant love, mercy and barakah to our union.';
});
$('share').addEventListener('click',async()=>{
 try{
  const data={title:'Aarif & Sana — A River of Blessings',text:'You are invited to celebrate our Nikah.',url:location.href};
  if(navigator.share)await navigator.share(data);
  else if(navigator.clipboard&&location.protocol!=='file:'){await navigator.clipboard.writeText(location.href);$('share').textContent='Link copied';setTimeout(()=>$('share').textContent='Share invitation',2400);}
  else {$('share').textContent='Copy the page address';$('shareStatus').textContent='Please copy the invitation address from your browser.';}
 }catch(e){if(e.name!=='AbortError')$('share').textContent='Copy the page address';}
});
syncMusic();
