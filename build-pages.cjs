// Run node build-pages.cjs after updating portfolio.js, navigation.js or index.html.
// The homepage is the shared template. Section pages work without JavaScript.
const fs=require('node:fs');
const {paths,pageTitle,descriptions,article}=require('./navigation.js');
const portfolio=require('./portfolio.js');
// Give each asset a stable version that changes only when its contents do.
const {createHash}=require('node:crypto');
const home=fs.readFileSync('index.html','utf8').replace(
 /\/(portfolio\.js|navigation\.js|viewer\.js|portfolio\.css|Luka-Cepuran-Resume\.pdf)(?:\?v=[a-f0-9]+)?(?=")/g,
 (_,file)=>'/'+file+'?v='+createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,12)
);
fs.writeFileSync('index.html',home);
const base='https://lukacepuran.ca';
paths.forEach((path,i)=>{
 const html=home.replace('<title>'+pageTitle(-1)+'</title>','<title>'+pageTitle(i)+'</title>')
  .replace(descriptions[0],descriptions[i+1])
  .replace(base+'/',base+path)
  .replace('<body>','<body class="focused">')
  .replace('<main id="map"','<main class="focused" id="map"')
  .replace('href="/" hidden>Back','href="/">Back')
  .replace('<section id="reader" hidden','<section id="reader"')
  .replace('aria-label="Section details"></section>',()=> 'aria-label="Section details">'+article(i,portfolio)+'</section>');
 const dir=path.slice(1);
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(dir+'index.html',html);
});
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+['/',...paths].map(p=>'  <url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>\n');
