/* Red Cotton alerts: shows a notification when Knuckz posts or goes live. No caching, no tracking. */
var ICON='https://feed.redcottonofficial.com/app/icon-feed-192.png';
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('push',function(e){
  var d={};
  try{d=e.data?e.data.json():{}}catch(x){d={body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Red Cotton',{
    body:d.body||'',icon:ICON,badge:ICON,tag:d.tag||'redcotton',renotify:true,
    data:{url:d.url||'https://redcottonofficial.com/feed.html'}
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var url=(e.notification.data&&e.notification.data.url)||'https://redcottonofficial.com/feed.html';
  if(url.indexOf('https://redcottonofficial.com/')!==0&&url.indexOf('https://www.redcottonofficial.com/')!==0)url='https://redcottonofficial.com/feed.html';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){var c=list[i];if(c.url.indexOf('/feed')>-1&&'focus' in c){return c.focus().then(function(w){return w.navigate?w.navigate(url):w})}}
    return self.clients.openWindow(url);
  }));
});
