// Software 3D renderer. An ID buffer lets a tap select the visible surface, even where the bones overlap.
const links=[...map.querySelectorAll('a')],stage=document.createElement('canvas');
stage.id='stage';stage.setAttribute('aria-hidden','true');map.append(stage);
const highRes=document.createElement("canvas");
const ctx=stage.getContext('2d'),bones=[],start=2.69;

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
 introStart=null;
 const next=selected();
 if(next===target)return;
 if(target<0&&next>=0){overview=R;orbit(0,0)}
 drag=null;
 stage.style.cursor='';
 target=next;
 if(next>=0)roi=next;
 highlight(-1);
 const end=next<0?0:1;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||map.classList.contains('list')||progress===end){
  progress=end;motion=null;R=end===0?overview:superior(target);
 }else motion={arc:returnArc(R,end===0?overview:superior(target)),from:progress,end,time:performance.now(),duration:680*Math.abs(progress-end)};
 stage.style.visibility='';
 reader.hidden=target<0||!motion;
 reader.inert=!!motion;
 reader.style.opacity=target<0?"0":String(progress);
 map.classList.toggle('moving',!!motion);
 update();
}
function update(){if(!frame)frame=requestAnimationFrame(draw)}
// Sample only the visible pixels of the highlighted level. Draw behind
// the rendered spine so the halo never tints adjacent bones or hit targets.
const halo=document.createElement('canvas');
function glow(level,w,h,density){
 const mw=Math.ceil(w/2),mh=Math.ceil(h/2);
 if(halo.width!==mw||halo.height!==mh){halo.width=mw;halo.height=mh}
 const mask=halo.getContext('2d'),silhouette=mask.createImageData(mw,mh);
 for(let y=0;y<mh;y++){
  const row=Math.floor((y+.5)*H/mh)*W;
  for(let x=0;x<mw;x++){
   if(ids[row+Math.floor((x+.5)*W/mw)]===level)silhouette.data[4*(y*mw+x)+3]=255;
  }
 }
 mask.putImageData(silhouette,0,0);
 ctx.save();
 ctx.globalCompositeOperation='destination-over';
 ctx.shadowColor='rgba(187,177,255,.42)';
 ctx.shadowBlur=13*density;
 ctx.shadowOffsetX=w;
 ctx.drawImage(halo,-w,0,w,h);
 ctx.restore();
}
function draw(now){
 frame=0;if(!stage.clientWidth){if(target<0){progress=0;motion=null;R=overview;map.classList.remove('moving')}return}if(!bones.length)return;
 if(introStart!==null){
  const t=Math.min(1,Math.max(0,(now-introStart)/1150));
  turn=-.34*(1-t*t*(3-2*t));
  if(t===1)introStart=null;
  else update();
  orbit(0,0);
 }
 if(motion){
  const t=Math.max(0,Math.min(1,(now-motion.time)/motion.duration));
  progress=motion.from+(motion.end-motion.from)*t*t*(3-2*t);
  if(motion.arc)R=motion.arc(t*t*(3-2*t));
  if(t<1)update();else{progress=motion.end;R=target<0?overview:superior(target);motion=null;map.classList.remove('moving')}
 }
 // The reader and vertebra use the same eased clock in both directions.
 reader.style.opacity=target<0?"0":String(progress);
 reader.inert=!!motion;
 reader.hidden=target<0;
 const width=map.clientWidth,height=map.clientHeight;
 const narrow=matchMedia('(max-width:850px),(max-aspect-ratio:1/1)').matches;
 const inset=narrow ? (height<=540?118:154) : 0;
 // Shift the overview and labels together, leaving room for Experience on small screens.
 const shiftRight=Math.min(64,width*(narrow ? .015 : .035));
 const axisX=shiftRight+(narrow?width*.267:Math.max(width*.382,Math.min(width*.48,Math.min(334,width*.27)+height*.195)));
 const midY=(height+inset)/2;
 const fullCSS=Math.min(width*(narrow ? .495 : .48)/92,(height-inset)/(narrow?222:211));
 // Match the animation endpoint to the inline icon, even for wrapped titles.
 const icon=reader.querySelector('.boneIcon');
 const box=icon?.getBoundingClientRect();
 const detailCSS=(box?.width||60)/92;
 // Fade neighbouring levels in place. Move the selected bone along a straight
 // path from its projected centre to the title, rotating about its own centre.
 const travel=progress*progress*(2-progress);
 const unit=fullCSS+(detailCSS-fullCSS)*travel;
 const cx=axisX*(1-travel)+(box?box.left+box.width/2:0)*travel;
 const cy=midY*(1-travel)+(box?box.top+reader.scrollTop+box.height/2:0)*travel;
 // Render a high-resolution crop around the bones, not the surrounding empty page.
 // Keep the gentle lumbar curve while bringing L5 closer to L4.
 const shift=i=>[ -2.2, 2.45, 4, 2.45, .85 ][i];
 const dx=fullCSS*(1-travel)*(overview[0]*shift(roi)+overview[1]*(2-roi)*37);
 const dy=fullCSS*(1-travel)*(overview[3]*shift(roi)+overview[4]*(2-roi)*37);
 const isolated=progress>=1/6;
 const lit=hover>=0&&target<0&&!motion&&!map.classList.contains("list");
 const pad=lit?24:5;
 const halfWidth=Math.min(width/2,Math.ceil(unit*51+pad));
 const halfHeight=Math.min(height/2,Math.ceil(unit*(isolated?51:108)+pad));
 const left=Math.floor(cx+(isolated?dx:0)-halfWidth),top=Math.floor(cy-(isolated?dy:0)-halfHeight);
 const cw=Math.ceil(2*halfWidth),ch=Math.ceil(2*halfHeight);
 const moving=motion||drag?.moved||introStart!==null;
 const scale=moving?Math.min(1.55,Math.sqrt(1150000/(cw*ch))):Math.min(3.2,Math.sqrt(5300000/(cw*ch)));
 W=Math.round(cw*scale);H=Math.round(ch*scale);
 if(!W||!H)return;
 Object.assign(stage.style,{left:left+'px',top:top+'px',width:cw+'px',height:ch+'px'});
 // Resolve supersampled edges explicitly instead of relying on CSS interpolation.
 const density=Math.min(scale,window.devicePixelRatio||1);
 const outW=Math.round(cw*density),outH=Math.round(ch*density);
 if(stage.width!==outW||stage.height!==outH){stage.width=outW;stage.height=outH}
 const img=ctx.createImageData(W,H),pix=img.data,depth=new Float32Array(W*H).fill(-1000);
 ids=new Int8Array(W*H).fill(-1);

 const full=fullCSS*scale;
 const centerX=(cx-left)*scale,centerY=(cy-top)*scale;

 // Frame the selected level and let the rest of the column recede.
 for(let i=0;i<5;i++){
  const selectedLevel=i===roi&&progress>0;
  const alpha=selectedLevel?1:Math.max(0,1-progress*6);
  if(!alpha)continue;
  const {v,n,faces,buf}=bones[i],angle=(i-2)*.094,ca=Math.cos(angle),sa=Math.sin(angle);
  const active=hover===i&&target<0&&!motion;
  const [xx,xy,xz,yx,yy,yz,zx,zy,zz]=progress&&!selectedLevel?overview:R;
  const zoom=selectedLevel?unit*scale:full;
  const ox=selectedLevel?0:shift(i),oy=selectedLevel?0:(2-i)*37;
  const originX=selectedLevel?centerX+dx*scale:(axisX-left)*scale;
  const originY=selectedLevel?centerY-dy*scale:(midY-top)*scale;
  for(let j=0;j<v.length/3;j++){
   let a=v[3*j]/500,b=v[3*j+1]/500,z=v[3*j+2]/500;
   let x=a*ca-b*sa+ox,y=a*sa+b*ca+oy;
   const o=j*4;
   buf[o]=originX+zoom*(x*xx+y*xy+z*xz);
   buf[o+1]=originY-zoom*(x*yx+y*yy+z*yz);
   buf[o+2]=x*zx+y*zy+z*zz+(i===roi&&progress>0?progress*340:0);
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
    const grain=((Math.imul(p^(p>>>7),1597334677)>>>24)-128)*.028;
    const cool=f*f*f;
    p*=4;pix[p]=active?52+122*f+grain:95+151*f-21*cool+grain;
    pix[p+1]=active?51+118*f+grain:66+162*f-11*cool+grain;
    pix[p+2]=active?80+151*f+grain:47+156*f+27*cool+grain;pix[p+3]=alpha*255
   }
  }
 }
 if(outW===W&&outH===H)ctx.putImageData(img,0,0);
 else{
  if(highRes.width!==W||highRes.height!==H){highRes.width=W;highRes.height=H}
  highRes.getContext('2d').putImageData(img,0,0);
  ctx.clearRect(0,0,outW,outH);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=moving?'medium':'high';
  ctx.drawImage(highRes,0,0,outW,outH);
 }
 if(lit)glow(hover,outW,outH,density);
 if(!progress&&!map.classList.contains('list'))placeLabels(height-inset,fullCSS,cx,narrow,midY);
 // Transfer the selected top view to the heading so it scrolls with the text.
 if(target>=0&&!motion&&icon){
  const size=Math.round(92*unit*scale);
  icon.width=icon.height=size;
  icon.getContext('2d').drawImage(highRes,centerX-size/2,centerY-size/2,size,size,0,0,size,size);
  stage.style.visibility='hidden';
  if(reader.hidden){reader.hidden=false;reader.scrollTop=0}
 }

}
function hit(e){
 const r=stage.getBoundingClientRect();
 return ids?.[Math.floor((e.clientY-r.top)*H/r.height)*W+Math.floor((e.clientX-r.left)*W/r.width)]??-1
}
function highlight(i){if(i===hover)return;hover=i;links.forEach((a,j)=>a.classList.toggle('hover',i===j));update()}

stage.onpointerdown=e=>{
 if(target>=0||motion||drag||![0,1].includes(e.button))return;
 introStart=null;orbit(0,0);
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
 if(target<0&&!drag&&!turn&&!map.classList.contains('list')&&matchMedia('(prefers-reduced-motion: no-preference)').matches)introStart=performance.now();
 update()
}).catch(()=>{
 map.classList.add('list');document.body.classList.add('list','unavailable');toggle.hidden=true;render()
});
