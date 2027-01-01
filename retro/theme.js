/* retro/theme.js: the only script the theme adds (injected by theme_build.py after the theme's stylesheet).
   1. Re-fit after H2H / Median. Classic bug, present in Classic too (2026-11-09, 360P and 402P): pressing H2H or Median
      redraws the cards but does not re-run s2Fit, so the Opp / All-play / Luck line stays on one line, runs past its
      box and is cut (it is fitted again only on the next resize). CSS cannot re-run a fitter; this calls Classic's own
      window.__fitAll(). Remove once Classic re-fits by itself. */
(function(){
  /* Desktop (pass 5, 2026-11-12): __fitAll() runs every resize handler, and one of them draws the table and the cards again a moment
     later (debounced), after the fitters have run. In WebKitGTK about one press in three then left the new table's rank chips
     unsized, and one in ten the cards' streak tiles (Classic alone: 0 of 20 presses; it never calls __fitAll() without a real
     resize). After the redraw has settled (350ms, again at 900ms and 2s): a streak tile still unsized -> Classic's own
     window.rrFit(); a table chip still unsized -> Classic's own window.tileFit(). Neither draws anything again. The checks are
     selector matches, no layout read; desktop widths only, and only where Classic's fitter can size a tile at all (text-box trim). */
  var TB=window.CSS&&CSS.supports&&CSS.supports('text-box','trim-both cap alphabetic');
  function chips(){if(!TB||innerWidth<1100)return;
    if(window.rrFit&&document.querySelector('.board .r .sk:not([style*="padding"])'))window.rrFit();
    if(window.tileFit&&document.querySelector('.dtt td .ch:not([style*="padding"])'))window.tileFit()}
  function refit(){requestAnimationFrame(function(){requestAnimationFrame(function(){if(window.__fitAll)window.__fitAll();setTimeout(chips,350);setTimeout(chips,900);setTimeout(chips,2000)})})}
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('#bh,#bm,#bs');if(t)refit()},true);
})();
/* 2. Ink centring of the FAAB tile ("$" + digits) and of the CSS rank tile's digit, on the device-pixel grid.
      Why a script: (a) the ink is not centred in its advance box and CSS cannot see the text ("$" left bearing .0518em, last
      digit's right bearing .0193em for "4" to .0699em for "7"); (b) engines snap a text run's origin and a box's edges to
      device pixels separately, so a tile at a fractional position shows up to 2 device pixels more room on one side.
      Method: glyph ink from the font's own outlines (table G below: left bearing, right bearing, lowest and highest point,
      in em, wdth 75; read from retro/fonts with fontTools, never from a canvas); for each tile take its painted edges
      (document position rounded to device pixels), then choose the whole device pixel for the text origin (across) and for
      the baseline (down) that leaves the most equal gaps, and express it as text-indent / padding-top. Result by
      construction: gaps differ by at most 1 device pixel each way. Vertical centring is on the whole ink box; for "$NN" that
      is the digits' cap band too, because "$" overshoots it by the same .1em above and below.
      Phones only (below 1100px; desktop rows are zoomed 1.1 and keep the CSS defaults). Runs after every run of Classic's
      tnFit (load, fonts, resize, H2H / Median redraw). Reads first, then writes. Needs text-box trim; without it nothing is set. */
(function(){
  var K=.875,ADV=.6,G={700:{"$":[0.0518,0.0436,-0.1,0.9],"0":[0.029,0.029,-0.019,0.819],"1":[0.0777,0.0377,0.0,0.8],"2":[0.054,0.054,0.0,0.819],"3":[0.049,0.049,-0.019,0.819],"4":[0.0332,0.0193,0.0,0.8],"5":[0.0468,0.0493,-0.019,0.8],"6":[0.046,0.046,-0.019,0.8],"7":[0.0699,0.0699,0.0,0.8],"8":[0.0473,0.0473,-0.019,0.819],"9":[0.046,0.046,0.0,0.819]},800:{"$":[0.042,0.04,-0.1,0.9],"0":[0.02,0.02,-0.02,0.82],"1":[0.07,0.03,0.0,0.8],"2":[0.045,0.045,0.0,0.82],"3":[0.04,0.04,-0.02,0.82],"4":[0.026,0.01,0.0,0.8],"5":[0.036,0.04,-0.02,0.8],"6":[0.036,0.036,-0.02,0.8],"7":[0.064,0.064,0.0,0.8],"8":[0.038,0.038,-0.02,0.82],"9":[0.036,0.036,0.0,0.82]}};
  var TRIM=window.CSS&&CSS.supports&&CSS.supports('text-box','trim-both cap alphabetic');
  // SG-3b: Martian Mono bearings for Classic's sgInk (Shotgun count group / open-list values): [left, right bearing, advance] in em
  window.__sgBear=function(w,c){var g=G[+w>=750?800:700],q=g&&g[c];return q?[q[0]*K,q[1]*K,ADV*K]:null};
  // the grid engines snap layout to: 1 / devicePixelRatio CSS px. A phone's page scale (0.85 here) is applied to the finished raster
  // afterwards and scales both gaps alike, so it is not part of the unit
  function unit(){return 1/(window.devicePixelRatio||1)}
  // box [x,y,w,h] in document px, text s, weight w, font size fs, top inset of the text's cap line region = box edge to edge
  function plan(x,y,w,h,s,wt,fs,u,adv){
    var g=G[wt],em=K*fs,A=s.length*adv,i,c,y0=9,y1=-9;
    for(i=0;i<s.length;i++){c=g[s.charAt(i)];if(!c)return null;if(c[2]<y0)y0=c[2];if(c[3]>y1)y1=c[3]}
    var L=g[s.charAt(0)][0]*em,R=adv-(ADV-g[s.charAt(s.length-1)][1])*em;   // ink insets of the run; adv = the advance this engine uses (WebKitGTK rounds it to whole px)
    var pl=Math.round(x/u),pr=Math.round((x+w)/u),pt=Math.round(y/u),pb=Math.round((y+h)/u);
    // across: origin m (device px) so that (m + L/u - pl) = (pr - (m + (A-R)/u))
    var m=Math.round((pl+pr-(A+L-R)/u)/2),n=Math.round((pt+pb+(y0+y1)*em/u)/2);  // n: baseline
    return {ti:2*(m*u-x-(w-A)/2),base:n*u-y}}
  // what THIS engine lays out: the distance from the top of a cap-trimmed line to its baseline (WebKit rounds the cap height
  // to whole px, Chromium does not) and the digit advance (WebKitGTK rounds it to whole px): a hidden probe with a zero-size inline-block on the baseline, one per font
  function capOf(font){var d=document.createElement('div'),i=document.createElement('i');
    d.style.cssText='position:absolute;left:-999px;top:0;visibility:hidden;padding:0;border:0;margin:0;white-space:nowrap;letter-spacing:0;text-box:trim-both cap alphabetic;font:'+font;
    i.style.cssText='display:inline-block;width:0;height:0;padding:0;margin:0;border:0;vertical-align:baseline';
    var s=document.createElement('span');s.textContent='0000000000';d.appendChild(s);d.appendChild(i);d.style.setProperty('letter-spacing','0','important');s.style.setProperty('letter-spacing','0','important');document.body.appendChild(d);
    var c={cap:i.getBoundingClientRect().bottom-d.getBoundingClientRect().top,adv:s.getBoundingClientRect().width/10};d.remove();return c}
  function fit(){
    if(!TRIM||innerWidth>=1100)return;var u=unit(),sx=window.scrollX||0,sy=window.scrollY||0,W=[],C={};
    function cap(cs){var f=cs.fontWeight+' '+cs.fontSize+'/1 '+cs.fontFamily;return C[f]||(C[f]=capOf(f))}
    [].forEach.call(document.querySelectorAll('.board .r .nm .fab b'),function(b){
      var t=(b.textContent||'').trim(),r=b.getBoundingClientRect(),cs=getComputedStyle(b);if(!r.width||t.charAt(0)!=='$')return;
      var q=cap(cs),p=plan(r.left+sx,r.top+sy,r.width,r.height,t,700,parseFloat(cs.fontSize),u,q.adv);if(!p)return;
      var sum=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom),top=p.base-q.cap;
      top=Math.round(top*64)/64;   // layout units are 1/64px: keep top + bottom exactly as before, so the tile's height and every row below stay where they are
      if(top<1||sum-top<1)return;W.push([b,'textIndent',p.ti.toFixed(3)+'px'],[b,'paddingTop',top+'px'],[b,'paddingBottom',(sum-top)+'px']);
      // SG-3b: the tally plate on the same line takes the FAAB figure's paddings: same font size and trimmed cap, so its digits sit on the FAAB digits' baseline
      var sg=b.closest('.nm')&&b.closest('.nm').querySelector('button.sgt');if(sg)W.push([sg,'paddingTop',top+'px'],[sg,'paddingBottom',(sum-top)+'px'])});
    if(!document.documentElement.classList.contains('rk-art'))[].forEach.call(document.querySelectorAll('.board .r>.rk .rkn'),function(k){
      var im=k.querySelector('img'),t=im?im.getAttribute('alt'):k.closest('.sgr')&&k.getAttribute('data-n'),   // Shotgun rows: no <img>, the rank in data-n (SG-3)
          r=k.getBoundingClientRect(),cs=getComputedStyle(k,'::before');if(!t||!r.width||cs.content==='none')return;
      var w=parseFloat(cs.width),h=parseFloat(cs.height),bw=parseFloat(cs.borderTopWidth),x=r.left+sx+(r.width-w)/2,y=r.top+sy+(r.height-h)/2;
      var q=cap(cs),p=plan(x,y,w,h,t,800,parseFloat(cs.fontSize),u,q.adv);if(!p)return;
      W.push([k,'--rk-ti',p.ti.toFixed(3)+'px'],[k,'--rk-pt',(p.base-q.cap-bw).toFixed(3)+'px'])});
    W.forEach(function(a){if(a[1].charAt(0)==='-')a[0].style.setProperty(a[1],a[2]);else a[0].style[a[1]]=a[2]})}
  function clear(){[].forEach.call(document.querySelectorAll('.board .r .nm .fab b,.board .r .nm button.sgt'),function(b){b.style.textIndent=b.style.paddingTop=b.style.paddingBottom=''});
    [].forEach.call(document.querySelectorAll('.board .r>.rk .rkn'),function(k){k.style.removeProperty('--rk-ti');k.style.removeProperty('--rk-pt')})}
  var orig=window.tnFit;
  // fit() runs straight after tnFit and once more two frames later: Classic's other fitters (stat lines, right column) run
  // after tnFit and can move a row by a fraction of a pixel, which changes where its tiles meet the device grid
  var raf=0;function later(){if(raf)return;raf=requestAnimationFrame(function(){requestAnimationFrame(function(){raf=0;clear();fit();fit()})})}   // twice: the second pass reads the positions the first one left (a tile within 1/64px of a device-pixel boundary can flip)
  if(typeof orig==='function')window.tnFit=function(){clear();var r=orig.apply(this,arguments);fit();later();return r};
  if(window.__fitAll)requestAnimationFrame(function(){window.__fitAll()});else fit();
})();
/* 3. Lineup score cells (Matchups and Playoffs): the points figure's ink centring, and one smaller size for a lineup that holds a
      six-character figure (theme.css, "lineup score cells"; RETRO.md rule 11).
      Why a script: CSS cannot see which glyphs a figure starts and ends with ("1" has .068em of room on its left, "4" .017em on
      its right, so "13.40" sits 0.6px right of where "0.70" does), nor how many characters it has.
      What it does: per cell, --fx (points figure), --fy (delta) and --fz (the bottom line's pre-game projection, wght 400, unitless) = (right bearing of the last glyph - left bearing of the first) in em (tables L / R below: Martian
      Mono wght 700 at wdth 75, from retro/fonts with fontTools, x .875 for size-adjust); per lineup (.lus), class fs6 when any of
      its figures has six characters or more. It reads text only, never layout (one probe at start measures this engine's glyph advance: WebKitGTK rounds it to whole
      px), and holds no element between runs.
      When: once at load, and for every node added later (a tab built on demand, a pane put back, live scores rewriting a cell). */
(function(){
  var K=.875,L={"0":.029,"1":.0777,"2":.054,"3":.049,"4":.0332,"5":.0468,"6":.046,"7":.0699,"8":.0473,"9":.046,"-":.0303,"+":.0303,"\u2212":.0303},
      R={"0":.029,"1":.0377,"2":.054,"3":.049,"4":.0193,"5":.0493,"6":.046,"7":.0699,"8":.0473,"9":.046};
      // wght 400 (the bottom line's pre-game projection .fpj, 12px; brief LV-3), same source and method
      L4={"0":.055,"1":.100,"2":.080,"3":.075,"4":.054,"5":.078,"6":.075,"7":.087,"8":.074,"9":.075,"-":.060,"\u2212":.060,"\u2013":.065},
      R4={"0":.055,"1":.060,"2":.080,"3":.075,"4":.046,"5":.076,"6":.075,"7":.087,"8":.074,"9":.075,"-":.060,"\u2212":.060,"\u2013":.065};
  function fig(fs){var v=fs.querySelector('.fsv');if(v)return v.textContent.trim();for(var n=fs.firstChild;n;n=n.nextSibling)if(n.nodeType===3){var t=n.nodeValue.trim();if(t)return t}return ''}
  function off(t){var a=L[t.charAt(0)],b=R[t.charAt(t.length-1)];return (a===undefined||b===undefined)?'':((b-a)*K).toFixed(4)+'em'}
  function off4(t){var a=L4[t.charAt(0)],b=R4[t.charAt(t.length-1)];return (a===undefined||b===undefined)?'':((b-a)*K).toFixed(4)}   // unitless: theme.css multiplies by the figure's 12px (or 11px under .fs6)
  function put(fs,k,v){if(fs.style.getPropertyValue(k)!==v){if(v)fs.style.setProperty(k,v);else fs.style.removeProperty(k)}}
  function run(root){
    var list=root.matches&&root.matches('.cv .fs')?[root]:(root.querySelectorAll?root.querySelectorAll('.cr.lu .cv .fs'):[]);if(!list.length)return;
    var ups=[],i,j;
    for(i=0;i<list.length;i++){var fs=list[i],df=fs.firstElementChild,v=fs.querySelector('.fsv');
      if(v&&!v.querySelector('.fdot')&&fs.closest(':is(.pane-mu,.pane-po) .cr.lu:not(.psr)')){var vt=v.textContent,di=vt.indexOf('.');
        if(di>=0){v.textContent='';if(di>0)v.appendChild(document.createTextNode(vt.slice(0,di)));var dt=document.createElement('i');dt.className='fdot';dt.textContent='.';v.appendChild(dt);if(di+1<vt.length)v.appendChild(document.createTextNode(vt.slice(di+1)))}}
      put(fs,'--fx',off(fig(fs)));put(fs,'--fy',df&&df.className==='fdf'?off(df.textContent.trim()):'');var pj=fs.querySelector('small .fpj');put(fs,'--fz',pj?off4(pj.textContent.trim()):'');
      var row=fs.closest('.cr.lu'),p=row&&(row.closest('.lus')||row.parentNode);if(p&&ups.indexOf(p)<0)ups.push(p)}
    for(i=0;i<ups.length;i++){var c=ups[i].querySelectorAll('.cr.lu .cv .fs'),six=false;for(j=0;j<c.length&&!six;j++)six=fig(c[j]).length>5;
      if(ups[i].classList.contains('fs6')!==six)ups[i].classList.toggle('fs6',six)}}
  // one layout read, once: the advance this engine gives a glyph at the sizes used in the cells (see theme.css, --fxd ...)
  function probe(){var S=[['--fxd','700 14.5px'],['--fxe','700 11.5px'],['--fxf','700 10px'],['--fxg','600 11px'],['--fxh','700 18px'],['--fxi','700 14px'],['--fx125','700 12.5px'],['--fx13','700 13px'],['--fx135','700 13.5px'],['--fx14','700 14px'],['--fx155','700 15.5px'],['--fx16','700 16px'],['--fx17','700 17px'],['--fxj','400 12px'],['--fxk','400 11px']],d=document.createElement('div'),sp=[],w,i;
    d.style.cssText='position:absolute;left:-999px;top:0;visibility:hidden;white-space:nowrap';
    for(i=0;i<S.length;i++){var e=document.createElement('span');e.style.cssText='display:block;width:max-content;font:'+S[i][1]+'/1 "Martian Mono"';e.style.setProperty('letter-spacing','0','important');e.textContent='0000000000';d.appendChild(e);sp.push(e)}
    document.body.appendChild(d);w=sp.map(function(e){return e.getBoundingClientRect().width/10});d.remove();
    for(i=0;i<S.length;i++){var dl=w[i]-.525*parseFloat(S[i][1].split(' ')[1]);if(Math.abs(dl)>=.02&&Math.abs(dl)<1)document.documentElement.style.setProperty(S[i][0],dl.toFixed(3)+'px')}}
  if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('700 14.5px "Martian Mono"'),document.fonts.load('700 15.5px "Martian Mono"'),document.fonts.load('700 17px "Martian Mono"'),document.fonts.load('700 14px "Martian Mono"'),document.fonts.load('700 12.5px "Martian Mono"'),document.fonts.load('600 11px "Martian Mono"'),document.fonts.load('400 12px "Martian Mono"'),document.fonts.load('400 11px "Martian Mono"')]).then(probe,function(){});
  run(document);
  if(window.MutationObserver)new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i],a=m.addedNodes;for(var j=0;j<a.length;j++){if(a[j].nodeType===1&&(a[j].firstChild||0))run(a[j]);else if(a[j].nodeType===3&&m.target.matches&&m.target.matches('.fsv')&&!m.target.querySelector('.fdot')){var p=m.target.closest('.fs');if(p)run(p)}}}}).observe(document.body,{childList:true,subtree:true});
})();
/* 5. Compare > Schedule > Week by week: the right-hand seed chip (pass 2, 2026-11-11). Classic bug, present in Classic too: its tile
      fitter (ref() in new_tail.js) finds no text before that chip, so it takes the cell before it, "Wk 10", as the figure the chip
      stands beside (the label holds a digit), shrinks the chip to that label's cap height (14 x 10px, 8.75px digit) and moves it about
      10px up, onto the row's divider; the left-hand chip has no cell before it and is left alone (20 x 17px). The fitter's styles are
      inline and !important, so CSS cannot undo them. What this does: puts an empty comment node in front of the chip (ref() then finds
      "something that is not a figure" and skips the chip; a comment changes no selector and no layout) and removes what the fitter
      already wrote. Text and layout are never read. Remove once Classic's fitter skips these chips. Placed before item 4, so the chip
      is back to its own size when item 4 measures its glyphs. */
(function(){
  var SEL='.pane-cm .csr>span:last-child>.ch:first-child';
  function fix(t){var p=t.previousSibling;if(p&&p.nodeType===8)return;t.parentNode.insertBefore(document.createComment(''),t);
    t.removeAttribute('style');t.removeAttribute('data-oh');t.removeAttribute('data-of');var c=t.querySelector('.ct');if(c)c.removeAttribute('style')}
  function run(root){if(!root.querySelectorAll)return;var l=root.querySelectorAll(SEL),i;for(i=0;i<l.length;i++)fix(l[i])}
  run(document);
  if(window.MutationObserver)new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++)if(a[j].nodeType===1&&a[j].firstChild)run(a[j])}}).observe(document.body,{childList:true,subtree:true});
})();
/* 4. Ink centring of the chips and segments on Matchups and Playoffs, and of the Paper Trail > Picks tile digits (theme.css PART 5,
      "chips"; RETRO.md rule 11: left and right gaps
      between ink and frame equal within 0.5px).
      Why a script: a chip's text is centred by its advance box, and CSS cannot see which glyphs the text starts and ends with. Martian
      Mono's side bearings differ a lot ("L" .108em on its left, "K" .019em on its right at 11px bold: "FK" sits 0.5px right of centre,
      "@" 0.05px left), and Classic's own offsets were tuned for Barlow Condensed.
      What it does: per element in LIST, --ix = (right bearing of the last glyph - left bearing of the first) in em; theme.css turns it
      into a text-indent (which shifts a centred line by half of it). Bearings: table B below, Martian Mono wdth 75 at wght 400 / 500 /
      600 / 700, thousandths of an em, from retro/fonts with fontTools (x .875 for size-adjust). It reads text only, never layout. One
      exception: an engine that rounds glyph advances to whole pixels (WebKitGTK; Safari and Chromium do not) is detected by ONE probe,
      and only there each element's font size is read (style, not layout) and the rounding is added as --iw.
      When: at load, and for nodes added later (tabs built on demand, live scores). It holds no element between runs. */
(function(){
  var K=.875,C="!\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u00b7\u2013\u2022\u2212",B={400:[221,221,139,139,42,42,80,54,35,35,64,32,240,240,200,140,140,200,57,57,60,60,213,211,60,60,221,221,105,105,55,55,100,60,80,80,75,75,54,46,78,76,75,75,87,87,74,74,75,75,221,221,213,211,100,100,90,90,100,100,88,92,44,48,45,45,105,55,76,54,80,55,120,80,140,60,65,65,80,80,80,80,70,90,115,49,160,60,60,60,74,74,55,55,110,42,55,55,98,32,80,54,50,50,74,74,45,45,20,20,46,46,36,36,90,90,240,140,105,105,140,240,94,94,60,60,138,138,70,106,92,62,91,68,62,92,88,74,114,16,64,98,100,90,125,75,75,144,136,46,110,90,67,63,100,90,74,74,92,62,62,92,84,56,96,84,76,76,90,100,60,60,24,24,60,60,60,60,108,108,170,110,253,253,110,170,80,80,221,221,65,65,125,125,60,60],500:[212,212,124,124,37,37,71,51,32,32,57,26,231,231,191,131,131,191,48,48,51,51,203,200,51,51,211,211,99,99,47,47,93,53,72,72,67,67,48,38,68,68,66,66,82,82,66,66,66,66,211,211,203,200,91,91,90,90,91,91,83,85,40,46,39,39,95,47,67,47,71,47,109,73,126,55,58,56,71,71,71,71,61,81,105,40,149,55,53,53,66,66,47,47,96,36,47,47,85,26,71,51,44,44,65,65,39,39,18,18,41,41,30,30,83,83,231,131,99,99,131,231,83,83,51,51,128,129,61,96,84,55,84,62,55,84,80,68,104,8,58,89,91,82,117,65,66,138,123,39,102,80,58,54,91,82,67,67,84,55,55,84,78,49,89,77,70,68,82,91,53,53,22,22,51,51,53,53,100,100,161,101,247,247,101,161,80,80,211,211,56,56,114,114,51,51],600:[203,203,106,106,32,32,62,47,28,28,48,20,222,222,181,121,121,181,38,38,41,41,192,187,41,41,199,199,92,92,38,38,85,45,63,63,58,58,40,28,58,58,56,56,76,76,56,56,56,56,199,199,192,187,81,81,90,90,81,81,78,77,35,43,32,32,83,38,58,39,61,38,96,65,111,50,50,45,61,61,61,61,51,71,93,31,136,50,45,45,58,58,38,38,81,30,38,38,71,20,62,47,36,36,55,55,32,32,16,16,35,35,23,23,75,75,221,121,92,92,121,221,70,70,41,41,117,118,52,86,76,46,75,55,46,76,72,61,93,-2,52,79,81,72,108,53,57,131,109,31,93,68,48,44,81,72,59,59,76,46,46,76,71,41,81,68,63,58,72,81,45,45,20,20,41,41,46,45,90,90,151,91,240,240,91,151,80,80,199,199,46,46,101,101,41,41],700:[194,194,88,88,27,27,52,44,24,24,40,14,212,212,170,110,110,170,29,29,30,30,180,175,30,30,188,188,85,85,29,29,78,38,54,54,49,49,33,19,47,49,46,46,70,70,47,47,46,46,188,188,180,175,70,70,90,90,70,70,73,70,31,41,25,25,72,29,48,32,50,29,83,58,95,45,42,34,50,50,50,50,40,60,82,22,123,45,38,38,49,49,29,29,65,24,29,29,56,14,52,44,29,29,44,44,25,25,14,14,29,29,17,17,68,68,210,110,85,85,110,210,57,57,30,30,106,108,42,75,67,38,66,49,38,67,63,54,81,-11,46,68,70,63,99,42,48,125,94,24,84,57,38,34,70,63,52,52,67,38,38,67,65,34,74,60,57,49,63,70,38,38,18,18,30,30,38,37,81,81,140,80,233,233,80,140,80,80,188,188,35,35,88,88,30,30]};
  // [selector, weight the bearings are taken at, text is shown in capitals, also copy the text to data-tx (no entry uses it since FR-2: the finished cards' "Week rank" chip became a stat row)]
  var LIST=[['.cnm .gp .gha.ht',700,0],['.cr.lu .flg',700,0],['.cnm b .inj',700,0],['.mby',400,0],['.mcr em .hrt',700,1],['.mpk .stk',500,0],['.g4 .gsd',600,0],
    ['.hres',700,0],['.g4 .g4vs',700,1],['.slg .ss',700,1],['.pseg label',600,0],['.msw label',600,0],['.tg button',600,0],['.dd summary .ddk',700,0],['.mop .mt',700,0],['.dxl>u',700,0],['.stc b',700,1],['.stc i',400,0],['.stc em',700,0],['.slg b',700,1],
    ['.mres',700,0],['.pp.sm',700,0],['.pq .pqi>span',700,0],['.pq .pqi>b',700,0],['.ch:not([data-oh])',600,0],
    ['.pane-pt .ptxn b',700,0],['.pane-pt .ptn b',700,0],['.pane-pt .ptn span',700,0],
    ['.pane-pt .pthx i',700,1],['.pane-df .dfn b',700,0],['.pane-df .dfn span',700,0],['.pane-df .dftl',700,0],['.pts .pz',700,0],['.pts.gls .wl',700,0],['.pts .ptkr',700,1],['.btx .pz',700,0],['.btx .btw',700,1],['.rox .rat',700,1],['.rox .txc',700,1],
    ['.cmx .pk',700,0],['.cmx .cgh>em',700,0],['.wrr .wpt b',700,0],['.wrr .wpt span',700,0],[':is(.cmx .lbc.csub,.pane-lb .lbc,.pane-sx .lbc.sxnav,.pane-sx .sxg-k,.plx .lbc.plc) label,.wrx .wpf>.wpb',700,1],['.thx2 .tqwk label',700,0],
    // pass 4 (Stats, Team Hub): chips and tiles of the two panes; a fifth field = also write the character count as --nc (theme.css PART 8, "rank chips")
    [':is(.pane-sx,.thx2) :is(.ch,.tqt)',600,0,0,1],[':is(.pane-sx,.thx2) .hx-t',700,1],['.pane-sx .txft',700,0],['.pane-sx .dch2 .dwk',700,1],['.pane-sx .gmv:is(.cl,.bo)',700,0],['.thx2 .tqid .stk',700,0],
    [':is(.pane-sx,.thx2) :is(.bnt,.bop) em',700,0],['.pane-sx .hx-all',700,1],[':is(.pane-sx,.thx2) .pz',700,0],[':is(.pane-sx,.thx2) .wl',700,0],['.pane-sx .pkc',700,0],['.pane-sx .dtag',700,1],['.pane-sx .txw',700,1],['.pane-sx .pp:not(.sm)',700,0],[':is(.pane-sx,.thx2) .sxm .sxr>span:is(.mx,.hm,.bx)',600,0],
    // pass 5 (Standings on desktop): the fitter-sized rank chips and the cards' streak tile (--nc for the drawn tile, theme.css PART 9), the table's streak and Proj finish tiles
    ['.pane-st .ch',600,0,0,1],['.dtt .dsk',700,0],['.board .r .sk',700,0,0,1],['.dtt .rkb',600,0],
    // cleanup job 2 (2026-11-12): the season chart's SVG chip digits (theme.css PART 9 moves each digit by half of --ix: text-anchor centres the advance box, not the ink)
    ['.szn rect[rx="3"]+text',500,0]];   // pass 2: Compare team chips, pick chips, position heads and section pills, The Wire position tiles   // Paper Trail > Picks tile digits (see theme.css)
  var SEL=LIST.map(function(a){return a[0]}).join(','),RND=null,P={};
  window.__gcB=B;window.__gcC=C;   // the bearing table, also read by item 8 (game card framing)
  function ix(t,w){var a=C.indexOf(t.charAt(0)),b=C.indexOf(t.charAt(t.length-1)),g=B[w];return a<0||b<0?'':((g[2*b+1]-g[2*a])*K/1000).toFixed(4)+'em'}
  function adv(w,fs){var k=w+' '+fs;if(P[k]!==undefined)return P[k];var e=document.createElement('span');e.style.cssText='position:absolute;left:-999px;top:0;visibility:hidden;white-space:nowrap;font:'+w+' '+fs+'px/1 "Martian Mono"';
    e.style.setProperty('letter-spacing','0','important');e.textContent='0000000000';document.body.appendChild(e);var d=e.getBoundingClientRect().width/10-.525*fs;e.remove();return P[k]=Math.abs(d)>=.02&&Math.abs(d)<1?d:0}
  function put(e,k,v){if(e.style.getPropertyValue(k)!==v){if(v)e.style.setProperty(k,v);else e.style.removeProperty(k)}}
  function run(root){
    if(!root.querySelectorAll)return;var i,j,l,e,t,W=[];
    for(i=0;i<LIST.length;i++){l=root.querySelectorAll(LIST[i][0]);if(root.matches&&root.matches(LIST[i][0]))l=[root].concat([].slice.call(l));
      for(j=0;j<l.length;j++){e=l[j];t=(e.textContent||'').trim();if(LIST[i][2])t=t.toUpperCase();if(LIST[i][3]&&e.getAttribute('data-tx')!==t)e.setAttribute('data-tx',t);if(LIST[i][4])put(e,'--nc',String(t.length));W.push([e,ix(t,LIST[i][1]),LIST[i][1]])}}
    if(RND)for(i=0;i<W.length;i++)W[i][3]=parseFloat(getComputedStyle(W[i][0]).fontSize)||0;     // reads (style only), all before any write
    if(RND)for(i=0;i<W.length;i++)W[i][3]=W[i][3]?adv(W[i][2],W[i][3]):0;
    for(i=0;i<W.length;i++){put(W[i][0],'--ix',W[i][1]);if(RND)put(W[i][0],'--iw',W[i][3]?W[i][3].toFixed(3)+'px':'')}}
  /* 6. Paper Trail > Picks: the TIMES TRADED tile width by Martian Mono's glyph ink (pass 3, 2026-11-11; trimmed 2026-11-26, PS-3c:
        the VIA column and the NFL slot's --nx are gone). Classic's ptxFit / tileSnap (paper_build.py) take the tile width from BC7,
        Barlow Condensed's digit outlines (widest digit ink + 16px), written inline on .ptv-k (--ptcw), where CSS cannot replace it.
        After every run of Classic's fitter (seen as a change of .ptv-k's style attribute; before the next paint): the width again from
        the bearing table B above and the text, and each tile's left edge back on Classic's unit grid for the new width (one layout
        read). Vertical placement and the digits' own centring (--ix) are untouched. It rewrites no Classic function. */
  var PTO=window.WeakSet?new WeakSet():null;
  function inkw(e,w){var t=(e.textContent||'').trim().toUpperCase(),a=C.indexOf(t.charAt(0)),b=C.indexOf(t.charAt(t.length-1));if(!t||a<0||b<0)return 0;
    var cs=getComputedStyle(e),fs=parseFloat(cs.fontSize)||0,ls=parseFloat(cs.letterSpacing)||0;return (t.length-1)*(.525*fs+(RND?adv(w,fs):0)+ls)+.525*fs-(B[w][2*a]+B[w][2*b+1])*K*fs/1000}   // first glyph's ink start to last glyph's ink end
  function pt(V){
    if(!V.offsetParent)return false;var P=[].filter.call(V.querySelectorAll('.ptp'),function(p){return p.offsetParent});if(!P.length)return false;
    function q(s){var o=[];P.forEach(function(p){[].push.apply(o,p.querySelectorAll(s))});return o}
    var cnt=q('.ptxn'),hx=q('.pthx i'),z=(cnt[0]||hx[0]||V).currentCSSZoom||1,u=1/((window.visualViewport&&visualViewport.scale)||1),tw=0,ch=false;
    cnt.forEach(function(t){var b=t.querySelector('b');if(b)tw=Math.max(tw,inkw(b,700))});
    var Wd=Math.round((tw+16)*z/u)*u/z;
    function up(v){return (Math.ceil(v*100)/100)+'px'}
    [['--ptcw',cnt.length?Wd.toFixed(4)+'px':up(16)]].forEach(function(x){if(V.style.getPropertyValue(x[0])!==x[1]){V.style.setProperty(x[0],x[1]);ch=true}});
    if(ch&&cnt.length){cnt.forEach(function(t){t.style.left=''});var L=cnt.map(function(t){return t.getBoundingClientRect().left}),sx=window.scrollX||0;
      cnt.forEach(function(t,i){t.style.left=((Math.round((L[i]+sx)/u)*u-sx-L[i])/z).toFixed(4)+'px'})}
    return ch}
  function hook(root){var V=root.matches&&root.matches('.pane-pt .ptv-k')?root:root.querySelector('.pane-pt .ptv-k');if(!V||!PTO||!window.MutationObserver)return;
    if(!PTO.has(V)){PTO.add(V);var o=new MutationObserver(function(){pt(V);o.takeRecords()});o.observe(V,{attributes:true,attributeFilter:['style']})}pt(V)}
  var run0=run;run=function(root){run0(root);if(root.querySelector)hook(root)};
  run(document);
  if(document.fonts&&document.fonts.load)document.fonts.load('700 14.5px "Martian Mono"').then(function(){RND=adv(700,14.5)!==0;if(RND){document.documentElement.style.setProperty('--rnd','1');run(document)}},function(){});
  if(window.MutationObserver)new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++)if(a[j].nodeType===1&&(a[j].firstChild||0)&&(a[j].matches(SEL)||a[j].querySelector(SEL)))run(a[j])}}).observe(document.body,{childList:true,subtree:true});
})();
/* 7. The record's dash on the Standings cards (job 3, item 3, 2026-11-12): "9-0", "17-1".
      Why a script: the record is one text node, and CSS cannot address one character of a text node. The digits and the dash each carry
      the 2px outline (T2), so at the running tracking their outlines met (0 to 1px of white between white).
      What it does: wraps each "-" of a record in <span class="rdash"> and writes two numbers on it from the text alone: --dl = the room
      the digit before leaves on its right at the dash's height minus the .05em tracking, --dr = the room the digit after leaves on its left, in em (Martian Mono wght 700 at
      wdth 75, from retro/fonts with fontTools, x .875 for size-adjust). theme.css hides the glyph (it keeps its advance, so the record's
      width does not change and Classic's tnFit sees the same box) and draws a shorter dash centred between the two digits' ink.
      No layout read. When: at load and whenever Classic writes a record again (H2H / Median, sort, live scores): a MutationObserver. */
(function(){
  // ink edges of each digit INSIDE THE DASH'S BAND (.21em to .40em above the baseline: the dash's height plus the 1px outlines), raw em:
  // L = from the glyph's origin to its ink on the left, R = from its ink to the end of the advance on the right. "1" and "7" stand well
  // inside their box at that height, so the whole-glyph bearings would leave the dash off centre between what the eye sees beside it
  var K=.875,L={"0":.029,"1":.2433,"2":.1021,"3":.0515,"4":.0332,"5":.0678,"6":.046,"7":.2358,"8":.0491,"9":.0533},
      R={"0":.029,"1":.1878,"2":.0775,"3":.054,"4":.0193,"5":.0493,"6":.046,"7":.1219,"8":.0491,"9":.0518};
  function fix(b){
    if(b.childNodes.length!==1||b.firstChild.nodeType!==3)return;var t=b.firstChild.nodeValue,p=t.split('-'),i;
    if(p.length<2||!/^\d+(-\d+)+$/.test(t))return;
    var f=document.createDocumentFragment();
    for(i=0;i<p.length;i++){f.appendChild(document.createTextNode(p[i]));
      if(i<p.length-1){var s=document.createElement('span');s.className='rdash';s.textContent='-';
        s.style.setProperty('--dl',(R[p[i].charAt(p[i].length-1)]*K-.05).toFixed(4));s.style.setProperty('--dr',(L[p[i+1].charAt(0)]*K).toFixed(4));f.appendChild(s)}}
    b.textContent='';b.appendChild(f)}
  function run(root){if(!root.querySelectorAll)return;if(root.matches&&root.matches('.board .r .rr b'))fix(root);var l=root.querySelectorAll('.board .r .rr b'),i;for(i=0;i<l.length;i++)fix(l[i])}
  run(document);
  if(window.MutationObserver)new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i],a=m.addedNodes,j;
    for(j=0;j<a.length;j++){if(a[j].nodeType===1)run(a[j]);else if(a[j].nodeType===3&&m.target.matches&&m.target.matches('.board .r .rr b'))fix(m.target)}}}).observe(document.body,{childList:true,subtree:true});
})();

/* 8. Game card framing (FR-2 .. FR-2c, 2026-12-17; theme.css block "Game card framing (FR-2)"). Why a script: CSS cannot see which glyphs a
      text starts and ends with, where a list lands on the pixel grid, or where a name's baseline is. (1) one 16px ink edge in the game cards and Compare lists: --fx = minus the
   first glyph's left bearing (left-aligned text) or the last glyph's right bearing plus the trailing letter-spacing (right-aligned text),
   from item 4's bearing table B and the text alone; (2) "VS" (.mv2): its cap centre on the first name's cap centre (zero-size baseline
   markers, Martian Mono cap height .8em x .875); (3) --gcsn: each card list and Compare block starts on a whole CSS px, so every
   row of one height draws the same number of device pixels. Runs on load, fonts ready, resize, change, panebuilt, after Classic's fitters (two frames). */
(function(){
  var K=.875;
  var SEL='.mcard .mus>:is(b,.mrec,.hsc),.mcard>.mch>span,.msch>.msh>span,.mcard>.mcmp>.mcr:not(.mss):not(.xgtm)>span,.cmx .mcmp:not(:has(>:is(.cpk2,.csr,.ctg)))>.mcr>span,.cmx .mcmp:has(>.cpk2)>.mcr:not(.cpk2)>span';
  function wt(cs){var w=+cs.fontWeight;return w>=650?700:w>=550?600:w>=450?500:400}
  function br(t,w,last){var B=window.__gcB,C=window.__gcC;if(!B||!C||!t)return 0;var i=C.indexOf(last?t.charAt(t.length-1):t.charAt(0)),g=B[w];return i<0||!g?0:g[2*i+(last?1:0)]*K/1000}
  function mk(){var m=document.createElement('i');m.style.cssText='display:inline-block;width:0;height:0;padding:0;margin:0;border:0;vertical-align:baseline';return m}
  function run(){
    if(window.__cmHd)window.__cmHd();   // FR-3: Compare head rhythm first (new_tail.js), so the --gcsn pass below sees the final layout
    var E=[].filter.call(document.querySelectorAll(SEL),function(e){return e.offsetParent}),W=[];
    E.forEach(function(e){var cs=getComputedStyle(e),t=(e.textContent||'').replace(/\s+/g,' ').trim();if(cs.textTransform==='uppercase')t=t.toUpperCase();
      var fs=parseFloat(cs.fontSize)||0,ls=parseFloat(cs.letterSpacing)||0,w=wt(cs);
      var right=!!(e.closest('.msr')||(e.parentElement.matches('.mcr')&&e===e.parentElement.lastElementChild));
      W.push([e,right?(br(t,w,1)*fs+ls):-br(t,w,0)*fs])});
    W.forEach(function(x){x[0].style.setProperty('--fx',x[1].toFixed(3)+'px')});
    // (FR-2g) rail labels: --eml = right bearing of the last glyph + trailing tracking - left bearing of the first (the text box is centred, its ink is not)
    var EM=[].filter.call(document.querySelectorAll('.mcard>.mcmp>.mcr>em,.cmx .mcmp>.mcr>em,.cmx .mcmp .mcr.ctg>em'),function(e){return e.offsetParent&&!e.querySelector('.hrt,br')}).map(function(e){
      var cs=getComputedStyle(e),t=(e.textContent||'').replace(/\s+/g,' ').trim().toUpperCase(),fs=parseFloat(cs.fontSize)||0,ls=parseFloat(cs.letterSpacing)||0,w=wt(cs);
      return [e,t?(br(t,w,1)*fs+ls-br(t,w,0)*fs):0]});
    EM.forEach(function(x){x[0].style.setProperty('--eml',x[1].toFixed(3)+'px')});
    // whole device pixels: each card list and each Compare block starts on a whole CSS px (--gcsn, a margin added to its
    // 12 / 16px), so every row of equal height draws equal (rows are whole px: 38 / 50 / 72px)
    var SN=[].filter.call(document.querySelectorAll('.mcard>.mcmp,.cmx .msh,.msch>.msh'),function(e){return e.offsetParent&&(!e.matches('.cmx .msh,.msch>.msh')||getComputedStyle(e).borderTopWidth==='2px')});
    // (FR-2d) a strip note on its own line (the caption row): its bottom padding takes the list under it to a whole CSS px too
    var CP=[].filter.call(document.querySelectorAll('.cmx .msh>small'),function(e){return e.offsetParent&&e.parentElement.nextElementSibling&&getComputedStyle(e.parentElement).display==='grid'});
    var A=SN.map(function(e){return [e,'--gcsn',e]}).concat(CP.map(function(e){return [e,'--gccp',e.parentElement.nextElementSibling]}));
    A.sort(function(a,b){return a[2].compareDocumentPosition(b[2])&4?-1:1});
    A.forEach(function(a){a[0].style.setProperty(a[1],'0px')});
    /* whole CSS px (= whole device px at any integer DPR): Chromium snaps text runs to whole CSS px, so every list puts its ink at one
       phase; in document order, one read and one write each (a caption row's padding moves everything under it) */
    A.forEach(function(a){var y=a[2].getBoundingClientRect().top+scrollY;a[0].style.setProperty(a[1],(Math.ceil(y-1e-3)-y).toFixed(4)+'px')});
    // the rail's 2px rules on whole device pixels: --gcrs shifts the first column so the rail's left edge lands on the grid (the rail width is a whole px)
    var dp=window.devicePixelRatio||1,RL=[].filter.call(document.querySelectorAll('.mcard>.mcmp,.cmx .mcmp'),function(l){return l.offsetParent&&l.querySelector(':scope>.mcr>em,:scope>.ctr>.mcr.ctg>em')});
    RL.forEach(function(l){l.style.setProperty('--gcrs','0px')});
    var RS=RL.map(function(l){var x=l.querySelector(':scope>.mcr>em,:scope>.ctr>.mcr.ctg>em').getBoundingClientRect().left*dp;return (Math.round(x)-x)/dp});
    RL.forEach(function(l,i){l.style.setProperty('--gcrs',RS[i].toFixed(4)+'px')});
    var V=[].filter.call(document.querySelectorAll('.mcard .mvs>.mv2'),function(v){return v.offsetParent});
    V.forEach(function(v){v.style.removeProperty('--fvs')});
    var M=V.map(function(v){var b=v.parentElement.querySelector('.mus>b');if(!b)return null;var a=mk(),c=mk();b.insertBefore(a,b.firstChild);v.insertBefore(c,v.firstChild);return [v,b,a,c]});
    var R=M.map(function(m){if(!m)return null;var fb=parseFloat(getComputedStyle(m[1]).fontSize),fv=parseFloat(getComputedStyle(m[0]).fontSize);
      return (m[2].getBoundingClientRect().bottom-.4*K*fb)-(m[3].getBoundingClientRect().bottom-.4*K*fv)});
    M.forEach(function(m,i){if(!m)return;m[2].remove();m[3].remove();m[0].style.setProperty('--fvs',R[i].toFixed(3)+'px')})}
  function later(){requestAnimationFrame(function(){requestAnimationFrame(run)})}
  later();['change','panebuilt','click'].forEach(function(n){document.addEventListener(n,later)});addEventListener('resize',later);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){later();setTimeout(run,300)});setTimeout(run,1200);
})();

