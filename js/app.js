/* 삼봉감리교회 홈페이지 동작. 자료는 data/site.js 한 곳에서만 고칩니다. */
(function(){
'use strict';
var D=window.SB||{},$=function(s,e){return(e||document).querySelector(s)},$$=function(s,e){return[].slice.call((e||document).querySelectorAll(s))};
var q=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- 한국 시각 ---------- */
var base=q.get('now')?new Date(q.get('now')+(/[+Z]/.test(q.get('now'))?'':':00+09:00').replace(/^:00(?=\+)/,q.get('now').length>16?'':':00')):null,loaded=Date.now();
function kst(){var n=base&&!isNaN(base)?new Date(base.getTime()+Date.now()-loaded):new Date();return new Date(n.getTime()+9*3600e3)} // UTC 함수로 읽으면 한국 시각
function ymd(d){return d.toISOString().slice(0,10)}
function addD(d,n){return new Date(d.getTime()+n*864e5)}
var WD=['주일','월','화','수','목','금','토'],WS=['일','월','화','수','목','금','토'];
function mins(t){var a=t.split(':');return +a[0]*60+ +a[1]}
function tl(t){var m=mins(t),h=Math.floor(m/60),x=m%60,h12=h>12?h-12:h,p=h<12?'오전':h<19?'오후':m===1140?'저녁':'밤';return p+' '+h12+':'+('0'+x).slice(-2)}
function md(s){var d=new Date(s+'T00:00:00Z');return(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일('+WS[d.getUTCDay()]+')'}
function tel(h){return h.replace(/0\d{1,2}-\d{3,4}-\d{4}/g,function(n){return'<a class="nw num" href="tel:'+n+'">'+n+'</a>'})}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* 시간이 자주 바뀌는 날: 예외 일정이 비어 있으면 시각을 단정하지 않는다 */
function lunar(d){try{var p=new Intl.DateTimeFormat('en-u-ca-dangi',{month:'numeric',day:'numeric',timeZone:'UTC'}).formatToParts(d),o={};p.forEach(function(x){o[x.type]=x.value});return o.month+'-'+o.day}catch(e){return''}}
function easter(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return Date.UTC(y,Math.floor(n/31)-1,n%31+1)}
function guarded(d){var s=ymd(d),m=s.slice(5);if(/^(12-24|12-25|12-31|01-01)$/.test(m))return true;var e=easter(d.getUTCFullYear()),t=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());if(t===e||t===e-2*864e5)return true;
 for(var i=-1;i<2;i++){var l=lunar(addD(d,i));if(l==='1-1'||l==='8-15')return true}return false}
function specials(s){return(D.special||[]).filter(function(x){return x.date===s})}
function dayEvents(d){var s=ymd(d),w=d.getUTCDay(),sp=specials(s),ev=(D.weekly||[]).filter(function(e){return e.d==='*'||e.d===w}).map(function(e){return{t:e.t,n:e.n,p:e.p,k:e.k}});
 sp.forEach(function(x){if(x.regular){ev.forEach(function(e){if(e.k==='w'&&/낮예배/.test(e.n))e.n=x.n+' '+e.n.replace(/^.*낮예배\s*/,'')})}else ev.push({t:x.t||'',n:x.n,p:'',k:'w',sp:true})});
 return ev.sort(function(a,b){return(a.t?mins(a.t):1439)-(b.t?mins(b.t):1439)})}
function next(){var n=kst(),nm=n.getUTCHours()*60+n.getUTCMinutes();for(var i=0;i<10;i++){var d=addD(n,i),ev=dayEvents(d).filter(function(e){return e.k==='w'});
 for(var j=0;j<ev.length;j++){var e=ev[j],m=e.t?mins(e.t):1439;if(i===0&&m+45<nm)continue;return{d:d,i:i,e:e,on:i===0&&e.t&&m<=nm,g:guarded(d)&&!specials(ymd(d)).length}}}return null}
function when(i){return i===0?'오늘':i===1?'내일':i===2?'모레':''}
function paintNext(){var x=next();if(!x)return;var dt=md(ymd(x.d)),w=when(x.i);
 $$('[data-next]').forEach(function(el){var b=$('b',el),s=$('strong',el),p=$('span',el);
  b.innerHTML=x.on?'지금<br> 예배':'다음<br> 예배';s.textContent=x.e.n;
  p.textContent=x.on?tl(x.e.t)+'에 시작했습니다'+(x.e.p?', '+x.e.p:''):(w?w+', ':'')+dt+' '+(x.e.t?tl(x.e.t):'시각은 전화로 확인해 주세요')+(x.e.p?', '+x.e.p:'');
  if(x.g)p.textContent=(w?w+', ':'')+dt+'. 특별한 날이라 시간이 바뀔 수 있습니다. 전화로 확인해 주세요.'});
 var L=(D.weekly||[]).filter(function(e){return e.d===0&&/낮예배/.test(e.n)});if(L.length)$$('[data-reg]').forEach(function(e){e.innerHTML=L.map(function(v,i){return'<i>'+(i?tl(v.t).replace(/^오전 /,''):'주일 '+tl(v.t))+' '+esc(v.p)+(i<L.length-1?',':'')+'</i>'}).join(' ')})}
function paintToday(){var el=$('[data-today]');if(!el)return;var n=kst(),nm=n.getUTCHours()*60+n.getUTCMinutes(),ev=dayEvents(n),f=false;
 $('h3',el).textContent='오늘 '+(n.getUTCMonth()+1)+'월 '+n.getUTCDate()+'일 '+(n.getUTCDay()?WD[n.getUTCDay()]+'요일':'주일');
 $('ol',el).innerHTML=ev.map(function(e){var past=e.t&&mins(e.t)<nm,c=past?'past':(!f?(f=true,'next'):'');return'<li class="'+c+'"><b class="num">'+(e.t?tl(e.t):'시각 확인')+'</b><span>'+esc(e.n)+(past?'<span class="sr"> (지남)</span>':'')+'</span>'+(e.p?'<em>'+esc(e.p)+'</em>':'')+'</li>'}).join('')}
function paintNow(){var g=$('#nowmark');if(!g)return;var n=kst(),h=n.getUTCHours()+n.getUTCMinutes()/60,ax=JSON.parse(g.dataset.ax),r=ax.rows[n.getUTCDay()],hh=Math.max(ax.h0,Math.min(ax.h1,h)),x=ax.x0+(hh-ax.h0)*ax.k;g.setAttribute('transform','translate('+x.toFixed(1)+' '+r+')');g.style.display=(h<ax.h0-.6||h>ax.h1+.9)?'none':''}
var pvOnce=false;
function paintWeek(){var w=D.week;if(!w)return;try{var o=!pvOnce&&q.has('preview')&&q.get('d');if(o){pvOnce=true;w=D.week=JSON.parse(o);D.special=w.special||D.special;var pv=document.createElement('p');pv.className='pvbar';pv.textContent='미리보기입니다. 실제 홈페이지에는 아직 나가지 않았습니다.';document.body.append(pv);if(q.get('at')){var go=function(){var k=document.getElementById(q.get('at'));if(k)scrollTo({top:k.getBoundingClientRect().top+scrollY-40,behavior:'instant'})};addEventListener('load',function(){setTimeout(go,60)})}}}catch(e){}
 var age=Math.floor((kst()-new Date(w.source+'T00:00:00Z'))/864e5);
 $$('[data-week-old]').forEach(function(e){e.hidden=age<=24});
 $$('[data-week]').forEach(function(el){el.hidden=age>24;if(age>24)return;
  var f={title:w.sermon&&w.sermon.title,text:w.sermon&&w.sermon.text,by:w.sermon&&w.sermon.by,wtitle:w.wed&&w.wed.title,wtext:w.wed&&w.wed.text,wby:w.wed&&w.wed.by};Object.keys(f).forEach(function(k){var e=$('[data-f="'+k+'"]',el);if(e)e.textContent=f[k]||''});
  var wr=$('[data-wed]',el);if(wr)wr.hidden=!f.wtitle;var nb=$('[data-news]',el);if(nb){var nx=(w.news||[])[0];nb.hidden=!nx;if(nx){$('h3',nb).textContent=nx.t;$('p',nb).textContent=nx.p||''}}});
 $$('[data-src]').forEach(function(e){e.textContent=md(w.source).replace(/\(.\)/,'')+' 주보 기준'});
 $$('[data-special]').forEach(function(ul){var t=ymd(kst()),L=(D.special||[]).filter(function(x){return x.date>=t}).slice(0,4);ul.closest('[data-special-box]').hidden=!L.length;if(!L.length)return;
  ul.innerHTML=L.map(function(x){var d=new Date(x.date+'T00:00:00Z');return'<li><time datetime="'+x.date+'" class="num">'+(d.getUTCMonth()+1)+'. '+d.getUTCDate()+'.<small>'+(d.getUTCDay()?WS[d.getUTCDay()]+'요일':'주일')+'</small></time><div><strong>'+esc(x.n)+(x.t?', '+tl(x.t):'')+'</strong><p>'+tel(esc(x.note||''))+'</p></div></li>'}).join('')})}
function paintDday(){var n=kst(),t=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()),k=Math.round((Date.UTC(2028,2,4)-t)/864e5);$$('[data-dday]').forEach(function(e){e.textContent=k>0?'창립 90주년까지 '+k.toLocaleString('ko-KR')+'일':k===0?'오늘은 창립 90주년입니다':'창립 '+(n.getUTCFullYear()-1938-((n.getUTCMonth()<2||(n.getUTCMonth()===2&&n.getUTCDate()<4))?1:0))+'주년을 지나고 있습니다'})}
function tick(){paintNext();paintToday();paintNow()}
paintWeek();tick();paintDday();setInterval(tick,30000);
/* 서버가 있으면 올라온 자료로 바꿔 그린다. 없거나 끊기면 파일에 든 자료를 그대로 쓴다 */
if(D.api&&!q.has('preview')&&window.fetch)fetch(D.api,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.week)return;D.week=j.week;if(j.special)D.special=j.special;paintWeek();tick()}).catch(function(){});
/* 카카오톡 채널, 이메일 등은 자료에 주소가 들어 있을 때만 단추가 나온다 */
$$('[data-contact]').forEach(function(a){var u=(D.contact||{})[a.dataset.contact];if(u){a.href=/^[^:]+@[^:]+$/.test(u)?'mailto:'+u:u;a.hidden=false;var l=a.closest('li');if(l)l.hidden=false}});
/* ---------- 글자 크기 ---------- */
var FS=['','2','3'],FN=['보통','크게','아주 크게'],fs=0;try{fs=+(localStorage.getItem('sb-fs')||0)}catch(e){}
function setFs(i,say){fs=i%3;if(FS[fs])document.documentElement.dataset.fs=FS[fs];else delete document.documentElement.dataset.fs;try{localStorage.setItem('sb-fs',fs)}catch(e){}$$('.fsb').forEach(function(b){b.setAttribute('aria-label','글자 크기: '+FN[fs]+'. 누르면 '+FN[(fs+1)%3]);b.title='글자 크기: '+FN[fs]});if(say){var s=$('#say');if(s)s.textContent='글자 크기 '+FN[fs];dispatchEvent(new Event('resize'))}}
setFs(fs);$$('.fsb').forEach(function(b){b.addEventListener('click',function(){setFs(fs+1,true)})});
/* ---------- 머리말과 전체 메뉴 ---------- */
var hd=$('#hd'),home=document.body.classList.contains('home');
if(home){var on=function(){hd.classList.toggle('on',scrollY>40)};addEventListener('scroll',on,{passive:true});on()}
var mm=$('#mm'),mb=$('.mbtn');
var rest=$$('.skip,.hd,main,.ft,.dock');
function menu(o,quiet){mm.classList.toggle('on',o);mb.setAttribute('aria-expanded',o);document.documentElement.style.overflow=o?'hidden':'';rest.forEach(function(e){e.inert=o});if(o)setTimeout(function(){$('button',mm).focus()},60);else if(!quiet)mb.focus()}
if(mb){mb.addEventListener('click',function(){menu(true)});$('button',mm).addEventListener('click',function(){menu(false)});addEventListener('keydown',function(e){if(e.key==='Escape'&&mm.classList.contains('on'))menu(false)});$$('a',mm).forEach(function(a){a.addEventListener('click',function(){menu(false,true)})});
 mm.addEventListener('keydown',function(e){if(e.key!=='Tab')return;var f=$$('a,button',mm),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){z.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault()}})}
/* ---------- 첫 화면 영상: 사진 먼저, 여유가 있을 때만 영상 ---------- */
var hv=$('#hv');if(hv){var c=navigator.connection||{},slow=c.saveData||/(^|-)[23]g/.test(c.effectiveType||''),pb=$('.pause');
 var ph=matchMedia('(max-width:600px) and (max-aspect-ratio:3/4)').matches,flat=innerWidth<=900&&!ph&&innerWidth>innerHeight;
 var start=function(){if(flat)return;hv.src=ph?hv.dataset.m:hv.dataset.pc;hv.play().then(function(){var s=function(){hv.classList.add('on');if(pb)pb.hidden=false};hv.requestVideoFrameCallback?hv.requestVideoFrameCallback(s):s()}).catch(function(){})};
 if(!calm&&!slow&&!q.has('still')&&!q.has('novid')){if(document.readyState==='complete')setTimeout(start,300);else addEventListener('load',function(){setTimeout(start,300)})}
 /* 대표 사진이 곧 영상의 첫 장면이다. 천천히 한 번 돌고 멈춘다 */
 hv.addEventListener('ended',function(){if(pb)pb.textContent='영상 다시 보기'});
 if(pb)pb.addEventListener('click',function(){if(hv.ended)hv.currentTime=0;if(hv.paused||hv.ended){hv.play();pb.textContent='영상 멈춤'}else{hv.pause();pb.textContent='영상 재생'}});
 if('IntersectionObserver'in window)new IntersectionObserver(function(e){if(!hv.src||hv.ended||(pb&&pb.textContent!=='영상 멈춤'))return;e[0].isIntersecting?hv.play().catch(function(){}):hv.pause()}).observe(hv)}
/* ---------- 네 갈래 길 ---------- */
$$('.paths li a').forEach(function(a,i){var f=function(){$$('.paths-p img').forEach(function(m,j){m.classList.toggle('on',i===j)})};a.addEventListener('mouseenter',f);a.addEventListener('focus',f)});
/* ---------- 종탑 ---------- */
var tw=$('#tower');if(tw){var cv=$('canvas',tw),cx=cv.getContext('2d'),small=innerWidth<=900,N=small?27:52,pre=small?'m':'t',im=[],ps=$$('path',tw),st=$$('.tw-t',tw),last=-1,want=0,run=false;
 ps.forEach(function(p){p.setAttribute('pathLength',1)});
 /* 휴대폰: 글이 끝나는 높이를 재서 그 아래에 종탑을 놓는다 */
 var fit=function(){var m=0;if(innerWidth<=900)st.forEach(function(e){m=Math.max(m,e.offsetTop+e.offsetHeight)});if(m)tw.style.setProperty('--tt',m+'px');else tw.style.removeProperty('--tt');return m};
 if(calm||q.has('still')||innerHeight<560||innerHeight-fit()<240){tw.classList.add('still')}
 else{cv.width=small?468:780;cv.height=small?757:1262;
  var draw=function(k){var i=k;while(i>0&&!(im[i]&&im[i].complete&&im[i].naturalWidth))i--;if(im[i]&&im[i].naturalWidth){cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(im[i],0,0,cv.width,cv.height);last=k;var s=$('img',tw);if(s)s.style.display='none'}};
  var load=function(){if(run)return;run=true;for(var i=0;i<N;i++){(function(i){var g=new Image();g.decoding='async';g.onload=function(){if(i===want||last<0)draw(want)};g.src='tower/'+pre+('0'+i).slice(-2)+'.webp';im[i]=g})(i)}};
  new IntersectionObserver(function(e,o){if(e[0].isIntersecting){load();o.disconnect()}},{rootMargin:'120% 0px'}).observe(tw);
  var ease=function(x){return x<0?0:x>1?1:x*x*(3-2*x)};
  var sc=function(){var r=tw.getBoundingClientRect(),H=tw.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-r.top/H)),k=Math.round(Math.min(1,p/.52)*(N-1));if(k!==want||last<0){want=k;if(run)requestAnimationFrame(function(){draw(want)})}
   ps.forEach(function(s){var a=+s.dataset.a,v=ease((p-.52-a*.1)/.2);s.style.strokeDashoffset=1-v});
   var j=p<.3?0:p<.52?1:p<.8?2:3;st.forEach(function(e,i){e.classList.toggle('on',i===Math.min(j,st.length-1))})};
  addEventListener('scroll',sc,{passive:true});addEventListener('resize',function(){fit();sc()});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);sc()}}
/* ---------- 선교 지도 ---------- */
var wd=$('.world');if(wd){$$('.ln',wd).forEach(function(p,i){p.setAttribute('pathLength',1);p.style.transitionDelay=(i*.13)+'s'});if(calm)wd.classList.add('on');else new IntersectionObserver(function(e,o){if(e[0].isIntersecting){wd.classList.add('on');o.disconnect()}},{threshold:.35}).observe(wd)}
/* ---------- 영상 보기 ---------- */
var CUR=null,capOn=true;
$$('[data-film]').forEach(function(b){b.addEventListener('click',function(){var d=$('#dlg'),o=$('video',d),v=o.cloneNode(false);v.removeAttribute('src');o.replaceWith(v);var c=navigator.connection||{};var sm=b.dataset.filmM&&(innerWidth<900||c.saveData),hd=!sm&&b.dataset.filmHd&&v.canPlayType('video/mp4; codecs="av01.0.08M.10, mp4a.40.2"')==='probably';if(hd)v.addEventListener('error',function(){if(hd){hd=false;v.src=b.dataset.film;v.play().catch(function(){})}});v.src=sm?b.dataset.filmM:hd?b.dataset.filmHd:b.dataset.film;v.poster=b.dataset.poster||'';var cs=(window.SBcap||{})[b.dataset.cap],cb=$('.cap',d);CUR=null;cb.hidden=true;var own=function(){if(!cs||!v.addTextTrack||!window.VTTCue)return;CUR=v.addTextTrack('captions','한국어 자막','ko');CUR.mode='hidden';cs.forEach(function(c){CUR.addCue(new VTTCue(c[0],c[1],c[2]))});CUR.mode=capOn?'showing':'disabled'};if(cs){cb.hidden=false;cb.setAttribute('aria-pressed',capOn);if(location.protocol==='file:')own();else{var tk=document.createElement('track');tk.kind='captions';tk.srclang='ko';tk.label='한국어 자막';tk.default=true;tk.src='video/'+b.dataset.cap+'.vtt';tk.addEventListener('error',function(){tk.remove();own()});v.appendChild(tk);CUR=tk.track;CUR.mode=capOn?'showing':'disabled'}}d.setAttribute('aria-label',b.dataset.title||'영상');d.showModal();v.play().catch(function(){})})});
var dl=$('#dlg');if(dl){var cl=function(){var v=$('video',dl);v.pause();v.removeAttribute('src');v.load()};dl.addEventListener('close',cl);$('button',dl).addEventListener('click',function(){dl.close()});var cb=$('.cap',dl);if(cb)cb.addEventListener('click',function(){if(!CUR)return;var on=CUR.mode!=='showing';capOn=on;CUR.mode=on?'showing':'disabled';cb.setAttribute('aria-pressed',on)});dl.addEventListener('click',function(e){if(e.target===dl)dl.close()})}
/* ---------- 주소 복사 ---------- */
var cp=function(b,t,m){var o=b.dataset.o||(b.dataset.o=b.textContent),ok=function(){b.textContent=m;setTimeout(function(){b.textContent=o},2600)};if(navigator.clipboard&&isSecureContext)navigator.clipboard.writeText(t).then(ok,function(){});else{var x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');ok()}catch(e){}x.remove()}};
$$('[data-copy]').forEach(function(b){b.addEventListener('click',function(){cp(b,b.dataset.copy,'복사했습니다')})});
/* 보내기: 휴대폰은 보내기 창, 안 되는 기기는 글을 복사한다. 공개 주소가 있을 때만 주소를 붙인다 */
$$('[data-share]').forEach(function(b){b.addEventListener('click',function(){var c=$('link[rel=canonical]'),u=c?c.href:'',t=b.dataset.share,s={title:document.title,text:t};if(u)s.url=u;if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share(s).catch(function(){});else cp(b,t+(u?'\n'+u:''),'복사했습니다. 붙여 넣어 보내세요')})});
window.SBtest={next:next,dayEvents:dayEvents,guarded:guarded,kst:kst};
})();
