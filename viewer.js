// Interactive 3D renderer. An ID buffer lets a tap select the visible surface, even where the bones overlap.
const links=[...map.querySelectorAll('a')],stage=document.createElement('canvas');
stage.id='stage';stage.setAttribute('aria-hidden','true');map.append(stage);
const highRes=document.createElement("canvas");
const ctx=stage.getContext('2d'),bones=[],start=2.69;

// Keep the meshes on the GPU for motion. The stationary renderer below
// still resolves the high-resolution image and exact click targets.
function motionRenderer(){
 const surface=document.createElement('canvas');
 const gl=surface.getContext('webgl',{antialias:true,alpha:true,failIfMajorPerformanceCaveat:true});
 if(!gl)return null;
 function shader(kind,source){
  const sh=gl.createShader(kind);
  gl.shaderSource(sh,source);gl.compileShader(sh);return sh;
 }
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,`
  attribute vec3 position;
  attribute vec4 normal;
  uniform mat3 rotation;
  uniform vec4 level;
  uniform vec4 projection;
  uniform float lift;
  varying mediump float light;
  void main(){
   mat2 tilt=mat2(level.x,level.y,-level.y,level.x);
   vec3 p=position/500.0;
   p.xy=tilt*p.xy+level.zw;
   vec3 view=rotation*p;
   gl_Position=vec4(projection.xy+projection.zw*view.xy,-(view.z+lift)/512.0,1.0);
   vec3 n=rotation*vec3(tilt*normal.xy,normal.z);
   float d=.5*dot(n,vec3(-.34,.78,.52))+.5;
   float rim=1.0-n.z;
   light=min(1.0,(.27+.65*d*d+.16*max(0.0,n.z)+.13*rim*rim+.08*n.x)*max(.16,normal.w));
  }`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
  precision mediump float;
  varying float light;
  uniform vec2 style;
  void main(){
   float f=light;
   vec3 bone=vec3(95.,66.,47.)+vec3(151.,162.,156.)*f+vec3(-21.,-11.,27.)*f*f*f;
   vec3 purple=vec3(52.,51.,80.)+vec3(122.,118.,151.)*f;
   float grain=(fract(fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))*52.98)-.5)*7.;
   gl_FragColor=vec4((mix(bone,purple,style.y)+grain)*(style.x/255.),style.x);
  }`));
 gl.bindAttribLocation(program,0,'position');gl.bindAttribLocation(program,1,'normal');
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
 gl.useProgram(program);
 const uniform=name=>gl.getUniformLocation(program,name);
 const rot=uniform('rotation'),level=uniform('level'),projection=uniform('projection'),lift=uniform('lift'),style=uniform('style');
 function upload(data,type=gl.ARRAY_BUFFER){
  const buffer=gl.createBuffer();gl.bindBuffer(type,buffer);gl.bufferData(type,data,gl.STATIC_DRAW);return buffer;
 }
 const meshes=bones.map(b=>[upload(b.v),upload(b.n),upload(b.faces,gl.ELEMENT_ARRAY_BUFFER)]);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CW);
 gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);
 surface.addEventListener('webglcontextlost',()=>{gpu=null;update()});
 return {
  begin(w,h){
   if(gl.isContextLost())return false;
   if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   return true;
  },
  bone(i,m,c,s,x,y,px,py,k,z,a,lit){
   const [v,n,faces]=meshes[i];
   gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0);
   gl.bindBuffer(gl.ARRAY_BUFFER,n);gl.vertexAttribPointer(1,4,gl.BYTE,true,0,0);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
   gl.uniformMatrix3fv(rot,false,[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]]);
   gl.uniform4f(level,c,s,x,y);
   gl.uniform4f(projection,2*px/surface.width-1,1-2*py/surface.height,2*k/surface.width,2*k/surface.height);
   gl.uniform1f(lift,z);gl.uniform2f(style,a,lit?1:0);
   gl.drawElements(gl.TRIANGLES,bones[i].faces.length,gl.UNSIGNED_SHORT,0);
  },
  surface
 };
}
let gpu=null,hitReady=false,cacheKey='',img,depth,lastHover=-1;
// Reuse final lighting for a new hover colour without projecting the mesh again.
function paint(pix,p,f,active,alpha){
 const grain=((Math.imul(p^(p>>>7),1597334677)>>>24)-128)*.028;
 const cool=f*f*f;
 p*=4;pix[p]=active?52+122*f+grain:95+151*f-21*cool+grain;
 pix[p+1]=active?51+118*f+grain:66+162*f-11*cool+grain;
 pix[p+2]=active?80+151*f+grain:47+156*f+27*cool+grain;pix[p+3]=alpha*255;
}

// World-up orbit. Horizontal drag turns the column, vertical drag tilts it.
let R,turn=0,pitch=.198,introStart=null;
function orbit(dx,dy){
 turn=Math.atan2(Math.sin(turn+dx),Math.cos(turn+dx));
 pitch=Math.max(-.47,Math.min(.47,pitch+dy));
 const a=start-turn,c=Math.cos(a),s=Math.sin(a),u=Math.cos(pitch),v=Math.sin(pitch);
 R=[c,0,-s,-s*v,u,-c*v,s*u,v,c*u];
 reset.hidden=introStart!==null||Math.abs(turn)<.001&&Math.abs(pitch-.198)<.001;
}
orbit(0,0);
reset.onclick=()=>{if(motion||target>=0)return;turn=0;pitch=.198;orbit(0,0);update()};
// The label column stays outside the maximum projected radius at every yaw.
function placeLabels(height,unit,cx,narrow,midY){
 // The largest horizontal radius of any rotated mesh is 47.21 units.
 const gap=narrow?Math.min(20,map.clientWidth*.04):Math.min(52,map.clientWidth*.036);
 map.style.setProperty('--column',(cx+48*unit+gap)+'px');
 const step=Math.min(Math.max(36,(height-44)/4),Math.max(48,Math.min(height*.168,Math.max(62,unit*37))));
 links.forEach((a,i)=>a.style.setProperty('--row',(midY+(i-2)*step)+'px'));
}
// Rotate back along the shortest arc to the view used for section selection.
let overview=R;
function returnArc(from,to){
 const d=from.map((_,i)=>{
  const a=3*Math.floor(i/3),b=3*(i%3);
  return to[a]*from[b]+to[a+1]*from[b+1]+to[a+2]*from[b+2];
 });
 const angle=Math.acos(Math.max(-1,Math.min(1,(d[0]+d[4]+d[8]-1)/2)));
 if(angle<.00001)return ()=>to;
 let axis=[d[7]-d[5],d[2]-d[6],d[3]-d[1]];
 if(Math.PI-angle<.00001){
  const k=[0,1,2].sort((a,b)=>d[b*4]-d[a*4])[0];
  axis=[0,1,2].map(i=>d[i*3+k]+Number(i===k));
 }
 const len=Math.hypot(...axis),[x,y,z]=axis.map(v=>v/len);
 return f=>{
  if(f>=1)return to;
  const c=Math.cos(angle*f),s=Math.sin(angle*f),h=1-c;
  const m=[c+h*x*x,h*x*y-s*z,h*x*z+s*y,h*y*x+s*z,c+h*y*y,h*y*z-s*x,h*z*x-s*y,h*z*y+s*x,c+h*z*z];
  return from.map((_,j)=>{let a=j-j%3,b=j%3;return m[a]*from[b]+m[a+1]*from[b+3]+m[a+2]*from[b+6]});
 }
}
let hover=-1,drag=null,frame=0,ids,W,H;
const selected=sectionIndex;
let target=selected(),roi=target,progress=target<0?0:1,motion=null;
// Rotate each upper endplate toward the viewer, correcting the lumbar curve.
function superior(i){
 const angle=(i-2)*.094,c=Math.cos(angle),s=Math.sin(angle);
 return [0,0,-1,-c,-s,0,-s,c,0]
}
if(target>=0)R=superior(target);
function focusRegion(){
 if(document.body.classList.contains("unavailable")){target=selected();reader.hidden=target<0;return}
 introStart=null;
 const next=selected();
 if(next===target)return;
 stopFlight();
 if(target<0&&next>=0){overview=R;orbit(0,0)}
 drag=null;
 stage.style.cursor='';
 const enlarged=next>=0&&hover===next;
 target=next;
 if(next>=0)roi=next;
 highlight(-1);
 const end=next<0?0:1;
 if(!stage.animate||matchMedia('(prefers-reduced-motion: reduce)').matches||map.classList.contains('list')||progress===end){
  progress=end;motion=null;R=end===0?overview:superior(target);
 }else motion={enlarged,arc:returnArc(R,end===0?overview:superior(target)),from:progress,end,duration:Math.max(80,570*Math.abs(progress-end))};
 stage.style.visibility=target>=0&&!motion?'hidden':'';
 reader.hidden=target<0;
 reader.inert=!!motion;
 reader.style.opacity=target<0?"0":String(progress);
 map.classList.toggle('moving',!!motion);
 update();
}
function update(){if(!frame)frame=requestAnimationFrame(draw)}
// Keep hit testing tied to the resting pose. Zoom only the active mesh
// around its own centre so adjacent levels keep their position and scale.
const hoverScale=1.10;
const detail=document.createElement('canvas'),detailCtx=detail.getContext('2d');
let detailImage,detailDepth,detailIds,hoverBox;
function drawHighlight(i,unit,cx,cy,density){
 const originX=cx+unit*(R[0]*shift(i)+R[1]*(2-i)*37);
 const originY=cy-unit*(R[3]*shift(i)+R[4]*(2-i)*37);
 const size=104*unit*hoverScale;
 const n=Math.max(1,Math.min(960,Math.ceil(size*2.25)));
 if(detail.width!==n||!detailImage){
  detail.width=detail.height=n;
  detailImage=detailCtx.createImageData(n,n);
  detailDepth=new Float32Array(n*n);detailIds=new Int8Array(n*n);
 }
 detailDepth.fill(-1000);detailImage.data.fill(0);
 raster(i,R,0,0,n/2,n/2,n/104,true,n,n,detailImage.data,detailDepth,detailIds);
 detailCtx.putImageData(detailImage,0,0);
 ctx.save();
 ctx.shadowColor='rgba(187,177,255,.336)';
 ctx.shadowBlur=13*density;
 hoverBox={i,x:originX-size/2,y:originY-size/2,size,n};
 ctx.drawImage(detail,originX-size/2,originY-size/2,size,size);
 ctx.restore();
}
function layout(width,height){
 const narrow=matchMedia('(max-width:850px),(max-aspect-ratio:1/1)').matches;
 const inset=narrow ? (height<=540?154:190) : 0;
 // Shift the overview and labels together, leaving room for Experience on small screens.
 const shiftRight=Math.min(64,width*(narrow ? .015 : .035));
 const axisX=shiftRight+(narrow?width*.267:Math.max(width*.382,Math.min(width*.48,Math.min(334,width*.27)+height*.195)));
 const midY=(height+inset)/2;
 const fullCSS=Math.min(width*(narrow ? .495 : .48)/92,(height-inset)/(narrow?222:211));
 return {axisX,midY,fullCSS,narrow,inset};
}
function raster(i,m,ox,oy,originX,originY,zoom,active,W,H,pix,depth,ids){
  const {v,n,faces,buf}=bones[i],angle=(i-2)*.094,ca=Math.cos(angle),sa=Math.sin(angle);
  const [xx,xy,xz,yx,yy,yz,zx,zy,zz]=m;
  for(let j=0;j<v.length/3;j++){
   let a=v[3*j]/500,b=v[3*j+1]/500,z=v[3*j+2]/500;
   let x=a*ca-b*sa+ox,y=a*sa+b*ca+oy;
   const o=j*4;
   buf[o]=originX+zoom*(x*xx+y*xy+z*xz);
   buf[o+1]=originY-zoom*(x*yx+y*yy+z*yz);
   buf[o+2]=x*zx+y*zy+z*zz;
   a=n[o]/127;b=n[o+1]/127;z=n[o+2]/127;
   x=a*ca-b*sa;y=a*sa+b*ca;
   const nx=x*xx+y*xy+z*xz,ny=x*yx+y*yy+z*yz,nz=x*zx+y*zy+z*zz;
   let light=.5*(-.34*nx+.78*ny+.52*nz)+.5;
   buf[o+3]=Math.min(1,(.27+.65*light*light+.16*Math.max(0,nz)+.13*(1-nz)*(1-nz)+.08*nx)*Math.max(.16,n[o+3]/127));
  }
  for(let k=0;k<faces.length;k+=3){
   const a=faces[k]*4,b=faces[k+1]*4,c=faces[k+2]*4,x=buf[a],y=buf[a+1],u=buf[b]-x,vv=buf[b+1]-y,r=buf[c]-x,s=buf[c+1]-y,det=u*s-vv*r;
   if(det<.0001)continue;
   const x0=Math.max(0,Math.ceil(x+Math.min(0,u,r))),x1=Math.min(W-1,Math.floor(x+Math.max(0,u,r))),y0=Math.max(0,Math.ceil(y+Math.min(0,vv,s))),y1=Math.min(H-1,Math.floor(y+Math.max(0,vv,s)));
   for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
    let h=((px-x)*s-(py-y)*r)/det,l=((py-y)*u-(px-x)*vv)/det,m=1-h-l;
    if(h<-.00001||l<-.00001||m<-.00001)continue;
    let p=py*W+px,t=buf[a+2]*m+buf[b+2]*h+buf[c+2]*l;
    if(t<=depth[p])continue;
    depth[p]=t;ids[p]=i;
    let f=buf[a+3]*m+buf[b+3]*h+buf[c+3]*l;
    paint(pix,p,f,active,1);
   }
  }
}
// Reuse one small render target throughout the flight. Movement and scale
// are composited independently of the mesh so they stay smooth on slow frames.
const flightCanvas=document.createElement('canvas');
const flightCtx=flightCanvas.getContext('2d');
const side=320;
flightCanvas.width=flightCanvas.height=side;
const tile=flightCtx.createImageData(side,side);
const tileDepth=new Float32Array(side*side),tileIds=new Int8Array(side*side);
const shift=i=>[ -2.2, 2.45, 4, 2.45, .85 ][i];
function paintTile(i,rotation){
 tileDepth.fill(-1000);tile.data.fill(0);
 raster(i,rotation,0,0,side/2,side/2,side/104,false,side,side,tile.data,tileDepth,tileIds,false);
 flightCtx.putImageData(tile,0,0);
}
function stopFlight(){
 if(!motion)return;
 motion.animations?.forEach(a=>a.cancel());
 motion.surface?.remove();
 motion=null;
}
function startFlight(now,width,height){
 const m=motion;
 const {axisX,midY,fullCSS}=layout(width,height);
 const box=reader.querySelector('.boneIcon').getBoundingClientRect();
 const x=axisX+fullCSS*(overview[0]*shift(roi)+overview[1]*(2-roi)*37);
 const y=midY-fullCSS*(overview[3]*shift(roi)+overview[4]*(2-roi)*37);
 const destX=box.left+box.width/2,destY=box.top+reader.scrollTop+box.height/2;
 const transform=p=>{
  const k=((1-p)*fullCSS*(m.enlarged?hoverScale:1)+p*box.width/92)*104/side;
  return 'translate3d('+((1-p)*x+p*destX-side/2)+'px,'+((1-p)*y+p*destY-side/2)+'px,0) scale('+k+')';
 };
 const canvas=m.surface=gpu?.surface||flightCanvas;
 canvas.setAttribute('aria-hidden','true');
 canvas.style.cssText='position:absolute;inset:0 auto auto 0;width:'+side+'px;height:'+side+'px;pointer-events:none;will-change:transform';
 map.append(canvas);
 const timing={duration:m.duration,easing:'cubic-bezier(.333,0,.667,1)',fill:'both'};
 m.animations=[canvas.animate([{transform:transform(m.from)},{transform:transform(m.end)}],timing)];
 if(m.end)m.animations.push(reader.animate([{opacity:m.from},{opacity:1}],timing));
 if(stage.width>0){
  const fade=Math.min(110,m.duration);
  m.animations.push(stage.animate([{opacity:Math.max(0,1-m.from*6)},{opacity:m.end?0:1}],
    {duration:fade,delay:m.end?0:m.duration-fade,fill:'both'}));
 }
 m.time=now;
}
function fly(now){
 if(!motion.surface)startFlight(now,map.clientWidth,map.clientHeight);
 const m=motion;
 const t=Math.min(1,Math.max(0,(now-m.time)/m.duration));
 const ease=t*t*(3-2*t);
 progress=m.from+(m.end-m.from)*ease;
 R=m.arc(ease);
 if(t<1){
  if(gpu&&m.surface===gpu.surface&&gpu.begin(side,side)){
   const angle=(roi-2)*.094;
   gpu.bone(roi,R,Math.cos(angle),Math.sin(angle),0,0,side/2,side/2,side/104,0,1,false);
  }else if(m.surface===flightCanvas)paintTile(roi,R);
  else {stopFlight();progress=target<0?0:1;R=target<0?overview:superior(target);return false}
  update();return true;
 }
 stopFlight();return false;
}
function draw(now){
 frame=0;if(!stage.clientWidth){if(target<0){progress=0;stopFlight();R=overview;map.classList.remove('moving')}return}if(!bones.length)return;
 if(introStart!==null){
  const t=Math.min(1,Math.max(0,(now-introStart)/1150));
  turn=-.34*(1-t*t*(3-2*t));
  if(t===1)introStart=null;
  else update();
  orbit(0,0);
 }
 if(motion&&fly(now))return;
 map.classList.remove('moving');
 reader.style.opacity=target<0?'0':'1';
 reader.inert=false;
 reader.hidden=target<0;
 if(target>=0){
  const icon=reader.querySelector('.boneIcon');
  if(icon){
   paintTile(target,superior(target));
   const size=Math.round(side*92/104);
   icon.width=icon.height=size;
   icon.getContext('2d').drawImage(flightCanvas,(side-size)/2,(side-size)/2,size,size,0,0,size,size);
  }
  stage.style.visibility='hidden';
  return;
 }
 const width=map.clientWidth,height=map.clientHeight;
 const {axisX,midY,fullCSS,narrow,inset}=layout(width,height);
 const cx=axisX,cy=midY,unit=fullCSS;
 const lit=hover>=0&&target<0&&!motion&&!map.classList.contains("list");
 const pad=28;
 const halfWidth=Math.min(width/2,Math.ceil(unit*51+pad));
 const halfHeight=Math.min(height/2,Math.ceil(unit*108+pad));
 const left=Math.floor(cx-halfWidth),top=Math.floor(cy-halfHeight);
 const cw=Math.ceil(2*halfWidth),ch=Math.ceil(2*halfHeight);
 const moving=!!(drag?.moved||introStart!==null);
 const budget=moving?(gpu?1150000:480000):5300000;
 const scale=Math.min(moving?(gpu?1.55:1.15):3.2,Math.sqrt(budget/(cw*ch)));
 W=Math.round(cw*scale);H=Math.round(ch*scale);
 if(!W||!H)return;
 Object.assign(stage.style,{left:left+'px',top:top+'px',width:cw+'px',height:ch+'px'});
 // Resolve supersampled edges explicitly instead of relying on CSS interpolation.
 const density=Math.min(scale,window.devicePixelRatio||1);
 const outW=Math.round(cw*density),outH=Math.round(ch*density);
 if(stage.width!==outW||stage.height!==outH){stage.width=outW;stage.height=outH}
 const accelerated=moving&&gpu&&gpu.begin(W,H);
 const key=!moving&&!progress?[width,height,W,H,turn,pitch,...R].join(','):'';
 const reuse=key&&key===cacheKey;
 cacheKey=key;
 hitReady=!accelerated;
 if(hitReady&&!reuse){
  if(!img||img.width!==W||img.height!==H)img=ctx.createImageData(W,H);
  else img.data.fill(0);
  if(!depth||depth.length<W*H)depth=new Float32Array(W*H);
  depth.fill(-1000,0,W*H);
  if(!ids||ids.length<W*H)ids=new Int8Array(W*H);
  ids.fill(-1,0,W*H);
 }
 const pix=img?.data;


 const full=fullCSS*scale;
 


 if(!reuse)for(let i=0;i<5;i++){
  const a=(i-2)*.094,ox=shift(i),oy=(2-i)*37;
  const x=(axisX-left)*scale,y=(midY-top)*scale;
  if(accelerated)gpu.bone(i,R,Math.cos(a),Math.sin(a),ox,oy,x,y,full,0,1,hover===i);
  else raster(i,R,ox,oy,x,y,full,false,W,H,pix,depth,ids);
 }
 // Hide the original silhouette under the enlarged one. Reuse the other
 // four bones, including lighting and grain, without another mesh pass.
 if(key&&(!reuse||lastHover!==hover)){
  for(let p=0;p<W*H;p++){
   if(ids[p]===hover&&hover>=0)pix[4*p+3]=0;
   else if(reuse&&lastHover>=0&&ids[p]===lastHover)pix[4*p+3]=255;
  }
  lastHover=hover;
 }
 if(accelerated){
  ctx.clearRect(0,0,outW,outH);
  ctx.imageSmoothingQuality='low';
  ctx.drawImage(gpu.surface,0,0,outW,outH);
 }else if(outW===W&&outH===H)ctx.putImageData(img,0,0);
 else{
  if(highRes.width!==W||highRes.height!==H){highRes.width=W;highRes.height=H}
  highRes.getContext('2d').putImageData(img,0,0);
  ctx.clearRect(0,0,outW,outH);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=moving?'medium':'high';
  ctx.drawImage(highRes,0,0,outW,outH);
 }
 hoverBox=null;
 if(lit&&key)drawHighlight(hover,fullCSS*density,(axisX-left)*density,(midY-top)*density,density);
 if(!progress&&!map.classList.contains('list')&&!reuse)placeLabels(height-inset,fullCSS,cx,narrow,midY);
}
function hit(e){
 if(!hitReady)return -1;
 const r=stage.getBoundingClientRect();
 if(hoverBox&&hoverBox.i===hover){
  const {x,y,size,n}=hoverBox;
  const u=Math.floor(((e.clientX-r.left)*stage.width/r.width-x)*n/size);
  const v=Math.floor(((e.clientY-r.top)*stage.height/r.height-y)*n/size);
  if(u>=0&&u<n&&v>=0&&v<n&&detailImage.data[4*(v*n+u)+3])return hover;
 }
 return ids?.[Math.floor((e.clientY-r.top)*H/r.height)*W+Math.floor((e.clientX-r.left)*W/r.width)]??-1
}
function highlight(i){if(i===hover)return;hover=i;links.forEach((a,j)=>a.classList.toggle('hover',i===j));update()}

stage.onpointerdown=e=>{
 if(target>=0||motion||drag||![0,1].includes(e.button))return;
 const needHit=!hitReady&&bones.length;
 introStart=null;orbit(0,0);
 if(needHit){cancelAnimationFrame(frame);draw(performance.now())}
 e.preventDefault();stage.setPointerCapture(e.pointerId);
 drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,id:target<0&&!motion?hit(e):-1,moved:false};
};
stage.onpointermove=e=>{
 if(target>=0||motion)return;
 if(!drag){
  const id=target<0&&!motion?hit(e):-1;
  highlight(id);stage.style.cursor=id<0?'grab':'pointer';return;
 }
 if(e.pointerId!==drag.pointer)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)<4)return;

 drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;
 stage.style.cursor='grabbing';highlight(-1);
 // Equal drag sensitivity in either direction, including across the full-turn seam.
 const yawGain=Math.PI/Math.min(360,map.clientWidth*.29);
 const tiltGain=2.8/Math.min(490,Math.max(320,stage.clientWidth));
 orbit(dx*yawGain,dy*tiltGain);update();
};
stage.onpointerup=e=>{
 if(!drag||drag.pointer!==e.pointerId)return;
 if(!drag.moved&&drag.id>=0&&e.button===0)links[drag.id].click();
 drag=null;stage.style.cursor='grab';highlight(-1);update();
};
stage.onpointercancel=stage.onlostpointercapture=()=>{if(drag){drag=null;update()}};
stage.onpointerleave=()=>highlight(-1);
links.forEach((a,i)=>{a.onpointerenter=a.onfocus=()=>highlight(i);a.onpointerleave=a.onblur=()=>highlight(-1)});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&target>=0)back.click();
 if(target>=0||motion||map.classList.contains('list')||e.altKey||e.ctrlKey||e.metaKey)return;
 const delta={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];
 if(delta){introStart=null;e.preventDefault();orbit(...delta);update()}
});
window.addEventListener('sectionchange',focusRegion);new ResizeObserver(update).observe(map);toggle.addEventListener("click",()=>{if(introStart!==null){introStart=null;turn=0;orbit(0,0)}update()});
fetch('/bones.bin').then(r=>r.arrayBuffer()).then(data=>{
 let offset=0;
 for(let i=0;i<5;i++){
  const [count,len]=new Uint32Array(data.slice(offset,offset+8));offset+=8;
  const v=new Int16Array(data,offset,count*3);offset+=6*count;
  const n=new Int8Array(data,offset,count*4);offset+=4*count;
  const faces=new Uint16Array(data,offset,len);offset+=len*2;
  bones.push({v,n,faces,buf:new Float32Array(count*4)})
 }
 try{gpu=motionRenderer()}catch{gpu=null}
 if(target<0&&!drag&&!turn&&!map.classList.contains('list')&&matchMedia('(prefers-reduced-motion: no-preference)').matches)introStart=performance.now();
 update()
}).catch(()=>{
 map.classList.add('list');document.body.classList.add('list','unavailable');toggle.hidden=true;reader.inert=false;reader.hidden=target<0;reader.style.opacity="1";map.classList.remove("moving")
});
