// The home page script: drawings, search, chat, contact form and game. It needs d3-lite.js first.
// Carried over from the 2026 site. Move parts into Angular components one at a time.
(()=>{
const SITE=Object.assign({mixpanelToken:'',mixpanelHost:'https://api-eu.mixpanel.com',agentEndpoint:'',chatEndpoint:'',chatSaved:false,debug:location.search.includes('debug-events')},self.SITE);
{
/* ---------- shared ---------- */
const $=i=>document.getElementById(i),kicks=[],LQ=[],later=f=>LQ.push(f);let still=matchMedia('(prefers-reduced-motion:reduce)').matches;try{still||=localStorage.getItem('calm')==='1'}catch{}
const C={navy:'#06142e',deep:'#0b2452',blue:'#0a2350',gold:'#e8c48a',cream:'#f8fbff'};
const X={roll(){},react(){},found(){},note(){},sky(){},golem(){},crit(){},track(){},party:0};   // small bus between the pieces
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=d3.randomLcg(.42),TAU=Math.PI*2;
/* Runs draw(ms) only while the element is on screen. Sizes canvases for the pixel ratio. */
function stage(el,{size,draw,enter,fps}){
  let w=0,h=0,dpr=1,on=false,raf=0,seen=false,near=false,shown=-1e9;const ctx=el.getContext?.('2d');
  const tick=t=>{raf=0;if(el.closest?.('.under')){raf=setTimeout(()=>{raf=0;kick()},250);return}if(!seen&&on){seen=true;enter?.()}if(fps&&!still&&t-shown<1000/fps()-5){raf=setTimeout(()=>{raf=0;kick()},Math.max(4,1000/fps()-(t-shown)-9));return}shown=t;if(w&&draw(t,ctx,w,h,dpr)!==false&&on&&!still)raf=requestAnimationFrame(tick)};
  const kick=()=>{if(!raf&&(on||still))raf=requestAnimationFrame(tick)};new MutationObserver(()=>kick()).observe(el.closest('.case')||el,{attributes:true,attributeFilter:['class']});
  const measure=()=>{if(!near)return;const nw=el.clientWidth,nh=el.clientHeight;if(!nw||!nh||(nw===w&&nh===h))return;w=nw;h=nh;dpr=Math.min(2,devicePixelRatio||1);if(ctx){el.width=Math.round(w*dpr);el.height=Math.round(h*dpr)}size?.(w,h,dpr);kick()},fit=new ResizeObserver(measure);
  // nothing is prepared until it is about to be seen
  const soon=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!near){near=true;measure();soon.disconnect()}},{rootMargin:'500px 0px'});soon.observe(el);
  const see=new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on){if(!seen&&e.intersectionRatio>.35&&!el.closest?.('.under')){seen=true;enter?.()}kick()}},{threshold:[0,.36]});
  fit.observe(el);see.observe(el);kicks.push(kick);return kick;
}

/* ---------- 1. skyline: Dublin to Prague ---------- */
{
const W=2820,H=330,cv=$('sky'),hero=$('top');
// Each building: outline path (ground is y=0, up is negative), detail lines, label and centre.
const B=[],lights=[];
const add=(d,o={})=>B.push({d,...o});
const win=(x0,x1,y0,y1,dx,dy,p=.6)=>{for(let x=x0;x<=x1;x+=dx)for(let y=y0;y<=y1;y+=dy)if(rnd()<p)lights.push([x,y])};
const spire=(x,w,b,s,t)=>`M${x-w/2} ${b}V${s}H${x+w/2}V${b}Z M${x-w/2} ${s}L${x} ${t}L${x+w/2} ${s}Z `;
add('M-20 0V-138C40-148 90-138 132-128L140-72 152-64 160 0Z',{n:'Sea cliffs',x:70,w:180,l:'M0-104H134M0-72H140M0-38H154'});
add('M148 0L150-94C190-100 230-90 262-80L272-34 286 0Z',{l:'M152-62H266M152-30H274'});
add('M320 0L324-124H348L352 0Z M319-124L336-156 353-124Z',{n:'Round tower',x:336,w:36,l:'M322-60H350M333-24H339V-36H333Z'});
add('M414 0L418-176H430L434 0Z M452 0L456-176H468L472 0Z',{n:'Poolbeg chimneys',x:443,w:60,l:'M417-160H431M417-144H431M416-110H432M455-160H469M455-144H469M454-110H470'});
add('M506 0V-60H836V0Z M506-60V-74H560V-60Z M782-60V-74H836V-60Z M622-60H720V-70L671-92 622-70Z M650-92V-122H692V-92Z M648-122C648-158 694-158 694-122Z M667-148V-166H675V-148Z',{n:'Custom House, 1791',x:671,w:330,l:'M506-52H836M632 0V-60M648 0V-60M664 0V-60M680 0V-60M696 0V-60M712 0V-60M671-166V-182M658-94V-120M671-94V-120M684-94V-120'});
win(518,616,-42,-18,16,22);win(728,826,-42,-18,16,22);
add('M883 0L886.5-312L890 0Z',{n:'The Spire',x:886,w:10});
const hp=[];for(let i=0;i<=20;i++){const u=i/20,x=924+u*210,y=-10-4*u*(1-u)*38;hp.push([x,y])}
add('M924-4Q1029-86 1134-4L1134-10Q1029-92 924-10Z',{n:'Ha’penny Bridge, 1816',x:1029,w:210,l:'M924-24Q1029-106 1134-24'+hp.map(([x,y])=>`M${x} ${y}V${y-14}`).join('')+[hp[4],hp[10],hp[16]].map(([x,y])=>`M${x-7} ${y-12}V${y-24}A7 7 0 0 1 ${x+7} ${y-24}V${y-12}`).join('')});
[hp[4],hp[10],hp[16]].forEach(([x,y])=>lights.push([x-1.5,y-32]));
const pyl=t=>{const a=[1252,-10],b=[1300,-70],c=[1296,-150],d=[1214,-208],m=1-t;return[0,1].map(i=>m*m*m*a[i]+3*m*m*t*b[i]+3*m*t*t*c[i]+t*t*t*d[i])};
let cab='';for(let i=0;i<13;i++){const[x,y]=pyl(.32+i*.05);cab+=`M${x} ${y}L${1300+i*12.5}-10`}for(let i=0;i<4;i++){const[x,y]=pyl(.8+i*.06);cab+=`M${x} ${y}L${1212-i*8}-10`}
add('M1170-4H1466V-11H1170Z M1246-10C1292-70 1288-148 1214-208C1300-154 1310-70 1262-10Z',{n:'Samuel Beckett Bridge, 2009',x:1318,w:296,l:cab});
add('M1462 0C1500-26 1540-30 1580-16L1620 0Z');
add('M1602 0V-108H1676V0Z M1614-108L1639-146 1664-108Z '+spire(1604,24,0,-168,-236)+spire(1674,24,0,-168,-236)+spire(1594,5,-168,-180,-206)+spire(1614,5,-168,-180,-206)+spire(1664,5,-168,-180,-206)+spire(1684,5,-168,-180,-206),{n:'Týn Church',x:1639,w:96,l:'M1604-236V-250M1674-236V-250M1630-24V-70A9 9 0 0 1 1648-70V-24ZM1592-120H1616M1662-120H1686'});
win(1599,1606,-150,-20,7,20,.5);win(1669,1676,-150,-20,7,20,.5);
add('M1732 0V-128H1778V0Z M1730-128L1746-176H1764L1780-128Z '+spire(1732,6,-128,-142,-164)+spire(1778,6,-128,-142,-164),{n:'Old Town Bridge Tower',x:1755,w:50,l:'M1744 0V-34A11 11 0 0 1 1766-34V0M1732-62H1778M1732-100H1778M1755-176V-190'});win(1744,1764,-90,-74,10,16,.8);
let br='M1778 0V-44H2136V0Z',st='';for(let i=0;i<6;i++){const x=1788+i*58;br+=`M${x} 0V-12A23 23 0 0 1 ${x+46}-12V0Z`;st+=`M${x+52}-44V-58M${x+49}-54H${x+55}M${x+23}-44V-55M${x+20}-52H${x+26}`;lights.push([x+37,-52])}
add(br,{eo:1,n:'Charles Bridge, begun 1357',x:1957,w:358,l:st+'M1778-38H2136'});
add('M2130 0C2200-8 2262-72 2342-94H2766C2796-90 2812-50 2820 0Z');
add(spire(2150,30,0,-104,-150),{l:'M2135-76H2165M2150-150V-160'});win(2145,2153,-94,-30,8,20,.6);
add('M2206-14V-86H2282V-14Z M2214-86V-112H2262V-86Z M2212-112C2212-160 2264-160 2264-112Z M2233-148V-166H2243V-148Z M2272-86V-140H2286V-86Z M2272-140C2272-156 2286-156 2286-140Z',{n:'St Nicholas Church',x:2245,w:80,l:'M2238-166V-180M2279-152V-168M2226-88V-110M2238-88V-110M2250-88V-110'});win(2216,2270,-70,-40,14,20,.6);
add('M2340-92V-138H2770V-92Z M2340-138L2348-150H2762L2770-138Z',{n:'Prague Castle',x:2400,w:120,l:'M2340-114H2770'});win(2350,2762,-130,-104,13,18,.55);
add('M2492-138V-196H2676V-138Z M2492-196L2502-216H2666L2676-196Z '+spire(2500,18,-138,-226,-290)+spire(2528,18,-138,-226,-290)+'M2578-138V-248H2606V-138Z M2576-248C2578-270 2606-270 2608-248Z M2586-264V-284H2598V-264Z M2586-284L2592-312 2598-284Z',{n:'St Vitus Cathedral',x:2584,w:190,l:'M2500-290V-302M2528-290V-302M2578-214H2606M2622-138V-190M2638-138V-190M2654-138V-190M2614-196L2620-216M2632-196L2638-216M2650-196L2656-216'});
win(2584,2600,-236,-160,8,18,.7);win(2616,2664,-184,-150,16,16,.7);
add(spire(2742,24,-138,-180,-222),{l:'M2742-222V-232'});
let marks=B.filter(b=>b.n);
// Sun height above the horizon in Prague, for today's date and a clock minute.
const now=new Date(),fmts={},fmt=(tz,d=new Date())=>(fmts[tz]||=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',hourCycle:'h23'})).format(d);
const pragueMin=()=>{const[a,b]=fmt('Europe/Prague').split(':');return a*60+ +b};
const doy=(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(now.getFullYear(),0,0))/864e5;
const noonP=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate(),12)),off=+fmt('Europe/Prague',noonP).slice(0,2)-12;
const bb=TAU*(doy-81)/364,eot=9.87*Math.sin(2*bb)-7.53*Math.cos(bb)-1.5*Math.sin(bb),noon=720-14.42*4+off*60-eot;
const rad=Math.PI/180,phi=50.08*rad,dec=-23.44*rad*Math.cos(TAU*(doy+10)/365);
const alt=m=>Math.asin(Math.sin(phi)*Math.sin(dec)+Math.cos(phi)*Math.cos(dec)*Math.cos((m-noon)/1440*TAU))/rad;
const ramp=(...c)=>d3.scaleLinear([-16,-6,-1,5,14],c).interpolate(d3.interpolateRgb).clamp(true);

/* the banner: one landmark made of dots, on flat navy. The gold line flows in, loops round it and leaves for the page.
   Every few seconds the dots turn liquid, stream round the line and settle as Prague. Same language as the work stage below. */
const flatC=ramp('#06142e','#06142e','#081a3b','#0a1f46','#0a1f46');
let lastT=0,m=pragueMin(),live=true,hz=0,born=0,gl=null,PG=null,tried=false,dirty=true,lined=false,FXd=false,MA=null,MB=null;
let O={x:0,y:0,s:1,gx:0,gy:0},Q=1,CW=0,CH=0,soft=false,late=0,lean=0,k=0,tu=.5,last=-1e9,pxl=-1e4,pty=0,push=0,shown='';
const fx=$('skyfx'),fc=fx.getContext('2d'),rgb=c=>{c=d3.rgb(c);return[c.r/255,c.g/255,c.b/255]},ez=v=>{v=clamp(v,0,1);return v*v*(3-2*v)},N=26000;
// SVG path to corner points
const arcEl=document.createElementNS('http://www.w3.org/2000/svg','path');
const flat=d=>{const T=d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)/g)||[],out=[];let i=0,c='',X=0,Y=0,x0=0,y0=0,p=null;const n=()=>+T[i++],to=(a,b)=>{p.push([X=a,Y=b])},bez=q=>{for(let j=1;j<=8;j++){const t=j/8,u=1-t;p.push(q.length===3?[0,1].map(k=>u*u*q[0][k]+2*u*t*q[1][k]+t*t*q[2][k]):[0,1].map(k=>u*u*u*q[0][k]+3*u*u*t*q[1][k]+3*u*t*t*q[2][k]+t*t*t*q[3][k]))}[X,Y]=q[q.length-1]};
  while(i<T.length){if(/[a-zA-Z]/.test(T[i]))c=T[i++];const r=c>='a',a=r?X:0,b=r?Y:0,C1=c.toUpperCase();
    if(C1==='Z'){X=x0;Y=y0;if(i<T.length&&!/[a-zA-Z]/.test(T[i]))i++;continue}
    if(C1==='M'){p=[];out.push(p);to(a+n(),b+n());x0=X;y0=Y;c=r?'l':'L'}else if(!p)break;else if(C1==='L')to(a+n(),b+n());else if(C1==='H')to(a+n(),Y);else if(C1==='V')to(X,b+n());
    else if(C1==='Q')bez([[X,Y],[a+n(),b+n()],[a+n(),b+n()]]);else if(C1==='C')bez([[X,Y],[a+n(),b+n()],[a+n(),b+n()],[a+n(),b+n()]]);
    else if(C1==='A'){const v=[n(),n(),n(),n(),n()],e=[a+n(),b+n()];arcEl.setAttribute('d',`M${X} ${Y}A${v} ${e}`);const l=arcEl.getTotalLength();for(let j=1;j<=8;j++){const q=arcEl.getPointAtLength(l*j/8);p.push([q.x,q.y])}[X,Y]=e}else break}
  return out.filter(q=>q.length>2)};
/* one landmark, centred on 0, standing on 0, given depth: dots for the surface, thin lines for the corners */
function landmark(list,drop=0){
  const P=list.map(b=>({b,p:flat(b.d)})),all=P.flatMap(e=>e.p.flat()),X0=Math.min(...all.map(v=>v[0])),X1=Math.max(...all.map(v=>v[0])),Y0=Math.min(...all.map(v=>v[1])),wd=X1-X0,ht=-Y0-drop,z=Math.min(400/wd,250/ht),mid=(X0+X1)/2,q=Math.min(1.5,560/wd),mw=Math.ceil(wd*q)+4,mh=Math.ceil((ht+4)*q),r=d3.randomLcg(.61),c=document.createElement('canvas');c.width=mw;c.height=mh;
  const x=c.getContext('2d',{willReadFrequently:true}),fillAll=()=>{for(const b of list){if(b.eo)x.fill(new Path2D(b.d),'evenodd');else for(const p of b.d.split('M'))p&&x.fill(new Path2D('M'+p))}};x.setTransform(q,0,0,q,2-X0*q,mh+drop*q);x.fillStyle=x.strokeStyle='#fff';fillAll();
  const A=x.getImageData(0,0,mw,mh).data,on=(i,j)=>i>=0&&j>=0&&i<mw&&j<mh&&A[(j*mw+i)*4+3]>120,F=[],E=[],D=[];for(let j=0;j<mh;j++)for(let i=0;i<mw;i++)if(on(i,j))(on(i-1,j)&&on(i+1,j)&&on(i,j-1)&&(on(i,j+1)||j===mh-1)?F:E).push(j*mw+i);
  x.clearRect(X0-9,Y0-9,wd+18,-Y0+20);x.lineWidth=1.3;for(const b of list)b.l&&x.stroke(new Path2D(b.l));const L=x.getImageData(0,0,mw,mh).data;for(let i=0;i<L.length/4;i++)if(L[i*4+3]>110&&A[i*4+3]>60)D.push(i);
  const dep=clamp(wd*z*.34,34,130),out=new Float32Array(N*4),un=v=>[((v%mw+r()-2)/q+X0-mid)*z,(mh-(v/mw|0)-r())/q*z],quads=[],seg=[];let area=0;
  for(const{p}of P)for(const s of p)for(let i=0;i<s.length;i++){const a=s[i],b=s[(i+1)%s.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.6)continue;const U=v=>[(v[0]-mid)*z,(-v[1]-drop)*z],[ax,ay]=U(a),[bx,by]=U(b);if(ay<-1&&by<-1)continue;if(ay>1||by>1){quads.push([ax,ay,bx,by,l]);area+=l}for(const d of[dep/2,-dep/2])seg.push(ax,ay,d,bx,by,d);const o=s[(i+s.length-1)%s.length],t=Math.abs(Math.atan2(b[1]-a[1],b[0]-a[0])-Math.atan2(a[1]-o[1],a[0]-o[0]))%Math.PI;if(t>.5&&t<2.65)seg.push(ax,ay,dep/2,ax,ay,-dep/2)}
  const cum=d3.cumsum(quads.map(v=>v[4]));for(let i=0;i<N;i++){const u=r();let p,kd;if(u<.3&&E.length){p=[...un(E[r()*E.length|0]),r()<.68?dep/2:-dep/2];kd=1}else if(u<.46&&D.length){p=[...un(D[r()*D.length|0]),dep/2+.5];kd=2}else if(u<.7&&quads.length){const v=quads[d3.bisect(cum,r()*area)]||quads[0],t=r();p=[v[0]+(v[2]-v[0])*t,v[1]+(v[3]-v[1])*t,(r()-.5)*dep];kd=0}else{p=[...un(F[r()*F.length|0]),r()<.72?dep/2:-dep/2];kd=u>.985?3:0}out.set([p[0],p[1],p[2],kd],i*4)}
  return{out,seg:new Float32Array(seg),z,mid,drop,name:(list.find(b=>b.n)?.n||'').split(',')[0],h:ht*z}}
/* countries without a drawing get a small world of dots instead */
function globe(){const out=new Float32Array(N*4),r=d3.randomLcg(.51),R=112,seg=[],P=(a,b)=>[Math.cos(b)*Math.sin(a)*R,122+Math.sin(b)*R,Math.cos(b)*Math.cos(a)*R];for(let i=0;i<N;i++){const u=r(),t=r()*TAU,b=Math.asin(r()*2-1),v=u<.35?P(Math.round(t/TAU*12)/12*TAU,b):u<.6?P(t,(Math.floor(r()*7)-3)*.42):P(t,b);out.set([...v,u<.35?1:u<.6?2:u>.99?3:0],i*4)}for(let j=-3;j<=3;j++)for(let i=0;i<48;i++)seg.push(...P(i/48*TAU,j*.42),...P((i+1)/48*TAU,j*.42));return{out,seg:new Float32Array(seg),z:1,mid:0,drop:0,name:'',h:234}}
function prague(){if(MB)return;const by=n=>BD.find(b=>b.n===n);MB=landmark([by('Prague Castle'),by('St Vitus Cathedral'),BD[BD.length-1]].filter(Boolean),92)}
function model(){dirty=false;const by=n=>BD.find(b=>b.n===n),own=LAND[CC];if(PG||k>0)prague();
  MA=!own&&/^[A-Z]{2}$/.test(CC)&&CC!=='IE'&&CC!=='CZ'?globe():landmark([own?B.slice(0,3).filter(b=>b.n).sort((a,b)=>Math.abs(a.x-800)-Math.abs(b.x-800))[0]:by(CC==='CZ'?'Týn Church':'Samuel Beckett Bridge, 2009')]);
  if(PG)for(const[b,d]of[[PG.a,MA.out],[PG.b,MB.out],[PG.la,MA.seg],[PG.lb,MB.seg]]){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW)}}
const VW=`precision highp float;uniform vec4 C;uniform vec4 R;uniform vec2 V;uniform vec3 M;uniform float T;
vec3 wave(vec3 p){p.x+=sin(p.y*.021+T*1.1)*1.9;p.y+=sin(p.x*.017+T*.9)*1.6*smoothstep(0.,30.,p.y);return p;}
vec3 see(vec3 p){p.y-=118.;p=vec3(p.x*R.x+p.z*R.y,p.y,p.z*R.x-p.x*R.y);p=vec3(p.x,p.y*R.z-p.z*R.w,p.z*R.z+p.y*R.w);float w=1.-p.z/950.;vec2 s=vec2(C.x+p.x*C.z/w,C.y-p.y*C.z/w);vec2 d=s-M.xy;float l=length(d)+.01;s+=d/l*M.z*exp(-l*l/5200.);return vec3(s,p.z);}
vec4 clip(vec2 s){return vec4(s.x/V.x*2.-1.,1.-s.y/V.y*2.,0.,1.);}`;
function init(){
  tried=true;gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return;
  // without a graphics chip a still picture is much faster
  const nfo=gl.getExtension('WEBGL_debug_renderer_info'),who=nfo?gl.getParameter(nfo.UNMASKED_RENDERER_WEBGL):'';if(/swiftshader|llvmpipe|software|basic render/i.test(who)&&!location.hash.includes('3d')){gl.getExtension('WEBGL_lose_context')?.loseContext();gl=null;return}
  const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'banner shader');const o={p,a:{},u:{}};for(let i=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES)-1;i>=0;i--){const n=gl.getActiveAttrib(p,i).name;o.a[n]=gl.getAttribLocation(p,n)}for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const n=gl.getActiveUniform(p,i).name;o.u[n]=gl.getUniformLocation(p,n)}return o};
  const seed=new Float32Array(N),r=d3.randomLcg(.37);for(let i=0;i<N;i++)seed[i]=r();
  PG={dot:prog(VW+`attribute vec4 a,b;attribute float l;uniform float k,v,z,n;varying vec4 c;varying float r;float st(float x,float g){x=clamp(x*1.7-g*.7,0.,1.);return x*x*(3.-2.*x);}
void main(){float t=st(k,l*.45+(a.x/400.+.5)*.55),e=st(v,l*.5+(a.x/400.+.5)*.5),an=l*6.2832+T*.5+t*3.6+(1.-e)*2.,rr=236.+26.*sin(l*50.);vec3 g=vec3(cos(an)*rr,118.+sin(an)*30.+(fract(l*17.)-.5)*54.,sin(an)*rr);
vec3 q=mix(mix(a.xyz,g,t),mix(g,b.xyz,t),t);q=mix(g,q,e);float mv=max(t*(1.-t)*4.,e*(1.-e)*4.);q+=vec3(sin(q.y*.03+T*1.4+l*5.),cos(q.x*.026+T*1.2+l*4.),sin(q.x*.02+l*6.))*18.*mv;q=wave(q);vec3 s=see(q);gl_Position=clip(s.xy);
float kd=mix(a.w,b.w,step(.5,t)),dp=clamp(.62+s.z*.0032,.22,1.),al=kd<.5?.5:kd<1.5?.95:kd<2.5?.85:mix(.5,1.,n);r=clamp((kd>2.5?2.3:kd>.5?1.3:1.12)*z*sqrt(C.z)*1.02/(1.-s.z/950.),1.,6.);gl_PointSize=r;
vec3 ice=vec3(.95,.975,1.),gold=vec3(.91,.77,.54),blue=vec3(.52,.67,.95);c=vec4(mix(kd<.5?blue:kd<1.5?ice:gold,gold,mv*.75),al*dp*smoothstep(0.,.12,e));}`,`precision mediump float;varying vec4 c;varying float r;void main(){float a=1.;if(r>2.4){float d=length(gl_PointCoord-.5)*2.;a=1.-smoothstep(1.-2./r,1.,d);}gl_FragColor=vec4(c.rgb,c.a*a);}`),
   edge:prog(VW+`attribute vec3 p;uniform float al;varying float o;void main(){vec3 s=see(wave(p));gl_Position=clip(s.xy);o=al*clamp(.6+s.z*.0035,.12,1.);}`,`precision mediump float;varying float o;void main(){gl_FragColor=vec4(.86,.92,1.,o);}`),
   floor:prog(VW+`attribute vec3 p;uniform float al;varying float o;void main(){vec3 s=see(p);gl_Position=clip(s.xy);o=al*smoothstep(330.,130.,length(p.xz));}`,`precision mediump float;varying float o;void main(){gl_FragColor=vec4(.4,.55,.86,o);}`),
   line:prog(`attribute vec2 p;attribute vec4 q;varying vec4 c;uniform vec2 V;void main(){gl_Position=vec4(p.x/V.x*2.-1.,1.-p.y/V.y*2.,0.,1.);c=q;}`,`precision mediump float;varying vec4 c;void main(){gl_FragColor=c;}`),
   bead:prog(`attribute vec4 p;uniform vec2 V;uniform float z;varying float a;varying float r;void main(){gl_Position=vec4(p.x/V.x*2.-1.,1.-p.y/V.y*2.,0.,1.);r=p.z*z;gl_PointSize=r;a=p.w;}`,`precision mediump float;varying float a;varying float r;uniform vec3 g;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(a<0.?g:vec3(1.),abs(a)*(1.-smoothstep(1.-2.4/r,1.,d)));}`)};
  for(const n of['a','b','la','lb','l','fl','dy'])PG[n]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,PG.l);gl.bufferData(gl.ARRAY_BUFFER,seed,gl.STATIC_DRAW);
  const f=[];for(let i=-7;i<=7;i++)for(let j=-14;j<14;j++){f.push(i*44,-3,j*22,i*44,-3,(j+1)*22,j*22,-3,i*44,(j+1)*22,-3,i*44)}PG.fn=f.length/3;gl.bindBuffer(gl.ARRAY_BUFFER,PG.fl);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(f),gl.STATIC_DRAW);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);dirty=true;
}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();PG=null});cv.addEventListener('webglcontextrestored',()=>{if(gl){init();kick()}});
function size(w,h,d){if(!tried)try{init()}catch(e){PG=null;console.warn(e)}CW=w;CH=h;Q=Math.min(d,soft?1:2);cv.width=Math.round(w*Q);cv.height=Math.round(h*Q);fx.width=Math.round(w*d);fx.height=Math.round(h*d);
  const oy=hero.getBoundingClientRect().top,g=$('go30').getBoundingClientRect(),kk=hero.querySelector('.clock').getBoundingClientRect(),wide=w>900,gut=wide?Math.max(56,(w-1280)/2):16,H1=$('hud'),cap=wide?84:50,top=wide?84:Math.max(g.bottom,$('lnote').getBoundingClientRect().bottom)-oy+14,bot=Math.max(top+190,kk.top-oy-(wide?26:12))-cap,x0=wide?w*.51:gut,x1=w-gut,s=Math.min((x1-x0)/2/258,(bot-top-(wide?30:24))/373,1.9),gap=115*s+(wide?30:24),all=258*s+gap+cap,y=top+Math.max(0,(bot+cap-top-all)/2)+140*s;
  O={x:(x0+x1)/2,y,s,gx:w-(wide?26:5),gy:y+s*(wide?30:14),ey:Math.max(g.bottom-oy+62,y+s*96)};X.from={x:O.gx,y:O.gy};hz=O.y+118*s;Object.assign(H1.style,{left:x0+'px',width:x1-x0+'px',top:(hz+gap)+'px'})}
addEventListener('scroll',()=>{if(scrollY>60&&!lined)hand();if(scrollY<innerHeight){if(PG||still)kick();else $('hud').style.opacity=dial.style.opacity=fade()}},{passive:true});
let mq=0;const slow=()=>{mq||=setTimeout(()=>{mq=0;kick()},110)},fade=()=>clamp(1.25-scrollY/(CH||innerHeight)*1.6,0,1);
const hand=()=>{lined=X.lined=true;X.line?.()};
const move=e=>{if(e.target.closest?.('.clock,#dial'))return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;push=Math.min(34,push+Math.hypot(x-pxl,y-pty)*.35);pxl=x;pty=y;tu=clamp(x/r.width,0,1);last=performance.now();if(still||!PG)slow()};
hero.addEventListener('pointermove',move);hero.addEventListener('pointerdown',move);
/* the gold line in screen space: in from the left, one and a half liquid turns round the landmark, out to the page's margin */
const see=(p,a)=>{const c=Math.cos(a),s=Math.sin(a),y=p[1]-118,x=p[0]*c+p[2]*s,z=p[2]*c-p[0]*s,Y=y*.975-z*.222,Z=z*.975+y*.222,w=1-Z/950;return[O.x+x*O.s/w,O.y-Y*O.s/w,Z]};
const RD=266,dialAt=v=>{const an=Math.PI-(v-360)/1440*TAU;return see([Math.cos(an)*RD,-2,Math.sin(an)*RD],0)};
const dial=$('dial');let drag=false,used=false,sunUp=360,sunDn=1080;
const setTime=(v,done)=>{v=((Math.round(v)%1440)+1440)%1440;const i=$('hour');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));if(done)i.dispatchEvent(new Event('change',{bubbles:true}))};
// the nearest minute on the ring, preferring to stay close to where the sun is, so it never jumps from front to back
const nearest=(x,y,keep)=>{let b=m,d=1e9;for(let v=0;v<1440;v+=2){const p=dialAt(v),g=Math.abs(((v-m+2160)%1440)-720),e=Math.hypot(p[0]-x,p[1]-y)+(keep?g*.09:0);if(e<d){d=e;b=v}}return[b,d]},local=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
dial.addEventListener('pointerdown',e=>{drag=used=true;dial.setPointerCapture(e.pointerId);dial.classList.add('on');});
dial.addEventListener('pointermove',e=>{if(drag)setTime(nearest(...local(e),true)[0])});for(const n of['pointerup','pointercancel'])dial.addEventListener(n,()=>{if(drag){drag=false;dial.classList.remove('on');setTime(m,true)}});
dial.addEventListener('keydown',e=>{const d={ArrowRight:15,ArrowUp:15,ArrowLeft:-15,ArrowDown:-15,PageUp:60,PageDown:-60}[e.key];const v=d?m+d:e.key==='Home'?0:e.key==='End'?1439:null;if(v==null)return;e.preventDefault();used=true;setTime(v,true)});
hero.addEventListener('click',e=>{if(e.target.closest('a,button,.clock,#dial'))return;const[b,d]=nearest(...local(e),false);if(d<20){used=true;setTime(b,true)}});
function ribbon(w,h,T){const R=[],P=[],wob=still?0:1;for(let i=0;i<=84;i++){const u=i/84,an=Math.PI+u*TAU*1.5,rr=250+9*Math.sin(u*Math.PI*2)+wob*5*Math.sin(an*2+T*1.1);R.push(see([Math.cos(an)*rr,62+u*112+Math.sin(an)*10+wob*4*Math.sin(an*3-T*1.3),Math.sin(an)*rr],0))}
  const join=(a,ta,b,tb,n,f=.45)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])*f,q=v=>{const d=Math.hypot(v[0],v[1])||1;return[v[0]/d*l,v[1]/d*l]},p=q(ta),r=q(tb);for(let i=0;i<n;i++){const t=i/n,m=1-t;P.push([m*m*m*a[0]+3*m*m*t*(a[0]+p[0])+3*m*t*t*(b[0]-r[0])+t*t*t*b[0],m*m*m*a[1]+3*m*m*t*(a[1]+p[1])+3*m*t*t*(b[1]-r[1])+t*t*t*b[1],0])}};
  const wide=w>900,e0=wide?[-12,O.ey]:[-8,O.y+O.s*96];join(e0,[1,wide?.02:-.2],R[0],[R[1][0]-R[0][0],R[1][1]-R[0][1]],46,.42);const a=P.length;P.push(...R);const l=R[84],k=R[83],b=P.length;join(l,[l[0]-k[0],l[1]-k[1]],[O.gx,O.gy],[0,1],20,.5);P.push([O.gx,O.gy,0]);return{P,a,b}}
function draw(t,_,w,h,d){
  born||=t;const a=alt(m),night=clamp((2-a)/10,0,1),age=still?1e6:t-born,sc=clamp(scrollY/h,0,1),T=still?0:t/1000,dt=Math.min(60,t-lastT||16);
  if(dirty)model();
  // hold on the visitor's landmark, let it flow into Prague, and back. A pointer at the right edge calls Prague early
  const cy=still?0:Math.max(0,age/1000-9)%26,want=(cy>0&&cy<13)||(performance.now()-last<5000&&tu>.74)?1:0;k=still?want:clamp(k+Math.sign(want-k)*Math.min(Math.abs(want-k),dt/2600),0,1);if(!PG&&k>0)prague();read(k>.5?'CZ':CC);
  const half=Math.acos(clamp(-Math.tan(phi)*Math.tan(dec),-1,1))/TAU*1440,ds=((m-noon+2160)%1440)-720,day=Math.abs(ds)<half+25,f=day?(ds+half)/(2*half):((m-noon-half+2880)%1440)/(1440-2*half),yaw=still?-.32:Math.sin(T*.33)*.34-.1+(tu-.5)*.25*(performance.now()-last<4000?1:0)*.6+sc*.7;
  lean+=(yaw-lean)*(still?1:.08);push*=.94;const vis=still?1:clamp((age-700)/2300,0,1),dr=still?1:ez((age-100)/2700);$('hud').style.opacity=clamp((age-2100)/700,0,1)*clamp(1.25-sc*1.6,0,1);if(dr>=1&&!lined)hand();
  const rb=ribbon(w,h,T),sun=dialAt(m);sunUp=noon-half;sunDn=noon+half;
  dial.style.transform=`translate(${(sun[0]-24).toFixed(1)}px,${(sun[1]-24).toFixed(1)}px)`;dial.style.opacity=clamp((age-1700)/700,0,1)*clamp(1.25-sc*1.6,0,1);$('clk').style.transform=`translate(calc(-50% + ${(clamp(sun[0],54,w-58)-sun[0]).toFixed(1)}px),-42px)`;
  if(!PG){flatView(w,h,d,a,rb,sun,day)}else{
    if(!still&&!soft&&t-lastT<400&&age>4000){late=late*.95+(t-lastT)*.05;if(late>58){soft=true;size(CW,CH,d)}}
    const bg=rgb(flatC(a)),off=()=>{for(let i=0;i<4;i++)gl.disableVertexAttribArray(i)},use=p=>{off();gl.useProgram(p.p);const n=p.u;n.C&&gl.uniform4f(n.C,O.x,O.y,O.s,0);n.R&&gl.uniform4f(n.R,Math.cos(lean),Math.sin(lean),.975,.222);n.V&&gl.uniform2f(n.V,w,h);n.M&&gl.uniform3f(n.M,pxl,pty,push);n.T&&gl.uniform1f(n.T,T%6283);n.z&&gl.uniform1f(n.z,Q);return n},bind=(b,l,z,o,s)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,gl.FLOAT,false,s*4,o*4)};
    gl.viewport(0,0,cv.width,cv.height);gl.clearColor(bg[0],bg[1],bg[2],1);gl.clear(gl.COLOR_BUFFER_BIT);
    let n=use(PG.floor);gl.uniform1f(n.al,.3*vis);bind(PG.fl,PG.floor.a.p,3,0,3);gl.drawArrays(gl.LINES,0,PG.fn);
    const beads=l=>{if(!l.length)return;const n=use(PG.bead);gl.uniform3fv(n.g,rgb('#e8c48a'));gl.bindBuffer(gl.ARRAY_BUFFER,PG.dy);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(l),gl.DYNAMIC_DRAW);bind(PG.dy,PG.bead.a.p,4,0,4);gl.drawArrays(gl.POINTS,0,l.length/4)};
    const ticks=front=>{const l=[];for(let v=0;v<1440;v+=15){const p=dialAt(v);if((p[2]>0)!==front)continue;const lit=v>=sunUp&&v<=sunDn,on=clamp(vis*2-v/1440,0,1),big=v%360===0,hr=v%60===0;l.push(p[0],p[1],big?8:hr?5:3,(lit?-1:1)*(lit?1:(hr?.75:.5))*(front?1:.62)*on)}beads(l)},orb=()=>{const a=ez(vis*2-1),z=drag?1.25:1,pu=used||still?0:.5+.5*Math.sin(T*2.6);beads([sun[0],sun[1],(34+pu*12)*z,(day?-.22:.2)*a*(drag?1.6:1),sun[0],sun[1],17*z,(day?-1:1)*a])};
    ticks(false);if(sun[2]<=0)orb();
    const G=[.91,.77,.54],strip=front=>{const P=rb.P,hd=dr*(P.length-1),o=[];let gap=true;for(let i=0;i<Math.min(P.length-1,Math.floor(hd));i++){const inR=i>=rb.a&&i<rb.b,fr=inR?P[i][2]>0:true;if(fr!==front){gap=true;continue}const A1=P[i],B1=P[i+1],dx=B1[0]-A1[0],dy=B1[1]-A1[1],l=Math.hypot(dx,dy)||1,wd=j=>{const z=P[j][2],e=Math.min(1,j/18,(P.length-1-j)/22),fl=still?0:Math.max(0,Math.sin(j*.085-T*1.7))**6;return(.9+e*(.32+z*.0011+fl*1.9))},w1=wd(i),w2=wd(i+1),nx=-dy/l,ny=dx/l,hot=Math.exp(-(hd-i)/11)*(dr<1?1:0),al=(front?1:.42)*Math.min(1,(i+2)/26),q=[G[0]+(1-G[0])*hot,G[1]+(1-G[1])*hot,G[2]+(1-G[2])*hot,al];
      const V=(x,y)=>o.push(x,y,...q);if(gap&&o.length){o.push(...o.slice(-6));V(A1[0]+nx*w1,A1[1]+ny*w1)}V(A1[0]+nx*w1,A1[1]+ny*w1);V(A1[0]-nx*w1,A1[1]-ny*w1);V(B1[0]+nx*w2,B1[1]+ny*w2);V(B1[0]-nx*w2,B1[1]-ny*w2);gap=false}
      if(!o.length)return;use(PG.line);gl.bindBuffer(gl.ARRAY_BUFFER,PG.dy);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.DYNAMIC_DRAW);bind(PG.dy,PG.line.a.p,2,0,6);bind(PG.dy,PG.line.a.q,4,2,6);gl.drawArrays(gl.TRIANGLE_STRIP,0,o.length/6)};
    strip(false);
    n=use(PG.dot);bind(PG.a,PG.dot.a.a,4,0,4);bind(PG.b,PG.dot.a.b,4,0,4);bind(PG.l,PG.dot.a.l,1,0,1);gl.uniform1f(n.k,k);gl.uniform1f(n.v,vis);gl.uniform1f(n.n,night);gl.drawArrays(gl.POINTS,0,N);
    for(const[b,L,al]of[[PG.la,MA.seg,ez(1-k*7)*ez(vis*6-5)],[PG.lb,MB.seg,ez(k*7-6)]])if(al>.01){n=use(PG.edge);gl.uniform1f(n.al,al*.3);bind(b,PG.edge.a.p,3,0,3);gl.drawArrays(gl.LINES,0,L.length/3)}
    strip(true);ticks(true);if(sun[2]>0)orb();
    // small white drops travel the line, like events through the store below
    if(!still&&dr>=1){const l=[],L=rb.P.length-1;for(let i=0;i<6;i++){const u=(T*.052+i/6)%1,j=u*L,q=rb.P[j|0],r=rb.P[Math.min(L,(j|0)+1)],g=j%1,z=q[2];if(z<-40&&(j|0)>rb.a)continue;l.push(q[0]+(r[0]-q[0])*g,q[1]+(r[1]-q[1])*g,7.5,Math.min(1,u*9,(1-u)*12))}beads(l)}
  }
  // rare events in the sky are painted on their own layer, only while they happen
  const held=performance.now()-last<4000&&k>.9,busy=X.party||X.walking||held||(m>=1019&&m<=1028);if(PG?(busy||FXd):busy){if(PG){fc.setTransform(d,0,0,d,0,0);fc.clearRect(0,0,w,h)}FXd=!!busy;prague();const S=O.s*MB.z,eo={hz:hz+MB.drop*S-3,S,pan:O.x-MB.mid*S,H,u:k>.9?Math.min(2780,MB.mid+(pxl-O.x)/S)/W:0,W,m,held,still,dt};X.sky(fc,t,w,h,{...eo,hz});X.golem(fc,t,eo)}
  lastT=t;if(!PG)return busy||k!==want?undefined:false;
}
/* no graphics chip: the same picture as a still, drawn once */
function flatView(w,h,d,a,rb,sun,day){if(!lined)hand();$('hud').style.opacity=dial.style.opacity=fade();const c=fc,M=k>.5?MB:MA;c.setTransform(d,0,0,d,0,0);c.fillStyle=flatC(a);c.fillRect(0,0,w,h);const y=-.32,ln=(i,j,al)=>{c.globalAlpha=al;c.strokeStyle=C.gold;c.lineWidth=2.4;c.lineJoin='round';c.beginPath();for(let q=i;q<=j;q++)c[q===i?'moveTo':'lineTo'](rb.P[q][0],rb.P[q][1]);c.stroke();c.globalAlpha=1};
  const tk=fr=>{for(let v=0;v<1440;v+=15){const p=dialAt(v);if((p[2]>0)!==fr)continue;const lit=v>=sunUp&&v<=sunDn,hr=v%60===0;c.globalAlpha=(lit?.95:.5)*(fr?1:.6);c.fillStyle=lit?C.gold:'#fff';c.beginPath();c.arc(p[0],p[1],v%360===0?3.8:hr?2.4:1.4,0,TAU);c.fill()}c.globalAlpha=1},orb=()=>{c.fillStyle=day?C.gold:'#f8fbff';c.globalAlpha=.22;c.beginPath();c.arc(sun[0],sun[1],17,0,TAU);c.fill();c.globalAlpha=1;c.beginPath();c.arc(sun[0],sun[1],8.5,0,TAU);c.fill()};tk(false);if(sun[2]<=0)orb();const bk=[];for(let i=rb.a;i<rb.b;i++)if(rb.P[i][2]<=0)bk.push(i);for(let i=0;i<bk.length;i++){let j=i;while(bk[j+1]===bk[j]+1)j++;ln(bk[i],bk[j]+1,.4);i=j}
  for(const[kd,col,al,r]of[[0,'#85abf2',.6,1.2],[1,'#f2f8ff',.95,1.4],[2,'#e8c48a',.85,1.4],[3,'#e8c48a',1,2]]){c.fillStyle=col;c.globalAlpha=al;for(let i=0;i<N;i+=3){if(M.out[i*4+3]!==kd)continue;const p=see([M.out[i*4],M.out[i*4+1],M.out[i*4+2]],y);c.fillRect(p[0],p[1],r,r)}}c.globalAlpha=1;
  let i=0;while(i<rb.P.length-1){const fr=j=>j<rb.a||j>=rb.b||rb.P[j][2]>0;if(!fr(i)){i++;continue}let j=i;while(j<rb.P.length-1&&fr(j))j++;ln(i,j,1);i=j+1}tk(true);if(sun[2]>0)orb();FXd=false}
/* the caption under it, set like the ones in the work section */
const GEO={default:['Dublin',53.35,-6.24],IE:['Dublin',53.35,-6.24],CZ:['Prague',50.09,14.4],GB:['London',51.51,-.08],US:['New York',40.75,-73.99],DE:['Berlin',52.52,13.38],FR:['Paris',48.86,2.29],ES:['Barcelona',41.4,2.17],IT:['Rome',41.89,12.49],NL:['Amsterdam',52.37,4.9],PL:['Warsaw',52.23,21.01],AT:['Vienna',48.21,16.37],CH:['Zermatt',45.98,7.66],SK:['Bratislava',48.14,17.1],PT:['Lisbon',38.69,-9.18],DK:['Copenhagen',55.68,12.59],IN:['Agra',27.17,78.04],JP:['Mount Fuji',35.36,138.73],CA:['Toronto',43.64,-79.39],AU:['Sydney',-33.86,151.21],BR:['Rio de Janeiro',-22.95,-43.21]};
const read=c=>{const id=c+(k>.5);if(id===shown)return;const first=!shown;shown=id;const el=$('hud'),put=()=>{const g=GEO[c],R=Math.PI/180;if(!g){const a=c==='ai';$('hudA').textContent=a?ai?.place||'':!picked&&zoneCity||nameOf(c);$('hudB').textContent=a?'Drawn by AI, just for you':`${fmt(zone||'Europe/Prague')} where you are`;return}const hv=Math.sin((g[1]-50.08)*R/2)**2+Math.cos(50.08*R)*Math.cos(g[1]*R)*Math.sin((g[2]-14.44)*R/2)**2,km=Math.round(1274.2*Math.asin(Math.sqrt(hv)))*10,n=k>.5||!MA?'St Vitus Cathedral':MA.name;$('hudA').textContent=g[0];$('hudB').textContent=c==='CZ'?`${n}, in the city I call home`:`${n===g[0]?'':n+', '}${km.toLocaleString('en-GB')} km from my desk`};if(first||still){put();return}el.classList.add('sw');setTimeout(()=>{put();el.classList.remove('sw')},420)};
X.setSky=v=>{live=v==null;m=live?pragueMin():v;last=performance.now();label();kick();check()};X.minute=()=>m;
/* ---------- the banner follows the visitor: skyline by country, words by language ---------- */
const box_=(x,w,h,y=0)=>`M${x} ${-y}v${-h}h${w}v${h}Z `,poly=(...p)=>'M'+p.map(([x,y])=>x+' '+-y).join('L')+'Z ',
 domeS=(x,r,y)=>`M${x-r} ${-y}C${x-r} ${-y-r*1.35} ${x+r} ${-y-r*1.35} ${x+r} ${-y}Z `,ring=(x,y,r)=>`M${x-r} ${-y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z `,
 cols=(x,n,gap,y0,y1)=>Array.from({length:n},(_,i)=>`M${x+i*gap} ${-y0}V${-y1}`).join(''),
 tower=(x,w,h,t)=>box_(x-w/2,w,h)+poly([x-w/2,h],[x,h+t],[x+w/2,h]),
 row=(x,hs,w=38)=>hs.map((h,i)=>box_(x+i*w,w,h)+poly([x+i*w,h],[x+i*w+w/2,h+22],[x+i*w+w,h])).join(''),
 peaks=(x,list)=>poly([x,0],...list,[x+list[list.length-1][0]-x+40,0]),
 suspension=(a,b,deck,h)=>({d:box_(a-90,b-a+180,7,deck)+box_(a-5,10,h)+box_(b-5,10,h),l:`M${a-90} ${-deck}Q${a-30} ${-deck-30} ${a} ${-h}Q${(a+b)/2} ${-deck+20} ${b} ${-h}Q${b+30} ${-deck-30} ${b+90} ${-deck}`+cols(a+24,Math.floor((b-a-48)/24)+1,24,deck,deck+34)}),
 M=(n,x,w,d,l='')=>({n,x,w,d,l});
const LAND={
 GB:()=>[M('Elizabeth Tower',420,70,box_(398,44,200)+box_(392,56,46,200)+poly([394,246],[420,306],[446,246]),ring(420,223,16)+cols(406,4,9,10,190)),
  M('Tower Bridge',800,330,tower(720,60,190,50)+tower(880,60,190,50)+box_(620,360,9,46)+box_(750,100,9,160),`M620 -55Q672 -70 692 -150M980 -55Q928 -70 908 -150`+cols(710,3,10,70,180)+cols(870,3,10,70,180)),
  M('London Eye',1220,250,poly([1185,0],[1220,150],[1232,150],[1270,0],[1258,0],[1226,128],[1198,0])+ring(1226,150,9),ring(1226,150,118)+Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return`M1226 -150L${1226+Math.cos(a)*118} ${-150+Math.sin(a)*118}`}).join(''))],
 US:()=>[M('Statue of Liberty',420,90,box_(385,70,70)+box_(398,44,40,70)+poly([402,110],[414,196],[436,196],[448,110])+ring(425,208,13)+box_(440,7,66,180)+poly([436,246],[443,266],[450,246]),`M414 -220L425 -236L436 -220M406 -212L396 -222M444 -212L454 -222M385 -50H455`),
  M('Empire State Building',720,130,box_(672,96,110)+box_(690,60,90,110)+box_(704,32,56,200)+box_(718,4,44,256)+box_(610,48,150)+box_(790,56,120)+box_(850,36,170),cols(684,7,12,10,100)+cols(700,4,13,115,190)),
  M('Golden Gate Bridge',1150,400,suspension(1040,1260,56,230).d,suspension(1040,1260,56,230).l)],
 DE:()=>[M('Fernsehturm',450,60,poly([444,0],[447,210],[453,210],[456,0])+ring(450,232,24)+box_(448,4,70,256),`M426 -232H474`),
  M('Brandenburg Gate',800,300,box_(660,280,16)+Array.from({length:6},(_,i)=>box_(672+i*49,14,118,16)).join('')+box_(656,288,26,134)+box_(748,104,20,160)+poly([780,180],[800,214],[820,180]),`M656 -148H944M790 -196H810`),
  M('Cologne Cathedral',1180,220,box_(1120,120,120)+tower(1135,44,180,110)+tower(1225,44,180,110)+poly([1157,120],[1180,162],[1203,120]),ring(1180,88,16)+cols(1168,3,12,0,48)+cols(1128,2,14,60,170)+cols(1218,2,14,60,170))],
 FR:()=>[M('Arc de Triomphe',420,140,box_(350,45,130)+box_(445,45,130)+box_(350,140,34,108)+box_(344,152,14,142),`M395 -82A25 25 0 0 1 445 -82`),
  M('Eiffel Tower',800,220,poly([690,0],[752,90],[784,200],[796,300],[804,300],[816,200],[848,90],[910,0],[862,0],[800,62],[738,0])+box_(746,108,9,90)+box_(774,52,7,190)+box_(798,4,26,300),`M752 -99L816 -190M848 -99L784 -190M774 -190H826`),
  M('Mont-Saint-Michel',1200,300,poly([1070,0],[1110,50],[1150,70],[1165,120],[1235,120],[1250,70],[1290,50],[1330,0])+box_(1170,60,50,120)+poly([1170,170],[1200,196],[1230,170])+tower(1200,18,220,70),cols(1180,5,10,126,160))],
 ES:()=>[M('Giralda',420,80,box_(392,56,190)+box_(402,36,40,190)+box_(410,20,26,230)+poly([410,256],[420,282],[430,256]),cols(406,3,14,40,70)+cols(406,3,14,120,150)),
  M('Sagrada Família',800,260,box_(700,200,90)+[[725,210],[765,280],[835,280],[875,210]].map(([x,h])=>poly([x-17,0],[x-13,h*.7],[x,h],[x+13,h*.7],[x+17,0])).join('')+tower(800,44,170,90),cols(725,1,1,100,180)+cols(765,1,1,100,240)+cols(835,1,1,100,240)+cols(875,1,1,100,180)+ring(800,120,14)),
  M('Plaza de España',1200,320,box_(1060,280,54)+tower(1080,34,150,44)+tower(1320,34,150,44)+domeS(1200,38,54),Array.from({length:9},(_,i)=>`M${1100+i*23} 0V-24a9 9 0 0 1 18 0V0`).join(''))],
 IT:()=>[M('Tower of Pisa',420,80,poly([390,0],[408,230],[462,226],[446,0])+poly([410,230],[413,262],[450,260],[458,227]),Array.from({length:6},(_,i)=>`M${393+i*2.6} ${-32-i*33}l56 -3`).join('')),
  M('Colosseum',800,320,poly([650,0],[650,130],[830,142],[850,112],[890,112],[900,84],[950,80],[950,0]),[10,52,94].map(y=>Array.from({length:y>60?7:11},(_,i)=>`M${660+i*26} ${-y}v-16a9 9 0 0 1 18 0v16`).join('')).join('')),
  M('Florence Cathedral',1200,240,box_(1120,160,90)+box_(1158,84,36,90)+domeS(1200,56,126)+box_(1191,18,22,200)+tower(1096,30,200,30),`M1200 -126V-200M1176 -128Q1180 -180 1200 -196M1224 -128Q1220 -180 1200 -196`+ring(1200,60,13))],
 NL:()=>[M('Windmill',420,200,poly([380,0],[398,120],[442,120],[460,0])+domeS(420,24,120),`M420 -138L330 -228M420 -138L510 -228M420 -138L330 -48M420 -138L510 -48M330 -228l24 -18 72 72M510 -228l-24 -18 -72 72`),
  M('Canal houses',800,300,row(648,[130,160,118,176,142,166,124,150]),Array.from({length:8},(_,i)=>cols(658+i*38,2,18,20,40)+cols(658+i*38,2,18,60,82)+cols(658+i*38,2,18,100,110)).join('')),
  M('Skinny Bridge',1200,260,box_(1080,240,9,30)+box_(1140,8,110)+box_(1252,8,110),`M1144 -110L1200 -96L1256 -110M1144 -110L1100 -39M1256 -110L1300 -39M1144 -110L1190 -39M1256 -110L1210 -39`)],
 PL:()=>[M('Wawel Castle',420,200,box_(330,180,96)+tower(344,34,160,54)+domeS(480,26,120)+box_(456,48,120),cols(344,9,18,30,70)),
  M('Palace of Culture, Warsaw',800,240,box_(700,200,80)+box_(740,120,70,80)+box_(766,68,70,150)+box_(784,32,40,220)+poly([790,260],[800,320],[810,260])+tower(712,24,120,30)+tower(888,24,120,30),cols(712,15,13,10,70)+cols(752,9,12,90,140)+ring(800,188,13)),
  M('St Mary’s Basilica, Kraków',1200,160,box_(1170,60,110)+tower(1145,42,200,80)+tower(1255,38,170,60)+poly([1170,110],[1200,150],[1230,110]),cols(1138,2,14,50,180)+cols(1250,2,10,50,150))],
 AT:()=>[M('Schönbrunn Palace',450,260,box_(320,260,70)+box_(410,80,26,70)+poly([410,96],[450,118],[490,96]),cols(334,13,20,12,56)),
  M('St Stephen’s Cathedral',800,230,box_(690,180,100)+poly([690,100],[780,190],[870,100])+box_(872,44,120)+poly([872,120],[894,320],[916,120]),`M715 -112L760 -158L805 -112L850 -158M872 -150H916`+cols(710,7,24,10,70)),
  M('Alps',1220,340,peaks(1030,[[1100,120],[1140,84],[1210,200],[1270,110],[1330,150]]),`M1188 -164L1208 -176L1216 -166L1232 -170`)],
 CH:()=>[M('Chalet',420,140,box_(360,120,60)+poly([345,60],[420,120],[495,60]),cols(376,4,30,14,38)),
  M('Matterhorn',800,400,peaks(600,[[690,90],[730,130],[800,310],[828,268],[842,276],[900,120],[960,80]]),`M768 -224L790 -240L800 -226L818 -250L838 -232`),
  M('Chapel Bridge, Lucerne',1200,280,box_(1060,280,30,26)+poly([1056,56],[1070,74],[1330,74],[1344,56])+tower(1200,44,130,44),cols(1070,14,20,0,56))],
 SK:()=>[M('Old Town Hall',420,90,box_(390,60,130)+domeS(420,30,130)+tower(420,14,190,46),ring(420,100,13)),
  M('Bratislava Castle',800,240,box_(700,200,70,40)+[700,740,860,900].map(x=>0).join('')+tower(700,30,150,30)+tower(900,30,150,30)+poly([660,0],[690,40],[910,40],[940,0]),cols(728,9,18,56,94)),
  M('SNP Bridge',1200,300,box_(1050,320,8,30)+poly([1246,30],[1274,240],[1286,240],[1266,30])+`M1242 -244a42 14 0 1 0 84 0a42 14 0 1 0 -84 0Z `,`M1274 -232L1090 -38M1274 -200L1140 -38M1274 -168L1190 -38`)],
 PT:()=>[M('Belém Tower',420,110,box_(370,100,44)+box_(388,64,100,44)+box_(378,14,30,144)+box_(448,14,30,144)+domeS(385,9,174)+domeS(455,9,174),`M410 -70a10 10 0 0 1 20 0M400 -120h40M370 -30h100`),
  M('25 de Abril Bridge',840,460,suspension(740,940,56,220).d,suspension(740,940,56,220).l),
  M('Pena Palace',1220,200,peaks(1110,[[1160,60],[1270,60]])+box_(1170,100,60,60)+tower(1180,24,170,30)+domeS(1250,22,150)+box_(1228,44,150),cols(1186,6,14,70,104))],
 DK:()=>[M('Round Tower',420,70,box_(390,60,150)+domeS(420,18,150),`M390 -30L450 -50M390 -70L450 -90M390 -110L450 -130`),
  M('Nyhavn',800,300,row(648,[104,126,96,138,112,130,100,120]),Array.from({length:8},(_,i)=>cols(658+i*38,2,18,16,34)+cols(658+i*38,2,18,54,72)).join('')+`M700 -170V-250M700 -250L722 -190H700M860 -170V-236M860 -236L880 -186H860`),
  M('Great Belt Bridge',1200,400,suspension(1100,1300,50,220).d,suspension(1100,1300,50,220).l)],
 IN:()=>[M('India Gate',420,130,box_(362,36,140)+box_(442,36,140)+box_(362,116,40,116)+box_(374,92,20,156),`M398 -92a22 22 0 0 1 44 0`),
  M('Taj Mahal',800,340,box_(650,300,22)+box_(720,160,104,22)+box_(770,60,22,126)+domeS(800,48,148)+box_(798,4,30,210)+domeS(742,20,126)+domeS(858,20,126)+[662,938].map(x=>box_(x-7,14,170,22)+domeS(x,12,192)).join(''),`M778 -22V-90Q800 -126 822 -90V-22M736 -22V-70a11 11 0 0 1 22 0V-22M842 -22V-70a11 11 0 0 1 22 0V-22`),
  M('Gateway of India',1200,200,box_(1120,160,100)+domeS(1200,34,100)+[1126,1274].map(x=>tower(x,20,130,26)).join(''),`M1176 0V-56a24 24 0 0 1 48 0V0M1134 0V-36a12 12 0 0 1 24 0V0M1242 0V-36a12 12 0 0 1 24 0V0`)],
 JP:()=>[M('Torii gate',420,160,box_(370,12,130)+box_(458,12,130)+box_(352,136,12,96)+poly([340,134],[350,152],[490,152],[500,134]),`M420 -108V-134`),
  M('Mount Fuji',820,520,poly([560,0],[740,190],[776,226],[800,218],[830,234],[866,214],[1070,0]),`M740 -190L760 -172L778 -196L800 -170L826 -198L848 -178L880 -200`),
  M('Pagoda',1220,160,[0,1,2,3,4].map(i=>box_(1190+i*4,60-i*8,26,i*44)+poly([1160+i*8,26+i*44],[1182+i*6,44+i*44],[1258-i*6,44+i*44],[1280-i*8,26+i*44])).join('')+box_(1218,4,44,220),'')],
 CA:()=>[M('Château Frontenac',450,200,box_(370,160,90)+tower(384,34,130,40)+tower(450,56,170,56)+tower(516,34,120,40),cols(398,8,15,14,70)),
  M('CN Tower',800,60,poly([786,0],[796,200],[804,200],[814,0])+box_(778,44,18,200)+box_(788,24,12,218)+box_(798,4,88,230),cols(778,1,1,0,0))
  ,M('Rocky Mountains',1190,360,peaks(1000,[[1080,150],[1120,112],[1190,230],[1250,140],[1300,180]]),`M1166 -196L1188 -208L1198 -194L1214 -204`)],
 AU:()=>[M('Sydney Opera House',780,330,box_(640,290,16)+[[690,60,110],[740,70,160],[810,60,130],[870,44,90]].map(([x,w,h])=>`M${x-w/2} -16Q${x-w/3} ${-h} ${x+w/2} ${-h-8}Q${x+w/3} ${-h/2} ${x+w/2} -16Z `).join(''),''),
  M('Sydney Harbour Bridge',300,420,box_(100,400,8,60)+box_(110,30,120)+box_(460,30,120),`M140 -40Q300 -290 460 -40M140 -70Q300 -230 460 -70`+cols(180,9,30,68,126)),
  M('Sydney Tower',1270,60,box_(1267,6,200)+poly([1248,200],[1254,240],[1286,240],[1292,200])+box_(1268,4,40,240),`M1270 0L1250 -200M1270 0L1290 -200`)],
 BR:()=>[M('Sugarloaf',420,260,`M290 0C330 -20 340 -90 360 -96C390 -100 396 -30 420 -30C440 -30 444 -190 480 -190C520 -190 530 -40 560 0Z `,`M366 -96L474 -188`),
  M('Christ the Redeemer',820,300,poly([660,0],[780,130],[820,150],[860,130],[980,0])+box_(810,20,100,150)+box_(756,128,13,222)+ring(820,264,11),''),
  M('Cathedral of Brasília',1220,200,poly([1150,0],[1200,70],[1240,70],[1290,0]),[1140,1170,1200,1240,1270,1300].map(x=>`M${x} 0Q1220 -60 ${1220+(x-1220)*.45} -150`).join(''))]};
// country, from the time zone first (no permission, no network), then the browser's region
const ZONE={'Europe/London':'GB','Europe/Berlin':'DE','Europe/Paris':'FR','Europe/Madrid':'ES','Atlantic/Canary':'ES','Europe/Rome':'IT','Europe/Amsterdam':'NL','Europe/Warsaw':'PL','Europe/Vienna':'AT','Europe/Zurich':'CH','Europe/Bratislava':'SK','Europe/Lisbon':'PT','Europe/Copenhagen':'DK','Europe/Dublin':'IE','Europe/Prague':'CZ','Asia/Kolkata':'IN','Asia/Calcutta':'IN','Asia/Tokyo':'JP',
 'America/New_York':'US','America/Chicago':'US','America/Denver':'US','America/Phoenix':'US','America/Los_Angeles':'US','America/Anchorage':'US','Pacific/Honolulu':'US','America/Detroit':'US','America/Toronto':'CA','America/Vancouver':'CA','America/Edmonton':'CA','America/Winnipeg':'CA','America/Halifax':'CA','America/Sao_Paulo':'BR','America/Fortaleza':'BR','America/Manaus':'BR','Australia/Sydney':'AU','Australia/Melbourne':'AU','Australia/Brisbane':'AU','Australia/Perth':'AU','Australia/Adelaide':'AU'};
const HELLO={IE:'Dia dhuit',IN:'Namaste'};
// hello, sentence start, sentence end (set in italic), role, work button, short button, language note
const L={en:['Hello','I take on complex UI systems and leave them','easier to change, faster to use, safer to own.','AI-native UI systems architect. Irish, based in Prague.','View client outcomes','In 30 seconds',''],
 cs:['Ahoj','Beru si na starost složité UI systémy a předávám je tak, že se','snáz mění, rychleji používají a bezpečněji spravují.','Architekt UI systémů s AI. Ir žijící v Praze.','Ukázky práce','Za 30 sekund','Zbytek stránky je v angličtině.'],
 de:['Hallo','Ich übernehme komplexe UI-Systeme und mache sie','leichter änderbar, schneller nutzbar und sicherer zu betreiben.','AI-nativer UI-Systemarchitekt. Ire, lebt in Prag.','Arbeiten ansehen','In 30 Sekunden','Der Rest der Seite ist auf Englisch.'],
 fr:['Bonjour','Je reprends des systèmes d’interface complexes et je les rends','plus faciles à faire évoluer, plus rapides à utiliser et plus sûrs à maintenir.','Architecte de systèmes UI, natif de l’IA. Irlandais, installé à Prague.','Voir les projets','En 30 secondes','Le reste de la page est en anglais.'],
 es:['Hola','Asumo sistemas de interfaz complejos y los dejo','más fáciles de cambiar, más rápidos de usar y más seguros de mantener.','Arquitecto de sistemas UI nativo en IA. Irlandés, vive en Praga.','Ver proyectos','En 30 segundos','El resto de la página está en inglés.'],
 it:['Ciao','Prendo in carico sistemi UI complessi e li lascio','più facili da modificare, più veloci da usare e più sicuri da gestire.','Architetto di sistemi UI nativo dell’IA. Irlandese, vive a Praga.','Vedi i lavori','In 30 secondi','Il resto della pagina è in inglese.'],
 nl:['Hallo','Ik pak complexe UI-systemen aan en maak ze','makkelijker aan te passen, sneller in gebruik en veiliger in beheer.','AI-native UI-systeemarchitect. Ier, woont in Praag.','Bekijk het werk','In 30 seconden','De rest van de pagina is in het Engels.'],
 pl:['Cześć','Przejmuję złożone systemy UI i sprawiam, że są','łatwiejsze do zmiany, szybsze w użyciu i bezpieczniejsze w utrzymaniu.','Architekt systemów UI pracujący z AI. Irlandczyk mieszkający w Pradze.','Zobacz realizacje','W 30 sekund','Reszta strony jest po angielsku.'],
 sk:['Ahoj','Beriem si na starosť zložité UI systémy a odovzdávam ich tak, že sa','ľahšie menia, rýchlejšie používajú a bezpečnejšie spravujú.','Architekt UI systémov s AI. Ír žijúci v Prahe.','Ukážky práce','Za 30 sekúnd','Zvyšok stránky je v angličtine.'],
 pt:['Olá','Assumo sistemas de UI complexos e deixo-os','mais fáceis de alterar, mais rápidos de usar e mais seguros de manter.','Arquiteto de sistemas UI nativo em IA. Irlandês, a viver em Praga.','Ver trabalhos','Em 30 segundos','O resto da página está em inglês.'],
 da:['Hej','Jeg tager fat i komplekse UI-systemer og gør dem','lettere at ændre, hurtigere at bruge og sikrere at eje.','AI-native UI-systemarkitekt. Irer, bosat i Prag.','Se mit arbejde','På 30 sekunder','Resten af siden er på engelsk.'],
 ja:['こんにちは','複雑なUIシステムを引き受け、','変えやすく、速く使え、安心して保守できる状態にします。','AIネイティブのUIシステムアーキテクト。アイルランド出身、プラハ在住。','実績を見る','30秒で紹介','このページのほかの部分は英語です。']};
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'',prefs=navigator.languages?.length?navigator.languages:[navigator.language||'en'];
// where the visitor is: their time zone names the country, then the region of their language. No permission, no network
const regionOf=z=>{if(ZONE[z])return ZONE[z];if(!/\//.test(z)||/^Etc/.test(z))return'';const AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ';for(const a of AZ)for(const b of AZ)try{const l=new Intl.Locale('und-'+a+b);if((l.getTimeZones?.()||l.timeZones)?.includes(z))return a+b}catch{}return''};
const localeRegion=()=>{for(const p of prefs)try{const r=new Intl.Locale(p).region;if(/^[A-Z]{2}$/.test(r||''))return r}catch{}return''};
const found=regionOf(zone)||localeRegion(),zoneCity=/\//.test(zone)&&!/^Etc/.test(zone)?zone.split('/').pop().replace(/_/g,' ').replace(/[^\p{L} .'-]/gu,'').replace('Calcutta','Kolkata'):'';
const PATH=/^M[MLHVCQZ0-9 ,.\-]{6,2500}$/,good=p=>typeof p==='string'&&PATH.test(p)&&(p.match(/-?[\d.]+/g)||[]).every(n=>Math.abs(+n)<=1600);
const cleanAI=(place,list)=>{if(typeof place!=='string'||!Array.isArray(list))return null;const l=list.slice(0,3).filter(m=>m&&good(m.fill)).map((m,i)=>({n:String(m.name||place).slice(0,40),x:[800,420,1200][i],w:260,d:m.fill,l:good(m.lines)?m.lines:''}));return l.length===3?{place:place.slice(0,40),list:l}:null};
let ai=null;try{const a=JSON.parse(store.get('ai'));ai=a&&cleanAI(a.place,a.list.map(m=>({name:m.n,fill:m.d,lines:m.l})))}catch{}
if(ai)LAND.ai=()=>ai.list;
const here=/^[A-Z]{2}$/.test(found)?found:'default';X.here=here;let picked=store.get('cc');if(picked==='default')picked=null;let CC=picked||here,lang=document.documentElement.lang||'en';
if(picked&&!LAND[CC]&&!['IE','CZ'].includes(CC)){picked=null;CC=here}if(!L[lang])lang='en';
const BD=B.slice(),LD=lights.slice(),cut=BD.findIndex(b=>b.n==='Týn Church'),lcut=LD.findIndex(p=>p[0]>1460);
const nameOf=c=>{try{return new Intl.DisplayNames([lang],{type:'region'}).of(c)}catch{return c}};
function setPlace(){
  const own=LAND[CC];B.length=0;lights.length=0;
  if(own){B.push(...own());B.push(...BD.slice(cut));lights.push(...LD.slice(lcut));for(const b of B.slice(0,3))for(let i=0;i<14;i++)lights.push([b.x-b.w*.2+rnd()*b.w*.4,-12-rnd()*60])}else{B.push(...BD);lights.push(...LD)}
  marks=B.filter(b=>b.n);
  const t=L[lang],c=/^[A-Z]{2}$/.test(CC)?CC:null;
  $('hi').textContent=CC==='ai'?`${t[0]}, ${ai.place}`:c?`${HELLO[c]&&lang==='en'?HELLO[c]:t[0]}, ${nameOf(c)}`:t[0];
  $('tagA').textContent=t[1];$('tagB').textContent=t[2];$('role').textContent=t[3];$('lnote').hidden=true;$('goWork').textContent=t[4];$('go30').textContent=t[5];
  $('copy0').lang=lang;const en=(k,v)=>new Intl.DisplayNames(['en'],{type:k}).of(v),pn=CC==='ai'?ai.place:own?en('region',c):'Dublin';
  $('whereP').textContent=CC==='ai'?ai.place:!picked&&zoneCity?zoneCity:c?nameOf(c):'Dublin';X.place=CC;$('whereT').textContent=new Intl.DisplayNames([lang],{type:'language'}).of(lang).replace(/^./,m=>m.toLocaleUpperCase(lang));X.speak?.(lang);
  cv.setAttribute('aria-label',`A landmark made of dots with a gold line flowing round it. It turns liquid and becomes St Vitus Cathedral in Prague.`);
}
$('cc').innerHTML='<option value="default">Where I am now'+(zoneCity?` (${zoneCity})`:"")+'</option>'+['IE','CZ',...Object.keys(LAND).filter(c=>c!=='ai')].map(c=>[c,new Intl.DisplayNames(['en'],{type:'region'}).of(c)]).sort((a,b)=>a[1].localeCompare(b[1])).map(([c,n])=>`<option value="${c}">${n}</option>`).join('');
const aiOpt=()=>{if(!ai)return;let o=$('cc').querySelector('[value=ai]');if(!o){o=new Option('','ai');$('cc').prepend(o)}o.textContent=`AI drawing: ${ai.place}`};
$('lg').innerHTML=Object.keys(L).map(c=>`<option value="${c}">${new Intl.DisplayNames([c],{type:'language'}).of(c).replace(/^./,m=>m.toLocaleUpperCase(c))}</option>`).join('');
aiOpt();$('cc').value=picked||'default';$('lg').value=lang;const openPlace=id=>()=>{$('place').showModal();$(id).focus()};$('where').onclick=openPlace('cc');$('whereL').onclick=openPlace('lg');$('navLoc').onclick=openPlace('cc');$('menuLoc').onclick=()=>{$('menu').open=false;openPlace('cc')()};
const refit=()=>{if(hz){const c=cv.getBoundingClientRect();size(c.width,c.height,Math.min(2,devicePixelRatio||1))}},redo=()=>{setPlace();dirty=true;shown='';k=0;born=0;refit();kick()};
document.fonts?.ready.then(()=>{refit();kick()});
X.useAI=(place,list)=>{const a=cleanAI(place,list);if(!a)return false;ai=a;LAND.ai=()=>ai.list;CC=picked='ai';store.set('ai',JSON.stringify(a));store.set('cc','ai');aiOpt();$('cc').value='ai';redo();return true};
{const src=new WeakMap(),ats=new WeakMap(),A=['aria-label','placeholder'],NO='script,style,code,pre,#copy0,#tqL,#agents,#log,#rink,#qM,#qBy',cache={};let map=null,cur='en',mo;
const list=t=>new Intl.ListFormat(cur).format(t.split(/, | and /).map(x=>map[x]||x));
const tr=(t,e)=>{if(Object.hasOwn(map,t))return map[t];let m;
  if(m=t.match(/^(\d{4}) to (now|\d{4})$/))return m[1]+'–'+(m[2]==='now'?map.today:m[2]);
  if(m=t.match(/^Skills used: (.+)$/))return map['Skills used']+': '+m[1].split(', ').map(x=>map[x]||x).join(', ');
  if(e.closest('#skT')&&(m=t.match(/^(.+?): (.+)\.$/)))return (map[m[1]]||m[1])+': '+list(m[2]);
  if(m=t.match(/^(\d{1,3}(?:,\d{3})+)(\+?)$/))return new Intl.NumberFormat(cur).format(+m[1].replace(/,/g,''))+m[2];
  if(m=t.match(/^(\d\.\d)M$/))return new Intl.NumberFormat(cur).format(+m[1])+'M';
  if(m=t.match(/^Prague (\d\d:\d\d)$/))return map.Prague+' '+m[1];
  if(m=t.match(/^(.+), in the city I call home$/))return map['{0}, in the city I call home'].replace('{0}',m[1]);if(m=t.match(/^(?:(.+), )?([\d,]+) km from my desk$/))return map['{0}, {1} km from my desk'].replace(...m[1]?['{0}',m[1]]:[/^\{0\}[,、] ?/,'']).replace('{1}',new Intl.NumberFormat(cur).format(+m[2].replace(/,/g,'')));
  if(t==='9 October 2026')return new Intl.DateTimeFormat(cur,{dateStyle:'long',timeZone:'UTC'}).format(Date.UTC(2026,9,9));
  if(e.tagName==='OPTION'&&e.parentElement?.id==='cc'){if(/^[A-Z]{2}$/.test(e.value))return nameOf(e.value);if(m=t.match(/^Where I am now(.*)$/))return map['Where I am now']+m[1]}
  return null};
const text=n=>{const e=n.parentElement;if(!e||e.closest(NO))return;const s=src.get(n),en=s&&s.out===n.data?s.en:n.data,k=en.replace(/\s+/g,' ').trim();if(!k)return;
  const to=map?tr(k,e):null,out=to===null?en:en.match(/^\s*/)[0]+to+en.match(/\s*$/)[0];src.set(n,{en,out});if(n.data!==out)n.data=out};
const attr=e=>{if(e.closest(NO))return;for(const a of A){const v=e.getAttribute(a);if(!v)continue;const b=ats.get(e)||{},s=b[a],en=s&&s.out===v?s.en:v,out=map&&tr(en,e)||en;b[a]={en,out};ats.set(e,b);if(out!==v)e.setAttribute(a,out)}};
const walk=r=>{if(r.nodeType===3)return text(r);if(r.nodeType!==1||r.closest(NO))return;if(r.matches('[aria-label],[placeholder]'))attr(r);r.querySelectorAll('[aria-label],[placeholder]').forEach(attr);const w=document.createTreeWalker(r,4);while(w.nextNode())text(w.currentNode)};
X.tr=t=>map&&map[t]||t;
X.en=e=>{let o='';const w=document.createTreeWalker(e,4);while(w.nextNode()){const s=src.get(w.currentNode);o+=s&&s.out===w.currentNode.data?s.en:w.currentNode.data}return o}; // the English text, so that visit counts stay in one language
const show=(l,m)=>{cur=l;map=m;document.documentElement.lang=m?l:'en';for(const q of ['#agents','#log','#rink','#qM','#qBy'])document.querySelector(q)?.setAttribute('lang','en');walk(document.body);mo?.disconnect();mo=null;
  if(m){mo=new MutationObserver(r=>{for(const x of r)x.type==='childList'?x.addedNodes.forEach(walk):x.type==='attributes'?attr(x.target):text(x.target)});mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:A})}
  X.spoke?.();dispatchEvent(new Event('resize'))};
X.speak=async l=>{if(l===X.want)return;X.want=l;if(l==='en'){if(map)show('en',null);return}try{const m=cache[l]||=await fetch('/i18n/home-'+l+'.json').then(r=>r.ok?r.json():Promise.reject());if(X.want===l)show(l,m)}catch{if(X.want===l){X.want='';if(map)show('en',null)}}}}
X.speak(lang);
$('cc').onchange=e=>{picked=e.target.value==='default'?null:e.target.value;CC=picked||here;store.set('cc',picked||'default');redo()};$('lg').onchange=e=>{location.assign(e.target.value==='en'?'/':'/'+e.target.value)};
setPlace();

const kick=stage(hero,{size,draw,fps:()=>document.documentElement.classList.contains('lite')?16:31});
const label=()=>{const f=v=>`${String(Math.floor(v/60)).padStart(2,0)}:${String(v%60).padStart(2,0)}`;$('clk').textContent=`Prague ${f(m)}`;$('hour').value=m;$('now').hidden=live;const D=$('dial');D.setAttribute('aria-valuenow',m);D.setAttribute('aria-valuetext',f(m)+' in Prague')};
$('hour').addEventListener('input',e=>{m=+e.target.value;live=false;last=performance.now();label();kick();check()});
const check=()=>{if(live)return;if(m<=4||m>=1436){X.party=performance.now()+9000;X.found('newyear')}else if(m>=1019&&m<=1028)X.found('paddy')};
$('now').addEventListener('click',()=>{live=true;m=pragueMin();label();kick()});
setInterval(()=>{if(live){m=pragueMin();label();still&&kick()}},10000);label();
}

/* ---------- problem picker: one small system, four ways it hurts, four ways it heals ---------- */
{
const P=[
 ['UI architecture audit','Best fit: teams inheriting a large frontend or planning a high-risk change.','A focused review of boundaries, state, routing, rendering, accessibility and delivery risks.',['Prioritized architecture findings','Modernization sequence with trade-offs','Concrete performance and maintainability actions'],'At Casenet I stepped in during a direction gap on a US-wide healthcare suite.','r3','See the Casenet role',['Everything depends on everything.','Clear boundaries, few crossings.']],
 ['UI modernization','Best fit: mature products with legacy patterns, slow screens or brittle state.','Hands-on work that improves architecture and performance without stopping product delivery.',['Incremental migration plan for long-lived Angular products','Signals and RxJS boundaries that remain understandable','Measured rendering and bundle improvements'],'+25% state-store throughput in healthcare, +45% rendering at Bühler, as reported.','tab2','See the healthcare case',['One change redraws every component.','One change redraws one path.']],
 ['Technical delivery leadership','Best fit: teams facing an architecture gap, a critical launch or rapid growth.','Short-term senior technical leadership for difficult phases, from discovery through a stable handover.',['Clear technical direction','Decision records and reusable patterns','Coaching that leaves the team stronger'],'At Jumpshot the team grew from 4 to 14 and shipped three products in six months.','r5','See the Jumpshot role',['Good people, many directions.','Same people, one direction.']],
 ['Agent-ready UI architecture','Best fit: teams adding generative UI, or modernizing without a rewrite.','Component contracts, catalogs and delivery rules that let agents implement inside a system the team can still own.',['Interaction and data contracts','A verification loop for agent-written changes','An adoption path the team can run'],'At Workday I built an AI-first component library and an A2UI adapter in about three weeks. The team had planned roughly a quarter for it.','r0','See the Workday role',['Agents touch anything they like.','Agents work inside the contract.']]];
const ask=$('ask1'),sol=$('sol');ask.innerHTML=P.map((p,i)=>`<button type="button" role="tab" id="p${i}" aria-controls="sol">${p[0]}</button>`).join('');const B=[...ask.children];let cur=0,after=1,timer=0,auto='';
function pick(n,user){cur=n;const p=P[n];B.forEach((b,i)=>{b.setAttribute('aria-selected',i===n);b.tabIndex=i===n?0:-1});sol.setAttribute('aria-labelledby','p'+n);ask.style.setProperty('--pr',(n/3).toFixed(3));
  sol.innerHTML=`<div class="solin"><p class="fit">${p[1]}</p><p>${p[2]}</p><ul>${p[3].map(t=>`<li>${t}</li>`).join('')}</ul><p class="pf">${p[4]} <a href="#career" data-go="${p[5]}">${p[6]}</a></p><a class="btn" href="#contact" data-w="1">Write to me about this</a></div>`;
  layout();state(0);clearTimeout(timer);timer=setTimeout(()=>state(1),still?0:2300);}
function state(v){after=v;$('bf').setAttribute('aria-pressed',!v);$('af').setAttribute('aria-pressed',!!v);$('sysT').textContent=P[cur][7][v];kick()}
$('bf').onclick=()=>{clearTimeout(timer);state(0)};$('af').onclick=()=>{clearTimeout(timer);state(1)};
B.forEach((b,i)=>{b.onclick=()=>pick(i,true);b.onkeydown=e=>{const d={ArrowDown:1,ArrowUp:-1,ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const n=(i+d+4)%4;pick(n,true);B[n].focus({preventScroll:true})}}});
sol.onclick=e=>{const a=e.target.closest('a');if(!a)return;if(a.dataset.go){e.preventDefault();const g=a.dataset.go;g[0]==='r'?X.job(+g[1]):$(g).click()}else{const f=$('fm');if(!f.value||f.value===auto){auto=f.value=P[cur][0]+'. ';f.dispatchEvent(new Event('input',{bubbles:true}))}setTimeout(()=>f.focus({preventScroll:true}),still?0:900)}};
// the system: 60 components in 5 groups
const N=60,rr=d3.randomLcg(.27),nodes=d3.range(N).map(i=>({g:i%5,x:0,y:0,a:0,hot:0,own:0,ra:rr()*TAU,rd:Math.sqrt(rr()),q:rr()})),far=[],nearL=[];
for(let i=0;i<N;i++){nearL.push([i,(i+5)%N]);if(i%3===0)nearL.push([i,(i+10)%N]);far.push([i,rr()*N|0],[i,rr()*N|0])}
const cross=[[0,1],[1,2],[2,3],[3,4],[4,0]],agents=d3.range(4).map(i=>({x:0,y:0,to:null,q:i}));let W=0,H=0,k=0,G=[],lt=0,beat=0,box=null;
const F=(n,af)=>{const z=nodes[n],cx=W/2,cy=H*.52,R=Math.min(H*.4,W*.3);
  if(cur===0&&!af)return[cx+Math.cos(z.ra)*z.rd*R*1.5,cy+Math.sin(z.ra)*z.rd*R*.98];
  if(cur===1||cur===2){const c=12,q=n%c,r=n/c|0,w=Math.min(W*.8,H*1.9);return[cx-w/2+q*w/(c-1),cy-H*.27+r*H*.135]}
  const m=n/5|0,a=m/12*TAU,s=m<4?.42:1,b=m<4?m/4*TAU:(m-4)/8*TAU;return[G0[z.g][0]+Math.cos(b)*G0[z.g][2]*s*.72,G0[z.g][1]+Math.sin(b)*G0[z.g][2]*s*.72]};
let G0=[],yaw=.4,sw=0;const gz=g=>(g%2?-.34:.34)*Math.min(W,H)*.5,pj=(u,v,c)=>{const x=u-W/2,y=v-H*.5,cs=Math.cos(yaw),sn=Math.sin(yaw),X1=x*cs+c*sn,Z1=c*cs-x*sn,cp=.94,sp1=.34,Y2=y*cp+Z1*sp1,Z2=Z1*cp-y*sp1,s=1/(1-Z2/(W*1.7));return[W/2+X1*s,H*.5+Y2*s,s]};
function layout(){if(!W)return;const r=Math.min(H*.2,W*.105);G=G0=d3.range(5).map(i=>[W*(.13+i*.185),H*(i%2?.7:.37),r])}
function size(w,h){const first=!W;W=w;H=h;layout();if(first){nodes.forEach((z,i)=>{[z.u,z.v]=F(i,0);z.x=z.u;z.y=z.v;z.c=0;z.s=1});agents.forEach(a=>{a.x=W/2;a.y=H/2})}}
function draw(t,x,w,h,d){
  yaw=still?.4:sw+.5*Math.sin(t/3600);const dt=still?1e4:Math.min(50,t-lt||16);lt=t;k+=(after-k)*(1-Math.exp(-dt/380));const sp=1-Math.exp(-dt/260);x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
  nodes.forEach((z,i)=>{const[a,b]=F(i,after),q=(z.q-.5)*Math.min(W,H);z.u+=(a-z.u)*sp;z.v+=(b-z.v)*sp;z.c+=((cur===0&&!after?q*.95:cur===1?0:cur===2?q*.7*(1-after):gz(z.g)+q*.12)-z.c)*sp;[z.x,z.y,z.s]=pj(z.u,z.v,z.c);z.hot*=Math.exp(-dt/420)});G=G0.map((g,i)=>{const[a,b,s]=pj(g[0],g[1],gz(i));return[a,b,g[2]*s]});
  const link=(L,c,o,wd=1)=>{if(o<.02)return;x.strokeStyle=c;x.beginPath();for(const[a,b]of L){x.moveTo(nodes[a].x,nodes[a].y);x.lineTo(nodes[b].x,nodes[b].y)}x.globalAlpha=Math.min(1,o*1.25);x.lineWidth=wd;x.stroke();x.globalAlpha=1},coral='#e8c48a',ice='#f8fbff';

  if(cur===0){link(far,coral,.5*(1-k));link(nearL,ice,.55*k);link(cross,C.gold,k,2);x.globalAlpha=k;x.strokeStyle='#ffffff80';x.lineWidth=1.3;for(const g of G){x.beginPath();x.arc(g[0],g[1],g[2],0,TAU);x.stroke()}x.globalAlpha=1}
  if(cur===1){const gl=[];for(let i=0;i<N;i++){if(i%12<11)gl.push([i,i+1]);if(i<48)gl.push([i,i+12])}link(gl,ice,.22);
    if(t>beat){beat=t+(after?850:1000);if(after){const c=2+(Math.random()*8|0);for(let r=0;r<5;r++)nodes[r*12+c].hot=1}else nodes.forEach(z=>z.hot=1)}if(still)nodes.forEach((z,i)=>z.hot=after?+(i%12===5):1)}
  if(cur===3){link(nearL,ice,.4);box=G[2];x.strokeStyle=C.gold;x.globalAlpha=k;x.lineWidth=2;x.beginPath();x.roundRect(box[0]-box[2]*1.12,box[1]-box[2]*1.12,box[2]*2.24,box[2]*2.24,16);x.stroke();x.fillStyle='#e8c48a1f';x.fill();x.globalAlpha=1}
  const sz=clamp(w/62,7,11);nodes.forEach((z,i)=>{
    if(cur===2){const wob=z.ra+Math.sin(t/900+z.q*9)*.7,a=wob*(1-k)+Math.round(z.ra/TAU)*TAU*k;const l=sz*1.15,cx=Math.cos(a),sy=Math.sin(a),mx=still?0:Math.cos(a)*Math.sin(t/500+z.q*6*(1-k)+(i%12)*.5*k)*3;x.strokeStyle=k>.5?'#ffffff':coral;x.lineWidth=2;x.lineCap='round';x.beginPath();const X=z.x+mx,Y=z.y;x.moveTo(X-cx*l,Y-sy*l);x.lineTo(X+cx*l,Y+sy*l);x.lineTo(X+cx*l-Math.cos(a-.6)*l*.75,Y+sy*l-Math.sin(a-.6)*l*.75);x.moveTo(X+cx*l,Y+sy*l);x.lineTo(X+cx*l-Math.cos(a+.6)*l*.75,Y+sy*l-Math.sin(a+.6)*l*.75);x.stroke();return}
    let c=cur===0?d3.interpolateRgb(coral,'#f8fbff')(k):'#f8fbff';if(cur===3&&z.own)c=after?C.gold:coral;if(z.hot>.03)c=d3.interpolateRgb(c,after?C.gold:'#e8c48a')(z.hot);const q=sz*.52*(1+z.hot*.6)*z.s;x.globalAlpha=clamp((z.s-.72)*2.1,.3,1);x.fillStyle=c;x.beginPath();x.arc(z.x,z.y,q,0,TAU);x.fill();if(z.hot>.1){x.globalAlpha=.25*z.hot;x.beginPath();x.arc(z.x,z.y,q*2.4,0,TAU);x.fill()}x.globalAlpha=1});
  if(cur===3)for(const a of agents){if(!a.to||a.af!==after||Math.hypot(a.x-a.to.x,a.y-a.to.y)<5){if(a.to&&a.af===after){a.to.own=1;a.to.hot=1}if(a.af!==after&&a===agents[0])nodes.forEach(z=>z.own=0);a.af=after;const pool=after?nodes.filter(z=>z.g===2):nodes;a.to=pool[Math.random()*pool.length|0]}const l=Math.hypot(a.to.x-a.x,a.to.y-a.y)||1,v=still?l:Math.min(l,dt*(after?.09:.3));a.x+=(a.to.x-a.x)/l*v;a.y+=(a.to.y-a.y)/l*v;x.fillStyle='#fff';x.strokeStyle=C.navy;x.lineWidth=2;x.beginPath();x.arc(a.x,a.y,sz*.75,0,TAU);x.fill();x.stroke()}
}
{let d=null;$('sys').addEventListener('pointerdown',e=>d=e.clientX);addEventListener('pointermove',e=>{if(d!=null){sw+=(e.clientX-d)*.008;d=e.clientX}},{passive:true});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>d=null)}
const kick=stage($('sys'),{size,draw,enter:()=>{clearTimeout(timer);state(0);timer=setTimeout(()=>state(1),still?0:2600)}});pick(0);
}

/* ---------- 2. the work stage: one 3D scene (WebGL), drawn by the gold line, flown by scrolling ---------- */
{
const deck=$('deck'),stg=$('stg'),cv=$('world'),N=35000,TINT=['#e8c48a','#8fd6c4','#9db8ff'].map(c=>{c=d3.rgb(c);return[c.r/255,c.g/255,c.b/255]}),GOLD=TINT[0],WHITE=[.97,.985,1],mix=(a,b,k)=>a+(b-a)*k,sm=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
const panes=[$('caseO'),$('case0'),$('case1'),$('case2')],tabs=['tabO','tab0','tab1','tab2'].map($),holes=[...stg.querySelectorAll('.ovg .hole')];
let gl=null,PG={},W=0,H=0,dpr=1,F=1,wide=true,C=[[0,0,0],[0,0,0],[0,0,0]],cams=[],s=0,at=-1,enterP=0,drawn=0,goalU=0,lt=0,built=false;
/* ----- 35,000 configurations: loose families of machines (a) and one control panel (b) ----- */
const rA=d3.randomLcg(.7),nrm=d3.randomNormal.source(rA)(),bars=[];
const A=new Float32Array(N*3),B=new Float32Array(N*3),CO=new Float32Array(N*4),LG=new Float32Array(N);
const make=()=>{
  const box=[],add=(x,y,z,w,h,d,c)=>box.push([x,y,z,w,h,d,c]);
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){const h=.12+.62*Math.abs(Math.sin(i*1.3+j*.9+.4))*(1-j*.14);add(-1.02+i*.36,-.82,-.3+j*.34,.24,h,.22,(i+j)%3===0?GOLD:WHITE)}
  const nb=box.length;add(-1.1,-.12,-.98,2.2,1.22,.04,null);for(let i=0;i<4;i++)add(-.98,.8-i*.22,-.92,.82,.12,.05,i===1?GOLD:WHITE);
  box.forEach(b=>bars.push(b));
  const fam=d3.range(26).map(()=>({p:[nrm()*.75,nrm()*.6,nrm()*.75],s:.05+rA()*.16})),ar=box.map((b,i)=>b[6]?(b[3]*b[4]+b[3]*b[5]+b[4]*b[5])*(i<nb?1:1.6):.5),cum=d3.cumsum([...ar,.95,.7]),tot=cum[cum.length-1];
  for(let i=0;i<N;i++){const f=fam[rA()*26|0];for(let q=0;q<3;q++)A[i*3+q]=f.p[q]+nrm()*f.s;LG[i]=rA();let c=WHITE,x,y,z;const k=d3.bisect(cum,rA()*tot);
    if(k<box.length){const b=box[k],w=b[3]*b[4],u=b[3]*b[5],v=b[4]*b[5],r=rA()*(w+u+v),e=rA()<.5?0:1;c=b[6]||[.55,.68,.92];[x,y,z]=[b[0]+rA()*b[3],b[1]+rA()*b[4],b[2]+rA()*b[5]];if(r<w)z=b[2]+e*b[5];else if(r<w+u)y=b[1]+(rA()<.8?1:0)*b[4];else x=b[0]+e*b[3]}
    else if(k===box.length){const a=rA()*TAU,t=rA()*TAU,R=.4+.055*Math.cos(t);x=.52+R*Math.cos(a);y=.49+R*Math.sin(a);z=-.86+.055*Math.sin(t);c=a>1.2&&a<5.4?GOLD:[.6,.72,.95]}
    else{const g=(rA()*11|0)/10*2.3-1.15,o=rA()*2.3-1.15;if(rA()<.5){x=g;z=o}else{x=o;z=g}y=-.86;c=[.4,.53,.8]}
    B.set([x,y,z],i*3);CO.set([c[0],c[1],c[2],.92],i*4)}
}
/* ----- small WebGL kit ----- */
const CAM=`uniform mat3 R;uniform vec3 T;uniform vec4 V;uniform vec2 S;vec4 cam(vec3 p){vec3 v=R*(p-T);float w=V.x-v.z;return vec4(2.*(S.x*w+V.y*v.x)/V.z-w,w-2.*(S.y*w-V.y*v.y)/V.w,w<.2?w*2.:0.,w);}`;
const DOT=`precision mediump float;varying vec4 c;varying float r;void main(){float a=1.;if(r>2.5){float d=length(gl_PointCoord-.5)*2.;a=1.-smoothstep(1.-2./r,1.,d);}gl_FragColor=vec4(c.rgb,c.a*a);}`,FLAT=`precision mediump float;varying vec4 c;void main(){gl_FragColor=c;}`;
function init(){
  gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return;make();
  const prog=(v,f)=>{const p=gl.createProgram();for(const[t,q]of[[gl.VERTEX_SHADER,'precision highp float;'+v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,q);gl.compileShader(o);gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'shader');
    const o={p,a:{},u:{}};for(let i=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES)-1;i>=0;i--){const n=gl.getActiveAttrib(p,i).name;o.a[n]=gl.getAttribLocation(p,n)}for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const n=gl.getActiveUniform(p,i).name;o.u[n]=gl.getUniformLocation(p,n)}return o};
  const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);if(d)gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b};
  PG={morph:prog(`attribute vec3 a,b;attribute vec4 co;attribute float l;uniform float k,al,px;uniform vec3 O;uniform vec4 sp;varying vec4 c;varying float r;${CAM}
void main(){float t=clamp((k-l*.55)/.45,0.,1.);t=t*t*(3.-2.*t);vec3 g=vec3(.05*sin(l*91.),.05*cos(l*57.),.05*sin(l*37.));vec3 q=mix(mix(a,g,t),mix(g,b,t),t);q=vec3(q.x*sp.x+q.z*sp.y,q.y,q.z*sp.x-q.x*sp.y);q=vec3(q.x,q.y*sp.z-q.z*sp.w,q.z*sp.z+q.y*sp.w);gl_Position=cam(O+q);r=clamp(px*V.y/gl_Position.w,1.,6.);gl_PointSize=r;c=vec4(co.rgb,co.a*al*clamp(.62+q.z*.4,.18,1.));}`,DOT),
   free:prog(`attribute vec3 p;attribute vec4 co;attribute float z;uniform float dp;varying vec4 c;varying float r;${CAM}void main(){gl_Position=cam(p);r=max(1.,z*V.y*dp/gl_Position.w);gl_PointSize=r;c=co;}`,DOT),
   wire:prog(`attribute vec3 p;attribute vec4 co;varying vec4 c;${CAM}void main(){gl_Position=cam(p);c=co;}`,FLAT),
   strip:prog(`attribute vec2 p;attribute vec4 co;varying vec4 c;void main(){gl_Position=vec4(p,0.,1.);c=co;}`,FLAT),A:buf(A),B:buf(B),C:buf(CO),L:buf(LG),dyn:buf()};
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.clearColor(6/255,20/255,46/255,1);
}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null});cv.addEventListener('webglcontextrestored',()=>{init();kick()});
/* ----- camera: every stop is measured from the page layout, so the models sit exactly in their gaps ----- */
const V=[0,0,0],cam={T:[0,0,0],D:10,x:0,y:0,yaw:0},R=[1,0,0,0,1,0,0,0,1];
const proj=p=>{const a=p[0]-cam.T[0],b=p[1]-cam.T[1],c=p[2]-cam.T[2],x=R[0]*a+R[2]*c,z=R[6]*a+R[8]*c,w=cam.D-z;V[0]=cam.x+F*x/w;V[1]=cam.y-F*b/w;V[2]=w;return V};
let path=[],uo=[],uz=0;
function size(w,h,d){
  W=w;H=h;dpr=d;F=h*1.1;wide=w>900;if(!gl&&!built){built=true;try{init()}catch(e){gl=null;console.warn(e)}}cv.width=Math.round(w*d);cv.height=Math.round(h*d);
  const o=stg.getBoundingClientRect(),q=e=>{const b=e.getBoundingClientRect();return{x:b.left-o.left+b.width/2,y:b.top-o.top+b.height/2,k:Math.min(b.width/2/1.72,b.height/2/1.28)}};
  const hs=holes.map(q),k=Math.min(...hs.map(e=>e.k)),D=F/k,f=q($('fh'));
  C=hs.map(e=>[(e.x-w/2)/k,(h/2-e.y)/k,0]);cams=[{T:[0,0,0],D,x:w/2,y:h/2},...C.map(c=>({T:c,D:F/f.k*1.1,x:f.x,y:f.y-f.k*.06}))];
  // the line: in from the page's gold thread, one and a half turns round every model, out to the thread again
  const px=(c,x,y,z=0)=>[c.T[0]+(x-c.x)*(c.D-z)/F,c.T[1]-(y-c.y)*(c.D-z)/F,z],P=[],marks=[],e=cams[3],
    // a smooth join that leaves and arrives in the direction each part already travels
    join=(a,ta,b,tb,n=16)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*.42,u=v=>{const m=Math.hypot(...v)||1;return v.map(q=>q/m*l)},p=u(ta),r=u(tb);for(let i=1;i<n;i++){const t=i/n,m=1-t;P.push([0,1,2].map(q=>m*m*m*a[q]+3*m*m*t*(a[q]+p[q])+3*m*t*t*(b[q]-r[q])+t*t*t*b[q]))}};
  const ring=C.map((c,i)=>{const back=!wide&&i===1,a0=back?0:Math.PI;return d3.range(49).map(j=>{const u=j/48,a=a0+u*TAU*1.5,r=1.5+.1*Math.sin(u*Math.PI);return[c[0]+Math.cos(a)*r,c[1]+.5-u+Math.sin(a)*.2,c[2]+Math.sin(a)*r]})}),dir=(r,a,b)=>r[b].map((v,q)=>v-r[a][q]);
  const c0=cams[0],S=wide?[px(c0,w-26,-70),px(c0,w*.93,h*.09),px(c0,w*.7,h*.175,-1),px(c0,w*.36,h*.165,-1.5)]:[px(c0,w-5,-60),px(c0,w-16,9),px(c0,w*.8,12),px(c0,w*.25,12),px(c0,9,26),px(c0,7,h*.1)];
  S.forEach((p,i)=>{P.push(p);if(i<S.length-1){const t=(a,b)=>[0,1,2].map(q=>S[b][q]-S[a][q]);join(p,t(Math.max(0,i-1),i+1),S[i+1],t(i,Math.min(S.length-1,i+2)),12)}});
  let last=S[S.length-1],lt2=wide?[-1,-.12,0]:[0,-1,0];
  ring.forEach(r=>{join(last,lt2,r[0],dir(r,0,1),20);marks.push([P.length,P.length+48]);P.push(...r);last=r[48];lt2=dir(r,47,48)});
  const z0=px(e,w-(wide?30:6),h*.88);join(last,lt2,z0,[0,-1,0],22);P.push(z0,px(e,w-(wide?28:5),h*.97),px(e,w-(wide?26:5),h+60),px(e,w-(wide?26:5),h+160));
  path=[];const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),ix=[];
  for(let i=0;i<P.length-1;i++){ix[i]=path.length;const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],g=P[Math.min(P.length-1,i+2)],n=2;for(let j=0;j<n;j++)path.push([0,1,2].map(q=>cr(a[q],b[q],c[q],g[q],j/n)))}
  ix[P.length-1]=path.length-1;uo=marks.map(m=>[ix[m[0]],ix[m[1]]]);uz=path.length-1;
}
/* ----- the three stories ----- */
const show=[0,0,0],k=[0,0,0],goal=[1,1,1],turn=[0,0,0],spin=[0,0,0];let drag=null,vis=[1,1,1];
const G=d3.range(300).map(i=>{const y=1-2*(i+.5)/300,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r*1.12,y*1.12,Math.sin(a)*r*1.12]}),q=new Float32Array(300),blink=new Float32Array(300);let pk=[],online=true,auto=[],said=0,told=false;
const SRC=['events','patients','rules','auth'].map((n,i)=>({n,p:[-1.4,.84-i*.56,i%2?.35:-.35]})),VIEW=['Care plan','Alerts','Reports'].map((n,i)=>({n,p:[1.4,.7-i*.7,i%2?-.35:.35]})),r3=d3.randomLcg(.31);
const ST=d3.cross(d3.range(4),d3.range(3)).map(([a,b],i)=>({a:SRC[a].p,b:VIEW[b].p,m:[(r3()-.5)*1.7,(r3()-.5)*2.4,(r3()-.5)*2.2],t:[0,(i-5.5)*.012,0],o:r3()}));
$('lab').innerHTML=[...SRC,...VIEW].map(e=>`<span>${e.n}</span>`).join('');const LB=[...$('lab').children];
const bez=(st,t,kk,o)=>{for(let j=0;j<3;j++){const m=mix(st.m[j],st.t[j],kk),h=t<.5,a=h?st.a[j]:m,b=h?m:st.b[j],u=h?t*2:t*2-1;o[j]=mix(a,b,j===0?u:u*u*(3-2*u))}return o};
const local=(i,p)=>{const c=Math.cos(turn[i]),n=Math.sin(turn[i]),x=p[0]*c+p[2]*n,z=p[2]*c-p[0]*n,tc=.955,ts=.297;return[C[i][0]+x,C[i][1]+p[1]*tc-z*ts,C[i][2]+z*tc+p[1]*ts]};
const pts=[],seg=[],pt=(p,c,a,z)=>a>.01&&pts.push(p[0],p[1],p[2],c[0],c[1],c[2],a,z),ln=(p,o,c,a,b=a)=>seg.push(p[0],p[1],p[2],c[0],c[1],c[2],a,o[0],o[1],o[2],c[0],c[1],c[2],b);
const NET=v=>{online=v;if(!v)pk=[];$('storesB').textContent=v?'Cut the network':'Reconnect';if(still){for(let i=0;i<300;i++)q[i]=v?0:1+(i*7%6)}said=-1e9;kick()};
$('storesB').onclick=()=>{auto.forEach(clearTimeout);NET(!online)};
$('dotsB').onclick=()=>{goal[0]=goal[0]?0:1;$('dotsB').textContent=goal[0]?'Remove the contract':'Apply the contract';$('dotsT').textContent=goal[0]?'35,000 dots, one interface.':'35,000 configurations, each with its own quirks.';kick()};
$('rxB').onclick=()=>{goal[2]=goal[2]?0:1;$('rxB').textContent=goal[2]?'Show the old streams':'Add one store';$('rxT').textContent=goal[2]?'One owner for state.':'Every view wired to every source.';kick()};
/* ----- moving between stops ----- */
const track=()=>Math.max(1,deck.offsetHeight-stg.offsetHeight),go=i=>scrollTo({top:deck.getBoundingClientRect().top+scrollY+i/3*track(),behavior:still?'auto':'smooth'});
tabs.forEach((t,i)=>t.onclick=()=>go(i));stg.querySelectorAll('[data-i]').forEach(b=>{b.onclick=()=>go(+b.dataset.i);b.onpointerenter=()=>spin[b.dataset.i-1]=1;b.onpointerleave=()=>spin[b.dataset.i-1]=0});
const pick=i=>{if(i===at)return;if(at>=0)X.track('Case Study Viewed',{case:['overview','industrial','retail','healthcare'][i]});at=i;panes.forEach((p,n)=>{p.classList.toggle('off',n!==i);p.inert=n!==i});tabs.forEach((t,n)=>t.setAttribute('aria-current',n===i));if(i===2&&!told&&!still){told=true;auto=[setTimeout(()=>NET(false),2600),setTimeout(()=>NET(true),9000)]}};pick(0);
stg.addEventListener('pointerdown',e=>{if(at>0&&!e.target.closest('button,a'))drag=[e.clientX,at-1]});addEventListener('pointermove',e=>{if(drag){turn[drag[1]]+=(e.clientX-drag[0])*.009;drag[0]=e.clientX;kick()}},{passive:true});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>drag=null);
function draw(t){
  const dt=still?1e5:Math.min(50,t-lt||16),e=(ms)=>1-Math.exp(-dt/ms);lt=t;const r=deck.getBoundingClientRect(),raw=clamp(-r.top/track(),0,1)*3,i0=Math.min(2,Math.floor(raw)),want=i0+sm((raw-i0-.2)/.6);
  s+=(want-s)*e(120);if(Math.abs(want-s)<.0005)s=want;pick(Math.round(want));stg.style.setProperty('--s',(s/3).toFixed(3));
  const i=Math.min(2,Math.floor(s)),fr=s-i,a=cams[i],b=cams[i+1],bump=Math.sin(fr*Math.PI),ov=clamp(1-s*1.6,0,1);
  for(let j=0;j<3;j++)cam.T[j]=mix(a.T[j],b.T[j],fr);cam.D=mix(a.D,b.D,fr)+(i?bump*2.2:0);cam.x=mix(a.x,b.x,fr);cam.y=mix(a.y,b.y,fr);cam.yaw=bump*(i%2?-.55:.55);const c=Math.cos(cam.yaw),n=Math.sin(cam.yaw);R[0]=c;R[2]=n;R[6]=-n;R[8]=c;
  // the line's head draws, and each model appears when the head has gone round it
  enterP=Math.max(enterP,clamp((innerHeight-r.top)/innerHeight*1.15-.12,0,1));goalU=uo[2][1]*enterP+(uz-uo[2][1])*sm((s-2.45)/.5);drawn+=(goalU-drawn)*e(420);
  for(let j=0;j<3;j++){const on=clamp((drawn-uo[j][0])/(uo[j][1]-uo[j][0]),0,1);show[j]+=(sm(on*1.6)-show[j])*e(200);const g=on>.25?goal[j]:0;k[j]=still?g:clamp(k[j]+Math.sign(g-k[j])*Math.min(Math.abs(g-k[j]),dt/(j?1300:2400)),0,1);
    vis[j]=show[j]*Math.max(ov,clamp(1-Math.abs(s-j-1)*1.5,0,1));if(!(drag&&drag[1]===j)&&!still){if(j===1)turn[1]+=dt*(.00022+spin[1]*.0009);else{const base=(j?-.12:-.5)+Math.sin(t/2600+j)*(j?.22:.34)+spin[j]*.6;turn[j]+=(base-turn[j])*e(drag?1e9:900)}}else if(still&&!j&&!turn[0])turn[0]=-.5}
  story(t,dt);if(gl)paint(t,ov);
  const la=clamp(1-Math.abs(s-3)*3,0,1);$('lab').style.opacity=la;if(la>0)[...SRC,...VIEW].forEach((o,j)=>{const p=proj(local(2,o.p)),L=LB[j],w=L._w||=L.offsetWidth;L.style.transform=`translate(${clamp(j<4?p[0]-10:p[0]-w+10,4,W-w-4).toFixed(1)}px,${(p[1]-28).toFixed(1)}px)`});
}
function story(t,dt){
  pts.length=seg.length=0;const o=[0,0,0];
  // crisp edges once the panel has settled
  const ea=clamp((k[0]-.8)*5,0,1)*vis[0]*.8;if(ea>.02)for(const[x,y,z,w,h,d,c]of bars){const v=[[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,1,0],[1,1,0],[1,1,1],[0,1,1]].map(m=>local(0,[x+m[0]*w,y+m[1]*h,z+m[2]*d]));for(const[m,l]of[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])ln(v[m],v[l],c||GOLD,ea*(c?.75:.55))}
  const va=vis[1];if(va>.01){const core=C[1],kk=k[1];if(!still)for(let i=0;i<300;i++){if(Math.random()<dt*.00055){blink[i]=1;online?pk.push([i,0,1]):q[i]++}blink[i]*=.95;if(online&&q[i]>0&&Math.random()<dt*.006){q[i]--;pk.push([i,0,2])}}
    const P=G.map(p=>local(1,[p[0]*kk,p[1]*kk,p[2]*kk]));P.forEach((p,i)=>{const z=clamp(.55+(p[2]-core[2])*.42,.14,1)*va;ln(core,p,TINT[1],online?.05*z:.015*z,online?.3*z:.05*z);const w=q[i]>.5;if(w)pt(p,GOLD,z,.044+Math.min(.055,Math.sqrt(q[i])*.018));pt(p,WHITE,z,.034+blink[i]*.03)});
    if(pk.length>900)pk.length=900;pk=pk.filter(m=>(m[1]+=dt/(m[2]>1?600:900))<1);for(const[i,u,c]of pk){const p=P[i],m=u*u*(3-2*u);pt([0,1,2].map(j=>mix(p[j],core[j],m)),c>1?GOLD:TINT[1],va,c>1?.05:.04)}
    pt(core,online?TINT[1]:GOLD,va*.25,.46);pt(core,online?TINT[1]:[.02,.08,.18],va,.24);if(!online)for(const m of[-1,1])ln([core[0]-.07,core[1]-.07*m,core[2]+.1],[core[0]+.07,core[1]+.07*m,core[2]+.1],GOLD,va)}
  if(t-said>300&&at===2){said=t;const n=d3.sum(q);$('storesT').textContent=online?(n>4?`Back online. ${n} saved changes syncing.`:'Online. All 300 stores in sync.'):`Offline. ${n} changes saved, nothing lost.`}
  const vb=vis[2];if(vb>.01){const kk=sm(k[2]);ST.forEach((st,i)=>{let p=local(2,st.a);const col=[0,1,2].map(j=>mix(GOLD[j],TINT[2][j],kk));for(let u=1;u<=22;u++){const w=local(2,bez(st,u/22,kk,o));ln(p,w,col,vb*.75);p=w}for(let j=0;j<3;j++)pt(local(2,bez(st,((still?.3:t/4200)+st.o+j/3)%1,kk,o)),WHITE,vb,.055)});
    for(const e of SRC)pt(local(2,e.p),WHITE,vb,.1);for(const e of VIEW)pt(local(2,e.p),TINT[2],vb,.12);pt(C[2],TINT[2],vb*kk*.28,.62);pt(C[2],TINT[2],vb*kk,.34);
    for(let j=0;j<2;j++){let p=null;for(let a=0;a<=30;a++){const an=a/30*TAU,w=local(2,j?[Math.cos(an)*.3,Math.sin(an)*.3,0]:[0,Math.cos(an)*.3,Math.sin(an)*.3]);if(p)ln(p,w,WHITE,vb*kk*.7);p=w}}}
}
const flat=new Map(),up=(a,mode,pg,L,stride)=>{if(!a.length)return;gl.useProgram(pg.p);gl.bindBuffer(gl.ARRAY_BUFFER,PG.dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);for(const[n,z,of]of L){gl.enableVertexAttribArray(pg.a[n]);gl.vertexAttribPointer(pg.a[n],z,gl.FLOAT,false,stride*4,of*4)}gl.drawArrays(mode,0,a.length/stride)};
const uni=pg=>{gl.useProgram(pg.p);const u=pg.u;gl.uniformMatrix3fv(u.R,false,[R[0],R[3],R[6],R[1],R[4],R[7],R[2],R[5],R[8]]);gl.uniform3fv(u.T,cam.T);gl.uniform4f(u.V,cam.D,F,W,H);gl.uniform2f(u.S,cam.x,cam.y)};
function paint(t,ov){
  gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);
  thread(t,ov,false);
  if(vis[0]>.01){const m=PG.morph;uni(m);gl.uniform1f(m.u.k,k[0]);gl.uniform1f(m.u.al,vis[0]*mix(.95,.6,ov));gl.uniform1f(m.u.px,.0092*dpr);gl.uniform3fv(m.u.O,C[0]);gl.uniform4f(m.u.sp,Math.cos(turn[0]),Math.sin(turn[0]),.955,.297);for(const[n,b,z]of[['a',PG.A,3],['b',PG.B,3],['co',PG.C,4],['l',PG.L,1]]){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(m.a[n]);gl.vertexAttribPointer(m.a[n],z,gl.FLOAT,false,0,0)}gl.drawArrays(gl.POINTS,0,N);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i)}
  uni(PG.wire);up(seg,gl.LINES,PG.wire,[['p',3,0],['co',4,3]],7);uni(PG.free);gl.uniform1f(PG.free.u.dp,dpr);up(pts,gl.POINTS,PG.free,[['p',3,0],['co',4,3],['z',1,7]],8);
  thread(t,ov,true);
}
/* the ribbon: half of it passes behind the models, half in front */
function thread(t,ov,front){
  const n=Math.min(uz,Math.floor(drawn)),o=[],edge=wide?W*.42:H*.42,foc=1-ov,L=[];for(let i=0;i<=n;i++){const p=proj(path[i]);L.push(p[0],p[1],p[2])}
  const stop=i=>{if(i<=uo[0][1])return 1;for(let j=0;j<2;j++){if(i<uo[j+1][0])return j+1+(i-uo[j][1])/(uo[j+1][0]-uo[j][1]);if(i<=uo[j+1][1])return j+2}return 3},near=j=>C.reduce((m,c)=>Math.min(m,Math.hypot(path[j][0]-c[0],path[j][1]-c[1])<1.9?path[j][2]-c[2]:m),9),pul=still?-99:(t*.045)%(uz*1.3);
  for(const[wd,al]of[[1.2,1]]){let gap=true;for(let i=0;i<n;i++){const z=near(i),f=z===9?!front?true:false:(z>0)===front,w=L[i*3+2],w2=L[i*3+5];if(!f||w<.3||w2<.3){gap=true;continue}
    const x=L[i*3],y=L[i*3+1],x2=L[i*3+3],y2=L[i*3+4],dx=x2-x,dy=y2-y,l=Math.hypot(dx,dy)||1,g=wd*clamp(cams[0].D/w,.8,2.2)*.95,nx=-dy/l*g,ny=dx/l*g;let a=al*(front||z===9?1:.5);if(foc>0){const h=wide?sm((x-edge)/(W*.1)):Math.max(sm((edge-y)/(H*.05)),i>uo[2][1]&&x>W*.8?1:0);a*=mix(1,h*sm(1.35-Math.abs(s-stop(i))*1.35),foc)}if(a<.01){gap=true;continue}
    const hot=Math.exp(-(((i-pul)/9)**2)),cr=mix(GOLD[0],1,hot),cg=mix(GOLD[1],1,hot),cb=mix(GOLD[2],1,hot);a=Math.min(1,a*(1+hot*2));
    const v=(X,Y)=>o.push(X/W*2-1,1-Y/H*2,cr,cg,cb,a);if(gap&&o.length){o.push(...o.slice(-6));v(x+nx,y+ny)}v(x+nx,y+ny);v(x-nx,y-ny);v(x2+nx,y2+ny);v(x2-nx,y2-ny);gap=false}}
  up(o,gl.TRIANGLE_STRIP,PG.strip,[['p',2,0],['co',4,2]],6);
  const ha=clamp((goalU-drawn)/5,0,1);if(front&&n>2&&n<uz-2&&ha>.02){pts.length=0;pt(path[n],GOLD,.3*ha,20/F*cam.D);pt(path[n],WHITE,ha,8/F*cam.D);uni(PG.free);gl.uniform1f(PG.free.u.dp,dpr);up(pts,gl.POINTS,PG.free,[['p',3,0],['co',4,3],['z',1,7]],8)}
}
const kick=stage(stg,{size,draw});addEventListener('scroll',()=>{if(still)kick()},{passive:true});
}

/* ---------- pinned tabs: the panel stays put, scrolling moves through its tabs ---------- */
const pins=[],pin=(wrap,stage,n,{base=68,show})=>{const P={at:-1,h:0,top:0,track:1,pv:''};pins.push(P);
  P.fit=()=>{P.h=stage.offsetHeight;P.top=Math.round(Math.min(base,innerHeight-P.h-10));const v=P.top+'px';if(stage.style.top!==v)stage.style.top=v;P.track=Math.max(1,wrap.offsetHeight-P.h)};
  P.run=()=>{const r=wrap.getBoundingClientRect().top;if(r>innerHeight+300||r+P.track+P.h<-300)return;const p=clamp((P.top-r)/P.track,0,1),i=Math.min(n-1,p*n|0),v=p.toFixed(3);
    if(v!==P.pv){P.pv=v;stage.style.setProperty('--pr',v)}if(i!==P.at){P.at=i;show(i)}};
  P.go=i=>{P.fit();i=clamp(i,0,n-1);scrollTo({top:wrap.getBoundingClientRect().top+scrollY-P.top+(i+.5)/n*P.track,behavior:still?'auto':'smooth'})};
  new ResizeObserver(()=>{P.fit();P.run()}).observe(stage);return P};
{let q=0;const all=()=>{q=0;pins.forEach(p=>p.run())};addEventListener('scroll',()=>{q||=requestAnimationFrame(all)},{passive:true});addEventListener('resize',()=>{pins.forEach(p=>p.fit());all()})}
const tabset=(tabs,panes,P)=>{tabs.forEach((t,i)=>{t.onclick=()=>P.go(i);t.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const k=clamp(i+d,0,tabs.length-1);P.go(k);tabs[k].focus({preventScroll:true})}}});
  return i=>{tabs.forEach((t,k)=>{t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1});panes.forEach((c,k)=>{c.classList.toggle('on',k===i);c.classList.toggle('under',k!==i)})}};

/* ---------- 5. career: six stacked cards, every header in sight, one open at a time ---------- */
{
const J=[['Workday','Software Engineer','2022 to now',['~3 weeks','to deliver roughly what the team had planned for a quarter.'],[['An AI-first component library.','I built the UI library and the schema behind it. AI can compose screens from it, and only from parts the contract allows.'],['An A2UI adapter.','It converts legacy UI code into A2UI-ready components, so older screens can be prompted by AI without a rewrite.'],['A skill that builds the cards.','It creates card instances, links them to connectors such as Jira and Confluence, cross-references the two, then connects the APIs.'],['Localization, finished.','I took People Analytics localization from a stalled program to completion across 62 merged pull requests.'],['Faster foundations.','I extracted shared Drive, HTTP client and query-builder libraries. SWC and pnpm made transpilation 10–20× faster.']],[3,4,7,8]],
['Hysch','Co-founder and UI Architect','2023 to now',null,[['','I architect a privacy-focused platform for high-security environments.'],['','The mobile experience is secure, cross-platform and centred on data sovereignty.']],[5,6],'Privacy-first, by design.'],
['Bühler Group','Senior Front-End Engineer, R&D','2020 to 2022',['+45%','rendering gain from a custom Vanilla JS reactivity layer.'],[['','Built a binary-to-UI contract over .NET interop for 35,000+ machine configurations.'],['','Built and evolved Angular interfaces for global industrial systems.'],['','Designed a hardware debug console that made R&D troubleshooting faster.']],[0,3,4]],
['Casenet','Team Lead, Senior Front-End','2019 to 2020',['+25%','performance from overhauling complex RxJS state-store streams.'],[['','Technical lead for modern Angular work across a US-wide healthcare suite.'],['','Stepped into leadership during a direction gap.']],[0,1,4,8]],
['Kingfisher','UI Engineer','Retail',['300+','stores running offline-first tools, synced by Web Workers.'],[['','Built Angular applications for retail teams across B&Q and Screwfix.'],['','Kept shop-floor work responsive while data synced in the background.']],[0,2]],
['Jumpshot','Software Engineer','Data',['4 → 14','engineers as the team grew, with three applications shipped in six months.'],[['','RxJS state hydration across all three products.'],['','Worked on validation at 0.5M daily clickstreams.']],[1]]];
const K=['Angular','RxJS','Offline sync','Typed contracts','Performance','Privacy','Mobile','Agent tooling','Leadership'],esc=t=>t.replace(/&/g,'&amp;');
const FLOW=[['Legacy UI','Code that AI cannot read or reuse.'],['A2UI adapter','Turns it into components with a contract.'],['Schema and library','AI composes cards from known parts.'],['Live cards','Linked to Jira, Confluence and the APIs.']];
const roles=$('roles'),sk=$('sk');
roles.innerHTML=J.map((j,i)=>`<article class="job"><h3><button type="button" id="r${i}" aria-expanded="false" aria-controls="rp${i}"><b>${j[0]}</b><span>${esc(j[1])}</span><time>${j[2]}</time><i aria-hidden="true"></i></button></h3><div class="jb" id="rp${i}" role="region" aria-labelledby="r${i}"><div>${j[3]?`<p class="n">${j[3][0]}</p><p>${j[3][1]}</p>`:`<p class="js">${j[6]}</p>`}</div><div><ul>${j[4].map(t=>`<li>${t[0]?`<b>${t[0]}</b> `:''}${esc(t[1])}</li>`).join('')}</ul><p class="tg">Skills used: ${j[5].map(k=>K[k]).join(', ')}</p></div>${i?'':`<ol class="flow" aria-label="How legacy code becomes AI-ready">${FLOW.map(f=>`<li><b>${f[0]}</b>${f[1]}</li>`).join('')}</ol>`}</div></article>`).join('');
sk.innerHTML=K.map((k,i)=>`<button type="button" data-k="${i}" aria-pressed="false">${k}</button>`).join('');
const A=[...roles.children],T=J.map((j,i)=>$('r'+i)),Q=[...sk.children];let open=-1,picked=-1;
// opening one closes the other, and the header you tapped stays under your finger
const set=(i,keep)=>{const y=keep&&T[i].getBoundingClientRect().top;open=i===open?-1:i;A.forEach((a,k)=>{a.classList.toggle('open',k===open);T[k].setAttribute('aria-expanded',k===open)});if(keep)scrollBy({top:T[i].getBoundingClientRect().top-y,behavior:'instant'})};
T.forEach((t,i)=>{t.onclick=()=>set(i,true);t.onkeydown=e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();T[(i+d+6)%6].focus()}}});set(0);
X.job=i=>{if(open!==i)set(i);T[i].scrollIntoView({behavior:still?'auto':'smooth'})};
sk.onclick=e=>{const k=e.target.dataset.k;if(k==null)return;picked=picked===+k?-1:+k;const hit=J.map(j=>picked>=0&&j[5].includes(picked)),n=hit.filter(Boolean).length;
  Q.forEach((b,i)=>{b.classList.toggle('on',i===picked);b.setAttribute('aria-pressed',i===picked)});A.forEach((a,i)=>{a.classList.toggle('has',hit[i]);a.classList.toggle('no',picked>=0&&!hit[i])});
  $('skT').textContent=picked<0?'Looking for a skill? Tap it to see where I used it.':`${K[k]}: ${J.filter((j,i)=>hit[i]).map(j=>j[0]).join(', ').replace(/, ([^,]*)$/,' and $1')}.`;if(n&&!hit[open])set(hit.indexOf(true),false)};
}

/* ---------- 6. the loop (D3) ---------- */
{
const el=$('loop'),svg=d3.select(el),bg=svg.append('g'),gd=svg.append('g'),fg=svg.append('g'),S=['Audit','Encode','Delegate','Verify'];let W=0,H=0,X=[],y=0,D=[],next=0,lt=0,id=0,done=0;
const lane=n=>y+(n-2)*H*.105;
function size(w,h){W=w;H=h;X=S.map((s,i)=>innerWidth>800?14+i*(w+26)/4:w*(i+.5)/4);y=h*.42;svg.attr('viewBox',`0 0 ${w} ${h}`);bg.selectAll('*').remove();fg.selectAll('*').remove();
  bg.append('rect').attr('x',X[1]).attr('y',y-h*.3).attr('width',X[3]-X[1]).attr('height',h*.6).attr('rx',20).attr('fill','#06142e66').attr('stroke',C.gold).attr('stroke-width',1.5);
  bg.append('line').attr('x1',X[0]).attr('x2',X[1]).attr('y1',y).attr('y2',y).attr('stroke','#7fa9d4');bg.append('line').attr('x1',X[3]).attr('x2',w).attr('y1',y).attr('y2',y).attr('stroke',C.gold);
  bg.selectAll('.ln').data(d3.range(5)).join('path').attr('d',n=>`M${X[1]} ${y}C${(X[1]+X[2])/2} ${y} ${(X[1]+X[2])/2} ${lane(n)} ${X[2]} ${lane(n)}C${(X[3]+X[2])/2} ${lane(n)} ${(X[3]+X[2])/2} ${y} ${X[3]} ${y}`).attr('fill','none').attr('stroke','#ffffff55');
  bg.append('path').attr('d',`M${X[3]} ${y}Q${(X[2]+X[3])/2} ${y+h*.62} ${X[2]} ${y+h*.21}`).attr('fill','none').attr('stroke','#e8c48a').attr('stroke-dasharray','5 5');
  const f=w<600?14:16;fg.selectAll('circle').data(X).join('circle').attr('cx',d=>d).attr('cy',(d,i)=>y).attr('r',w<600?9:13).attr('fill',(d,i)=>i===2?C.blue:C.cream).attr('stroke',C.cream).attr('stroke-width',2);
  fg.selectAll('text').data(S).join('text').attr('x',(d,i)=>X[i]).attr('y',y-h*.3-12).attr('text-anchor','middle').attr('fill',C.cream).attr('font-size',f).attr('font-weight',650).text(d=>innerWidth>800?'':d);
  fg.append('text').attr('x',(X[1]+X[3])/2).attr('y',h-8).attr('text-anchor','middle').attr('fill','#e8c48a').attr('font-size',f).text('Failed checks go back');
}
const cub=(a,b,q)=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*(q*q*(3-2*q))];
function pos(d){const q=d.t,l=lane(d.n);switch(d.s){case 0:return[X[0]+(X[1]-X[0])*q,y];case 1:return cub([X[1],y],[X[2],l],q);case 2:return cub([X[2],l],[X[3],y],q);case 3:{const m=1-q,cx=(X[2]+X[3])/2,cy=y+H*.62;return[m*m*X[3]+2*m*q*cx+q*q*X[2],m*m*y+2*m*q*cy+q*q*l]}default:return[X[3]+(W-X[3]+10)*q,y]}}
const DUR=[1500,1300,2100,1500,1600];
function draw(t){const dt=still?0:Math.min(50,t-lt||16);lt=t;
  if(still&&!D.length)D=[[0,.5,2],[1,.5,0],[1,.7,4],[2,.3,1],[2,.6,3],[2,.4,2],[3,.5,4],[4,.5,2]].map(([s,t,n])=>({id:id++,s,t,n}));
  if(!still&&t>next){next=t+620;D.push({id:id++,s:0,t:0,n:id%5})}
  for(const d of D){d.t+=dt/DUR[d.s];if(d.t>=1){d.t=0;if(d.s===2)d.s=!d.back&&d.id%4===1?3:4;else if(d.s===3){d.back=true;d.s=2}else d.s++}}D=D.filter(d=>d.s<5);
  const r=W<600?5:7;gd.selectAll('circle').data(D,d=>d.id).join('circle').attr('r',r).attr('fill',d=>d.s===4?C.gold:d.s===3?'#e8c48a':'#fff').each(function(d){const[a,b]=pos(d);this.setAttribute('cx',a);this.setAttribute('cy',b)})}
stage(el,{size,draw});
}

/* ---------- 9. the thread: one line, drawn by scrolling (D3) ---------- */
{
const svg=d3.select('#thread'),grad=svg.append('defs').append('linearGradient').attr('id','tg').attr('gradientUnits','userSpaceOnUse').attr('x1',0).attr('x2',0).attr('y1',0);
const arc=(x0,x1,y,h)=>d3.range(9).map(i=>[x0+(x1-x0)*i/8,y+h*Math.sin(i/8*Math.PI)]),tower=(x,w,b,t,y0=4)=>[[x-w/2-1,y0],[x-w/2,b],[x-w*.38,b+4],[x-1,t],[x+1,t],[x+w*.38,b+4],[x+w/2,b],[x+w/2+1,y0]];
const DUB=[[0,34],[40,96],[104,100],[108,70],[146,66],[150,36],[182,32],[190,4],[236,4],...tower(258,24,104,136),[330,4],[372,4],[373,48],[436,48],[438,60],[462,60],[463,80],...arc(465,515,84,40),[517,80],[518,60],[542,60],[544,48],[606,48],[607,4],[640,4],...arc(652,812,6,46),[840,4],[868,4],[873,186],[878,4],[912,4],...d3.range(9).map(i=>{const a=i/8;return[926+46*Math.sin(a*2.5),6+148*a]}),[960,84],[985,24],[1000,8]];
const PRG=[[0,4],[28,4],...tower(44,20,112,176).slice(0,7),[56,78],[72,102],[88,78],...tower(100,20,112,176).slice(1),[140,4],...tower(172,34,94,138),[212,4],[214,22],...d3.range(6).flatMap(i=>[[224+i*60,22],[226+i*60,5],...arc(228+i*60,274+i*60,6,26),[276+i*60,5],[278+i*60,22]]),[594,22],[600,10],[618,10],[619,56],...arc(624,676,60,50),[681,56],[682,24],[720,40],[752,62],[766,66],[767,98],[826,98],...tower(840,17,146,192,98),...tower(864,17,146,192,98),[882,98],[884,136],[900,138],...tower(916,24,168,212,136),[936,134],[944,98],[976,98],[978,56],[1000,14]];
let aim=0,lined=!!X.lined;X.line=()=>{lined=X.lined=true;wake()};let W=0,DH=0,P=[],mono=[],cur=0,lt=0,ls=0,vel=0,raf=0;
const box=q=>{const e=typeof q==='string'?document.querySelector(q):q,b=e.getBoundingClientRect();return{x:b.left,y:b.top+scrollY,w:b.width,h:b.height,r:b.right,b:b.bottom+scrollY,c:b.left+b.width/2}};
// Each anchor is [x, y, spread of the strands, scroll position that draws it].
// It runs down one margin, crosses at the top of a section, and runs down the other: corners are arcs, everything else is straight.
const SIDE={impact:1,start:0,method:1,work:1,about:1,career:0,words:1,writing:0};
function build(){
  W=document.documentElement.clientWidth;DH=box('#contact').b;const wide=W>900,R=wide?26:5,L=wide?26:5,at=[L,W-R],rad=wide?30:14,hero=box('#top'),hz=Math.round(X.from?hero.y+X.from.y:hero.h*.8),pts=[],stn=[];P=[];
  const put=(x,y,q)=>pts.push([x,y,q]);let side=1,y=hz;if(X.from&&X.from.x<at[1]-4)put(X.from.x,hz,0);put(at[1],hz,1);
  for(const e of document.querySelectorAll('#main section')){if(!(e.id in SIDE))continue;const b=box(e),n=SIDE[e.id];if(n!==side){const c=b.y+(wide?46:30);put(at[side],c);put(at[n],c,c+innerHeight*.22);side=n}if(e.id!=='work'){const h=e.querySelector('h2');if(h){const r=box(h);stn.push([at[side],r.y+Math.min(r.h/2,wide?34:18)])}}}
  const sk=box('#line'),base=sk.b-1,u=sk.h/216;put(at[side],base);
  const n=pts.length;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[Math.min(n-1,i+1)],r=i&&i<n-1?Math.min(rad,Math.hypot(b[0]-a[0],b[1]-a[1])/2,Math.hypot(c[0]-b[0],c[1]-b[1])/2):0,dir=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[0]-p[0])/l,(q[1]-p[1])/l]},d0=dir(a,b),d1=dir(b,c),s0=[b[0]-d0[0]*r,b[1]-d0[1]*r],e0=[b[0]+d1[0]*r,b[1]+d1[1]*r];
    if(i){const f=P[P.length-1],l=Math.hypot(s0[0]-f.x,s0[1]-f.y),m=Math.max(1,Math.round(l/12)),q1=b[2]??s0[1];for(let j=1;j<=m;j++){const t=j/m;P.push({x:f.x+(s0[0]-f.x)*t,y:f.y+(s0[1]-f.y)*t,q:b[2]==null?f.y+(s0[1]-f.y)*t:f.q+(q1-f.q)*t})}}else P.push({x:b[0],y:b[1],q:0});
    if(r&&i<n-1)for(let j=1;j<=6;j++){const t=j/6,k=1-t;P.push({x:k*k*s0[0]+2*k*t*b[0]+t*t*e0[0],y:k*k*s0[1]+2*k*t*b[1]+t*t*e0[1],q:P[P.length-1].q+.5})}}
  // the last stretch draws Dublin, then Prague, without lifting the pen
  const go=(A,x0,x1)=>{for(const[px,py]of A){const x=x0+px/1000*(x1-x0),yy=base-Math.max(0,py-4)*u,f=P[P.length-1],m=Math.max(1,Math.round(Math.hypot(x-f.x,yy-f.y)/12));for(let j=1;j<=m;j++)P.push({x:f.x+(x-f.x)*j/m,y:f.y+(yy-f.y)*j/m,q:base})}},per=u*1000*(wide?1:1.05);
  if(W>760){go(DUB,L,L+Math.min(per,W*.48));go(PRG,Math.max(sk.r-per,sk.x+sk.w*.51),sk.r)}else go([[0,4],...PRG.filter(v=>v[0]>=212).map(v=>[(v[0]-212)/788*1000,v[1]])],L+2,sk.r);go([[1000,4]],sk.x,W+6);
  const L0=P.length,end=DH-innerHeight*.3;let m=-1e9;mono=P.map((p,i)=>m=Math.max(m+.01,Math.min(p.q,end-(L0-i)*.02)));
  P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(L0-1,i+1)],l=Math.hypot(b.x-a.x,b.y-a.y)||1;p.nx=-(b.y-a.y)/l;p.ny=(b.x-a.x)/l;p.w=0;p.s=0});
  // gold on the dark sections, navy on the light ones, switching exactly at the edge
  const st=[];for(const e of document.querySelectorAll('#main section,footer#contact')){const b=box(e),c=e.classList.contains('light')?'#06142e':'#e8c48a';st.push([b.y,c],[b.b,c])}
  grad.attr('y2',DH).selectAll('stop').data(st).join('stop').attr('offset',d=>clamp(d[0]/DH,0,1)).attr('stop-color',d=>d[1]);
  dots.selectAll('circle').data(stn).join('circle').attr('cx',d=>d[0]).attr('cy',d=>d[1]).attr('r',wide?6:4).attr('stroke','url(#tg)').attr('stroke-width',1.75).attr('fill',d=>{const c=st.findLast(q=>q[0]<=d[1])[1];return c==='#06142e'?'#eef4fb':'#06142e'}).each(function(d){this._i=P.findIndex(p=>Math.abs(p.x-d[0])<1&&p.y>=d[1])});
  svg.attr('width',W);cur=Math.min(cur,L0-1);wake();
}
const K=[0],line=d3.line(p=>p[0],p=>p[1]),strand=svg.selectAll('path').data(K).join('path').attr('fill','none').attr('stroke','url(#tg)').attr('stroke-linecap','round').attr('stroke-linejoin','round').attr('stroke-width',1.75);
const dots=svg.append('g'),bead=svg.append('g');bead.append('circle').attr('r',5).attr('fill','url(#tg)');
// a plucked string: a wave that starts where it was touched and dies away
let life=0,moved=0,pl=[],seen=[],px=null;
const ring=(i,t,k)=>{let o=0;for(const p of pl){const d=(i-p.i)/26,g=(t-p.t);if(g>=0)o+=p.a*Math.exp(-g/420)*Math.sin(g/17+k*.5)*Math.exp(-d*d)}return o};
function pluck(i,force,yy){pl.push({i,t:performance.now(),a:clamp(force,5,17)});if(pl.length>8)pl.shift();X.note(1-clamp((yy-scrollY)/innerHeight,0,1));X.found('harp');wake()}
const near=(x,y,max)=>{let b=null,d=max;for(const q of seen){const l=Math.hypot(q[1]-x,q[2]-y);if(l<d){d=l;b=q}}return b};
const free=e=>!e.target.closest?.('.glass,button,a,input,dialog,.pic,.hero');
addEventListener('pointermove',e=>{const c=[e.pageX,e.pageY];if(px&&free(e)&&!still){const q=near(c[0],c[1],34)||near(px[0],px[1],34);if(q){const p=P[q[0]],s=v=>Math.sign((v[0]-p.x)*p.nx+(v[1]-p.y)*p.ny);if(s(c)!==s(px))pluck(q[0],Math.hypot(c[0]-px[0],c[1]-px[1])*.6,c[1])}}px=c},{passive:true});
addEventListener('pointerdown',e=>{px=null;if(!free(e))return;const q=near(e.pageX,e.pageY,30);q&&pluck(q[0],14,e.pageY)},{passive:true});
function frame(t){
  pl=pl.filter(p=>t-p.t<2200);life+=((t-moved<2200?1:0)-life)*.06;
  raf=0;const dt=Math.min(60,t-lt||16),sc=scrollY,vh=innerHeight;lt=t;
  vel+=((sc-ls)/dt-vel)*(1-Math.exp(-dt/160));ls=sc;                          // scroll speed sets the wave
  const goal=lined||still?clamp(d3.bisectLeft(mono,sc+vh*.74),0,P.length-1):0;aim=goal;cur=still?goal:cur+(goal-cur)*(1-Math.exp(-dt/190));
  const y0=Math.max(0,sc-280),y1=Math.min(DH,sc+vh+280),n=Math.floor(cur);svg.style('top',y0+'px').attr('height',y1-y0).attr('viewBox',`0 ${y0} ${W} ${y1-y0}`);
  let a=-1,b=-1;for(let i=0;i<=n;i++){const y=P[i].y;if(y>y0-60&&y<y1+60){if(a<0)a=i;b=i}}
  if(a<0||b-a<2){strand.attr('d',null);bead.attr('display','none');return next()}
  const amp=still?0:Math.min(1,Math.abs(vel)*.45),T=still?0:t,at=(i,k)=>{const p=P[i],e=Math.min(1,(n-i)/40),o=(k*(5+11*amp)*p.w+(Math.sin(i*.045-T*.0011)*5*life+Math.sin(i*.11-T*.007)*13*amp)*p.s)*e+ring(i,t,k);return[p.x+p.nx*o,p.y+p.ny*o]};
  strand.attr('d',k=>{const pts=[];for(let i=a;i<=b;i+=P[i].s>.05?3:1)pts.push(at(i,k));pts.push(at(b,k));return line(pts)});
  seen=[];for(let i=a;i<=b;i+=3)seen.push([i,P[i].x,P[i].y]);
  dots.selectAll('circle').attr('opacity',function(){return this._i>=0&&this._i<=n?1:0});const h=P[n];bead.attr('display',b===n&&n>3&&n<P.length-3?null:'none').attr('transform',`translate(${h.x},${h.y})`);next();
}
const next=()=>{const busy=pl.length||Math.abs(aim-cur)>.5;if(!still&&!document.hidden&&busy)raf=requestAnimationFrame(frame)},wake=()=>{moved=performance.now();if(!raf&&P.length)raf=requestAnimationFrame(frame)};
let tm;const re=new ResizeObserver(()=>{clearTimeout(tm);tm=setTimeout(build,120)});kicks.push(()=>wake());re.observe(document.body);
addEventListener('scroll',wake,{passive:true});document.addEventListener('visibilitychange',wake);document.fonts?.ready.then(()=>setTimeout(build,60));
}

/* ---------- pause motion, current section ---------- */
{
const B=document.querySelectorAll('.mo'),lab=()=>B.forEach(b=>b.textContent=still?'Play motion':'Pause motion');lab();
B.forEach(b=>b.onclick=()=>{still=!still;try{localStorage.setItem('calm',still?'1':'0')}catch{}lab();kicks.forEach(k=>k())});
const links=[...document.querySelectorAll('.nav .l')],spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(l=>l.hash==='#'+e.target.id?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current'))}),{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('#main section,footer').forEach(x=>spy.observe(x));
}

/* ---------- content lists ---------- */
const QT=[['I had the pleasure collaborating with Tom, and his exceptional drive and architectural vision make him a standout engineer. Rather than just focusing on isolated features, he consistently takes ownership of the big picture, turning brilliant ideas into high-impact platform realities. He spearheaded critical foundational work while also stepping in to rescue and lead complex, cross-team initiatives like our People Analytics i18n rollout and Admin Central UI architecture. What sets Tom apart is his deep understanding of the analytical product domain combined with a fearless curiosity; he never hesitates to ask tough questions and dig deeper to find the right solution. Any organization looking for a Staff Frontend or UI Architect who delivers at scale would be lucky to have him.','Jan Macek','Vice President, Workday. Same team'],['Tom is one of the most creative and fast adapting colleagues I had the luck working with. From discussing architectural concepts and choices to implementation, he is capable to easily keep up with changing requirements and specifications in his design, while still having enough foresight to put an optimization here and process convenience there.','Jakub Sedlacek','Software Engineer, Bühler Group. Same team'],['To put it simply, Tom is an excellent problem solver. He has an uncanny ability to read through code and understand the strengths and weaknesses of it. He is excellent at balancing the need for best practices with the need to produce working code — pragmatic enough to understand that sometimes ‘good enough’ is better than perfect.','Eric Viazmensky','Building engineers, building products. Cross-team'],['Tom is a great developer and a great team lead. Always keen to help, great problem solver, and remarkable coding skills. Passionate about his job, provides solutions which are clever, clean and on time.','Julián Cárdenas González','Full-Stack Engineer, Deel. Tom was his senior'],['Tom was an outstanding colleague of mine. He brought new perspective to Bühler and was truly amazing to work with. If you are looking not only for an amazing developer but a great person — or DnD player — Tom is the right person :)','Ján Pavlík','AI Product Designer, Česká spořitelna. Same team'],['I had Tom as team leader and he did that job very well — always willing to help, mentoring with tips, leaving nice and constructive tips in the pull requests. Very glad I got to work with him.','Deniz Mehmed','Frontend Engineer, Intruder. Tom was his team lead'],['Tom has a combination of technical ability and great social skills. He will fit in anywhere and with any other team members.','Padraig Loughlin','Lecturer in Computing, IT Carlow (ret.). Mentor']];
{const HL=['his exceptional drive and architectural vision make him a standout engineer','one of the most creative and fast adapting colleagues I had the luck working with','He has an uncanny ability to read through code and understand the strengths and weaknesses of it.','provides solutions which are clever, clean and on time','He brought new perspective to Bühler and was truly amazing to work with.','always willing to help, mentoring with tips, leaving nice and constructive tips in the pull requests','a combination of technical ability and great social skills'];
const M=$('qM'),rail=$('qRail');rail.innerHTML=QT.map((q,i)=>`<button type="button" role="tab" id="q${i}" aria-controls="qM" aria-label="${q[1]}">${q[1]}</button>`).join('');
let full=false,tm=0;const text=(i)=>{const h=HL[i];return full?`“${QT[i][0].replace(h,`<mark>${h}</mark>`)}”`:`“${h[0].toUpperCase()+h.slice(1).replace(/\.$/,'')}.”`};
// the old words blur, run into the new ones like liquid, then sharpen
const swap=(i)=>{const old=[...M.children],b=document.createElement('blockquote');b.innerHTML=text(i);M.append(b);void b.offsetWidth;M.classList.toggle('go',!still&&!!old.length);b.classList.add('on');old.forEach(o=>o.classList.remove('on'));M.classList.toggle('full',full);M.tabIndex=full?0:-1;M.scrollTop=0;clearTimeout(tm);tm=setTimeout(()=>{M.classList.remove('go');[...M.children].forEach(c=>c!==b&&c.remove())},still?0:680);
  $('qBy').innerHTML=`<b>${QT[i][1]}</b>${QT[i][2]}`};
const D=[...rail.children],P=pin($('qW'),$('qs'),7,{base:72,show:i=>{X.track('Recommendation Viewed',{person:QT[i][1]});full=false;$('qF').textContent='Read it in full';$('qF').setAttribute('aria-pressed','false');set(i);swap(i);rail.style.setProperty('--pr',(i/6).toFixed(3))}}),set=tabset(D,[],P);P.at=0;set(0);swap(0);M.setAttribute('aria-live','polite');
$('qF').onclick=()=>{full=!full;$('qF').textContent=full?'Show the highlight':'Read it in full';$('qF').setAttribute('aria-pressed',full);swap(P.at)}}
if(innerWidth>900)document.querySelector('#writing .fold').open=true;
$('menu').addEventListener('click',e=>{if(e.target.closest('a'))$('menu').open=false});addEventListener('click',e=>{const f=$('fmenu');if(f.open&&(!e.target.closest('#fmenu')||e.target.closest('#fmenu a,#fmenu button')))f.open=false});addEventListener('keydown',e=>{if(e.key==='Escape')$('fmenu').open=$('menu').open=false});

/* ---------- 7. registry demo ---------- */
later(()=>{
const have=new Map([['LINE_4',true],['LINE_9',true]]);
$('ask').innerHTML=['LINE_4','LINE_7','LINE_9'].map(k=>`<button type="button" data-k="${k}">${k}</button>`).join('');
$('rows').innerHTML=[...have.keys()].map(k=>`<button type="button" class="row" data-k="${k}" aria-pressed="true">${k}</button>`).join('');
const row=k=>$('rows').querySelector(`[data-k=${k}]`);
$('rows').onclick=e=>{const k=e.target.dataset.k;if(!k)return;have.set(k,!have.get(k));row(k).setAttribute('aria-pressed',have.get(k));row(k).classList.remove('hit');$('res').textContent=have.get(k)?`${k} is back in the registry.`:`${k} is gone. Now propose it.`};
$('ask').onclick=e=>{const k=e.target.dataset.k;if(!k)return;$('rows').querySelectorAll('.hit').forEach(r=>r.classList.remove('hit'));const ok=!!have.get(k);if(ok)row(k).classList.add('hit');$('res').textContent=`resolveLine("${k}") → ${ok?'found':'not_found'}\n${ok?'The host may act on this row.':'No row, so nothing runs.'}`};
$('ask').addEventListener('click',()=>{if(![...have.values()].some(Boolean))X.found('closed')});
$('res').style.whiteSpace='pre-wrap';
});

/* ---------- 8. d20 ---------- */
later(()=>{
const g=(1+Math.sqrt(5))/2,V=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]].map(v=>v.map(c=>c/Math.hypot(1,g))),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
const rot=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),d=(v[0]*k[0]+v[1]*k[1]+v[2]*k[2])*(1-c);return[v[0]*c+(k[1]*v[2]-k[2]*v[1])*s+k[0]*d,v[1]*c+(k[2]*v[0]-k[0]*v[2])*s+k[1]*d,v[2]*c+(k[0]*v[1]-k[1]*v[0])*s+k[2]*d]};
const unit=v=>{const h=Math.hypot(...v)||1;return v.map(c=>c/h)};let had1=false,rolls=0,face=19,t0=-1e9,ax=[.6,.7,.3],told=true;
function draw(t,x,w,h,dpr){const e=still?1:d3.easeCubicOut(clamp((t-t0)/1500,0,1)),n=unit([0,1,2].map(i=>d3.sum(F[face],q=>V[q][i]))),k=unit([n[1],-n[0],0]),a=Math.acos(n[2]),R=w*.46;
  const P=V.map(v=>rot(rot(v,k,a),unit(ax),(1-e)*15));x.setTransform(dpr,0,0,dpr,w/2*dpr,h/2*dpr);x.clearRect(-w,-h,w*2,h*2);x.lineJoin='round';
  F.map((f,i)=>({f,i,z:d3.sum(f,q=>P[q][2])})).filter(o=>{const[a,b,c]=o.f.map(q=>P[q]);return(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0}).forEach(({f,i,z})=>{x.beginPath();f.forEach((q,j)=>x[j?'lineTo':'moveTo'](P[q][0]*R,-P[q][1]*R));x.closePath();x.fillStyle=i===face&&e===1?C.gold:d3.interpolateRgb(C.navy,C.blue)(z/3);x.fill();x.strokeStyle=C.gold;x.lineWidth=1.6;x.stroke()});
  if(e===1){x.fillStyle=C.navy;x.font='650 17px Geist,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(face+1,0,1);if(!told){told=true;face===19&&X.crit();X.react(face+1)}return false}}
const kick=stage($('d20c'),{draw});$('d20').onclick=()=>{face=++rolls%8===0?19:rolls===4&&!had1?0:Math.random()*20|0;if(face===0)had1=true;if(face===19)rolls=0;X.roll();ax=[Math.random()-.5,Math.random()-.5,Math.random()*.6];told=false;t0=performance.now();kick()};
});


/* ---------- 8b. the die edits the photo: colour, weather, confetti on a 20. The face itself is never altered. ---------- */
later(()=>{
const t=$('toon'),cap=$('capT'),pic=$('pic'),img=$('me'),ph=$('ph');let before='';
// the drawing uses the same photo, once the page itself has loaded it
const same=()=>ph.setAttribute('href',img.src);if(img.complete&&img.naturalWidth)same();else img.addEventListener('load',same,{once:true});
const SAY={dead:'Natural 1. Rain on.',sad:'Low roll. Clouding over.',ok:'A solid roll. The photo as taken.',happy:'Good roll. Warmer, with sparkle.',alive:'Natural 20. Confetti on!'};
const frame=m=>{const w=pic.clientWidth,h=pic.clientHeight,k=Math.max(w/385,h/456),sw=w/k,sh=h/k;t.setAttribute('viewBox',`${(385-sw)*.22} ${m==='alive'?0:(456-sh)*.3} ${sw} ${sh}`)};
X.roll=()=>{$('d20t').textContent='Rolling';if(!before)before=cap.textContent;if(innerWidth<=900){const r=pic.getBoundingClientRect();if(r.top<60||r.bottom>innerHeight)pic.scrollIntoView({block:'center',behavior:still?'auto':'smooth'})}};
X.react=n=>{X.track('Dice Rolled',{value:n});const m=n===1?'dead':n===20?'alive':n<10?'sad':n<15?'ok':'happy';
  frame(m);t.removeAttribute('class');void t.getBoundingClientRect();t.setAttribute('class','on '+m);$('d20t').textContent=n===20?'Natural 20':n===1?'Natural 1':`You rolled ${n}`;cap.textContent=SAY[m];$('back').hidden=false};
X.calm=role=>{if(!t.classList.contains('on'))return;t.removeAttribute('class');$('back').hidden=true;$('d20t').textContent='Roll me';if(role==null&&before)cap.textContent=before;before=''};
$('back').onclick=()=>X.calm();
});

/* ---------- the banner drawn by AI: Claude writes three landmarks as line art ---------- */
later(()=>{
const say=t=>$('aiT').textContent=t;let sample=null;
Promise.resolve(window.claude?.use?.('sample')).then(s=>{sample=s||null;if(!sample){$('aiGo').disabled=true;$('aiQ').disabled=true;say('AI drawing works when this page is opened in Claude, signed in.')}},()=>{});
if(!window.claude?.use){$('aiGo').disabled=true;$('aiQ').disabled=true;say('AI drawing works when this page is opened in Claude, signed in.')}
$('aiF').onsubmit=async e=>{e.preventDefault();const town=$('aiQ').value.replace(/[^\p{L}\p{N} ,'’.-]/gu,'').trim().slice(0,40);if(!town||!sample)return;$('aiGo').disabled=true;say(`Drawing ${town}. This takes a few seconds.`);
  try{const out=await sample.json(`Draw three well-known landmarks of the place named between the quotes as minimal gold line art for a skyline banner. Place: "${town}".
Reply with JSON only: {"ok":true,"landmarks":[{"name":"...","fill":"...","lines":"..."},{...},{...}]}. If it is not a real place, reply {"ok":false}.
fill and lines are SVG path data using ONLY the absolute commands M L H V C Q Z. The ground is y=0 and up is negative y. Heights between 90 and 300.
Every shape in "fill" starts with its own M and ends with Z. "lines" holds interior details such as windows and arches.
Landmark 1 is the most famous and is centred at x=800, at most 320 wide. Landmark 2 is centred at x=420 and landmark 3 at x=1200, each at most 260 wide. Make each silhouette recognisable.`,{modelTier:'default'});
    if(!out?.ok||!X.useAI(town,out.landmarks))say(`I could not draw “${town}”. Try a larger town nearby.`);else{say(`Done. ${town} is now on the banner. AI drawings can get details wrong.`)}
  }catch(err){say(err?.code==='rate_limited'?'Too many requests just now. Try again in a minute.':err?.code==='not_granted'?'AI drawing was not allowed, so the banner is unchanged.':'The drawing did not arrive. Try again.')}
  $('aiGo').disabled=false};
});

/* ---------- 10. tools: search, brief, architect view, sound ---------- */
later(()=>{
const go=q=>{const e=document.querySelector(q);e.scrollIntoView({behavior:still?'auto':'smooth'})},open=id=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());$(id).showModal()};
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()}));
let tt;const toast=(msg,act,fn)=>{const t=$('toast');(document.querySelector('dialog[open]')||document.body).append(t);t.hidden=false;t.firstChild.textContent=msg;const b=t.lastChild;b.hidden=!act;b.textContent=act||'';b.onclick=()=>{t.hidden=true;fn?.()};clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,6500)};X.toast=toast;
const copy=async(txt,ok)=>{try{await navigator.clipboard.writeText(txt);toast(ok)}catch{toast('Copying is blocked here. The address is tom.f.loughlin@gmail.com')}};

/* sound: a plucked string made from a burst of noise (Karplus-Strong), off until asked for */
let ac=null,sound=false,lastN=0;const buf=new Map(),SC5=[0,2,4,7,9];
const wave=f=>{if(buf.has(f))return buf.get(f);const sr=ac.sampleRate,n=Math.round(sr*1.8),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0),p=Math.round(sr/f);for(let i=0;i<n;i++)d[i]=i<p?Math.random()*2-1:(d[i-p]+d[i-p+1])*.4982;for(let i=0;i<n;i++)d[i]*=.3*(1-i/n);buf.set(f,b);return b};
const play=n=>{if(!sound||!ac)return;const f=146.83*2**((12*Math.floor(n/5)+SC5[n%5])/12),q=ac.createBufferSource();q.buffer=wave(f);q.connect(ac.destination);q.start()};
X.note=v=>{const t=performance.now();if(t-lastN<45)return;lastN=t;play(Math.round(v*13))};
const setSound=v=>{sound=v;if(v){try{ac||=new(window.AudioContext||window.webkitAudioContext)();ac.resume();[0,2,4,7].forEach((n,i)=>setTimeout(()=>play(n),i*110))}catch{sound=false}}toast(sound?'Sound is on. Brush the line like a harp.':'Sound is off.')};

/* architect view: the page with its component contracts showing */
let xr=false;const XR=[['.nav','Nav',()=>`current="${document.querySelector('.nav [aria-current]')?.hash.slice(1)||'top'}"`],['.hero','LocalisedHero',()=>`time="${$('clk').textContent.slice(7,12)}"`],['#ask1','ProblemPicker',()=>`selected={${[...$('ask1').children].findIndex(b=>b.getAttribute('aria-selected')==='true')}}`],['#ans','SystemDiagram',()=>`state="${$('af').getAttribute('aria-pressed')==='true'?'after':'before'}"`],['#deck','CaseStage',()=>`active="${document.querySelector('#wb [aria-current=true]').textContent.toLowerCase()}"`],['#card','CharacterCard',()=>'stats={6}'],['#roles','JobStack',()=>`open="${document.querySelector('.job.open b')?.textContent||'none'}"`],['#sk','SkillFilter',()=>'items={9}'],['.lp','AgentLoop',()=>'bounded'],['#chk','SelfCheck',()=>`checks={8}`],['#qs','QuoteMorph',()=>'items={7}'],['.reg','ClosedRegistry',()=>`rows={${document.querySelectorAll('#rows [aria-pressed=true]').length}}`],['#f','BriefForm',()=>'required={2}']];
const drawX=()=>{$('xr').innerHTML='';if(!xr)return;for(const[q,n,p]of XR){const b=document.querySelector(q).getBoundingClientRect(),d=document.createElement('div'),c=document.createElement('code');if(q==='.nav')continue;d.style.cssText=`left:${b.left}px;top:${b.top+scrollY}px;width:${b.width}px;height:${b.height}px`;c.textContent=`<${n} ${p()} />`;d.append(c);$('xr').append(d)}};
const setX=()=>{xr=!xr;drawX();toast(xr?'Architect view: every component and its live contract.':'Architect view is off.',xr?'Turn off':'',setX)};
addEventListener('click',()=>xr&&setTimeout(drawX,80));addEventListener('input',()=>xr&&drawX());const xo=new ResizeObserver(()=>xr&&drawX());xo.observe(document.body);

/* 30-second version */
const BR=[['What I do',['I take on complex UI systems and leave them easier to change, faster to use and safer to own.']],['Proof',['35,000+ machine configurations on one UI contract, Bühler','300+ stores on offline-first tools, Kingfisher','+25% state-store throughput in healthcare, Casenet','Roughly a quarter of planned work in about three weeks: an AI-first component library, Workday']],['Now',['Workday, software engineer since 2022','Hysch, co-founder and UI architect since 2023']],['Hire me for',['A UI architecture audit','UI modernization without a rewrite','Technical delivery leadership','Agent-ready UI architecture']]];
$('bfB').innerHTML=BR.map(([h,l])=>`<h3>${h}</h3><ul>${l.map(t=>`<li>${t}</li>`).join('')}</ul>`).join('')+'<p style="color:var(--mute);font-size:15px;margin-top:14px">Figures are as reported by each project.</p><div class="go2"><button class="btn" type="button" data-do="write">Write to me</button><button class="btn alt" type="button" data-do="copybrief">Copy as text</button></div>';
const DO={agents:()=>open('agents'),brief:()=>open('brief'),log:()=>{X.log();open('log')},hockey:()=>X.play(),xray:setX,write:()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());go('#contact')},copybrief:()=>copy('Tom Loughlin, AI-native UI systems architect, Prague\n\n'+BR.map(([h,l])=>h+'\n'+l.map(t=>'- '+t).join('\n')).join('\n\n')+'\n\ntom.f.loughlin@gmail.com','Copied. Paste it to your team.')};
addEventListener('click',e=>{const el=e.target.closest?.('[data-do]'),d=el?.dataset.do;if(d){if(el.href){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault()}$('menu').open=false;DO[d]()}});

/* search and answers */
const tab=id=>()=>$(id).click(),role=['Workday','Hysch','Bühler Group','Casenet','Kingfisher','Jumpshot'];
const IT=[['How I help','section','services problem audit',()=>go('#start')],['Work','section','case studies projects',()=>go('#work')],['About','section','bio character card photo',()=>go('#about')],['Career','section','jobs experience cv work history',()=>go('#career')],['Method','section','agents process loop',()=>go('#method')],['Kind words','section','recommendations references testimonials',()=>go('#words')],['Writing','section','blog article ai needs closed worlds',()=>go('#writing')],['Contact','section','email phone hire talk',()=>go('#contact')],
 ['In 30 seconds','open','brief summary short cv recruiter',()=>DO.brief()],['Industrial case, 35,000+ configurations','work','buhler contract .net machines',tab('tab0','#work')],['Retail case, 300+ stores','work','kingfisher offline web workers pwa screwfix',tab('tab1','#work')],['Healthcare case, +25% throughput','work','casenet rxjs state store',tab('tab2','#work')],
 ...role.map((n,i)=>[n,'role','job career',()=>X.job(i)]),...[...$('sk').children].map(b=>[b.textContent,'skill','who used experience',()=>{b.click();go('#sk')}]),
 ['Copy my email address','action','contact mail',()=>copy('tom.f.loughlin@gmail.com','Email address copied.')],['Architect view','action','inspect components xray blueprint skeleton',setX],['Sound on or off','action','audio music harp mute',()=>setSound(!sound)],['Pause or play motion','action','animation reduce stop',()=>document.querySelector('.mo').click()],['Break a rule','action','self check test heal',()=>{go('#chk');setTimeout(()=>$('brk').click(),still?0:900)}],['Play hockey','game','puck goalie shootout',()=>DO.hockey()],['Roll the d20','game','dnd dice dungeons',()=>{go('#d20');setTimeout(()=>$('d20').click(),still?0:800)}],['Quest log','game','easter eggs secrets',()=>DO.log()],['Sky: sunset','sky','evening time',()=>{X.setSky(960);go('#top')}],['Sky: noon','sky','day time',()=>{X.setSky(720);go('#top')}],['Sky: back to live time','sky','live time clock',()=>{X.setSky(null);go('#top')}],
 ['LinkedIn','link','profile social',()=>location.assign('https://www.linkedin.com/in/tom-loughlin-9a8ab459/')],['GitHub','link','code repository',()=>location.assign('https://github.com/tom-f-loughlin')]];
const QA=[['Is Tom available?','Open to select consulting projects. He usually replies within two working days.','hire free freelance contract availability'],['Where is Tom based?','Prague, Czech Republic. He is Irish.','location remote country timezone live'],['What does Tom work with?','Angular, RxJS, TypeScript, Kotlin and Dart, with a focus on agent-ready UI systems.','stack skills technology languages react tools'],['How many years of experience?','13+ years shipping production software, on web, mobile and industrial products.','senior long experience years'],['What is Tom doing now?','Software engineer at Workday since 2022, and co-founder of Hysch since 2023.','current job today company'],['How does Tom use AI agents?','He owns the architecture, the checks and the handover. Agents take bounded work inside that frame. At Workday he built a component library and an A2UI adapter for AI to compose from.','ai agent llm claude copilot'],['What did Tom study?','BSc (Hons) in Business and Computing, Dublin Institute of Technology.','education degree university school'],['How do I contact Tom?','Write to tom.f.loughlin@gmail.com or use the contact form.','email phone call reach']];
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),stop=new Set('is tom he his the a an of do does what where how who to in and are can you your i for with at any much many'.split(' '));let res=[],si=0;
const HAY=[...QA.map(q=>({q,s:norm(q[0]+' '+q[2]+' '+q[1])})),...IT.map(i=>({i,s:norm(i[0]+' '+i[1]+' '+i[2])}))];
function find(v){const w=norm(v).split(/[^a-z0-9+.]+/).filter(t=>t&&!stop.has(t));if(!w.length)res=v.trim()?HAY.filter(h=>h.q).slice(0,5):[HAY.find(h=>h.i?.[0]==='In 30 seconds'),...HAY.filter(h=>h.q).slice(0,3),...HAY.filter(h=>h.i&&['Work','Copy my email address','Architect view','Sound on or off','Play hockey','Quest log'].includes(h.i[0]))];else res=HAY.map(h=>{let n=0;for(const t of w){const k=h.s.indexOf(t),root=t.length>4?h.s.includes(t.slice(0,-2)):false;if(k<0&&!root)continue;n+=k===0||h.s[k-1]===' '?3:k>0?1.5:1}const ti=norm(h.q?h.q[0]:h.i[0]);return[h,n/w.length+(w.some(t=>ti.startsWith(t)||ti.includes(' '+t))?.9:0)+(h.q&&/\?|^(is|what|where|how|does|can|who)/i.test(v)?.6:0)]}).filter(d=>d[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,8).map(d=>d[0]);si=0;list()}
function list(){const u=$('pl');u.innerHTML='';if(!res.length){const l=document.createElement('li');l.textContent='Nothing matches. Try “Angular”, “retail” or “available”.';l.style.cursor='default';u.append(l);return}res.forEach((h,i)=>{const l=document.createElement('li');l.id='o'+i;l.setAttribute('role','option');l.setAttribute('aria-selected',i===si);l.append(h.q?h.q[0]:h.i[0]);const p=document.createElement('span');p.textContent=h.q?h.q[1]:h.i[1];l.append(p);if(h.q)l.className='a';l.onclick=()=>pick(h);l.onpointermove=()=>{if(si!==i){si=i;mark()}};u.append(l)});mark()}
function mark(){[...$('pl').children].forEach((l,i)=>l.setAttribute('aria-selected',i===si));$('pq').setAttribute('aria-activedescendant','o'+si)}
function pick(h){X.track('Search Result Chosen',{result:h.q?h.q[0]:h.i[0],type:h.q?'answer':h.i[1]});if(h.q){copy(h.q[1],'Answer copied.');return}$('pal').close();h.i[3]()}
const ask=()=>{open('pal');$('pq').value='';find('')};$('find').onclick=ask;$('pq').oninput=e=>find(e.target.value);
$('pq').onkeydown=e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key];if(d&&res.length){e.preventDefault();si=(si+d+res.length)%res.length;mark();$('o'+si).scrollIntoView({block:'nearest'})}else if(e.key==='Enter'&&res[si]){e.preventDefault();pick(res[si])}};
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'||e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();ask()}});
addEventListener('offline',()=>toast('You are offline. This page still works, like the shop-floor tools.'));addEventListener('online',()=>toast('Back online.'));

/* ---------- 11. quests ---------- */
const QS=[['harp','The harp string','Sweep your pointer or finger across the gold line that runs down the page.'],['newyear','Prague at midnight','In the banner at the top, drag the sun around the ring to midnight (00:00).','sky'],['paddy','Luck of the Irish','On the same ring, set the time to 17:03. That is 17 March, read as a clock.','sky'],['golem','The golem of Prague','In the banner, move to the far right until Prague Castle appears. Then press and hold on its roof for one second.','sky'],['nat20','Natural 20','Roll the dice by the photo until it lands on 20. Your luck grows with every roll.','d20'],['hockey','Safe hands','Play hockey and save three of the five shots.','hockey'],['closed','A truly closed world','In the component registry, switch every part off. Then press the ask button.','ask'],['rule','Rule breaker','In the self-check, press “Break a rule” and watch the page fix itself.','brk']];
let got=new Set();try{got=new Set(JSON.parse(localStorage.getItem('quests')||'[]').filter(q=>QS.some(k=>k[0]===q)))}catch{}
const count=()=>$('qc').textContent=`${got.size} of 8`;count();
X.log=()=>{$('lgB').innerHTML=`<p>${got.size===8?'All eight done. You inspect things properly. We should talk.':`${got.size} of 8 done. Each one says what to do.`}</p><ul>${QS.map(([k,n,h,go])=>`<li class="${got.has(k)?'got':''}"><b>${n}${got.has(k)?' · done':''}</b><span>${h}</span>${go&&!got.has(k)?`<button type="button" data-go="${go}">Show me</button>`:''}</li>`).join('')}</ul>`};
$('lgB').addEventListener('click',e=>{const go=e.target.closest('[data-go]')?.dataset.go;if(!go)return;$('log').close();X.track('Quest Hint Used',{quest:go});if(go==='hockey')return document.querySelector('[data-do=hockey]')?.click();const el=$(go);for(let d=el?.closest('details');d;d=d.parentElement?.closest('details'))d.open=true;el?.scrollIntoView({block:'center',behavior:still?'auto':'smooth'});el?.focus?.({preventScroll:true})});
X.found=k=>{if(got.has(k))return;got.add(k);X.track('Secret Found',{secret:k,found:got.size});try{localStorage.setItem('quests',JSON.stringify([...got]))}catch{}count();const n=QS.find(q=>q[0]===k)[1];
  if(got.size===8){burst(260);toast('All eight quests found.','See the log',()=>DO.log())}else if(k==='harp'&&!sound)toast(`Found ${got.size} of 8: ${n}.`,'Hear it',()=>setSound(true));else toast(`Found ${got.size} of 8: ${n}.`,'Quest log',()=>DO.log())};
/* gold dice burst */
let bits=[],br=0;function burst(n){if(still)return;const c=$('fx');c.hidden=false;const d=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;c.width=w*d;c.height=h*d;const x=c.getContext('2d'),cols=['#e8c48a','#fff','#f8fbff','#e8c48a'];for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,v=7+Math.random()*13;bits.push({x:w/2,y:h*.72,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:5+Math.random()*9,a:Math.random()*6,s:(Math.random()-.5)*.3,c:cols[i%4]})}
  if(br)return;const f=()=>{x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);bits=bits.filter(b=>b.y<h+30);for(const b of bits){b.vy+=.32;b.vx*=.99;b.x+=b.vx;b.y+=b.vy;b.a+=b.s;x.fillStyle=b.c;x.beginPath();for(let i=0;i<6;i++)x.lineTo(b.x+Math.cos(b.a+i*TAU/6)*b.r,b.y+Math.sin(b.a+i*TAU/6)*b.r*Math.abs(Math.cos(b.a*.7)+.2));x.fill()}if(bits.length)br=requestAnimationFrame(f);else{br=0;c.hidden=true}};br=requestAnimationFrame(f)}
X.crit=()=>{burst(120);X.found('nat20')};

/* what can happen in the sky */
let sparks=[],nextB=0,hold=0,gol=0,pt=0;const FC=['#ffd98f','#e8c48a','#f8fbff','#ffffff','#f0cd94'];
X.sky=(x,t,w,h,o)=>{const dt=Math.min(60,t-pt||16);pt=t;const now=performance.now();
  if(o.m>=1019&&o.m<=1028){x.fillStyle='#12a05b8c';x.fillRect(0,o.hz,w,h-o.hz);const R=Math.min(w*.46,o.hz*.62),cx=w*.62;['#ff8d8d','#ffc27a','#fff0a0','#9ff0b8','#8fc8ff','#c5a8ff'].forEach((c,i)=>{x.strokeStyle=c;x.globalAlpha=.42;x.lineWidth=R*.035;x.beginPath();x.arc(cx,o.hz,R-i*R*.035,Math.PI,TAU);x.stroke()});x.globalAlpha=1}
  if(X.party){if(now>X.party&&!sparks.length)X.party=0;else{if(now<X.party&&t>nextB&&!o.still){nextB=t+260+Math.random()*420;const bx=w*(.12+Math.random()*.8),by=o.hz*(.12+Math.random()*.38),c=FC[Math.random()*5|0],n=46,sp=.09+Math.random()*.07;for(let i=0;i<n;i++){const a=i/n*TAU,v=sp*(i%2?1:.6);sparks.push([bx,by,Math.cos(a)*v,Math.sin(a)*v,1,c])}}
    sparks=sparks.filter(p=>(p[4]-=dt/1500)>0);for(const p of sparks){p[0]+=p[2]*dt;p[1]+=p[3]*dt;p[3]+=dt*.00006;x.globalAlpha=p[4];x.fillStyle=p[5];x.fillRect(p[0]-1.4,p[1]-1.4,2.8,2.8);x.globalAlpha=p[4]*.35;if(o.hz*2-p[1]<h)x.fillRect(p[0]-1.4,o.hz+(o.hz-p[1])*.5,2.8,2.8)}x.globalAlpha=1}}
};
X.golem=(x,t,o)=>{const dt=o.dt;const wx=o.u*o.W;if(o.held&&wx>2340&&wx<2790){hold+=dt;if(hold>900&&!gol){gol=t;X.found('golem')}}else if(!o.held)hold=0;
  if(gol){const k=o.still?.5:(t-gol)/15000;X.walking=k<=1&&!o.still;if(k>1){gol=0;hold=-4000}else{const X0=(2350+400*k)*o.S+o.pan,s=o.S*1.15,st=o.still?0:Math.sin(t/150),Y=o.hz-150*o.S;x.save();x.translate(X0,Y-Math.abs(st)*1.5*s);x.fillStyle='#b98a5e';x.strokeStyle='#5d3c22';x.lineWidth=1.2;const bx=(a,b,c,d,r=3)=>{x.beginPath();x.roundRect(a*s,b*s,c*s,d*s,r*s);x.fill();x.stroke()};bx(-9,-9+st*2,7,9+Math.max(0,-st)*2);bx(2,-9-st*2,7,9+Math.max(0,st)*2);bx(-12,-31,24,24,6);bx(-17,-28+st*2,6,19);bx(11,-28-st*2,6,19);bx(-8,-43,16,13,5);x.fillStyle='#ffe28a';x.fillRect(-4.6*s,-38*s,3*s,3*s);x.fillRect(1.8*s,-38*s,3*s,3*s);x.restore()}}};

/* ---------- 12. field hockey: you are the keeper, three levels ---------- */
{
// ms: flight time, wind: warning time, keep: keeper size, fake: chance the shooter leans the wrong way, curve: swerve
const LV={easy:{ms:1150,wind:900,keep:1.3,fake:0,curve:0},normal:{ms:850,wind:620,keep:1,fake:.2,curve:.05},hard:{ms:640,wind:430,keep:.86,fake:.45,curve:.16}};
let W=0,H=0,shots=0,saves=0,state='wait',k=0,want=0,ball=[0,0],v=[0,0],from=0,tx=0,clock=0,lt=0,dive=0,tell=0,bend=0,q=0,ms=1,lvl='normal',high=0,leap=0,ldir=0,lused=false,face=1,dived=false;const cv=$('ice');
try{lvl=LV[localStorage.getItem('level')]?localStorage.getItem('level'):'normal'}catch{}
let res=[],hit=0;const board=()=>{$('sbS').textContent=saves;$('sbM').textContent=res.length-saves;$('sbL').innerHTML=[0,1,2,3,4].map(i=>i<res.length?`<li class="${res[i]?'y':'n'}" aria-label="Shot ${i+1}: ${res[i]?'saved':'missed'}">${res[i]?'✓':'✕'}</li>`:`<li class="${i===res.length?'now':''}" aria-label="Shot ${i+1}: to come"></li>`).join('')};
const say=t=>$('iceT').textContent=t,GW=()=>W*.62,line=(x,pts,w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.stroke()},rr=(x,a,b,c,d,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,c,d,r);x.fill()};
const spot=()=>[W/2+from,H*.2];
const ready=()=>{const L=LV[lvl];state='wind';clock=0;from=(Math.random()-.5)*W*.5;ball=spot();tx=W/2+(Math.random()-.5)*GW()*.88;tell=Math.sign(tx-ball[0])*(Math.random()<L.fake?-1:1);high=Math.random()<.5;lused=false;leap=0;dived=false;bend=(Math.random()<.5?-1:1)*L.curve*W*Math.random()};
const start=()=>{shots=saves=0;res=[];hit=0;board();k=want=W/2;state='wait';clock=0;from=0;ball=spot();say('Shot 1 of 5. Drag or use the arrows. Space or a tap dives.')};
const levels=[...$('lvl').children],mark=()=>levels.forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lvl));mark();
$('lvl').onclick=e=>{const l=e.target.dataset.l;if(!l)return;lvl=l;try{localStorage.setItem('level',l)}catch{}mark();start();cv.focus({preventScroll:true})};
let G3=null,asked=false;const three=()=>{if(asked)return;asked=true;import('./hockey3d.js').then(m=>{G3=m.make($('ice3'));if(SITE.debug)window.__hk=()=>({bx:ball[0],W,reach:G3.reach});G3.size(W,H,devicePixelRatio);$('pitch').classList.add('g3');X.track('Hockey 3D Ready')}).catch(()=>{G3=null})};
X.rink=()=>{requestAnimationFrame(()=>{const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;three();G3?.size(W,H,devicePixelRatio);start();cv.focus({preventScroll:true});lt=0;requestAnimationFrame(loop)})};
$('iceB').onclick=()=>{start();cv.focus({preventScroll:true})};
const move=e=>{const x=e.clientX-cv.getBoundingClientRect().left;want=G3?W/2+(x-W/2)*G3.reach:x};const jump=d=>{if(state!=='fly'||lused)return;lused=true;dived=true;ldir=d||face;leap=1;X.note(.6)};cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);move(e);if(state==='fly'&&Math.abs(want-k)>W*.04)jump(Math.sign(want-k))};cv.onpointermove=move;
// the address: opening the game adds it, closing takes it away, the Back button closes the game
const HOME=SITE.agentEndpoint?'/hockey':'#hockey',inGame=()=>/^\/hockey\/?$/.test(location.pathname)||/^#hockey/.test(location.hash),asLvl=()=>(location.hash+location.search).match(/\b(easy|normal|hard)\b/)?.[1];let before=null;
const enter=how=>{const l=asLvl();if(l){lvl=l;mark()}document.querySelectorAll('dialog[open]').forEach(d=>d.close());$('rink').showModal();X.rink();X.track('Hockey Opened',{how})};
X.play=()=>{if($('rink').open)return;if(!inGame()){before=location.pathname+location.search+location.hash;try{history.pushState({game:1},'',HOME)}catch{}}enter('button')};
$('rink').addEventListener('close',()=>{if(!inGame())return;try{if(history.state?.game)history.back();else history.replaceState(null,'',SITE.agentEndpoint?'/':location.pathname+location.search)}catch{}});
addEventListener('popstate',()=>{if(inGame()){if(!$('rink').open)enter('address')}else if($('rink').open)$('rink').close()});
if(inGame())enter('link');
$('iceS').onclick=async()=>{const url=(SITE.agentEndpoint?location.origin:'https://tomloughlin.eu')+'/hockey?level='+lvl,text=shots>=5?`I saved ${saves} of 5 on ${lvl}. Your turn in goal.`:'You are in goal. Can you save three of five?';let way='share';
  try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'You’re in goal',text,url});else{way='copy';await navigator.clipboard.writeText(text+' '+url);say('Link copied. Send it to a friend.')}X.track('Hockey Shared',{level:lvl,way})}catch(e){if(e?.name!=='AbortError')say(url)}cv.focus({preventScroll:true})};
cv.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();face=d;want=clamp(want+d*W*.12,0,W)}else if(e.key===' '||e.key==='Spacebar'){e.preventDefault();jump(Math.abs(want-k)>W*.02?Math.sign(want-k):face)}};
const end=saved=>{shots++;if(saved){saves++;X.note(.9)}res.push(saved);hit=1;board();G3?.hit(saved);state='wait';clock=0;const name=lvl[0].toUpperCase()+lvl.slice(1);
  say(shots>=5?`${saves} of 5 saved on ${name}. ${saves>=3?(lvl==='hard'?'World class.':'Try the next level.'):'Ask for a rematch.'}`:`${saved?(dived?'Diving save!':'Saved'):'Missed'}. Shot ${shots+1} of 5 next.`);if(shots>=5){state='end';X.track('Hockey Finished',{level:lvl,saves,view:G3?'3d':'flat'});if(saves>=3)setTimeout(()=>X.found('hockey'),600)}};
function loop(t){if(!$('rink').open)return;const dt=Math.min(32,t-lt||16);lt=t;clock+=dt;const x=cv.getContext('2d'),d=cv.width/W,g=GW(),gy=H*.87,L=LV[lvl],kw=W*.1*L.keep,R=W*.026;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);x.lineCap=x.lineJoin='round';
  let step=clamp(clamp(want,W/2-g/2,W/2+g/2)-k,-W*.0018*dt,W*.0018*dt);if(leap>0){leap-=dt/620;const fly=leap>.55;step=fly?ldir*W*.0046*dt:0;if(leap<=0)want=k}if(Math.abs(step)>.01&&leap<=0)face=Math.sign(step);k=clamp(k+step,W/2-g/2-kw,W/2+g/2+kw);dive+=((step/dt)*400/W-dive)*.2;
  if(state==='wait'&&clock>(shots?800:1300))ready();
  if(state==='wind'&&clock>L.wind){state='fly';q=0;ms=L.ms*(1-shots*.05)*(high?1.12:.9);X.note(.3)}
  if(state==='fly'){q+=dt/ms;const s=spot(),prev=ball;ball=[s[0]+(tx-s[0])*q+Math.sin(Math.PI*Math.min(1,q))*bend,s[1]+(gy-s[1])*q];v=[(ball[0]-prev[0])/dt,(ball[1]-prev[1])/dt];
    if(ball[1]>=gy-kw*.75&&ball[1]<gy-kw*.1&&Math.abs(ball[0]-k)<kw*(leap>.3?1.75:1.15)+R){v=[v[0]+(ball[0]-k)*.004,-Math.abs(v[1])*.6];end(true)}else if(ball[1]>gy+kw*.45){v=[0,0];end(false)}}
  else if(state==='wait'&&shots){ball[0]+=v[0]*dt*.6;ball[1]+=v[1]*dt*.6}
  if(G3)G3.draw({W,H,k,kw,dive,ball,q,state,from,g,gy,sy:H*.14,R,t,wind:state==='wind'?Math.min(1,clock/L.wind):0,lean:state==='wind'?tell:0,saves,high,lunge:leap>0?ldir*Math.min(1,(1-leap)*3.2)*(leap<.25?leap*4:1):0});else{
  for(let i=0;i<8;i+=2){x.fillStyle='#ffffff0a';x.fillRect(0,i*H/8,W,H/8)}
  line(x,[[0,gy],[W,gy]],3,'#fff');x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.ellipse(W/2,gy,W*.49,H*.72,0,Math.PI,TAU);x.stroke();
  const bot=gy+H*.09;rr(x,W/2-g/2,gy,g,bot-gy,4,'#06142e66');for(let i=1;i<16;i++)line(x,[[W/2-g/2+g*i/16,gy],[W/2-g/2+g*i/16,bot]],1,'#ffffff55');line(x,[[W/2-g/2,gy],[W/2-g/2,bot],[W/2+g/2,bot],[W/2+g/2,gy]],5,'#fff');
  const sx=W/2+from,sy=H*.14,wind=state==='wind'?Math.min(1,clock/L.wind):0,lean=state==='wind'?tell:state==='fly'?Math.sign(tx-sx):0;
  x.fillStyle='#f8fbff';x.beginPath();x.arc(sx-W*.07+lean*wind*8,sy,W*.045,0,TAU);x.fill();x.fillStyle='#06142e';x.beginPath();x.arc(sx-W*.07+lean*wind*14,sy-H*.035,W*.028,0,TAU);x.fill();
  const hx=sx-R*1.3-wind*lean*18,hy=sy+H*.06-wind*H*.035+(state==='fly'?H*.012:0);line(x,[[sx-W*.07,sy],[hx,hy],[hx+R*.7,hy+R*.6],[hx+R*1.5,hy+R*.1]],7,'#06142e');
  x.save();x.translate(k,gy-kw*.45);x.rotate(leap>0?ldir*1.2*Math.min(1,(1-leap)*3.2):clamp(dive,-.35,.35));for(const s of[-1,1]){const o=s*kw*.5;rr(x,o-kw*.3,-kw*.1,kw*.6,kw*.9,kw*.16,'#e8c48a');rr(x,o-kw*.34,kw*.6,kw*.68,kw*.28,kw*.12,'#06142e')}
  rr(x,-kw*.66,-kw*.72,kw*1.32,kw*.86,kw*.3,'#f8fbff');line(x,[[-kw*.58,-kw*.48],[-kw*1.04,-kw*.02]],kw*.24,'#f8fbff');line(x,[[kw*.58,-kw*.48],[kw*1.04,-kw*.02]],kw*.24,'#f8fbff');line(x,[[kw*1.04,-kw*.02],[kw*1.2,-kw*.7],[kw*.98,-kw*.82]],6,'#06142e');
  x.fillStyle='#06142e';x.beginPath();x.arc(0,-kw*.94,kw*.38,0,TAU);x.fill();line(x,[[-kw*.24,-kw*1.02],[kw*.24,-kw*1.02]],2,'#e8c48a');x.restore();
  if(state!=='end'){x.fillStyle='#fff';x.beginPath();x.arc(ball[0],ball[1],R,0,TAU);x.fill();x.fillStyle='#b9cbe0';for(let i=0;i<5;i++){const a=i*TAU/5+ball[1]/18;x.beginPath();x.arc(ball[0]+Math.cos(a)*R*.55,ball[1]+Math.sin(a)*R*.55,R*.13,0,TAU);x.fill()}}}
  if(hit>0&&res.length){const ok=res[res.length-1],c=state==='end'?'#e8c48a':ok?'#8fd6c4':'#f2a7a0';if(!(state==='end'))hit-=dt/1100;const a=Math.min(1,Math.max(0,hit)*2.5);x.globalAlpha=a*.2;x.fillStyle=c;x.fillRect(0,0,W,H);x.globalAlpha=a;x.strokeStyle=c;x.lineWidth=8;x.strokeRect(4,4,W-8,H-8);x.font=`700 ${W*(ok&&dived&&state!=='end'?.105:.15)}px Geist,Arial`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.strokeStyle='#06142e';x.lineJoin='round';const m=state==='end'?`${saves} of 5`:ok?(dived?'Diving save!':'Saved'):'Missed';x.strokeText(m,W/2,H*.46);x.fillStyle=state==='end'?'#f8fbff':c;x.fillText(m,W/2,H*.46);x.globalAlpha=1}
  requestAnimationFrame(loop)}
}

/* ---------- 13. the page checks itself ---------- */
{
let errs=0,busy=false,nth=0,ran=false;addEventListener('error',()=>errs++);
const vis=e=>e.getClientRects().length>0,name=e=>(e.getAttribute('aria-label')||e.textContent||e.labels?.[0]?.textContent||'').trim(),lum=c=>{const a=[c.r,c.g,c.b].map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return a[0]*.2126+a[1]*.7152+a[2]*.0722},ratio=(a,b)=>{const x=lum(d3.rgb(a)),y=lum(d3.rgb(b));return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const root=document.documentElement.classList;
const frames=()=>new Promise(r=>{const a=[];let p=0;const f=t=>{p&&a.push(t-p);p=t;a.length<24?requestAnimationFrame(f):r(a.sort((x,y)=>x-y)[12])};requestAnimationFrame(f)});
const T=[['Links go somewhere',()=>{const l=[...document.querySelectorAll('a[href^="#"]')],b=l.filter(a=>!a.dataset.do&&!document.getElementById(a.hash.slice(1)));return[!b.length,b.length?`“${name(b[0])}” points to ${b[0].hash}`:`${l.length} links inside the page`]}],
 ['Every control has a name',()=>{const l=[...document.querySelectorAll('button,a,input,select,textarea')].filter(vis),b=l.filter(e=>!name(e));return[!b.length,b.length?`${b.length} without a name`:`${l.length} controls`]}],
 ['Text is readable',()=>{const G={impact:'#eef4fb',start:'#06142e',about:'#eef4fb',career:'#0e2b60',method:'#0a2350',words:'#0a2350'};let lo=99;for(const k in G)document.querySelectorAll(`#${k} p,#${k} h2,#${k} li,#${k} h3`).forEach(e=>{if(!vis(e)||e.closest('.pcard,.chk,button,.off'))return;lo=Math.min(lo,ratio(getComputedStyle(e).color,G[k]))});return[lo>=4.5,`Lowest contrast ${lo.toFixed(1)}, needs 4.5`]}],
 ['Nothing leaves the screen',()=>{const l=[...document.querySelectorAll('.wrap>.glass,.svc .pick,.sys,.cons,.ab>*')].filter(vis),b=l.filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+2||r.left<-2});return[!b.length,b.length?`${b.length} panel is escaping`:`${l.length} panels in place`]}],
 ['Big enough to tap',()=>{const l=[...document.querySelectorAll('button,.btn')].filter(vis),lo=Math.min(...l.map(e=>e.offsetHeight));return[lo>=44,`Smallest is ${lo} px, needs 44`]}],
 ['The registry is closed',()=>{const k=new Set(['LINE_4','LINE_9']),b=[...$('rows').children].filter(e=>!k.has(e.dataset.k));return[!b.length,b.length?`${b[0].dataset.k} is not allowed in`:'Only known rows']}],
 ['It runs smoothly',async()=>{let f=document.hidden?16:await frames();if(f>=36&&!root.contains('lite')){root.add('lite');await wait(200);f=await frames()}const lite=root.contains('lite');return[f<36||lite,`${Math.round(1000/f)} frames a second${lite?', light effects on':''}`]}],
 ['No script errors',()=>[!errs,errs?`${errs} since you arrived`:'None since you arrived']]];
$('chkL').innerHTML=T.map(t=>`<li>${t[0]}<small>Waiting</small></li>`).join('');const L=[...$('chkL').children],wait=ms=>new Promise(r=>setTimeout(r,still?0:ms));
async function run(){L.forEach(l=>{l.className='';l.lastChild.textContent='Checking'});let bad=0;for(let i=0;i<T.length;i++){const[ok,msg]=await T[i][1]();L[i].className=ok?'ok':'no';L[i].lastChild.textContent=msg;ok||bad++;await wait(70)}return bad}
const R=[['a panel fell off its contract',()=>document.querySelector('.lp').classList.add('fell'),()=>document.querySelector('.lp').classList.remove('fell')],
 ['the text lost its contrast',()=>document.querySelector('.steps').classList.add('dim'),()=>document.querySelector('.steps').classList.remove('dim')],
 ['an intruder joined the registry',()=>{const b=$('rows').firstChild.cloneNode();b.dataset.k=b.textContent='LINE_13';$('rows').append(b)},()=>$('rows').querySelector('[data-k=LINE_13]')?.remove()],
 ['a button lost its name',()=>{const b=document.querySelector('.nav .cta');b.dataset.t=b.textContent;b.textContent='';b.style.width='110px'},()=>{const b=document.querySelector('.nav .cta');b.textContent=b.dataset.t;b.style.width=''}],
 ['a link points nowhere',()=>{const a=document.querySelector('.nav a[href="#writing"]');a.setAttribute('href','#nowhere')},()=>document.querySelectorAll('a[href="#nowhere"]').forEach(a=>a.setAttribute('href','#writing'))]];
const say=t=>$('chkT').textContent=t,lock=v=>{busy=v;$('brk').setAttribute('aria-disabled',v);$('run').setAttribute('aria-disabled',v)};
const check=async()=>{if(busy)return;lock(true);say('Checking.');const b=await run();say(b?`${b} of 8 need attention.`:'8 of 8 pass.');lock(false)};
$('run').onclick=check;$('brk').onclick=async()=>{if(busy)return;lock(true);const r=R[nth++%R.length],t0=performance.now();r[1]();say(`Broken: ${r[0]}.`);await wait(1100);const b=await run();say(b?'Caught it. Healing.':'Healing.');await wait(1300);r[2]();await wait(800);const c=await run();say(c?`${c} of 8 need attention.`:`Healed in ${((performance.now()-t0)/1000).toFixed(1)} seconds. 8 of 8 pass.`);lock(false);X.found('rule')};
const eye=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!ran){ran=true;check()}},{threshold:.4});eye.observe($('chk'));
// first look, soon after arrival: a slow device gets the light effects straight away
setTimeout(async()=>{if(!document.hidden&&!still&&await frames()>=36)root.add('lite')},4200);
}
console.log('%cYou read the console. We would get on.','font:600 20px Georgia;color:#0a2350','\nPress Ctrl or Cmd + K for search. Eight quests are hidden on the page.\ntom.f.loughlin@gmail.com');
});

/* ---------- 14. measurement: one queue, no cookies, no stored id. Nothing leaves the page until SITE.mixpanelToken is set ---------- */
later(()=>{
const Q=[],log=[],id=(crypto.randomUUID?.()||Math.random().toString(36).slice(2)+Date.now()),quiet=navigator.globalPrivacyControl===true,live=()=>SITE.mixpanelToken&&!quiet;let n=0,tm=0;
const ua=navigator.userAgent,base={visitor:navigator.webdriver?'automated browser':'human',device:innerWidth<=600?'phone':innerWidth<=1024?'tablet':'desktop',path:location.pathname,$browser:/Edg\//.test(ua)?'Edge':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'Other',$os:/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iOS':/Mac/.test(ua)?'Mac':/Win/.test(ua)?'Windows':/Linux/.test(ua)?'Linux':'Other'};
// one shared pair of fields, so one chart can rank everything people looked at
const ITEM={'Section Viewed':['section','section'],'Job Opened':['job','company'],'Case Study Viewed':['case study','case'],'Case Study Read':['case study link','destination'],'Recommendation Viewed':['recommendation','person'],'Service Selected':['service','service'],'Case Demo Used':['demo','demo'],'Extra Opened':['extra','extra'],'Search Result Chosen':['search result','result'],'Outbound Link Clicked':['link','destination'],'Skill Filtered':['skill','skill']};
const send=()=>{clearTimeout(tm);tm=0;if(!Q.length||!live())return;const b=Q.splice(0,50);fetch(SITE.mixpanelHost+'/track?ip=0',{method:'POST',keepalive:true,headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(JSON.stringify(b))}).catch(()=>{});if(Q.length)send()};
// things that change as you scroll past count only if you stay two seconds
const SLOW={'Recommendation Viewed':1,'Case Study Viewed':1},hold={};
X.track=(event,p={},stayed)=>{if(SLOW[event]&&!stayed){clearTimeout(hold[event]);hold[event]=setTimeout(()=>X.track(event,p,1),2000);return}const it=ITEM[event],e={event,properties:{...base,...p,...(it?{item_type:it[0],item:String(p[it[1]])}:{}),place:X.place||'unknown',language:$('lg').value,...(/^[A-Z]{2}$/.test(X.here||'')?{visitor_country:X.here,mp_country_code:X.here}:{})}};log.push(e);if(log.length>300)log.shift();if(SITE.debug)console.info('[event]',event,e.properties);if(!live())return;Q.push({event,properties:{token:SITE.mixpanelToken,distinct_id:'$device:'+id,time:Date.now(),$insert_id:`${id.slice(0,18)}-${++n}`,...e.properties}});if(Q.length>=20)send();else tm||=setTimeout(send,5000)};
window.siteEvents=()=>log.map(e=>e);
const T=X.track,txt=e=>(X.en&&document.documentElement.lang!=='en'?X.en(e):e.getAttribute('aria-label')||e.textContent).trim().replace(/\s+/g,' ').slice(0,60),sec=e=>e.closest('section,footer,header,dialog')?.id||'page',once=(k,f)=>{const s=once.s||=new Set();if(!s.has(k)){s.add(k);f()}};
const ref=(()=>{try{return document.referrer?new URL(document.referrer).hostname:'direct'}catch{return'unknown'}})(),utm=Object.fromEntries([...new URLSearchParams(location.search)].filter(([k])=>/^utm_(source|medium|campaign|content|term)$/.test(k)).map(([k,v])=>[k,v.slice(0,80)]));
T('Page Viewed',{referrer:ref,...utm,reduced_motion:still,browser_language:navigator.language});
// clicks, named by what they do
addEventListener('click',e=>{const a=e.target.closest?.('a,button,summary');if(!a||!e.isTrusted)return;const h=a.getAttribute('href')||'',i=a.id;
  if(/^mailto:/.test(h)||/^tel:/.test(h))T('Contact Link Clicked',{method:h.split(':')[0]==='tel'?'phone':'email',section:sec(a)});
  else if(/^https?:/.test(h))T(h.includes('/case-studies/')?'Case Study Read':'Outbound Link Clicked',{destination:new URL(h).hostname+new URL(h).pathname,section:sec(a)});
  else if(h==='#contact'||i==='goWork')T('Call To Action Clicked',{label:txt(a),section:sec(a)});
  else if(h[0]==='#'&&a.closest('nav,.nav'))T('Navigation Used',{target:h.slice(1),from:sec(a)});
  else if(/^p[0-3]$/.test(i))T('Service Selected',{service:txt(a)});
  else if(['bf','af'].includes(i))T('Service Diagram Compared',{state:txt(a)});
  else if(['dotsB','storesB','rxB'].includes(i))T('Case Demo Used',{demo:i==='dotsB'?'industrial':i==='storesB'?'retail':'healthcare'});
  else if(/^r[0-5]$/.test(i)&&a.getAttribute('aria-expanded')==='true')T('Job Opened',{company:a.querySelector('b').textContent});
  else if(a.dataset.k&&a.closest('#sk')&&a.getAttribute('aria-pressed')==='true')T('Skill Filtered',{skill:txt(a)});
  else if(i==='qF'&&a.getAttribute('aria-pressed')==='true')T('Recommendation Read In Full',{person:$('qBy').querySelector('b').textContent});
  else if(i==='find')T('Search Opened');else if(a.dataset.do)T('Extra Opened',{extra:a.dataset.do,section:sec(a)});else if(i==='brk')T('Self Check Broken');else if(a.closest('#ask'))T('Registry Demo Used',{line:txt(a)})});
$('cc').addEventListener('change',e=>T('Place Changed',{to:e.target.value==='default'?'my place':e.target.value}));$('now').addEventListener('click',()=>T('Sky Time Reset'));$('lvl').addEventListener('click',e=>e.target.dataset.l&&T('Hockey Level Chosen',{level:e.target.dataset.l}));$('lg').addEventListener('change',()=>T('Language Changed'));{let tm=0;$('hour').addEventListener('change',e=>{clearTimeout(tm);const h=Math.floor(e.target.value/60);tm=setTimeout(()=>T('Sky Time Changed',{hour:h}),900)})}
// the contact form: that it was used, never what was written
$('f').addEventListener('focusin',()=>once('form',()=>T('Contact Form Started')));$('f').addEventListener('submit',()=>T('Contact Email Written',{has_company:!!$('fc').value,timing:$('ft').value||'not given',budget:$('fb').value||'not given'}));$('open').addEventListener('click',()=>T('Contact Email Opened'));$('copy').addEventListener('click',()=>T('Contact Email Copied'));
let cur=null,held=null,t0=0;const leave=()=>{if(cur){const s=Math.round((performance.now()-t0)/1000);if(s>=3)T('Section Read',{section:cur,seconds:Math.min(s,900)})}cur=null};
document.addEventListener('visibilitychange',()=>{if(document.hidden){held=cur;leave()}else if(held){cur=held;t0=performance.now()}});
const seen=[],io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.target.id!==cur){leave();cur=e.target.id;t0=performance.now()}if(e.isIntersecting&&!seen.includes(e.target.id)){seen.push(e.target.id);T('Section Viewed',{section:e.target.id,order:seen.length})}}),{rootMargin:'-45% 0px -45% 0px'});document.querySelectorAll('#main section,footer#contact').forEach(e=>io.observe(e));
let deep=0,mq=0;addEventListener('scroll',()=>{mq||=requestAnimationFrame(()=>{mq=0;deep=Math.max(deep,(scrollY+innerHeight)/document.documentElement.scrollHeight)})},{passive:true});
const bye=()=>{for(const k in hold)clearTimeout(hold[k]);leave();once('bye',()=>T('Page Left',{seconds:Math.round(performance.now()/1000),scrolled_percent:Math.round(deep*100),sections_seen:seen.length}));send()};addEventListener('pagehide',bye);document.addEventListener('visibilitychange',()=>document.hidden&&send());
addEventListener('error',e=>once('err'+e.lineno,()=>T('Script Error',{message:String(e.message).slice(0,120),line:e.lineno})));
addEventListener('load',()=>setTimeout(()=>{const g=performance.getEntriesByType('navigation')[0],f=performance.getEntriesByName('first-contentful-paint')[0];T('Page Speed',{ready_ms:Math.round(g?.domContentLoadedEventEnd||0),first_paint_ms:Math.round(f?.startTime||0)})},1500));
// a browser that says it is automated. Agents that only fetch the page are caught on the server, see agent-visit.js
if(navigator.webdriver){T('Agent Visit',{signal:'webdriver'});if(SITE.agentEndpoint)fetch(SITE.agentEndpoint+'?source=page',{method:'POST',keepalive:true}).catch(()=>{})}
if(SITE.agentEndpoint){$('agHi').hidden=false;$('agUrl').textContent=new URL(SITE.agentEndpoint,location.href).href+'?agent=your-name'}
});

/* ---------- numbers count up once ---------- */
later(()=>{
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);if(still)return;const el=e.target,v=+el.dataset.v,dp=String(el.dataset.v).includes('.')?1:0,end=el.textContent,t0=performance.now();
  const f=t=>{const k=Math.min(1,(t-t0)/1100);el.textContent=k<1?el.dataset.p+(v*(1-(1-k)**3)).toLocaleString('en-GB',{minimumFractionDigits:dp,maximumFractionDigits:dp})+el.dataset.u:end;k<1&&requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.8});
document.querySelectorAll('.nums .n').forEach(n=>io.observe(n));
});

/* ---------- header: solid once scrolled, matches the section beneath, hides while you read down ---------- */
{
const n=$('nav');let last=0,tick=0;const run=()=>{tick=0;const y=scrollY;n.classList.toggle('solid',y>30);const h=document.querySelector('.hero h1').getBoundingClientRect();n.classList.toggle('named',h.bottom<50);if(Math.abs(y-last)>8){n.classList.toggle('away',y>last&&y>400&&!$('menu').open);last=y}
  const light=[...document.querySelectorAll('.light')].some(e=>{const r=e.getBoundingClientRect();return r.top<=40&&r.bottom>40});n.classList.toggle('lt',light&&y>30);const w=$('deck').getBoundingClientRect();if(w.top<=2&&w.bottom>=innerHeight-2&&!$('menu').open)n.classList.add('away')};
addEventListener('scroll',()=>{tick||=requestAnimationFrame(run)},{passive:true});run();
}

/* ---------- contact ---------- */
$('f').addEventListener('submit',e=>{e.preventDefault();const v=i=>$(i).value.trim(),sub=`Project enquiry from ${v('fc')||v('fn')}`,b=[`Hi Tom,`,'',v('fm'),'',v('ft')&&`Timing: ${v('ft')}`,v('fb')&&`Budget: ${v('fb')}`,'',v('fn'),v('fc')].filter((s,i,a)=>s||(i&&a[i-1])).join('\n');
  $('mail').textContent=`To: tom.f.loughlin@gmail.com\nSubject: ${sub}\n\n${b}`;$('mail').hidden=$('mailb').hidden=false;$('open').href=`mailto:tom.f.loughlin@gmail.com?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(b)}`;$('copy').textContent='Copy the text'});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('mail').textContent);$('copy').textContent='Copied'}catch{$('copy').textContent='Select the text above to copy it'}};
{let on=0;const pump=()=>{const f=LQ.shift();if(!f)return;try{f()}catch(e){setTimeout(()=>{throw e})}setTimeout(pump,0)},go=()=>{on++||pump()};requestAnimationFrame(()=>setTimeout(go,0));setTimeout(go,900)}
self.TL={$,X};
}
{const demo=location.search.includes('chat-demo')||!!self.claude?.use,on=SITE.chatEndpoint||demo;if(on){
const{$,X}=self.TL,still=matchMedia('(prefers-reduced-motion:reduce)').matches,ask=$('tqB'),box=$('tq'),list=$('tqL'),inp=$('tqI'),btn=$('tqG'),sug=$('tqS'),talk=[],saved=!!SITE.chatSaved&&navigator.globalPrivacyControl!==true;if(saved)$('tqN').textContent='Questions and answers are saved for 30 days to improve this site. Please don’t share private details. Answers come from Tom’s public facts and can be wrong.';let busy=false,opened=false;ask.hidden=false;
const add=(cls,text)=>{const li=document.createElement('li');li.className=cls;li.textContent=text;list.append(li);list.scrollTop=list.scrollHeight;return li};
const open=()=>{box.hidden=false;ask.hidden=true;requestAnimationFrame(()=>box.classList.remove('in'));if(!opened){opened=true;add('a','Hi. Ask me about Tom’s work, his services, or how to reach him.')}X.track('Chat Opened');inp.focus({preventScroll:true})};
const close=()=>{box.classList.add('in');box.hidden=true;ask.hidden=false;ask.focus({preventScroll:true})};
const type=(li,text)=>new Promise(done=>{if(still){li.textContent=text;return done()}const w=text.split(/(\s+)/);let i=0;const t=setInterval(()=>{li.textContent+=w[i++]||'';list.scrollTop=list.scrollHeight;if(i>=w.length){clearInterval(t);done()}},22)});
const send=async(text,suggested)=>{text=text.trim().slice(0,500);if(!text||busy)return;busy=true;btn.disabled=true;sug.hidden=true;add('u',text);talk.push({role:'user',content:text});X.track('Chat Question Sent',{turn:talk.filter(m=>m.role==='user').length,suggested:!!suggested});
  const li=add('a w',''),t0=performance.now();let reply='',err='';
  try{if(demo&&!SITE.chatEndpoint){const ai=await Promise.resolve(self.claude?.use?.('sample')).catch(()=>null);
      if(!ai){await new Promise(r=>setTimeout(r,700));reply='This is the example version. On the live site an AI answers here, from Tom’s public facts.'}
      else{const facts=await fetch('llms.txt').then(r=>r.ok?r.text():'').catch(()=>''),out=await ai.json(`You are the assistant on the site of Tom Loughlin, a UI systems architect. Use only the facts below. If they do not cover the question, say you do not know and point to the contact form. You are an AI, not Tom. Never promise prices or dates. Decline anything not about Tom or his work. At most 90 words, plain text.

FACTS
${facts.slice(0,6000)}

CONVERSATION
${talk.slice(-7).map(m=>m.role+': '+m.content).join('\n')}

Reply with JSON only: {"reply":"..."}`,{modelTier:'default'});reply=String(out?.reply||'').slice(0,1200)}}
    else{const r=await fetch(SITE.chatEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:talk.slice(-7),notice:saved,automated:navigator.webdriver===true})}),d=await r.json().catch(()=>({}));reply=d.reply||'';err=d.error||(r.ok?'':'The assistant could not answer. Please use the contact form.')}}
  catch{err='No connection. Please try again.'}
  li.classList.remove('w');if(reply){talk.push({role:'assistant',content:reply});await type(li,reply)}else{li.className='e';li.textContent=err||'No answer came back. Please use the contact form.';talk.pop()}
  X.track('Chat Answered',{ok:!!reply,seconds:Math.round((performance.now()-t0)/100)/10});busy=false;btn.disabled=false;inp.focus({preventScroll:true})};
ask.onclick=open;$('tqX').onclick=close;box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
$('tqF').onsubmit=e=>{e.preventDefault();const v=inp.value;inp.value='';send(v)};sug.onclick=e=>{const b=e.target.closest('button');if(b)send(b.textContent,true)};
}}
})();
