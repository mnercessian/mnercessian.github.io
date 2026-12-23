import{$t as e,At as t,B as n,Bt as r,Dt as i,Et as a,F as o,J as s,N as c,U as l,X as u,Xt as d,Zt as f,_ as p,ct as m,dn as h,i as g,in as _,it as v,m as y,nt as b,r as x,sn as S,u as C,un as w,z as T}from"./engine-Jng3ICjF.js";import{n as ee,o as E,r as D,u as te}from"./hiker-BAWMWxmg.js";import{t as O}from"./image-DzIFIWHY.js";var k=e=>Math.min(1,Math.max(0,e)),A=Math.PI/180;function ne(e,[t,n]){let r=new Float32Array(e.length/4),i=(n-t)/65535;for(let n=0;n<r.length;n++)r[n]=t+(e[n*4]*256+e[n*4+1])*i;return r}var j=[.36,.47],re=(e,t)=>{let n=k((j[1]-Math.max(Math.abs(e),Math.abs(t)))/(j[1]-j[0]));return n*n*(3-2*n)};function ie({n:e,heights:t},n,r){let i=k(((n+.5)*e-.5)/(e-1))*(e-1),a=k(((.5-r)*e-.5)/(e-1))*(e-1),[o,s]=[Math.min(e-2,Math.floor(i)),Math.min(e-2,Math.floor(a))],[c,l]=[i-o,a-s],u=s*e+o,d=t[u]+(t[u+1]-t[u])*c;return d+(t[u+e]+(t[u+e+1]-t[u+e])*c-d)*l}function ae({heading:e,base:t,rings:n}){let[r,i]=[Math.sin(e*A),Math.cos(e*A)];return{height(e,a){let o=e*i-a*r,s=-e*r-a*i,c=0,l=1;for(let e=0;e<n.length&&l>0;e++){let{size_m:t,center:r}=n[e],[i,a]=[(o-r[0])/t,(s-r[1])/t],u=e===n.length-1?l:l*re(i,a);u>0&&(c+=u*ie(n[e],i,a)),l-=u}return c-t}}}var M={time:{value:0}},oe=2.2,se=e=>{M.time.value=e},ce=`
  uniform float time;
  float dawnHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float dawnNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(dawnHash(i), dawnHash(i + vec2(1, 0)), f.x), mix(dawnHash(i + vec2(0, 1)), dawnHash(i + vec2(1, 1)), f.x), f.y);
  }
  /** Clear air in a direction: gold by the sun, rose and violet away from it, deep blue above. */
  vec3 clearSky(vec3 d, vec3 sun) {
    float up = max(d.y, 0.0);
    float side = 0.5 + 0.5 * dot(normalize(d.xz + 1e-5), normalize(sun.xz));
    vec3 low = mix(vec3(0.30, 0.27, 0.42), vec3(0.92, 0.43, 0.17), pow(side, 3.0));
    vec3 middle = mix(vec3(0.17, 0.24, 0.46), vec3(0.50, 0.40, 0.42), side * side);
    vec3 color = mix(low, middle, smoothstep(0.0, 0.2, up));
    color = mix(color, vec3(0.045, 0.11, 0.30), smoothstep(0.10, 0.75, up));
    float near = max(dot(d, sun), 0.0);
    return color + vec3(1.0, 0.50, 0.17) * (0.28 * pow(near, 8.0) + 0.55 * pow(near, 60.0));
  }`,le=`
  uniform vec3 sunDir;
  /** How much of a layer that thins with height lies between the eye and a point. */
  float layer(float from, float to, float far, float base, float thin) {
    float a = exp(-max(from - base, -thin) / thin), b = exp(-max(to - base, -thin) / thin);
    float rise = (to - from) / thin;
    return far * (abs(rise) < 0.01 ? a : abs(a - b) / abs(rise));
  }
  vec3 throughAir(vec3 color, vec3 world, vec3 eye) {
    vec3 ray = world - eye;
    float far = length(ray);
    vec3 d = ray / max(far, 1e-3);
    vec3 glow = clearSky(normalize(vec3(d.x, max(d.y, 0.02), d.z)), sunDir);
    float dust = layer(eye.y, world.y, far, 0.0, 900.0) * 0.000052;
    float toSun = pow(max(dot(d, sunDir), 0.0), 5.0);
    color = mix(color, mix(vec3(0.17, 0.26, 0.48), glow, 0.16 + 0.42 * toSun), 1.0 - exp(-dust));
    // Mist lies in the valley and drifts, thick in the hollows and torn along its top.
    vec2 at = world.xz / 620.0 + vec2(time * 0.004, -time * 0.0026);
    float torn = dawnNoise(at) * 0.6 + dawnNoise(at * 2.7 + 7.1) * 0.28 + dawnNoise(at * 7.3) * 0.12;
    float mist = layer(eye.y, world.y - 190.0 * (torn - 0.45), far, -235.0, 85.0) * 0.0036;
    vec3 lit = mix(vec3(0.34, 0.43, 0.62), glow, 0.10 + 0.50 * toSun) * (0.70 + 0.6 * torn);
    return mix(color, lit, (1.0 - exp(-mist)) * 0.94);
  }`;function N(e,t,{kind:n,uniforms:r={},vertex:i=[``,``],declare:a=``,color:o=``,normal:s=``,sway:l=0,leaf:u=!1}){let d=t.ringAt.value.length,f=e=>Array.from({length:d},(t,n)=>e(n)).join(`
`),p=e.name===`foliage`?e.onBeforeCompile:null;return e.customProgramCacheKey=()=>`dawn-${n}`,e.onBeforeCompile=e=>{p?.(e),Object.assign(e.uniforms,t,M,r),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vWorld;
uniform float time;
uniform vec3 stands;
${i[0]}`).replace(`#include <project_vertex>`,`
        ${i[1]}
        vec4 placed = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          placed = instanceMatrix * placed;
        #endif
        vWorld = (modelMatrix * placed).xyz + stands; // the place on the mountain, wherever that is now
        ${l?`transformed.xz += vec2(0.8, 0.35) * ${l.toFixed(3)} * transformed.y * transformed.y
          * (sin(time * 1.7 + vWorld.x * 0.9 + vWorld.z * 0.6) + 0.4 * sin(time * 4.3 + vWorld.x * 2.3));`:``}
        #include <project_vertex>`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec3 vWorld;
        uniform vec3 stands;
        #define eyeAt (cameraPosition + stands)
        uniform sampler2D lightMaps[${d}];
        uniform vec3 ringAt[${d}];
        uniform vec2 turn;
        ${ce}
        ${le}
        vec2 siteMap(vec2 p) { return vec2(p.x * turn.x - p.y * turn.y, -p.x * turn.y - p.y * turn.x); }
        vec3 lightAt(vec2 xz) {
          vec2 map = siteMap(xz);
          vec3 sum = vec3(0.0);
          float left = 1.0;
          ${f(e=>`{
            vec2 p = (map - ringAt[${e}].xy) / ringAt[${e}].z;
            float share = left * ${e===d-1?`1.0`:`(1.0 - smoothstep(${j[0]}, ${j[1]}, max(abs(p.x), abs(p.y))))`};
            sum += share * texture2D(lightMaps[${e}], clamp(vec2(p.x + 0.5, 0.5 - p.y), 0.001, 0.999)).rgb;
            left -= share;
          }`)}
          return sum;
        }
        ${a}`).replace(`#include <map_fragment>`,`
        vec3 siteLight = lightAt(vWorld.xz);
        #include <map_fragment>
        ${o}`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
        ${u?`normal = normalize((viewMatrix * vec4(sunDir.x * 0.2, 1.0, sunDir.z * 0.2, 0.0)).xyz + normal * 0.35);`:``}
        ${s}`).replace(`#include <lights_fragment_begin>`,`${c.lights_fragment_begin.replace(`getDirectionalLightInfo( directionalLight, directLight );`,`getDirectionalLightInfo( directionalLight, directLight );
directLight.color *= siteLight.r;`)}
        irradiance *= 0.25 + 0.75 * siteLight.g;`).replace(`#include <fog_fragment>`,`
        gl_FragColor.rgb = throughAir(gl_FragColor.rgb, vWorld, eyeAt);
        #include <fog_fragment>`)},e}function ue(t,r){let a=new n;a.setAttribute(`position`,new T(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let o=new e({uniforms:{sunDir:t.sunDir,night:{value:0},dark:{value:new l(r)},...M},depthTest:!1,depthWrite:!1,vertexShader:`
      varying vec3 vRay;
      void main() {
        vec4 seen = inverse(projectionMatrix) * vec4(position.xy, 1.0, 1.0);
        vRay = transpose(mat3(viewMatrix)) * (seen.xyz / seen.w);
        gl_Position = vec4(position.xy, 1.0, 1.0);
      }`,fragmentShader:`
      varying vec3 vRay;
      uniform vec3 sunDir, dark;
      uniform float night;
      ${ce}
      float wisps(vec2 p) {
        float sum = 0.0, size = 0.5;
        for (int i = 0; i < 5; i++) { sum += size * dawnNoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; size *= 0.5; }
        return sum;
      }
      void main() {
        vec3 d = normalize(vRay);
        vec3 color = clearSky(d, sunDir);
        float near = max(dot(d, sunDir), 0.0);
        if (d.y > 0.0) {
          vec2 p = d.xz / (d.y + 0.10);
          float pull = wisps(p * 0.7 + 11.0);
          float cloud = wisps(vec2(p.x * 0.5 + p.y * 0.35, p.y * 1.9 - p.x * 1.1) + pull * 1.6 + time * 0.002);
          cloud = smoothstep(0.50, 0.80, cloud) * smoothstep(0.0, 0.12, d.y) * (1.0 - smoothstep(0.65, 1.0, d.y));
          vec3 lit = mix(vec3(0.80, 0.52, 0.55), vec3(1.7, 1.02, 0.60), pow(near, 3.0));
          color = mix(color, lit, cloud * 0.62);
        }
        color += vec3(14.0, 10.0, 6.0) * smoothstep(0.99990, 0.99999, near) + vec3(2.6, 1.7, 0.85) * pow(near, 900.0) + vec3(0.9, 0.5, 0.2) * pow(near, 160.0);
        gl_FragColor = vec4(mix(color, dark, night), 1.0);
      }`}),s=new i(a,o);return s.frustumCulled=!1,s.renderOrder=-10,s.userData.night=e=>{o.uniforms.night.value=e},s}function de(e,t,{shadow:n=1024}={}){let r=new u(new l(1,.68,.36),7.5);r.position.copy(t.sunDir.value).multiplyScalar(30),r.castShadow=!0,r.shadow.mapSize.setScalar(n),Object.assign(r.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:60}),r.shadow.bias=-6e-4,r.shadow.normalBias=.02,r.shadow.radius=3;let i=new v(new l(.36,.52,1),new l(.42,.33,.25),1.9);return e.add(r,i),{sun:r,sky:i}}var et={high:3800,mid:2400,low:1200},tt={grass:{high:25e3,mid:13e3,low:5500,reach:70},beargrass:{high:390,mid:275,low:150,reach:400},paintbrush:{high:760,mid:485,low:210,reach:90},aster:{high:760,mid:485,low:210,reach:70},rock:{high:690,mid:485,low:260,reach:120}},P=[-47,58],F=9,I=600,nt=46,L=1,rt=7;function it({middle:e,detail:t,reach:n},r){let i=e-r.along;return i<-11||i>n?!1:t===`fine`==(i<15&&r.up<8)}function at(e){let t=([e,t])=>Math.hypot(e,t)<125,n=e.slice(1).map((t,n)=>[e[n],t]).filter(e=>e.some(t));return(e,t)=>{let r=1/0;for(let[[i,a],[o,s]]of n){let[n,c]=[o-i,s-a],l=Math.min(1,Math.max(0,((e-i)*n+(t-a)*c)/(n*n+c*c||1)));r=Math.min(r,Math.hypot(e-i-n*l,t-a-c*l))}return r}}function ot(e,t,n,r,i,[a,o]){let s=p(i),c=(t,n)=>.5+.5*Math.sin(t*.43+Math.sin(n*.31)*1.6)*Math.sin(n*.37+e.length+Math.sin(t*.29)*1.9),l=[];for(;l.length<t;){let t=a+(o-a)*s(),i=(s()<.5?-1:1)*nt*s()**(e===`grass`?2:1.5),u=n.heading(t),[d,f]=n.at(t),[p,m]=[d+Math.cos(u)*i,f+Math.sin(u)*i],h=Math.abs(i)>6?Math.abs(i):r(p,m),g=s();if(e===`rock`?h<.6||g>Math.exp(-h/5)+.12:h<L||g>c(p,m)**(e===`grass`?.5:2))continue;let _=Math.min(1,.55+.45*((h-L)/1.2)),v=e===`rock`?.05+.42*s()**5:_*(.75+.6*s());l.push({x:p,z:m,turn:s()*7,size:v,squash:e===`rock`?.55+.5*s():1})}return l}var R=(e,t)=>Object.assign(e.clone(),{material:t});async function st({light:e,path:t,site:n,height:r,tier:i,assetBase:a}){let[o,s,c,l]=await Promise.all([D(a,`meadow-${i}`),D(a,`meadow-low`),D(a,`fir_summer-${i}`),fetch(`${a}terrain/trees.json`).then(e=>{if(!e.ok)throw Error(`${e.status} for trees.json`);return e.json()})]),u=[],d=at(n.trail),f=(e,t,{castShadow:n=!1,section:r=null})=>{let i=ee(e,t.length);for(let e of i.meshes)e.receiveShadow=!0,e.castShadow=n,e.userData.section=r,u.push(e);i.show(t)},m=20,h=(P[1]-P[0])/F;for(let[n,a]of Object.entries(tt)){let c=t=>(t.side=2,N(t,e,n===`rock`?{kind:`rock`}:{kind:`plant`,sway:.1,leaf:!0})),l=[[`fine`,o],[`simple`,s]].map(([e,t])=>{let r=new b;return t.traverse(e=>{e.isMesh&&e.material.name===n&&r.add(R(e,c(e.material.clone())))}),[e,r]});for(let e=0;e<F;e++){let o=P[0]+e*h,s=[];for(let e=Math.round(a[i]/F);e>0;e-=I)await C(),s.push(...ot(n,Math.min(I,e),t,d,m++,[o,o+h]).map(e=>E(e.x,r(e.x,e.z)-(n===`rock`?e.size*(.35*e.squash+.12):0),e.z,e.turn,[e.size,e.size*e.squash,e.size])));await C();for(let[e,t]of l)f(t,s,{castShadow:n===`rock`,section:{middle:o+h/2,detail:e,reach:a.reach}})}}await C();let g=l.slice(0,et[i]).filter(([e,t])=>d(e,t)>rt),_=p(9),v=g.map(([e,t,n])=>E(e,r(e,t)-.25,t,_()*7,[n/10*(.85+.4*_()),n/10,n/10*(.85+.4*_())])),y=new b;return c.traverse(t=>{t.isMesh&&y.add(R(t,N(t.material.clone(),e,{kind:t.material.name})))}),f(y,v,{}),u}var ct=1.05,z={from:0,to:50,pace:.62},B=[16,-60],V=.85,lt=[{size:1.35,behind:0,aside:0,late:0},{size:.82,behind:3.9,aside:.9,late:1.7},{size:.76,behind:7,aside:.2,late:3.1}];function H(e){let t=1.6*Math.sin(e/11),[n,r]=[Math.sin(V),Math.cos(V)];return[B[0]+n*e+r*t,B[1]-r*e+n*t]}function U(e,t){let[[n,r],[i,a]]=[H(e-.5),H(e+.5)],o=Math.atan2(i-n,r-a),[s,c]=H(e);return{at:[s+Math.cos(o)*t,c+Math.sin(o)*t],heading:o}}var W=new Map;function ut(e,t){if(!W.has(e)){let t=[0],n=U(-e.behind,e.aside).at;for(let r=.1;r<=z.to+.2;r+=.1){let{at:i}=U(r-e.behind,e.aside);t.push(t.at(-1)+Math.hypot(i[0]-n[0],i[1]-n[1])),n=i}W.set(e,t)}let n=W.get(e),r=Math.min(n.length-2,Math.floor(t*10));return n[r]+(n[r+1]-n[r])*(t*10-r)}function dt(e,t){let{distance:n,going:r}=g(t,z);return{...U(n-e.behind,e.aside),going:r,strides:ut(e,n)/(ct*e.size)}}async function en({tier:t,assetBase:n,light:s,height:c}){let{scene:l,animations:u}=await D(n,`grizzly-${t}`,{whole:!0}),d=new b,f=null,[p,m,g,v]=[new h,new h,new h,new h],y=lt.map(t=>{let n=te(l);n.traverse(e=>{e.isMesh&&((f??=N(e.material.clone(),s,{kind:`grizzly`})).color.setScalar(1.5),e.material=f,e.frustumCulled=!1,e.boundingSphere=new _(new h(0,.6,0),2))});let a=new o(n),[c,p]=[`walk`,`graze`].map(e=>{let t=a.clipAction(u.find(t=>t.name===e));return t.play(),t}),m=function(){let t=new i(new r(1,1),new e({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-8,vertexShader:`varying vec2 at; void main() { at = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying vec2 at; void main() { float d = length(at); gl_FragColor = vec4(0.0, 0.01, 0.02, 0.62 * smoothstep(1.0, 0.35, d)); }`}));return t.matrixAutoUpdate=!1,t.renderOrder=-.5,t}();return n.matrixAutoUpdate=!1,d.add(n,m),{bear:t,body:n,mixer:a,walk:c,graze:p,dark:m}});return d.userData.wander=(e,t)=>{for(let{bear:n,body:r,mixer:i,walk:o,graze:l,dark:u}of y){let{at:[d,f],heading:h,going:_,strides:y}=dt(n,e);o.time=y%1*o.getClip().duration,l.time=(t+n.late)%l.getClip().duration,o.setEffectiveWeight(_),l.setEffectiveWeight(1-_),i.update(0);let b=c(d,f),x=n.size*.6;p.set(c(d-x,f)-c(d+x,f),2*x,c(d,f-x)-c(d,f+x)).normalize();let S=p.clone();S.y+=.9,S.normalize(),m.set(Math.sin(h),0,-Math.cos(h)),g.crossVectors(m,S).normalize(),m.crossVectors(S,g),r.matrix.makeBasis(g,S,m.negate()).scale(v.setScalar(n.size)).setPosition(d,b-.03,f),r.matrixWorldNeedsUpdate=!0;let C=s.sunDir.value;v.set(-C.x,0,-C.z).normalize(),g.crossVectors(v,p).normalize(),v.crossVectors(p,g).normalize();let w=3.6*n.size;u.matrix.copy(new a().makeBasis(g.multiplyScalar(1.9*n.size),v.clone().multiplyScalar(w),p)).setPosition(d+v.x*w*.36+p.x*.05,b+v.y*w*.36+p.y*.05,f+v.z*w*.36+p.z*.05),u.matrixWorldNeedsUpdate=!0}},d.userData.wander(0,0),d}var G={high:760,mid:520,low:340},tn=10500;function nn(e){let t=new OffscreenCanvas(e.width,e.height).getContext(`2d`,{willReadFrequently:!0});return t.drawImage(e,0,0),t.getImageData(0,0,e.width,e.height).data}function K(e,t){let n=new S(e);return n.colorSpace=t,n.flipY=!1,n.anisotropy=8,n.needsUpdate=!0,n}async function q(e,t,n){let r=await Promise.all(t.map(async t=>{let[r,i,a,o]=await Promise.all([`height`,`color`,`normal`,`light`].map(r=>O(`${e}${t.name}-${r}${n?`-lite`:``}.webp`)));return{...t,n:r.width,height:r,color:i,normal:a,light:o}}));for(let e of r)e.heights=ne(nn(e.height),e.height_range_m),e.height.close(),await C();return r}async function J(e,t){let n=e=>{let n=e/t*2-1;return Math.sign(n)*(.012*Math.abs(n)+.988*Math.abs(n)**3)*tn},r=new Float32Array((t+1)**2*3);for(let i=0,a=0;i<=t;i++){let o=n(i);for(let i=0;i<=t;i++,a+=3){let t=n(i);r[a]=t,r[a+1]=e.height(t,o),r[a+2]=o}i%80==79&&await C()}return r}async function rn(e,t){let r=G[t],i=await J(e,r),a=new Uint32Array(r*r*6);for(let e=0,t=0;e<r;e++)for(let n=0;n<r;n++){let i=e*(r+1)+n;a.set([i,i+r+1,i+1,i+1,i+r+1,i+r+2],t),t+=6}let o=new n;return o.setAttribute(`position`,new T(i,3)),o.setIndex(new T(a,1)),o}function an({heading:e,rings:t,sun:n}){let r=e*Math.PI/180;return{lightMaps:{value:null},ringAt:{value:t.map(e=>new h(...e.center,e.size_m))},turn:{value:new w(Math.cos(r),Math.sin(r))},sunDir:{value:new h(...n)},stands:{value:new h}}}function on({rings:e},n,r){let i=new t({roughness:1}),a=e=>({colorMaps:e.map(e=>K(e.color,f)),normalMaps:e.map(e=>K(e.normal,``)),lightMaps:e.map(e=>K(e.light,``))}),o={colorMaps:{value:null},normalMaps:{value:null},lightMaps:n.lightMaps,...r};i.userData.disposeMaps=()=>{for(let{value:e}of[o.colorMaps,o.normalMaps,o.lightMaps])e?.forEach(e=>e.dispose())},i.userData.setMaps=async(e,t)=>{let n=a(e);if(t)for(let e of Object.values(n).flat())await t(e);i.userData.disposeMaps();for(let[e,t]of Object.entries(n))o[e].value=t},i.userData.setMaps(e);let s=e.length;return N(i,n,{kind:`ground`,uniforms:o,declare:`
      uniform sampler2D colorMaps[${s}];
      uniform sampler2D normalMaps[${s}];
      uniform sampler2D stones, stonesNormal, meadow, meadowNormal;
      vec3 groundNormal;
      float wallCracks(vec2 p) {
        p.x += 6.0 * dawnNoise(p * 0.03);
        return dawnNoise(p * vec2(0.09, 0.018)) * 0.55 + dawnNoise(p * vec2(0.41, 0.07)) * 0.45;
      }`,color:`
      vec2 map = siteMap(vWorld.xz);
      vec3 tint = vec3(0.0);
      groundNormal = vec3(0.0);
      float left = 1.0;
      ${(e=>Array.from({length:s},(t,n)=>e(n)).join(`
`))(e=>`{
        vec2 p = (map - ringAt[${e}].xy) / ringAt[${e}].z;
        float edge = max(abs(p.x), abs(p.y));
        float share = left * ${e===s-1?`1.0`:`(1.0 - smoothstep(${j[0]}, ${j[1]}, edge))`};
        vec2 uv = clamp(vec2(p.x + 0.5, 0.5 - p.y), 0.001, 0.999);
        tint += share * texture2D(colorMaps[${e}], uv).rgb;
        groundNormal += share * (texture2D(normalMaps[${e}], uv).rgb * 2.0 - 1.0);
        left -= share;
      }`)}
      // The maps hold east, up, south; turn them the way the world is turned.
      vec3 g = normalize(groundNormal);
      groundNormal = vec3(g.x * turn.x + g.z * turn.y, g.y, -g.x * turn.y + g.z * turn.x);
      // The photo is a pixel a metre: up close, stones and grass take over the detail.
      float away = distance(vWorld, eyeAt);
      float close = 1.0 - smoothstep(30.0, 260.0, away);
      if (close > 0.0) {
        float grows = smoothstep(0.12, 0.55, siteLight.b + 0.45 * (1.0 - smoothstep(18.0, 60.0, length(vec2(vWorld.x, max(0.0, abs(vWorld.z - 5.0) - 50.0))))) + 0.35 * (dawnNoise(vWorld.xz * 0.9) - 0.5));
        vec2 fine = vWorld.xz / 1.5;
        vec2 broad = mat2(0.8, 0.6, -0.6, 0.8) * vWorld.xz / 6.1;
        vec3 rock = texture2D(stones, fine).rgb * mix(vec3(0.21), texture2D(stones, broad).rgb, 0.7) / 0.21;
        vec3 grass = texture2D(meadow, fine * 1.4).rgb * mix(vec3(0.21), texture2D(meadow, broad).rgb, 0.6) / 0.21;
        vec3 n = mix(texture2D(stonesNormal, fine).xyz, texture2D(meadowNormal, fine * 1.4).xyz, grows) * 2.0 - 1.0;
        tint *= mix(vec3(1.0), mix(rock, grass * vec3(0.82, 0.92, 0.62), grows) / 0.21 * 0.78, close * 0.85);
        groundNormal = normalize(groundNormal + vec3(n.x, 0.0, -n.y) * close * 0.8);
      }
      // Cliffs are smeared in a photo taken from above: give them back their beds of rock and their cracks.
      float steep = smoothstep(0.72, 0.45, groundNormal.y) * (1.0 - smoothstep(2500.0, 7000.0, away));
      if (steep > 0.0) {
        // Looked at from the north and from the east, whichever faces the wall: directions that turn with the slope would swirl.
        float east = smoothstep(0.35, 0.65, abs(groundNormal.x) / (abs(groundNormal.x) + abs(groundNormal.z) + 1e-4));
        float bend = 3.0 * dawnNoise(vWorld.xz * 0.011);
        float beds = dawnNoise(vec2(vWorld.y * 0.11 + bend, 3.7)) * 0.6 + dawnNoise(vec2(vWorld.y * 0.47 + bend * 3.0, 9.1)) * 0.4;
        float cracks = mix(wallCracks(vWorld.xy), wallCracks(vWorld.zy + 40.0), east);
        // By the eye the smears show most, so there the photo gives way to plain rock with its own grain.
        float hard = steep * (1.0 - smoothstep(500.0, 2200.0, away));
        vec3 grain = mix(texture2D(stones, vWorld.xy / 19.0).rgb, texture2D(stones, vWorld.zy / 19.0).rgb, east)
          * mix(texture2D(stones, vWorld.xy / 71.0 + 0.3).rgb, texture2D(stones, vWorld.zy / 71.0 + 0.3).rgb, east) / 0.045;
        tint = mix(tint, vec3(0.27, 0.235, 0.185) * mix(vec3(1.0), grain, 0.75), hard * 0.8);
        tint *= mix(1.0, (0.45 + 1.1 * beds) * (0.55 + 0.9 * cracks), steep * 0.8);
        vec3 aside = mix(vec3(1.0, 0.0, 0.0), vec3(0.0, 0.0, 1.0), east);
        groundNormal = normalize(groundNormal + (vec3(0.0, beds - 0.5, 0.0) + aside * (cracks - 0.5)) * 1.1 * steep);
      }
      // Between the close-up and the mountainside, tussocks and scree too small for the photo.
      float middle = (1.0 - smoothstep(500.0, 1700.0, away)) * smoothstep(20.0, 140.0, away) * (1.0 - steep);
      if (middle > 0.0) {
        vec2 wide = mat2(0.6, -0.8, 0.8, 0.6) * vWorld.xz;
        float lumps = (texture2D(meadow, wide / 23.0).g * texture2D(meadow, wide / 61.0).g) / 0.045;
        float chips = (texture2D(stones, wide / 17.0).g * texture2D(stones, wide / 47.0).g) / 0.045;
        tint *= mix(1.0, clamp(mix(chips, lumps, siteLight.b), 0.3, 1.9), middle * 0.6);
      }
      diffuseColor.rgb *= tint;`,normal:`normal = normalize((viewMatrix * vec4(groundNormal, 0.0)).xyz);`})}var Y=.04,X=[-1.5,-.75,-.3,0,.3,.75,1.5];function Z(e,t){let n=new Float32Array(t.length*X.length*3);return t.forEach(([r,i],a)=>{let[o,s]=t[Math.max(0,a-1)],[c,l]=t[Math.min(t.length-1,a+1)],u=Math.hypot(c-o,l-s)||1,[d,f]=[-(l-s)/u,(c-o)/u],p=e.height(r,i);X.forEach((t,o)=>{let[s,c]=[r+d*t,i+f*t],l=e.height(s,c),u=Math.max(0,1-(Math.abs(t)/1.5)**2);n.set([s,l+Y+Math.max(0,(p-l)*u),c],(a*X.length+o)*3)})}),n}function sn(e,t=4){let n=[];for(let r=0;r<e.length-1;r++){let[i,a,o,s]=[-1,0,1,2].map(t=>e[Math.min(e.length-1,Math.max(0,r+t))]);for(let e=0;e<t;e++){let r=e/t;n.push([0,1].map(e=>.5*(2*a[e]+(o[e]-i[e])*r+(2*i[e]-5*a[e]+4*o[e]-s[e])*r*r+(3*a[e]-i[e]-3*o[e]+s[e])*r**3)))}}return[...n,e.at(-1)]}function cn(e,t){let r=X.length,i=[],a=new Float32Array(t.length*r);for(let e=0;e<t.length;e++){a.set(X,e*r);for(let n=0;n<r-1&&e<t.length-1;n++){let t=e*r+n;i.push(t,t+r,t+1,t+1,t+r,t+r+1)}}let o=new n;return o.setAttribute(`position`,new T(Z(e,t),3)),o.setAttribute(`across`,new T(a,1)),o.setIndex(i),o.computeVertexNormals(),o}async function ln(e){let t=async(t,n)=>{let r=K(await O(`${e}textures/${t}.webp`),n);return r.wrapS=r.wrapT=d,{value:r}},[n,r,i,a]=await Promise.all([t(`stones`,f),t(`stones-normal`,``),t(`meadow`,f),t(`meadow-normal`,``)]);return{stones:n,stonesNormal:r,meadow:i,meadowNormal:a}}function Q(e,t,n){let r=new s(new Uint8Array([e,e,t,255]),1,1);return r.colorSpace=n,r.needsUpdate=!0,{value:r}}var un=()=>new Promise(e=>{requestAnimationFrame(e)}),$=null;function dn(e,n,r){if($)return $;let a=`${n}terrain/`,o={users:0,height:null,plants:[]},s=(async()=>{let n=await fetch(`${a}site.json`);if(!n.ok)throw Error(`${n.status} for site.json`);let r=await n.json(),s=await q(a,r.rings,!0),c=ae({...r,rings:s});return o.height=c.height,r.trail=sn(r.trail),o.site=r,o.path=x(r.trail),o.light=an({...r,rings:s}),o.close={stones:Q(127,127,f),stonesNormal:Q(128,255,``),meadow:Q(127,127,f),meadowNormal:Q(128,255,``)},o.skin=new i(await rn(c,e),on({...r,rings:s},o.light,o.close)),o.trail=new i(cn(c,r.trail),function(e,n){return N(new t({color:`#7f7356`,roughness:1,side:2,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),e,{kind:`trail`,uniforms:n,vertex:[`attribute float across;
varying float vAcross;`,`vAcross = across;`],declare:`uniform sampler2D stones, stonesNormal;
varying float vAcross;
vec3 trailBump;`,color:`
      vec2 fine = vWorld.xz / 1.25;
      vec3 small = texture2D(stones, fine).rgb / 0.21;
      vec3 grit = texture2D(stones, fine * 2.7 + 0.37).rgb / 0.21;
      float ragged = 0.55 * (dawnNoise(vWorld.xz * 1.3) - 0.5) + 0.3 * (dawnNoise(vWorld.xz * 5.0) - 0.5);
      float side = abs(vAcross) + ragged;
      float worn = 1.0 - smoothstep(0.25, 0.6, side); // stones are kicked to the edges
      diffuseColor.rgb *= mix(small, mix(vec3(1.0), grit, 0.8) * 1.06, worn);
      diffuseColor.a *= 1.0 - smoothstep(0.62, 0.95, side);
      trailBump = texture2D(stonesNormal, mix(fine, fine * 2.7 + 0.37, step(0.5, worn))).xyz * 2.0 - 1.0;`,normal:`normal = normalize(normal * sign(normal.y + 1e-5) + (viewMatrix * vec4(trailBump.x, 0.0, -trailBump.y, 0.0)).xyz * 0.6);`})}(o.light,o.close)),o.trail.renderOrder=-1,r})();return o.ready=s.then(()=>{}),o.sharp=s.then(async t=>{let[i,s]=await Promise.all([q(a,t.rings,!1),ln(n)]),c=ae({...t,rings:i}),l=await J(c,G[e]),u=({geometry:e},t)=>{e.getAttribute(`position`).array.set(t),e.getAttribute(`position`).needsUpdate=!0,e.computeBoundingSphere()};await o.skin.material.userData.setMaps(i,async e=>{r.initTexture(e),await un()});for(let[e,{value:t}]of Object.entries(s))r.initTexture(t),o.close[e].value=t,await un();u(o.skin,l),u(o.trail,Z(c,t.trail)),o.height=c.height}).catch(e=>console.warn(`tour: staying with the light terrain: ${e.message}`)),o.meadow=o.sharp.then(async()=>(o.plants=await st({light:o.light,path:o.path,site:o.site,height:o.height,tier:e,assetBase:n}),o.plants)),o.meadow.catch(e=>console.warn(`tour: the slope stays bare: ${e.message}`)),o.ready.catch(()=>{$===o&&($=null)}),$=o,o}function er(e){let t=new m(e.geometry,e.material,0);return t.instanceMatrix=e.instanceMatrix,t.count=e.count,t.frustumCulled=!1,t.castShadow=e.castShadow,t.receiveShadow=!0,t.userData=e.userData,t}async function tr({tier:e,assetBase:t,renderer:n,prepare:r,scene:a}){let o=dn(e,t,n);await o.ready,o.users++;let s=new b,c=[o.skin,o.trail].map(({geometry:e,material:t,renderOrder:n})=>{let r=new i(e,t);return r.renderOrder=n,r.receiveShadow=!0,r});s.add(...c),s.userData.light=o.light,s.userData.site=o.site,s.userData.place=e=>{let t=[-1.2,-.6,0,.6,1.2].map(e=>o.height(...o.path.at(-22+e))),[n,r]=o.path.at(-22);o.light.stands.value.set(n,t.reduce((e,t)=>e+t)/t.length+Y,r),s.position.copy(o.light.stands.value).negate();let i={along:-22-e[2],up:e[1]};for(let e of u)e.userData.section&&(e.visible=it(e.userData.section,i));return o.path.heading(-22)},s.userData.settled=o.sharp;let l=!1,u=[];s.userData.grown=o.meadow.then(async e=>{let t=new b;for(let n of e)t.add(er(n));u.push(...t.children),await r(t,a),l||(c.push(t),s.add(t))}).catch(()=>{});let d=null;return s.userData.wander=(e,t)=>d?.userData.wander(e,t),s.userData.roamed=o.sharp.then(async()=>{let n=await en({tier:e,assetBase:t,light:o.light,height:o.height});if(await r(n,a),l)return y(n);d=n,s.add(n)}).catch(e=>console.warn(`tour: no grizzlies today: ${e.message}`)),s.userData.release=()=>{if(l=!0,s.remove(...c),o.users--,!(o.users>0))for(let{geometry:e,material:t}of[o.skin,o.trail,...o.plants])e.dispose(),t.userData.disposeMaps?.(),t.dispose()},s}export{de as a,ue as i,oe as n,se as r,tr as t};