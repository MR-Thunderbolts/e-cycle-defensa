/* Logo animado de la app (port 1:1 de src/components/ui/Brand/AnimatedLogo.tsx, «Armado de la C» v8), sin el traspaso del spinner. */
function AppLogo(host,o){
 const NS='http://www.w3.org/2000/svg',ISO_W=49.5057,ISO_H=47.8554,WORD_W=143.068,WORD_H=40.1985,CELL=4.95057;
 const ISO_BODY=window.EC_DATOS.iso[0],ISO_DOTS=window.EC_DATOS.iso.slice(1),WORD_PATHS=window.EC_DATOS.word,DOT_C=[[38.3669,6.1882],[47.443,11.1388]];
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
 const ROUTE=[[31,5],[24,4.6],[15,4.8],[9,8],[5.2,14],[4.8,22],[6.5,30],[11,37],[17,41.2],[24,42.6],[31,41.6],[37,38],[42,33],[45.2,27],[46.5,22]];
 const S=[];const cr=(p0,p1,p2,p3,t)=>.5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);
 for(let i=0;i<ROUTE.length-1;i++){const p0=ROUTE[Math.max(0,i-1)],p1=ROUTE[i],p2=ROUTE[i+1],p3=ROUTE[Math.min(ROUTE.length-1,i+2)];for(let q=0;q<40;q++)S.push([cr(p0[0],p1[0],p2[0],p3[0],q/40),cr(p0[1],p1[1],p2[1],p3[1],q/40)])}S.push(ROUTE[ROUTE.length-1]);
 const RL=S.reduce((s,p,i)=>i?s+Math.hypot(p[0]-S[i-1][0],p[1]-S[i-1][1]):0,0);
 const OR={turns:1.25,extra:8,power:1.8,trail:6,gap:.03,grow:.45},ARR=[[0,.8],[.12,.92]],SA=.3,EK=2.4;
 const spiralPos=(c,u)=>{const cx=24.75,cy=24.5,a1=Math.atan2(c[1]-cy,c[0]-cx),r1=Math.hypot(c[0]-cx,c[1]-cy),e=Math.pow(clamp(u,0,1),OR.power),a=a1+(1-e)*Math.PI*2*OR.turns,r=r1+(1-e)*OR.extra;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]};
 const LV_=(()=>{const h=.002,span=ARR[1][1]-ARR[1][0],p1=spiralPos(DOT_C[0],1),p0=spiralPos(DOT_C[0],1-h);return Math.hypot(p1[0]-p0[0],p1[1]-p0[1])/(h*span)})();
 const B0=ARR[1][1],SD=clamp(RL*(SA+(1-SA)*EK)/LV_,.7,1.6),IE=B0+SD,snakeP=t=>{const x=clamp((t-B0)/SD,0,1);return SA*x+(1-SA)*(1-Math.pow(1-x,EK))};
 const E=IE,PLAN={fill:[E-.12,E+.23],move:[E+.1,E+.8],wordFill:[E+.85,E+1.35],tag:[E+.7,E+1.4],tagColor:[E+1.1,E+1.5]},INTRO=E+1.5;
 const CT=[[3,0,1],[4,0,1],[5,0,0],[6,0,0],[1,1,3],[2,1,3],[3,1,2],[4,1,1],[5,1,0],[6,1,0],[0,2,4],[1,2,3],[2,2,3],[3,2,3],[0,3,4],[1,3,4],[2,3,4],[3,3,3],[0,4,5],[1,4,5],[2,4,5],[8,4,16],[9,4,16],[0,5,6],[1,5,6],[2,5,6],[7,5,16],[8,5,16],[9,5,16],[0,6,6],[1,6,7],[2,6,8],[3,6,8],[6,6,14],[7,6,14],[8,6,15],[9,6,15],[1,7,8],[2,7,8],[3,7,8],[4,7,10],[5,7,11],[6,7,14],[7,7,14],[8,7,15],[9,7,15],[1,8,8],[2,8,8],[3,8,9],[4,8,10],[5,8,11],[6,8,12],[7,8,13],[8,8,13],[3,9,9],[4,9,10],[5,9,11],[6,9,12]];
 const CELLS=CT.map(([c,r,s])=>({x:c*CELL,y:r*CELL,step:s})),STEPS=Math.max(...CT.map(k=>k[2]))+1;
 const padD=k=>{const p=.6,s=CELL+2*p;return`M${k.x-p} ${k.y-p}h${s}v${s}h${-s}z`};
 const el=(n,a,par)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,String(a[k]));par&&par.appendChild(e);return e};
 const iconHeight=o.iconHeight,wordHeight=o.wordHeight,gap=o.gap,tagline=o.tagline,tagLine=o.tagLine||Math.round(wordHeight*.58),FE=8;
 const k=iconHeight/ISO_H,ws=wordHeight/WORD_H/k,wordW=WORD_W*ws,wordH=WORD_H*ws,wordX=ISO_W/2-wordW/2,wordY=ISO_H+gap/k;
 const x0=Math.min(0,wordX),w=Math.max(ISO_W,wordX+wordW)-x0,h=wordY+wordH,stackH=h+(tagline?(gap+tagLine)/k:0),SHIFT=(stackH-ISO_H)/2;
 const wrap=document.createElement('div');wrap.className='alogo';wrap.style.cssText='display:flex;flex-direction:column;align-items:center';
 const svg=el('svg',{viewBox:`${x0} 0 ${w} ${h}`,width:w*k,height:h*k,style:'overflow:visible;display:block'});wrap.appendChild(svg);
 let tag=null;if(tagline){const box=document.createElement('div');box.style.cssText=`margin-top:${gap-FE}px;padding-top:${FE}px;overflow:hidden;-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 ${FE}px);mask-image:linear-gradient(to bottom,transparent 0,#000 ${FE}px)`;tag=document.createElement('p');tag.textContent=tagline;tag.style.cssText=`margin:0;line-height:${tagLine}px;font-size:${Math.round(tagLine*.62)}px;letter-spacing:.18em;text-transform:uppercase;font-weight:600;transform:translateY(calc(-100% - ${FE}px))`;box.appendChild(tag);wrap.appendChild(box)}
 host.appendChild(wrap);
 const id='al'+Math.random().toString(36).slice(2,7),defs=el('defs',{},svg);
 el('path',{d:ISO_BODY},el('clipPath',{id:id+'s'},defs));
 for(let s=0;s<STEPS;s++)el('path',{d:CELLS.filter(c=>c.step<=s).map(padD).join('')},el('clipPath',{id:id+'d'+s},defs));
 const gl=el('filter',{id:id+'g',x:'-10%',y:'-30%',width:'120%',height:'160%'},defs);el('feGaussianBlur',{in:'SourceGraphic',stdDeviation:.6,result:'b'},gl);const mg=el('feMerge',{},gl);el('feMergeNode',{in:'b'},mg);el('feMergeNode',{in:'SourceGraphic'},mg);
 const SYM='#19B99A',PIX='#1DE9B6',WRD='#F5F4EB';
 const stage=el('g',{},svg),icon=el('g',{},stage),iconFill=el('path',{fill:SYM,d:ISO_BODY,opacity:0},icon),headG=el('g',{'clip-path':`url(#${id}s)`},icon);
 const heads=CELLS.map(c=>el('rect',{fill:PIX,x:c.x-.02,y:c.y-.02,width:CELL+.04,height:CELL+.04,visibility:'hidden'},headG));
 const tr=(c)=>({fill:'none','stroke-width':.5,'stroke-linejoin':'round',stroke:c});
 const outlineG=el('g',{visibility:'hidden'},icon),outlinePix=el('path',{...tr(PIX),d:ISO_BODY,filter:`url(#${id}g)`},outlineG),outlineSym=el('path',{...tr(SYM),d:ISO_BODY,opacity:0},outlineG);
 const dots=ISO_DOTS.map(d=>{const trail=Array.from({length:OR.trail},()=>el('path',{...tr(PIX),d,visibility:'hidden','vector-effect':'non-scaling-stroke'},icon));const g=el('g',{visibility:'hidden'},icon);return{g,trail,fill:el('path',{fill:PIX,d,opacity:0},g),line:el('path',{...tr(PIX),d,filter:`url(#${id}g)`,'vector-effect':'non-scaling-stroke'},g)}});
 const spiral=(c,u)=>{const p=spiralPos(c,u),q=CELL/4;return[Math.round((p[0]-c[0])/q)*q,Math.round((p[1]-c[1])/q)*q]};
 const at=(c,o,s)=>`translate(${c[0]+o[0]} ${c[1]+o[1]}) scale(${s.toFixed(3)}) translate(${-c[0]} ${-c[1]})`;
 const EI=44,grad=el('linearGradient',{id:id+'eg',gradientUnits:'userSpaceOnUse',x1:0,y1:EI,x2:0,y2:EI+6},defs);el('stop',{offset:0,'stop-color':'#000'},grad);el('stop',{offset:1,'stop-color':'#fff'},grad);
 const mask=el('mask',{id:id+'e',maskUnits:'userSpaceOnUse',x:-100,y:-100,width:300,height:300},defs);el('rect',{x:-100,y:-100,width:300,height:300,fill:`url(#${id}eg)`},mask);
 const wo=el('g',{mask:`url(#${id}e)`},stage),word=el('g',{},wo),fillG=el('g',{opacity:0},word),pixG=el('g',{filter:`url(#${id}g)`,opacity:0},word),symG=el('g',{opacity:0},word),sw=(.5/ws).toFixed(3);
 for(const d of WORD_PATHS){el('path',{fill:WRD,d},fillG);el('path',{...tr(PIX),d,'stroke-width':sw},pixG);el('path',{...tr(WRD),d,'stroke-width':sw},symG)}
 const y0=SHIFT+EI-wordH;
 function draw(t){const f=smooth(PLAN.fill[0],PLAN.fill[1],t);
  [1,0].forEach((di,n)=>{const p=dots[di],c=DOT_C[di],A=ARR[n],span=A[1]-A[0],u=(t-A[0])/span;
   if(u<=0){p.g.setAttribute('visibility','hidden');p.trail.forEach(x=>x.setAttribute('visibility','hidden'));return}
   const s=OR.grow+(1-OR.grow)*Math.pow(Math.min(u,1),OR.power);p.g.setAttribute('visibility','visible');p.g.setAttribute('transform',at(c,spiral(c,Math.min(u,1)),s));p.fill.setAttribute('opacity',String(f));
   p.trail.forEach((x,j)=>{const uk=u-(j+1)*OR.gap/span;if(uk>=1||uk<=0){x.setAttribute('visibility','hidden');return}const sk=(OR.grow+(1-OR.grow)*Math.pow(uk,OR.power))*(1-(j+1)*(.5/OR.trail));x.setAttribute('visibility','visible');x.setAttribute('opacity',(.5*(1-j/OR.trail)).toFixed(2));x.setAttribute('transform',at(c,spiral(c,uk),sk))})});
  const step=t<B0?-1:Math.min(STEPS-1,Math.floor(snakeP(t)*STEPS));if(step>=0)outlineG.setAttribute('clip-path',`url(#${id}d${step})`);outlineG.setAttribute('visibility',step>=0?'visible':'hidden');
  CELLS.forEach((c,i)=>{const show=step>=0&&t<IE&&(c.step===step||c.step===step-1);heads[i].setAttribute('visibility',show?'visible':'hidden');if(show)heads[i].setAttribute('opacity',c.step===step?'0.4':'0.15')});
  iconFill.setAttribute('opacity',String(f));outlinePix.setAttribute('opacity',String(1-f));outlineSym.setAttribute('opacity',String(f));
  const mv=eio(clamp((t-PLAN.move[0])/(PLAN.move[1]-PLAN.move[0]),0,1)),shift=SHIFT*(1-mv);stage.setAttribute('transform',`translate(0 ${shift.toFixed(3)})`);
  const y=y0+(wordY-y0)*mv-shift;word.setAttribute('transform',`translate(${wordX.toFixed(3)} ${y.toFixed(3)}) scale(${ws.toFixed(4)})`);
  const q=smooth(PLAN.wordFill[0],PLAN.wordFill[1],t),out=t>PLAN.move[0];pixG.setAttribute('opacity',String(out?1-q:0));symG.setAttribute('opacity',String(out?q:0));fillG.setAttribute('opacity',String(q));
  if(tag){const m=eio(clamp((t-PLAN.tag[0])/(PLAN.tag[1]-PLAN.tag[0]),0,1)),c=smooth(PLAN.tagColor[0],PLAN.tagColor[1],t);tag.style.transform=`translateY(calc(${((m-1)*100).toFixed(2)}% - ${((1-m)*FE).toFixed(2)}px))`;tag.style.color='rgb('+Math.round(29+(138-29)*c)+','+Math.round(233+(145-233)*c)+','+Math.round(182+(142-182)*c)+')'}}
 let raf=0,dead=false;
 function play(delay){cancelAnimationFrame(raf);draw(0);const st=performance.now()+(delay||0)*1000;if(window.EC_RED){draw(INTRO);return}const tk=n=>{if(dead)return;const t=Math.max(0,(n-st)/1000);draw(Math.min(t,INTRO));if(t<INTRO)raf=requestAnimationFrame(tk)};raf=requestAnimationFrame(tk)}
 play(o.delay);
 return{play,stop(){dead=true;cancelAnimationFrame(raf)},el:wrap,dur:INTRO}}
