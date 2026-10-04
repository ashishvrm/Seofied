// @ts-nocheck
// Screen view-model logic ported from the Seofied v3 prototype. Each moduleValsN function
// turns engine state + client data into the flat values the screen components render.
// Kept as close to the prototype as possible so behaviour matches the approved design.
import {
  MONTHS,
  fmt,
  INK,
  TXT,
  MUTE,
  WARN,
  NONE,
  CARD,
  TINT,
  ONINK,
  LINE2,
  dl,
  TITLES,
  APP,
  NAV_GROUPS,
  SSO_DOMAINS,
  OB_SITES,
  MARKETS,
  COMPS,
  TOPICS,
  INTEG,
  SCAN,
  JOBS,
  SUGG,
  diffWord,
  kpi,
  CT_COLS,
  ST_TABS,
  PAL,
  WEEKS,
  COL_C,
  MOD_C,
  NM_EV,
  NM_CH,
  CTR,
  IST,
  CM_SUF,
  CM_S,
  CM_REC,
  HS,
  H2S,
  LG_SIZES,
  LG_SP,
  LG_FREQ,
  ROLES,
  RMODS,
  INTEG_CAT,
  SC5,
  stat5,
  AEO_AX,
  DIR_ACT,
  PKGS,
  OUT_ST,
  OUT_C,
  RP_W,
  RP_DEF,
  RP_V,
  RP_KL,
  DB_ET,
  DB_S,
  WR_RS,
  AN_COLS,
  rng,
  walk,
  pts,
  spark,
} from './constants';
import type { SeofiedData } from './types';

export function createLogic(D: SeofiedData) {
  const {
    CANNED,
    CLIENTS,
    VIS,
    KW,
    WHY,
    TOPICS2,
    SERP_POOL,
    RK,
    ISSUES,
    CATS,
    ENGINES,
    SOV,
    PROMPTS,
    GAPS,
    EVENTS,
    LINK_GAP,
    NEW_LINKS,
    LOST_LINKS,
    COMP2,
    YOU2,
    MOVES,
    CT,
    CHECKS,
    DRAFT,
    SPEND,
    PAID,
    ADCOPY,
    RP_LIST,
    NARR,
    ALERTS,
    RULES0,
    AGENTS2,
    APPROVALS,
    ALOG,
    MEMBERS,
    USAGE,
    INVOICES,
    INTEG2,
    KEYS0,
    AUDIT_LOG,
    NOTIFS,
    GOALS,
    TOPIC_C,
    CT_TOPIC,
    CT_DUE,
    PAGES,
    SECTIONS,
    LOCAL_KW,
    CITIES,
    TASKS0,
    GL,
    GL_SUM,
    GL_TOP,
    CM_TOP,
    CM_CL,
    CM_GEN,
    DRAFT_HTML,
    ED_FAQ,
    ED_SRC,
    ED_EXP,
    ED_LNK,
    ED_REV,
    SH0,
    QUOTAS,
    CA,
    BOTS,
    AEO_PG,
    AI_SRC,
    LOCS,
    DIRS,
    CAMPS0,
    POSTS0,
    REVIEWS,
    QNA,
    HOURS,
    ATTRS,
    RQ,
    BL,
    RD,
    PROS0,
    OUT_CAMPS,
    MON,
    TOX,
    RP_KV,
    RP_NARR,
    DB_K,
    DB_SRC,
    DB_Q,
    DB_C,
    DB_E,
    GBL0,
    GBL_FOUND,
    AR0,
    WR_T,
    WR_ANG,
    WR_OUT,
    WR_TXT,
    AIP,
    AIP_SPEND,
    AIP_JOBS,
    AN_M,
    AN_B,
  } = D;

  function moduleVals3(self){
    const st=self.state,T=m=>self.toast(m),go=s=>self.go(s);
    const get=(k,d)=>st[k]===undefined?d:st[k];
    const pill=(on)=>({bg:on?INK:'var(--card)',color:on?ONINK:INK,border:on?INK:LINE2});
    const sw=(on)=>({track:on?INK:'var(--line2)',knob:on?17:3});
    const tint=c=>'color-mix(in srgb, '+c+' 14%, transparent)';
    const N=v=>v==null?null:Math.round(v*10)/10;
    const nul=k=>Array(k).fill(null);
    // notifications + switcher
    const read=st.ntRead||{};
    const notifs=NOTIFS.map(n=>({t:n[1],m:n[2],dot:n[3],unread:!read[n[0]],w:read[n[0]]?400:500,bg:read[n[0]]?'transparent':'var(--card2)',onClick:()=>{self.setState(p=>({ntRead:{...(p.ntRead||{}),[n[0]]:true},ntOpen:false}));go(n[4]);}}));
    const unread=notifs.filter(n=>n.unread).length;
    const q=(st.swQ||'').toLowerCase();
    const swClients=CLIENTS.filter(c=>!q||c[0].toLowerCase().includes(q)).map(c=>({n:c[0],m:c[1],dot:c[8]>=2?WARN:c[8]===1?'var(--c4)':'var(--good)',cur:c[0]===st.client,onClick:()=>{self.setState({client:c[0],swOpen:false,swQ:''});go('overview');}}));
    // home
    const flab=MONTHS.concat(['Oct','Nov','Dec']);
    const visSeries=[{name:'You',color:'var(--c1)',data:VIS.you.concat(nul(3)),area:true},{name:'Forecast',color:'var(--c1)',data:nul(11).concat([34.2,35.3,36.1,36.9]),dash:true},{name:'carewell.com',color:'var(--c4)',data:VIS.carewell.concat(nul(3)),thin:true},{name:'mendly.com',color:'var(--c3)',data:VIS.mendly.concat(nul(3)),thin:true},{name:'vitapath.org',color:'var(--c6)',data:VIS.vitapath.concat(nul(3)),thin:true}];
    homeKpisExtra(st);
    const radarAxes=['Content','Technical','Links','AI answers','Speed','Local'];
    const radarSeries=[{name:'You',color:'var(--c1)',data:[82,87,62,58,64,71]},{name:'carewell.com',color:'var(--c4)',data:[74,80,78,81,70,66]},{name:'Industry median',color:'var(--muted)',data:[65,79,60,45,68,60],dash:true}];
    const topicSegs=SECTIONS.map(s=>({label:s[0],v:s[1],color:s[2]}));
    const goals=GOALS.map(g=>{const p=Math.min(100,g[1]/g[2]*100);const c=g[4]==='On track'?'var(--good)':g[4]==='At risk'?'var(--c4)':'var(--c5)';return{t:g[0],now:(g[3]==='%'?g[1]+'%':fmt(g[1])),target:(g[3]==='%'?g[2]+'%':fmt(g[2])),w:p.toFixed(0),c,s:g[4],sbg:tint(c)};});
    // opportunities
    const ICOL={'Ready to book':'var(--c3)','Ready to compare':'var(--c2)','Researching':'var(--c4)'};
    const hb=st.hvB;
    const bubbles=KW.map((k,i)=>{const sz=Math.round(14+k[8]/3.2);return{l:Math.max(3,Math.min(97,(k[3]-25)/58*100)).toFixed(1),b:Math.max(4,Math.min(94,(Math.log10(k[2])-3.75)/1.2*100)).toFixed(1),sz,color:ICOL[k[1]],op:hb!=null&&hb!==i?0.35:0.9,on:()=>self.setState({hvB:i}),out:()=>self.setState({hvB:null}),click:()=>self.setState({kwOpen:i})};});
    const bk=hb!=null?KW[hb]:null;
    const bTip=bk?{kw:bk[0],m:fmt(bk[2])+' searches · '+(bk[3]>=70?'Hard':bk[3]>=50?'Medium':'Easy')+' · you '+(bk[5]==null?'not ranking':'#'+bk[5]),l:bubbles[hb].l,b:bubbles[hb].b,tx:Number(bubbles[hb].l)>60?'calc(-100% - 14px)':'14px'}:{kw:'',m:'',l:0,b:0,tx:'0'};
    const intentSegs=Object.keys(ICOL).map(k=>({label:k,v:KW.filter(x=>x[1]===k).reduce((a,x)=>a+x[2],0),color:ICOL[k]}));
    // rankings
    const p1=[1222,1228,1231,1236,1240,1248,1252,1259,1270,1279,1288,1266,1284],p2=[742,738,735,731,726,720,716,709,703,698,694,705,690];
    const rkTrend=[{name:'On page one',color:'var(--c1)',data:p1,area:true},{name:'Positions 11–20',color:'var(--c4)',data:p2,thin:true}];
    const bandSegs=[['Top 3',248,'var(--c1)'],['4–10',1036,'var(--c2)'],['11–20',690,'var(--c4)'],['21–100',1180,'var(--line2)']].map(b=>({label:b[0],v:b[1],color:b[2]}));
    const sel=RK[st.rkSel];const hr=rng(st.rkSel*13+9);const s0=Math.max(1,sel[1]+sel[2]);
    const rkSelSeries=[{name:'You',color:'var(--c1)',data:Array.from({length:13},(_,i)=>i===12?sel[1]:Math.max(1,Math.round(s0+(sel[1]-s0)*i/12+(hr()-0.5)*3))),area:false},{name:'Best competitor',color:'var(--c4)',data:Array.from({length:13},(_,i)=>Math.max(1,Math.round(3+(hr()-0.5)*3))),thin:true,dash:true}];
    // ai
    const aiAxes=['ChatGPT','AI Overviews','Perplexity','Gemini','Copilot','Claude'];
    const aiRadar=[{name:'You',color:'var(--c1)',data:[26,21,31,17,14,19]},{name:'carewell.com',color:'var(--c4)',data:[38,35,41,30,24,33]},{name:'mendly.com',color:'var(--c3)',data:[20,18,22,15,12,17],dash:true}];
    const sovTrend=[{name:'You',color:'var(--c1)',data:[14,15,15,16,17,17,18,19,19,20,21,22],area:true},{name:'carewell.com',color:'var(--c4)',data:[30,30,31,31,32,32,31,32,33,33,34,34]},{name:'mendly.com',color:'var(--c3)',data:[15,15,16,16,16,17,17,17,18,18,18,18],thin:true}];
    const sovSegs=[['You',22,'var(--c1)'],['carewell.com',34,'var(--c4)'],['mendly.com',18,'var(--c3)'],['vitapath.org',11,'var(--c6)'],['brightlinecare.com',9,'var(--c5)'],['Others',6,'var(--line2)']].map(s=>({label:s[0],v:s[1],color:s[2]}));
    const sentiment=[['Positive',62,'var(--good)'],['Neutral',29,'var(--line2)'],['Negative',9,'var(--warn)']].map(s=>({t:s[0],v:s[1]+'%',w:s[1],c:s[2]}));
    // health
    const healthTrend=[{name:'Health score',color:'var(--c3)',data:[84,85,85,86,87,88,89,89,90,89,89,87,87],area:true},{name:'Target',color:'var(--good)',data:Array(13).fill(94),dash:true,thin:true}];
    const sevSegs=[['Urgent',1240,'var(--warn)'],['High',3530,'var(--c4)'],['Medium',850,'var(--c2)'],['Low',3432,'var(--line2)']].map(s=>({label:s[0],v:s[1],color:s[2]}));
    const catRadar=[{name:'You',color:'var(--c3)',data:CATS.map(c=>c[1])},{name:'Industry median',color:'var(--muted)',data:[72,61,96,70,58,55,74],dash:true}];
    // competitors
    const compTrend=[{name:'You',color:'var(--c1)',data:VIS.you,area:true},{name:'carewell.com',color:'var(--c4)',data:VIS.carewell},{name:'mendly.com',color:'var(--c3)',data:VIS.mendly},{name:'vitapath.org',color:'var(--c6)',data:VIS.vitapath},{name:'brightlinecare.com',color:'var(--c5)',data:walk(4,12,11.2,0.1,0.8).map(N),thin:true}];
    const CR=[[74,80,78,81,70,66],[70,72,64,55,77,58],[61,69,59,42,62,52],[40,58,33,30,55,35]];const ci=get('compSel',0);
    const compRadar=[{name:'You',color:'var(--c1)',data:[82,87,62,58,64,71]},{name:COMP2[ci][0],color:['var(--c4)','var(--c3)','var(--c6)','var(--c5)'][ci],data:CR[ci]}];
    // links / ads
    const linkTrend=[{name:'New links',color:'var(--good)',data:[22,25,24,28,27,31,30,29,33,35,34,38],area:true},{name:'Lost links',color:'var(--warn)',data:[15,14,17,13,16,12,15,14,11,13,12,12]}];
    const anchorSegs=[['Your brand',46,'var(--c1)'],['Plain URL',21,'var(--c2)'],['Topic words',18,'var(--c3)'],['Generic (“click here”)',11,'var(--c4)'],['Spammy',4,'var(--warn)']].map(s=>({label:s[0],v:s[1],color:s[2]}));
    const adsTrend=[{name:'carewell.com',color:'var(--c4)',data:[140,144,150,149,156,160,163,170,172,176,181,186]},{name:'mendly.com',color:'var(--c3)',data:[90,92,95,99,101,104,108,110,113,116,118,121]},{name:'vitapath.org',color:'var(--c6)',data:[80,81,79,78,77,77,76,75,74,73,73,72]},{name:'You',color:'var(--c1)',data:[61,62,62,63,64,64,65,66,66,67,68,68],area:true}];
    const paidSegs=[['Free (organic)',412,'var(--c1)'],['Paid ads',38,'var(--c4)']].map(s=>({label:s[0],v:s[1],color:s[2]}));
    // content board + calendar
    const colOf=it=>(st.ctCol||{})[it.id]!==undefined?st.ctCol[it.id]:it.col;
    const tf=st.ctTopic||null,ctSel=get('ctSel','c1'),view=get('ctView','board');
    const items=CT.filter(it=>!tf||CT_TOPIC[it.id]===tf);
    const ctBoard=CT_COLS.map((name,ci2)=>{const its=items.filter(it=>colOf(it)===ci2);return{name,color:COL_C[ci2],tint:tint(COL_C[ci2]),count:its.length,empty:its.length===0,items:its.map(it=>{const tp=CT_TOPIC[it.id],c=TOPIC_C[tp];const dr=!!(st.ctDraft||{})[it.id];const sc=it.score||(dr?72:0);return{t:it.t,topic:tp,tc:c,tbg:tint(c),owner:it.owner,src:it.src,due:CT_DUE[it.id]?'Oct '+CT_DUE[it.id]:'Done',score:sc?String(sc):'',hasScore:!!sc,scC:sc>=85?'var(--good)':sc>=60?'var(--c4)':'var(--c5)',outline:it.id===ctSel?c:'transparent',onClick:()=>self.setState({ctSel:it.id})};})};});
    const topicChips=Object.keys(TOPIC_C).map(t=>{const on=tf===t;return{t,c:TOPIC_C[t],n:CT.filter(x=>CT_TOPIC[x.id]===t).length,bg:on?TOPIC_C[t]:'var(--card)',color:on?'#fff':'var(--ink)',border:on?TOPIC_C[t]:'var(--line2)',onClick:()=>self.setState({ctTopic:on?null:t})};});
    const cells=[];for(let i=0;i<35;i++){const d=i-2;const inM=d>=1&&d<=31;const its=inM?items.filter(it=>CT_DUE[it.id]===d).map(it=>({t:it.t,c:TOPIC_C[CT_TOPIC[it.id]],bg:tint(TOPIC_C[CT_TOPIC[it.id]]),onClick:()=>self.setState({ctSel:it.id,ctView:'board'})})):[];cells.push({d:inM?d:'',today:d===3,bg:inM?'var(--card)':'transparent',ring:d===3?'var(--ink)':'transparent',its});}
    const calWeeks=[0,1,2,3,4].map(w=>({cells:cells.slice(w*7,w*7+7)}));
    const views=[['board','Board'],['calendar','Calendar']].map(([k,t])=>Object.assign({t,onClick:()=>self.setState({ctView:k})},pill(view===k)));
    // pages
    const pf=get('pgF','All'),ps=get('pgSel',0);
    const SC={Healthy:'var(--good)',Declining:'var(--c4)',Decaying:'var(--c5)',Issue:'var(--warn)'};
    const pgRows=PAGES.map((p,i)=>({p,i})).filter(({p})=>pf==='All'||p[5]===pf).map(({p,i})=>{const d=dl(p[3],'%');return{u:p[0],sec:p[1],v:fmt(p[2]),dt:d.t,dc:d.c,dbg:d.bg,kw:p[4],ai:p[6],s:p[5],sc:SC[p[5]],sbg:tint(SC[p[5]]),bg:i===ps?'var(--tint)':'transparent',spark:spark(walk(i*29+5,14,50,p[3]/6,7)),onClick:()=>self.setState({pgSel:i})};});
    const pgFilters=['All','Declining','Decaying','Issue'].map(t=>Object.assign({t,onClick:()=>self.setState({pgF:t})},pill(pf===t)));
    const P=PAGES[ps];const base=P[2]/(1+P[3]/100);
    const pgSeries=[{name:'This year',color:'var(--c1)',data:walk(ps*7+2,13,base/4.3,(P[2]-base)/4.3/13,base/40).map(Math.round),area:true},{name:'Last year',color:'var(--muted)',data:walk(ps*7+9,13,base/4.6,0,base/45).map(Math.round),dash:true,thin:true}];
    const pgD={u:P[0],v:fmt(P[2]),s:P[5],sc:SC[P[5]],sbg:tint(SC[P[5]]),kw:P[4],ai:P[6],note:P[5]==='Healthy'?'Growing steadily. Keep it fresh — review sources every 6 months.':P[5]==='Issue'?'Traffic fell after the Sep 21 release. Fixing the canonical tag should recover it.':P[5]==='Decaying'?'Slow decline for 5 months — the content is ageing. A refresh with new sources is the best fix.':'Competitors updated similar pages recently. Add fresher examples and FAQs.',action:P[5]==='Issue'?'Open the fix':'Refresh this page'};
    const secSegs=topicSegs;
    // local
    const lk=get('lkKw',0),lh=st.lcH;
    const lr=rng(lk*41+7);
    const grid=[];for(let y=0;y<7;y++){const row=[];for(let x=0;x<7;x++){const dd=Math.hypot(x-3+(lk===1?1:0),y-3);let r=Math.max(1,Math.round(1+dd*(2.2+lk*1.3)+(lr()-0.4)*3));if(r>20)r=21;const c=r<=3?'var(--good)':r<=10?'var(--c4)':r<=20?'var(--c5)':'var(--line2)';const k=y*7+x;row.push({r:r>20?'20+':r,c,tc:r>20?'var(--ink)':'#fff',ring:lh===k?'var(--ink)':'transparent',on:()=>self.setState({lcH:k}),out:()=>self.setState({lcH:null})});}grid.push({row});}
    const flat=grid.flatMap(g=>g.row);const top3=Math.round(flat.filter(c=>c.c==='var(--good)').length/49*100);
    const lkChips=LOCAL_KW.map((t,i)=>Object.assign({t,onClick:()=>self.setState({lkKw:i})},pill(lk===i)));
    const cityRows=CITIES.map(c=>{const d=c[2];return{n:c[0],r:'#'+c[1],w:Math.max(8,100-c[1]*10),c:c[1]<=3?'var(--good)':c[1]<=6?'var(--c4)':'var(--c5)',dt:(d>0?'▲ ':'▼ ')+Math.abs(d),dc:d>0?'var(--good)':WARN};});
    const listSegs=[['Accurate',41,'var(--good)'],['Inconsistent',9,'var(--c4)'],['Missing',4,'var(--c5)']].map(s=>({label:s[0],v:s[1],color:s[2]}));
    const revSeries=[{name:'Average rating',color:'var(--c4)',data:[4.31,4.33,4.34,4.36,4.38,4.41,4.43,4.46,4.48,4.52,4.55,4.58],area:true}];
    const lhTxt=lh!=null?'Cell '+String.fromCharCode(65+lh%7)+(Math.floor(lh/7)+1)+' · rank '+flat[lh].r:'Hover a cell to see the rank there';
    // tasks
    const done=st.tkDone||{};const tf2=get('tkF','All');
    const tks=TASKS0.map(t=>({t,d:done[t[0]]===undefined?t[6]:done[t[0]]}));
    const shown=tks.filter(({t})=>tf2==='All'||(tf2==='Mine'?t[3]==='Maya':t[3]==='Dev team'));
    const mk=({t,d})=>{const m=MOD_C[t[2]];const pc=t[5]==='Urgent'?WARN:t[5]==='High'?'var(--c4)':t[5]==='Medium'?'var(--c2)':'var(--muted)';return{t:t[1],mod:m[0],mc:m[1],mbg:tint(m[1]),owner:t[3],ini:t[3]==='Dev team'?'DV':t[3].slice(0,2).toUpperCase(),due:t[4],pr:t[5],pc,done:d,op:d?0.5:1,deco:d?'line-through':'none',box:d?'var(--good)':'var(--card)',bborder:d?'var(--good)':'var(--line2)',mark:d?'✓':'',onToggle:()=>{self.setState(p=>({tkDone:{...(p.tkDone||{}),[t[0]]:!d}}));if(!d)T('Done — nice work.');},onGo:()=>go(t[2])};};
    const bucket=b=>shown.filter(x=>!x.d&&(b==='Today'?x.t[4]==='Today':b==='This week'?['Oct 4','Oct 6','Oct 7','Oct 8','Oct 10'].includes(x.t[4]):!['Today','Oct 4','Oct 6','Oct 7','Oct 8','Oct 10'].includes(x.t[4]))).map(mk);
    const tkGroups=['Today','This week','Later'].map(g=>({g,items:bucket(g),n:bucket(g).length})).concat([{g:'Done',items:shown.filter(x=>x.d).map(mk),n:shown.filter(x=>x.d).length}]);
    const nDone=tks.filter(x=>x.d).length;
    const tkSegs=[['Done',nDone,'var(--good)'],['Open',tks.length-nDone,'var(--line2)']].map(s=>({label:s[0],v:s[1],color:s[2]}));
    const tkFilters=['All','Mine','Dev team'].map(t=>Object.assign({t,onClick:()=>self.setState({tkF:t})},pill(tf2===t)));
    const burn=[{name:'Open tasks',color:'var(--c4)',data:[14,14,13,13,12,11,11,10,9,tks.length-nDone],area:true},{name:'Ideal',color:'var(--muted)',data:[14,12.6,11.2,9.8,8.4,7,5.6,4.2,2.8,1.4],dash:true,thin:true}];
    const modSegs=Object.keys(MOD_C).map(k=>({label:MOD_C[k][0],v:tks.filter(x=>x.t[2]===k&&!x.d).length,color:MOD_C[k][1]})).filter(s=>s.v>0);
    // settings extras
    const nm=st.nm||{};
    const nmRows=NM_EV.map((e,i)=>({e,ch:NM_CH.map((c,j)=>{const k=i+'_'+j;const on=nm[k]===undefined?(j===2||(j===1&&i<3)||(j===0&&i===4)):nm[k];return Object.assign({k,onClick:()=>self.setState(p=>({nm:{...(p.nm||{}),[k]:!on}}))},sw(on));})}));
    const BR=['#273869','#0F6E6A','#7A2E4D','#2B2B2B'];const bc=get('brandC','#0F6E6A');
    const swatches=BR.map(c=>({c,ring:c===bc?'var(--ink)':'transparent',onClick:()=>self.setState({brandC:c})}));
    const themeOpts=['Light','Dark','System'].map(t=>Object.assign({t,onClick:()=>{if(t!=='System')self.setState({theme:t.toLowerCase()});}},pill((st.theme==='dark'?'Dark':'Light')===t)));
    return {
      notifs,unread,hasUnread:unread>0,ntOpen:!!st.ntOpen,toggleNt:()=>self.setState(p=>({ntOpen:!p.ntOpen,swOpen:false})),readAll:()=>self.setState({ntRead:{n1:1,n2:1,n3:1,n4:1,n5:1}}),
      swOpen:!!st.swOpen,toggleSw:()=>self.setState(p=>({swOpen:!p.swOpen,ntOpen:false})),swQ:st.swQ||'',onSwQ:e=>self.setState({swQ:e.target.value}),swClients,swAll:()=>{self.setState({swOpen:false});go('portfolio');},swNew:()=>{self.setState({swOpen:false});go('onboarding');},
      visSeries,flab,visEvents:[{i:10,label:'Therapy refresh'}],rkEvents:[{i:7,label:'Refresh'},{i:11,label:'Release'}],hEvents:[{i:11,label:'Sep 21 release'}],radarAxes,radarSeries,topicSegs,goals,
      bubbles,bTip,hasBTip:!!bk,intentSegs,
      rkTrend,weeks:WEEKS,bandSegs,rkSelSeries,
      aiAxes,aiRadar,sovTrend,months12:MONTHS,sovSegs,sentiment,
      healthTrend,sevSegs,catAxes:CATS.map(c=>c[0]),catRadar,
      compTrend,compRadar,
      linkTrend,anchorSegs,adsTrend,paidSegs,
      ctBoard,topicChips,hasTopicFilter:!!tf,clearTopic:()=>self.setState({ctTopic:null}),calWeeks,views,isBoard:view==='board',isCal:view==='calendar',
      pgRows,pgFilters,pgSeries,pgD,secSegs,pgAct:()=>{if(P[5]==='Issue'){self.setState({issueOpen:'can'});go('audit');}else T('Refresh brief for '+P[0]+' added to Content.');},
      grid,top3:top3+'%',lkChips,cityRows,listSegs,revSeries,lhTxt,lkName:LOCAL_KW[lk],syncListings:()=>T('Corrected details sent to 38 directories — changes appear within 48 hours.'),
      tkGroups,tkSegs,tkFilters,burn,days10:['Sep 24','25','26','27','28','29','30','Oct 1','2','3'],modSegs,tkOpen:String(tks.length-nDone),addTask:()=>T('Type a task in Copilot, or turn any recommendation into a task with one click.'),
      nmRows,nmCh:NM_CH.map(c=>({c})),swatches,brandC:bc,themeOpts,
      saveProfile:()=>T('Profile saved.'),signOutAll:()=>T('Signed out of 2 other sessions.'),saveBrand:()=>T('White-label settings saved — reports and the client portal now use this brand.')
    };
  }
  function homeKpisExtra(){}
  function moduleVals6(self){
    const st=self.state,T=m=>self.toast(m),go=s=>self.go(s);
    const get=(k,d)=>st[k]===undefined?d:st[k];
    const pill=(on)=>({bg:on?INK:'var(--card)',color:on?ONINK:INK,border:on?INK:LINE2});
    const tint=c=>'color-mix(in srgb, '+c+' 14%, transparent)';
    const chipsOf=(arr,key,def,lab)=>arr.map(v=>Object.assign({t:lab?lab(v):String(v),onClick:()=>self.setState({[key]:v})},pill(get(key,def)===v)));
    const sw=on=>({track:on?INK:'var(--line2)',knob:on?17:3});
    const N=a=>a.map(v=>Math.round(v*10)/10);
    // reports
    const v=get('rpView','month'),V=RP_V[v],cmp=get('rpCmp','Previous period'),hasCmp=cmp!=='No comparison',L=V[4],n=L.length;
    const cmpLab=cmp==='Previous period'?V[2]:cmp==='Same period last year'?V[3]:'';
    const rf=get('rpFrom','2026-08-15'),rt=get('rpTo','2026-09-30');
    const label=v==='custom'?rf+' → '+rt:V[1];
    const W=st.rpW||{},cur=W[v]||{};const on=k=>cur[k]!==undefined?cur[k]:RP_DEF[v].includes(k);
    const setW=(k,val)=>self.setState(p=>{const w={...(p.rpW||{})};w[v]={...(w[v]||{}),[k]:val};return{rpW:w};});
    const groups=[];RP_W.forEach(w=>{let g=groups.find(x=>x.g===w[2]);if(!g){g={g:w[2],items:[]};groups.push(g);}g.items.push(Object.assign({n:w[1],onClick:()=>setW(w[0],!on(w[0]))},sw(on(w[0]))));});
    const wOn={};RP_W.forEach(w=>wOn[w[0]]=on(w[0]));
    const nOn=RP_W.filter(w=>on(w[0])).length;
    const ser=(seed,start,drift,vol,name,color,cs,area)=>{const a=N(walk(seed,n,start,drift,vol));const out=[{name,color,data:a,area:area!==false}];if(hasCmp)out.push({name:cmp==='Previous period'?'Previous period':'Last year',color:'var(--muted)',data:a.map(x=>Math.round(x*cs*10)/10),dash:true,thin:true});return out;};
    const ki=RP_KV[v];
    const rpK=RP_KL.map((l,i)=>({l,v:ki[i][0],d:hasCmp?(cmp==='Previous period'?ki[i][1]:ki[i][2]):''}));
    const tone=get('rpTone','Concise');
    const narr=v==='month'?NARR[tone]:RP_NARR[v];
    return {
      rpViews:[['month','Monthly'],['quarter','Quarterly'],['ytd','Year to date'],['custom','Custom']].map(([k,t])=>({t,bg:v===k?INK:'transparent',color:v===k?ONINK:INK,onClick:()=>self.setState({rpView:k})})),
      rpCmps:chipsOf(['Previous period','Same period last year','No comparison'],'rpCmp','Previous period'),rpIsCustom:v==='custom',rpFrom:rf,rpTo:rt,onRpFrom:e=>self.setState({rpFrom:e.target.value}),onRpTo:e=>self.setState({rpTo:e.target.value}),
      rpLabel:label,rpCmpLab:cmpLab,rpViewName:V[0],rpGroups:groups,rpCount:nOn+' of '+RP_W.length+' widgets on',w:wOn,rpAllOn:()=>self.setState(p=>{const w={...(p.rpW||{})};const o={};RP_W.forEach(x=>o[x[0]]=true);w[v]=o;return{rpW:w};}),rpReset:()=>self.setState(p=>{const w={...(p.rpW||{})};delete w[v];return{rpW:w};}),
      rpSaveTpl:()=>T(V[0]+' layout saved as a template — new '+V[0].toLowerCase()+' reports start with these '+nOn+' widgets.'),rpSched:()=>T(V[0]+' report scheduled: '+(v==='month'?'1st of each month':v==='quarter'?'first Monday of each quarter':'every Monday')+', 8am, to priya@halcyonhealth.com + 2.'),
      rpNarr:narr,rpK,
      rpVis:[{name:'You',color:'var(--c1)',data:N(walk(3,n,31,0.35,0.6)),area:true},{name:'carewell.com',color:'var(--c4)',data:N(walk(5,n,35.8,-0.03,0.5)),thin:true}].concat(hasCmp?[{name:'You · '+(cmp==='Previous period'?'previous':'last year'),color:'var(--muted)',data:N(walk(7,n,cmp==='Previous period'?29:25,0.2,0.5)),dash:true,thin:true}]:[]),
      rpGa4:ser(11,40,1.2,4,'Sessions (K)','var(--c2)',cmp==='Previous period'?0.9:0.74),rpGsc:ser(13,30,0.9,3,'Clicks (K)','var(--c1)',cmp==='Previous period'?0.92:0.77),rpAi:ser(17,19,0.4,1,'Share of voice %','var(--c6)',cmp==='Previous period'?0.9:0.7),rpHealth:ser(19,86,0.1,1.4,'Health score','var(--c3)',0.98),rpRd:ser(23,4600,30,30,'Referring domains','var(--c1)',0.95),rpCalls:ser(29,700,12,40,'Calls','var(--c3)',cmp==='Previous period'?0.92:0.8),rpLabels:L,
      rpConv:[['Bookings',2410,'var(--c2)'],['Sign-ups',920,'var(--c3)'],['Calls',490,'var(--c4)']].map(s=>({label:s[0],v:s[1],color:s[2]})),
      rpGl:{up:v==='month'?'612':v==='quarter'?'1,340':'3,980',down:v==='month'?'298':v==='quarter'?'702':'1,910'},
      rpTopKw:KW.slice(0,5).map((k,i)=>({k:k[0],p:k[5]==null?'—':'#'+k[5],d:['▲ 6','▼ 9','New','▲ 3','▼ 4'][i],dc:i%2?'var(--warn)':'var(--good)',v:fmt(k[2])})),
      rpPages:PAGES.slice(0,5).map(p=>({u:p[0],v:fmt(p[2]),d:(p[3]>0?'▲ ':'▼ ')+Math.abs(p[3])+'%',dc:p[3]>0?'var(--good)':'var(--warn)'})),
      rpContent:[['UTI treatment online','Published Sep 12',93],['Online therapy for anxiety (refresh)','Published Aug 28',88],['Adult ADHD diagnosis guide','In review',64]].map(c=>({t:c[0],s:c[1],sc:c[2],c:c[2]>=85?'var(--good)':'var(--c4)'})),
      rpTasks:['Fixed duplicate titles on 1,022 location pages','Published 2 pages and refreshed 1','Won 6 new links from health publishers','Replied to 171 reviews (auto + manual)','Cleaned up 9 directory listings'].map(t=>({t})),
      rpNext:['Recover care-site keywords once the fix ships','Publish the insurance coverage hub','Lift AI mentions to 25%'].map(t=>({t})),
      rpGrid:[['online doctor','62%',62],['urgent care near me','38%',38],['therapist near me','51%',51]].map(g=>({k:g[0],v:g[1],w:g[2]})),
      // gbp listings
      ...gbpVals(self,get,pill,tint,chipsOf,sw,T,go),
      // dashboard
      ...dbVals(self,get,pill,tint,chipsOf,sw,T,go)
    };
  }
  function gbpVals(self,get,pill,tint,chipsOf,sw,T,go){
    const st=self.state;
    const gl=get('gbList',GBL0),gs=get('gbSel',-1),q=(st.gbQ||'').toLowerCase();
    const curName=gs<0?'All listings · '+gl.length:gl[gs].n;
    const pick=gl.map((l,i)=>({l,i})).filter(({l})=>!q||l.n.toLowerCase().includes(q)||l.loc.toLowerCase().includes(q)).map(({l,i})=>Object.assign({n:l.n,m:l.type+' · '+l.loc+' · ★ '+l.r,cur:i===gs,onClick:()=>self.setState({gbSel:i,gbPick:false,gbQ:''})},stat5(l.s)));
    const listRows=gl.map((l,i)=>Object.assign({n:l.n,type:l.type,loc:l.loc,r:l.r,rev:fmt(l.rev),h:l.h,c:l.h>=85?'var(--good)':l.h>=75?'var(--c4)':'var(--c5)',tc:l.type==='Practitioner'?'var(--c6)':l.type==='Department'?'var(--c2)':'var(--c3)',onOpen:()=>self.setState({gbSel:i,gbTab:'overview'}),onRemove:()=>{self.setState({gbList:gl.filter((x,j)=>j!==i),gbSel:-1});T(l.n+' disconnected. Its history is kept for 90 days.');}},stat5(l.s)));
    const am=get('alMode','connect'),asel=st.alSel||{};
    const found=GBL_FOUND.filter(x=>!gl.find(l=>l.n===x[0])).map((x,i)=>({n:x[0],t:x[1],a:x[2],box:asel[x[0]]?INK:'var(--card)',bb:asel[x[0]]?INK:LINE2,mark:asel[x[0]]?'✓':'',onSel:()=>self.setState({alSel:{...asel,[x[0]]:!asel[x[0]]}})}));
    const addListings=()=>{if(am==='connect'){const add=GBL_FOUND.filter(x=>asel[x[0]]).map(x=>({n:x[0],type:x[1],loc:x[2].split(',')[0],s:'Verified',r:4.6,rev:0,h:72}));if(!add.length)return T('Pick at least one listing to connect.');self.setState({gbList:gl.concat(add),alOpen:false,alSel:{}});T(add.length+' listing'+(add.length>1?'s':'')+' connected — reviews and insights importing now.');}else{const nm=(st.alName||'').trim();if(!nm)return T('Give the listing a name.');self.setState({gbList:gl.concat([{n:nm,type:get('alType','Clinic'),loc:(st.alAddr||'New location').split(',')[0],s:'Pending verification',r:0,rev:0,h:40}]),alOpen:false,alName:''});T('Listing created. Google will verify it by '+get('alVer','Postcard').toLowerCase()+'.');}};
    // auto replies
    const ar=get('arList',AR0);
    const arRows=ar.map((r,i)=>Object.assign({n:r.n,when:(r.stars.length===5?'Any rating':r.stars.map(s=>s+'★').join(', '))+(r.kw?' · mentions “'+r.kw+'”':''),src:r.src,act:r.act,tone:r.tone,delay:r.delay,cnt:r.cnt+' replies this month',ac:r.act.indexOf('automatically')>=0?'var(--good)':'var(--c4)',onToggle:()=>self.setState({arList:ar.map((x,j)=>j===i?{...x,on:!x.on}:x)}),op:r.on?1:0.55},sw(r.on)));
    const wz=get('arStep',0),ws=get('arStars',{1:0,2:0,3:0,4:1,5:1});
    const stars=[5,4,3,2,1].map(s=>Object.assign({t:s+' ★',onClick:()=>self.setState({arStars:{...ws,[s]:!ws[s]}})},pill(!!ws[s])));
    const selStars=[1,2,3,4,5].filter(s=>ws[s]);
    const arTone=get('arTone','Warm'),arMode=get('arMode','AI personalized'),arAct=get('arAct','Post automatically');
    const sample=selStars.length&&Math.min(...selStars)<=3?'Thank you for telling us, Marcus — we’re sorry about the wait. We’ve added psychiatrists in Brooklyn this month, and our care team will reach out today.':'Thank you so much, Danielle! We’re glad the visit helped — see you next time.';
    const createRule=()=>{if(!selStars.length)return T('Pick at least one star rating.');const nm=(st.arName||'').trim()||('Reply to '+selStars.join(', ')+'★ reviews');self.setState({arList:[{n:nm,stars:selStars,kw:st.arKw||'',src:get('arSrc','All platforms'),act:arAct,tone:arTone,delay:get('arDelay','2 hours'),on:true,cnt:0}].concat(ar),arWz:false,arStep:0,arName:'',arKw:''});T('Rule “'+nm+'” is live.');};
    // widgets
    const wt=get('wgType','Carousel'),wth=get('wgTheme','Light'),wm=get('wgMin','4★ and up'),wc=get('wgCount',true);
    const th=wth==='Dark'?{bg:'#151B2E',card:'#1F2742',fg:'#E5EAF4',mu:'#8B98B6'}:wth==='Brand'?{bg:'#0F6E6A',card:'#13827D',fg:'#FFFFFF',mu:'#CDEDEA'}:{bg:'#F6F8FA',card:'#FFFFFF',fg:'#1E2742',mu:'#6A7794'};
    const wrev=REVIEWS.filter(r=>r.r>=(wm==='4★ and up'?4:wm==='3★ and up'?3:1)).slice(0,wt==='Grid'?4:3).map(r=>({n:r.n,s:'★★★★★'.slice(0,r.r),t:r.t,src:r.src}));
    const code='<div class="seofied-reviews" data-id="hal-7f3k"></div>\n<script src="https://widgets.seofied.com/reviews.js" data-id="hal-7f3k" data-type="'+wt.toLowerCase()+'" data-theme="'+wth.toLowerCase()+'" data-min-rating="'+(wm==='All reviews'?1:parseInt(wm))+'" data-show-count="'+wc+'" async></'+'script>';
    return {
      gbCur:curName,gbPickOpen:!!st.gbPick,toggleGbPick:()=>self.setState({gbPick:!st.gbPick}),gbQ:st.gbQ||'',onGbQ:e=>self.setState({gbQ:e.target.value}),gbPickRows:pick,gbAll:()=>self.setState({gbSel:-1,gbPick:false}),gbAllCur:gs<0,
      gbTabs:[['overview','Overview'],['listings','Listings'],['reviews','Reviews'],['auto','Auto-replies'],['requests','Review requests'],['widgets','Review widgets'],['posts','Posts'],['qna','Q&A'],['profile','Profile']].map(([k,t])=>({t,bg:get('gbTab','overview')===k?INK:'transparent',color:get('gbTab','overview')===k?ONINK:INK,onClick:()=>self.setState({gbTab:k})})),
      gbIsList:get('gbTab','overview')==='listings',gbIsAuto:get('gbTab','overview')==='auto',gbIsWid:get('gbTab','overview')==='widgets',gbListRows:listRows,gbListN:gl.length+' listings · '+gl.filter(l=>l.s==='Verified').length+' verified',
      openAl:()=>self.setState({alOpen:true,gbPick:false}),alOpen:!!st.alOpen,closeAl:()=>self.setState({alOpen:false}),alModes:[['connect','Connect existing'],['create','Create new']].map(([k,t])=>({t,bg:am===k?INK:'transparent',color:am===k?ONINK:INK,onClick:()=>self.setState({alMode:k})})),alIsConnect:am==='connect',alIsCreate:am==='create',alFound:found,alNoFound:found.length===0,alName:st.alName||'',onAlName:e=>self.setState({alName:e.target.value}),alAddr:st.alAddr||'',onAlAddr:e=>self.setState({alAddr:e.target.value}),alTypes:chipsOf(['Clinic','Department','Practitioner','Service area'],'alType','Clinic'),alVers:chipsOf(['Postcard','Phone','Email','Video'],'alVer','Postcard'),addListings,alBtn:am==='connect'?'Connect selected':'Create listing',
      arRows,arStats:[['Replied automatically','159'],['Drafts awaiting approval','3'],['Average reply time','2.1 h'],['Reviews with a reply','94%']].map(s=>({l:s[0],v:s[1]})),newRule:()=>self.setState({arWz:true,arStep:0}),arWz:!!st.arWz,closeArWz:()=>self.setState({arWz:false}),
      arSteps:['When','Reply','Approval','Review'].map((t,i)=>({t:(i+1)+' · '+t,bg:i===wz?INK:i<wz?'var(--tint)':'var(--card)',color:i===wz?ONINK:INK})),arS0:wz===0,arS1:wz===1,arS2:wz===2,arS3:wz===3,arStarsC:stars,arKw:st.arKw||'',onArKw:e=>self.setState({arKw:e.target.value}),arSrcs:chipsOf(['All platforms','Google','Yelp','Healthgrades'],'arSrc','All platforms'),arLocs:chipsOf(['All listings','Midtown','Brooklyn Heights','Austin','London'],'arLoc','All listings'),
      arModes:chipsOf(['AI personalized','Template'],'arMode','AI personalized'),arIsTpl:arMode==='Template',arTones:chipsOf(['Warm','Brief','Formal'],'arTone','Warm'),arTpl:get('arTpl','Thank you, {first name}! We’re glad your visit to {location} went well. — The Halcyon team'),onArTpl:e=>self.setState({arTpl:e.target.value}),
      arActs:chipsOf(['Post automatically','Draft for approval','Alert + draft for approval'],'arAct','Post automatically'),arDelays:chipsOf(['Immediately','2 hours','Next business morning'],'arDelay','2 hours'),arName:st.arName||'',onArName:e=>self.setState({arName:e.target.value}),
      arSum:'When a '+(selStars.length?selStars.join(', ')+'★':'—')+' review'+(st.arKw?' mentioning “'+st.arKw+'”':'')+' arrives on '+get('arSrc','All platforms')+' → '+arAct.toLowerCase()+' · '+(arMode==='Template'?'template':arTone.toLowerCase()+' AI reply')+' · '+get('arDelay','2 hours').toLowerCase(),arSample:sample,
      arNext:()=>wz<3?self.setState({arStep:wz+1}):createRule(),arBack:()=>wz>0?self.setState({arStep:wz-1}):self.setState({arWz:false}),arNextL:wz<3?'Continue':'Create rule',
      wgTypes:chipsOf(['Carousel','Grid','Badge','Floating'],'wgType','Carousel'),wgThemes:chipsOf(['Light','Dark','Brand'],'wgTheme','Light'),wgMins:chipsOf(['4★ and up','3★ and up','All reviews'],'wgMin','4★ and up'),wgSrcs:chipsOf(['All platforms','Google only'],'wgSrc','All platforms'),
      wgCountTr:wc?INK:'var(--line2)',wgCountKn:wc?17:3,toggleWgCount:()=>self.setState({wgCount:!wc}),wgShowCount:wc,wgIsBadge:wt==='Badge',wgIsFloat:wt==='Floating',wgIsCards:wt==='Carousel'||wt==='Grid',wgCols:wt==='Grid'?'repeat(2,minmax(0,1fr))':'repeat(3,minmax(0,1fr))',wgRev:wrev,th,wgCode:code,copyWg:()=>{try{navigator.clipboard.writeText(code);}catch(e){}T('Embed code copied — paste it where the widget should appear.');}
    };
  }
  function dbVals(self,get,pill,tint,chipsOf,sw,T,go){
    const st=self.state;const ds=st.dbW||{};const on=k=>ds[k]!==false;
    const ef=get('dbEF','All');
    return {
      dbRanges:chipsOf(['Last 7 days','Last 28 days','Last 90 days','Year to date'],'dbR','Last 28 days'),dbCmps:chipsOf(['vs previous period','vs last year'],'dbC','vs previous period'),dbRange:get('dbR','Last 28 days'),
      dbSrc:DB_SRC.map(s=>({n:s[0],m:s[1],c:s[2]?'var(--good)':'var(--line2)',isOff:!s[2],onConnect:()=>self.setState({cn:s[0],cnS:{},cnC:{}})})),
      dbK:DB_K.map((k,i)=>{const a=walk(i*13+5,14,50,2,9);return{l:k[0],v:k[1],d:k[2],src:k[3],c:k[4],bg:tint(k[4]),spark:spark(a),area:spark(a)+' 100,30 0,30'};}),
      dbGa4:[{name:'Sessions (K)',color:'var(--c2)',data:[38,40,39,42,44,43,46,47,45,49,44,48],area:true},{name:'Previous period',color:'var(--muted)',data:[35,36,36,37,39,38,40,41,40,42,41,42],dash:true,thin:true}],dbGa4Ev:[{i:8,label:'Core update'},{i:10,label:'Release'}],
      dbCh:[['Organic search',148,'var(--c1)'],['Direct',21,'var(--c2)'],['Paid search',9,'var(--c4)'],['Referral',5,'var(--c3)'],['Social',3,'var(--c6)']].map(s=>({label:s[0],v:s[1],color:s[2]})),
      dbGsc:[{name:'Clicks (K)',color:'var(--c1)',data:[10.2,10.8,11.1,11.6,12.0,12.3,12.9,13.1,12.4,13.5,11.8,13.9],area:true},{name:'Previous period',color:'var(--muted)',data:[9.6,9.9,10.1,10.4,10.8,11.0,11.2,11.5,11.4,11.8,12.0,12.1],dash:true,thin:true}],
      dbQ:DB_Q.map(q=>({q:q[0],c:q[1],i:q[2],ctr:q[3],p:q[4]})),
      dbCamps:DB_C.map(c=>Object.assign({n:c[0],t:c[1],tc:c[2],tbg:tint(c[2]),w:c[3],pct:c[3]+'%',own:c[5],next:c[6]},stat5(c[4]))),
      dbEvF:chipsOf(['All'].concat(Object.keys(DB_ET)),'dbEF','All'),dbEv:DB_E.filter(e=>ef==='All'||e[1]===ef).map(e=>({d:e[0],t:e[1],ti:e[2],m:e[3],c:DB_ET[e[1]],bg:tint(DB_ET[e[1]])})),
      dbCustOpen:!!st.dbCust,toggleDbCust:()=>self.setState({dbCust:!st.dbCust}),dbSecs:DB_S.map(s=>Object.assign({n:s[1],onClick:()=>self.setState({dbW:{...ds,[s[0]]:!on(s[0])}})},sw(on(s[0])))),db:{kpis:on('kpis'),ga4:on('ga4'),gsc:on('gsc'),local:on('local'),camps:on('camps'),events:on('events')},
      dbExport:()=>T('Dashboard exported as PDF and shared to #halcyon-seo.'),
      gbpTrendW:[{name:'Profile views (K)',color:'var(--c3)',data:[10.1,10.6,10.9,11.4,11.2,11.9,12.3,12.6],area:true}],w8:WEEKS.slice(5)
    };
  }
  function moduleVals7(self){
    const st=self.state,T=m=>self.toast(m),go=s=>self.go(s);
    const get=(k,d)=>st[k]===undefined?d:st[k];
    const pill=(on)=>({bg:on?INK:'var(--card)',color:on?ONINK:INK,border:on?INK:LINE2});
    const tint=c=>'color-mix(in srgb, '+c+' 14%, transparent)';
    const chipsOf=(arr,key,def,lab)=>arr.map(v=>Object.assign({t:lab?lab(v):String(v),onClick:()=>self.setState({[key]:v})},pill(get(key,def)===v)));
    const sw=on=>({track:on?INK:'var(--line2)',knob:on?17:3});
    // AI providers
    const aon=st.aipOn||{},akey=st.aipKey||{};
    const isOn=p=>aon[p[0]]!==undefined?aon[p[0]]:!!p[4];
    const enabled=AIP.filter(isOn);
    const jobs=st.aiJobs||{};
    const jobOf=j=>{const v=jobs[j[0]]||j[2];return enabled.find(p=>p[0]===v)?v:'seofied';};
    const nameOf=id=>(AIP.find(p=>p[0]===id)||AIP[0])[1];
    const aipRows=AIP.map(p=>{const on=isOn(p),k=akey[p[0]]||p[3];return Object.assign({id:p[0],n:p[1],d:p[2],key:k||'Not connected',hasKey:!!k,builtIn:p[0]==='seofied',canKey:p[0]!=='seofied',spend:AIP_SPEND[p[0]],ini:p[1].split(' ').map(x=>x[0]).join('').slice(0,2),onToggle:()=>{if(p[0]==='seofied')return T('Seofied AI is always available as a fallback.');if(!k&&!on)return self.setState({aipEdit:p[0]});self.setState({aipOn:{...aon,[p[0]]:!on}});},onKey:()=>self.setState({aipEdit:p[0]}),keyL:k?'Replace key':'Add API key',op:on?1:0.6},sw(on));});
    const ed=st.aipEdit,edP=AIP.find(p=>p[0]===ed);
    const saveKey=()=>{const v=(st.aipKeyIn||'').trim();if(v.length<8)return T('Paste a valid API key.');const masked=v.slice(0,v.indexOf('-')+1||3)+'••••'+v.slice(-4);self.setState({aipKey:{...akey,[ed]:masked},aipOn:{...aon,[ed]:true},aipEdit:null,aipKeyIn:''});T(edP[1]+' connected and tested — ready to use.');};
    const jobRows=AIP_JOBS.map(j=>({n:j[1],v:jobOf(j),opts:enabled.map(p=>({id:p[0],n:p[1]})),onChange:e=>{const v=e.target.value;self.setState({aiJobs:{...jobs,[j[0]]:v}});T(j[1]+' now uses '+nameOf(v)+'.');}}));
    const dc=st.aiDc||{0:1,1:1,2:1};
    const dcRows=['Never let providers train on our data','Remove patient names and contact details before sending','Keep prompts and outputs for 30 days for audit','Require admin approval to add a new provider'].map((t,i)=>Object.assign({t,onClick:()=>self.setState({aiDc:{...dc,[i]:!dc[i]}})},sw(!!dc[i])));
    const cap=get('aiCap',1500);
    // writer
    const ws=get('wrStep',0),q=(st.wrQ||'').trim();
    const tSel=get('wrT',0);const topic=tSel===-1?{t:q||'Custom topic',kw:(q||'custom topic').toLowerCase()}:{t:WR_T[tSel][0],kw:WR_T[tSel][1]};
    const topics=WR_T.filter(t=>!q||t[0].toLowerCase().includes(q.toLowerCase())||t[1].includes(q.toLowerCase())).map(t=>{const i=WR_T.indexOf(t);return{t:t[0],kw:t[1],vol:t[2],kd:t[3],kdl:t[3]>=60?'Medium-hard':t[3]>=45?'Medium':'Easy',intent:t[4],gap:t[5],ring:tSel===i?'var(--ink)':'transparent',onClick:()=>self.setState({wrT:i})};});
    const rp=get('wrRP',jobOf(AIP_JOBS[1])),wp=get('wrWP',jobOf(AIP_JOBS[2]));
    const provChips=(key,cur)=>enabled.map(p=>Object.assign({t:p[1],onClick:()=>self.setState({[key]:p[0]})},pill(cur===p[0])));
    const res=get('wrRes',0);
    const runRes=()=>{clearInterval(self._wrI);self.setState({wrStep:1,wrRes:0});self._wrI=setInterval(()=>{const v=self.state.wrRes||0;if(v>=100){clearInterval(self._wrI);return;}self.setState({wrRes:Math.min(100,v+4)});},90);};
    const resSteps=WR_RS.map((t,i)=>{const lo=i*100/6,hi=(i+1)*100/6,d=res>=hi,a=res>=lo&&!d;return{t,s:d?'Done':a?'Working…':'Waiting',c:d?'var(--good)':a?'var(--c4)':'var(--muted)',op:d||a?1:0.5};});
    const outl=get('wrOut',WR_OUT.map(o=>({h:o[0],w:o[1]})));
    const outRows=outl.map((o,i)=>({n:i+1,h:o.h,w:o.w+' words',up:()=>{if(!i)return;const a=[...outl];[a[i-1],a[i]]=[a[i],a[i-1]];self.setState({wrOut:a});},down:()=>{if(i===outl.length-1)return;const a=[...outl];[a[i+1],a[i]]=[a[i],a[i+1]];self.setState({wrOut:a});},rm:()=>self.setState({wrOut:outl.filter((x,j)=>j!==i)})}));
    const addSec=()=>{const v=(st.wrNew||'').trim();if(!v)return;self.setState({wrOut:outl.concat([{h:v,w:200}]),wrNew:''});};
    const ang=get('wrAng',0);
    const dp=get('wrDP',0);
    const runDraft=()=>{clearInterval(self._wdI);self.setState({wrStep:3,wrDP:0});self._wdI=setInterval(()=>{const v=self.state.wrDP||0;if(v>=outl.length){clearInterval(self._wdI);return;}self.setState({wrDP:v+1});},700);};
    const draftRows=outl.map((o,i)=>({h:o.h,txt:i<dp?(WR_TXT[i]||'This section expands on '+o.h.toLowerCase()+' with plain, sourced detail for patients.'):'',done:i<dp,writing:i===dp&&dp<outl.length,wait:i>dp,regen:()=>T('Rewrote “'+o.h+'” with '+nameOf(wp)+'.'),shorter:()=>T('Shortened “'+o.h+'”.'),longer:()=>T('Expanded “'+o.h+'”.')}));
    const totalW=outl.reduce((a,o)=>a+o.w,0);
    const toEditor=()=>{const H2='font-weight:400;font-size:24px;line-height:1.25;margin:28px 0 8px';self._edHTML='<h1 style="font-weight:300;font-size:36px;line-height:1.15;letter-spacing:-0.02em;margin:0 0 18px">'+topic.t+'</h1>'+outl.map((o,i)=>(i?'<h2 style="'+H2+'">'+o.h+'</h2>':'')+'<p>'+(WR_TXT[i]||'This section expands on '+o.h.toLowerCase()+'.')+'</p>').join('')+'<p><em>Medically reviewed by Dr. Lena Ortiz, PsyD · October 2026</em></p>';self.setState({edOpen:true,ctDraft:{...(st.ctDraft||{}),[get('ctSel','c1')]:true}});go('content');T('Draft opened in the editor.');};
    const wrSteps=['Topic','Research','Angle & outline','Draft','Review'].map((t,i)=>({n:i+1,t,bg:i===ws?INK:i<ws?'var(--tint)':'var(--card)',color:i===ws?ONINK:INK,border:i===ws?INK:'var(--line)',onClick:()=>{if(i<=ws)self.setState({wrStep:i});}}));
    // analytics
    const as=get('anSrc','ga4'),mets=AN_M[as],mi=Math.min(get('anM_'+as,0),mets.length-1),M=mets[mi];
    const brs=Object.keys(AN_B[as]),br=brs.includes(get('anB_'+as,brs[0]))?get('anB_'+as,brs[0]):brs[0];
    const aq=(st.anQ||'').toLowerCase();
    const cmpOn=get('dbC','vs previous period');
    const base=walk(as==='ga4'?31+mi:57+mi,12,M[1],M[1]*0.02,M[1]*0.06).map(v=>Math.round(v*10)/10);
    const anSeries=[{name:M[0],color:as==='ga4'?'var(--c2)':'var(--c1)',data:base,area:true},{name:cmpOn==='vs last year'?'Last year':'Previous period',color:'var(--muted)',data:base.map(v=>Math.round(v*(cmpOn==='vs last year'?0.78:0.92)*10)/10),dash:true,thin:true}];
    // dashboard schedule
    const dsR=get('dsRec',['priya@halcyonhealth.com','jordan@northwind.agency']);
    const dsList=get('dsList',[['Weekly · Mondays 8:00am','PDF','Priya Shah, Jordan Lee']]);
    const addRec=()=>{const v=(st.dsNew||'').trim();if(!/@/.test(v))return T('Enter an email address.');self.setState({dsRec:dsR.concat([v]),dsNew:''});};
    return {
      aipRows,aipEditOpen:!!ed,aipEditName:edP?edP[1]:'',closeAipEdit:()=>self.setState({aipEdit:null}),aipKeyIn:st.aipKeyIn||'',onAipKeyIn:e=>self.setState({aipKeyIn:e.target.value}),saveKey,aipModels:edP?edP[2]:'',
      jobRows,dcRows,aiCap:'$'+fmt(cap)+' / month',aiCapW:Math.min(100,692/cap*100).toFixed(0),aiSpent:'$692 spent this month',capMinus:()=>self.setState({aiCap:Math.max(500,cap-250)}),capPlus:()=>self.setState({aiCap:cap+250}),goAiSettings:()=>{self.setState({stTab:'ai'});go('settings');},
      wrSteps,wrS0:ws===0,wrS1:ws===1,wrS2:ws===2,wrS3:ws===3,wrS4:ws===4,wrQ:st.wrQ||'',onWrQ:e=>self.setState({wrQ:e.target.value}),wrHasQ:!!q,wrCustom:()=>self.setState({wrT:-1}),wrCustomRing:tSel===-1?'var(--ink)':'transparent',wrTopics:topics,wrTopic:topic,
      wrRProv:provChips('wrRP',rp),wrWProv:provChips('wrWP',wp),wrRName:nameOf(rp),wrWName:nameOf(wp),startRes:runRes,wrRes:res,wrResDone:res>=100,wrResRunning:res<100,resSteps,
      wrQs:['Does insurance cover online therapy?','Is online therapy cheaper than in-person?','Does Medicare cover telehealth therapy?','Do I need a referral for online therapy?','Can I use HSA for therapy?','What if my therapist is out of network?'].map(t=>({t})),
      wrGaps:['No competitor lists copays by insurer and plan','Few pages explain Medicaid coverage by state','AI answers lack a clear “without insurance” price'].map(t=>({t})),
      wrSrc:['CMS · Telehealth coverage policy, 2026','American Psychological Association · Telepsychology guidelines','KFF · Employer Health Benefits Survey, 2025','NIH · Outcomes of internet-delivered therapy, 2024'].map(t=>({t})),
      wrTerms:['copay','deductible','in-network','telehealth parity','prior authorization','HSA / FSA','Medicaid managed care','out-of-network'].map(t=>({t})),
      wrAngs:WR_ANG.map((a,i)=>({t:a[0],d:a[1],tag:a[2],ring:i===ang?'var(--ink)':'transparent',bg:i===ang?'var(--tint)':'var(--card)',onClick:()=>self.setState({wrAng:i})})),outRows,wrNew:st.wrNew||'',onWrNew:e=>self.setState({wrNew:e.target.value}),addSec,wrTotal:fmt(totalW)+' words · '+outl.length+' sections',
      wrTones:chipsOf(['Warm & plain','Clinical','Conversational'],'wrTone','Warm & plain'),wrAud:chipsOf(['Patients','Caregivers','HR & benefits teams'],'wrAud2','Patients'),
      startDraft:runDraft,draftRows,wrDraftDone:dp>=outl.length,wrDraftTxt:dp>=outl.length?'Draft complete · '+fmt(totalW)+' words':'Writing section '+(dp+1)+' of '+outl.length+'…',wrCost:'≈ $0.42 · '+nameOf(wp),
      wrNext:()=>{if(ws===0)return runRes();if(ws===1)return self.setState({wrStep:2});if(ws===2)return runDraft();if(ws===3)return self.setState({wrStep:4});},wrNextL:['Research this topic →','Choose an angle →','Write the draft →','Review →',''][ws],wrCanNext:ws<4&&!(ws===1&&res<100)&&!(ws===3&&dp<outl.length),wrBack:()=>ws>0&&self.setState({wrStep:ws-1}),
      wrChecks:[['Every claim has a source',1],['Reviewer named',1],['Matches Halcyon voice guide',1],['One claim needs a source: “national average of $80–$120”',0]].map(c=>({t:c[0],c:c[1]?'var(--good)':'var(--c4)',m:c[1]?'✓':'!'})),
      wrDims:[['Search fit',90],['Answer-ready',92],['Readability',86],['Originality',94],['Brand voice',88],['Trust',84]].map(d=>({n:d[0],v:d[1],c:d[1]>=85?'var(--good)':'var(--c4)'})),toEditor,toBoard:()=>{T('Added to the Content board in “In review”.');go('content');},
      anTabs:[['ga4','Google Analytics 4'],['gsc','Search Console']].map(([k,t])=>({t,bg:as===k?INK:'transparent',color:as===k?ONINK:INK,onClick:()=>self.setState({anSrc:k})})),anTitle:as==='ga4'?'Google Analytics 4':'Search Console',
      anMets:mets.map((m,i)=>Object.assign({t:m[0],onClick:()=>self.setState({['anM_'+as]:i})},pill(i===mi))),anBrs:brs.map(b=>Object.assign({t:b,onClick:()=>self.setState({['anB_'+as]:b})},pill(b===br))),anSeries,anUnit:M[2].indexOf('%')>=0?'%':M[2]==='K'?'K':'',anPre:M[2]==='K $'?'$':'',
      anCols:AN_COLS[as],anH:{a:br,b:AN_COLS[as][0],c:AN_COLS[as][1],d:AN_COLS[as][2],e:AN_COLS[as][3]},newIdea:()=>go('writer'),anBr:br,anRows:AN_B[as][br].filter(r=>!aq||r[0].toLowerCase().includes(aq)).map(r=>({a:r[0],b:r[1],c:r[2],d:r[3],e:r[4],ec:String(r[4]).indexOf('▼')>=0?'var(--warn)':'var(--ink)'})),anQ:st.anQ||'',onAnQ:e=>self.setState({anQ:e.target.value}),anSave:()=>T('View saved — find it under Saved views on the Dashboard.'),
      goGa4:()=>{self.setState({anSrc:'ga4'});go('analytics');},goGsc:()=>{self.setState({anSrc:'gsc'});go('analytics');},goGbpOv:()=>{self.setState({gbTab:'overview'});go('gbp');},goGbpRev:()=>{self.setState({gbTab:'reviews'});go('gbp');},goCit:()=>{self.setState({citTab:'overview'});go('citations');},goTasks:()=>go('tasks'),goDash:()=>go('dashboard'),
      dsOpen:!!st.dsOpen,openDs:()=>self.setState({dsOpen:true}),closeDs:()=>self.setState({dsOpen:false}),dsRec:dsR.map((e,i)=>({e,rm:()=>self.setState({dsRec:dsR.filter((x,j)=>j!==i)})})),dsNew:st.dsNew||'',onDsNew:e=>self.setState({dsNew:e.target.value}),addRec,
      dsFreqs:chipsOf(['Send once now','Weekly','Monthly'],'dsF','Weekly'),dsDays:chipsOf(get('dsF','Weekly')==='Monthly'?['1st of month','Last business day']:['Monday','Wednesday','Friday'],'dsD',get('dsF','Weekly')==='Monthly'?'1st of month':'Monday'),dsShowDay:get('dsF','Weekly')!=='Send once now',dsFmts:chipsOf(['PDF','Live link','Slack #halcyon-seo'],'dsFm','PDF'),
      dsMsg:get('dsMsg','Here’s this week’s Halcyon Health dashboard. Highlights are at the top.'),onDsMsg:e=>self.setState({dsMsg:e.target.value}),dsList:dsList.map((d,i)=>({w:d[0],f:d[1],r:d[2],rm:()=>self.setState({dsList:dsList.filter((x,j)=>j!==i)})})),
      dsSend:()=>{const fq=get('dsF','Weekly');if(fq==='Send once now'){self.setState({dsOpen:false});return T('Dashboard sent to '+dsR.length+' people as '+get('dsFm','PDF')+'.');}self.setState({dsList:dsList.concat([[fq+' · '+get('dsD',fq==='Monthly'?'1st of month':'Monday')+' 8:00am',get('dsFm','PDF'),dsR.map(e=>e.split('@')[0]).join(', ')]])});T('Scheduled — '+fq.toLowerCase()+' to '+dsR.length+' people.');},dsBtn:get('dsF','Weekly')==='Send once now'?'Send now':'Schedule'
    };
  }
  function moduleVals5(self){
    const st=self.state,T=m=>self.toast(m),go=s=>self.go(s);
    const get=(k,d)=>st[k]===undefined?d:st[k];
    const pill=(on)=>({bg:on?INK:'var(--card)',color:on?ONINK:INK,border:on?INK:LINE2});
    const tint=c=>'color-mix(in srgb, '+c+' 14%, transparent)';
    const chipsOf=(arr,key,def,lab)=>arr.map(v=>Object.assign({t:lab?lab(v):String(v),onClick:()=>self.setState({[key]:v})},pill(get(key,def)===v)));
    const tabsOf=(arr,key,def)=>arr.map(([k,t])=>({t,bg:get(key,def)===k?INK:'transparent',color:get(key,def)===k?ONINK:INK,onClick:()=>self.setState({[key]:k})}));
    const sc=v=>v>=80?'var(--good)':v>=60?'var(--c4)':'var(--c5)';
    const C=2*Math.PI*40,ring=v=>(C*v/100).toFixed(1)+' '+C.toFixed(1);
    const stars=r=>'★★★★★'.slice(0,r)+'☆☆☆☆☆'.slice(0,5-r);
    // editor dimensions
    const w=st.edW||0,faq=!!st.edFaq,src=!!st.edSrc,rev=!!st.edRev,lk=st.edLinks||0;
    const dv=[Math.min(98,Math.round(52+Math.min(1,w/1500)*22+Math.min(3,lk)*6+6)),Math.min(98,40+(faq?26:0)+15+(src?10:0)+(faq?7:0)),w>2600?70:84,Math.min(96,62+(src?8:0)+(rev?6:0)+(w>1200?8:0)),79,Math.min(97,38+(rev?28:0)+(src?22:0)+8)];
    const app=(html,msg)=>()=>{const el=self._ed;if(!el)return;el.insertAdjacentHTML('beforeend',html);self._edScan();T(msg);};
    const DT=[['Search fit','Does it target the keyword and its related terms?','Expand toward ~1,800 words and link 3 related pages.',app(ED_LNK+ED_EXP,'Added internal links and an extra section.')],['Answer-ready','Can AI assistants lift a clean answer from it?','Add a short FAQ — assistants quote Q&A blocks directly.',app(ED_FAQ,'Added an FAQ block.')],['Readability','Easy for patients to scan and understand?','Grade 8 · 16 words per sentence. Good for this audience.',null],['Originality','Unique facts nobody else has?','Add a first-party stat, like your average copay.',app(ED_EXP,'Added a paragraph with first-party detail.')],['Brand voice','Sounds like Halcyon?','Warm and plain-spoken — matches the voice guide.',null],['Trust','Reviewer, sources and dates in place?','Name the clinician reviewer and cite sources.',app(ED_REV+ED_SRC,'Added the reviewer line and sources.')]];
    const overall=Math.round(dv.reduce((a,b)=>a+b,0)/6);
    const edDims=DT.map((d,i)=>({n:d[0],q:d[1],v:dv[i],c:sc(dv[i]),tip:d[2],hasFix:!!d[3]&&dv[i]<88,onFix:d[3]||(()=>{})}));
    // AEO
    const aiTab=get('aiTab','vis');
    const bots=st.bots||{};
    const botRows=BOTS.map((b,i)=>{const s=bots[i]||b[2];return Object.assign({n:b[0],d:b[1],fix:s!=='Allowed',onFix:()=>{self.setState({bots:{...bots,[i]:'Allowed'}});T(b[0]+' allowed — robots.txt change added to Tasks for your developer.');}},stat5(s));});
    const blocked=botRows.filter(b=>b.fix).length;
    const llms=!!st.llms;
    const aeoScore=64+(blocked===0?6:0)+(llms?4:0);
    const aeoPages=AEO_PG.map(p=>({u:p[0],v:p[1],w:p[1],c:sc(p[1]),ans:p[2]?'Yes':'No',ac:p[2]?'var(--good)':'var(--c5)',schema:p[3],src:p[4],fresh:p[5],fix:p[6],onFix:()=>T('“'+p[6]+'” added to Content as a brief.')}));
    const aiSrcRows=AI_SRC.map(s=>Object.assign({d:s[0],type:s[1],cites:fmt(s[2]),w:(s[2]/412*100).toFixed(0),act:s[4],onAct:()=>T(s[4]+' — added to Tasks.')},{p:stat5(s[3])}));
    // citations
    const ct=get('citTab','overview'),cl=get('citLoc',0),df=get('citF','All'),fx=st.dirFix||{};
    const dirs=DIRS.map((d,i)=>{const s=fx[i]?'Pending':d[2];return Object.assign({n:d[0],cat:d[1],issue:fx[i]?'Correction sent · usually live in 3–7 days':d[3],a:d[4],act:DIR_ACT[s],ini:d[0].split(' ').map(x=>x[0]).join('').slice(0,2),onAct:()=>{if(s==='Accurate'||s==='Pending')return T(d[0]+': '+(s==='Pending'?'waiting on the directory to publish':'details match your master listing'));self.setState({dirFix:{...fx,[i]:true}});T(d[0]+': '+(s==='Missing'?'submitted':'fix sent')+' with your master details.');}},stat5(s));});
    const cnt=k=>dirs.filter(d=>d.s===k).length;
    const dirRows=dirs.filter(d=>df==='All'||d.s===df);
    const issues=cnt('Inconsistent')+cnt('Duplicate')+cnt('Missing');
    const cons=Math.round((cnt('Accurate')+cnt('Pending')*0.6)/dirs.length*100);
    const camps=get('camps',CAMPS0),cs=Math.min(get('campSel',0),camps.length-1),cmp=camps[cs];
    const campRows=camps.map((c,i)=>Object.assign({n:c.n,loc:c.loc,type:c.type,live:c.live,sub:c.sub,tot:c.tot,lw:(c.live/c.tot*100).toFixed(0),sw:(c.sub/c.tot*100).toFixed(0),own:c.own,due:c.due,ring:i===cs?'var(--ink)':'transparent',onClick:()=>self.setState({campSel:i})},stat5(c.s)));
    const campDirs=DIRS.slice(0,Math.min(cmp.tot,10)).map((d,i)=>stat5(i<Math.round(cmp.live/cmp.tot*10)?'Live':i<Math.round((cmp.live+cmp.sub)/cmp.tot*10)?'Pending':'Draft')).map((s,i)=>Object.assign({n:DIRS[i][0]},s));
    const wzOpen=!!st.wzOpen,wzStep=get('wzStep',0),wzPk=get('wzPk',{0:true,1:true}),wzLoc=get('wzLoc',1);
    const wzN=PKGS.reduce((a,p,i)=>a+(wzPk[i]?p[2]:0),0),wzCr=PKGS.reduce((a,p,i)=>a+(wzPk[i]?p[3]:0),0);
    const launch=()=>{self.setState({camps:[{n:'New campaign · '+LOCS[wzLoc][0],loc:LOCS[wzLoc][0],type:'Build',live:0,sub:wzN,tot:wzN,s:'In progress',own:'MR',due:'Oct 24'}].concat(camps),campSel:0,wzOpen:false,wzStep:0,citTab:'campaigns'});T('Campaign launched — '+wzN+' directories submitted. We’ll track each one until it’s live.');};
    // gbp
    const gt=get('gbTab','overview');
    const rr=st.rvRep||{},rf=get('rvF','All');
    const rvAll=REVIEWS.map(r=>Object.assign({},r,{rep:r.rep||!!rr[r.id]}));
    const rvList=rvAll.filter(r=>rf==='All'||(rf==='Needs reply'?!r.rep:rf==='1–3 stars'?r.r<=3:r.r>=4));
    const rs=get('rvSel','v2'),R=rvAll.find(r=>r.id===rs)||rvAll[0],tone=get('rvTone','Warm');
    const first=R.n.split(' ')[0];
    const draft=R.r>=4?(tone==='Brief'?'Thank you, '+first+'! Glad we could help.':tone==='Formal'?'Dear '+first+', thank you for your kind review. We are pleased your visit met your expectations.':'Thank you so much, '+first+'! It means a lot to hear the visit helped. We’re here whenever you need us.'):(tone==='Brief'?first+', sorry about this — we’re on it. Please email care@halcyonhealth.com.':tone==='Formal'?'Dear '+first+', we apologize for your experience. Our patient care team will contact you to resolve this.':first+', thank you for telling us — and we’re sorry. Waiting that long isn’t okay. We’ve added psychiatrists in Brooklyn this month; our care team will reach out today to help.');
    const rvRows=rvList.map(r=>Object.assign({n:r.n,stars:stars(r.r),sc2:r.r>=4?'var(--c4)':'var(--c5)',src:r.src,loc:r.loc,ago:r.ago,t:r.t,bg:r.id===R.id?'var(--tint)':'transparent',onClick:()=>self.setState({rvSel:r.id,rvText:undefined})},stat5(r.rep?'Replied':'Needs reply')));
    const posts=get('posts',POSTS0);
    const postRows=posts.map(p=>Object.assign({t:p.t,type:p.type,loc:p.loc,when:p.when,v:p.v,tc:p.type==='Offer'?'var(--c4)':p.type==='Event'?'var(--c6)':'var(--c2)'},stat5(p.s)));
    const schedule=()=>{const t=(st.pText||'').trim();if(!t)return T('Write something first — or use ✦ Write for me.');self.setState({posts:[{t:t.length>70?t.slice(0,70)+'…':t,type:get('pType','Update'),loc:get('pLoc','All locations'),when:get('pWhen','Tomorrow 9am')==='Now'?'Published just now':get('pWhen','Tomorrow 9am'),s:get('pWhen','Tomorrow 9am')==='Now'?'Published':'Scheduled',v:'—'}].concat(posts),pText:''});T('Post '+(get('pWhen','Tomorrow 9am')==='Now'?'published':'scheduled')+' to '+get('pLoc','All locations')+'.');};
    const qa=st.qa||{};
    const qnaRows=QNA.map((q,i)=>{const a=qa[i]||q[1];return Object.assign({q:q[0],a,hasA:!!a,noA:!a,sug:q[4],ago:q[2],loc:q[3],onPost:()=>{self.setState({qa:{...qa,[i]:q[4]}});T('Answer posted on Google.');}},stat5(a?'Answered':'Unanswered'));});
    const at=st.attrs||{0:1,1:1,3:1,4:1,7:1};
    const attrChips=ATTRS.map((t,i)=>Object.assign({t:(at[i]?'✓ ':'')+t,onClick:()=>self.setState({attrs:{...at,[i]:!at[i]}})},pill(!!at[i])));
    const desc=get('gbDesc','Halcyon Health offers same-day online therapy, psychiatry and primary care, plus in-person visits at our Midtown clinic. In network with Aetna, Cigna and UnitedHealthcare.');
    const prof=[['Business name & category',1],['Address & service area',1],['Hours incl. holidays',0],['Description',desc.length>=250?1:0],['Attributes',Object.keys(at).filter(k=>at[k]).length>=6?1:0],['Photos (10+)',1],['Services & prices',0],['Booking link',1]];
    const profScore=Math.round(prof.filter(p=>p[1]).length/prof.length*100);
    // backlinks
    const lt=get('lnTab2','overview'),bf=get('blF','All'),bq=(st.blQ||'').toLowerCase(),bs=st.blSel||{};
    const blRows=BL.map((b,i)=>({b,i})).filter(({b})=>(bf==='All'||b[5]===bf||b[7]===bf)&&(!bq||(b[0]+b[2]+b[3]).toLowerCase().includes(bq))).map(({b,i})=>Object.assign({d:b[0],p:b[1],anchor:b[2],to:b[3],a:b[4],ac:b[4]>=70?'var(--good)':b[4]>=30?'var(--c4)':'var(--warn)',seen:b[6],box:bs[i]?INK:'var(--card)',bb:bs[i]?INK:LINE2,mark:bs[i]?'✓':'',onSel:()=>self.setState({blSel:{...bs,[i]:!bs[i]}})},{f:stat5(b[5]),s2:stat5(b[7])}));
    const blN=Object.keys(bs).filter(k=>bs[k]).length;
    const rdRows=RD.map(r=>({d:r[0],a:r[1],w:r[1],links:r[2],fol:r[3]+'%',seen:r[4],type:r[5]}));
    const authSegs=[['80–100',612,'var(--c1)'],['50–79',1480,'var(--c2)'],['20–49',1904,'var(--c4)'],['Under 20',816,'var(--line2)']].map(s=>({label:s[0],v:s[1],color:s[2]}));
    const rdTrend=[{name:'Referring domains',color:'var(--c1)',data:[4210,4260,4300,4352,4410,4470,4520,4580,4630,4700,4774,4812],area:true}];
    const oc=get('outCamp',0),pros=get('pros',PROS0),ps=get('prSel',1);
    const outCols=OUT_ST.map((nm,si)=>({nm,c:OUT_C[si],tint:tint(OUT_C[si]),items:pros.map((p,i)=>({p,i})).filter(({p})=>p.camp===oc&&p.st===si).map(({p,i})=>({d:p.d,c:p.c,a:p.a,last:p.last,ring:i===ps?OUT_C[si]:'transparent',onClick:()=>self.setState({prSel:i})}))})).map(c=>Object.assign(c,{n:c.items.length,empty:c.items.length===0}));
    const P=pros[Math.min(ps,pros.length-1)];
    const move=dlt=>()=>{const ns=Math.max(0,Math.min(4,P.st+dlt));self.setState({pros:pros.map((x,j)=>j===ps?{...x,st:ns,last:ns===4?'Link live today':'Moved today'}:x)});T(P.d+' → '+OUT_ST[ns]+(ns===4?' — we’ll monitor the link from now on.':''));};
    const outStats=[[['Sent','46'],['Opened','71%'],['Replied','24%'],['Links won','6']],[['Sent','120'],['Opened','64%'],['Replied','18%'],['Links won','9']],[['Sent','38'],['Opened','69%'],['Replied','29%'],['Links won','4']]][oc].map(s=>({l:s[0],v:s[1]}));
    const monRows=MON.map(m=>Object.assign({u:m[0],to:m[1],anchor:m[2],chk:m[4],note:m[5]},stat5(m[3])));
    const ds=get('dvSel',{0:1,1:1,2:1,3:1});
    const toxRows=TOX.map((t,i)=>({d:t[0],sc:t[1],why:t[2],links:t[3],box:ds[i]?INK:'var(--card)',bb:ds[i]?INK:LINE2,mark:ds[i]?'✓':'',onSel:()=>self.setState({dvSel:{...ds,[i]:!ds[i]}})}));
    const dvN=Object.keys(ds).filter(k=>ds[k]).length;
    return {
      edScore:overall,edDash:ring(overall),edDims,edAxes:DT.map(d=>d[0]),edRadar:[{name:'This draft',color:'var(--c3)',data:dv},{name:'Top 3 results',color:'var(--c4)',data:[80,62,76,58,70,72],dash:true}],
      aiTabs:tabsOf([['vis','Visibility'],['aeo','AEO readiness'],['src','Sources AI trusts']],'aiTab','vis'),aiIsVis:aiTab==='vis',aiIsAeo:aiTab==='aeo',aiIsSrc:aiTab==='src',
      aeoScore,aeoDash:ring(aeoScore),aeoRadar:[{name:'You',color:'var(--c1)',data:[72,48,61,40,55,blocked?71:90,58]},{name:'carewell.com',color:'var(--c4)',data:[80,76,70,82,74,86,79]}],aeoAx:AEO_AX,botRows,blockedTxt:blocked?blocked+' AI crawlers can’t fully read your site':'Every major AI crawler can read your site',llms,llmsTxt:llms?'llms.txt published — AI tools get a clean map of your key pages':'No llms.txt — AI tools have to guess which pages matter',genLlms:()=>{self.setState({llms:true});T('llms.txt generated from your top 40 pages — sent to your developer to publish.');},
      aeoPages,schemaSegs:[['Article',512,'var(--c2)'],['MedicalWebPage',388,'var(--c3)'],['FAQ',214,'var(--c4)'],['Organization',3,'var(--c6)'],['No markup',1912,'var(--line2)']].map(s=>({label:s[0],v:s[1],color:s[2]})),aeoTrend:[{name:'AEO readiness',color:'var(--c1)',data:[52,53,53,55,56,57,58,58,60,61,62,63,aeoScore],area:true},{name:'carewell.com',color:'var(--c4)',data:[70,71,71,72,72,73,73,74,74,75,76,76,77],thin:true}],
      aiSrcRows,srcSegs:[['Publishers',686,'var(--c2)'],['Forums',412,'var(--c6)'],['Competitors',301,'var(--c4)'],['Government',214,'var(--c3)'],['You',176,'var(--c1)'],['Video',97,'var(--c5)']].map(s=>({label:s[0],v:s[1],color:s[2]})),
      citTabs:tabsOf([['overview','Overview'],['audit','Listings audit'],['campaigns','Campaigns'],['locations','Locations']],'citTab','overview'),citIsOv:ct==='overview',citIsAudit:ct==='audit',citIsCamp:ct==='campaigns',citIsLoc:ct==='locations',
      citKpis:[['Consistency score',cons+'',sc(cons)],['Live citations','142','var(--ink)'],['Need fixing',String(issues),'var(--c4)'],['Active campaigns',String(camps.filter(c=>c.s==='In progress').length),'var(--ink)']].map(k=>({l:k[0],v:k[1],c:k[2]})),
      citSegs:[['Accurate',cnt('Accurate'),'var(--good)'],['Pending',cnt('Pending'),'var(--c4)'],['Inconsistent',cnt('Inconsistent'),'var(--c2)'],['Duplicate',cnt('Duplicate'),'var(--warn)'],['Missing',cnt('Missing'),'var(--c5)']].map(s=>({label:s[0],v:s[1],color:s[2]})),citTrend:[{name:'Consistency',color:'var(--good)',data:[61,63,64,66,68,70,71,74,76,79,82,cons],area:true}],
      citLocs:LOCS.map((l,i)=>({n:l[0],a:l[1],p:l[2],v:l[3],w:l[3],c:sc(l[3]),cur:i===cl,ring:i===cl?'var(--ink)':'transparent',onClick:()=>self.setState({citLoc:i,citTab:'audit'})})),
      citLocChips:LOCS.map((l,i)=>Object.assign({t:l[0],onClick:()=>self.setState({citLoc:i})},pill(i===cl))),nap:{n:'Halcyon Health',a:LOCS[cl][1],p:LOCS[cl][2],w:'halcyonhealth.com',loc:LOCS[cl][0]},
      citFilters:['All','Accurate','Inconsistent','Duplicate','Missing','Pending'].map(t=>Object.assign({t:t==='All'?'All · '+dirs.length:t+' · '+cnt(t),onClick:()=>self.setState({citF:t})},pill(df===t))),dirRows,
      fixAll:()=>{const o={...fx};DIRS.forEach((d,i)=>{if(d[2]!=='Accurate'&&d[2]!=='Pending')o[i]=true;});self.setState({dirFix:o});T('Sent '+issues+' fixes — duplicates flagged for removal, missing listings submitted.');},editNap:()=>T('Master details are synced to every directory in active campaigns when you save.'),
      campRows,cmp:Object.assign({},cmp,{pct:Math.round(cmp.live/cmp.tot*100)+'% live'}),campDirs,campLog:[['Today','Yelp accepted the phone correction'],['Oct 1','Healthgrades submission in review'],['Sep 29','Campaign started by '+cmp.own]].map(l=>({t:l[0],m:l[1]})),
      newCamp:()=>self.setState({wzOpen:true,wzStep:0}),wzOpen,closeWz:()=>self.setState({wzOpen:false}),wzSteps:['Location','Directories','Review'].map((t,i)=>({t:(i+1)+' · '+t,bg:i===wzStep?INK:i<wzStep?'var(--tint)':'var(--card)',color:i===wzStep?ONINK:INK})),wzS0:wzStep===0,wzS1:wzStep===1,wzS2:wzStep===2,
      wzLocs:LOCS.map((l,i)=>Object.assign({t:l[0],sub:l[1],onClick:()=>self.setState({wzLoc:i})},pill(i===wzLoc))),wzPkgs:PKGS.map((p,i)=>({n:p[0],d:p[1],c:p[2]+' directories · '+p[3]+' credits',bg:wzPk[i]?'var(--tint)':'var(--card)',border:wzPk[i]?INK:LINE2,mark:wzPk[i]?'✓':'',mbg:wzPk[i]?INK:'var(--card)',onClick:()=>self.setState({wzPk:{...wzPk,[i]:!wzPk[i]}})})),
      wzSum:wzN+' directories · '+wzCr+' credits · live in about 2–4 weeks',wzLocName:LOCS[wzLoc][0],wzNext:()=>wzStep<2?self.setState({wzStep:wzStep+1}):launch(),wzBack:()=>wzStep>0?self.setState({wzStep:wzStep-1}):self.setState({wzOpen:false}),wzNextL:wzStep<2?'Continue':'Launch campaign',
      addLoc:()=>T('Add a location by hand, or import many from CSV or Google Business Profile.'),
      gbTabs:tabsOf([['overview','Overview'],['reviews','Reviews'],['requests','Review requests'],['posts','Posts'],['qna','Q&A'],['profile','Profile']],'gbTab','overview'),gbIsOv:gt==='overview',gbIsRev:gt==='reviews',gbIsReq:gt==='requests',gbIsPosts:gt==='posts',gbIsQna:gt==='qna',gbIsProf:gt==='profile',
      gbLocs:chipsOf(['All locations'].concat(LOCS.map(l=>l[0])),'gbLoc','All locations'),
      gbKpis:[['Profile views','48.2K','▲ 12%'],['Calls','3,140','▲ 8%'],['Directions','1,980','▲ 4%'],['Website clicks','6,420','▲ 15%'],['Average rating','4.6','▲ 0.1']].map(k=>({l:k[0],v:k[1],d:k[2]})),
      gbTrend:[{name:'Found on Search',color:'var(--c1)',data:[22,23,25,24,27,28,30,31,33,32,35,36],area:true},{name:'Found on Maps',color:'var(--c3)',data:[8,8,9,9,10,10,11,11,12,12,12,13]}],gbActs:[['Website clicks',6420,'var(--c1)'],['Calls',3140,'var(--c3)'],['Directions',1980,'var(--c4)'],['Bookings',1210,'var(--c6)']].map(s=>({label:s[0],v:s[1],color:s[2]})),
      gbAttn:[['3 low-star reviews need a reply','reviews'],['2 unanswered questions','qna'],['Holiday hours missing for Thanksgiving','profile'],['London rating down to 4.1','reviews']].map(a=>({t:a[0],on:()=>self.setState({gbTab:a[1]})})),
      gbLocRows:LOCS.map((l,i)=>({n:l[0],r:[4.7,4.4,4.8,4.1][i],rev:[812,344,290,121][i],h:[92,78,95,70][i],c:sc([92,78,95,70][i])})),
      rvFilters:chipsOf(['All','Needs reply','1–3 stars','4–5 stars'],'rvF','All'),rvRows,rv:Object.assign({stars:stars(R.r),sc2:R.r>=4?'var(--c4)':'var(--c5)',isRep:R.rep,notRep:!R.rep},R),rvText:st.rvText!==undefined?st.rvText:draft,onRvText:e=>self.setState({rvText:e.target.value}),rvTones:chipsOf(['Warm','Brief','Formal'],'rvTone','Warm'),
      postReply:()=>{self.setState({rvRep:{...rr,[R.id]:true},rvText:undefined});T('Reply posted to '+R.src+'.');},approveReply:()=>T('Sent to Priya for approval — replies to 1–2 star reviews need sign-off.'),
      rvDist:[[5,68],[4,17],[3,6],[2,4],[1,5]].map(d=>({s:d[0]+' ★',w:d[1],v:d[1]+'%',c:d[0]>=4?'var(--c4)':'var(--c5)'})),rvTrend:[{name:'Average rating',color:'var(--c4)',data:[4.42,4.44,4.45,4.47,4.48,4.5,4.52,4.53,4.55,4.56,4.58,4.6],area:true}],
      rqRows:RQ.map(r=>({n:r[0],ch:r[1],sent:fmt(r[2]),open:r[3]+'%',click:r[4]+'%',got:r[5],conv:(r[5]/r[2]*100).toFixed(1)+'%'})),rqChannels:chipsOf(['Email','SMS'],'rqCh','Email'),rqMsg:get('rqMsg','Hi {first name}, thanks for visiting Halcyon Health. Would you take 30 seconds to share how it went? {review link}'),onRqMsg:e=>self.setState({rqMsg:e.target.value}),rqWhen:chipsOf(['2 hours after visit','Next morning','3 days later'],'rqW','2 hours after visit'),rqTrend:[{name:'Reviews from requests',color:'var(--c3)',data:[12,15,14,19,22,21,26,29,31,30,35,38],area:true}],launchRq:()=>T('Review request campaign is live — 1,240 recent patients in the first batch.'),importRq:()=>T('Import patients from CSV, HubSpot or Salesforce — opt-outs are respected automatically.'),
      pTypes:chipsOf(['Update','Offer','Event'],'pType','Update'),pText:st.pText||'',onPText:e=>self.setState({pText:e.target.value}),aiPost:()=>self.setState({pText:'New this month: same-day psychiatry appointments at our Brooklyn Heights clinic and online. Most insurance accepted — book in under 2 minutes.'}),pCtas:chipsOf(['Book','Call','Learn more'],'pCta','Book'),pLocs:chipsOf(['All locations'].concat(LOCS.map(l=>l[0])),'pLoc','All locations'),pWhens:chipsOf(['Now','Tomorrow 9am','Next Monday'],'pWhen','Tomorrow 9am'),schedule,postRows,
      qnaRows,seedFaq:()=>T('5 common questions added as owner Q&A — they show on your profile right away.'),
      gbDesc:desc,onGbDesc:e=>self.setState({gbDesc:e.target.value}),gbDescN:desc.length+' / 750',aiDesc:()=>self.setState({gbDesc:'Halcyon Health is a licensed telehealth and in-person clinic offering same-day online therapy, psychiatry, ADHD evaluations and primary care. Our Midtown Manhattan clinic sees patients 7 days a week. In network with Aetna, Cigna, UnitedHealthcare and most New York Medicaid plans. Book online in under 2 minutes or call (212) 555-0142.'}),hours:HOURS.map(h=>({d:h[0],h:h[1]})),attrChips,
      profChecks:prof.map(p=>({t:p[0],bg:p[1]?'var(--good)':'transparent',border:p[1]?'var(--good)':LINE2,mark:p[1]?'✓':''})),profScore,profDash:ring(profScore),syncGbp:()=>T('Saved and synced to Google. Changes usually appear within 10 minutes.'),
      lnTabs:tabsOf([['overview','Overview'],['backlinks','Backlinks'],['domains','Referring domains'],['outreach','Outreach'],['monitor','Monitoring'],['disavow','Disavow']],'lnTab2','overview'),lnIsOv:lt==='overview',lnIsBl:lt==='backlinks',lnIsRd:lt==='domains',lnIsOut:lt==='outreach',lnIsMon:lt==='monitor',lnIsDv:lt==='disavow',
      blFilters:chipsOf(['All','Follow','Nofollow','New','Lost','Toxic'],'blF','All'),blQ:st.blQ||'',onBlQ:e=>self.setState({blQ:e.target.value}),blRows,blHasSel:blN>0,blSelTxt:blN+' selected',blDisavow:()=>{self.setState({blSel:{},lnTab2:'disavow'});T(blN+' links added to the disavow list.');},blExport:()=>T('Backlinks exported as CSV.'),
      rdRows,authSegs,rdTrend,
      outCamps:OUT_CAMPS.map((t,i)=>Object.assign({t,onClick:()=>self.setState({outCamp:i})},pill(i===oc))),outCols,outStats,pr:{d:P.d,c:P.c,a:P.a,stage:OUT_ST[P.st],sc:OUT_C[P.st],sbg:tint(OUT_C[P.st]),last:P.last},prDraft:get('prDraft','Hi '+P.c.split(' ')[0]+', following up on my note about our insurance coverage guide — it now covers 40+ insurers with plan-level copays, which I think would be a useful reference for your telehealth cost article. Happy to share the data or a quote from our medical director.'),onPrDraft:e=>self.setState({prDraft:e.target.value}),prSend:()=>{T('Follow-up sent to '+P.d+'. Seofied will remind you in 4 days if there’s no reply.');if(P.st<1)move(1)();},prAdv:move(1),prBack:move(-1),findPros:()=>T('Found 24 new prospects that link to competitors but not you — added to Prospects.'),
      monRows,monAlerts:get('monA',true),monTr:get('monA',true)?INK:'var(--line2)',monKn:get('monA',true)?17:3,toggleMon:()=>self.setState({monA:!get('monA',true)}),
      toxRows,dvTxt:dvN+' domains selected',genDv:()=>T('disavow.txt generated with '+dvN+' domains — upload it in Search Console. Saved to history.'),dvHist:[['Jul 22, 2026','12 domains','Maya Reyes'],['Mar 3, 2026','5 domains','Jordan Lee']].map(h=>({d:h[0],n:h[1],who:h[2]}))
    };
  }
  function moduleVals4(self){
    const st=self.state,T=m=>self.toast(m),go=s=>self.go(s);
    const get=(k,d)=>st[k]===undefined?d:st[k];
    const pill=(on)=>({bg:on?INK:'var(--card)',color:on?ONINK:INK,border:on?INK:LINE2});
    const tint=c=>'color-mix(in srgb, '+c+' 14%, transparent)';
    const chipsOf=(arr,key,def,lab)=>arr.map(v=>Object.assign({t:lab?lab(v):String(v),onClick:()=>self.setState({[key]:v})},pill(get(key,def)===v)));
    const igOn=n=>{const o=st.ig3||{};if(o[n]!==undefined)return o[n];let v=false;INTEG_CAT.forEach(c=>c[1].forEach(i=>{if(i[0]===n)v=!!i[2];}));return v;};
    const openCn=n=>()=>self.setState({cn:n,cnS:{},cnC:{}});
    const fq2=v=>v>=1e6?(Math.round(v/1e5)/10)+'M':v>=1e4?Math.round(v/1000)+'K':fmt(v);
    // rankings views
    const rv=get('rkView','overview');
    const rkTabs=[['overview','Overview'],['changes','Gains & losses'],['manage','Tracked keywords']].map(([k,t])=>({t,bg:rv===k?INK:'transparent',color:rv===k?ONINK:INK,onClick:()=>self.setState({rkView:k})}));
    const gp=get('glP','30 days'),gf=get('glF','All'),S=GL_SUM[gp];
    const fil=g=>{const a=g[1],b=g[2];if(gf==='Reached top 3')return b!=null&&b<=3&&(a==null||a>3);if(gf==='Reached page one')return b!=null&&b<=10&&(a==null||a>10);if(gf==='Fell off page one')return a!=null&&a<=10&&(b==null||b>10);if(gf==='New rankings')return a==null;if(gf==='Lost rankings')return b==null;return true;};
    const isUp=g=>g[1]==null||(g[2]!=null&&g[2]<g[1]);
    const glRow=g=>{const a=g[1],b=g[2],dv=Math.round(g[3]*(CTR(b)-CTR(a))),up=isUp(g),tc=TOPIC_C[g[4]]||'var(--c3)';return{k:g[0],from:a==null?'—':'#'+a,to:b==null?'—':'#'+b,ch:a==null?'New':b==null?'Lost':(up?'▲ ':'▼ ')+Math.abs(a-b),cc:up?'var(--good)':WARN,cbg:up?'var(--goodbg)':'var(--warnbg)',vol:fmt(g[3]),dv:(dv>=0?'+':'−')+fmt(Math.abs(dv))+' visits',dvc:dv>=0?'var(--good)':WARN,topic:g[4],tc,tbg:tint(tc),cause:g[5],page:g[6]};};
    const glGains=GL.filter(g=>isUp(g)&&fil(g)).map(glRow),glLosses=GL.filter(g=>!isUp(g)&&fil(g)).map(glRow);
    const mxT=Math.max(...GL_TOP.map(t=>Math.max(t[1],t[2])));
    const glTopics=GL_TOP.map(t=>({n:t[0],g:t[1],l:t[2],gw:(t[1]/mxT*100).toFixed(0),lw:(t[2]/mxT*100).toFixed(0)}));
    const glKpis=[['Moved up',fmt(S[0]),'var(--good)'],['Moved down',fmt(S[1]),WARN],['Net change','+'+fmt(S[0]-S[1]),INK],['Reached page one',String(S[2]),'var(--good)'],['Fell off page one',String(S[3]),WARN],['Visits impact',S[4]+' / mo','var(--good)']].map(k=>({l:k[0],v:k[1],c:k[2]}));
    const glTrend=[{name:'Moved up',color:'var(--good)',data:[38,41,44,40,47,52,49,58,61,55,63,44,67],area:true},{name:'Moved down',color:'var(--warn)',data:[29,31,27,33,30,28,31,26,24,29,22,61,25]}];
    // tracked keywords
    const tl=get('trList',null)||RK.map(r=>({k:r[0],tags:[r[6]],loc:'New York, NY',dev:'Both',freq:'Hourly',added:'Jun 2'})).concat([{k:'online psychiatrist new york',tags:['Mental health'],loc:'New York, NY',dev:'Mobile',freq:'Daily',added:'Aug 14'},{k:'aetna telehealth coverage',tags:['Insurance & cost'],loc:'United States',dev:'Desktop',freq:'Daily',added:'Sep 3'}]);
    const lines=(st.trText||'').split(/[,\n]/).map(s=>s.trim()).filter(Boolean);
    const tq=(st.trQ||'').toLowerCase();
    const trRows=tl.map((r,i)=>({r,i})).filter(({r})=>!tq||r.k.includes(tq)||r.tags.join(' ').toLowerCase().includes(tq)).map(({r,i})=>({k:r.k,tags:r.tags.map(t=>{const c=TOPIC_C[t]||'var(--c3)';return{t,c,bg:tint(c)};}),loc:r.loc,dev:r.dev,freq:r.freq,added:r.added,onRemove:()=>{self.setState({trList:tl.filter((x,j)=>j!==i)});T('Stopped tracking “'+r.k+'”.');}}));
    const trUsed=1408+tl.length;
    const addKw=()=>{if(!lines.length)return T('Type or paste at least one keyword.');const tag=(st.trTag||'').trim();const add=lines.map(k=>({k:k.toLowerCase(),tags:[tag||'Untagged'],loc:get('trLoc','New York, NY'),dev:get('trDev','Both'),freq:get('trFreq','Daily'),added:'Today'}));self.setState({trList:add.concat(tl),trText:''});T(add.length+' keyword'+(add.length>1?'s':'')+' added — first positions in about 15 minutes.');};
    // content map
    const ct=get('cmTopic',null),cc=get('cmCell','0_1');
    const rowsSrc=ct==null?CM_TOP:(CM_CL[CM_TOP[ct][0]]||CM_GEN[CM_TOP[ct][0]].map((nm,i)=>{const r=rng(ct*31+i*7+3);const o=['own','weak','gap','own','weak'];return[nm,[0,1,2].map(()=>[o[Math.floor(r()*5)],2+Math.floor(r()*5),5+Math.floor(r()*40)])];}));
    const maxV=Math.max(...rowsSrc.map(r=>r[1].reduce((a,c)=>a+c[2],0)));
    const cmRows=rowsSrc.map((r,ri)=>{const tot=r[1].reduce((a,c)=>a+c[2],0);return{n:r[0],tot:tot+'K searches',tw:(tot/maxV*100).toFixed(0),canDrill:ct==null,onDrill:()=>{if(ct==null)self.setState({cmTopic:ri,cmCell:'0_1'});},cells:r[1].map((c,ci)=>{const s=CM_S[c[0]],on=cc===ri+'_'+ci;return{lab:s[0],c:s[1],bg:tint(s[1]),n:c[1]+' keywords',v:c[2]+'K / mo',ring:on?'var(--ink)':'transparent',onClick:()=>self.setState({cmCell:ri+'_'+ci})};})};});
    const cp=cc.split('_').map(Number),cr=Math.min(cp[0],rowsSrc.length-1),cci=cp[1]||0,R=rowsSrc[cr],cell=R[1][cci],cs=CM_S[cell[0]];
    const base=R[0].toLowerCase().replace(' & ',' and ').replace('rx','prescription'),r2=rng(cr*17+cci*5+(ct||0)*3+1),slug=base.split(' ').join('-');
    const cmKws=CM_SUF[cci].concat(CM_SUF[cci]).slice(0,5).map((sf,i)=>{const kw=cci===0?sf+' '+base:(sf==='best'||sf==='cost of'||sf==='book')?sf+' '+base:base+' '+sf;const pos=cell[0]==='own'?1+Math.floor(r2()*8):cell[0]==='gap'?null:cell[0]==='cannibal'?6+Math.floor(r2()*12):11+Math.floor(r2()*20);return{k:kw,v:fmt(Math.round(cell[2]*200*(0.5+r2()))),p:pos==null?'—':'#'+pos,pg:cell[0]==='gap'?'No page':cell[0]==='cannibal'?(i%2?'/blog/'+slug+'-guide':'/'+slug):'/'+slug};});
    const cmD={title:R[0]+' · '+IST[cci],lab:cs[0],c:cs[1],bg:tint(cs[1]),rec:CM_REC[cell[0]],meta:cell[1]+' keywords · '+cell[2]+'K searches / mo',isCan:cell[0]==='cannibal',act:cell[0]==='gap'?'Create brief':cell[0]==='cannibal'?'Merge the two pages':cell[0]==='weak'?'Improve the page':'Add FAQs'};
    const tab=st.opTab;
    const opTabs=[['best','Best bets',KW.filter(k=>k[8]>=70).slice(0,6).length],['gaps','Competitor gaps',KW.filter(k=>k[6]<(k[5]==null?101:k[5])).length],['map','Content map','New'],['topics','Topics',TOPICS2.length],['all','All keywords',KW.length]].map(([k,t,n])=>({t,n,onClick:()=>self.setState({opTab:k}),bg:tab===k?INK:NONE,color:tab===k?ONINK:INK}));
    // editor
    if(!self._edCb)self._edCb=el=>{if(el){self._ed=el;if(!el.dataset.init){el.innerHTML=self._edHTML||DRAFT_HTML;el.dataset.init='1';setTimeout(()=>self._edScan(),0);}}else if(self._ed){self._edHTML=self._ed.innerHTML;self._ed=null;}};
    self._edScan=()=>{const el=self._ed;if(!el)return;const w=((el.innerText||'').trim().match(/\S+/g)||[]).length;const h=el.innerHTML.toLowerCase();self.setState({edW:w,edFaq:h.indexOf('frequently asked')>=0,edSrc:h.indexOf('>sources<')>=0,edLinks:(h.match(/<a /g)||[]).length,edRev:h.indexOf('medically reviewed')>=0});};
    const ex=(c,v)=>e=>{e.preventDefault();try{document.execCommand(c,false,v);}catch(_){}self._edScan();};
    const app=(html,msg)=>()=>{const el=self._ed;if(!el)return;el.insertAdjacentHTML('beforeend',html);self._edScan();T(msg);};
    const w=st.edW||0;
    const ck=[['Answers the question in the first 60 words',true],['Keyword in title and opening',true],['About 1,800 words · now '+fmt(w),w>=1500],['FAQ block',!!st.edFaq],['Cites trustworthy sources',!!st.edSrc],['Clinician reviewer named',!!st.edRev],['Links to 3 of your pages',(st.edLinks||0)>=3]];
    const okN=ck.filter(c=>c[1]).length,edScore=Math.min(99,Math.round(okN/ck.length*70+Math.min(1,w/1800)*29)),CC=2*Math.PI*40;
    const edItem=CT.find(x=>x.id===get('ctSel','c1'))||CT[0];
    const tools=[['H1','formatBlock','H1'],['H2','formatBlock','H2'],['H3','formatBlock','H3'],['Text','formatBlock','P'],['B','bold'],['I','italic'],['U','underline'],['• List','insertUnorderedList'],['1. List','insertOrderedList'],['Quote','formatBlock','BLOCKQUOTE'],['Link','createLink','#'],['Undo','undo'],['Redo','redo']].map(t=>({t:t[0],w:t[0]==='B'?700:400,fs:t[0]==='I'?'italic':'normal',on:ex(t[1],t[2])}));
    const aiTools=[['Add FAQ',ED_FAQ,'Added an FAQ block from the questions people ask AI assistants.'],['Add sources',ED_SRC,'Added 3 cited sources.'],['Expand',ED_EXP,'Expanded with two paragraphs.'],['Add internal links',ED_LNK,'Linked 3 related pages.'],['Add reviewer',ED_REV,'Added the clinician reviewer line.']].map(a=>({t:'✦ '+a[0],on:app(a[1],a[2])}));
    // local
    const lkL=get('lkList',['online doctor','urgent care near me','therapist near me']),li=Math.min(get('lkI',0),lkL.length-1),n=get('lgN',7),sp=get('lgSp',1),fq=get('lgFreq','Weekly');
    const lr=rng(li*41+7+n),c0=(n-1)/2;let t3=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const d=Math.hypot(x-c0+(li===1?1:0),y-c0)*sp;const k=Math.max(1,Math.round(1+d*(2.2+li*1.3)+(lr()-0.4)*3));if(k<=3)t3++;}
    const ptsM=Math.round(n*n*lkL.length*LG_FREQ.find(x=>x[0]===fq)[1]);
    const addLk=()=>{const v=(st.lkNew||'').trim();if(!v)return;if(lkL.length>=10)return T('Up to 10 keywords per grid on your plan.');self.setState({lkList:lkL.concat([v.toLowerCase()]),lkNew:''});};
    // share
    const shp=get('shPeople',SH0.map(p=>({n:p[0],e:p[1],role:p[2],s:p[3]})));
    const shRole=get('shRole','Client viewer');
    const shRows=shp.map((p,i)=>({n:p.n,e:p.e,role:p.role,s:p.s,sc:p.s==='Invited'?'var(--c4)':'var(--good)',ini:p.n.split(' ').filter(Boolean).map(x=>x[0]).join('').slice(0,2).toUpperCase(),onRole:e=>{const v=e.target.value;self.setState({shPeople:shp.map((x,j)=>j===i?{...x,role:v}:x)});},onRemove:()=>{self.setState({shPeople:shp.filter((x,j)=>j!==i)});T(p.n+' no longer has access.');}}));
    const shInvite=()=>{const e=(st.shEmail||'').trim();if(!/@/.test(e))return T('Enter an email address.');self.setState({shPeople:shp.concat([{n:e.split('@')[0].split('.').map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' '),e,role:shRole,s:'Invited'}]),shEmail:''});T('Invite sent to '+e+' as '+shRole+'.');};
    const roleCols=ROLES.map(r=>({r,bg:r===shRole?'var(--tint)':'transparent'}));
    const roleMx=RMODS.map(m=>({m:m[0],cells:m[1].map((v,j)=>({v,c:v==='—'?'var(--muted)':'var(--ink)',bg:ROLES[j]===shRole?'var(--tint)':'transparent'}))}));
    const linkOn=get('linkOn',true),pwOn=get('pwOn',false);
    // team
    const tm=get('tmList',MEMBERS.map(m=>({n:m[0],e:m[1],role:m[2],access:m[3],last:m[4],s:'Active'})).concat([{n:'Chris Wong',e:'chris@northwind.agency',role:'Analyst',access:'2 clients',last:'—',s:'Invited'}]));
    const members=tm.map((m,i)=>({n:m.n,e:m.e,role:m.role,access:m.access,last:m.last,s:m.s,sc:m.s==='Active'?'var(--good)':m.s==='Invited'?'var(--c4)':'var(--muted)',ini:m.n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(),onRole:e=>{const v=e.target.value;self.setState({tmList:tm.map((x,j)=>j===i?{...x,role:v}:x)});T(m.n+' is now '+v+'. Logged in the audit log.');},susL:m.s==='Suspended'?'Restore':'Suspend',onSuspend:()=>{self.setState({tmList:tm.map((x,j)=>j===i?{...x,s:x.s==='Suspended'?'Active':'Suspended'}:x)});T(m.s==='Suspended'?m.n+' restored.':m.n+' suspended — they can’t sign in, and their seat is freed.');},onRemove:()=>{self.setState({tmList:tm.filter((x,j)=>j!==i)});T(m.n+' removed.');}}));
    const QA=st.qA||{},seatCap=QA[0]!==undefined?QA[0]:25;
    const tiCl=CLIENTS.map(c=>c[0]).map(nm=>{const on=!!(st.tiC||{})[nm];return Object.assign({t:nm,onClick:()=>self.setState(p=>({tiC:{...(p.tiC||{}),[nm]:!on}}))},pill(on));});
    const sendInv=()=>{const em=(st.tiEmails||'').split(/[,;\s]+/).filter(x=>/@/.test(x));if(!em.length)return T('Add at least one email.');const nc=Object.keys(st.tiC||{}).filter(k=>st.tiC[k]).length;self.setState({tmList:tm.concat(em.map(e=>({n:e.split('@')[0],e,role:get('tiRole','Analyst'),access:nc?nc+' clients':'No clients yet',last:'—',s:'Invited'}))),tiOpen:false,tiEmails:'',tiC:{}});T(em.length+' invite'+(em.length>1?'s':'')+' sent.');};
    // quotas
    const quotas=QUOTAS.map((q,i)=>{const a=QA[i]!==undefined?QA[i]:q[2],minA=Math.ceil(q[1]/q[3])*q[3],p=q[1]/a;return{n:q[0],u:fq2(q[1])+' used',a:fq2(a),w:Math.min(100,p*100).toFixed(0),c:p>0.9?WARN:p>0.75?'var(--c4)':'var(--c1)',price:'$'+q[4]+' / '+fq2(q[3]),chg:(a>q[2]?'+':'−')+fq2(Math.abs(a-q[2])),hasChg:a!==q[2],pct:Math.round(p*100)+'% used',onMinus:()=>{if(a-q[3]<minA)return T('Can’t go below what’s already in use.');self.setState({qA:{...QA,[i]:a-q[3]}});},onPlus:()=>self.setState({qA:{...QA,[i]:a+q[3]}})};});
    const delta=QUOTAS.reduce((s,q,i)=>{const a=QA[i]!==undefined?QA[i]:q[2];return s+(a-q[2])/q[3]*q[4];},0);
    const CAL=st.cal||{},pool=QA[1]!==undefined?QA[1]:70000;
    const caRows=CLIENTS.map((c,i)=>{const u=CA[i][0],a=CAL[i]!==undefined?CAL[i]:CA[i][1];return{n:c[0],u:fmt(u),a:fmt(a),w:Math.min(100,u/a*100).toFixed(0),c:u/a>0.85?'var(--c4)':'var(--c2)',onMinus:()=>{if(a-500<u)return T(c[0]+' already uses '+fmt(u)+' keywords.');self.setState({cal:{...CAL,[i]:a-500}});},onPlus:()=>{if(caTot+500>pool)return T('That’s more than your plan’s '+fmt(pool)+' keywords. Raise the limit above first.');self.setState({cal:{...CAL,[i]:a+500}});}};});
    const caTot=CLIENTS.reduce((s,c,i)=>s+(CAL[i]!==undefined?CAL[i]:CA[i][1]),0);
    // integrations
    const icat=get('icCat','All'),iq=(st.icQ||'').toLowerCase();
    let icN=0;INTEG_CAT.forEach(c=>c[1].forEach(i=>{if(igOn(i[0]))icN++;}));
    const icGroups=INTEG_CAT.filter(c=>icat==='All'||c[0]===icat).map(c=>({g:c[0],items:c[1].filter(i=>!iq||i[0].toLowerCase().includes(iq)).map(i=>{const on=igOn(i[0]);return{n:i[0],d:i[1],on,status:on?'Connected · synced 12 min ago':'Not connected',sc:on?'var(--good)':'var(--line2)',label:on?'Manage':'Connect',bg:on?'var(--card)':INK,color:on?INK:ONINK,border:on?LINE2:INK,ini:i[0].split(' ').map(x=>x[0]).join('').slice(0,2),onClick:on?()=>T(i[0]+': healthy · 0 errors in 30 days. Re-authorize or disconnect from here.'):openCn(i[0])};})})).filter(g=>g.items.length);
    const cnScopes=['Read reports and metrics','Read the list of properties / accounts','Write access (publish, create tickets)'].map((t,i)=>{const on=(st.cnS||{})[i]!==undefined?st.cnS[i]:i<2;return{t,bg:on?INK:'var(--card)',border:on?INK:LINE2,mark:on?'✓':'',onClick:()=>self.setState(p=>({cnS:{...(p.cnS||{}),[i]:!on}}))};});
    const cnClients=['Halcyon Health','Kestrel Bank','Ferro & Finch','Meridian Hotels'].map(nm=>{const v=(st.cnC||{})[nm];const on=v===undefined?nm===st.client:v;return Object.assign({t:nm,onClick:()=>self.setState(p=>({cnC:{...(p.cnC||{}),[nm]:!on}}))},pill(on));});
    const banner=(nm,txt)=>({show:!igOn(nm),n:nm,txt,on:openCn(nm)});
    return {
      share:()=>self.setState({shOpen:true}),openShare:()=>self.setState({shOpen:true}),closeSh:()=>self.setState({shOpen:false}),shOpen:!!st.shOpen,shEmail:st.shEmail||'',onShEmail:e=>self.setState({shEmail:e.target.value}),shRole,onShRole:e=>self.setState({shRole:e.target.value}),shInvite,shRows,roleCols,roleMx,
      linkOn,linkTr:linkOn?INK:'var(--line2)',linkKn:linkOn?17:3,toggleLink:()=>self.setState({linkOn:!linkOn}),pwTr:pwOn?INK:'var(--line2)',pwKn:pwOn?17:3,togglePw:()=>self.setState({pwOn:!pwOn}),linkExp:chipsOf(['7 days','30 days','90 days','Never'],'linkE','30 days'),copyLink:()=>T('Link copied: reports.halcyonhealth.com/s/8fK2q'),
      rkTabs,rkIsOverview:rv==='overview',rkIsChanges:rv==='changes',rkIsManage:rv==='manage',goTrack:()=>self.setState({rkView:'manage'}),
      glPeriods:chipsOf(['7 days','30 days','90 days'],'glP','30 days'),glFilters:chipsOf(['All','Reached top 3','Reached page one','Fell off page one','New rankings','Lost rankings'],'glF','All'),glKpis,glTopics,glTrend,glGains,glLosses,glGN:glGains.length,glLN:glLosses.length,noGains:glGains.length===0,noLosses:glLosses.length===0,glPeriod:gp,
      exportGl:()=>T('Gains & losses exported as CSV.'),scheduleGl:()=>T('Weekly gains & losses email scheduled for Mondays 8am to you and Jordan.'),
      trText:st.trText||'',onTrText:e=>self.setState({trText:e.target.value}),trCount:lines.length?lines.length+' keyword'+(lines.length>1?'s':'')+' ready to add':'One keyword per line, or separate with commas',trTag:st.trTag||'',onTrTag:e=>self.setState({trTag:e.target.value}),trLoc:get('trLoc','New York, NY'),onTrLoc:e=>self.setState({trLoc:e.target.value}),trDevs:chipsOf(['Desktop','Mobile','Both'],'trDev','Both'),trFreqs:chipsOf(['Hourly','Daily','Weekly'],'trFreq','Daily'),addKw,addBtn:lines.length?'Track '+lines.length+' keyword'+(lines.length>1?'s':''):'Track keywords',
      trQ:st.trQ||'',onTrQ:e=>self.setState({trQ:e.target.value}),trRows,trUsedTxt:fmt(trUsed)+' of 5,000 keywords for this client',trW:(trUsed/5000*100).toFixed(1),
      importCsv:()=>T('CSV columns: keyword, tag, location, device, target URL — up to 5,000 rows.'),importGsc:()=>self.setState({trText:'online therapy cost\ntherapy for insomnia online\nonline psychiatrist that takes medicaid\nsame day prescription online\ntelehealth adhd medication'}),suggestKw:()=>self.setState({trText:'online therapy for teens\ntelehealth for panic attacks\nvirtual therapist near me\ncheap online therapy\nonline counseling covered by insurance'}),
      goPlan:()=>{self.setState({stTab:'plan',lgOpen:false});go('settings');},
      opTabs,isMap:tab==='map',showIntent:tab!=='topics'&&tab!=='map',cmRows,cmD,cmKws,cmDrilled:ct!=null,cmCrumb:ct==null?'':CM_TOP[ct][0],cmHome:()=>self.setState({cmTopic:null,cmCell:'0_1'}),cmHint:ct==null?'Each row is a topic. Click a topic name to drill into its clusters; click any cell to see the keywords and which page owns them.':'Clusters inside '+CM_TOP[ct][0]+'. Click a cell to see keywords and pages.',cmAct:()=>T(cmD.act+' — added to Tasks and Content.'),cmAssign:()=>T('Pick a page to own this intent — Seofied will update internal links to match.'),
      openEditor:()=>self.setState({edOpen:true}),genDraft:()=>{const id=get('ctSel','c1');self._edHTML=null;self.setState(p=>({ctDraft:{...(p.ctDraft||{}),[id]:true},edOpen:true}));},
      edOpen:!!st.edOpen,edBrief:st.edBriefOn===undefined?(typeof window!=='undefined'&&window.innerWidth>=1300):st.edBriefOn,edSide:st.edSideOn===undefined?(typeof window!=='undefined'&&window.innerWidth>=1000):st.edSideOn,toggleBrief:()=>self.setState(p=>({edBriefOn:!(p.edBriefOn===undefined?window.innerWidth>=1300:p.edBriefOn)})),toggleSide:()=>self.setState(p=>({edSideOn:!(p.edSideOn===undefined?window.innerWidth>=1000:p.edSideOn)})),briefBg:(st.edBriefOn===undefined?(typeof window!=='undefined'&&window.innerWidth>=1300):st.edBriefOn)?'var(--tint)':'var(--card)',sideBg:(st.edSideOn===undefined?(typeof window!=='undefined'&&window.innerWidth>=1000):st.edSideOn)?'var(--tint)':'var(--card)',closeEd:()=>{if(self._ed)self._edHTML=self._ed.innerHTML;self.setState({edOpen:false});},edCb:self._edCb,edInput:()=>self._edScan(),edTitle:edItem.t,edKw:edItem.kw,edTools:tools,edAi:aiTools,edScore,edDash:(CC*edScore/100).toFixed(1)+' '+CC.toFixed(1),edWords:fmt(w)+' words',edWPct:Math.min(100,w/1800*100).toFixed(0),edChecks:ck.map(c=>({t:c[0],bg:c[1]?'var(--good)':'transparent',border:c[1]?'var(--good)':LINE2,mark:c[1]?'✓':''})),edReview:()=>{self.setState({edOpen:false});T('Sent to Priya for review — she’ll get an email and an in-app task.');},
      lkName:lkL[li],top3:Math.round(t3/(n*n)*100)+'%',lkChips:lkL.map((t,i)=>Object.assign({t,onClick:()=>self.setState({lkI:i})},pill(li===i))),
      mapSrc:'/LocalGridMap.html?kw='+li+'&n='+n+'&sp='+sp+'&theme='+st.theme,lgDim:n+' × '+n,lgSummary:n+' × '+n+' grid · '+sp+' mi apart · '+lkL.length+' keyword'+(lkL.length>1?'s':'')+' · '+fq.toLowerCase(),
      lgOpen:!!st.lgOpen,toggleLg:()=>self.setState({lgOpen:!st.lgOpen}),lgBtn:st.lgOpen?'Done':'Edit tracking',lkEdit:lkL.map((t,i)=>({t,onRemove:()=>{if(lkL.length<=1)return T('Keep at least one keyword.');self.setState({lkList:lkL.filter((x,j)=>j!==i),lkI:0});}})),lkCount:lkL.length+' of 10',lkNew:st.lkNew||'',onLkNew:e=>self.setState({lkNew:e.target.value}),onLkKey:e=>{if(e.key==='Enter')addLk();},addLk,
      lgSizes:chipsOf(LG_SIZES,'lgN',7,v=>v+' × '+v),lgSps:chipsOf(LG_SP,'lgSp',1,v=>v+' mi'),lgFreqs:chipsOf(['Weekly','Daily','Monthly'],'lgFreq','Weekly'),lgDevs:chipsOf(['Mobile','Desktop'],'lgDev','Mobile'),lgCenter:get('lgCenter','Midtown Manhattan, New York, NY'),onLgCenter:e=>self.setState({lgCenter:e.target.value}),
      lgCost:fmt(ptsM)+' grid points a month ('+n*n+' points × '+lkL.length+' keywords × '+fq.toLowerCase()+') · plan allows 2,500',lgOver:ptsM>2500,lgSave:()=>{self.setState({lgOpen:false});T('Saved. New scan running — results in about 2 minutes.');},
      bnPages:banner('WordPress','Connect WordPress to publish page refreshes straight from Seofied.'),bnAds:banner('Google Ads','Connect Google Ads to replace estimates with your real spend and conversions.'),bnLocal:banner('Google Business Profile','Connect Google Business Profile to sync listings, reviews and replies automatically.'),
      members,seatsTxt:(13+tm.filter(m=>m.s!=='Suspended').length)+' of '+seatCap+' seats used',inviteMember:()=>self.setState({tiOpen:true}),tiOpen:!!st.tiOpen,closeTi:()=>self.setState({tiOpen:false}),tiEmails:st.tiEmails||'',onTiEmails:e=>self.setState({tiEmails:e.target.value}),tiRole:get('tiRole','Analyst'),onTiRole:e=>self.setState({tiRole:e.target.value}),tiCl,sendInv,
      quotas,hasDelta:delta!==0,deltaTxt:(delta>0?'+$':'−$')+fmt(Math.abs(delta))+' / month, prorated from today',resetQ:()=>self.setState({qA:{}}),applyQ:()=>{T('Plan updated. The new limits apply now; the change shows on your next invoice.');self.setState({qA:{}});},
      caRows,caTotTxt:fmt(caTot)+' of '+fmt(pool)+' keywords allocated',autoBal:()=>{self.setState({cal:{...CAL,3:(CAL[3]!==undefined?CAL[3]:CA[3][1])+2000,5:(CAL[5]!==undefined?CAL[5]:CA[5][1])-1000,6:(CAL[6]!==undefined?CAL[6]:CA[6][1])-1000}});T('Moved 2,000 keywords to Kestrel Bank from clients with spare room.');},
      icCats:chipsOf(['All'].concat(INTEG_CAT.map(c=>c[0])),'icCat','All'),icQ:st.icQ||'',onIcQ:e=>self.setState({icQ:e.target.value}),icGroups,icCount:icN+' connected',reqInteg:()=>T('Thanks — the integrations team will reply within 2 business days.'),
      cnOpen:!!st.cn,cnName:st.cn||'',closeCn:()=>self.setState({cn:null}),cnScopes,cnClients,doConnect:()=>{const nm=st.cn;self.setState(p=>({ig3:{...(p.ig3||{}),[nm]:true},cn:null}));T(nm+' connected — first sync in a few minutes.');}
    };
  }
  function moduleVals2(self){
    const st=self.state,T=m=>self.toast(m),go=s=>self.go(s);
    const pill=(on)=>({bg:on?INK:'var(--card)',color:on?ONINK:INK,border:on?INK:LINE2});
    const flip=(k,id)=>()=>self.setState(p=>({[k]:{...(p[k]||{}),[id]:!(p[k]||{})[id]}}));
    const get=(k,d)=>st[k]===undefined?d:st[k];
    const sw=(on)=>({track:on?INK:'var(--line2)',knob:on?17:3});
    // links
    const lnTab=get('lnTab','new');
    const linkKpis=[kpi('Sites linking to you','4,812',dl(38)),kpi('New this month','38',null,'Best: fastcompany.com'),kpi('Lost this month','12',null,'3 worth recovering'),kpi('Link strength','62',dl(2),'Out of 100')];
    const linkGap=LINK_GAP.map((g,i)=>({d:g[0],a:g[1],n:g[2]+' competitors',why:g[3],sent:!!(st.lnSent||{})[i],label:(st.lnSent||{})[i]?'✓ Draft ready':'Draft outreach',on:()=>{flip('lnSent',i)();if(!(st.lnSent||{})[i])T('Outreach email to '+g[0]+' drafted — review it in Agents.');}}));
    const lnRows=(lnTab==='new'?NEW_LINKS:LOST_LINKS).map(r=>({d:r[0],a:r[1],to:r[2],date:r[3],note:r[4]}));
    const lnTabs=[['new','New · 38'],['lost','Lost · 12']].map(([k,t])=>Object.assign({t,onClick:()=>self.setState({lnTab:k})},pill(lnTab===k)));
    // competitors
    const cSel=get('compSel',0);const c=COMP2[cSel];
    const compCards=COMP2.map((r,i)=>{const d=dl(r[2],' pts');const w=!!(st.watch||{})[i]===false;return{d:r[0],vis:r[1]+'%',dt:d.t,dc:d.c,dbg:d.bg,kw:fmt(r[3]),sov:r[4]+'%',note:r[8],sel:i===cSel,outline:i===cSel?'var(--ink)':'transparent',watch:w?'Watching':'Watch',watchBg:w?TINT:'var(--card)',onWatch:e=>{e.stopPropagation();flip('watch',i)();},onClick:()=>self.setState({compSel:i})};});
    const H2H=[['Visibility',YOU2[0],c[1],'%'],['Page-one keywords',YOU2[1],c[3],''],['In AI answers',YOU2[2],c[4],'%'],['Sites linking',YOU2[3],c[5],''],['Visits / month',YOU2[4],c[6],''],['Indexed pages',YOU2[5],c[7],'']].map(r=>{const mx=Math.max(r[1],r[2]);const f2=v=>r[3]==='%'?v+'%':v>=100000?Math.round(v/1000)+'K':fmt(v);return{m:r[0],you:f2(r[1]),them:f2(r[2]),yw:(r[1]/mx*100).toFixed(0),tw:(r[2]/mx*100).toFixed(0),lead:r[1]>=r[2]?'You lead':'They lead',lc:r[1]>=r[2]?INK:WARN};});
    const moves=MOVES.map(m=>({d:m[0],who:m[1],t:m[2]}));
    // content
    const colOf=it=>(st.ctCol||{})[it.id]!==undefined?st.ctCol[it.id]:it.col;
    const ctSel=get('ctSel','c1');const selIt=CT.find(x=>x.id===ctSel)||CT[0];const selCol=colOf(selIt);
    const drafted=!!(st.ctDraft||{})[selIt.id]||selIt.score>0;
    const ctCols=CT_COLS.map((name,ci)=>({name,items:CT.filter(it=>colOf(it)===ci).map(it=>({t:it.t,kw:it.kw,owner:it.owner,src:it.src,score:it.score||(st.ctDraft||{})[it.id]?(it.score||72)+'':'',hasScore:!!(it.score||(st.ctDraft||{})[it.id]),bg:it.id===ctSel?'var(--card)':'var(--card)',outline:it.id===ctSel?'var(--ink)':'transparent',onClick:()=>self.setState({ctSel:it.id})})),count:CT.filter(it=>colOf(it)===ci).length}));
    const score=selIt.score||(drafted?72:38);
    const checks=CHECKS.map((t,i)=>({t,ok:i<Math.round(score/100*CHECKS.length),mark:i<Math.round(score/100*CHECKS.length)?'✓':'',bg:i<Math.round(score/100*CHECKS.length)?INK:'transparent',border:i<Math.round(score/100*CHECKS.length)?INK:LINE2}));
    const C=2*Math.PI*40;
    const ct={t:selIt.t,kw:selIt.kw,vol:selIt.vol,src:selIt.src,col:CT_COLS[selCol],score,dash:(C*score/100).toFixed(1)+' '+C.toFixed(1),outline:['What it is and who it’s for','How it works at Halcyon','Cost, insurance and copays','What to expect in your first visit','Questions people ask AI assistants (6)'].map((h,i)=>({n:i+1,h})),questions:['Does insurance cover online therapy?','Is Halcyon in network with Aetna?','How much is a session without insurance?'].map(q=>({q})),drafted,notDrafted:!drafted,draft:DRAFT,nextLabel:selCol>=4?'Published':'Move to '+CT_COLS[Math.min(4,selCol+1)],canNext:selCol<4};
    // ads
    const mxS=SPEND[0][1];
    const spendRows=SPEND.map(s=>({d:s[0],v:'$'+s[1]+'K',w:(s[1]/mxS*100).toFixed(0)}));
    const paidRows=PAID.map(p=>({k:p[0],cpc:p[1],dots:p[2].map(x=>({bg:x?INK:'var(--line2)'})),org:'#'+p[3],note:p[4],hasNote:!!p[4],nc:p[4].includes('brand')?WARN:INK,nbg:p[4].includes('brand')?'var(--warnbg)':TINT}));
    const adRows=ADCOPY.map(a=>({d:a[0],h:a[1],b:a[2],since:a[3]}));
    // reports
    const rpSel=get('rpSel','r1');const tone=get('rpTone','Concise');const white=get('rpWhite',true);
    const rpList=RP_LIST.map(r=>({t:r[1],s:r[2],tpl:r[3],bg:r[0]===rpSel?'var(--card)':'transparent',shadow:r[0]===rpSel?'var(--shadow)':'none',onClick:()=>self.setState({rpSel:r[0]})}));
    const rpCur=RP_LIST.find(r=>r[0]===rpSel);
    const tones=['Concise','Detailed','Executive'].map(t=>Object.assign({t,onClick:()=>self.setState({rpTone:t})},pill(tone===t)));
    const rp={title:rpCur[1],status:rpCur[2],narr:NARR[tone],brand:white?'Prepared for Halcyon Health':'Northwind Agency',brandSub:white?'White-label · your client’s logo and colours':'Agency branding',wtrack:white?INK:'var(--line2)',wknob:white?17:3,kpis:[['Visibility','34.2%','▲ 3.1 pts'],['Visits from search','412K','▲ 8%'],['On page one','1,284','▲ 62'],['In AI answers','22%','▲ 5 pts']].map(k=>({l:k[0],v:k[1],d:k[2]})),next:['Recover care-site keywords once the fix ships','Publish the insurance coverage hub','Lift AI mentions to 25%'].map(t=>({t}))};
    // alerts
    const alF=get('alFilter','Open');const res=st.alRes||{};
    const alRows=ALERTS.filter(a=>alF==='All'||(alF==='Open'?!res[a.id]:!!res[a.id])).map(a=>({t:a.t,m:a.m,time:a.time,sev:a.sev,sbg:a.sev==='Urgent'?'var(--warnbg)':a.sev==='Good news'?TINT:'var(--card2)',sc:a.sev==='Urgent'?WARN:INK,b:a.b,resolved:!!res[a.id],rl:res[a.id]?'Reopen':'Resolve',op:res[a.id]?0.6:1,onGo:()=>go(a.go),onRes:()=>{flip('alRes',a.id)();if(!res[a.id])T('Resolved. Seofied will reopen it if it gets worse.');},onSnooze:()=>T('Snoozed for 7 days.')}));
    const alOpen=ALERTS.filter(a=>!res[a.id]).length;
    const alFilters=['Open','Resolved','All'].map(t=>Object.assign({t,onClick:()=>self.setState({alFilter:t})},pill(alF===t)));
    const rules=get('rules',RULES0);
    const ruleRows=rules.map((r,i)=>Object.assign({t:r[0],ch:r[1],onClick:()=>self.setState(p=>({rules:(p.rules||RULES0).map((x,j)=>j===i?[x[0],x[1],!x[2]]:x)}))},sw(r[2])));
    const addRule=()=>{const t=(st.newRule||'').trim();if(!t)return;self.setState(p=>({rules:[...(p.rules||RULES0),[t.charAt(0).toUpperCase()+t.slice(1),'Slack · #halcyon-seo',true]],newRule:''}));T('Rule added. Seofied understood it and will watch from now on.');};
    // agents
    const modes=st.agMode||{};const offs=st.agOff||{};
    const agentCards=AGENTS2.map(a=>{const m=modes[a[0]]||a[5];const on=!offs[a[0]];return Object.assign({n:a[1],d:a[2],sched:a[3],last:a[4],modes:['Suggest','Ask first','Act'].map(x=>Object.assign({t:x,onClick:()=>self.setState(p=>({agMode:{...(p.agMode||{}),[a[0]]:x}}))},pill(m===x))),state:on?'Running':'Paused',op:on?1:0.55,onToggle:flip('agOff',a[0])},sw(on));});
    const apDone=st.apDone||{};
    const approvals=APPROVALS.filter(p=>!apDone[p[0]]).map(p=>({who:p[1],t:p[2],m:p[3],onYes:()=>{self.setState(q=>({apDone:{...(q.apDone||{}),[p[0]]:'yes'}}));T('Approved — '+p[1]+' will go ahead.');},onNo:()=>{self.setState(q=>({apDone:{...(q.apDone||{}),[p[0]]:'no'}}));T('Declined. The agent will learn from this.');}}));
    const agLog=ALOG.map(l=>({t:l[0],who:l[1],m:l[2]}));
    // settings
    const stTab=get('stTab','team');
    const stTabs=ST_TABS.map(([k,t])=>({t,bg:stTab===k?INK:'transparent',color:stTab===k?ONINK:INK,onClick:()=>self.setState({stTab:k})}));
    const st_={};ST_TABS.forEach(([k])=>st_[k]=stTab===k);
    const roles=st.mRoles||{};
    const members=MEMBERS.map((m,i)=>({n:m[0],e:m[1],role:roles[i]||m[2],access:m[3],last:m[4],ini:m[0].split(' ').map(x=>x[0]).join(''),onRole:e=>{const v=e.target.value;self.setState(p=>({mRoles:{...(p.mRoles||{}),[i]:v}}));T(m[0]+' is now '+v+'. Logged in the audit log.');}}));
    const sec=st.sec||{scim:true,mfa:true,capture:true,ip:false};
    const secRows=[['scim','Automatic provisioning (SCIM)','Okta adds and removes people for you.'],['mfa','Require two-step verification','For everyone not signing in through SSO.'],['capture','Domain capture','Anyone @northwind.agency must use this workspace.'],['ip','Restrict by IP address','Only allow sign-ins from office and VPN ranges.']].map(r=>Object.assign({k:r[0],t:r[1],d:r[2],onClick:()=>self.setState(p=>({sec:{...(p.sec||sec),[r[0]]:!(p.sec||sec)[r[0]]}}))},sw(sec[r[0]])));
    const sess=get('sess','12 hours');
    const sessions=['1 hour','12 hours','7 days'].map(t=>Object.assign({t,onClick:()=>self.setState({sess:t})},pill(sess===t)));
    const usage=USAGE.map(u=>{const p=u[1]/u[2];return{t:u[0],v:(u[1]>=1000000?(u[1]/1000000).toFixed(1)+'M':fmt(u[1]))+' of '+(u[2]>=1000000?(u[2]/1000000).toFixed(0)+'M':fmt(u[2])),w:(p*100).toFixed(0),c:p>0.85?WARN:INK};});
    const invoices=INVOICES.map(i=>({d:i[0],a:i[1],s:i[2],onDl:()=>T('Invoice '+i[0]+' downloaded')}));
    const ig=st.ig||{};
    const integRows=INTEG2.map((r,i)=>{const on=ig[i]===undefined?r[2]:ig[i];return{n:r[0],d:r[1],label:on?'Connected':'Connect',bg:on?TINT:'var(--card)',border:on?TINT:LINE2,onClick:()=>{self.setState(p=>({ig:{...(p.ig||{}),[i]:!on}}));T(on?r[0]+' disconnected':r[0]+' connected — first sync in a few minutes');}};});
    const keys=get('keys',KEYS0);
    const keyRows=keys.map((k,i)=>({n:k[0],k:k[1],m:k[2],onRevoke:()=>{self.setState(p=>({keys:(p.keys||KEYS0).filter((x,j)=>j!==i)}));T('Key “'+k[0]+'” revoked');}}));
    const newKey=()=>{self.setState(p=>({keys:[...(p.keys||KEYS0),['New key','sf_live_••••'+Math.random().toString(16).slice(2,6),'Created just now · never used']]}));T('Key created. Copy it now — you won’t see it again.');};
    const logRows=AUDIT_LOG.map(l=>({t:l[0],who:l[1],m:l[2]}));
    return {
      linkKpis,linkGap,lnRows,lnTabs,isLost:lnTab==='lost',disavow:()=>T('Disavow file for 7 spammy domains downloaded — upload it in Search Console.'),
      compCards,c2:{d:c[0],note:c[8]},H2H,moves,
      ctCols,ct,checks,genDraft:()=>{self.setState(p=>({ctDraft:{...(p.ctDraft||{}),[selIt.id]:true}}));T('Draft written from the brief. Review before sending to the client.');},ctNext:()=>{if(selCol>=4)return;self.setState(p=>({ctCol:{...(p.ctCol||{}),[selIt.id]:selCol+1}}));T('Moved to '+CT_COLS[selCol+1]+(selCol+1===3?' — Priya has been notified.':''));},newIdea:()=>T('Tell Copilot what to write about, or pick from Opportunities.'),
      spendRows,paidRows,adRows,
      rpList,tones,rp,toggleWhite:()=>self.setState(p=>({rpWhite:!(p.rpWhite===undefined?true:p.rpWhite)})),sendReport:()=>T('Sent to priya@halcyonhealth.com and 2 others.'),dlReport:()=>T('PDF downloaded.'),
      alRows,alOpen:alOpen===0?'Nothing open':alOpen+' open',alFilters,ruleRows,newRule:st.newRule||'',onNewRule:e=>self.setState({newRule:e.target.value}),onRuleKey:e=>{if(e.key==='Enter')addRule();},addRule,
      agentCards,approvals,hasApprovals:approvals.length>0,noApprovals:approvals.length===0,agLog,
      stTabs,st_:st_,members,inviteMember:()=>T('Invite sent. They’ll join with the role you picked.'),secRows,sessions,usage,invoices,integRows,keyRows,newKey,logRows,exportLog:()=>T('Audit log exported as CSV (last 90 days).'),testSso:()=>T('Test sign-in succeeded — Okta returned maya@northwind.agency.'),updCert:()=>T('Upload the new certificate from Okta, or paste its metadata URL.'),contactCsm:()=>T('Your customer success manager, Dana, will reply within a business day.')
    };
  }
  function moduleVals(self){
    const st=self.state,T=m=>self.toast(m),go=s=>self.go(s),W=600,H=200;
    const pill=(on)=>({bg:on?INK:'var(--card)',color:on?ONINK:INK,border:on?INK:LINE2});
    // clients
    const needs=CLIENTS.filter(c=>c[8]>=2).length;
    const clientRows=CLIENTS.map((c,i)=>{const d=dl(c[4],' pts');const lvl=c[8];return{name:c[0],industry:c[1],sites:c[2]+' sites',vis:c[3].toFixed(1)+'%',dt:d.t,dc:d.c,dbg:d.bg,status:c[9],dot:lvl>=2?WARN:lvl===1?'var(--ink2)':'var(--line2)',tag:lvl>=2?'Needs you':lvl===1?'One thing':'All good',tagBg:lvl>=2?'var(--warnbg)':lvl===1?TINT:'var(--card2)',tagColor:lvl>=2?WARN:INK,health:c[6],sov:c[7]+'%',spark:spark(walk(i*37+11,16,50,c[4]*0.7,5)),onClick:()=>{self.setState({client:c[0]});go('overview');}};});
    // home
    const actions=[{id:'a1',k:'Fix',t:'Stop Google dropping 1,240 care-site pages',m:'A tagging mistake from the Sep 21 release.',impact:'+18.4K visits/mo',effort:'5 min for a developer',b:'Show me the fix',on:()=>{self.setState({issueOpen:'can'});go('audit');}},{id:'a2',k:'Create',t:'Publish an insurance coverage page',m:'AI assistants recommend Carewell for these questions because you have no page.',impact:'41 AI answers',effort:'Brief ready',b:'Open the brief',on:()=>T('Brief opens in Content studio — next phase')},{id:'a3',k:'Grow',t:'Nudge 38 keywords from page two to page one',m:'They sit at positions 11–15 and need links from your strongest pages.',impact:'+9.2K visits/mo',effort:'Links drafted',b:'See the keywords',on:()=>{self.setState({rkFilter:'Almost there'});go('rankings');}}].map(a=>{const d=st.done[a.id];return Object.assign(a,{isDone:!!d,notDone:!d,op:d?0.55:1,onDone:()=>{self.setState(p=>({done:{...p.done,[a.id]:!p.done[a.id]}}));if(!d)T('Nice — marked done. Seofied will measure the impact.');},doneLabel:d?'Undo':'Mark done'});});
    const openCount=actions.filter(a=>!a.isDone).length;
    const homeKpis=[kpi('Visibility','34.2%',dl(3.1,' pts'),'Share of all possible clicks you win','Weighted by search volume and click-through by position across 1,420 tracked keywords.'),kpi('Visits from search','412K',dl(8,'%'),'Estimated per month','From Search Console where connected, modelled elsewhere.'),kpi('On page one','1,284',dl(62),'Keywords in the top 10',''),kpi('In AI answers','22%',dl(5,' pts'),'Of 250 tracked questions','How often ChatGPT, Gemini, Perplexity, AI Overviews, Copilot and Claude mention you.')];
    homeKpis.forEach((k,i)=>{const a=walk(i*11+3,14,50,2.2,10);k.spark=spark(a);k.sparkArea=spark(a)+' 100,30 0,30';k.color=['var(--c1)','var(--c2)','var(--c3)','var(--c6)'][i];});
    const vy=pts(VIS.you,15,40,W,H,0);
    const chart={you:vy,youArea:vy+' '+W+','+H+' 0,'+H,carewell:pts(VIS.carewell,15,40,W,H,0),mendly:pts(VIS.mendly,15,40,W,H,0),vitapath:pts(VIS.vitapath,15,40,W,H,0)};
    const events=EVENTS.map(e=>({d:e[0],t:e[1],m:e[2],dot:e[3]?WARN:INK}));
    const compRows=[['carewell.com',35.6,-0.4],['You',34.2,3.1,1],['mendly.com',27.8,1.9],['vitapath.org',24.1,-1.1]].map(r=>{const d=dl(r[2]);return{name:r[0],vis:r[1]+'%',w:(r[1]/40*100).toFixed(0),dt:d.t,dc:d.c,bar:r[3]?INK:'var(--tint2)',weight:r[3]?600:400};});
    const agents=[['Health check','Runs every Saturday. Opened 6 tickets last week.','On'],['Rank watch','Hourly. Flagged the care-site drop on Sep 22.','On'],['Brief writer','3 briefs waiting for your review.','Review'],['Client report','Drafts the monthly report on Oct 1.','Scheduled']].map(a=>({n:a[0],m:a[1],s:a[2],sbg:a[2]==='Review'?'var(--warnbg)':TINT,sc:a[2]==='Review'?WARN:INK}));
    // opportunities
    const aiMatch=k=>k[1]!=='Researching'&&k[6]<=5&&(k[5]==null||k[5]>10);
    let base=KW.map((k,i)=>({k,i}));
    if(st.aiOn)base=base.filter(({k})=>aiMatch(k));
    if(st.intent!=='All')base=base.filter(({k})=>k[1]===st.intent);
    const mk=({k,i})=>{const on=st.kwSel.includes(i);const gain=Math.round(k[2]*(k[5]==null?0.06:0.08)/100)*100;return{kw:k[0],intent:k[1],vol:fmt(k[2]),diff:diffWord(k[3]),diffBg:k[3]>=70?'var(--warnbg)':TINT,diffColor:k[3]>=70?WARN:INK,us:k[5]==null?'Not ranking':'#'+k[5],usShort:k[5]==null?'—':k[5],target:'Top '+k[9],comp:'#'+k[6]+' '+k[7],opp:k[8],gain:'+'+fmt(gain)+' visits/mo',why:WHY[i],spark:spark(walk(i*53+7,12,50,1.2,14)),checkBg:on?INK:'var(--card)',checkColor:ONINK,checkBorder:on?INK:LINE2,mark:on?'✓':'',rowBg:on?TINT:NONE,onCheck:e=>{e.stopPropagation();self.setState(p=>({kwSel:on?p.kwSel.filter(x=>x!==i):[...p.kwSel,i]}));},onOpen:()=>self.setState({kwOpen:i}),onTrack:e=>{e.stopPropagation();T('Tracking “'+k[0]+'” — first position in ~15 min');},onPlan:e=>{e.stopPropagation();T('Brief for “'+k[0]+'” queued — Content studio is next phase');}};};
    const best=base.filter(({k})=>k[8]>=70).slice(0,6).map(mk);
    const gaps=base.filter(({k})=>k[6]<(k[5]==null?101:k[5])).map(mk);
    const allKw=base.map(mk);
    const opTabs=[['best','Best bets',best.length],['gaps','Competitor gaps',gaps.length],['topics','Topics',TOPICS2.length],['all','All keywords',allKw.length]].map(([k,t,n])=>Object.assign({t,n,onClick:()=>self.setState({opTab:k})},{bg:st.opTab===k?INK:NONE,color:st.opTab===k?ONINK:INK}));
    const intents=['All','Ready to book','Ready to compare','Researching'].map(t=>Object.assign({t,onClick:()=>self.setState({intent:t})},pill(st.intent===t)));
    const topicCards=TOPICS2.map(c=>({name:c[0],n:c[1]+' keywords',vol:c[2]+' searches/mo',cov:c[3]+'%',covw:c[3],top:c[4],low:c[3]<20,onClick:()=>T('Topic plan for “'+c[0]+'” queued — Content studio is next phase')}));
    const examples=['Terms people use when ready to book','Where competitors beat us','Easy wins on page two'].map(t=>({t,onClick:()=>self.setState({aiQ:t,aiOn:true})}));
    let kwD=null;
    if(st.kwOpen!=null){const k=KW[st.kwOpen];const r=rng(st.kwOpen*97+3);const pool=[...SERP_POOL].sort(()=>r()-0.5);const serp=[];let pi=0;for(let p=1;p<=10;p++){if(k[5]===p)serp.push({p,d:'halcyonhealth.com (you)',bg:TINT,w:600});else serp.push({p,d:pool[pi++%pool.length],bg:NONE,w:400});}
      const trend=walk(st.kwOpen*31+5,12,60,1,24).map((v,i)=>({h:Math.max(12,Math.min(100,v)).toFixed(0),m:MONTHS[i][0]}));
      kwD={kw:k[0],intent:k[1],vol:fmt(k[2]),diff:diffWord(k[3])+' · '+k[3],cpc:'$'+k[4].toFixed(2),us:k[5]==null?'Not ranking':'#'+k[5],comp:k[7]+' · #'+k[6],target:'Top '+k[9],why:WHY[st.kwOpen],serp,trend};}
    // rankings
    let rks=RK.map((r,i)=>({r,i}));
    if(st.rkFilter==='Up')rks=rks.filter(({r})=>r[2]>0);
    if(st.rkFilter==='Down')rks=rks.filter(({r})=>r[2]<0);
    if(st.rkFilter==='Page one')rks=rks.filter(({r})=>r[1]<=10);
    if(st.rkFilter==='Almost there')rks=rks.filter(({r})=>r[1]>10&&r[1]<=20);
    const rkRows=rks.map(({r,i})=>{const on=i===st.rkSel;const c=r[2];const d=dl(c);return{kw:r[0],pos:r[1],chg:c===0?'No change':d.t,cc:c===0?MUTE:d.c,cbg:c===0?'var(--card2)':d.bg,url:r[4],vol:fmt(r[5]),tag:r[6],bg:on?TINT:NONE,spark:pts(walk(i*19+4,14,r[1]+c,-c/14,3).map(v=>Math.max(1,v)).concat([r[1]]),60,0,100,28,3),onClick:()=>self.setState({rkSel:i})};});
    const sel=RK[st.rkSel];const hr=rng(st.rkSel*13+9);const start=Math.max(1,sel[1]+sel[2]);
    const hist=Array.from({length:13},(_,i)=>i===12?sel[1]:Math.max(1,start+(sel[1]-start)*i/12+(hr()-0.5)*3));
    const hMax=Math.max(...hist)+2,hMin=Math.max(0,Math.min(...hist)-2);
    const hl=pts(hist,hMax,hMin,W,160,6);
    const rkHist={kw:sel[0],pos:'#'+sel[1],line:hl,area:hl+' '+W+',160 0,160',top:'#'+Math.max(1,Math.round(hMin)),bot:'#'+Math.round(hMax),best:'Best ever #'+sel[3],url:sel[4],chg:sel[2]===0?'Unchanged in 90 days':(sel[2]>0?'Up ':'Down ')+Math.abs(sel[2])+' places in 90 days'};
    const rkFilters=['All','Up','Down','Page one','Almost there'].map(t=>Object.assign({t,onClick:()=>self.setState({rkFilter:t})},pill(st.rkFilter===t)));
    const moversUp=[['online therapy for anxiety',20,14,'Content refresh Aug 28'],['virtual primary care',11,8,'New FAQ section'],['birth control online',6,4,'Faster page']].map(r=>({k:r[0],m:r[1]+' → '+r[2],d:'▲ '+(r[1]-r[2]),why:r[3]}));
    const moversDown=[['is online therapy covered by insurance',19,31,'Care-site release Sep 21'],['telehealth psychiatrist near me',14,23,'Care-site release Sep 21'],['online prescription refill',7,11,'Care-site release Sep 21']].map(r=>({k:r[0],m:r[1]+' → '+r[2],d:'▼ '+(r[2]-r[1]),why:r[3]}));
    const bands=[['Top 3',248,'var(--ink)'],['4–10',1036,'var(--ink2)'],['11–20',690,'var(--tint2)'],['21–100',1180,'var(--line2)']];const bt=bands.reduce((a,b)=>a+b[1],0);
    const bandRows=bands.map(b=>({t:b[0],n:fmt(b[1]),w:(b[1]/bt*100).toFixed(1),c:b[2]}));
    // site health
    const issueRows=ISSUES.map((x,ix)=>{const open=st.issueOpen===x.id;const status=st.issueStatus[x.id]||'';const top=ix<3;return{id:x.id,t:x.t,tech:x.tech,sev:x.sev,sevBg:x.sev==='Urgent'?'var(--warnbg)':x.sev==='High'?TINT:'var(--card2)',sevColor:x.sev==='Urgent'?WARN:INK,pages:fmt(x.pages)+' pages',visits:x.visits?'~'+fmt(x.visits)+' visits/mo':'Trust signal',pts:x.pts?'+'+x.pts+' score':'',effort:x.effort,where:x.where,why:x.why,steps:x.steps.map((s,j)=>({n:j+1,s})),urls:x.urls.map(u=>({u})),fix:x.fix,open,chev:open?'−':'+',top,status,hasStatus:!!status,noStatus:!status,cardBg:open?'var(--card)':'var(--card)',
      onToggle:()=>self.setState({issueOpen:open?null:x.id}),onTicket:()=>{self.setState(p=>({issueStatus:{...p.issueStatus,[x.id]:'Sent to Jira · SEO-'+(482+ix)}}));T('Sent to Jira as SEO-'+(482+ix)+' with steps and URLs.');},onCopy:()=>{try{navigator.clipboard.writeText(x.fix);}catch(e){}T('Fix copied.');},onFixed:()=>{self.setState(p=>({issueStatus:{...p.issueStatus,[x.id]:'Fixed · we’ll verify tonight'}}));T('Marked fixed — we’ll re-check these pages tonight.');}};});
    const fixFirst=issueRows.slice(0,3),rest=issueRows.slice(3);
    const fixedPts=ISSUES.slice(0,3).reduce((a,x)=>a+(st.issueStatus[x.id]?x.pts:0),0);
    const score=87+fixedPts;
    const C=2*Math.PI*54;
    const ring={dash:(C*score/100).toFixed(1)+' '+C.toFixed(1),score,target:94};
    const catRows=CATS.map(([n,v])=>({n,v,w:v,c:v<70?'var(--warn)':'var(--ink)'}));
    // ai answers
    const engineCards=ENGINES.map(e=>{const d=dl(e[2],' pts');return{n:e[0],v:e[1]+'%',w:(e[1]/40*100).toFixed(0),dt:d.t,dc:d.c,dbg:d.bg};});
    const sovRows=SOV.map(s=>({n:s[2]?'You':s[0],v:s[1]+'%',w:(s[1]/34*100).toFixed(0),bar:s[2]?INK:'var(--tint2)',weight:s[2]?600:400}));
    const promptRows=PROMPTS.map((p,i)=>{const open=st.prOpen===i;return{q:p.q,dots:[0,1,2,3,4,5].map(j=>({bg:j<p.hits?INK:'var(--line2)'})),hits:p.hits+' of 6',pos:p.pos,sent:p.sent,sbg:p.sent==='Mixed'?'var(--warnbg)':p.sent==='Positive'?TINT:'var(--card2)',sc:p.sent==='Mixed'?WARN:INK,lead:p.lead,open,chev:open?'−':'+',eng:p.eng,a:p.a,m:p.m,b:p.b,onToggle:()=>self.setState({prOpen:open?null:i}),onFix:()=>T('Brief to improve this answer queued — Content studio is next phase')};});
    const gapRows=GAPS.map(g=>({t:g[0],m:g[1],b:g[2],on:()=>T(g[2]+' — queued in Content studio (next phase)')}));
    return {
      needs,clientRows,newClient:()=>go('onboarding'),
      actions,openCount:openCount===0?'All caught up':openCount+' things worth doing',homeKpis,chart,months:MONTHS.map(m=>({m})),events,compRows,agents,
      genReport:()=>T('Client report drafted with an AI summary — Reports is next phase'),share:()=>T('Read-only client link copied · expires in 30 days'),goAudit:()=>go('audit'),goAi:()=>go('ai'),goRankings:()=>go('rankings'),goKeywords:()=>go('keywords'),
      opTabs,intents,examples,best,gaps,allKw,topicCards,isBest:st.opTab==='best',isGaps:st.opTab==='gaps',isTopics:st.opTab==='topics',isAll:st.opTab==='all',showIntent:st.opTab!=='topics',
      selCount:st.kwSel.length,hasSel:st.kwSel.length>0,clearSel:()=>self.setState({kwSel:[]}),trackSel:()=>{T(st.kwSel.length+' keywords now tracked');self.setState({kwSel:[]});},briefSel:()=>{T('One brief covering '+st.kwSel.length+' keywords queued');self.setState({kwSel:[]});},
      aiQ:st.aiQ,onAiQ:e=>self.setState({aiQ:e.target.value}),runAiQ:()=>{self.setState(p=>({aiOn:true,aiQ:p.aiQ.trim()||'Terms people use when ready to book, where competitors beat us'}));},onAiQKey:e=>{if(e.key==='Enter')self.setState({aiOn:true});},aiOn:st.aiOn,clearAi:()=>self.setState({aiOn:false,aiQ:''}),
      kwOpen:!!kwD,kwD:kwD||{serp:[],trend:[]},closeKw:()=>self.setState({kwOpen:null}),trackOne:()=>{T('Tracking “'+kwD.kw+'”');self.setState({kwOpen:null});},briefOne:()=>T('Brief for “'+(kwD&&kwD.kw)+'” queued'),
      rkRows,rkHist,rkFilters,moversUp,moversDown,bandRows,rkCount:rkRows.length+' keywords',
      fixFirst,rest,showAll:st.showAllIssues,toggleAll:()=>self.setState(p=>({showAllIssues:!p.showAllIssues})),allLabel:st.showAllIssues?'Hide':'Show '+rest.length+' more',ring,catRows,rerun:()=>T('Re-check started · 48,211 pages · about 40 minutes'),
      engineCards,sovRows,promptRows,gapRows,addPrompt:()=>T('Add questions in bulk, or let Seofied suggest them from your keywords')
    };
  }

  return { moduleVals, moduleVals2, moduleVals3, moduleVals4, moduleVals5, moduleVals6, moduleVals7 };
}

export type Logic = ReturnType<typeof createLogic>;
