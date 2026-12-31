import {writeFileSync} from 'node:fs'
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
function card(file,title,body){
  writeFileSync('assets/'+file+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 186">
<style>
svg{color:#102541}.bar,.label{fill:#1266d5}text{font-family:Arial,sans-serif;fill:currentColor}
@media(prefers-color-scheme:dark){svg{color:#f0f6ff}.bar,.label{fill:#64bcff}}
@media(prefers-reduced-motion:no-preference){.bar{transform-box:fill-box;transform-origin:bottom left;animation:grow .85s ease-out both}.row{animation-name:extend}}
@keyframes grow{from{transform:scaleY(0)}}
@keyframes extend{from{transform:scaleX(0)}}
</style>
<rect x="1" y="1" width="458" height="184" rx="15" fill="#378eff" fill-opacity=".045" stroke="#5796cc" stroke-opacity=".4"/>
<path class="label" d="M24 23h4v13h-4zm8 0h4v13h-4z"/><text class="label" x="46" y="35" font-size="15" font-weight="bold" letter-spacing="1.8" opacity=".96">${title}</text>
${body}
</svg>\n`)
}
card('activity','PAST YEAR',`<text x="23" y="85" font-size="39" font-weight="bold">${calendar.totalContributions}<tspan dx="7" font-size="18" font-weight="normal">contributions</tspan></text>
<text x="435" y="84" text-anchor="end" font-size="17" opacity=".78">${days} active days</text>
`+totals.map((v,i)=>{
  const h=3+53*Math.sqrt(v/Math.max(1,...totals))
  return `<rect class="bar" x="${(24+i*412/totals.length).toFixed(1)}" y="${(159-h).toFixed(1)}" width="5" height="${h.toFixed(1)}" rx="2" fill="currentColor" opacity="${v ? .88 : .18}" style="animation-delay:${i*10}ms"/>`
}).join('\n'))
card('languages','PUBLIC REPOS BY LANGUAGE',rows.map(([lang,n],i)=>{
  const y=72+39*i
  return `<text x="24" y="${y}" font-size="19">${lang.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>
<rect x="151" y="${y-11}" width="236" height="8" rx="4" fill="currentColor" opacity=".11"/>
<rect class="bar row" x="151" y="${y-11}" width="${(236*n/repos.length).toFixed(1)}" height="8" rx="4" fill="currentColor" opacity=".82"/>
<text x="434" y="${y}" text-anchor="end" font-size="19">${n}</text>`
}).join('\n'))
