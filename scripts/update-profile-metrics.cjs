// GitHub Actions build-time only. No JavaScript runs inside the profile.
const fs = require('node:fs');
const path = require('node:path');
const T=require('./design-tokens.json'),F=require('./orbit-font-outlines.json'),renderer=require('./orbit-render.cjs'),live=require('./orbit-live.cjs');
const out=path.join(__dirname,'../assets/orbit-v4');
function streaks(days,today) {
 const sorted=[...days].sort((a,b)=>a.date.localeCompare(b.date));
 let longest=0,run=0;
 for(const d of sorted){run=d.contributionCount>0?run+1:0;longest=Math.max(longest,run);}
 let current=0,i=sorted.length-1;
 if(i>=0&&sorted[i].date===today&&sorted[i].contributionCount===0)i--;
 for(;i>=0&&sorted[i].contributionCount>0;i--)current++;
 return {current,longest};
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
 const outputs=live(T,F,renderer,s);
 // Prepare all outputs before touching any file. Fail closed when API data is missing.
 for(const [name,content] of Object.entries(outputs))if(Buffer.byteLength(content)>300000)throw Error(name+' exceeds file budget.');
 for(const [name,content] of Object.entries(outputs))fs.writeFileSync(path.join(out,name),content);
 fs.writeFileSync(path.join(__dirname,'orbit-activity-snapshot.json'),JSON.stringify(s,null,2)+'\n');
 console.log('Updated 8 public-profile SVGs for '+today);
}
if(process.argv.includes('--self-test')){
 const days=[{date:'2026-01-01',contributionCount:1,weekday:4},{date:'2026-01-02',contributionCount:2,weekday:5},{date:'2026-01-03',contributionCount:0,weekday:6}];const st=streaks(days,'2026-01-03');
 if(st.current!==2||st.longest!==2)throw Error('Streak test failed');
 const s={updated:'2026-01-03',commits:5,prs:2,total:3,weeks:[{contributionDays:days}],languages:[{name:'Python',bytes:80},{name:'C++',bytes:20}],...st};
 for(const content of Object.values(live(T,F,renderer,s)))if(!content.includes('viewBox="0 0 1000')||!content.includes('prefers-reduced-motion'))throw Error('Render test failed');
 console.log('Local render and streak self-test passed. No network used.');
}else main().catch(e=>{console.error(e.message);process.exitCode=1;});
