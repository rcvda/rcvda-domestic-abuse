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

var SERIES_COL={"Cleveland":"--rda-cle","North East":"--rda-ne","England and Wales":"--rda-ew"};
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
  var all=[];ser.forEach(function(s){s.vals.forEach(function(v){if(v!=null)all.push(v);});});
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
    s.appendChild(el("path",{d:d,fill:"none",stroke:c,"stroke-width":se.w||2.5,"stroke-linejoin":"round","stroke-linecap":"round"}));
    pts.forEach(function(p){s.appendChild(el("circle",{cx:p[0],cy:p[1],r:se.w?2.6:2.2,fill:c}));});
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

function legend(geos,host){var w=H("div","rda-legend");geos.forEach(function(g){var it=H("span","rda-lg");it.innerHTML='<span class="rda-sw" style="background:'+col(host,g)+'"></span>'+esc(g);w.appendChild(it);});return w;}
function keys(items){var w=H("div","rda-legend");items.forEach(function(k){var it=H("span","rda-lg");it.innerHTML='<span class="rda-sw" style="background:var('+k[1]+')"></span>'+esc(k[0]);w.appendChild(it);});return w;}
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
  function head(t){charts.appendChild(H("h3","rda-h2",esc(t)));}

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

    head("Victim-services provision (North East)");
    var g3=grid();
    (function(){var host2=panel(g3,"Refuge bed spaces and shortfall against benchmark","Places for a woman, or a woman and her children, in refuges for women, whether or not the council funds them. Counted each May. The dashed line is the Council of Europe benchmark of one space per 10,000 people, worked out from the published shortfall.",keys([["Bed spaces","--rda-ne"],["Benchmark level","--rda-ref"]]),pub("womens_aid_routes","Women's Aid Routes to Support","ons_victim_services")+". Benchmark: "+srcLink("coe_refuge_benchmark",reg),true);
      var vy=vs.map(function(r){return r.year;});
      barLine(host2,{labels:vy,bars:{name:"Bed spaces",color:col(host,"North East"),vals:vs.map(function(r){return r.bedspaces;})},
        line:{name:"Benchmark",continuous:true,color:"var(--rda-ref)",vals:vs.map(function(r){return r.benchmark_required;})},
        aria:"North East refuge bed spaces and shortfall",
        tipRow:function(i){var r=vs[i];return "<b>"+esc(r.year)+"</b><br>"+commas(r.bedspaces)+" bed spaces<br>"+r.shortfall_pct+"% short of the benchmark (about "+commas(r.benchmark_required)+" spaces)";}});
    })();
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
