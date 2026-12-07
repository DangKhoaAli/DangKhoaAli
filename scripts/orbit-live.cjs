// Same source data and API semantics; render only.
const live=function live(T,F,renderer,s){
 const files={},save=(id,theme,R,title,desc,b)=>files[id+"-"+theme+".svg"]=R.frame(title,desc,b);
 const total=s.languages.reduce((a,v)=>a+(v.bytes??v.width),0),pct=v=>v.display??(100*v.bytes/total).toFixed(1),share=v=>(v.bytes??v.width)/total;
 const desc=`${s.commits} commits, ${s.prs} pull requests, current streak ${s.current} days, longest streak ${s.longest} days. Language bytes: ${s.languages.map(v=>v.name+" "+pct(v)+"%").join(", ")}. Updated ${s.updated}.`;
 for(const theme of Object.keys(T.themes))for(const mobile of [false,true]){
  const W=mobile?400:1000,H=mobile?600:360,R=renderer(T,F,theme,W,H),{p,txt,heading,label,mono,rect,r}=R,x=mobile?24:32,inner=W-2*x;
  let b=R.panel()+label("04 / LIVE DATA",x,36)+heading("GitHub activity",x,72)+txt("365-day window / "+s.updated,mobile?x:W-x,mobile?100:67,12,{role:"mono",track:0,align:mobile?"start":"end",fill:p.muted});
  const vals=[[s.commits,"Commits"],[s.prs,"Pull requests"],[s.current+" d","Current streak"],[s.longest+" d","Longest streak"]],sw=mobile?(inner-16)/2:212,sy=mobile?120:100;
  vals.forEach(([v,l],i)=>{let xx=x+i%2*(sw+16),yy=sy+Math.floor(i/2)*88;b+=rect(xx,yy,sw,72,12)+mono(v,xx+16,yy+34,28)+txt(l,xx+16,yy+58,12,{role:"mono",track:0,fill:p.muted});});
  const lx=mobile?x:520,lw=mobile?inner:448,ly=mobile?320:117;
  b+=heading("Top languages",lx,ly,20)+txt("Public owned repositories / bytes",lx,ly+24,12,{role:"mono",track:0,fill:p.muted,max:lw});
  if(!s.languages.length)b+=txt("No language data returned",lx,ly+72,16,{fill:p.muted});else{const colors=[p.cyan,p.indigo,p.violet,"#3695a9","#7186b8","#64748b"];let xx=lx,bar="";s.languages.forEach((v,i)=>{let w=lw*share(v);bar+=`<rect x="${r(xx)}" y="${ly+40}" width="${r(w)}" height="12" fill="${colors[i%colors.length]}"/>`;xx+=w;});b+=`<g class="barGrow">${bar}</g>`;s.languages.slice(0,6).forEach((v,i)=>{let yy=ly+80+i*24;b+=R.dot(lx+4,yy-4,3.5,colors[i%colors.length])+txt(v.name,lx+16,yy,16,{max:lw-100})+txt(pct(v)+"%",lx+lw,yy,12,{role:"mono",track:0,align:"end",fill:p.muted});});}
  R.wrap("GitHub API snapshot / language bytes are not skill scores",inner,12).forEach((v,i)=>b+=txt(v,x,H-36+i*16,12,{fill:p.muted}));
  save("metrics"+(mobile?"-mobile":""),theme,R,"GitHub activity: last 365 days",desc,b);
  const cols=mobile?27:54,rows=mobile?2:1,dx=(W-2*x)/cols,dy=mobile?11:16,cell=mobile?dx-2:13,H2=mobile?354:236,Q=renderer(T,F,theme,W,H2),P=Q.p;
  let c=Q.panel()+Q.heading("Contribution snake",x,40)+Q.txt(String(s.total)+" contributions / 365 days",mobile?x:W-x,mobile?68:39,12,{role:"mono",track:0,fill:P.muted,align:mobile?"start":"end"}),points=[],levelPaths=Array.from({length:5},()=>"");
  for(let i=0;i<s.weeks.length;i++){let block=Math.floor(i/cols),col=i%cols,ds=[...s.weeks[i].contributionDays].sort((a,b)=>a.weekday-b.weekday),x0=x+col*dx,y0=(mobile?94:78)+block*112;for(const z of ds){let y=y0+z.weekday*dy,level=z.contributionCount?Math.min(4,1+Math.floor(Math.log2(z.contributionCount))):0;levelPaths[level]+=`M${Q.r(x0)} ${Q.r(y)}h${Q.r(cell)}v${Q.r(cell)}h-${Q.r(cell)}Z`;}const ordered=i%2?[...ds].reverse():ds;ordered.forEach(z=>points.push([Q.r(x0+cell/2),Q.r(y0+z.weekday*dy+cell/2),block]));const mon=ds.find(z=>z.date.endsWith("-01"));if(mon&&i%2===0)c+=Q.txt(["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][Number(mon.date.slice(5,7))-1],x0,y0-8,12,{fill:P.muted});}
  levelPaths.forEach((v,i)=>{if(v)c+=`<path d="${v}" fill="${P.levels[i]}"/>`;});
  for(let j=0;j<rows;j++){const pts=points.filter(q=>q[2]===j),path=pts.map(([a,b],i)=>(i?"L":"M")+a+" "+b).join(" ");if(pts.length>1)c+=`<g class="motion"><path d="${path}" pathLength="1000" fill="none" stroke="${P.violet}" stroke-opacity=".85" stroke-width="${mobile?3.5:6}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="36 964" stroke-dashoffset="1000"><animate attributeName="stroke-dashoffset" from="1000" to="0" dur="${mobile?21:T.motion.snake}s" repeatCount="indefinite"/></path><circle r="${mobile?2.8:4}" fill="${P.cyan}" stroke="${P.bg}"><animateMotion path="${path}" dur="${mobile?21:T.motion.snake}s" repeatCount="indefinite"/></circle></g>`;}
  let yy=H2-(mobile?48:20);c+=Q.txt("Less",x,yy,12,{fill:P.muted});P.levels.forEach((col,i)=>c+=Q.rect(x+36+i*15,yy-11,11,11,2,col,"none"));c+=Q.txt("More",x+117,yy,12,{fill:P.muted})+Q.txt("Calendar data / "+s.updated,mobile?x:W-x,mobile?H2-19:yy,12,{role:"mono",track:0,fill:P.muted,align:mobile?"start":"end"});
  // The exact day-by-day counts remain in orbit-activity-snapshot.json; compact SVG calendar groups do not discard source data.
  save("snake"+(mobile?"-mobile":""),theme,Q,"Contribution snake on the GitHub calendar",`${s.total} contributions in the last 365 days. The animated snake traverses the actual contribution-day grid. Updated ${s.updated}.`,c);
 }return files;
};
module.exports=live;
