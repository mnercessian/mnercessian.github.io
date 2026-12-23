import{$t as e,Bt as t,Dt as n,E as r,Ot as i,Qt as a,R as o,Rt as s,S as c,T as l,U as u,_ as d,a as f,dn as p,en as m,g as h,h as g,m as _,nt as v,o as y,ot as b,p as x,st as S,tn as C,tt as w,u as T,un as E,v as D,x as O}from"./engine-DngGW3lu.js";import{n as k}from"./ink-D2y81hZU.js";import{i as A,n as j,r as M,t as N}from"./tissue-BxjkQnQK.js";var P=[7,14,28],F=P.length-1,I=[{level:1,at:[.02,.02]},{level:2,at:[-.3,.22]},{level:0,at:[.28,-.14]},{level:2,at:[.12,-.33]},{level:1,at:[-.18,-.12]}];function L(e){let t=e.length;return P.flatMap((n,r)=>Array.from({length:n*n},(i,a)=>{let[o,s,c]=[Math.floor(a/n),a%n,t/n],l=0;for(let t=0;t<c;t++)for(let n=0;n<c;n++)l+=e[o*c+t][s*c+n];return{level:r,home:[(s+.5)/n-.5,.5-(o+.5)/n],size:1/n,share:l/c**2}}))}function R(e,{level:t,at:n}){let r=e.findIndex(e=>e.level===t&&e.home.every((t,r)=>Math.abs(t-n[r])<=e.size/2+1e-9)),i=e[r];return[6,13,24].flatMap((t,n)=>e.map((e,t)=>({from:r,to:t,t:e})).filter(({to:e,t})=>t.level===n&&e!==r).map(({to:e,t})=>({from:r,to:e,weight:Math.exp(-(((t.share-i.share)/.08)**2))*(.6+.4*Math.exp(-((t.home[0]-i.home[0])**2+(t.home[1]-i.home[1])**2)/.15))})).sort((e,t)=>t.weight-e.weight).slice(0,t).map((e,t,n)=>({...e,weight:e.weight/n[0].weight})))}var z=.62,B=`
  precision highp float;
  uniform vec2 centres[3]; uniform float sheet; uniform float fuse;
  vec3 onSheet(float level, vec2 at) { // at: a place on the square; the same place on that level's sheet
    vec2 middle = mix(centres[int(level + 0.5)], centres[${F}], fuse);
    return vec3(middle + vec2(at.x * cos(${z}), at.y) * sheet, at.x * sheet * sin(${z}));
  }`;function V({covered:r,map:i,across:a,lamp:o}){let s=L(r),c=d(41),l={centres:{value:P.map(()=>new E)},sheet:{value:1},fuse:{value:0},ask:{value:0}},m={transparent:!0,depthTest:!1,depthWrite:!1,glslVersion:w},h=(e,t,n)=>{let r=new S;r.index=e.index,r.attributes.position=e.attributes.position,r.instanceCount=t;for(let[e,t]of Object.entries(n))r.setAttribute(e,new b(new Float32Array(t.flat()),t[0].length??1));return r},_=s.map(()=>-1),y=I.map(e=>R(s,e));y.forEach((e,t)=>{_[e[0].from]=t});let x=new n(h(new t(1,1),s.length,{home:s.map(e=>[...e.home,e.size]),about:s.map((e,t)=>[e.level,e.share,c(),_[t]])}),new e({...m,uniforms:{...l,out_:{value:0},back:{value:0},map:{value:i},across:{value:a},lamp:{value:new u(o)},warm:{value:new u(f)}},vertexShader:`${B}
      in vec3 home; in vec4 about; uniform float out_; uniform float back;
      out vec2 vAt; out vec2 vCorner; flat out vec3 vHome; flat out vec4 vAbout; out float vGone; out float vHere;
      void main() {
        float level = about.x, chance = about.z;
        // The biggest leave first, each cut from the side the sheets are on; the finest bring the answer back.
        float leave = 0.17 * level + 0.26 * (0.5 - home.x) + 0.07 * chance;
        float gone = smoothstep(leave, leave + 0.32, out_);
        float land = 0.42 * (0.5 - home.x) + 0.08 * chance;
        float landed = smoothstep(land, land + 0.5, back);
        float away = gone * (1.0 - landed);
        vec2 at = home.xy + position.xy * home.z * mix(1.0, 0.84, away);
        vec3 p = mix(vec3(at, 0.0), onSheet(level, at), away);
        p.z += 0.22 * sin(3.14159 * away) * (0.5 + chance);
        p.y += 0.05 * sin(3.14159 * away) * (chance - 0.5);
        vAt = at; vCorner = position.xy; vHome = home; vAbout = about; vGone = gone;
        float held = mix(0.25, 0.75, smoothstep(0.03, 0.3, about.y)); // on its way back an empty patch goes first
        vHere = step(0.0005, gone) * (level > ${F}.0 - 0.5 ? 1.0 - smoothstep(held, held + 0.25, landed) : 1.0 - smoothstep(0.35, 0.95, fuse));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`
      precision highp float;
      in vec2 vAt; in vec2 vCorner; flat in vec3 vHome; flat in vec4 vAbout; in float vGone; in float vHere; out vec4 color;
      uniform sampler2D map; uniform float across; uniform vec3 lamp; uniform vec3 warm; uniform float ask;
      vec2 on(vec2 at) { return vec2(0.5) + vec2(at.x, -at.y) / across; }
      void main() {
        if (vHere < 0.004) discard;
        vec3 tissue = texture(map, on(vAt)).rgb;
        float texels = vHome.z / across * float(textureSize(map, 0).x);
        vec3 mean = textureLod(map, on(vHome.xy), log2(texels)).rgb;
        vec3 seen = mix(tissue, mean, smoothstep(0.35, 0.95, vGone)) * lamp; // on its way a patch becomes one value
        // Asked over and over, the tokens stop being colors and start being an answer: nucleus, or not.
        float turn = smoothstep(vAbout.z * 0.6, vAbout.z * 0.6 + 0.4, ask);
        vec3 answer = mix(vec3(0.045, 0.05, 0.062), warm, smoothstep(0.03, 0.42, vAbout.y));
        vec3 tone = mix(seen, answer, turn * 0.94);
        float mine = vAbout.w < -0.5 ? 0.0 : 1.0 - smoothstep(0.3, 0.5, abs((ask * ${I.length}.5 - vAbout.w) / 1.5 - 0.42));
        vec2 rim = smoothstep(0.5 - 1.6 * fwidth(vCorner), vec2(0.5), abs(vCorner));
        tone = mix(tone, vec3(1.0), mine * max(0.55, max(rim.x, rim.y)));
        color = vec4(tone, vHere);
      }`})),C=y.flatMap((e,t)=>e.map(e=>({...e,q:t}))),T=e=>[...s[e].home,s[e].level],D=new n(h(new t(1,1,18,1),C.length,{from:C.map(e=>T(e.from)),to:C.map(e=>T(e.to)),look:C.map(e=>[e.weight,e.q,s[e.to].share])}),new e({...m,uniforms:{...l,warm:{value:new u(f)}},vertexShader:`${B}
      in vec3 from; in vec3 to; in vec3 look; uniform float ask; out float vAlong; flat out vec3 vLook;
      vec4 at(float t) {
        vec3 a = onSheet(from.z, from.xy), b = onSheet(to.z, to.xy);
        vec3 p = mix(a, b, t);
        float far = length(b - a);
        p += vec3(0.0, 0.10, 0.22) * far * 4.0 * t * (1.0 - t);
        return projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
      void main() {
        float t = position.x + 0.5;
        vec4 here = at(t), before = at(t - 0.02), after = at(t + 0.02);
        float aspect = projectionMatrix[1][1] / projectionMatrix[0][0];
        vec2 along = normalize((after.xy / after.w - before.xy / before.w) * vec2(aspect, 1.0) + 1e-6);
        here.xy += vec2(-along.y / aspect, along.x) * position.y * mix(0.0024, 0.0052, look.x) * here.w;
        vAlong = t; vLook = look;
        gl_Position = here;
      }`,fragmentShader:`
      precision highp float; in float vAlong; flat in vec3 vLook; out vec4 color; uniform float ask; uniform vec3 warm;
      void main() {
        float t = (ask * ${I.length}.5 - vLook.y) / 1.5; // 0 to 1 while this one asks; the next begins before it ends
        float reach = smoothstep(vAlong * 0.42, vAlong * 0.42 + 0.12, t) * (1.0 - smoothstep(0.62 + vAlong * 0.25, 0.8 + vAlong * 0.3, t));
        color = vec4(mix(vec3(0.95), warm, smoothstep(0.03, 0.42, vLook.z) * vAlong), reach * mix(0.22, 0.9, vLook.x));
      }`})),O=new v;x.renderOrder=10,D.renderOrder=11;for(let e of[x,D])e.frustumCulled=!1;O.add(x,D);let[k,A]=[[1.93,1.375,.82].map(e=>new p(e,0,.54)),[.395,0,-.395].map(e=>new p(e,-.98,.4))];return O.userData={arrange(e){P.forEach((t,n)=>l.centres.value[n].set(g(A[n].x,k[n].x,e),g(A[n].y,k[n].y,e))),l.sheet.value=g(A[0].z,k[0].z,e)},show({out:e,ask:t,fuse:n,back:r}){O.visible=e>0&&r<1,D.visible=t>0&&t<1,x.material.uniforms.out_.value=e,x.material.uniforms.back.value=r,l.fuse.value=n,l.ask.value=t}},O}var{unit:H}=O.pathology;async function U({tier:e,assetBase:d}){let f=new a;f.background=new u(y);let p=await A({assetBase:d,tier:e,unit:H});f.add(p),await T();let b=new v;b.scale.setScalar(c/H);let S=(e,t=1)=>new i({color:e,transparent:!0,opacity:t,depthTest:!1,depthWrite:!1}),w=new m([[-20,-20],[20,-20],[20,20],[-20,20]].map(([e,t])=>({x:e,y:t})));w.holes.push(new s([[-.5,-.5],[-.5,.5],[.5,.5],[.5,-.5]].map(([e,t])=>({x:e,y:t}))));let E=new n(new C(w),S(y)),O=new v;for(let e of[-.5,.5]){let t=new n(new o(1.007,.007,1e-5),S(`#ffffff`)),r=new n(new o(.007,1.007,1e-5),S(`#ffffff`));t.position.y=e,r.position.x=e,O.add(t,r)}let k=P.map(e=>{let n=x(new t(1,1),S(`#ffffff`),(e-1)*2);return n.userData.n=e,n.renderOrder=6,n});E.renderOrder=5,O.children.forEach(e=>{e.renderOrder=9}),b.add(E,O,...k),f.add(b),await T();let{meta:F,close:I}=p.userData,L=F.nuclei.length?await W(j(F,F.tile/2).map(e=>e.map(e=>e.map(e=>e/F.tile)))):null;L&&b.add(...L.parts),await T();let R=I?V({covered:F.covered,map:I.map,across:I.span/c,lamp:N}):null;return R&&b.add(R),{object3d:f,async preload(){},update(e,t,n){let i=M(l(`pathology`,e,n),H,n);p.userData.show(i);let a=h(e,.1,.17)*(1-h(e,.78,.86));D(O,h(e,.1,.17)*(1-h(e,.86,.92)));let o=h(e,.36,.44)*(1-h(e,.67,.77));D(E,a*g(.62,.988,o)),k.forEach((t,n)=>{let r=.19+n*.058,i=h(e,r,r+.042),a=n<k.length-1?h(e,r+.058,r+.084):h(e,.4,.5);if(D(t,Math.min(1,i*5)*(1-a)*(.9-n*.1)),!t.visible)return;let{n:o}=t.userData;t.userData.place((e,t,r)=>{let a=(e%(o-1)+1)/o-.5,s=e<o-1;t.set(s?a:(i-1)/2,s?(1-i)/2:a,0);let c=g(.0042,.0028,n/2);r.set(s?c:i+1e-4,s?i+1e-4:c,1)})});let s=Math.min(1,Math.max(0,(e-.67)/.09));R?.userData.arrange(r(n)),R?.userData.show({out:Math.min(1,Math.max(0,(e-.37)/.17)),ask:Math.min(1,Math.max(0,(e-.525)/.12)),fuse:h(e,.635,.68),back:s}),L?.show({back:s,thick:i*.0021/c,fill:1-h(e,.8,.9),others:1-h(e,.88,.95),last:1-h(e,.95,1)})},dispose:()=>_(f)}}async function W(t){let r={warm:{value:new u(f)},back:{value:0},thick:{value:0},others:{value:1},last:{value:1}},i=(t,n)=>new e({glslVersion:w,transparent:!0,depthTest:!1,depthWrite:!1,uniforms:{...r,opacity:{value:t}},vertexShader:`uniform float thick; uniform float others; uniform float last; uniform float back; out float vShown; float landed(float x) { float land = 0.42 * (0.5 - x) + 0.08; return smoothstep(land + 0.28, land + 0.5, back); } ${n}`,fragmentShader:`precision highp float; in float vShown; uniform vec3 warm; uniform float opacity; out vec4 color; void main() { color = vec4(warm, vShown * opacity); }`}),a={fills:i(.5,`
    void main() { vShown = landed(position.x); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`),lines:i(1,`
    in vec2 out_; in float keep;
    void main() { vShown = landed(position.x) * mix(others, last, keep); gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy + out_ * thick * (1.0 + 2.1 * keep * (1.0 - others)), 0.0, 1.0); }`)},o=new v,s=new v;for(let e=0;e<t.length;e+=90){let r=t.slice(e,e+90);await T(),o.add(new n(new C(r.map(e=>new m(e.map(([e,t])=>({x:e,y:t})))),1),a.fills)),await T(),s.add(new n(k(r,t.at(-1)),a.lines))}for(let e of o.children)e.renderOrder=7;for(let e of s.children)e.renderOrder=8;return{parts:[o,s],show({back:e,thick:t,fill:n,others:r,last:i}){o.visible=e>0&&n>0,s.visible=e>0&&i>0,a.fills.uniforms.opacity.value=.5*n;for(let{uniforms:n}of[a.fills,a.lines])n.back.value=e,n.thick.value=t,n.others.value=r,n.last.value=i}}}export{U as createScene};