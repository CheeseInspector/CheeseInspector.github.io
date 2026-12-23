const names=["About","Experience","Skills","Projects","Awards"];
const paths=names.map(n=>'/'+n.toLowerCase()+'/');
const homeTitle="Luka Cepuran | Biomedical Engineering at the University of Waterloo";
const descriptions=["Explore Luka Cepuran’s biomedical engineering portfolio at the University of Waterloo, including cervical disc research, surgical models and an EMG-controlled prosthetic.","Meet Luka Cepuran, a University of Waterloo biomedical engineering student interested in medical devices, surgical implants and biomechanics.","Explore Luka Cepuran’s research and engineering experience, co-op roles and leadership at the University of Waterloo.","Luka Cepuran’s engineering skills in CAD, finite element analysis, additive manufacturing, medical imaging and programming.","Explore Luka Cepuran’s cervical disc simulations, surgical models, EMG-controlled prosthetic and engineering charity golf tournament.","Luka Cepuran’s research awards and scholarships, including the NSERC USRA and the 2026 MMEGA Best Oral Presentation award."];
function pageTitle(i){return i<0?homeTitle:names[i]+' — Luka Cepuran'}
const portraits=[['orientation','Wearing hard hats at Waterloo orientation'],['travel','Standing outside a domed church'],['golf','Walking on the golf course at sunset'],['talk','Presenting at the 2026 MMEGA Symposium']];
const projectPhotos=[
 [['implant','Titanium lattice implant on the build plate'],['spine','Printed spine model']],
 [['skull','Printed skull model'],['skull-interior','Inside the surgical model']],
 [['mechanism','Gear assembly and soldering iron'],['prosthetic','Testing the EMG-controlled prosthetic']]
];
const ratios={implant:835/862,spine:653/871,skull:653/871,'skull-interior':1162/871,mechanism:400/533,prosthetic:720/1280};
function gallery(items){
 if(!items)return '';
 return '<div class="photos '+(items.length===2?'pair':'')+'">'+items.map(([file,alt])=>'<a style="--ratio:'+(ratios[file]||1)+'" href="/images/'+file+'.webp" target="_blank" rel="noopener"><img loading="lazy" src="/images/'+file+'.webp" alt="'+alt+'"></a>').join('')+'</div>';
}
function article(i,p){
 const title=[p.about,names[1],p.skillsHeading,p.projectHeading,names[4]][i];
 const disclosure=(heading,content)=>'<details><summary>'+heading+'</summary>'+content+'</details>';
 const paragraph=value=>'<p>'+value+'</p>';
 const subtitle=value=>'<h3 class="subtitle">'+value+'</h3>';
 const contacts=p.contact.map(([text,url])=>'<a href="'+url+'">'+text+'</a>').join('');
 let content='';
 if(i===0){
  const photos=gallery(portraits);
  content=photos+'<h3 class="name">'+p.name+'</h3>'+subtitle(p.intro.join(' '))+paragraph(p.bio)+paragraph(p.graduation)+'<h3 class="contactTitle">Contact</h3><div class="contact">'+contacts+'</div>';
 }else if(i===1){
  const column=(title,entries)=>'<section><h3 class="subsection">'+title+'</h3>'+entries.join('')+'</section>';
  const jobs=p.roles.map(([role,company,dates,bullets])=>{
   const [employer,city,country]=company.split(', ');
   const heading='<span>'+employer+'<span class="roleTitle">'+role+'</span></span>';
   return disclosure(heading,paragraph(city+', '+country+' · '+dates)+'<ul class="duties">'+bullets.map(item=>'<li>'+item+'</li>').join('')+'</ul>');
  });
  const volunteering=p.volunteering.map(([role,dates])=>'<div class="volunteer"><h4>'+role+'</h4>'+paragraph(dates)+'</div>');
  content='<div class="experience">'+column(p.professional,jobs)+column(p.leadership,volunteering)+'</div>';
 }else if(i===2){
  content='<dl class="skills">'+p.skills.map(([skill,tools])=>'<div><dt>'+skill+'</dt><dd>'+tools+'</dd></div>').join('')+'</dl>';
 }else if(i===3){

  const photo=(key,alt)=>'<a href="/images/'+key+'.webp" target="_blank" rel="noopener"><img loading="lazy" src="/images/'+key+'.webp" alt="'+alt+'"></a>';
  const heading=(title,year,category='Engineering &amp; Research')=>'<span>'+title+'<span class="projectCategory">'+category+' · <time datetime="'+year+'">'+year+'</time></span></span>';
  const feature=(entry,media,category)=>disclosure(heading(entry.title,entry.year,category),
   '<div class="project withPhotos"><div>'+paragraph(entry.description)+'</div><div class="projectMedia">'+media+'</div></div>');
  const research=feature(p.discStudy,
   '<div class="studyRow"><div class="specimens">'+photo('fixture','Titanium disc replacement in the compression fixture')+photo('mesh','Finite element mesh of the disc and compression fixture')+'</div>'+
   photo('award','Receiving the Best Oral Presentation Award at the 2026 MMEGA Symposium')+'</div>'+
   '<video controls muted loop playsinline preload="metadata" aria-label="Stress distribution during simulated compression" src="/compression.mp4"></video>');
  const tournament=feature(p.golfEvent,
   '<div class="golfPair">'+photo('GolfBlur','Spectators lighting the green with flashlights for the final shot')+
   photo('GolfWinners','Tournament winners holding their prizes')+'</div>', 'Leadership &amp; Initiatives');
  const existing=p.projects.map(([year,project,organization,description],j)=>{
   const photos=gallery(projectPhotos[j]);
   const article=project==='EMG Controlled Prosthetic'?'<a class="articleLink" href="'+p.article+'" target="_blank" rel="noopener">University of Waterloo article — Building a Solder Man ↗</a>':'';
   return disclosure(heading(project,year),'<div class="project'+(photos?' withPhotos':'')+'"><div>'+subtitle(organization)+paragraph(description)+article+'</div>'+photos+'</div>');
  }).join('');
  content=research+tournament+existing;
 }else{
  content='<ul class="awards">'+p.awards.map(([name,year])=>'<li><span>'+name+'</span><time>'+year+'</time></li>').join('')+'</ul>';
 }
 const prev=(i+4)%5,next=(i+1)%5;
 return '<article><h2 class="sectionTitle"><canvas class="boneIcon" aria-hidden="true"></canvas>'+title+'</h2>'+content+'<nav><a href="'+paths[prev]+'">‹ '+names[prev]+'</a><a href="'+paths[next]+'">'+names[next]+' ›</a></nav></article>';
}
if(typeof module!=='undefined')module.exports={paths,pageTitle,descriptions,article};
