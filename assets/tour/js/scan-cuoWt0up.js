import{$t as e,B as t,Dt as n,Ht as r,R as i,Z as a,_ as o,_t as s,dn as c,nt as l,tt as u,z as d}from"./engine-Jng3ICjF.js";import{n as f,t as p}from"./block-B1eehssW.js";var m=1.04,h=.955,g=.012,[_,v]=[.3,.52],y=1.56;function b(e,{shape:[t,n,r],spacing_mm:i,points:a},s=a){let c=new Uint16Array(e,0,r),l=new Uint8Array(e,r*2),u=new Float32Array(s*3),d=o(17),f=a/s,p=0,m=0;for(let e=0;e<r;e++)for(let o=0;o<c[e];o++,p++){if(m>=s||p<Math.floor(m*f))continue;let o=[l[p],l[a+p],e].map((e,a)=>(e+d())*i[a]/1e3-[t,n,r][a]*i[a]/2e3);u.set([o[0],o[2],-o[1]],m*3),m++}return u}function x(e,t,n=23){let r=o(n),i=e.map(({p:e},t)=>({i:t,away:1.8-e.z,off:Math.hypot(e.x,(e.y-1.2)*1.3)})).filter(({away:e,off:t})=>e>4&&e<26&&t<e*.85),a=0,s=i.map(({away:e})=>a+=1/e**1.6);return Array.from({length:t},()=>{let e=r()*a,[t,n]=[0,s.length-1];for(;t<n;){let r=t+n>>1;s[r]<e?t=r+1:n=r}return{spot:i[t].i,u:r(),v:r()}})}var S=.0125,C=`
  float letsGo(vec3 at) {
    vec3 cube = floor(at / ${S});
    vec3 p = (cube + 0.5) * ${S};
    vec3 h = fract(cube * vec3(0.1031, 0.1030, 0.0973) + 0.37);
    h += dot(h, h.yzx + 33.33);
    float own = fract((h.x + h.y) * h.z);
    float drift = sin(p.x * 19.0 + sin(p.y * 11.0) * 2.0) * sin(p.y * 15.0 + 1.0);
    float middle = 1.0 - smoothstep(0.0, 0.26, length(vec2(p.x, (p.y - 0.02) * 0.42)));
    return clamp(0.02 + 0.56 * middle + 0.10 * drift + 0.30 * own, 0.0, 0.97);
  }`;async function w({renderer:_,tier:y,assetBase:S,field:w=null}){let{meta:T,block:E,extra:D}=await f({renderer:_,folder:`${S}medical/hiker-scan-${y}/`,extra:w&&`dust.bin`}),[O,k,A]=T.shape.map((e,t)=>e*T.spacing_mm[t]/1e3),j=new c(O,A,k),M=T.spacing_mm[0]/1e3*{high:.6,mid:.8,low:1}[y],N={block:{value:E.texture},size:{value:j},broken:{value:0},shown:{value:1},air:{value:T.air},front:{value:-10}},P=new n(new i(O,A,k),new e({glslVersion:u,side:1,transparent:!0,depthTest:!1,depthWrite:!1,premultipliedAlpha:!0,blending:1,uniforms:{...N,stride:{value:M},cut:{value:0},grain:{value:T.spacing_mm[0]/1e3}},vertexShader:p,fragmentShader:`
      precision highp sampler3D;
      uniform sampler3D block; uniform vec3 size; uniform float broken; uniform float shown; uniform float front;
      uniform float stride; uniform float cut; uniform float grain; uniform float air;
      in vec3 vAt; in vec3 vFrom; out vec4 light;
      ${C}
      float at(vec3 p) { vec3 q = p / size + 0.5; return textureLod(block, vec3(q.x, 1.0 - q.z, q.y), 0.0).r; }
      float him(vec3 p) { return smoothstep(0.03, 0.10, at(p)); }
      void main() {
        vec3 way = normalize(vAt - vFrom);
        vec3 a = (-0.5 * size - vFrom) / way, b = (vec3(0.5 * size.xy, cut) - vFrom) / way; // everything behind the cut is taken away
        vec3 near = min(a, b), far = max(a, b);
        float from = max(max(near.x, near.y), max(near.z, 0.0)), to = min(far.x, min(far.y, far.z));
        vec3 sum = vec3(0.0);
        float through = 1.0, shade = 1.0;
        bool met = false;
        for (int i = 0; i < 460; i++) {
          if (from > to || through < 0.02) break;
          vec3 p = vFrom + way * from;
          from += stride;
          float v = at(p);
          float solid = smoothstep(0.03, 0.10, v);
          if (solid < 0.004) continue;
          solid *= smoothstep(front - 0.004, front + 0.008, p.y);
          float ember = 0.0;
          if (broken > 0.0) {
            float left = letsGo(p) - broken;
            solid *= step(0.0, left);
            ember = smoothstep(0.05, 0.0, left);
          }
          if (solid < 0.004) continue;
          if (!met) {
            met = true;
            if (cut - p.z > 3.0 * grain) { // past the flat face: his outside, in soft light from over the shoulder
              vec2 e = vec2(2.5 * grain, 0.0);
              vec3 slope = vec3(him(p + e.xyy) - him(p - e.xyy), him(p + e.yxy) - him(p - e.yxy), him(p + e.yyx) - him(p - e.yyx));
              float lit = 0.5 - 0.5 * dot(slope / (length(slope) + 0.02), normalize(vec3(-0.5, 0.6, 0.62)));
              shade = 0.10 + 0.42 * lit * lit;
            }
          }
          float tone = max(0.0, (v - air) / (1.0 - air));
          float dense = mix(0.055, 0.75, smoothstep(0.10, 0.17, tone)); // lungs are clear enough to look into
          float kept = 1.0 - pow(1.0 - dense * solid, stride / 0.001);
          sum += through * kept * pow(tone, 2.2) * shade * (1.0 + 0.8 * ember) * vec3(0.97, 0.99, 1.0);
          through *= 1.0 - kept;
        }
        light = vec4(sum, 1.0 - through) * shown;
      }`}));P.renderOrder=2,P.frustumCulled=!1;let F=new s(new a(new i(O,A,k)),new e({glslVersion:u,transparent:!0,depthTest:!1,depthWrite:!1,uniforms:N,vertexShader:`out float vHeight; void main() { vHeight = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`uniform float front; uniform float shown; uniform float broken; in float vHeight; out vec4 light;
      void main() { light = vec4(0.30, 0.34, 0.40, 0.55 * shown * smoothstep(front - 0.02, front + 0.06, vHeight) * smoothstep(0.35, 0.0, broken)); }`}));F.renderOrder=2,F.frustumCulled=!1;let I=new l,L=new l;L.scale.setScalar(m),L.position.set(0,h+A*m/2,g),L.add(P,F),I.add(L);let R=null;if(w?.userData.sheet){let{spots:n,boxOf:i,sizeOf:a,map:s}=w.userData.sheet,c=b(D,T.dust),l=c.length/3,[f,p,m]=[new Float32Array(l*3),new Float32Array(l*2),new Float32Array(l)],h=o(41);x(n,l).forEach(({spot:e,u:t,v:r},o)=>{let{p:s,turn:c}=n[e],[l,u]=a(e),[d,g,_,v]=i(e),y=(t-.5)*l;f.set([s.x+Math.cos(c)*y,s.y+(.5-r)*u,s.z-Math.sin(c)*y],o*3),p.set([d+t*_,g+r*v],o*2),m[o]=h()});let g=new t;g.setAttribute(`position`,new d(c,3)),g.setAttribute(`aim`,new d(f,3)),g.setAttribute(`look`,new d(p,2)),g.setAttribute(`luck`,new d(m,1)),R=new r(g,new e({glslVersion:u,transparent:!0,depthTest:!1,depthWrite:!1,blending:2,uniforms:{...N,sheet:{value:s},high:{value:900},grain:{value:.0028}},vertexShader:`
        precision highp sampler3D;
        uniform sampler3D block; uniform sampler2D sheet; uniform vec3 size; uniform float broken; uniform float shown; uniform float high; uniform float grain; uniform float air;
        in vec3 aim; in vec2 look; in float luck; out vec4 vLight;
        ${C}
        void main() {
          float gone = (broken - letsGo(position)) / (0.40 + 0.18 * luck);
          float t = clamp(gone, 0.0, 1.0);
          vec3 q = position / size + 0.5;
          float tone = max(0.0, (textureLod(block, vec3(q.x, 1.0 - q.z, q.y), 0.0).r - air) / (1.0 - air));
          vec3 mine = vec3(pow(tone, 2.2)) * 0.8 + 0.02;
          vec3 theirs = textureLod(sheet, look, 0.0).rgb;
          vec3 start = (modelMatrix * vec4(position, 1.0)).xyz;
          float go = t * t * (3.0 - 2.0 * t);
          // First a slow lift off him, then the long flight, on a path that opens like smoke.
          vec3 away = vec3(start.x * 1.5, (start.y - 1.25) * 0.7 + 0.12, 0.10);
          vec3 s = start * 5.0 + vec3(0.0, -2.2 * t, 0.0); // neighbors ride the same current, so they leave in wisps
          vec3 swirl = vec3(sin(s.y * 1.7 + sin(s.x * 1.3)), sin(s.x * 1.9 + cos(s.z * 2.0 + s.y)), cos(s.y * 1.3 + s.x * 1.1));
          float open = sin(3.14159 * go);
          vec3 at = mix(start, aim, go * go * go * (0.55 + 0.45 * go)) + away * open * (0.7 + 0.5 * luck) + swirl * open * (0.10 + 0.10 * luck);
          vec4 seen = viewMatrix * vec4(at, 1.0);
          gl_Position = projectionMatrix * seen;
          float wide = mix(grain, 0.007, go) * (0.7 + 0.6 * luck) * high * projectionMatrix[1][1] * 0.5 / max(0.05, -seen.z);
          gl_PointSize = clamp(wide, 1.0, 9.0);
          float faint = min(1.0, wide) * smoothstep(0.15, 0.6, -seen.z); // smaller than a pixel: dimmer instead
          float here = smoothstep(0.0, 0.03, gone) * (1.0 - smoothstep(1.05, 1.5, gone));
          vLight = vec4(mix(mine * (0.65 + 0.6 * fract(luck * 7.0)), theirs * 1.3 + 0.012, smoothstep(0.35, 0.95, t)), faint * here * shown);
          if (vLight.a < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,fragmentShader:`in vec4 vLight; out vec4 light;
        void main() { light = vLight; }`})),R.renderOrder=3,R.frustumCulled=!1,R.onBeforeRender=e=>{R.material.uniforms.high.value=e.getRenderTarget()?.height??e.domElement.height},L.add(R)}return I.userData={show({shown:e=1,front:t=-10,cut:n=v,broken:r=0}){N.shown.value=e,N.broken.value=r,N.front.value=(t-L.position.y)/m,P.material.uniforms.cut.value=k*(.5-n),I.visible=e>.002,P.visible=r<1&&t<L.position.y+j.y,F.visible=r<.35,R&&(R.visible=r>0&&r<1.56)},release(){E.dispose()}},I.userData.show({}),I}var T=()=>Object.assign(new l,{userData:{show(){},release(){}}});export{T as a,w as i,y as n,v as r,_ as t};