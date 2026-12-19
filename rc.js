(function(){
'use strict';
var D=document,W=window,B=D.body;
var reduce=!!(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches);
var store=B.classList.contains('rc-store');
function $(i){return D.getElementById(i)}
function el(t,c,h){var e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
/* ---------- menu ---------- */
var L=[['index.html','Home','Start here'],['shop.html','Shop','Merch'],['beats.html','Beats','Beat store'],['music.html','Music','Singles + albums'],['feed.html','Feed','Live + posts'],['story.html','Our Story','History'],['contact.html','Contact','Book + business']];
var menu=el('nav','rcmenu');menu.id='rcmenu';menu.setAttribute('aria-label','Main menu');menu.inert=true;
var h='<button class="rcclose" type="button">Close</button><ol>';
L.forEach(function(l,i){h+='<li><a href="'+l[0]+'"><span class="n">'+(i<9?'0':'')+(i+1)+'</span><b>'+l[1]+'</b><small>'+l[2]+'</small></a></li>'});
h+='</ol><p class="care">100% cotton &middot; Made in Richmond, VA &middot; <a href="privacy.html">Privacy</a></p>';
menu.innerHTML=h;B.appendChild(menu);
var bead=el('button','bead','<span class="sp"></span><span class="tip">'+(store?'☰ Menu':'☰ Menu · pull')+'</span>');bead.id='rcbead';bead.type='button';
bead.setAttribute('aria-label','Open menu');bead.setAttribute('aria-expanded','false');bead.setAttribute('aria-controls','rcmenu');
B.appendChild(bead);
var isOpen=false,used=false;
function setMenu(o){isOpen=o;
 if(o){var r=bead.getBoundingClientRect();menu.style.setProperty('--mx',(r.left+r.width/2)+'px');menu.style.setProperty('--my',(r.top+r.height/2)+'px');}
 menu.classList.toggle('open',o);menu.inert=!o;bead.setAttribute('aria-expanded',o?'true':'false');bead.setAttribute('aria-label',o?'Close menu':'Open menu');
 B.style.overflow=o?'hidden':'';
 if(o){used=true;bead.classList.add('used');setTimeout(function(){var a=menu.querySelector('li a');if(a)a.focus({preventScroll:true})},500)}else{bead.focus({preventScroll:true})}
}
menu.querySelector('.rcclose').onclick=function(){setMenu(false)};
D.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen)setMenu(false)});
menu.addEventListener('click',function(e){if(e.target===menu)setMenu(false)});
/* ---------- stage: cotton + trail ---------- */
var cv=el('canvas');cv.id='rcstage';cv.setAttribute('aria-hidden','true');B.insertBefore(cv,B.firstChild);
var cx=cv.getContext('2d'),SW=0,SH=0,DPR=1,P=[],ptr={x:-999,y:-999,on:false},trail=[],t0=0;
function sizeStage(){DPR=Math.min(W.devicePixelRatio||1,2);SW=W.innerWidth;SH=W.innerHeight;cv.width=SW*DPR;cv.height=SH*DPR;cx.setTransform(DPR,0,0,DPR,0,0);
 var n=Math.min(reduce?60:520,Math.round(SW*SH/2400));P=[];for(var i=0;i<n;i++)P.push(mk(true))}
function mk(any){var big=Math.random()<.07;return{x:Math.random()*SW,y:any?Math.random()*SH:-12,r:big?2.6+Math.random()*2.4:.7+Math.random()*1.5,a:big?.9:.25+Math.random()*.5,vy:.08+Math.random()*.32,ph:Math.random()*6.28,big:big}}
function stage(ts){
 var t=ts/1000;cx.clearRect(0,0,SW,SH);
 for(var i=0;i<P.length;i++){var p=P[i];
  var wx=.18+Math.sin(p.y*.004+t*.35)*.22+Math.sin(t*.7+p.ph)*.08;
  p.x+=wx*(p.big?.8:1);p.y+=p.vy;
  if(ptr.on){var dx=p.x-ptr.x,dy=p.y-ptr.y,d2=dx*dx+dy*dy;if(d2<16900){var d=Math.sqrt(d2)||1,f=(130-d)/130;p.x+=dx/d*f*5;p.y+=dy/d*f*5}}
  if(p.x>SW+14)p.x=-12;if(p.x<-14)p.x=SW+12;if(p.y>SH+14){p.y=-12;p.x=Math.random()*SW}
  cx.globalAlpha=p.a;cx.fillStyle='#F4EBDD';cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);
  if(p.big){cx.arc(p.x+p.r*.9,p.y+p.r*.3,p.r*.8,0,6.283);cx.arc(p.x-p.r*.7,p.y+p.r*.5,p.r*.75,0,6.283)}cx.fill()}
 cx.globalAlpha=1;
 if(trail.length>1){cx.lineCap='round';cx.lineJoin='round';
  for(var k=1;k<trail.length;k++){var a=k/trail.length;cx.strokeStyle='rgba(229,22,31,'+(a*.9)+')';cx.lineWidth=1+a*2.6;cx.beginPath();cx.moveTo(trail[k-1].x,trail[k-1].y);cx.lineTo(trail[k].x,trail[k].y);cx.stroke()}
  if(trail.length>22||(trail.length&&ts-trail[0].t>700))trail.shift()}
 if(!reduce)requestAnimationFrame(stage)}
D.addEventListener('pointermove',function(e){ptr.x=e.clientX;ptr.y=e.clientY;ptr.on=true;if(e.pointerType==='mouse'&&!reduce){trail.push({x:e.clientX,y:e.clientY,t:performance.now()});if(trail.length>24)trail.shift()}},{passive:true});
D.addEventListener('pointerleave',function(){ptr.on=false});
W.addEventListener('touchend',function(){ptr.on=false},{passive:true});
/* ---------- pull cord ---------- */
var RW=170,RH=330,AX=140,AY=0;
var rope=el('canvas');rope.id='rcrope';rope.setAttribute('aria-hidden','true');
var rc=null,pts=[],N=13,SEG=8,drag=false,dpos={x:0,y:0},restY=0,ropeOn=!store;
function sizeRope(){var d=Math.min(W.devicePixelRatio||1,2);rope.width=RW*d;rope.height=RH*d;rc=rope.getContext('2d');rc.setTransform(d,0,0,d,0,0)}
function initRope(){pts=[];for(var i=0;i<N;i++){var y=AY+i*SEG;pts.push({x:AX,y:y,px:AX,py:y})}restY=AY+(N-1)*SEG}
function ropeStep(ts){
 var t=ts/1000;
 for(var i=1;i<N;i++){var p=pts[i],vx=(p.x-p.px)*.985,vy=(p.y-p.py)*.985;p.px=p.x;p.py=p.y;p.x+=vx+Math.sin(t*1.3+i*.4)*.012;p.y+=vy+.55}
 if(drag){var L2=pts[N-1];L2.x=dpos.x;L2.y=dpos.y;L2.px=dpos.x;L2.py=dpos.y}
 for(var it=0;it<9;it++){pts[0].x=AX;pts[0].y=AY;
  for(var j=0;j<N-1;j++){var a=pts[j],b=pts[j+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||.001,df=(d-SEG)/d;
   if(j===0){b.x-=dx*df;b.y-=dy*df}else if(drag&&j+1===N-1){a.x+=dx*df;a.y+=dy*df}else{a.x+=dx*df*.5;a.y+=dy*df*.5;b.x-=dx*df*.5;b.y-=dy*df*.5}}}
 rc.clearRect(0,0,RW,RH);rc.lineCap='round';rc.lineJoin='round';
 function line(c,w,off){rc.strokeStyle=c;rc.lineWidth=w;rc.beginPath();rc.moveTo(pts[0].x+off,pts[0].y);for(var k=1;k<N;k++)rc.lineTo(pts[k].x+off,pts[k].y);rc.stroke()}
 line('rgba(0,0,0,.35)',4.4,1.6);line('#E5161F',3.6,0);line('rgba(255,255,255,.45)',1,-.8);
 var e=pts[N-1];bead.style.transform='translate('+(W.innerWidth-RW+e.x)+'px,'+e.y+'px)';
 requestAnimationFrame(ropeStep)}
function staticRope(){initRope();rc.clearRect(0,0,RW,RH);rc.lineCap='round';rc.strokeStyle='#E5161F';rc.lineWidth=3.6;rc.beginPath();rc.moveTo(AX,AY);rc.lineTo(AX,restY);rc.stroke();bead.style.transform='translate('+(W.innerWidth-RW+AX)+'px,'+restY+'px)'}
function ropeReady(){AY=parseInt(getComputedStyle(D.documentElement).getPropertyValue('--rc-bar'),10)||38;rope.style.top='0';initRope();
 // anchor sits under the banner
 for(var i=0;i<N;i++){pts[i].y=pts[i].py=AY+i*SEG}restY=AY+(N-1)*SEG}
if(ropeOn){
 B.appendChild(rope);sizeRope();ropeReady();
 var down=null;
 bead.addEventListener('pointerdown',function(e){down={x:e.clientX,y:e.clientY,moved:0};drag=!reduce;bead.setPointerCapture(e.pointerId);e.preventDefault()});
 bead.addEventListener('pointermove',function(e){if(!down)return;var l=W.innerWidth-RW,x=e.clientX-l,y=e.clientY;down.moved=Math.max(down.moved,Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y));
  var dx=x-AX,dy=y-AY,d=Math.sqrt(dx*dx+dy*dy),mx=SEG*(N-1)+120;if(d>mx){dx*=mx/d;dy*=mx/d}dpos.x=AX+dx;dpos.y=Math.max(AY+10,AY+dy)});
 function end(e){if(!down)return;var pulled=dpos.y-restY,moved=down.moved;down=null;drag=false;try{bead.releasePointerCapture(e.pointerId)}catch(x){}
  if(moved<8||pulled>46){setMenu(!isOpen)}}
 bead.addEventListener('pointerup',end);bead.addEventListener('pointercancel',function(){down=null;drag=false});
 bead.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();setMenu(!isOpen)}});
 if(reduce)staticRope();else requestAnimationFrame(ropeStep);
}else{bead.addEventListener('click',function(){setMenu(!isOpen)})}
W.addEventListener('resize',function(){sizeStage();if(ropeOn&&reduce)staticRope();});
sizeStage();if(reduce){stage(0)}else{requestAnimationFrame(stage)}
if(ropeOn&&reduce){staticRope()}
/* ---------- scroll progress / thread ---------- */
var prog=B.classList.contains('rc-page')?el('div','rcprog'):null;if(prog)B.appendChild(prog);
var thread=$('thread'),tp=null,tl=0,needle=null,knots=[],stitches=[],startY=0,endY=0;
function buildThread(){if(!thread)return;var home=thread.parentNode,Wd=home.clientWidth,Hh=home.scrollHeight;
 thread.setAttribute('viewBox','0 0 '+Wd+' '+Hh);thread.style.height=Hh+'px';
 var hr=home.getBoundingClientRect(),top=hr.top+W.pageYOffset;
 stitches=[].slice.call(D.querySelectorAll('[data-stitch]'));
 var pts2=[],i;pts2.push({x:Wd*.1,y:stitches.length?stitches[0].getBoundingClientRect().top+W.pageYOffset-top-70:300});
 for(i=0;i<stitches.length-1;i++){var a=stitches[i].getBoundingClientRect(),b=stitches[i+1].getBoundingClientRect();var y=((a.bottom+b.top)/2)+W.pageYOffset-top;pts2.push({x:(i%2?Wd*.82:Wd*.18),y:y})}
 var last=stitches[stitches.length-1].getBoundingClientRect();pts2.push({x:Wd*.5,y:last.bottom+W.pageYOffset-top+60});
 var d='M'+pts2[0].x+' '+pts2[0].y;for(i=1;i<pts2.length;i++){var p0=pts2[i-1],p1=pts2[i],my=(p0.y+p1.y)/2;d+=' C'+p0.x+' '+my+' '+p1.x+' '+my+' '+p1.x+' '+p1.y}
 tp=$('tp');tp.setAttribute('d',d);$('tg').setAttribute('d',d);tl=tp.getTotalLength();tp.style.strokeDasharray=tl;tp.style.strokeDashoffset=tl;
 startY=pts2[0].y+top;endY=pts2[pts2.length-1].y+top;
 var kg=$('knots');kg.innerHTML='';knots=[];for(i=1;i<pts2.length-1;i++){var c=D.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',pts2[i].x);c.setAttribute('cy',pts2[i].y);c.setAttribute('r',7);c.setAttribute('class','knot');kg.appendChild(c);knots.push({c:c,y:pts2[i].y+top})}
 needle=$('needle');onScroll()}
function onScroll(){var y=W.pageYOffset,vh=W.innerHeight;
 if(prog){var m=D.documentElement.scrollHeight-vh;prog.style.height=(m>0?Math.min(1,y/m)*(vh-parseInt(getComputedStyle(D.documentElement).getPropertyValue('--rc-bar'),10)):0)+'px'}
 if(!tp)return;var f=(y+vh*.62-startY)/(endY-startY);f=Math.max(0,Math.min(1,f));var len=tl*f;tp.style.strokeDashoffset=tl-len;
 var p=tp.getPointAtLength(len),q=tp.getPointAtLength(Math.min(tl,len+3)),ang=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI;
 needle.setAttribute('transform','translate('+p.x+','+p.y+') rotate('+ang+')');needle.style.opacity=f>0.002&&f<.998?1:0;
 for(var i=0;i<knots.length;i++){var on=(y+vh*.62)>knots[i].y;knots[i].c.classList.toggle('on',on)}}
W.addEventListener('scroll',function(){requestAnimationFrame(onScroll)},{passive:true});
if(thread){W.addEventListener('load',buildThread);W.addEventListener('resize',function(){setTimeout(buildThread,120)});setTimeout(buildThread,200);if(D.fonts&&D.fonts.ready)D.fonts.ready.then(buildThread)}
else onScroll();
/* patches rise in */
var ps=[].slice.call(D.querySelectorAll('.patch,.rise'));
if('IntersectionObserver' in W&&!reduce){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});ps.forEach(function(p){io.observe(p)})}else ps.forEach(function(p){p.classList.add('in')});
})();
/* live-now pill: shows on every page while Knuckz is streaming */
(function(){
try{
 fetch('https://feed.redcottonofficial.com/api/live').then(function(r){return r.ok?r.json():null}).then(function(l){
  if(!l||!l.on)return;
  var a=document.createElement('a');a.className='livepill';a.href=(/feed\.html/.test(location.pathname)?'':'feed.html')+'#live';
  a.innerHTML='<i></i>LIVE NOW';a.setAttribute('aria-label','Knuckz is live now. Watch on the feed.');
  document.body.appendChild(a);
 }).catch(function(){});
}catch(e){}
})();

/* share buttons: native share sheet on phones, copy-link everywhere else */
(function(){
var tm;function toast(t){var e=document.getElementById('rcshtoast');if(!e){e=document.createElement('div');e.id='rcshtoast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=t;e.className='on';clearTimeout(tm);tm=setTimeout(function(){e.className=''},2200)}
function copy(u){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(function(){toast('Link copied')},function(){toast(u)})}else{var i=document.createElement('input');i.value=u;document.body.appendChild(i);i.select();try{document.execCommand('copy');toast('Link copied')}catch(e){toast(u)}i.remove()}}
window.rcShare=function(title,url,text){if(navigator.share){navigator.share({title:title,text:text||title,url:url}).catch(function(){})}else copy(url)};
window.rcShBtn=function(title,url,text,label){var b=document.createElement('button');b.type='button';b.className='rcsh';b.setAttribute('aria-label','Share '+title);
b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>'+(label===false?'':'<span>Share</span>');
b.onclick=function(e){e.preventDefault();e.stopPropagation();rcShare(title,typeof url==='function'?url():url,text)};return b};
window.rcJump=function(sel){var el=document.querySelector(sel);if(!el)return false;setTimeout(function(){try{el.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){el.scrollIntoView()}el.classList.add('rcflash');setTimeout(function(){el.classList.remove('rcflash')},2600)},250);return true};
})();
