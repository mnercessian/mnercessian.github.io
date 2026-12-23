import{$t as e,B as t,C as n,Dt as r,R as i,U as a,Zt as o,a as s,dn as c,g as l,h as u,nt as d,sn as f,tt as p,u as m,v as h,vt as g,x as _,y as v,yt as y,z as b}from"./engine-Jng3ICjF.js";import{n as x,t as S}from"./block-B1eehssW.js";import{t as C}from"./image-DzIFIWHY.js";var w=.01,T=26*w,E=[.75,2.35,3.93];function D(e){let t=1+.045*(1+Math.cos(2*e-.4))+.018*Math.cos(3*e+1);for(let n of E){let r=Math.atan2(Math.sin(e-n),Math.cos(e-n))/.17;t+=.11*Math.exp(-(r**4))}return T*t}var O=6,k=e=>Array.from({length:e.length/2},(t,n)=>[e[n*2]*w,e[n*2+1]*w]);function A(e,t,{vessels:n,match:r}){let{mm:i,low:a,shape:[o,s]}=e.heights,c=new Int16Array(t,0,o*s);return{heightAt:(e,t)=>{let n=Math.min(o-1.001,Math.max(0,(e/w-a[0])/i)),r=Math.min(s-1.001,Math.max(0,(t/w-a[1])/i)),[l,u]=[Math.floor(n),Math.floor(r)],d=(e,t)=>c[(l+e)*s+u+t],[f,p]=[n-l,r-u];return((d(0,0)*(1-f)+d(1,0)*f)*(1-p)+(d(0,1)*(1-f)+d(1,1)*f)*p)/100*w},tumor:{points:Float32Array.from(new Int16Array(t,o*s*2,e.tumor.points*3),e=>e/100*w),faces:new Uint16Array(t.slice(o*s*2+e.tumor.points*6))},vessels:n.map(({p:e,r:t})=>({points:k(e),radii:t.map(e=>e*w)})),match:r.map(({seen:e,mri:t,r:n})=>({seen:k(e),mri:k(t),radius:n*w}))}}function j(e,t){return[.042+.014*Math.sin(t*7),-.036+.014*Math.cos(e*6),-.026-.008*Math.sin(e*5+t*4)]}function M(e){let t=l(e,.24,.32)*(1-l(e,.76,.85)),n=l(e,.58,.63),r=l(e,.66,.73);return{around:u(1,.5,t),veil:u(1,.2,t),veins:l(e,.02,.1)*u(u(.6,.2,l(e,.3,.38)),.5,n),tumor:l(e,.05,.13)*u(u(1,.32,l(e,.3,.38)),1,n),off:l(e,0,.14)*(1-.95*r),matching:n,matched:r}}var N=e=>e.filter(([e,t])=>Math.hypot(e,t)<D(Math.atan2(t,e))*.985);function P({seen:e,mri:t},n,r,i){let[a,o]=i?e[n]:t[n],[s,c,l]=j(a,o).map(e=>e*(i?.05:1));return[a-s,o-c,r(a,o)-l]}function F(e,t){let n=[],r=0;for(let t of e){for(let e=0;e<t.length-1;e++)for(let t=0;t<O;t++){let[i,a]=[r+e*O+t,r+e*O+(t+1)%O];n.push(i,a,i+O,a,a+O,i+O)}r+=t.length*O}let[i,a,o,s,l]=Array.from({length:5},()=>new c),u=new Float32Array(r*3),d=0;return e.forEach((e,n)=>{e.forEach((r,c)=>{i.set(...e[Math.max(0,c-1)]),a.set(...e[Math.min(e.length-1,c+1)]),o.subVectors(a,i).normalize(),s.set(-o.y,o.x,0).normalize(),l.crossVectors(o,s).normalize(),i.set(...r);let f=t(n,c);for(let e=0;e<O;e++){let t=e/O*Math.PI*2;for(let e of[`x`,`y`,`z`])u[d++]=i[e]+f*(Math.cos(t)*s[e]+Math.sin(t)*l[e])}})}),{index:n,positions:u}}var I=`#dfe7f0`,L=`
  precision highp sampler3D;
  uniform sampler3D block; uniform vec3 size; uniform float shown; uniform float stride; uniform float cut; uniform float grain; uniform float air;
  uniform float veil; uniform vec3 opening;
  in vec3 vAt; in vec3 vFrom; out vec4 light;
  float at(vec3 p) { vec3 q = p / size + 0.5; return textureLod(block, vec3(q.x, 1.0 - q.z, q.y), 0.0).r; }
  float brain(vec3 p) { return smoothstep(0.03, 0.10, at(p)); }
  void main() {
    vec3 way = normalize(vAt - vFrom);
    vec3 a = (-0.5 * size - vFrom) / way, b = (vec3(0.5 * size.xy, min(cut, 0.5 * size.z)) - vFrom) / way;
    vec3 near = min(a, b), far = max(a, b);
    float from = max(max(near.x, near.y), max(near.z, 0.0)), to = min(far.x, min(far.y, far.z));
    vec3 sum = vec3(0.0);
    float through = 1.0, shade = 1.0, thick = 0.75;
    bool met = false;
    for (int i = 0; i < 420; i++) {
      if (from > to || through < 0.02) break;
      vec3 p = vFrom + way * from;
      from += stride;
      float v = at(p);
      float solid = smoothstep(0.04, 0.11, v);
      if (solid < 0.004) continue;
      if (!met) {
        met = true;
        if (cut - p.z > 2.0 * grain) { // its outside: soft light, and a look a few millimetres in, where the folds show
          vec2 e = vec2(3.0 * grain, 0.0);
          vec3 slope = vec3(brain(p + e.xyy) - brain(p - e.xyy), brain(p + e.yxy) - brain(p - e.yxy), brain(p + e.yyx) - brain(p - e.yyx));
          float lit = 0.5 - 0.5 * dot(slope / (length(slope) + 0.02), normalize(vec3(-0.5, 0.6, 0.62)));
          shade = 0.22 + 0.78 * lit * lit;
          thick = 0.3;
        }
      }
      float tone = max(0.0, (v - air) / (1.0 - air));
      float kept = 1.0 - pow(1.0 - thick * solid, stride / 0.01);
      sum += through * kept * pow(tone, 2.4) * 1.15 * shade * vec3(0.96, 0.98, 1.0);
      through *= 1.0 - kept;
    }
    // Over the opening it is only a veil, so that the living surface shows through.
    vec2 above = (vFrom + way * (opening.z - vFrom.z) / way.z).xy - opening.xy;
    light = vec4(sum, 1.0 - through) * mix(veil, shown, smoothstep(0.29, 0.38, length(above)));
  }`;async function R({renderer:t,tier:n,assetBase:a,extra:o=null}){let{meta:s,block:l,extra:u}=await x({renderer:t,folder:`${a}medical/brain-${n}/`,extra:o}),f=new c(...s.size_mm.map(e=>e*w)),m=s.corner_mm.map((e,t)=>(e+s.size_mm[t]/2)*w),g=new i(...f),_=new e({glslVersion:p,side:1,transparent:!0,depthTest:!1,depthWrite:!1,premultipliedAlpha:!0,blending:1,uniforms:{block:{value:l.texture},size:{value:f},shown:{value:1},veil:{value:1},opening:{value:new c(-m[0],-m[1],.16-m[2])},cut:{value:10},air:{value:s.air},grain:{value:s.spacing_mm[0]*w},stride:{value:s.spacing_mm[0]*w*{high:.6,mid:.8,low:1}[n]}},vertexShader:S,fragmentShader:L}),y=new r(g,_),b=v(f.toArray(),`#4c5662`,.55),C=new d;for(let e of[y,b])e.position.set(...m),e.frustumCulled=!1,e.renderOrder=5,C.add(e);return C.userData={meta:s,extra:u,show({shown:e,veil:t=e,cut:n=10,framed:r=1}){C.visible=e>.002,_.uniforms.shown.value=e,_.uniforms.veil.value=t,_.uniforms.cut.value=n-m[2],h(b,e*r)},release(){l.dispose()}},C}async function z(e){let t=await R({...e,tier:`low`}).catch(()=>null);if(!t)return null;t.position.set(...n.tumor),t.scale.setScalar(_.neuro.unit);let{show:r}=t.userData;return t.userData.show=(e,t)=>r({shown:e,cut:t}),t}var B=async(e,t)=>{let n=new f(await C(e));return n.flipY=!1,t&&(n.colorSpace=o),n.minFilter=y,n.magFilter=g,n.anisotropy=8,n.needsUpdate=!0,n};function V(e,n,r,i=40,a=240){let o=[],s=[],c=[];for(let t=0;t<=i;t++)for(let l=0;l<=a;l++){let u=l/a*Math.PI*2,d=e+(n-e)*t/i,f=d*D(u);s.push(d);let[p,m]=[Math.cos(u)*f,Math.sin(u)*f];if(o.push(p,m,r(p,m,t/i)),t<i&&l<a){let e=t*(a+1)+l;c.push(e,e+a+1,e+1,e+1,e+a+1,e+a+2)}}let l=new t;return l.setAttribute(`position`,new b(new Float32Array(o),3)),l.setAttribute(`far`,new b(new Float32Array(s),1)),l.setIndex(c),l.computeVertexNormals(),l}var H={vertex:`
    in float far; out float vFar; out vec2 vPlace; out vec3 vNormal2;
    void main() {
      vFar = far;
      vPlace = position.xy; vNormal2 = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,fragment:`
    uniform sampler2D surface; uniform sampler2D labels; uniform float span; uniform float middle; uniform float shown; uniform float lamp;
    uniform float swept; uniform float thin; uniform float labeled; uniform float quiet; uniform float going; uniform vec3 accent;
    in float vFar; in vec2 vPlace; in vec3 vNormal2; out vec4 light;
    void main() {
      vec2 uv = vec2(vPlace.x, -vPlace.y) / span + vec2(0.5, middle);
      vec3 color = texture(surface, uv).rgb;
      vec2 inside = texture(labels, uv).rg; // small vessels, large veins: 1 on the middle line
      vec3 sum = color * (0.62 + 0.38 * max(0.0, normalize(vNormal2).z)); // the drawing brings its own light
      sum = mix(sum, vec3(dot(sum, vec3(0.3, 0.5, 0.2))) * 0.42, quiet);
      sum *= lamp * (1.0 - 0.72 * smoothstep(0.80, 1.0, vFar)); // the bone's shadow
      // The labels: every vessel, down to the small ones; then only the middle lines of the large veins.
      float line = vPlace.x + vPlace.y * 0.35;
      vec2 edge = max(fwidth(inside), vec2(0.03));
      float low = mix(0.10, 0.86, thin);
      float small = smoothstep(0.10 - edge.x, 0.10 + edge.x, inside.x) * (1.0 - thin);
      float large = smoothstep(low - edge.y, low + edge.y, inside.y);
      float vessel = max(small, large) * smoothstep(0.0, 0.006, swept - line);
      sum = mix(sum, accent * (0.80 + 0.25 * max(inside.x, inside.y)), vessel * labeled * 0.88);
      sum += accent * smoothstep(0.02, 0.0, abs(swept - line)) * labeled * going * 0.16;
      light = vec4(sum, 1.0) * shown;
    }`},U={vertex:`
    in float far; out float vFar; out vec3 vPlace; out vec3 vNormal2;
    void main() { vFar = far; vPlace = position; vNormal2 = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragment:`
    uniform float shown; uniform float fade; uniform float cutEdge;
    in float vFar; in vec3 vPlace; in vec3 vNormal2; out vec4 light;
    float hash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
    float noise(vec3 p) {
      vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      vec2 o = vec2(0.0, 1.0);
      return mix(mix(mix(hash(i), hash(i + o.yxx), f.x), mix(hash(i + o.xyx), hash(i + o.yyx), f.x), f.y),
                 mix(mix(hash(i + o.xxy), hash(i + o.yxy), f.x), mix(hash(i + o.xyy), hash(i + o.yyy), f.x), f.y), f.z);
    }
    void main() {
      vec3 n = normalize(gl_FrontFacing ? vNormal2 : -vNormal2);
      float lit = 0.20 + 0.80 * max(0.0, dot(n, normalize(vec3(-0.35, 0.55, 0.75))));
      float pores = noise(vPlace * 140.0) * 0.6 + noise(vPlace * 300.0) * 0.4;
      vec3 color = vec3(0.60, 0.565, 0.51) * (0.93 + 0.10 * noise(vPlace * 45.0) + 0.05 * pores);
      color = mix(color, vec3(0.47, 0.435, 0.395) * (0.72 + 0.42 * pores), cutEdge); // the spongy layer inside the bone
      float left = mix(1.0, smoothstep(1.34, 1.10, vFar), fade); // around it, the MRI takes over
      color *= mix(1.0, smoothstep(1.60, 0.98, vFar), fade);
      light = vec4(color * lit * 0.62, 1.0) * shown * left;
    }`},W={vertex:`out vec3 vPlace; void main() { vPlace = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragment:`
    uniform vec3 color; uniform float shown; uniform float fill; in vec3 vPlace; out vec4 light;
    void main() { // one line every 4 mm, as an outline is drawn on every few slices of the MRI
      float at = vPlace.z / 0.04;
      float away = abs(fract(at) - 0.5) / max(fwidth(at), 1e-4);
      light = vec4(color, 1.0) * shown * (fill + 0.9 * smoothstep(1.5, 0.5, away));
    }`},G=(t,n,r={})=>new e({glslVersion:p,transparent:!0,premultipliedAlpha:!0,vertexShader:t.vertex,fragmentShader:t.fragment,uniforms:n,...r});async function K({renderer:e,tier:n,assetBase:i}){let o=`${i}medical/brain-${n}/`,[c,l,u,f]=await Promise.all([R({renderer:e,tier:n,assetBase:i,extra:`shapes.bin`}),B(`${o}surface.webp`,!0),B(`${o}labels.webp`,!1),fetch(`${o}vessels.json`).then(e=>{if(!e.ok)throw Error(`${e.status} for vessels.json`);return e.json()})]),{meta:p,extra:h}=c.userData,g=A(p,h,f),{heightAt:_}=g,v=(e,t)=>{let n=0;for(let r=0;r<12;r++)n+=_(e+Math.cos(r*2.4)*.03*Math.sqrt(r),t+Math.sin(r*2.4)*.03*Math.sqrt(r));return n/12},[y,x]=[2.2*w,8.5*w];await m();let S=new r(V(0,1.01,_),G(H,{surface:{value:l},labels:{value:u},span:{value:p.surface.size_mm*w},middle:{value:p.surface.middle},going:{value:0},shown:{value:1},lamp:{value:1},swept:{value:-1},thin:{value:0},labeled:{value:0},quiet:{value:0},accent:{value:new a(s)}}));S.renderOrder=3;let C=(e,t,n)=>{let i=new r(e,G(U,{shown:{value:1},fade:{value:n},cutEdge:{value:t}},{side:2}));return i.renderOrder=4,i};await m();let T=e=>V(e,e+1e-4,(e,t,n)=>v(e,t)+y+(x-y)*n,4),E=new d;E.add(C(V(1,1.65,(e,t)=>v(e,t)+x,14),0,1),C(T(1),1,0)),await m();let O=new d,k=.985;O.add(C(V(0,k,(e,t)=>v(e,t)+y,10),0,0),C(T(k),1,0),C(V(0,k,(e,t)=>v(e,t)+x,20),0,0));for(let e of O.children)e.renderOrder=11;await m();let j=(e,n,r=null)=>{let{index:i,positions:a}=F(e,n),o=new t;return o.setAttribute(`position`,new b(a,3)),o.setIndex(i),r&&(o.morphAttributes.position=[new b(F(r,n).positions,3)]),o},{vessels:M,match:L}=g,z=M.filter(({points:e})=>e.every(([e,t])=>Math.hypot(e,t)>D(Math.atan2(t,e))*1.1)),K=j(z.map(({points:e})=>e.map(([e,t])=>[e,t,_(e,t)])),(e,t)=>z[e].radii[t]);await m();let q=L.map(e=>e.seen.map(([e,t])=>[e,t,_(e,t)])),J=[0,1].map(e=>L.map(t=>t.mri.map((n,r)=>P(t,r,_,e)))),Y={scanned:K,seen:q,planned:J,lines:j(q.map(N),()=>.35*w)};await m(),Y.mesh=j(J[0],e=>L[e].radius,J[1]),await m(),Y.meshLines=j(J[0],()=>.3*w,J[1]),await m();let X=new t;X.setAttribute(`position`,new b(g.tumor.points,3)),X.setIndex(new b(g.tumor.faces,1));let Z=new r(X,G(W,{color:{value:new a(I)},shown:{value:1},fill:{value:.035}},{side:2,depthTest:!1,depthWrite:!1}));Z.renderOrder=6;for(let e of[S,Z])e.frustumCulled=!1;let Q=(e,t)=>{e.visible=t>.002,e.traverse(({material:e})=>{e&&(e.uniforms.shown.value=t)})};return{...g,block:c,live:S,skull:E,lid:O,plan:Z,veins:Y,shine:Q,release(){c.userData.release(),l.dispose(),u.dispose()}}}export{N as a,j as i,K as n,M as o,T as r,z as t};