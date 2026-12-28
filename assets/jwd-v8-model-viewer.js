/* Original JWD civilian craft model viewer. No dependencies, no external calls. */
(()=>{"use strict";const c=document.querySelector("[data-jwd-v8-model]");if(!c)return;
const reduce=matchMedia("(prefers-reduced-motion: reduce)"),ptr=[0,0];let gl,program,vao,count=0,loaded=false,visible=false,raf=0,last=0,failed=false,loading=false,manual=0;
const motion=()=>{try{return !reduce.matches&&localStorage.getItem("jwd-background-motion")!=="off"}catch{return !reduce.matches}};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((r,v,i)=>r+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],normal=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d)};
function view(eye,center){const z=normal(sub(eye,center)),x=normal(cross([0,0,1],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]}
function proj(aspect){const f=1/Math.tan(.40),n=.5,far=100;return [f/aspect,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]}
function mul(a,b){let r=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++){let x=0;for(let k=0;k<4;k++)x+=a[k*4+i]*b[j*4+k];r.push(x)}return r}
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
const vs=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec3 col;
layout(location=3) in float emissive;
uniform mat4 vp;
out vec3 vP,vN,vC;out float vE;
void main(){vP=p/4096.;vN=n;vC=col;vE=emissive;gl_Position=vp*vec4(vP,1.);}`;
const fs=`#version 300 es
precision highp float;
in vec3 vP,vN,vC;in float vE;
uniform vec3 eye;out vec4 outColor;
void main(){
vec3 N=normalize(vN),V=normalize(eye-vP);
vec3 R=reflect(-V,N);float f=pow(1.-max(0.,dot(N,V)),4.);
vec3 base=vC;float dark=dot(base,vec3(.2126,.7152,.0722));float metallic=mix(.65,.93,smoothstep(.08,.5,dark));
vec3 L1=normalize(vec3(.3,-.65,.95)),L2=normalize(vec3(-.7,.8,.5)),L3=normalize(vec3(-.9,-.2,.25));
float a=max(0.,dot(N,L1)),b=max(0.,dot(N,L2)),d=max(0.,dot(N,L3));
vec3 diff=base*(.10+1.05*a)+base*vec3(.15,.72,1.0)*b*.6+base*vec3(.30,.9,.95)*d*.38;
float studio=pow(max(0.,dot(R,L1)),11.0),strip=pow(max(0.,dot(R,L2)),22.0),aft=pow(max(0.,dot(R,L3)),24.0);
vec3 reflection=mix(vec3(.04,.07,.09),vec3(.5,.63,.75),smoothstep(-.4,.8,R.z));
vec3 spec=reflection*base*metallic*.8+studio*vec3(.9,.96,1.)*.65+strip*vec3(.1,.57,1.)*.50+aft*vec3(.1,.87,1.)*.35;
vec3 result=diff+spec+vec3(.08,.36,.58)*f*.25+base*vE*1.1;
result=pow(max(result,vec3(0.)),vec3(.83));result=result/(vec3(1.0)+.25*result);
outColor=vec4(result,1.);
}`;
async function init(){if(loaded||failed||loading||!motion())return;loading=true;try{
gl=c.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power",premultipliedAlpha:false});if(!gl){failed=true;loading=false;return}
program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
const res=await fetch(c.dataset.jwdV8Model,{credentials:"same-origin"});if(!res.ok)throw Error("model fetch");const data=await res.arrayBuffer();const dv=new DataView(data);if(data.byteLength<12||dv.getUint32(0,true)!==0x3844574a)throw Error("bad model");const n=dv.getUint32(4,true);count=dv.getUint32(8,true);if(12+n*14+count*4!==data.byteLength)throw Error("bad model size");
vao=gl.createVertexArray();gl.bindVertexArray(vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(data,12,n*14),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,14,0);
gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,14,6);
gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.UNSIGNED_BYTE,true,14,9);
gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.UNSIGNED_BYTE,true,14,12);
const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(data,12+n*14,count*4),gl.STATIC_DRAW);
loaded=true;loading=false;c.dataset.modelActive=String(visible);schedule();
}catch(e){loading=false;failed=true;c.dataset.modelReady="false";console.warn("JWD visual fallback",e.message)}}
let frames=0;function draw(t){raf=0;if(!loaded||!visible||document.hidden||!motion()||failed)return;if(t-last<32){schedule();return}last=t;
const rect=c.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,innerWidth<700?1:1.5);
const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(c.width!==w||c.height!==h){c.width=w;c.height=h}
const container=c.closest("[data-jwd-v8-model-track]")||c.parentElement;const r=container.getBoundingClientRect();const p=clamp((innerHeight-r.top)/(innerHeight+r.height),0,1);const a=-2.20+p*1.4+ptr[0]*.20+manual+Math.sin(t*.00035)*.04;const distance=13.9-1.0*Math.sin(p*Math.PI);
const eye=[distance*Math.cos(a),distance*Math.sin(a),5.7+ptr[1]*.55];gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.bindVertexArray(vao);gl.uniform3fv(gl.getUniformLocation(program,"eye"),eye);gl.uniformMatrix4fv(gl.getUniformLocation(program,"vp"),false,mul(proj(w/h),view(eye,[0,0,.2])));gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);c.dataset.modelFrames=String(++frames);c.dataset.modelReady="true";schedule()}
function schedule(){if(!raf&&loaded&&visible&&!document.hidden&&motion()&&!failed)raf=requestAnimationFrame(draw)}
function state(){if(!motion()||!visible||document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;c.dataset.modelActive="false";if(!motion())c.dataset.modelReady="false";return}if(loaded){c.dataset.modelReady="true";c.dataset.modelActive="true";schedule()}else init()}
new IntersectionObserver(e=>{visible=e[0].isIntersecting;state()},{rootMargin:"0px",threshold:.04}).observe(c);
c.addEventListener("pointermove",e=>{const r=c.getBoundingClientRect();ptr[0]=clamp((e.clientX-r.left)/r.width*2-1,-1,1);ptr[1]=clamp((e.clientY-r.top)/r.height*2-1,-1,1);schedule()});
c.addEventListener("pointerleave",()=>{ptr.fill(0);schedule()});document.addEventListener("visibilitychange",state);reduce.addEventListener("change",state);document.getElementById("site-motion")?.addEventListener("click",()=>setTimeout(state,0));addEventListener("storage",state);c.addEventListener("webglcontextlost",e=>{e.preventDefault();failed=true;c.dataset.modelReady="false";if(raf)cancelAnimationFrame(raf);raf=0});c.addEventListener("webglcontextrestored",()=>{failed=false;loaded=false;if(visible&&motion())init()});
document.querySelectorAll("[data-jwd-v8-model-rotate]").forEach(b=>b.addEventListener("click",()=>{manual+=Number(b.dataset.jwdV8ModelRotate)||0;schedule()}))
})();
