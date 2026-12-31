import {writeFileSync,mkdirSync} from 'node:fs'
mkdirSync('assets',{recursive:true})
const headers={Authorization:'Bearer '+process.env.GH_TOKEN}
async function api(path,options={}){
  const res=await fetch('https://api.github.com/'+path,{headers,...options})
  if(!res.ok) throw Error(path+' '+res.status)
  return res.json()
}
const query='{user(login:"Zhijie-Yi"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}}}'
const result=await api('graphql',{method:'POST',body:JSON.stringify({query})})
if(result.errors) throw Error(JSON.stringify(result.errors))
const calendar=result.data.user.contributionsCollection.contributionCalendar
const weeks=calendar.weeks.map(w=>w.contributionDays.map(d=>d.contributionCount))
const days=weeks.flat().filter(Boolean).length
const totals=weeks.map(w=>w.reduce((a,b)=>a+b,0))
const repos=[]
for(let page=1;;page++){
  const batch=await api('users/Zhijie-Yi/repos?type=owner&per_page=100&page='+page)
  repos.push(...batch.filter(r=>!r.private&&!r.fork))
  if(batch.length<100) break
}
const counts=new Map()
for(const {language} of repos) counts.set(language||'Other',(counts.get(language||'Other')||0)+1)
const rows=[...counts].sort((a,b)=>b[1]-a[1])
if(rows.length>3) rows.splice(2,Infinity,['Other',rows.slice(2).reduce((a,b)=>a+b[1],0)])
console.log({contributions:calendar.totalContributions,days,publicOriginals:repos.length,rows})

// Poster components. Build both palettes for GitHub's picture element.
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const glyphs={
 Z:'11111 00011 00110 01100 11000 11000 11111',
 H:'11011 11011 11011 11111 11011 11011 11011',
 I:'1111 0110 0110 0110 0110 0110 1111',
 J:'01111 00011 00011 00011 00011 11011 01110',
 E:'11111 11000 11000 11110 11000 11000 11111',
 Y:'110011 110011 011110 001100 001100 001100 001100',
 ' ':'00'
}
const portrait=[
'.......kkkkkkkk......',
'.....kkkkkkkkkkkk....',
'....kkkgggkkggkkkk...',
'...kkkkkkkkkkkkkkkk..',
'...kkgkkkkkkkkkkgkk..',
'..kkgkkkkkkkikkkkkk..',
'..kkkkkikkkiikkikkk..',
'..kkkkiikkiiiiikkkk..',
'...kkiiikiiiiiiikkk..',
'...kkkkkkkkkkkkkkk...',
'..iskwwewkiwwewkis...',
'..iskwwewkkwwewkis...',
'...iskkkkiikkkkis....',
'....issiiiiiiissi....',
'.....siiiikkiiis.....',
'......ssiiiiiis......',
'......wwssssswwo.....',
'....owwwwsiswwwwwo...',
'..owwwbwwwswwwbwwwwo.',
'.owwwwwbwwwwwbwwwwwwo',
'.owwowwwbwwwbwwwowwwo',
'.owwowwwwbwbwwwwowwwo',
'.owwowwwwbbbwwwwowwwo',
'.oaaowwwkwwwkwwwoaao.',
'.oiiowwwkbbbkwwwoiio.'
]
const icons=[
['..wwww...','..w..w...','..w..w...','..w..w...','.ww..ww..','.w....w..','wwbbbbww.','wbbwwbbw.','wwwwwwww.'],
['wwwwwwwww','w.w.w.w.w','wwwwwwwww','w..y....w','w..yyy..w','w..y....w','wwwwwwwww','w.w.w.w.w','wwwwwwwww']]
const colors={k:'#151820',g:'#373d49',i:'#ffdbb2',s:'#dc996e',b:'#2865e1',a:'#cad4e0',w:'#fffefa',e:'#181b23',o:'#161820',y:'#ffb51a'}
function sprite(rows,x,y,p){
 return '<g shape-rendering="crispEdges">'+rows.map((row,j)=>[...row].map((c,i)=>c==='.'?'':rect(x+i*p,y+j*p,p,p,colors[c])).join('')).join('')+'</g>'
}
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
for(const dark of [false,true]){
 const [paper,ink,line,panel,muted,blue,red]=dark?
 ['#101115','#f7f6f2','#535661','#191b22','#c2c6ce','#71beff','#ff735a']:
 ['#faf9f4','#111216','#171717','#ffffff','#51535a','#145fcf','#d93e20']
 const accents=[blue,red,'#129879','#f7b91f']
 const text=(x,y,s,t,c=ink,b=400,mono=false)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-weight="${b}" font-family="${mono?'Consolas,monospace':'Arial,sans-serif'}">${t}</text>`
 const tag=(x,y,s,t,c=ink)=>text(x,y,s,t,c,700,true)
 function save(id,w,h,body,bg=paper){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
<style>@media(prefers-reduced-motion:no-preference){
.cursor{animation:blink 1.3s steps(1) infinite}.eyes{animation:wink 5.4s steps(1) infinite}
.plot{transform-box:fill-box;transform-origin:left bottom;animation:grow .85s ease-out both}}
@keyframes blink{50%{opacity:0}}@keyframes wink{0%,94%,98%,100%{opacity:0}95%{opacity:1}}
@keyframes grow{from{transform:scaleY(0)}}</style>
${rect(0,0,w,h,bg)}${body}<rect x="1" y="1" width="${w-2}" height="${h-2}" fill="none" stroke="${line}" stroke-width="2"/></svg>\n`
 writeFileSync('assets/'+id+'-'+(dark?'dark':'light')+'.svg',svg)
 }
 function pattern(id,x,y,w,h,a,b,d){
 return `<defs><pattern id="${id}" width="36" height="36" patternUnits="userSpaceOnUse">${rect(0,0,36,36,a)}<path fill="${b}" d="${d}"/></pattern></defs>`+rect(x,y,w,h,'url(#'+id+')')
 }
 let hero=tag(22,26,17,'Z / Y')+text(99,27,18,'易至捷',ink,700)+tag(360,26,15,'HKUST (GUANGZHOU)')+rect(685,15,10,10,blue)+tag(705,26,15,'zhijie-yi.github.io')
 hero+=rect(0,40,920,2,line)+pattern('plus',640,42,280,218,dark?'#162d50':'#92c9ff',dark?'#244d7d':'#549ef0','M12 6h6v6h6v6h-6v6h-6v-6H6v-6h6Z')+rect(639,42,2,218,line)
 hero+=text(24,77,22,'PhD Student · Intelligent Transportation',ink,700)+text(24,105,18,'Artificial intelligence  /  Human–computer interaction  /  Human factors',muted)
 let x=25
 for(const ch of 'ZHIJIE YI'){
 const rows=glyphs[ch].split(' ')
 hero+=rows.map((row,j)=>[...row].map((v,i)=>v==='1'?rect(x+i*12,125+j*10,12,10,ink):'').join('')).join('')
 x+=(rows[0].length+1)*12
 }
 hero+=rect(24,212,590,33,line)+rect(25,213,588,31,panel)+tag(36,235,18,'$',blue)+tag(58,235,16,'git checkout research')+'<g class="cursor">'+rect(254,219,9,19,ink)+'</g>'
 hero+=rect(706,76,158,158,'#111')+rect(700,70,158,158,'#111')+rect(702,72,154,154,'#fffdf6')+sprite(portrait,726,78,5)
 hero+='<g class="eyes" opacity="0">'+rect(746,128,20,10,colors.w)+rect(781,128,20,10,colors.w)+rect(751,133,15,5,colors.k)+rect(786,133,10,5,colors.k)+'</g>'+tag(712,219,13,'@Zhijie-Yi','#171717')+rect(840,209,9,9,'#2366dd')
 hero+=rect(0,260,920,2,line)
 const metrics=[[repos.length,'Public repos','excluding forks'],[calendar.totalContributions,'Contributions','past year'],[days,'Active days','past year'],[counts.size,'Languages','primary only']]
 hero+=metrics.map(([n,title,desc],i)=>{
 const x=i*230
 return (i?rect(x,262,1,76,line):'')+rect(x+15,273,7,7,accents[i])+tag(x+13,321,n>99?32:40,String(n).padStart(2,'0'))+text(x+80,298,17,title,ink,700)+text(x+80,320,15,desc,muted)
 }).join('')
 save('poster',920,338,hero)
 const projects=[
 ['hunt','Research workflow','Lab Research Hunt','A Git workflow for research teams to','coordinate agents and review experiments.','Git   /   AI agents   /   Human review'],
 ['toon','Science communication','Paper2Toon','Turn papers into bilingual animations','starring a recurring lab mascot.','Papers   /   Animation   /   EN + 中文']]
 projects.forEach(([key,label,title,l1,l2,foot],i)=>{
 let body=pattern('weave',0,0,460,62,...(i?['#ffb929','#ec5035','M0 0h18v9H9v9H0ZM18 18h18v9h-9v9h-9Z']:['#275bdd','#20a791','M0 0h9v9h9v9h-9v-9H0ZM18 18h9v9h9v9h-9v-9h-9Z']))
 body+=rect(0,61,460,2,line)+rect(18,16,240,30,'#111')+tag(28,36,15,'(0'+(i+1)+') '+label,'white')+rect(392,9,46,46,'#111')+sprite(icons[i],397,14,4)
 body+=text(19,103,30,title,ink,700)+text(410,102,26,'↗',ink)+text(20,139,20,l1)+text(20,166,20,l2)+rect(20,186,420,1,line)+rect(20,204,10,10,i?red:blue)+tag(41,215,15,foot,muted)
 save(key,460,234,body,panel)
 })
 let chart=tag(20,32,16,'(01) WEEKLY CONTRIBUTIONS')+tag(385,32,16,'1 YR',blue)+rect(20,46,420,1,line)
 chart+=totals.map((v,i)=>{
 const h=3+90*Math.sqrt(v/Math.max(1,...totals))
 return '<g class="plot">'+rect(20+420*i/totals.length,157-h,6,h,v?blue:muted)+'</g>'
 }).join('')
 save('weeks',460,180,chart)
 save('code',460,180,tag(20,32,16,'(02) REPOS BY PRIMARY LANGUAGE')+rect(20,46,420,1,line)+rows.map(([lang,n],i)=>{
 const y=80+i*38
 return text(20,y,18,lang.replaceAll('&','&amp;').replaceAll('<','&lt;'))+rect(148,y-14,240,14,dark?'#32333c':'#e1e2e4')+rect(148,y-14,240*n/repos.length,14,accents[i])+tag(406,y,19,String(n))
 }).join(''))
 ;['Homepage','Scholar','CV','Email'].forEach((label,i)=>{
   save('link'+i,220,48,rect(14,18,12,12,accents[i])+tag(40,31,20,label)+text(186,32,23,'↗'),panel)
 })
}
