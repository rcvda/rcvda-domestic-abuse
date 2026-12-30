/* RCVDA Domestic Abuse dashboard - front end. Hand-built SVG, no external libraries.
 * Cleveland against the North East and England & Wales over time: MARAC caseload,
 * police-recorded crime, the criminal justice response and victim-services provision.
 * Data live from jsDelivr with a bundled fallback. Area colours per DESIGN.md; counts carried
 * behind every rate; sources through a single registry; theme-aware tooltips. */
(function(){
"use strict";
var SVGNS="http://www.w3.org/2000/svg";
function el(t,at){var e=document.createElementNS(SVGNS,t);if(at)for(var k in at){if(k==="fill"||k==="stroke")e.style[k]=at[k];else e.setAttribute(k,at[k]);}return e;}
function H(t,cls,html){var e=document.createElement(t);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function commas(n){return n==null?"\u2014":Number(n).toLocaleString();}
/* Colours stay as live CSS variables, so charts follow the site theme switch without a redraw. */
function cvar(host,n){return "var("+n+")";}
function loadJSON(src,fb){return fetch(src,{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json();}).catch(function(){return fetch(fb,{cache:"no-store"}).then(function(r){return r.json();});});}

var TIP;
function tip(host){if(!TIP)TIP=H("div","rda-tip");var root=host.closest(".rcvda-domestic-abuse");if(TIP.parentNode!==root)root.appendChild(TIP);return TIP;}
function tipShow(host,e,html){var t=tip(host);t.innerHTML=html;t.style.opacity="1";tipMove(e);}
function tipMove(e){if(!TIP)return;var x=e.clientX+14,y=e.clientY+14,w=TIP.offsetWidth,h=TIP.offsetHeight;if(x+w>innerWidth)x=e.clientX-w-14;if(y+h>innerHeight)y=e.clientY-h-14;TIP.style.left=x+"px";TIP.style.top=y+"px";}
function tipHide(){if(TIP)TIP.style.opacity="0";}

var SERIES_COL={"Cleveland":"--rda-cle","North East":"--rda-ne","England and Wales":"--rda-ew","England":"--rda-ew"};
function col(host,geo){return cvar(host,SERIES_COL[geo]||"--rda-ref","#12436D");}

function nice(mn,mx,n){var raw=(mx-mn)/n||1,m=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)),f=raw/m,st=(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*m;return{lo:Math.floor(mn/st)*st,hi:Math.ceil(mx/st)*st,st:st};}

/* Charts are drawn at the width they occupy, so text is always its true size; render() redraws them when the width changes. */
function size(host){var W=Math.round(host.clientWidth)||720;return{W:W,H:W<480?240:W>900?320:280,L:W<480?46:54};}
/* Year labels: as many as fit, counted back from the latest so the latest is always shown. */
function every(labels,slot){var need=Math.max.apply(null,labels.map(function(l){return String(l).length;}))*7.4+8;return Math.max(1,Math.ceil(need/slot));}

/* Generic multi-series line chart.
 * opts: labels[], series:[{name,color,vals[],raw[]?}], yfmt(v), tipRow(i)->html */
function lineChart(host,opts){
  var z=size(host),W=z.W,Ht=z.H,pad={l:z.L,r:30,t:14,b:36};
  var labels=opts.labels,ser=opts.series;
  var all=opts.max!=null?[opts.max]:[];ser.forEach(function(s){s.vals.forEach(function(v){if(v!=null)all.push(v);});});
  var mn=Math.min.apply(null,all),mx=Math.max.apply(null,all);
  var nt=nice(0,mx,4);mn=nt.lo;mx=nt.hi;
  var iw=W-pad.l-pad.r,ih=Ht-pad.t-pad.b;
  function X(i){return pad.l+(labels.length<2?iw/2:i/(labels.length-1)*iw);}
  function Y(v){return pad.t+ih-(v-mn)/(mx-mn)*ih;}
  var s=el("svg",{viewBox:"0 0 "+W+" "+Ht,"class":"rda-chart",preserveAspectRatio:"xMidYMid meet",role:"img","aria-label":opts.aria||opts.title||"chart"});
  var line=cvar(host,"--rda-line","#d0d7e2"),muted=cvar(host,"--rda-muted","#5a6b8c");
  var ticks=Math.round((mx-mn)/nt.st);
  for(var g=0;g<=ticks;g++){var yv=mn+(mx-mn)*g/ticks,yy=Y(yv);
    s.appendChild(el("line",{x1:pad.l,y1:yy,x2:W-pad.r,y2:yy,stroke:line,"stroke-width":1}));
    var tl=el("text",{x:pad.l-6,y:yy+3,"text-anchor":"end","font-size":13,fill:muted});tl.textContent=opts.yfmt?opts.yfmt(yv):Math.round(yv);s.appendChild(tl);}
  var ev=every(labels,iw/Math.max(1,labels.length-1));
  labels.forEach(function(lb,i){ if((labels.length-1-i)%ev) return; var xl=el("text",{x:X(i),y:Ht-10,"text-anchor":"middle","font-size":13,fill:muted});xl.textContent=lb;s.appendChild(xl);});
  ser.forEach(function(se){
    var c=se.color,d="",pts=[];
    se.vals.forEach(function(v,i){if(v==null)return;var x=X(i),y=Y(v);d+=(d?"L":"M")+x.toFixed(1)+" "+y.toFixed(1);pts.push([x,y,i]);});
    s.appendChild(el("path",{d:d,fill:"none",stroke:c,"stroke-width":se.w||2.5,"stroke-linejoin":"round","stroke-linecap":se.dash?"butt":"round","stroke-dasharray":se.dash||"none"}));
    if(!se.dash)pts.forEach(function(p){s.appendChild(el("circle",{cx:p[0],cy:p[1],r:se.w?2.6:2.2,fill:c}));});
  });
  /* hover columns */
  labels.forEach(function(lb,i){
    var hit=el("rect",{x:X(i)-iw/(labels.length)/2,y:pad.t,width:iw/labels.length,height:ih,fill:"transparent"});
    hit.style.cursor="crosshair";
    hit.addEventListener("mouseenter",function(e){tipShow(host,e,opts.tipRow(i));});
    hit.addEventListener("mousemove",tipMove);
    hit.addEventListener("mouseleave",tipHide);
    s.appendChild(hit);
  });
  host.innerHTML="";host.appendChild(s);
}

var CLIP=0;
/* Bars + reference line, always on ONE shared axis so the two can be compared by eye. opts: labels, bars{name,color,vals,raw?}, line{name,color,vals,fmt}, tipRow */
function barLine(host,opts){
  var z=size(host),W=z.W,Ht=z.H,pad={l:z.L,r:12,t:14,b:36};
  var labels=opts.labels,bars=opts.bars,ln=opts.line;
  var nb=nice(0,Math.max.apply(null,bars.vals.concat(ln?ln.vals:[]).filter(function(v){return v!=null;})),4),bmax=nb.hi,bt=Math.round(bmax/nb.st);
  var iw=W-pad.l-pad.r,ih=Ht-pad.t-pad.b,bw=iw/labels.length*0.62;
  function X(i){return pad.l+(i+0.5)/labels.length*iw;}
  function YB(v){return pad.t+ih-(v/bmax)*ih;}
  var s=el("svg",{viewBox:"0 0 "+W+" "+Ht,"class":"rda-chart",preserveAspectRatio:"xMidYMid meet",role:"img","aria-label":opts.aria||opts.title});
  var line=cvar(host,"--rda-line","#d0d7e2"),muted=cvar(host,"--rda-muted","#5a6b8c");
  for(var g=0;g<=bt;g++){var yv=nb.st*g,yy=YB(yv);s.appendChild(el("line",{x1:pad.l,y1:yy,x2:W-pad.r,y2:yy,stroke:line,"stroke-width":1}));var tl=el("text",{x:pad.l-6,y:yy+3,"text-anchor":"end","font-size":13,fill:muted});tl.textContent=Math.round(yv).toLocaleString();s.appendChild(tl);}
  var ev=every(labels,iw/labels.length);
  labels.forEach(function(lb,i){ if((labels.length-1-i)%ev) return; var xl=el("text",{x:X(i),y:Ht-10,"text-anchor":"middle","font-size":13,fill:muted});xl.textContent=lb;s.appendChild(xl);});
  bars.vals.forEach(function(v,i){if(v==null)return;var x=X(i)-bw/2,y=YB(v);s.appendChild(el("rect",{x:x,y:y,width:bw,height:(pad.t+ih-y),fill:bars.color,rx:2}));});
  /* Reference level: edge to edge, as one flat segment per category (a level set each year) or, with line.continuous, one unbroken
     line (a level that drifts, such as a population benchmark). Drawn in the line colour, then again in the
     card colour clipped to the bars, so the same dashes read on the background and across a tall bar. */
  if(ln){var sw=iw/labels.length,per=sw/Math.max(1,Math.round(sw/12)),d="",cid="rda-clip-"+(++CLIP),cp=el("clipPath",{id:cid});
    if(ln.continuous){var pts=[];ln.vals.forEach(function(v,i){if(v!=null)pts.push([X(i),YB(v)]);});
      d="M"+pad.l+" "+pts[0][1].toFixed(1)+pts.map(function(q){return "L"+q[0].toFixed(1)+" "+q[1].toFixed(1);}).join("")+"H"+(W-pad.r);}
    else ln.vals.forEach(function(v,i){if(v==null)return;var y=YB(v).toFixed(1);d+="M"+(pad.l+i*sw).toFixed(2)+" "+y+"H"+(pad.l+(i+1)*sw).toFixed(2);});
    bars.vals.forEach(function(v,i){if(v!=null)cp.appendChild(el("rect",{x:X(i)-bw/2,y:YB(v),width:bw,height:pad.t+ih-YB(v)}));});
    s.appendChild(cp);
    var da=(per*2/3).toFixed(3)+" "+(per/3).toFixed(3);
    s.appendChild(el("path",{d:d,fill:"none",stroke:ln.color,"stroke-width":2.5,"stroke-dasharray":da}));
    s.appendChild(el("path",{d:d,fill:"none",stroke:"var(--rda-card)","stroke-width":2.5,"stroke-dasharray":da,"clip-path":"url(#"+cid+")"}));
  }
  labels.forEach(function(lb,i){var hit=el("rect",{x:pad.l+i/labels.length*iw,y:pad.t,width:iw/labels.length,height:ih,fill:"transparent"});hit.style.cursor="crosshair";hit.addEventListener("mouseenter",function(e){tipShow(host,e,opts.tipRow(i));});hit.addEventListener("mousemove",tipMove);hit.addEventListener("mouseleave",tipHide);s.appendChild(hit);});
  host.innerHTML="";host.appendChild(s);
}

/* Grouped bars: one group per borough in its fixed colour, one bar per year from pale (earliest) to full colour (latest).
   opts: years[], max, groups:[{label,color,vals[],ref?}], tipRow(i). Every bar carries its value; where the bars are too narrow for that, the first and latest do. */
var BOR_COL={E06000001:"--rda-har",E06000002:"--rda-mid",E06000003:"--rda-red",E06000004:"--rda-sto"};
function shade(i,n){return n<2?1:0.35+0.65*i/(n-1);}
function groupBars(host,opts){
  var z=size(host),W=z.W,Ht=z.H,pad={l:W<480?30:40,r:6,t:18,b:46},gs=opts.groups,ny=opts.years.length;
  var nt=nice(0,opts.max,4),hi=nt.hi,iw=W-pad.l-pad.r,ih=Ht-pad.t-pad.b,sw=iw/gs.length,bw=sw*0.8/ny;
  function Y(v){return pad.t+ih-v/hi*ih;}
  var s=el("svg",{viewBox:"0 0 "+W+" "+Ht,"class":"rda-chart",preserveAspectRatio:"xMidYMid meet",role:"img","aria-label":opts.aria});
  function text(x,y,str,at){var t=el("text",{x:x,y:y,"text-anchor":(at&&at.anchor)||"middle","font-size":(at&&at.fs)||13,fill:(at&&at.fill)||"var(--rda-muted)"});t.textContent=str;s.appendChild(t);return t;}
  for(var g=0;g<=Math.round(hi/nt.st);g++){var yv=nt.st*g,yy=Y(yv);s.appendChild(el("line",{x1:pad.l,y1:yy,x2:W-pad.r,y2:yy,stroke:"var(--rda-line)","stroke-width":1}));text(pad.l-6,yy+4,String(yv),{anchor:"end"});}
  gs.forEach(function(gr,i){var x0=pad.l+i*sw+sw*0.1,cx=pad.l+(i+0.5)*sw;
    gr.vals.forEach(function(v,j){if(v==null)return;s.appendChild(el("rect",{x:x0+j*bw+1,y:Y(v),width:bw-2,height:pad.t+ih-Y(v),fill:gr.color,"fill-opacity":shade(j,ny),rx:2}));});
    if(gr.ref!=null)s.appendChild(el("line",{x1:pad.l+i*sw+sw*0.04,y1:Y(gr.ref),x2:pad.l+(i+1)*sw-sw*0.04,y2:Y(gr.ref),stroke:"var(--rda-ref)","stroke-width":2.5,"stroke-dasharray":"6 3"}));
    gr.vals.forEach(function(v,j){if(v==null||(String(v).length*7>bw+3&&j&&j<ny-1))return;var y=Y(v)-5;if(gr.ref!=null&&Math.abs(y-4-Y(gr.ref))<9)y=Y(gr.ref)-6;var t=text(x0+(j+0.5)*bw,y,String(v),{fs:12,fill:"var(--rda-ink)"});t.style.fontWeight=j===ny-1?"700":"400";});
    var two=/^(Redcar &) (Cleveland)$|^(Stockton-)(on-Tees)$/.exec(gr.label),ls=two?[two[1]||two[3],two[2]||two[4]]:[gr.label];
    ls.forEach(function(l,k){text(cx,pad.t+ih+18+k*15,l);});
    var hit=el("rect",{x:pad.l+i*sw,y:pad.t,width:sw,height:ih,fill:"transparent"});hit.style.cursor="crosshair";hit.addEventListener("mouseenter",function(e){tipShow(host,e,opts.tipRow(i));});hit.addEventListener("mousemove",tipMove);hit.addEventListener("mouseleave",tipHide);s.appendChild(hit);
  });
  host.innerHTML="";host.appendChild(s);
}
/* Stacked columns: one column per year, split into named parts. opts: labels[], parts:[{name,color,ink,vals[]}], tipRow(i).
   A part tall enough for text carries its value. */
function stackBars(host,opts){
  var z=size(host),W=z.W,Ht=z.H,pad={l:z.L,r:12,t:14,b:36},n=opts.labels.length;
  var tot=opts.labels.map(function(l,i){return opts.parts.reduce(function(t,p){return t+(p.vals[i]||0);},0);});
  var nt=nice(0,Math.max.apply(null,tot),4),hi=nt.hi,iw=W-pad.l-pad.r,ih=Ht-pad.t-pad.b,sw=iw/n,bw=Math.min(sw*0.62,110);
  var s=el("svg",{viewBox:"0 0 "+W+" "+Ht,"class":"rda-chart",preserveAspectRatio:"xMidYMid meet",role:"img","aria-label":opts.aria});
  function text(x,y,str,anchor,fs,fill){var t=el("text",{x:x,y:y,"text-anchor":anchor,"font-size":fs,fill:fill});t.textContent=str;s.appendChild(t);}
  function Y(v){return pad.t+ih-v/hi*ih;}
  for(var g=0;g<=Math.round(hi/nt.st);g++){var yv=nt.st*g;s.appendChild(el("line",{x1:pad.l,y1:Y(yv),x2:W-pad.r,y2:Y(yv),stroke:"var(--rda-line)","stroke-width":1}));text(pad.l-6,Y(yv)+4,commas(yv),"end",13,"var(--rda-muted)");}
  opts.labels.forEach(function(lb,i){var cx=pad.l+(i+0.5)*sw,b=0;
    opts.parts.forEach(function(p){var v=p.vals[i]||0;if(!v)return;var y1=Y(b+v),h=Y(b)-y1;b+=v;
      s.appendChild(el("rect",{x:cx-bw/2,y:y1+0.75,width:bw,height:Math.max(0.5,h-1.5),fill:p.color}));
      if(h>=11)text(cx,y1+h/2+4,commas(v),"middle",12,p.ink);});
    text(cx,Ht-10,lb,"middle",13,"var(--rda-muted)");
    var hit=el("rect",{x:pad.l+i*sw,y:pad.t,width:sw,height:ih,fill:"transparent"});hit.style.cursor="crosshair";hit.addEventListener("mouseenter",function(e){tipShow(host,e,opts.tipRow(i));});hit.addEventListener("mousemove",tipMove);hit.addEventListener("mouseleave",tipHide);s.appendChild(hit);});
  host.innerHTML="";host.appendChild(s);
}
/* Horizontal bars, one per row, split into parts on one shared scale. opts: rows:[{label,right,parts:[{v,color,hatch}]}], max,
   fill (share the usual chart height between the rows), aria, tipRow(i). The row's own value sits at the right, above its bar. */
var HATCH=0;
function hBars(host,opts){
  var z=size(host),W=z.W,n=opts.rows.length,rh=opts.fill?Math.max(50,Math.floor(z.H/n)):56,Ht=n*rh,bh=Math.min(26,rh-28);
  var s=el("svg",{viewBox:"0 0 "+W+" "+Ht,"class":"rda-chart",preserveAspectRatio:"xMidYMid meet",role:"img","aria-label":opts.aria}),id="rda-hatch-"+(++HATCH);
  var pt=el("pattern",{id:id,width:7,height:7,patternUnits:"userSpaceOnUse",patternTransform:"rotate(45)"});pt.appendChild(el("rect",{width:2.5,height:7,fill:"var(--rda-ref)","fill-opacity":0.55}));s.appendChild(pt);
  opts.rows.forEach(function(r,i){var y=i*rh+Math.max(0,(rh-bh-20)/2),x=0;
    function text(px,str,anchor,bold){var t=el("text",{x:px,y:y+12,"text-anchor":anchor,"font-size":13,fill:"var(--rda-ink)"});if(bold)t.style.fontWeight="700";t.textContent=str;s.appendChild(t);}
    text(0,r.label,"start");text(W,r.right,"end",true);
    r.parts.forEach(function(p){if(!p.v)return;var w=p.v/opts.max*W,q={x:x+0.5,y:y+20,width:Math.max(1.5,w-1.5),height:bh,fill:p.hatch?"url(#"+id+")":p.color};x+=w;var b=el("rect",q);if(p.hatch){b.style.stroke="var(--rda-ref)";b.setAttribute("stroke-width",1);}s.appendChild(b);});
    var hit=el("rect",{x:0,y:i*rh,width:W,height:rh,fill:"transparent"});hit.style.cursor="crosshair";hit.addEventListener("mouseenter",function(e){tipShow(host,e,opts.tipRow(i));});hit.addEventListener("mousemove",tipMove);hit.addEventListener("mouseleave",tipHide);s.appendChild(hit);});
  host.innerHTML="";host.appendChild(s);
}
/* Legend for area lines, with an optional dashed reference level. */
function lineKeys(names,host,ref){var w=legend(names,host);if(ref){var it=H("span","rda-lg");it.innerHTML='<span class="rda-dash"></span>'+esc(ref);w.appendChild(it);}return w;}
function f2(v){return v.toFixed(2);}
function yearKeys(years,ref){var w=H("div","rda-legend");years.forEach(function(y,i){var it=H("span","rda-lg");it.innerHTML='<span class="rda-sw" style="background:var(--rda-ref);opacity:'+shade(i,years.length)+'"></span>'+esc(y);w.appendChild(it);});
  if(ref){var it=H("span","rda-lg");it.innerHTML='<span class="rda-dash"></span>'+esc(ref);w.appendChild(it);}return w;}

function legend(geos,host){var w=H("div","rda-legend");geos.forEach(function(g){var it=H("span","rda-lg");it.innerHTML='<span class="rda-sw" style="background:'+col(host,g)+'"></span>'+esc(g);w.appendChild(it);});return w;}
function keys(items){var w=H("div","rda-legend");items.forEach(function(k){var it=H("span","rda-lg");it.innerHTML='<span class="rda-sw'+(k[1]==="hatch"?' rda-hatch"':'" style="background:var('+k[1]+')"')+'></span>'+esc(k[0]);w.appendChild(it);});return w;}
function idx(a){var b=a[0];return a.map(function(v){return v==null||!b?null:Math.round(v/b*1000)/10;});}

/* Glossary rollovers from the shared rcvda-glossary feed (combined clr lens): the first mention of each wired term only.
   Definitions are never written here. Links, sources, keys, charts and the masthead are skipped. */
var GLOSS_WIRE=["domestic-abuse","marac","safelives","cleveland","csew","council-of-europe"],glN=0;
function glossIndex(g){var by={},list=[];((g&&g.entries)||[]).forEach(function(e){by[e.id]=e;});
  GLOSS_WIRE.forEach(function(id){var e=by[id];if(!e||e.autolink===false)return;var ex=(e.autolink_exclude||[]).map(function(x){return String(x).toLowerCase();});
    [e.term].concat(e.aliases||[]).forEach(function(a){if(!a||ex.indexOf(String(a).toLowerCase())>-1)return;
      list.push({e:e,len:a.length,re:new RegExp("\\b"+String(a).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b",/^[A-Z]{2,}$/.test(a)?"":"i")});});});
  return list.sort(function(a,b){return b.len-a.len;});}
function glChip(e,label){var id="rda-gl-"+(++glN),s=H("span","rda-gl",esc(label)),name=e.full_term||e.term;
  if(e.abbr&&e.abbr!==name)name+=" ("+e.abbr+")";
  s.tabIndex=0;s.setAttribute("aria-describedby",id);
  var pop=H("span","rda-gl-pop",'<b>'+esc(name)+'</b>'+esc(e.definition)+(e.source?'<span class="rda-gl-src">Source: '+(e.source_url?'<a href="'+esc(e.source_url)+'" target="_blank" rel="noopener">'+esc(e.source)+'</a>':esc(e.source))+'</span>':""));
  pop.id=id;pop.setAttribute("role","tooltip");s.appendChild(pop);
  function place(){pop.style.left="0px";var b=pop.getBoundingClientRect(),vw=document.documentElement.clientWidth;if(b.right>vw-8)pop.style.left=Math.max(vw-8-b.right,8-b.left)+"px";}
  s.addEventListener("mouseenter",place);s.addEventListener("focusin",place);
  s.addEventListener("keydown",function(ev){if(ev.key==="Escape")s.blur();});
  return s;}
function gloss(root,list,seen){if(!list||!list.length||!root)return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),nodes=[],t;
  while((t=w.nextNode())){if(t.nodeValue.trim()&&!t.parentNode.closest("a,svg,.rda-h1,.rda-src,.rda-legend,.rda-gl"))nodes.push(t);}
  nodes.forEach(function(node){for(;;){var best=null;
    list.forEach(function(it){if(seen[it.e.id])return;var m=it.re.exec(node.nodeValue);if(m&&(!best||m.index<best.i||(m.index===best.i&&m[0].length>best.x.length)))best={i:m.index,x:m[0],e:it.e};});
    if(!best)return;seen[best.e.id]=1;
    var rest=node.splitText(best.i);rest.nodeValue=rest.nodeValue.slice(best.x.length);node.parentNode.insertBefore(glChip(best.e,best.x),rest);node=rest;}});}

function srcLink(key,reg){var r=reg[key];if(!r)return esc(key);if(r.url)return '<a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.label)+'</a>';return esc(r.label)+' <span class="rda-unlinked">(no public link)</span>';}

/* The body that collects the data, linked through the source registry (plain text only if the feed lacks it). */
function credit(key,text,reg){var r=reg[key];return r&&r.url?'<a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(text)+'</a>':esc(text);}

function render(host,d,terms){
  var reg=d.source_registry||{},geos=d.geographies;
  host.innerHTML="";
  var wrap=H("div");
  var title=host.getAttribute("data-title");
  if(title)wrap.appendChild(H("h2","rda-h1",esc(title)));
  wrap.appendChild(H("p","rda-sub","Local evidence \u2014 Cleveland in North East and national context"));
  if(d.area_definition)wrap.appendChild(H("p","rda-geo",esc(d.area_definition)));

  var tiles=H("div","rda-tiles");
  (d.headline_kpis||[]).forEach(function(k){var t=H("div","rda-tile");t.innerHTML='<div class="rda-tv">'+esc(k.v)+'</div><div class="rda-tk">'+esc(k.k)+'</div><div class="rda-tn">'+esc(k.n)+'</div>';tiles.appendChild(t);});
  wrap.appendChild(tiles);

  var charts=H("div");
  wrap.appendChild(charts);

  var foot=H("div","rda-foot");
  var xl=host.getAttribute("data-cost-url");
  foot.innerHTML='<p><b>Licence.</b> '+esc(d.licence||"")+'</p><p><b>Reading the figures.</b> '+esc(d.framing_note||"")+'</p>'+(xl&&d.cross_link?'<p><a class="rda-xlink" href="'+esc(xl)+'">'+esc(d.cross_link.label)+' \u2192</a></p>':(d.cross_link?'<p class="rda-xlink">'+esc(d.cross_link.label)+'</p>':''));
  wrap.appendChild(foot);
  host.appendChild(wrap);

  /* House card: title, description, chart, key, "Source:" line. The five parts are the five subgrid tracks shared by the
     row, so charts and source lines sit level across it (WEB-PLATFORM.md, Data dashboards - display rules). */
  function panel(parent,title,note,key,src,full){var p=H("div","rda-panel"+(full?" rda-full":""));p.appendChild(H("p","rda-ch",esc(title)));p.appendChild(H("p","rda-cn",esc(note)));var c=H("div","rda-chart-host");p.appendChild(c);p.appendChild(key);p.appendChild(H("p","rda-src","Source: "+src+"."));parent.appendChild(p);return c;}
  /* Source lines name the body that collects the data first, then where it is published. */
  function pub(origin,text,ons){return credit(origin,text,reg)+", published in "+srcLink(ons,reg);}
  /* MARAC: SafeLives collects; the publishing table for each run of years comes from the source recorded in the data. */
  function maracSrc(rows){var out=[];rows.forEach(function(r){var l=out[out.length-1];if(l&&l.k===r.source)l.b=r.year;else out.push({k:r.source,a:r.year,b:r.year});});
    var yrs=function(o){return " ("+(o.a===o.b?o.a:o.a+" to "+o.b)+")";};
    return credit("safelives_marac","SafeLives MARAC data",reg)+", published in "+out.filter(function(o){return o.k!=="safelives_marac";}).map(function(o){return srcLink(o.k,reg)+yrs(o);}).join(" and ")+
      out.filter(function(o){return o.k==="safelives_marac";}).map(function(o){return "; direct from SafeLives"+yrs(o);}).join("");}
  function grid(){var g=H("div","rda-grid");charts.appendChild(g);return g;}
  function head(t,note){charts.appendChild(H("h3","rda-h2",esc(t)));if(note)charts.appendChild(H("p","rda-cn rda-note",esc(note)));}

  function draw(){
    charts.innerHTML="";
    var m=d.themes.marac.series, rc=d.themes.recorded_crime.series, cj=d.themes.criminal_justice, vs=d.themes.victim_services.series["North East"];
    var myears=m["Cleveland"].map(function(r){return r.year;});
    var cyears=rc["Cleveland"].map(function(r){return r.year;});

    head("Multi-agency risk (MARAC)");
    var g1=grid();
    (function(){var host2=panel(g1,"MARAC cases per 10,000 women","Cases discussed for every 10,000 adult women: Cleveland against the North East and England & Wales.",legend(geos,host),maracSrc(m["Cleveland"]));
      var sers=geos.map(function(gk){return {name:gk,color:col(host,gk),w:gk==="Cleveland"?3.4:2.2,vals:m[gk].map(function(r){return r.per10k;}),raw:m[gk]};});
      lineChart(host2,{labels:myears,series:sers,yfmt:function(v){return Math.round(v);},aria:"MARAC cases per 10,000 women by year",
        tipRow:function(i){var h="<b>"+esc(myears[i])+"</b>";geos.forEach(function(gk){var r=m[gk][i];if(r)h+="<br>"+esc(gk)+": "+r.per10k+" per 10k ("+commas(r.cases)+" cases)";});return h;}});
    })();
    (function(){var host2=panel(g1,"Cleveland \u2014 cases vs recommended level","Cases discussed each year against SafeLives' recommended number for the area.",keys([["Cases discussed","--rda-cle"],["Recommended level","--rda-ref"]]),maracSrc(m["Cleveland"]));
      var cle=m["Cleveland"];
      barLine(host2,{labels:myears,bars:{name:"Cases",color:col(host,"Cleveland"),vals:cle.map(function(r){return r.cases;})},
        line:{name:"Recommended",color:cvar(host,"--rda-ref","#8c97a8"),vals:cle.map(function(r){return r.recommended;})},
        aria:"Cleveland MARAC cases against the recommended level",
        tipRow:function(i){var r=cle[i];return "<b>"+esc(r.year)+"</b><br>"+commas(r.cases)+" cases vs "+commas(r.recommended)+" recommended ("+Math.round(r.cases/r.recommended*100)+"%)<br>Repeat cases: "+commas(r.repeat_n)+" ("+r.repeat_pct+"%)";}});
    })();

    head("Police-recorded crime");
    var g2=grid();
    (function(){var host2=panel(g2,"Recorded DA crimes \u2014 indexed, 2015-16 = 100","Indexed so the trends compare on one scale. Counts cases reaching and recorded by the police; it is not a measure of prevalence.",legend(geos,host),pub("home_office_prc","Home Office police recorded crime","ons_prevalence"));
      var sers=geos.map(function(gk){var abs=rc[gk].map(function(r){return r.crimes;});return {name:gk,color:col(host,gk),w:gk==="Cleveland"?3.4:2.2,vals:idx(abs),raw:abs};});
      lineChart(host2,{labels:cyears,series:sers,yfmt:function(v){return Math.round(v);},aria:"Recorded domestic abuse crimes indexed to 2015-16",
        tipRow:function(i){var h="<b>YE Mar "+esc(cyears[i])+"</b>";sers.forEach(function(se,si){var gk=geos[si];h+="<br>"+esc(gk)+": "+se.vals[i]+" (index) \u2014 "+commas(se.raw[i])+" crimes";});return h;}});
    })();
    (function(){var host2=panel(g2,"Cleveland \u2014 the justice gap","Recorded DA crimes against CPS prosecutions, indexed to 2015-16 = 100.",keys([["Recorded crimes","--rda-duo-a"],["CPS prosecutions","--rda-duo-b"]]),pub("home_office_prc","Home Office police recorded crime","ons_prevalence")+"; "+pub("cps_quarterly","Crown Prosecution Service data","ons_cjs"));
      var crimes=rc["Cleveland"].map(function(r){return r.crimes;});
      var pros=cj.prosecutions["Cleveland"].filter(function(r){return r.year>="2016";});
      var pyears=pros.map(function(r){return r.year;}),pvals=pros.map(function(r){return r.prosecutions;});
      var cCol="var(--rda-duo-a)",eCol="var(--rda-duo-b)";
      lineChart(host2,{labels:cyears,series:[
        {name:"Recorded crimes",color:cCol,w:3.4,vals:idx(crimes),raw:crimes},
        {name:"CPS prosecutions",color:eCol,w:2.5,vals:idx(pvals),raw:pvals}
      ],yfmt:function(v){return Math.round(v);},aria:"Cleveland recorded crimes against prosecutions",
        tipRow:function(i){var pr=cj.prosecutions["Cleveland"].filter(function(r){return r.year===cyears[i];})[0];
          return "<b>YE Mar "+esc(cyears[i])+"</b><br>Recorded crimes: "+commas(crimes[i])+"<br>"+(pr?"CPS prosecutions: "+commas(pr.prosecutions)+"<br>Convictions: "+commas(pr.convictions)+" ("+pr.conviction_pct+"%)":"");}});
    })();

    var sa=d.themes.safe_accommodation;
    if(sa){
      head("Statutory Refuge provision: Cleveland, the North East and England",sa.duty_note);
      var gR=grid();
      head("Statutory Dispersed accommodation: Cleveland, the North East and England",sa.duty_note);
      var gD=grid();
      if(sa.comparators){var cs=sa.comparators,m1=sa.years.length-1;
        var rate=function(c,k,i){return c[k][i]/c.population[i]*10000;};
        var rmax=Math.max.apply(null,[1].concat(cs.map(function(c){return Math.max.apply(null,sa.years.map(function(y,i){return Math.max(rate(c,"refuge",i),rate(c,"dispersed",i));}));})));
        [["refuge","Statutory Refuge bedspaces per 10,000 people","Refuge places commissioned by councils, for every 10,000 people.",true],["dispersed","Statutory Dispersed bedspaces per 10,000 people","Self-contained homes with refuge-level support, as reported by councils, for every 10,000 people.",false]].forEach(function(q){var k=q[0];
          var hc=panel(k==="refuge"?gR:gD,q[1],q[2]+" In "+sa.years[m1]+": "+cs.map(function(c){return c.name+" "+f2(rate(c,k,m1));}).join(", ")+"."+(q[3]?" The dashed line is the Council of Europe benchmark of one.":""),lineKeys(cs.map(function(c){return c.name;}),host,q[3]?"Benchmark":""),srcLink(sa.source,reg)+(q[3]?". Benchmark: "+srcLink("coe_refuge_benchmark",reg):""));
          lineChart(hc,{labels:sa.years,max:rmax,series:(q[3]?[{name:"Benchmark",color:"var(--rda-ref)",w:2,dash:"6 4",vals:sa.years.map(function(){return 1;})}]:[]).concat(cs.map(function(c){return {name:c.name,color:col(host,c.name),w:c.name==="Cleveland"?3.4:2.4,vals:sa.years.map(function(y,i){return rate(c,k,i);})};})),yfmt:function(x){return x.toFixed(1);},aria:q[1]+": Cleveland, North East and England",
            tipRow:function(i){return "<b>"+esc(sa.years[i])+"</b>"+cs.map(function(c){return "<br>"+esc(c.name)+": "+f2(rate(c,k,i))+" \u2014 "+commas(c[k][i])+" bedspaces, "+commas(c.population[i])+" people";}).join("");}});});}
      var bs=sa.boroughs,n=sa.years.length-1,ly=sa.years[n];
      var sum=function(k,i){return bs.reduce(function(t,b){return t+(i==null?b[k]:b[k][i]);},0);};
      var top=Math.max.apply(null,bs.map(function(b){return Math.max.apply(null,b.refuge.concat(b.dispersed,b.benchmark_required));}));
      var tipB=function(b,k,extra){return "<b>"+esc(b.name)+"</b>"+sa.years.map(function(y,i){return "<br>"+esc(y)+": "+commas(b[k][i])+" bedspaces";}).join("")+(extra||"");};
      (function(){var need=sum("population")/10000;
        var host2=panel(gR,"Statutory Refuge bedspaces by borough","Refuge places commissioned by each council, each for one victim and their children. Cleveland had "+sum("refuge",n)+" in "+ly+", against a benchmark of about "+Math.round(need)+". Middlesbrough's fall after 2022-23 is as published; the tables give no reason.",yearKeys(sa.years,"Benchmark for population"),srcLink(sa.source,reg)+". Benchmark: "+srcLink("coe_refuge_benchmark",reg));
        groupBars(host2,{years:sa.years,max:top,groups:bs.map(function(b){return {label:b.name,color:"var("+BOR_COL[b.gss]+")",vals:b.refuge,ref:b.benchmark_required};}),aria:"Statutory Refuge bedspaces by Cleveland borough, "+sa.years[0]+" to "+ly+", against the benchmark",
          tipRow:function(i){var b=bs[i],v=b.refuge[n],q=b.benchmark_required,df=Math.round(Math.abs(q-v)/q*100);return tipB(b,"refuge","<br>Benchmark: about "+Math.round(q)+" for "+commas(b.population)+" people<br>"+ly+": "+df+"% "+(v<q?"short of":"above")+" it");}});
      })();
      (function(){
        var host2=panel(gD,"Statutory Dispersed bedspaces by borough","Self-contained homes with refuge-level support, for people who cannot stay in a shared refuge. Cleveland had "+sum("dispersed",n)+" in "+ly+", up from "+sum("dispersed",0)+" in "+sa.years[0]+".",yearKeys(sa.years),srcLink(sa.source,reg));
        groupBars(host2,{years:sa.years,max:top,groups:bs.map(function(b){return {label:b.name,color:"var("+BOR_COL[b.gss]+")",vals:b.dispersed};}),aria:"Statutory Dispersed bedspaces by Cleveland borough, "+sa.years[0]+" to "+ly,
          tipRow:function(i){return tipB(bs[i],"dispersed");}});
      })();
    }

    head("All refuges for women: North East and England (Women's Aid)");
    var g3=grid();
    (function(){
      var own=vs.filter(function(r){return r.source==="womens_aid_routes";}),ons=vs.filter(function(r){return r.source!=="womens_aid_routes";});
      var src=pub("womens_aid_routes","Women's Aid Routes to Support","ons_victim_services")+(own.length?" ("+ons[0].year+" to "+ons[ons.length-1].year+"); direct from Women's Aid ("+own.map(function(r){return r.year;}).join(", ")+")":"");
      var host2=panel(g3,"North East refuge bed spaces against benchmark","Places for a woman, or a woman and her children, in refuges for women, whether or not the council funds them. Women's Aid publishes no figure for Cleveland. Counted each May. The dashed line is the Council of Europe benchmark of one space per 10,000 people, worked out from the published shortfall.",keys([["Bed spaces","--rda-ne"],["Benchmark level","--rda-ref"]]),src+". Benchmark: "+srcLink("coe_refuge_benchmark",reg));
      var vy=vs.map(function(r){return r.year;});
      barLine(host2,{labels:vy,bars:{name:"Bed spaces",color:col(host,"North East"),vals:vs.map(function(r){return r.bedspaces;})},
        line:{name:"Benchmark",continuous:true,color:"var(--rda-ref)",vals:vs.map(function(r){return r.benchmark_required;})},
        aria:"North East refuge bed spaces against the benchmark",
        tipRow:function(i){var r=vs[i],over=r.shortfall_pct<0;return "<b>"+esc(r.year)+"</b><br>"+commas(r.bedspaces)+" bed spaces<br>"+Math.abs(r.shortfall_pct)+"% "+(over?"above":"short of")+" the benchmark (about "+commas(r.benchmark_required)+" spaces)";}});
      var en=d.themes.victim_services.series["England"];
      if(en){var A=[["North East",vs],["England",en]],last=vs.length-1,rt=function(r){return r.bedspaces/r.benchmark_required;};
        var h3=panel(g3,"Refuge bed spaces per 10,000 people","The same count for the North East and for England, for every 10,000 people. In "+vy[last]+": "+A.map(function(a){return a[0]+" "+f2(rt(a[1][last]));}).join(", ")+". The dashed line is the Council of Europe benchmark of one.",lineKeys(["North East","England"],host,"Benchmark"),src+". Benchmark: "+srcLink("coe_refuge_benchmark",reg));
        lineChart(h3,{labels:vy,series:[{name:"Benchmark",color:"var(--rda-ref)",w:2,dash:"6 4",vals:vy.map(function(){return 1;})}].concat(A.map(function(a){return {name:a[0],color:col(host,a[0]),w:a[0]==="North East"?3.4:2.4,vals:a[1].map(rt)};})),yfmt:function(x){return x.toFixed(1);},aria:"Refuge bed spaces per 10,000 people, North East and England, against the benchmark",
          tipRow:function(i){return "<b>"+esc(vy[i])+"</b>"+A.map(function(a){var r=a[1][i];return "<br>"+esc(a[0])+": "+f2(rt(r))+" \u2014 "+commas(r.bedspaces)+" bed spaces against a benchmark of "+commas(r.benchmark_required);}).join("");}});}
    })();

    var rcm=d.themes.refuge_commissioning;
    if(rcm){
      var gs=grid(),CP=[["statutory","Statutory","--rda-duo-a","--rda-on-a"],["partly","Partly statutory","--rda-part","--rda-on-b"],["non_statutory","Non-statutory","--rda-duo-b","--rda-on-b"],["other","Other","--rda-ew","--rda-on-a"],["no_data","Not known","--rda-nk","--rda-on-b"]];
      var split=function(rows,title,note,unit,aria){
        var ps=CP.filter(function(p){return rows.some(function(r){return r[p[0]];});}),run=[];
        rows.forEach(function(r){var l=run[run.length-1];if(l&&l.k===r.source)l.b=r.year;else run.push({k:r.source,a:r.year,b:r.year});});
        var h=panel(gs,title,note,keys(ps.map(function(p){return [p[1],p[2]];})),run.reverse().map(function(o){return srcLink(o.k,reg)+" ("+(o.a===o.b?o.a:o.a+" to "+o.b)+")";}).join("; "));
        stackBars(h,{labels:rows.map(function(r){return r.year;}),parts:ps.map(function(p){return {name:p[1],color:"var("+p[2]+")",ink:"var("+p[3]+")",vals:rows.map(function(r){return r[p[0]];})};}),aria:aria,
          tipRow:function(i){var r=rows[i];return "<b>"+esc(r.year)+"</b>"+ps.map(function(p){return "<br>"+esc(p[1])+": "+commas(r[p[0]])+" ("+(r[p[0]]/r.total*100).toFixed(1)+"%)";}).join("")+"<br>Total: "+commas(r.total)+" "+unit;}});};
      var ns=rcm.north_east_services,nl=ns[ns.length-1],es=rcm.england_bedspaces,elr=es[es.length-1];
      split(ns,"North East refuges: Statutory and Non-statutory","The number of refuges, not bed spaces: Women's Aid does not publish a regional split of bed spaces. In "+nl.year+", "+nl.statutory+" of "+nl.total+" were statutory, "+nl.partly+" partly and "+nl.non_statutory+" non-statutory. Statutory means the council commissions every place, by contract or grant.","refuges","North East refuges by council commissioning");
      split(es,"England refuge bed spaces: Statutory and Non-statutory","In "+elr.year+", "+commas(elr.statutory)+" of "+commas(elr.total)+" bed spaces were commissioned by a council and "+commas(elr.non_statutory)+" were not. Women's Aid could not establish the position for "+commas(elr.no_data)+".","bed spaces","England refuge bed spaces by council commissioning");
    }
    var vp=d.themes.vcfse_provision;
    if(vp){
      head(vp.title,vp.note);
      var g5=grid(),gF=grid(),g6=grid(),g7=grid(),A2="--rda-duo-a",B2="--rda-duo-b",C2="--rda-part",N2="--rda-nk",V=function(c){return "var("+c+")";};
      (function(){var e=vp.england_benchmark,q=[["Commissioned by councils",e.commissioned,A2],["Not commissioned by councils",e.not_commissioned,B2],["Other or not known",e.other_or_not_known,N2],["Still missing",e.missing,"hatch"]];
        var pc=function(v){return Math.round(v/e.benchmark*100)+"%";};
        var h=panel(g5,"England's refuge bed spaces against the benchmark","The Council of Europe benchmark is one family place in a specialist women's shelter for every 10,000 people, about "+commas(e.benchmark)+" for England. Only refuge is counted, because the benchmark is for shelters. Without the "+commas(e.not_commissioned)+" places that councils do not commission, the shortfall would rise from "+e.shortfall_pct+"% to "+e.shortfall_without_non_commissioned_pct+"%. Services running on "+e.as_at+".",
          keys(q.map(function(k){return [k[0]+": "+commas(k[1])+" ("+pc(k[1])+")",k[2]];})),srcLink(e.source,reg)+". Benchmark: "+srcLink("coe_refuge_benchmark",reg),true);
        hBars(h,{rows:[{label:"England",right:"Benchmark: "+commas(e.benchmark),parts:q.map(function(k){return {v:k[1],color:V(k[2]),hatch:k[2]==="hatch"};})}],max:e.benchmark,aria:"England refuge bed spaces against the benchmark of "+commas(e.benchmark)+": "+q.map(function(k){return k[0]+" "+commas(k[1]);}).join(", "),
          tipRow:function(){return "<b>England, "+esc(e.as_at)+"</b>"+q.map(function(k){return "<br>"+k[0]+": "+commas(k[1])+" ("+pc(k[1])+")";}).join("");}});
      })();
      var fg=d.themes.financial_gap;
      if(fg)(function(){var E=fg.england,C=fg.cleveland,uc="\u00a3"+commas(fg.unit_cost.value),mil=function(v){return "\u00a3"+(v/1e6).toFixed(1)+" million";},k=function(v){return "\u00a3"+commas(Math.round(v/1000)*1000);},ec=[B2,N2,"hatch"],pl=function(v){return Math.round(v*10)/10;};
        var us=fg.unit_cost.sources.map(function(x){return srcLink(x,reg);}).join("; ")+". Benchmark: "+srcLink("coe_refuge_benchmark",reg)+". RCVDA estimate";
        var h=panel(gF,"The financial gap in England","The yearly cost of the "+commas(E.places_gap)+" refuge places between what councils commission and the benchmark, at "+uc+" a place in "+fg.price_year+" prices: about "+mil(E.cost_gap)+". The "+E.rows[0].places+" places that councils do not commission cost about "+mil(E.rows[0].cost)+", met by the VCFSE sector and other funders.",keys(E.rows.map(function(r,i){return [r.group,ec[i]];})),srcLink(E.source,reg)+"; "+us);
        hBars(h,{fill:true,max:Math.max.apply(null,E.rows.map(function(r){return r.cost;})),rows:E.rows.map(function(r,i){return {label:r.group,right:mil(r.cost),parts:[{v:r.cost,color:V(ec[i]),hatch:ec[i]==="hatch"}]};}),aria:"The financial gap in England: "+E.rows.map(function(r){return r.group+" "+mil(r.cost);}).join(", "),
          tipRow:function(i){var r=E.rows[i];return "<b>"+esc(r.group)+"</b><br>"+commas(r.places)+" places at "+uc+"<br>"+mil(r.cost)+" a year";}});
        var h2=panel(gF,"The financial gap in Cleveland","Cleveland needs about "+Math.round(C.places_needed)+" refuge places to meet the benchmark, and councils commission "+C.places_commissioned+". At "+uc+" a place, the other "+Math.round(C.places_gap)+" would cost about "+k(C.cost_gap)+" a year. Either the VCFSE sector and other funders meet that cost, or the places do not exist.",keys([["Cost of places the council commissions",A2],["Gap to the benchmark","hatch"]]),srcLink(C.source,reg)+"; "+us);
        hBars(h2,{fill:true,max:Math.max.apply(null,C.boroughs.map(function(b){return b.cost_commissioned+b.cost_gap;})),rows:C.boroughs.map(function(b){return {label:b.name,right:"Gap: "+k(b.cost_gap),parts:[{v:b.cost_commissioned,color:V(A2)},{v:b.cost_gap,hatch:true}]};}),aria:"The financial gap in Cleveland by borough: "+C.boroughs.map(function(b){return b.name+" "+k(b.cost_gap);}).join(", "),
          tipRow:function(i){var b=C.boroughs[i];return "<b>"+esc(b.name)+"</b><br>Benchmark: "+pl(b.places_needed)+" places<br>Commissioned: "+b.places_commissioned+" ("+k(b.cost_commissioned)+" a year)<br>Gap: "+pl(b.places_gap)+" places ("+k(b.cost_gap)+" a year)";}});
      })();
      (function(){var c=vp.council_funding_cover,q=[["All","all",A2],["Part","part",C2],["None","none",B2],["No answer","no_answer",N2]];
        var h=panel(g6,"Does council funding cover the cost of refuge?",c.respondents+" organisations in England with council funding for refuge, "+c.year+". The figure on each bar is how many had all of that cost met.",keys(q.map(function(k){return [k[0],k[2]];})),srcLink(c.source,reg)+", "+esc(c.table));
        hBars(h,{fill:true,max:c.respondents,rows:c.rows.map(function(r){return {label:r.cost,right:r.all+" of "+c.respondents+" ("+Math.round(r.all/c.respondents*100)+"%)",parts:q.map(function(k){return {v:r[k[1]],color:V(k[2])};})};}),aria:"How far council funding covers refuge costs: "+c.rows.map(function(r){return r.cost+", all met for "+r.all+" of "+c.respondents;}).join("; "),
          tipRow:function(i){var r=c.rows[i];return "<b>"+esc(r.cost)+"</b>"+q.map(function(k){return "<br>"+k[0]+": "+r[k[1]]+" ("+(r[k[1]]/c.respondents*100).toFixed(1)+"%)";}).join("");}});
      })();
      (function(){var w=vp.service_providers,lab=function(r){return (r.count?r.count+" services, ":"")+r.pct.toFixed(1)+"%";};
        var h=panel(g6,"Who runs domestic abuse services?","All services listed in England, not only refuges, on "+w.as_at+". Specialist providers are set up only to deliver domestic abuse services. The source gives a count for councils only.",keys([["Share of listed services",A2]]),srcLink(w.source,reg));
        hBars(h,{fill:true,max:100,rows:w.rows.map(function(r){return {label:r.type,right:lab(r),parts:[{v:r.pct,color:V(A2)}]};}),aria:"Who runs domestic abuse services in England: "+w.rows.map(function(r){return r.type+" "+r.pct+"%";}).join(", "),
          tipRow:function(i){var r=w.rows[i];return "<b>"+esc(r.type)+"</b><br>"+lab(r);}});
      })();
      (function(){var p=vp.council_payments,u=vp.unable_capacity,nm={};u.boroughs.forEach(function(b){nm[b.gss]=b.name;});
        var tot=function(r){return r.paid.reduce(function(a,b){return a+b;},0);},gbp=function(v){return "\u00a3"+commas(Math.round(v));};
        var h=panel(g7,"What Cleveland's councils paid domestic abuse providers, "+p.year,"Published payments, mostly over \u00a3500, for everything these organisations supplied, not only refuge. Some are for other work, such as homelessness support. Halo Project includes Tees Valley Inclusion Project CIC. Not every provider is shown.",keys(p.boroughs.map(function(g){return [nm[g],BOR_COL[g]];})),p.sources.map(function(k){return srcLink(k,reg);}).join("; ")+". RCVDA analysis");
        hBars(h,{fill:true,max:Math.max.apply(null,p.rows.map(tot)),rows:p.rows.map(function(r){return {label:r.provider,right:gbp(tot(r)),parts:r.paid.map(function(v,i){return {v:v,color:V(BOR_COL[p.boroughs[i]])};})};}),aria:"Council payments to domestic abuse providers, "+p.year+": "+p.rows.map(function(r){return r.provider+" "+gbp(tot(r));}).join(", "),
          tipRow:function(i){var r=p.rows[i];return "<b>"+esc(r.provider)+"</b>"+r.paid.map(function(v,j){return v?"<br>"+esc(nm[p.boroughs[j]])+": "+gbp(v):"";}).join("")+"<br>Total: "+gbp(tot(r));}});
        var h2=panel(g7,"Times a household could not be supported because services were full","Each time counts, so a household can appear more than once, and in more than one council's figures. The boroughs are not added together for that reason.",yearKeys(u.years),srcLink(u.source,reg));
        groupBars(h2,{years:u.years,max:Math.max.apply(null,u.boroughs.map(function(b){return Math.max.apply(null,b.instances);})),groups:u.boroughs.map(function(b){return {label:b.name,color:V(BOR_COL[b.gss]),vals:b.instances};}),aria:"Times a household could not be supported because services were full, by Cleveland borough, "+u.years[0]+" to "+u.years[u.years.length-1],
          tipRow:function(i){var b=u.boroughs[i];return "<b>"+esc(b.name)+"</b>"+u.years.map(function(y,j){return "<br>"+esc(y)+": "+commas(b.instances[j])+" times";}).join("");}});
      })();
    }
  }
  /* Page order decides which mention is first: masthead and tiles, then charts, then notes. */
  var top={};[].forEach.call(wrap.children,function(c){if(c!==charts&&c!==foot)gloss(c,terms,top);});
  function drawCharts(){var seen={};for(var k in top)seen[k]=1;draw();gloss(charts,terms,seen);return seen;}
  gloss(foot,terms,drawCharts());
  var last=charts.clientWidth,timer;
  function check(){if(!charts.clientWidth||charts.clientWidth===last)return;clearTimeout(timer);timer=setTimeout(function(){last=charts.clientWidth;tipHide();charts.style.minHeight=charts.offsetHeight+"px";drawCharts();charts.style.minHeight="";},120);}
  if(window.ResizeObserver)new ResizeObserver(check).observe(charts);else window.addEventListener("resize",check);
}

function init(host){
  var src=host.getAttribute("data-src"),fb=host.getAttribute("data-fallback");
  host.innerHTML='<p class="rda-cn">Loading the domestic abuse evidence\u2026</p>';
  var gs=host.getAttribute("data-gloss"),gf=host.getAttribute("data-gloss-fallback");
  var terms=gs?loadJSON(gs,gf||gs).then(glossIndex).catch(function(){return [];}):Promise.resolve([]);
  Promise.all([loadJSON(src,fb),terms]).then(function(v){render(host,v[0],v[1]);}).catch(function(){host.innerHTML='<p class="rda-cn">The domestic abuse evidence could not be loaded.</p>';});
}
function boot(){var ns=document.querySelectorAll(".rcvda-domestic-abuse");for(var i=0;i<ns.length;i++){if(!ns[i].getAttribute("data-init")){ns[i].setAttribute("data-init","1");init(ns[i]);}}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
