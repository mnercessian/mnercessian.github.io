import{$t as e,B as t,Dt as n,J as r,Jt as i,Ot as a,Qt as o,R as s,U as c,Yt as l,_t as u,a as d,b as f,c as p,dn as m,et as h,g,h as _,ht as v,l as y,m as b,nt as x,o as S,q as C,tt as w,u as T,v as E,vt as D,y as O}from"./engine-Ck-fekFo.js";import{t as k}from"./brain-D-U8rcJc.js";import{n as A,r as j,t as M}from"./block-DQnOCTrk.js";var N={fine:[32,32,64],mid:[8,8,16],coarse:[2,2,4]},P={lung:[-1350,150],soft:[-160,240],bone:[-500,1300]},F=[[-1e3,-850,-150,0,60,160,320,1300],[0,.05,.17,.33,.47,.62,.81,1]],I=[[-1e3,-880,-650,-300,0,100,350,1300],[0,.08,.27,.48,.52,.6,.82,1]],L=([e,t,n],[r,i,a])=>[(e-.5)*r,(n-.5)*i,(.5-t)*a];function R(e,[t,n]){let r=0;for(;r<t.length-2&&e>t[r+1];)r++;return n[r]+(e-t[r])/(t[r+1]-t[r])*(n[r+1]-n[r])}function z({curve:[e,t],air:n},r){let i=Array.isArray(r[0])?r:[r,[0,1]];return Uint8Array.from({length:256},(r,a)=>{let o=(a/255-n)/(1-n);return o<0?0:Math.round(255*Math.min(1,Math.max(0,R(R(o,[t,e]),i))))})}function B(e,[t,n,r]){let[i,a,o]=[t/4,n/4,r/4],s=new Float64Array(i*a*o),c=new Float64Array(s.length);for(let o=0;o<t*n*r;o++){let r=(o%t>>2)+i*((Math.floor(o/t)%n>>2)+a*(Math.floor(o/(t*n))>>2));s[r]+=e[o*2]*e[o*2+1],c[r]+=e[o*2+1]}let l=new Uint8Array(s.length*2);return s.forEach((e,t)=>l.set([c[t]?Math.round(e/c[t]):0,Math.round(c[t]/64)],t*2)),l}var V=[[.39,.445,1],[.45,.5,2],[.51,.555,0],[.56,.605,2],[.612,.637,1],[.642,.667,2],[.695,.745,0]];function H(e){let t=0;for(let[n,r,i]of V)if(e>=r)t=i;else return e>n?t+(i-t)*g(e,n,r):t;return t}var U=(t,n)=>new e({glslVersion:w,side:1,transparent:!0,depthTest:!1,depthWrite:!1,premultipliedAlpha:!0,blending:1,uniforms:t,vertexShader:M,fragmentShader:`precision highp sampler3D; in vec3 vAt; in vec3 vFrom; out vec4 light; ${n}`}),W=`
  uniform sampler3D block; uniform sampler2D plain; uniform sampler2D look; uniform float looked; uniform float clear;
  uniform vec3 size; uniform float shown; uniform float stride; uniform float cut; uniform float top; uniform float grain;
  float at(vec3 p) { vec3 q = p / size + 0.5; return textureLod(block, vec3(q.x, 1.0 - q.z, q.y), 0.0).r; }
  float him(vec3 p) { return smoothstep(0.03, 0.10, at(p)); }
  float gray(sampler2D shades, float v) { return textureLod(shades, vec2((v * 255.0 + 0.5) / 256.0, 0.5), 0.0).r; }
  void main() {
    vec3 way = normalize(vAt - vFrom);
    vec3 a = (-0.5 * size - vFrom) / way, b = (vec3(0.5 * size.x, top, cut) - vFrom) / way;
    vec3 near = min(a, b), far = max(a, b);
    float from = max(max(near.x, near.y), max(near.z, 0.0)), to = min(far.x, min(far.y, far.z));
    vec3 sum = vec3(0.0);
    float through = 1.0, shade = 1.0;
    bool met = false;
    for (int i = 0; i < 520; i++) {
      if (from > to || through < 0.02) break;
      vec3 p = vFrom + way * from;
      from += stride;
      float v = at(p);
      float solid = smoothstep(0.03, 0.10, v);
      if (solid < 0.004) continue;
      if (!met) {
        met = true;
        if (cut - p.z > 3.0 * grain && top - p.y > 3.0 * grain) { // past the flat faces: his outside, in soft light
          vec2 e = vec2(2.5 * grain, 0.0);
          vec3 slope = vec3(him(p + e.xyy) - him(p - e.xyy), him(p + e.yxy) - him(p - e.yxy), him(p + e.yyx) - him(p - e.yyx));
          float lit = 0.5 - 0.5 * dot(slope / (length(slope) + 0.02), normalize(vec3(-0.5, 0.6, 0.62)));
          shade = 0.10 + 0.42 * lit * lit;
        }
      }
      float usual = gray(plain, v);
      float dense = mix(clear, 0.75, smoothstep(0.10, 0.17, usual)); // lungs are clear enough to look into
      float kept = 1.0 - pow(1.0 - dense * solid, stride / 0.001);
      sum += through * kept * pow(mix(usual, gray(look, v), looked), 2.2) * shade * vec3(0.97, 0.99, 1.0);
      through *= 1.0 - kept;
    }
    light = vec4(sum, 1.0 - through) * shown;
  }`,G=`
  uniform sampler3D fine; uniform sampler3D middle; uniform sampler3D coarse;
  uniform vec3 size; uniform float shown; uniform float level; uniform float cut; uniform float low; uniform float glow; uniform float pixel; uniform float sweeping;
  vec3 S; vec3 eye; vec3 way; vec3 clipLow;
  vec3 weights(float l) { return l < 1.0 ? mix(vec3(1.0, 0.0, 0.0), vec3(0.40, 0.60, 0.0), l) : mix(vec3(0.40, 0.60, 0.0), vec3(0.24, 0.40, 0.36), l - 1.0); }
  vec2 cell(sampler3D grid, vec3 q) { ivec3 n = textureSize(grid, 0); return texelFetch(grid, clamp(ivec3(q * vec3(n)), ivec3(0), n - 1), 0).rg; }
  // Where a line of sight goes into a box and which side it meets; x > y when it misses.
  vec2 meet(vec3 lo, vec3 hi, out int side) {
    vec3 a = (max(lo, clipLow) - eye) / way, b = (hi - eye) / way;
    vec3 near = min(a, b), far = max(a, b);
    side = near.x > near.y ? (near.x > near.z ? 0 : 2) : (near.y > near.z ? 1 : 2);
    if (any(greaterThan(clipLow, hi))) return vec2(1.0, 0.0);
    return vec2(max(near.x, max(near.y, near.z)), min(far.x, min(far.y, far.z)));
  }
  vec3 sum = vec3(0.0);
  float through = 1.0;
  float toEdge(vec3 lo, vec3 hi, vec3 h, int side) {
    vec3 inside = min(h - max(lo, clipLow), hi - h);
    return side == 0 ? min(inside.y, inside.z) : side == 1 ? min(inside.x, inside.z) : min(inside.x, inside.y);
  }
  float outline(float edge, float t) { return smoothstep(1.8 * t * pixel + 0.0004, 0.6 * t * pixel, edge); }
  void add(vec3 lo, vec3 hi, float t, int side, vec3 q, float l, float rim, float there) { // rim: how bright its outline is
    vec3 w = weights(l);
    vec2 f = cell(fine, q), m = cell(middle, q), c = cell(coarse, q);
    float full = dot(w, vec3(f.y, m.y, c.y));
    float tone = dot(w, vec3(f.x * f.y, m.x * m.y, c.x * c.y)) / max(full, 0.001);
    vec3 h = eye + way * t;
    float soft = clamp(toEdge(lo, hi, h, side) / (t * pixel) + 0.35, 0.0, 1.0);
    float kept = smoothstep(0.04, 0.55, full) * mix(0.42, 1.0, smoothstep(0.07, 0.20, tone)) * soft * there;
    float facing = side == 1 ? 1.0 : side == 2 ? (way.z < 0.0 ? 0.78 : 0.4) : 0.52;
    float fresh = sweeping * smoothstep(0.03, 0.0, h.z - low);
    sum += through * kept * ((pow(tone, 2.2) * 1.05 + 0.004) * facing * (1.0 + glow) + 0.10 * rim + 0.35 * fresh * (0.2 + tone)) * vec3(0.95, 0.98, 1.0);
    through *= 1.0 - kept;
  }
  void main() {
    S = size.xzy;
    vec3 d = normalize(vAt - vFrom);
    way = vec3(d.x, -d.z, d.y);
    way += vec3(lessThan(abs(way), vec3(1e-5))) * 1e-5;
    eye = vec3(vFrom.x, -vFrom.z, vFrom.y) + 0.5 * S;
    clipLow = vec3(-1.0, cut, low);
    float stage = level < 1.0 ? 0.0 : 1.0;
    vec3 n = level < 1.0 ? vec3(8.0, 8.0, 16.0) : vec3(2.0, 2.0, 4.0);
    vec3 big = S / n;
    float gap = level < 1.0 ? 0.0034 : 0.009, small = level < 1.0 ? 0.0012 : 0.0034;
    int side;
    vec2 whole = meet(vec3(0.0), S, side);
    if (whole.x > whole.y) discard;
    vec3 p = eye + way * (max(whole.x, 0.0) + 1e-5);
    vec3 P = clamp(floor(p / big), vec3(0.0), n - 1.0);
    vec3 go = sign(way), pace = big / abs(way);
    vec3 next = ((P + max(go, 0.0)) * big - eye) / way;
    for (int i = 0; i < 34; i++) {
      // Each block starts a moment after the one above it.
      float late = 0.35 * (1.0 - (P.z + 0.5) / n.z);
      float t = level - stage;
      t = clamp((t - late * (1.0 - t) * t * 2.0), 0.0, 1.0);
      vec3 lo = P * big + 0.5 * gap * t, hi = (P + 1.0) * big - 0.5 * gap * t;
      vec2 span = meet(lo, hi, side);
      if (span.x < span.y && span.y > 0.0) {
        if (t > 0.999) {
          vec3 h = eye + way * span.x;
          add(lo, hi, span.x, side, (P + clamp((h - lo) / (hi - lo), 0.001, 0.999)) / n, stage + 1.0, outline(toEdge(lo, hi, h, side), span.x), 1.0);
        } else {
          vec3 bit = (hi - lo) / 4.0;
          float room = 0.5 * small * (1.0 - t);
          vec3 r = (eye + way * (max(span.x, 0.0) + 1e-6) - lo) / bit;
          vec3 C = clamp(floor(r), vec3(0.0), vec3(3.0));
          vec3 step2 = bit / abs(way);
          vec3 next2 = (lo + (C + max(go, 0.0)) * bit - eye) / way;
          bool behind = false;
          for (int j = 0; j < 12; j++) {
            vec3 l2 = lo + C * bit + room, h2 = lo + (C + 1.0) * bit - room;
            int s2;
            vec2 hit = meet(l2, h2, s2);
            if (hit.x < hit.y && hit.y > 0.0) {
              vec3 h = eye + way * hit.x;
              vec3 q = (P + (C + clamp((h - l2) / (h2 - l2), 0.001, 0.999)) / 4.0) / n;
              // As the block forms, its own outline takes over from those of the bits in it; the finest have none.
              float rim = mix(stage * outline(toEdge(l2, h2, h, s2), hit.x), outline(toEdge(lo, hi, h, s2), hit.x), t);
              add(l2, h2, hit.x, s2, q, stage + t, rim, behind ? 1.0 - t : 1.0); // a whole block is only its outside
              behind = true;
              if (through < 0.02) break;
            }
            if (next2.x < next2.y && next2.x < next2.z) { C.x += go.x; next2.x += step2.x; }
            else if (next2.y < next2.z) { C.y += go.y; next2.y += step2.y; }
            else { C.z += go.z; next2.z += step2.z; }
            if (any(lessThan(C, vec3(0.0))) || any(greaterThan(C, vec3(3.0)))) break;
          }
        }
        if (through < 0.02) break;
      }
      if (next.x < next.y && next.x < next.z) { P.x += go.x; next.x += pace.x; }
      else if (next.y < next.z) { P.y += go.y; next.y += pace.y; }
      else { P.z += go.z; next.z += pace.z; }
      if (any(lessThan(P, vec3(0.0))) || any(greaterThanEqual(P, n))) break;
    }
    light = vec4(sum, 1.0 - through) * shown;
  }`,K=`
  uniform sampler3D block; uniform sampler2D plain; uniform vec3 size; uniform vec3 corner; uniform float apart; uniform float shown; uniform float pixel;
  void main() {
    vec3 S = size.xzy, way = normalize(vAt - vFrom);
    way = vec3(way.x, -way.z, way.y);
    way += vec3(lessThan(abs(way), vec3(1e-5))) * 1e-5;
    vec3 eye = vec3(vFrom.x, -vFrom.z, vFrom.y) + 0.5 * S;
    vec3 a = -eye / way, b = (S - eye) / way, bit = S / 4.0;
    vec3 near = min(a, b), go = sign(way);
    float from = max(max(near.x, near.y), max(near.z, 0.0)) + 1e-6;
    vec3 C = clamp(floor((eye + way * from) / bit), vec3(0.0), vec3(3.0));
    vec3 next = ((C + max(go, 0.0)) * bit - eye) / way, pace = bit / abs(way);
    light = vec4(0.0);
    for (int j = 0; j < 12; j++) {
      vec3 lo = (C + 0.13 * apart) * bit, hi = (C + 1.0 - 0.13 * apart) * bit;
      vec3 x = (lo - eye) / way, y = (hi - eye) / way, n = min(x, y), f = max(x, y);
      float t = max(n.x, max(n.y, n.z));
      if (t < min(f.x, min(f.y, f.z))) {
        vec3 h = clamp((eye + way * t - lo) / (hi - lo), 0.0, 0.9999);
        vec3 voxel = (floor(h * vec3(8.0, 8.0, 4.0)) + 0.5) / vec3(8.0, 8.0, 4.0);
        vec3 q = corner + (C + voxel) / vec3(32.0, 32.0, 64.0);
        float tone = textureLod(plain, vec2((textureLod(block, q, 0.0).r * 255.0 + 0.5) / 256.0, 0.5), 0.0).r;
        bool sideways = n.x > n.y && n.x > n.z, above = !sideways && n.z > n.y;
        vec3 inside = min(h, 1.0 - h) * (hi - lo);
        float edge = sideways ? min(inside.y, inside.z) : above ? min(inside.x, inside.y) : min(inside.x, inside.z);
        float lit = sideways ? 0.5 : above ? 0.8 : 1.0;
        light = vec4(((pow(tone, 2.2) + 0.012) * lit + 0.10 * smoothstep(2.0, 0.7, edge / (t * pixel))) * vec3(0.97, 0.99, 1.0), 1.0) * shown;
        return;
      }
      if (next.x < next.y && next.x < next.z) { C.x += go.x; next.x += pace.x; }
      else if (next.y < next.z) { C.y += go.y; next.y += pace.y; }
      else { C.z += go.z; next.z += pace.z; }
      if (any(lessThan(C, vec3(0.0))) || any(greaterThan(C, vec3(3.0)))) break;
    }
  }`;async function q({renderer:e,tier:t,assetBase:a,opened:[o,c,u]}){var d,f;let{meta:p,block:h,extra:g}=await A({renderer:e,folder:`${a}medical/chest-scan-${t}/`,extra:`patches.bin`}),[_,v,y]=p.shape.map((e,t)=>e*p.spacing_mm[t]/1e3),b=new m(_,y,v),S=e=>{let t=new r(z(p,e),256,1,l);return t.minFilter=t.magFilter=D,t.needsUpdate=!0,t},w={block:{value:h.texture},size:{value:b},plain:{value:S(F)}},T={value:.001},k=new s(_,y,v),j=p.spacing_mm[0]/1e3,M=(e,t)=>(e.renderOrder=t,e.frustumCulled=!1,e),R=[`lung`,`soft`,`bone`].map(e=>{let r=M(new n(k,U({...w,look:{value:S(P[e])},looked:{value:0},clear:{value:.055},shown:{value:1},cut:{value:0},top:{value:y/2},stride:{value:j*{high:.6,mid:.8,low:1}[t]},grain:{value:j}},W)),e===`soft`?3:2),i=M(O([_,y,v],`#4c5662`,.55),2);return r.add(i),r}),V=R[1].material.uniforms.look.value,H=S(I),q=(d=new Uint8Array(g),f=B(d,N.fine),{fine:d,mid:f,coarse:B(f,N.mid)}),J=e=>{let t=new C(q[e],...N[e]);return t.format=i,t.unpackAlignment=1,t.needsUpdate=!0,{value:t}},Y=M(new n(k,U({size:w.size,fine:J(`fine`),middle:J(`mid`),coarse:J(`coarse`),pixel:T,shown:{value:1},level:{value:0},cut:{value:0},low:{value:0},glow:{value:0},sweeping:{value:0}},G)),4);Y.onBeforeRender=(e,t,n)=>{T.value=2/(n.projectionMatrix.elements[5]*(e.getRenderTarget()?.height??e.domElement.height))};let X=[_/N.mid[0],y/N.mid[2],v/N.mid[1]],Z=new m(o/N.mid[0],c/N.mid[1],u/N.mid[2]),Q=M(new n(new s(...X),U({block:w.block,plain:w.plain,size:{value:new m(...X)},corner:{value:Z},apart:{value:0},shown:{value:1},pixel:T},K)),6),$=new x;return $.add(...R,Y),$.userData={size:[_,y,v],blockSize:X,opened:Q,openedAt:L([(o+.5)/N.mid[0],(c+.5)/N.mid[1],(u+.5)/N.mid[2]],[_,y,v]),nodule:{at:L(p.nodule.center,[_,y,v]),size:[p.nodule.size_mm[0],p.nodule.size_mm[2],p.nodule.size_mm[1]].map(e=>e/1e3)},show({cut:e,patchCut:t,apart:n,slot:r,patched:i,level:a,glow:o,sweeping:s,found:c,shown:l}){if($.visible=l>.002,R.forEach((t,a)=>{let o=t.material.uniforms,s=(a-1)*n;t.position.set(r[0]*s,r[1]*s,0),t.visible=(a===1||n>.002)&&i<1,o.shown.value=a===1?l:Math.min(1,n*5),E(t.children[0],o.shown.value),o.looked.value=Math.min(1,n*1.6),o.clear.value=.055+(a===0?.4*o.looked.value:0),o.cut.value=v*(.5-e),o.top.value=y*(.5-i)}),c){let{look:e,looked:t,clear:n}=R[1].material.uniforms;[e.value,t.value,n.value]=[H,1,.16]}else R[1].material.uniforms.look.value=V;let u=Y.material.uniforms;Y.visible=i>0,u.cut.value=v*t,R[1].renderOrder=y*(.5-i)>.08?5:3,u.low.value=y*(1-i),u.level.value=a,u.glow.value=o,u.sweeping.value=s},release(){h.dispose();for(let e of[V,H,w.plain.value,...[`fine`,`middle`,`coarse`].map(e=>Y.material.uniforms[e].value),...R.map(e=>e.material.uniforms.look.value)])e.dispose()}},$}var J=[4,3,9],Y=.375,X=.262,Z=[.505,.5575,.6085,.6395,.681],Q=e=>Math.max(0,...Z.map(t=>1-Math.abs(e-t)/.022));async function $({renderer:e,tier:n,assetBase:r}){let i=new o;i.background=new c(S),i.fog=new h(S,2,34),p(i,{sky:1.4,sun:2});let s=f(`radiology`),l=await j({assetBase:r});await T();let C=await k({renderer:e,assetBase:r});await T(),s.add(l),C&&s.add(C);let w=await q({renderer:e,tier:n,assetBase:r,opened:J}).catch(()=>null);i.add(s);let D=()=>{};if(w){let{size:e,blockSize:n,opened:r,openedAt:o,nodule:s}=w.userData,c=new x;c.add(r,O(n,`#ffffff`,.55));let l=O(n,`#ffffff`,.9);l.position.set(...o);let f=[[-1,1],[1,-1],[-1,-1],[1,1]],p=new u(new t().setFromPoints(f.flatMap(()=>[new m,new m])),new v({color:`#ffffff`,transparent:!0,opacity:.35,fog:!1}));p.frustumCulled=!1;for(let e of[l,p])e.renderOrder=5;for(let{material:e}of[l,p])e.depthTest=!1;let h=y(s.size.map(e=>e+.012),.0013,new a({color:d,transparent:!0,depthTest:!1,fog:!1}));h.position.set(...s.at),h.traverse(e=>{e.renderOrder=7}),i.add(w,c,l,p,h);let b=new m;D=(t,i)=>{let a=g(t,.285,.325)*(1-g(t,.365,.395)),s=Math.min(1,a*6),u=i?[.36,.02,.12]:[0,.36,.12];c.position.set(...o.map((e,t)=>_(e,u[t],a))),c.scale.setScalar(_(1,i?4.6:4.2,a)),c.rotation.set(.12*a,-.62*a,0),c.updateMatrix(),c.visible=s>0,r.material.uniforms.apart.value=a,r.material.uniforms.shown.value=s;for(let e of[c.children[1],l,p])E(e,s);if(s>0){let e=p.geometry.getAttribute(`position`);f.forEach(([t,r],i)=>{b.set(t*n[0]/2,r*n[1]/2,n[2]/2),e.setXYZ(i*2,o[0]+b.x,o[1]+b.y,o[2]+b.z),b.applyMatrix4(c.matrix),e.setXYZ(i*2+1,b.x,b.y,b.z)}),e.needsUpdate=!0}let d=i?[e[0]*1.13,0]:[0,-e[1]*1.1],m=g(t,.2,.28),v=1-g(t,.885,.915),y=g(t,.725,.785);w.userData.show({cut:_(Y,X,g(t,.735,.8)),patchCut:Y,apart:g(t,.03,.1)*(1-g(t,.15,.21)),slot:d,patched:m*(1-y),level:H(t),glow:.55*Q(t),shown:v,found:t>.5,sweeping:Math.min(1,6*m*(1-m)+6*y*(1-y))});let x=g(t,.768,.81);E(h,x*v),h.scale.setScalar(_(2.4,1,x))}}return{object3d:i,async preload(){},update(e,t,n){E(l,_(1,.12,g(e,.02,.1))+.6*g(e,.88,1)),C?.userData.show(g(e,.84,.94)),D(e,n>=1)},dispose(){w?.userData.release(),C?.userData.release(),b(i)}}}export{$ as createScene};