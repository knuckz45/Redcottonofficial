/* Red Cotton site content: applies edits made in Studio (Site tab). The page's own text is the fallback. */
(function(){
var API='https://feed.redcottonofficial.com',CK='rcsite.v1',orig=new WeakMap(),page=(document.body&&document.body.getAttribute('data-rcp'))||'';
function g(d,k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null}
function safeUrl(u){return /^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+0-9() -]+|#[A-Za-z0-9_-]+|[A-Za-z0-9_\-.\/]+(\.html)?(#[A-Za-z0-9_-]+)?)$/.test(u)}
function safeImg(u){return /^(https:\/\/(feed\.)?redcottonofficial\.com\/(media\/[a-f0-9-]{36}\.(jpg|png|webp|gif)|[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp))|[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp))$/.test(u)}
function keep(el,name,get){var m=orig.get(el);if(!m){m={};orig.set(el,m)}if(!(name in m))m[name]=get();return m[name]}
function rich(el,v){while(el.firstChild)el.removeChild(el.firstChild);
 v.split('\n').forEach(function(line,i){if(i)el.appendChild(document.createElement('br'));
  line.split('**').forEach(function(part,j){if(!part)return;if(j%2){var b=document.createElement('b');b.textContent=part;el.appendChild(b)}else el.appendChild(document.createTextNode(part))})})}
function restoreRich(el,html){el.innerHTML=html}
function apply(d){
 try{
 [].forEach.call(document.querySelectorAll('[data-rc]'),function(el){var k=el.getAttribute('data-rc'),v=g(d,k),isR=el.hasAttribute('data-rc-rich');
  var o=keep(el,'t',function(){return isR?el.innerHTML:el.textContent});
  if(v===null){if(isR)restoreRich(el,o);else if(el.textContent!==o)el.textContent=o}else if(isR)rich(el,v);else el.textContent=v});
 [].forEach.call(document.querySelectorAll('[data-rc-href]'),function(el){var k=el.getAttribute('data-rc-href'),v=g(d,k),o=keep(el,'h',function(){return el.getAttribute('href')});
  var x=v!==null&&safeUrl(v)?v:o;if(x!=null){el.setAttribute('href',x);if(/^https?:/.test(x)&&!/redcottonofficial\.com/.test(x)){el.setAttribute('target','_blank');el.setAttribute('rel','noopener')}}});
 [].forEach.call(document.querySelectorAll('[data-rc-src]'),function(el){var k=el.getAttribute('data-rc-src'),v=g(d,k),o=keep(el,'s',function(){return el.getAttribute('src')});
  var x=v!==null&&safeImg(v)?v:o;if(el.getAttribute('src')!==x)el.setAttribute('src',x)});
 [].forEach.call(document.querySelectorAll('[data-rc-alt]'),function(el){var k=el.getAttribute('data-rc-alt'),v=g(d,k),o=keep(el,'a',function(){return el.getAttribute('alt')});el.setAttribute('alt',v!==null?v:o)});
 [].forEach.call(document.querySelectorAll('[data-rc-end]'),function(el){var k=el.getAttribute('data-rc-end'),v=g(d,k),o=keep(el,'e',function(){return el.getAttribute('data-end')});el.setAttribute('data-end',v!==null&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v:o)});
 [].forEach.call(document.querySelectorAll('[data-rc-hide]'),function(el){var k=el.getAttribute('data-rc-hide'),v=g(d,k);el.setAttribute('data-rc-hidden',v==='1'?'1':'0')});
 [].forEach.call(document.querySelectorAll('[data-rc-lines]'),function(el){var k=el.getAttribute('data-rc-lines'),v=g(d,k),o=keep(el,'l',function(){return el.innerHTML});
  if(v===null){el.innerHTML=o;return}
  var L=v.split('\n').filter(Boolean);if(!L.length){el.innerHTML=o;return}
  while(el.firstChild)el.removeChild(el.firstChild);
  for(var r=0;r<(L.length<4?4:2);r++)L.forEach(function(t){var s=document.createElement('span');s.textContent=t;var i=document.createElement('i');i.innerHTML='&#10022;';el.appendChild(s);el.appendChild(i)});
  var a=el.parentNode;if(a&&a.getAttribute)a.setAttribute('aria-label',L.join('. ')+'.')});
 if(page){
  var t=g(d,page+'.seo.title'),ds=g(d,page+'.seo.desc'),im=g(d,page+'.seo.img');
  function meta(sel,attr,val){var m=document.querySelector(sel);if(m&&val!==null)m.setAttribute(attr,val)}
  if(t!==null){document.title=t;meta('meta[property="og:title"]','content',t);meta('meta[name="twitter:title"]','content',t)}
  if(ds!==null){meta('meta[name="description"]','content',ds);meta('meta[property="og:description"]','content',ds);meta('meta[name="twitter:description"]','content',ds)}
  if(im!==null&&safeImg(im)){var u=/^https?:/.test(im)?im:'https://redcottonofficial.com/'+im;meta('meta[property="og:image"]','content',u);meta('meta[name="twitter:image"]','content',u)}}
 if(window.rcEvent)window.rcEvent();
 }catch(e){}
}
function load(){
 var q=/[?&]rcprev=([A-Za-z0-9_-]{20,80})/.exec(location.search),url=API+'/api/site'+(q?'?p='+q[1]:'');
 if(!q){try{var c=JSON.parse(localStorage.getItem(CK)||'null');if(c&&c.d)apply(c.d)}catch(e){}}
 fetch(url,{cache:q?'no-store':'default'}).then(function(r){return r.ok?r.json():null}).then(function(j){
  if(!j||!j.d)return;
  if(q){apply(j.d);var b=document.createElement('div');b.setAttribute('role','status');b.textContent=j.preview?'PREVIEW: these edits are not published yet':'This preview link has expired';
   b.style.cssText='position:fixed;left:0;right:0;top:0;z-index:2147483000;background:#E9B949;color:#120D0C;text-align:center;font:700 13px system-ui,sans-serif;padding:8px';document.body.appendChild(b);return}
  try{var old=localStorage.getItem(CK),nw=JSON.stringify({v:j.v,d:j.d});if(old!==nw){localStorage.setItem(CK,nw);apply(j.d)}}catch(e){apply(j.d)}
 }).catch(function(){});
}
load();
})();
