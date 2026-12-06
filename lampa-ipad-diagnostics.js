/* Lampa iPad Diagnostics v1.1 — local passive diagnostics */
(function () {
'use strict';
if(window.__lampaIpadDiagnostics)return;
window.__lampaIpadDiagnostics=true;
var logs=[],last='',active=false,started=Date.now(),bar;
function log(type,data){logs.push({ms:Date.now()-started,type:type,data:data});if(logs.length>2000)logs.shift();}
function clean(s){return String(s||'').replace(/https?:\/\/[^\s"'<>]+/gi,'[URL]').replace(/(?:bearer\s+|(?:token|password|api[_-]?key|authorization)\s*[:=]\s*)[^\s,;]+/gi,'[REDACTED]').slice(0,200);}
function info(el){if(!el||!el.tagName)return null;var s=getComputedStyle(el),r=el.getBoundingClientRect();return {tag:el.tagName,cls:clean(typeof el.className==='string'?el.className:''),display:s.display,visibility:s.visibility,opacity:s.opacity,pointerEvents:s.pointerEvents,zIndex:s.zIndex,width:Math.round(r.width),height:Math.round(r.height)};}
function snapshot(){var v=document.querySelector('video'),l=window.Lampa,c='unknown',click='unknown';try{if(l&&l.Controller&&typeof l.Controller.enabled==='function'){var x=l.Controller.enabled();c=typeof x==='string'?clean(x):clean(x&&x.name||'unknown');}}catch(e){}try{if(l&&l.DeviceInput&&typeof l.DeviceInput.canClick==='function')click=l.DeviceInput.canClick();}catch(e){}return {video:!!v,paused:v?v.paused:null,readyState:v?v.readyState:null,networkState:v?v.networkState:null,fullscreen:!!(document.fullscreenElement||document.webkitFullscreenElement||(v&&v.webkitDisplayingFullscreen)),visibility:document.visibilityState,controller:c,canClick:typeof click==='boolean'?click:'unknown',panels:Array.prototype.slice.call(document.querySelectorAll('.player,.player-video,.player-panel,.player-controls,[class*="player-panel__"]'),0,35).map(info)};}
function sample(force){try{var s=snapshot(),str=JSON.stringify(s);if(force||str!==last){last=str;log('state',s);}}catch(e){log('diagnostic-error',clean(e.name));}}
function capture(e){if(!active||(bar&&bar.contains(e.target)))return;var p=e.changedTouches&&e.changedTouches[0]||e,hit=null;try{if(typeof p.clientX==='number')hit=document.elementFromPoint(p.clientX,p.clientY);log(e.type,{target:info(e.target),hit:info(hit),pointerType:e.pointerType||null});setTimeout(function(){if(active){log('event-result',{event:e.type,prevented:e.defaultPrevented});sample(true);}},100);}catch(err){}}
['touchstart','touchend','touchcancel','pointerdown','pointerup','click'].forEach(function(n){document.addEventListener(n,capture,{capture:true,passive:true});});
['fullscreenchange','webkitfullscreenchange','visibilitychange','webkitbeginfullscreen','webkitendfullscreen'].forEach(function(n){document.addEventListener(n,function(){if(active){log(n,{});sample(true);}},true);});
window.addEventListener('error',function(e){if(active)log('error',{message:clean(e.message||'resource error'),line:e.lineno||null});},true);
window.addEventListener('unhandledrejection',function(e){if(active)log('rejection',{name:clean(e.reason&&e.reason.name||'Error'),message:clean(e.reason&&e.reason.message||'')});});
function report(){return JSON.stringify({version:'1.1',started:new Date(started).toISOString(),userAgent:navigator.userAgent,screen:{width:screen.width,height:screen.height,touchPoints:navigator.maxTouchPoints},logs:logs},null,2);}
function exportLogs(){sample(true);var blob=new Blob([report()],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='lampa-ipad-diagnostics.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},60000);}
function mount(){if(!document.body||(bar&&bar.isConnected))return;bar=document.createElement('div');bar.style.cssText='position:fixed;top:8px;right:8px;z-index:2147483647;display:flex;gap:6px;max-width:95vw;font:14px system-ui;';
function add(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='background:#222;color:white;border:1px solid #aaa;border-radius:8px;padding:9px;touch-action:manipulation;';b.addEventListener('click',function(e){e.stopPropagation();fn(b);});bar.appendChild(b);}
add(active?'Стоп':'Запись',function(b){if(!active){logs=[];started=Date.now();last='';active=true;b.textContent='Стоп';sample(true);}else{sample(true);active=false;b.textContent='Запись';}});
add('Ошибка',function(b){if(active){log('USER_MARK: controls missing',{});sample(true);b.textContent='Отмечено';setTimeout(function(){b.textContent='Ошибка';},1500);}});
add('Экспорт',exportLogs);document.body.appendChild(bar);}
setInterval(function(){mount();if(active)sample(false);},500);mount();
})();
