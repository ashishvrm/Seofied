// @ts-nocheck
// UI constants and formatting helpers ported verbatim from the Seofied v3 prototype
// (project/Seofied v3.dc.html). Kept loosely typed on purpose: this module mirrors the
// prototype logic one-to-one so the converted screens render exactly as designed.
export const MONTHS=['Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep'];
export function rng(seed){let s=seed%233280;return()=>{s=(s*9301+49297)%233280;return s/233280;};}
export function walk(seed,n,start,drift,vol){const r=rng(seed);let v=start;const o=[];for(let i=0;i<n;i++){v+=drift+(r()-0.5)*vol;o.push(v);}return o;}
export function pts(a,min,max,w,h,p){const n=a.length;return a.map((v,i)=>((i/(n-1))*w).toFixed(1)+','+(p+(1-(v-min)/((max-min)||1))*(h-2*p)).toFixed(1)).join(' ');}
export function spark(a){return pts(a,Math.min(...a),Math.max(...a),100,28,3);}
export const fmt=n=>Number(n).toLocaleString('en-US');
export const INK='var(--ink)',TXT='var(--text)',MUTE='var(--muted)',WARN='var(--warn)',NONE='transparent',CARD='var(--card)',TINT='var(--tint)',ONINK='var(--onink)',LINE2='var(--line2)';
export const dl=(v,s)=>({t:(v>0?'▲ ':v<0?'▼ ':'')+Math.abs(v)+(s||''),c:v<0?WARN:INK,bg:v<0?'var(--warnbg)':'var(--tint)'});
export const TITLES={login:'Sign in',twofa:'Verify',invite:'Accept invite',writer:'AI writer',analytics:'Analytics',dashboard:'Dashboard',citations:'Citations',gbp:'Business profiles',pages:'Pages',local:'Local',tasks:'Tasks',onboarding:'New client',build:'Setting up',portfolio:'All clients',overview:'Home',keywords:'Opportunities',rankings:'Rankings',ai:'AI answers',competitors:'Competitors',audit:'Site health',links:'Links',ads:'Ads',content:'Content',reports:'Reports',alerts:'Alerts',agents:'Agents',settings:'Settings'};
export const APP=['writer','analytics','dashboard','citations','gbp','pages','local','tasks','portfolio','overview','keywords','rankings','audit','ai','competitors','links','ads','content','reports','alerts','agents','settings'];
export const NAV_GROUPS=[['Understand',[['overview','Home',''],['dashboard','Dashboard',''],['pages','Pages',''],['keywords','Opportunities','5'],['rankings','Rankings',''],['ai','AI answers',''],['competitors','Competitors','']]],['Improve',[['audit','Site health','3'],['links','Links',''],['ads','Ads','']]],['Local',[['local','Local rankings',''],['citations','Citations','13'],['gbp','Business profiles','4']]],['Plan & create',[['tasks','Tasks','4'],['writer','AI writer',''],['content','Content','3'],['reports','Reports','']]],['Automate',[['alerts','Alerts','2'],['agents','Agents','1']]]];
export const SSO_DOMAINS=['kestrelbank.com','halcyonhealth.com'];
export const OB_SITES=[['halcyonhealth.com','Main site'],['care.halcyonhealth.com','Patient portal'],['halcyon.co.uk','UK site'],['blog.halcyonhealth.com','Blog']];
export const MARKETS=['United States','United Kingdom','Canada','Australia'];
export const COMPS=[['carewell.com','64%'],['mendly.com','58%'],['vitapath.org','51%'],['brightlinecare.com','47%'],['healthline.com','39%'],['medivista.com','33%']];
export const TOPICS=[['Mental health',380],['Prescriptions',240],['Primary care',310],['Insurance & cost',190],['Weight management',270],['Women’s health',220],['Urgent care',170]];
export const INTEG=[['Google Search Console','Real clicks, queries and indexing'],['Google Analytics 4','Conversions and revenue per page'],['Slack','Alerts and a Monday digest'],['Jira','Send fixes straight to developers']];
export const SCAN=['Finding sister sites and subdomains','Detecting markets and languages','Identifying who you compete with','Grouping your market into topics'];
export const JOBS=[['Crawling your sites','48,211 pages'],['Checking rankings','1,420 keywords · desktop + mobile'],['Asking AI assistants','6 engines × 250 questions'],['Mapping links','312K referring links'],['Writing your first brief','Seofied AI']];
export const SUGG={
 portfolio:['Which clients need attention this week?','Draft a portfolio summary for leadership','Where are we losing to AI answers?'],
 overview:['Why did visibility jump in September?','What should we fix first?','Summarize this week for the client'],
 keywords:['Find high-intent terms Carewell ranks for and we don’t','Which keywords are cheapest to win?','Group opportunities into content clusters'],
 rankings:['Explain the drop on care.halcyonhealth.com','Which keywords are close to page one?','Which SERP features can we capture?'],
 audit:['Which issues cost us the most traffic?','Write Jira tickets for all errors','Explain the hreflang issue simply'],
 ai:['Why does Perplexity prefer Carewell?','Which pages should we update for AI Overviews?','Where are we described negatively?'],
 competitors:['What is Carewell doing that we aren’t?','Who is growing fastest?'],
 pages:['Which pages are losing traffic?','What should we refresh first?'],
 local:['Where are we weakest in New York?','How do we fix inconsistent listings?'],
 citations:['Which listings hurt us most?','Draft a clean-up plan for Brooklyn'],
 gbp:['Summarize this week’s reviews','Which location needs attention?'],
 dashboard:['What changed in the last 28 days?','Which source is growing fastest?'],
 writer:['Which topic should I write next?','Compare Claude and GPT for this draft'],
 analytics:['Why did sessions dip mid-September?','Which landing pages convert best?'],
 tasks:['What’s overdue?','Draft a status update for the team'],
 links:['Which sites should we pitch first?','Are any links hurting us?'],
 ads:['Where can we cut ad spend?','Who is bidding on our brand?'],
 content:['Which brief should we write first?','What makes the anxiety page score 88?'],
 reports:['Make the narrative shorter','What should we promise for next month?'],
 alerts:['What happened overnight?','Which alerts can I ignore?'],
 agents:['What did the agents do this week?','Is it safe to let outreach send on its own?'],
 settings:['Who hasn’t signed in for 30 days?','Are we close to any plan limits?']
};
export const diffWord=kd=>kd>=70?'Hard':kd>=50?'Medium':'Easy';
export const kpi=(label,value,d,note,info)=>({label,value,dt:d?d.t:'',dc:d?d.c:INK,dbg:d?d.bg:NONE,note:note||'',info:info||''});
export const CT_COLS=['Ideas','Brief ready','Drafting','In review','Published'];
export const ST_TABS=[['profile','Profile'],['notifs','Notifications'],['team','Team'],['security','Security'],['plan','Plan & usage'],['integrations','Integrations'],['api','API & exports'],['log','Audit log'],['ai','AI providers'],['branding','White-label']];
export const PAL=['var(--c1)','var(--c2)','var(--c3)','var(--c4)','var(--c5)','var(--c6)'];
export const WEEKS=['Jul 7','Jul 14','Jul 21','Jul 28','Aug 4','Aug 11','Aug 18','Aug 25','Sep 1','Sep 8','Sep 15','Sep 22','Sep 29'];
export const COL_C=['var(--muted)','var(--c2)','var(--c4)','var(--c5)','var(--good)'];
export const MOD_C={audit:['Site health','var(--c3)'],links:['Links','var(--c1)'],content:['Content','var(--c4)'],ads:['Ads','var(--c5)'],reports:['Reports','var(--c6)'],keywords:['Opportunities','var(--c2)']};
export const NM_EV=['Ranking drops','New AI-answer gaps','Site health issues','Agent approvals','Weekly digest'],NM_CH=['Email','Slack','In app'];
export const CTR=p=>p==null?0:p<=10?[0,.28,.15,.1,.07,.05,.04,.03,.025,.02,.017][p]:p<=20?.01:.002;
export const IST=['Learning','Comparing','Ready to act'];
export const CM_SUF=[['what is','signs of','how does'],['best','reviews','vs in person','cost of'],['online','near me','same day','book']];
export const CM_S={own:['You own this','var(--good)'],weak:['Weak page','var(--c4)'],gap:['Gap · no page','var(--c5)'],cannibal:['2 pages compete','var(--warn)']};
export const CM_REC={own:'Covered well. Keep it fresh and add FAQs to defend AI-answer citations.',weak:'You have a page, but it sits on page two or three. Expand it and add links from your strongest pages.',gap:'Nothing on your site targets this. Seofied has a brief ready to start a new page.',cannibal:'Two of your pages compete for the same searches, so Google splits signals between them. Merge them, or give each a distinct intent.'};
export const HS='font-weight:300;font-size:36px;line-height:1.15;letter-spacing:-0.02em;margin:0 0 18px',H2S='font-weight:400;font-size:24px;line-height:1.25;margin:28px 0 8px';
export const LG_SIZES=[3,5,7,9,13],LG_SP=[0.5,1,2,5],LG_FREQ=[['Weekly',4.3],['Daily',30],['Monthly',1]];
export const ROLES=['Client viewer','Analyst','Strategist','Admin'];
export const RMODS=[['Dashboards & reports',['View','View','Edit','Edit']],['Rankings & research',['—','View','Edit','Edit']],['Content & tasks',['Comment','Edit','Edit','Edit']],['Agents & automations',['—','—','Approve','Manage']],['Users, billing & settings',['—','—','—','Manage']]];
export const INTEG_CAT=[['Search & analytics',[['Google Search Console','Queries, clicks, indexing',1],['Google Analytics 4','Conversions and revenue',1],['Bing Webmaster Tools','Bing queries and crawl data',0],['Adobe Analytics','Enterprise web analytics',0]]],['Advertising',[['Google Ads','Real spend and paid keywords',0],['Microsoft Ads','Bing paid search',0],['Meta Ads','Social ad spend',0]]],['Local',[['Google Business Profile','Listings, reviews, local posts',0],['Apple Business Connect','Apple Maps listings',0],['Yelp','Reviews and listings',0]]],['Websites & CMS',[['WordPress','Publish drafts, fix on-page issues',0],['Webflow','Publish drafts',0],['Contentful','Headless CMS publishing',0],['Shopify','Product and collection pages',0]]],['Data & BI',[['BigQuery','Daily raw data export',1],['Snowflake','Warehouse export',0],['Looker Studio','Live dashboards',0],['Power BI','Dashboards',0],['Tableau','Dashboards',0]]],['Work & alerts',[['Slack','Alerts and digests',1],['Jira','Fix tickets',1],['Microsoft Teams','Alerts and digests',0],['Asana','Tasks',0],['Linear','Tasks',0]]],['CRM',[['HubSpot','Leads from organic search',0],['Salesforce','Pipeline from organic search',0]]]];
export const SC5={Accurate:'var(--good)',Live:'var(--good)',Allowed:'var(--good)',Published:'var(--good)',Replied:'var(--good)',Won:'var(--good)',Answered:'var(--good)',Complete:'var(--good)',Yes:'var(--good)',Follow:'var(--c2)',Nofollow:'var(--muted)',New:'var(--c2)',Inconsistent:'var(--c4)',Partial:'var(--c4)',Pending:'var(--c4)',Scheduled:'var(--c4)','In progress':'var(--c4)','Needs reply':'var(--c4)',Changed:'var(--c4)',Unanswered:'var(--c4)',Missing:'var(--c5)',Blocked:'var(--c5)',No:'var(--c5)',Lost:'var(--warn)',Duplicate:'var(--warn)',Toxic:'var(--warn)',Removed:'var(--warn)',Draft:'var(--muted)'};
export const stat5=s=>{const c=SC5[s]||'var(--c3)';return{s,sc:c,sbg:'color-mix(in srgb, '+c+' 14%, transparent)'};};
export const AEO_AX=['Clear answers','Structured data','Entity clarity','Cited sources','Freshness','AI crawler access','Author trust'];
export const DIR_ACT={Accurate:'View',Missing:'Submit',Pending:'Track',Inconsistent:'Fix',Duplicate:'Remove duplicate'};
export const PKGS=[['Core 15','Google, Apple, Bing, Yelp, Facebook + 10 more',15,30],['Healthcare 8','Healthgrades, Zocdoc, Vitals, WebMD Care…',8,24],['Data aggregators 4','Data Axle, Localeze, Foursquare, Factual',4,40],['New York hyperlocal 6','Nextdoor, NYC business directory, Time Out…',6,12]];
export const OUT_ST=['Prospects','Contacted','Replied','Negotiating','Won'],OUT_C=['var(--muted)','var(--c2)','var(--c6)','var(--c4)','var(--good)'];
export const RP_W=[['narrative','AI summary','Summary'],['kpis','Headline numbers','Summary'],['vis','Visibility vs competitors','Search'],['gl','Keyword gains & losses','Search'],['topkw','Top keywords','Search'],['bands','Where keywords rank','Search'],['ga4','Website traffic','Google Analytics 4'],['conv','Conversions & revenue','Google Analytics 4'],['gsc','Clicks & impressions','Search Console'],['pages','Top pages','Search Console'],['ai','AI answer share of voice','AI search'],['aeo','AEO readiness','AI search'],['gbp','Business Profile actions','Local'],['reviews','Reviews & rating','Local'],['cit','Citation consistency','Local'],['grid','Local rank coverage','Local'],['links','New & lost links','Links'],['rd','Referring domains','Links'],['content','Content published','Content'],['health','Site health & fixes','Technical'],['ads','Ad spend vs organic','Ads'],['tasks','Work completed','Work'],['next','Plan for next period','Work']];
export const RP_DEF={month:['narrative','kpis','vis','gl','ga4','gsc','ai','gbp','reviews','health','tasks','next'],quarter:['narrative','kpis','vis','gl','topkw','ga4','conv','gsc','pages','ai','aeo','gbp','reviews','cit','links','content','health','next'],ytd:['narrative','kpis','vis','ga4','conv','gsc','ai','gbp','reviews','links','rd','content','ads','next'],custom:['kpis','vis','ga4','gsc']};
export const RP_V={month:['Monthly','September 2026','vs August 2026','vs September 2025',['Sep 1','Sep 8','Sep 15','Sep 22','Sep 29']],quarter:['Quarterly','Q3 2026 · Jul – Sep','vs Q2 2026','vs Q3 2025',WEEKS],ytd:['Year to date','Jan 1 – Sep 30, 2026','vs previous 9 months','vs Jan – Sep 2025',['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep']],custom:['Custom','','vs previous period','vs same period last year',['W1','W2','W3','W4','W5','W6','W7']]};
export const RP_KL=['Visibility','Visits from search','Conversions','Page-one keywords','AI answer share','Calls from Google','Average rating','New links'];
export const DB_ET={'Site changes':'var(--warn)','Google updates':'var(--c6)','Competitors':'var(--c4)','Campaigns':'var(--c3)','Reviews':'var(--c2)'};
export const DB_S=[['kpis','Headline numbers'],['ga4','Website traffic · GA4'],['gsc','Search · Search Console'],['local','Business Profile & reviews'],['camps','Campaigns'],['events','Events timeline']];
SC5.Verified='var(--good)';SC5['Pending verification']='var(--c4)';SC5.On='var(--good)';SC5.Off='var(--muted)';
export const WR_RS=['Reading the top 10 Google results','Collecting People Also Ask questions','Asking 6 AI assistants how they answer it','Finding gaps competitors miss','Gathering trustworthy sources','Mapping terms and entities to cover'];
export const AN_COLS={ga4:['Sessions','Conversions','Conv. rate','Change'],gsc:['Clicks','Impressions','CTR','Position']};
