const {Resvg} = require('@resvg/resvg-js')
const fs = require('node:fs')
const ink='#101930', mint='#68e4cf', cream='#fff5dc', peach='#ff896b'
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const line=(d,c,w=1,a=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${a}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const txt=(x,y,s,t,c=cream,b=400,font='Segoe UI')=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${s}" font-weight="${b}" fill="${c}">${t}</text>`
function render(name,w,h,body){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><clipPath id="frame"><rect width="${w}" height="${h}" rx="28"/></clipPath><g clip-path="url(#frame)"><rect width="100%" height="100%" fill="${ink}"/>${body}</g></svg>`
 fs.writeFileSync('assets/'+name+'.png',new Resvg(svg,{fitTo:{mode:'zoom',value:2}}).render().asPng())
}
let sky=`<defs>
<radialGradient id="sky"><stop stop-color="#984967"/><stop offset="1" stop-color="${ink}"/></radialGradient>
<linearGradient id="sun" x2="0" y2="1"><stop stop-color="#ffe699"/><stop offset="1" stop-color="#ff615e"/></linearGradient></defs>
<ellipse cx="894" cy="180" rx="390" ry="310" fill="url(#sky)"/>`
sky+=repeat(63,i=>dot(530+i*157%678,15+i*i*17%188,i%4===0?1.6:.8,cream))
sky+=dot(895,161,113,'url(#sun)')+repeat(10,i=>line(`M770 ${152+i*10}h250`,'#673853',i*.55+.6))
function ridge(base,amp,phase,color){
 const path=repeat(171,i=>{
 const x=350+i*5, y=base+amp*(Math.sin(x/64+phase)+.32*Math.sin(x/26)+.12*Math.cos(x/12))*(Math.min(1,(x-350)/300))
 return (i?'L':'M')+x+' '+y.toFixed(1)
 })
 return `<path d="${path}V380H350Z" fill="${ink}"/>`+repeat(30,i=>`<g transform="translate(0 ${i*5+i*i*.12})">${line(path,color,1.4,.82-i*.022)}</g>`)
}
sky+=ridge(221,36,0,'#a290ff')+ridge(262,50,2.8,mint)
sky+=`<path d="M887 221C1042 254 561 275 570 360H1130C829 294 1042 254 887 221" fill="${ink}"/>`
for(const [end,mid,c] of [[570,561,mint],[594,575,mint],[1100,815,peach],[1130,829,peach]]){
 sky+=line(`M887 221C1042 254 ${mid} 275 ${end} 360`,c,2.5)
}
sky+=`<path d="M887 221C1042 254 695 275 850 360" fill="none" stroke="${cream}" stroke-width="4" stroke-dasharray="12 13"/>`
sky+=`<linearGradient id="fade"><stop offset=".56" stop-color="${ink}"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></linearGradient><rect x="344" width="330" height="360" fill="url(#fade)"/>`
sky+=line('M55 78h14l6 -11 9 23 10 -33 8 21h19',mint,3)+txt(138,84,21,'RESEARCH  /  CREATIVE CODING',mint,600,'Consolas')
sky+=txt(48,192,98,'Zhijie Yi',cream,700)+txt(456,185,36,'易至捷',peach,700,'Microsoft YaHei')
sky+=txt(55,257,31,'PhD Student  ·  HKUST (Guangzhou)')+txt(56,300,26,'Intelligent Transportation','#abbddd')
render('road',1200,360,sky)
const cards=[
 ['hunt','Lab Research Hunt','Git workflows for research teams',mint,repeat(3,i=>line('M64 '+(38+i*26)+'l49 23 -49 23 -49 -23Z',mint,3))],
 ['toon','Paper2Toon','Bilingual animations from papers',peach,repeat(3,i=>line(`M${20+i*9} ${43+i*9}h72v56h-72Z`,peach,2.5))+'<path d="M65 76l22 13 -22 13Z" fill="#ff896b"/>'],
 ['cloud','Cloud Font Generator','Turn letters into clouds','#9dcaff',repeat(15,i=>line(`M25 ${112-i*2}q-20 -15 3 -29q-3 -24 24 -20q16 -36 40 0q28 2 15 27q14 22 -15 22Z`,'#9dcaff',1.3))],
 ['ring','Dynamic Ring','Design generative motion graphics','#c2a1ff',repeat(26,i=>`<ellipse cx="65" cy="80" rx="49" ry="25" transform="rotate(${i*7} 65 80)" fill="none" stroke="#c2a1ff" stroke-width="1.3"/>`)]
]
for(const [key,title,desc,c,art] of cards)render(key,580,160,art+txt(145,76,33,title,cream,700)+txt(146,114,23,desc,'#c1cee6')+line('M528 53l20 -20m-18 0h18v18',c,3))

