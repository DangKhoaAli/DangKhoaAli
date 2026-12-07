// GitHub Actions build-time only. No JavaScript runs inside the profile.
const fs = require('node:fs');
const path = require('node:path');
const glyphs = JSON.parse(fs.readFileSync(path.join(__dirname,'profile-glyphs.json'),'utf8'));
const out = path.join(__dirname,'../assets/orbit-v4');
const themes = {
 dark:{bg:'#070B14',card:'#0F1B33',text:'#E6EDF7',muted:'#8FA3BF',cyan:'#22D3EE',indigo:'#6366F1',violet:'#A78BFA',edge:'#243955',levels:['#14223b','#15566b','#177f97','#1cb5cf','#22d3ee']},
 light:{bg:'#F5F8FF',card:'#FFFFFF',text:'#16243B',muted:'#435873',cyan:'#007F96',indigo:'#4F46E5',violet:'#7653C6',edge:'#C3D3EB',levels:['#E4ECF8','#BEDDE7','#83C2D4','#3D9CB7','#007F96']}
};
const xml = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const r = n => Number(n.toFixed(2));
function painter(p) {
 const used = new Set();
 function txt(s,x,y,z,opt={}) {
  s=String(s); let {fill=p.text,bold=false,max=Infinity,align='start'}=opt;
  const chars=[...s].map(ch=>glyphs[ch]?ch:'?');
  const width=chars.reduce((n,ch)=>n+glyphs[ch][0],0);
  if(width*z/60>max)z=max*60/width;
  let xx=x-(align==='end'?width*z/60:align==='middle'?width*z/120:0), b='';
  for(const c of chars) {
   const [adv,d]=glyphs[c]; if(d){used.add(c);b+=`<use href="#g${c.codePointAt(0)}" transform="translate(${r(xx)} ${y}) scale(${r(z/60)})"/>`;}xx+=adv*z/60;
  }
  return `<g fill="${fill}"${bold?' stroke="'+fill+'" stroke-width=".8" stroke-linejoin="round" paint-order="stroke"':''}>${b}</g>`;
 }
 const rect=(x,y,w,h,fill=p.card,stroke=p.edge,rad=16)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${fill}" stroke="${stroke}"/>`;
 function frame(h,title,desc,b) {
  const defs=[...used].map(c=>`<path id="g${c.codePointAt(0)}" d="${glyphs[c][1]}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${h}" viewBox="0 0 1000 ${h}" role="img" aria-labelledby="title desc"><title id="title">${xml(title)}</title><desc id="desc">${xml(desc)}</desc><defs>${defs}<linearGradient id="edge"><stop stop-color="${p.cyan}"/><stop offset="1" stop-color="${p.violet}"/></linearGradient></defs><style>@media(prefers-reduced-motion:reduce){.motion{display:none!important}}</style><rect x="2" y="2" width="996" height="${h-4}" rx="16" fill="${p.bg}" stroke="url(#edge)" stroke-opacity=".65"/>${b}</svg>\n`;
 }
 return {txt,rect,frame};
}
function streaks(days,today) {
 const sorted=[...days].sort((a,b)=>a.date.localeCompare(b.date));
 let longest=0,run=0;
 for(const d of sorted){run=d.contributionCount>0?run+1:0;longest=Math.max(longest,run);}
 let current=0,i=sorted.length-1;
 if(i>=0&&sorted[i].date===today&&sorted[i].contributionCount===0)i--;
 for(;i>=0&&sorted[i].contributionCount>0;i--)current++;
 return {current,longest};
}
function renderMetrics(p,s) {
 const {txt,rect,frame}=painter(p);
 let b=txt('04 / LIVE DATA',36,35,16,{fill:p.cyan,bold:true})+txt('GitHub activity',36,76,34,{bold:true});
 b+=txt('365-day window / '+s.updated,964,73,18,{fill:p.muted,align:'end',max:470});
 const vals=[[s.commits,'Commits'],[s.prs,'Pull requests'],[s.current+' d','Current streak'],[s.longest+' d','Longest streak']];
 for(let i=0;i<4;i++){let x=36+i%2*222,y=98+Math.floor(i/2)*91;b+=rect(x,y,207,76)+txt(vals[i][0],x+15,y+39,33,{bold:true,fill:p.cyan,max:178})+txt(vals[i][1],x+15,y+61,16,{fill:p.muted,max:178});}
 b+=txt('Top languages',520,113,25,{bold:true}); b+=txt('Public owned repositories / bytes',520,136,16,{fill:p.muted,max:444});
 if(s.languages.length===0)b+=txt('No language data returned',520,185,20,{fill:p.muted});
 const colors=[p.cyan,p.indigo,p.violet,'#3695a9','#7186b8','#64748b'];
 const sum=s.languages.reduce((a,v)=>a+v.bytes,0);
 let xx=520;
 s.languages.forEach((v,i)=>{let w=444*v.bytes/sum;b+=`<rect x="${r(xx)}" y="149" width="${r(w)}" height="13" fill="${colors[i%colors.length]}"/>`;xx+=w;});
 s.languages.slice(0,6).forEach((v,i)=>{let y=190+i*23;let c=colors[i%colors.length];b+=`<circle cx="527" cy="${y-5}" r="4" fill="${c}"/>`+txt(v.name,540,y,17,{max:315})+txt((100*v.bytes/sum).toFixed(1)+'%',962,y,17,{fill:p.muted,align:'end'});});
 b+=txt('GitHub API snapshot / language bytes are not skill scores',36,350,16,{fill:p.muted,max:920});
 return frame(370,'GitHub activity: last 365 days',`${s.commits} commits, ${s.prs} pull requests, current streak ${s.current} days, longest streak ${s.longest} days. Language bytes: ${s.languages.map(v=>v.name+' '+(100*v.bytes/sum).toFixed(1)+'%').join(', ')}. Updated ${s.updated}.`,b);
}
function renderSnake(p,s) {
 const {txt,frame}=painter(p);
 const weeks=s.weeks, dx=17.3,dy=16, x0=44,y0=78;
 let b=txt('Contribution snake',36,40,28,{bold:true})+txt(String(s.total)+' contributions / 365 days',964,39,19,{fill:p.muted,align:'end',max:500});
 let points=[];
 for(let i=0;i<weeks.length;i++){
  const days=[...weeks[i].contributionDays].sort((a,b)=>a.weekday-b.weekday);
  for(const d of days){let x=x0+i*dx,y=y0+d.weekday*dy,level=d.contributionCount?Math.min(4,1+Math.floor(Math.log2(d.contributionCount))):0;b+=`<rect x="${r(x)}" y="${r(y)}" width="13" height="13" rx="2.5" fill="${p.levels[level]}"><title>${xml(d.date)}: ${d.contributionCount} contributions</title></rect>`;}
  const ordered=i%2?[...days].reverse():days; for(const d of ordered)points.push([r(x0+i*dx+6.5),r(y0+d.weekday*dy+6.5)]);
  const month=days.find(d=>d.date.endsWith('-01'));
  if(month&&i%2===0)b+=txt(['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(month.date.slice(5,7))-1],x0+i*dx,66,12,{fill:p.muted});
 }
 const d=points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');
 if(points.length>1)b+=`<g class="motion"><path d="${d}" pathLength="1000" fill="none" stroke="${p.violet}" stroke-opacity=".90" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="36 964" stroke-dashoffset="1000"><animate attributeName="stroke-dashoffset" from="1000" to="0" dur="42s" repeatCount="indefinite"/></path><circle r="4.5" fill="${p.cyan}" stroke="${p.bg}" stroke-width="1.2"><animateMotion path="${d}" dur="42s" repeatCount="indefinite"/></circle></g>`;
 b+=txt('Less',44,215,16,{fill:p.muted});p.levels.forEach((c,i)=>b+=`<rect x="${88+i*18}" y="203" width="13" height="13" rx="2" fill="${c}"/>`);b+=txt('More',184,215,16,{fill:p.muted})+txt('Calendar data / '+s.updated,964,215,16,{fill:p.muted,align:'end'});
 return frame(236,'Contribution snake on the GitHub calendar',`${s.total} contributions in the last 365 days. The animated snake traverses the actual contribution-day grid. Updated ${s.updated}.`,b);
}
async function main() {
 const token=process.env.PROFILE_READ_TOKEN||process.env.GITHUB_TOKEN;
 if(!token)throw Error('A GitHub API token is required.');
 const headers={'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json','User-Agent':'neural-orbit-profile','X-GitHub-Api-Version':'2022-11-28'};
 async function req(url,options={}) {const response=await fetch(url,{...options,headers:{...headers,...options.headers},signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('GitHub API returned HTTP '+response.status+' for '+new URL(url).pathname);return response.json();}
 const today=new Date().toISOString().slice(0,10),from=new Date(today+'T00:00:00Z');from.setUTCDate(from.getUTCDate()-364);
 const query='query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){totalCommitContributions totalPullRequestContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}}}}';
 const answer=await req('https://api.github.com/graphql',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,variables:{login:'DangKhoaAli',from:from.toISOString(),to:new Date().toISOString()}})});
 if(answer.errors?.length)throw Error('GraphQL contribution query failed: '+answer.errors.map(e=>e.message).join('; '));
 const col=answer.data?.user?.contributionsCollection, cal=col?.contributionCalendar;
 if(!cal||!Array.isArray(cal.weeks)||!Number.isInteger(col.totalCommitContributions)||!Number.isInteger(col.totalPullRequestContributions))throw Error('Incomplete contribution data: preserving previous snapshot.');
 const weeks=cal.weeks.map(w=>({contributionDays:w.contributionDays.filter(d=>d.date>=from.toISOString().slice(0,10)&&d.date<=today)})).filter(w=>w.contributionDays.length);
 const days=weeks.flatMap(w=>w.contributionDays);
 if(days.length<360||weeks.length>54||days.some(d=>!Number.isInteger(d.contributionCount)||d.contributionCount<0||!Number.isInteger(d.weekday)||d.weekday<0||d.weekday>6))throw Error('Calendar is incomplete or invalid.');
 const languages=new Map();
 for(let page=1;;page++){
  const repos=await req('https://api.github.com/users/DangKhoaAli/repos?type=owner&per_page=100&page='+page);
  if(!Array.isArray(repos))throw Error('Invalid public repository list.');
  for(const repo of repos)if(!repo.private&&!repo.fork&&!repo.archived&&repo.name!=='DangKhoaAli'){
   const data=await req(repo.languages_url);
   for(const [name,bytes] of Object.entries(data))if(Number.isSafeInteger(bytes)&&bytes>0)languages.set(name,(languages.get(name)||0)+bytes);
  }
  if(repos.length<100)break;
 }
 let list=[...languages].map(([name,bytes])=>({name,bytes})).sort((a,b)=>b.bytes-a.bytes);
 if(list.length>6){const remaining=list.slice(5).reduce((a,b)=>a+b.bytes,0);list=[...list.slice(0,5),{name:'Other',bytes:remaining}];}
 const s={updated:today,commits:col.totalCommitContributions,prs:col.totalPullRequestContributions,total:days.reduce((n,d)=>n+d.contributionCount,0),weeks,languages:list,...streaks(days,today)};
 const outputs={};for(const [theme,p] of Object.entries(themes)){outputs['metrics-'+theme+'.svg']=renderMetrics(p,s);outputs['snake-'+theme+'.svg']=renderSnake(p,s);}
 // Prepare all outputs before touching any file. Fail closed when API data is missing.
 for(const [name,content] of Object.entries(outputs))if(Buffer.byteLength(content)>300000)throw Error(name+' exceeds file budget.');
 for(const [name,content] of Object.entries(outputs))fs.writeFileSync(path.join(out,name),content);
 console.log('Updated 4 public-profile SVGs for '+today);
}
if(process.argv.includes('--self-test')){
 const days=[{date:'2026-01-01',contributionCount:1,weekday:4},{date:'2026-01-02',contributionCount:2,weekday:5},{date:'2026-01-03',contributionCount:0,weekday:6}];const st=streaks(days,'2026-01-03');
 if(st.current!==2||st.longest!==2)throw Error('Streak test failed');
 const s={updated:'2026-01-03',commits:5,prs:2,total:3,weeks:[{contributionDays:days}],languages:[{name:'Python',bytes:80},{name:'C++',bytes:20}],...st};
 for(const p of Object.values(themes)){for(const content of [renderMetrics(p,s),renderSnake(p,s)])if(!content.includes('viewBox="0 0 1000')||!content.includes('prefers-reduced-motion'))throw Error('Render test failed');}
 console.log('Local render and streak self-test passed. No network used.');
}else main().catch(e=>{console.error(e.message);process.exitCode=1;});
