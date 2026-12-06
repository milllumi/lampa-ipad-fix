/* Lampa Plugin Audit v1.0 — local inventory only */
(function(){
'use strict';
if(window.__lampaPluginAudit)return;window.__lampaPluginAudit=true;
function safeUrl(s){try{var u=new URL(s,location.href);if(!/^https?:$/.test(u.protocol))return null;u.username='';u.password='';u.search='';u.hash='';return u.href;}catch(e){return null;}}
function parse(v){if(typeof v==='string'){try{return JSON.parse(v);}catch(e){return v;}}return v;}
function collect(){
var entries=[],sources=[],seen=new Set(),visited=new WeakSet();
function add(s,source,enabled){var url=safeUrl(s);if(!url)return;var k=source+'|'+url;if(seen.has(k))return;seen.add(k);entries.push({url:url,source:source,enabled:typeof enabled==='boolean'?enabled:null});}
function scan(v,source,enabled,depth){if(depth>8||v==null)return;v=parse(v);if(typeof v==='string'){if(/^https?:\/\//i.test(v))add(v,source,enabled);return;}if(typeof v!=='object'||visited.has(v))return;visited.add(v);
if(typeof v.enabled==='boolean')enabled=v.enabled;else if(typeof v.status==='boolean')enabled=v.status;else if(typeof v.active==='boolean')enabled=v.active;
Object.keys(v).slice(0,2000).forEach(function(k){if(/^(token|password|secret|authorization|api.?key|account|email|profile)$/i.test(k))return;scan(v[k],source,enabled,depth+1);});}
['plugins','extensions','plugins_list','plugin_list','extensions_list'].forEach(function(k){try{if(window.Lampa&&Lampa.Storage&&typeof Lampa.Storage.get==='function'){var v=Lampa.Storage.get(k,null);if(v!=null){sources.push('Lampa.Storage:'+k);scan(v,'Lampa.Storage:'+k,null,0);}}}catch(e){}});
try{for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(/plugin|extension/i.test(key)&&!/token|password|secret|account|auth/i.test(key)){sources.push('localStorage:'+key);scan(localStorage.getItem(key),'localStorage:'+key,null,0);}}}catch(e){}
Array.from(document.scripts).forEach(function(s){if(s.src)add(s.src,'script element',null);});
try{performance.getEntriesByType('resource').forEach(function(r){if(r.initiatorType==='script'||/\.js(?:[?#]|$)/i.test(r.name))add(r.name,'resource timing',null);});}catch(e){}
return {version:'1.0',time:new Date().toISOString(),sources:sources,entries:entries,note:'Query strings and fragments removed. Unknown enabled status is null. Resource entries do not prove execution.'};}
function mount(){if(!document.body||document.getElementById('lampa-plugin-audit-export'))return;var b=document.createElement('button');b.id='lampa-plugin-audit-export';b.type='button';b.textContent='Плагины';b.style.cssText='position:fixed;top:58px;right:8px;z-index:2147483647;background:#222;color:white;border:1px solid #aaa;border-radius:8px;padding:9px;font:14px system-ui;';b.addEventListener('click',function(e){e.stopPropagation();var data=collect(),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='lampa-plugin-audit.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},60000);});document.body.appendChild(b);}
mount();setInterval(mount,1500);
})();