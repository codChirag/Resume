'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const menu = $('button.menu');
const nav = $('#nav');
const fileLinks = $$('.files a');
const projects = $$('.project');
const projectIDs = projects.map(el => el.id);

function toggleNav(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.addEventListener('click',() => toggleNav(!nav.classList.contains('open')));
document.addEventListener('click',event => {
  if (!menu.contains(event.target)) toggleNav(false);
});
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    menu.focus();
  }
});

// Keep all projects in the document for navigation without JavaScript.
// Hashes select a project and preserve browser back/forward navigation.
function showProject(id) {
  if (!projectIDs.includes(id)) return;
  projects.forEach(project => { project.hidden = project.id !== id; });
  fileLinks.forEach(link => {
    if (link.hash === '#'+id) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  });
}
function followHash() {
  const id = location.hash.slice(1);
  if (!projectIDs.includes(id)) return;
  showProject(id);
  const section = $('#projects');
  const top = section.getBoundingClientRect().top;
  if (top < -120 || top > 130) section.scrollIntoView({block:'start'});
}
showProject(projectIDs.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'querydeck');
document.addEventListener('click',event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
  const id = link.hash.slice(1);
  if (!projectIDs.includes(id)) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  showProject(id);
  if (!link.closest('.files')) $('#projects').scrollIntoView({block:'start'});
  else if (innerWidth < 861 && $('.explorer').getBoundingClientRect().top > innerHeight*.28) {
    $('.explorer').scrollIntoView({block:'start'});
  }
});
window.addEventListener('hashchange',followHash);
if (projectIDs.includes(location.hash.slice(1))) {
  window.addEventListener('load',() => {
    $('#projects').scrollIntoView({block:'start',behavior:'instant'});
  },{once:true});
}

const navItems = $$('#nav a');
const sections = navItems.map(link => $(link.hash));
function updateNav() {
  let current = -1;
  sections.forEach((s,i) => {
    if(s.getBoundingClientRect().top < innerHeight*.38) current = i;
  });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight-5) current = sections.length-1;
  navItems.forEach((link,i) => link.classList.toggle('active',i===current));
}
addEventListener('scroll',updateNav,{passive:true});
addEventListener('resize',updateNav);
updateNav();

const samples = [
  ['SQL', $('#question').textContent, $('#answer').textContent],
  ['PySpark', 'A single join key accounts for 40% of your events. Why might one task run much longer than the others?',
    'Rows with the same key can land in a single shuffle partition. Compare task sizes in the Spark UI. Try adaptive skew handling, a broadcast join if the smaller input fits, or salting the hot key. Recheck counts and totals.'],
  ['Python', 'Why would you use a generator to process a file that is larger than RAM?',
    'A generator yields one record at a time. Process each record or a bounded batch, then release it. Wrapping the generator in list() would load all of its results back into memory.']
];
let quizIndex = 0;
$('#next').hidden = false;
$('#next').addEventListener('click',() => {
  quizIndex = (quizIndex+1)%samples.length;
  const [tag,question,answer] = samples[quizIndex];
  $('#solution').open = false;
  $('#quiz-tag').textContent = tag;
  $('#quiz-count').textContent = 'Sample '+(quizIndex+1)+' of '+samples.length;
  $('#question').textContent = question;
  $('#answer').textContent = answer;
});

let hideMessage;
async function copyText(source,confirmation) {
  const notice = $('#notify');
  try {
    await navigator.clipboard.writeText(source.textContent);
    notice.textContent = confirmation;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(source);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notice.textContent = 'Text selected. Use the copy command on your device.';
  }
  notice.classList.add('show');
  clearTimeout(hideMessage);
  hideMessage = setTimeout(() => notice.classList.remove('show'),2300);
}
$('#copy-email').addEventListener('click',() => copyText($('.email a'),'Email address copied'));
$('#copy-code').addEventListener('click',() => copyText($('#sample-code'),'PySpark code copied'));

const stars = $('.stars');
let seed = 8221;
function random() {
  seed = (seed*16807)%2147483647;
  return seed/2147483647;
}
for (let i=0; i<195; i++) {
  const dot = document.createElement('i');
  dot.style.cssText='left:'+100*random()+'%;top:'+100*random()+'%;opacity:'+(random()*.72+.1)+';transform:scale('+(random()*.95+.43)+');color:'+(i%3?'#6ae7ff':'#b5a8ff');
  stars.appendChild(dot);
}

// A trefoil tube sampled along a moving frame. Each particle belongs to a
// strand, so packets follow the tube instead of drifting across its surface.
function buildField(columns, rows) {
  const tau = 2 * Math.PI;
  const sin = Math.sin, cos = Math.cos;
  const points = new Float32Array(columns * rows * 4);
  const normalize = v => {
    const r = Math.hypot(...v);
    return v.map(n => n/r);
  };
  const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
  for (let i=0; i<columns; i++) {
    const u = tau * i / columns;
    const pos = [sin(u)+2*sin(2*u), cos(u)-2*cos(2*u), -1.25*sin(3*u)];
    const tangent = normalize([cos(u)+4*cos(2*u), -sin(u)+4*sin(2*u), -3.75*cos(3*u)]);
    const normal = normalize(cross(tangent,[0,0,1]));
    const binormal = cross(normal,tangent);
    const width = .68 + .206*sin(3*u+.8) + .082*cos(5*u);
    for (let j=0;j<rows;j++) {
      const v = j*tau/rows + u*2 + .38*sin(3*u);
      const s = sin(v), c = cos(v);
      const r = width * (1 + .075*sin(v*4+u*3) + .045*cos(v*6-u*2));
      const t = (j*columns+i)*4;
      const x = pos[0]+r*(normal[0]*c+binormal[0]*s);
      const y = pos[1]+r*(normal[1]*c+binormal[1]*s);
      const z = pos[2]+r*(normal[2]*c+binormal[2]*s);
      const a = -.566;
      points[t]=x*cos(a)-y*sin(a);
      points[t+1]=x*sin(a)+y*cos(a);
      points[t+2]=z;
      points[t+3]=.47+.35*Math.pow(cos(4*v-3*u),2)+.18*cos(2*v+3*u);
    }
  }
  return points;
}

function paintField(ctx, width, height, points, columns, rows, time, dx, dy) {
  const cos = Math.cos, sin = Math.sin;
  const ax = -.33+.135*sin(time*.28)+dy*.22;
  const ay = .23+.13*sin(time*.23)+dx*.25;
  const az = -.03+.07*cos(time*.21);
  const sx=sin(ax),cx=cos(ax),sy=sin(ay),cy=cos(ay),sz=sin(az),cz=cos(az);
  const scale = Math.min(width/8.5, height/7.55);
  const x0=width*.47, y0=height*.49;
  const particle = Math.max(.86,scale*.021);
  const stops = ['#5bffc8','#49ffca','#20ffc7','#25ffda','#22ffe6','#17dafd','#0acbec','#17a5ff','#2778ff','#4255ff','#6943ff','#9153ff','#bc6fff'];
  const stride=columns*4;
  ctx.clearRect(0,0,width,height);
  ctx.globalCompositeOperation='lighter';
  for (let j=0;j<rows;j++) {
    const packet = ((time*(.035+.012*sin(j*17))+.5+.5*cos(j*23))%1)*columns;
    for(let i=0; i<columns; i++) {
      const idx = j*stride+4*i;
      const x=points[idx], y=points[idx+1], z=points[idx+2];
      const b = cy*x+sy*z, a = cy*z-sy*x;
      const h = cx*y-sx*a, depth = sx*y+cx*a;
      const zoom = scale*13/(13-depth);
      const px = (cz*b-sz*h)*zoom;
      const py = (sz*b+cz*h)*zoom*.90;
      const ci = Math.max(0,Math.min(12,Math.floor(5.85+(px*.83+py*.68)/scale*2.25)));
      const front = Math.max(.12,.59+depth*.245);
      const d = Math.abs(i-packet);
      const glow = j%7===0 ? Math.max(0,1-Math.min(d,columns-d)/24) : 0;
      const alpha = Math.min(1,(.24+.70*front)*points[idx+3]+glow*.74);
      const size = particle*(.55+.62*front+glow);
      ctx.fillStyle = glow>.94 ? '#d2fffa' : stops[ci];
      ctx.globalAlpha=alpha;
      ctx.fillRect(px+x0,py+y0,size,size);
    }
  }
  ctx.globalAlpha=1;
  ctx.globalCompositeOperation='source-over';
}

// Draw the same parametric field with one GPU draw call on WebGL 2 devices.
function gpuRenderer(gl,points,columns) {
  const vertex = `#version 300 es
  precision highp float;
  in vec4 coord;
  uniform vec2 screen;
  uniform vec2 cursor;
  uniform float tick;
  uniform int columns;
  out vec4 ink;
  void main(){
    float ax=-.33+.135*sin(tick*.28)+cursor.y*.22;
    float ay=.23+.13*sin(tick*.23)+cursor.x*.25;
    float az=-.03+.07*cos(tick*.21);
    float x=cos(ay)*coord.x+sin(ay)*coord.z;
    float z=cos(ay)*coord.z-sin(ay)*coord.x;
    float y=cos(ax)*coord.y-sin(ax)*z;
    float depth=sin(ax)*coord.y+cos(ax)*z;
    float scale=min(screen.x/8.5,screen.y/7.55);
    vec2 p=vec2(cos(az)*x-sin(az)*y, .9*(sin(az)*x+cos(az)*y))*13./(13.-depth);
    vec2 pos=vec2(.47,.49)+p*scale/screen;
    gl_Position=vec4((pos*2.-1.)*vec2(1.,-1.),0.,1.);
    int j=gl_VertexID/columns;
    float head=fract(tick*(.035+.012*sin(float(j)*17.))+.5+.5*cos(float(j)*23.));
    float d=abs(float(gl_VertexID%columns)/float(columns)-head);
    float pulse=j%7==0 ? max(0.,1.-min(d,1.-d)*20.) : 0.;
    float front=max(.12,.59+depth*.245);
    float radius=max(.93,scale*.021)*(.55+.62*front+pulse);
    gl_PointSize=max(1.4,radius*1.58);
    float t=clamp((5.85+dot(p,vec2(.83,.68))*2.25)/12.,0.,1.);
    vec3 hue=mix(vec3(.19,1.,.76),vec3(.07,.94,.98),smoothstep(.02,.44,t));
    hue=mix(hue,vec3(.12,.36,1.),smoothstep(.40,.73,t));
    hue=mix(hue,vec3(.68,.27,1.),smoothstep(.71,1.,t));
    hue=mix(hue,vec3(.86,1.,.99),smoothstep(.5,1.,pulse));
    float alpha=min(1.,(.24+.70*front)*coord.w+pulse*.74);
    ink=vec4(hue,alpha*min(1.,radius*1.1));
  }`;
  const fragment = `#version 300 es
  precision mediump float;
  in vec4 ink;
  out vec4 result;
  void main(){
    float a=ink.a*(1.-smoothstep(.22,.52,length(gl_PointCoord-.5)));
    result=vec4(a*ink.rgb,a);
  }`;
  const program = gl.createProgram();
  for (const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform = name => gl.getUniformLocation(program,name);
  const screen=uniform('screen'),cursor=uniform('cursor'),tick=uniform('tick');
  gl.uniform1i(uniform('columns'),columns);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
  const coord = gl.getAttribLocation(program,'coord');
  gl.enableVertexAttribArray(coord);
  gl.vertexAttribPointer(coord,4,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  return (w,h,t,x,y) => {
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(screen,w,h);
    gl.uniform2f(cursor,x,y);
    gl.uniform1f(tick,t);
    gl.drawArrays(gl.POINTS,0,points.length/4);
  };
}

function setupScene() {
  let canvas = $('#flow');
  const pause = $('#pause'), scene=$('#scene'), snippet=$('#snippet');
  const visualMode=$('#visual-mode'), codeMode=$('#code-mode');
  let draw, visible=true, paused=reduce.matches, last=0, elapsed=1.3;
  let frame, dx=0, dy=0, tx=0, ty=0, maxFPS=36;

  function useCanvas2D() {
    const next=canvas.cloneNode();
    canvas.replaceWith(next);
    canvas=next;
    const ctx=canvas.getContext('2d');
    if (!ctx) {setMode(true);visualMode.disabled=true;return;}
    const columns=392, rows=88, model=buildField(columns,rows);
    maxFPS=18;
    draw=(w,h,t,x,y)=>paintField(ctx,w,h,model,columns,rows,t,x,y);
    resize();
  }
  function paint() {
    if (draw && canvas.width && canvas.height) draw(canvas.width,canvas.height,elapsed,dx,dy);
  }
  function resize() {
    if(scene.hidden) return;
    const scale=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(canvas.clientWidth*scale);
    canvas.height=Math.round(canvas.clientHeight*scale);
    paint();
  }
  function animate(now) {
    if(now-last>=1000/maxFPS-1) {
      const dt=Math.min(.12,(now-last)/1000);
      last=now;
      elapsed+=dt;
      const ease=1-Math.exp(-dt*5);
      dx+=(tx-dx)*ease;
      dy+=(ty-dy)*ease;
      paint();
    }
    frame=requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const label=paused?'Play animation':'Pause animation';
    pause.setAttribute('aria-label',label);
    pause.title=label;
    pause.classList.toggle('stopped',paused);
    if(visible && !document.hidden && !paused && !scene.hidden) {
      last=performance.now();
      frame=requestAnimationFrame(animate);
    }
  }
  function setMode(code) {
    snippet.hidden=!code;
    scene.hidden=code;
    pause.hidden=code;
    codeMode.setAttribute('aria-pressed',String(code));
    visualMode.setAttribute('aria-pressed',String(!code));
    if(!code)resize();
    sync();
  }

  try {
    const gl=canvas.getContext('webgl2',{antialias:false,depth:false,alpha:true,premultipliedAlpha:true});
    if(!gl)throw new Error('WebGL 2 unavailable');
    draw=gpuRenderer(gl,buildField(480,108),480);
    canvas.addEventListener('webglcontextlost',useCanvas2D,{once:true});
  } catch {
    useCanvas2D();
  }
  $('.scene-controls').hidden=false;
  pause.addEventListener('click',()=>{paused=!paused;sync()});
  codeMode.addEventListener('click',()=>setMode(true));
  visualMode.addEventListener('click',()=>setMode(false));
  $('.visual').addEventListener('pointermove',event=>{
    if(paused||event.pointerType==='touch')return;
    const bounds=scene.getBoundingClientRect();
    if(!bounds.width||!bounds.height)return;
    tx=(event.clientX-bounds.left)/bounds.width-.5;
    ty=(event.clientY-bounds.top)/bounds.height-.5;
  });
  $('.visual').addEventListener('pointerleave',()=>{tx=ty=0});
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',()=>{paused=reduce.matches;sync()});
  new ResizeObserver(resize).observe(scene);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}).observe(scene);
  resize();
  sync();
}
setupScene();
