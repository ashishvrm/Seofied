// Raw sample data for the "Northwind Agency" workspace and its "Halcyon Health" client, exactly as
// it appears in the Seofied v3 design prototype (positional tuples). Only the seed generator reads
// it: scripts/seed/datasets/* convert each table into the app's typed, named-field models.

const CANNED = {
  'Which topic should I write next?':
    '“Does insurance cover online therapy?” — 12K searches a month, easy difficulty, and Carewell is winning 41 AI answers on it because you have no page. It’s the single biggest gap in your content map.',
  'Compare Claude and GPT for this draft':
    'For this topic I’d research with Perplexity (live citations) and write with Claude — it follows your voice guide more closely on long, careful health content. GPT is faster for short pieces like posts and review replies.',
  'Why did sessions dip mid-September?':
    'Two things overlapped: the Google core update (Sep 18) caused 10 days of volatility, and the Sep 21 care-site release dropped 14 keywords. Organic sessions recovered by Sep 29.',
  'Which landing pages convert best?':
    '/conditions/uti converts at 6.8% and /therapy/anxiety at 4.1%. /blog pages convert under 0.5% but feed 18% of first visits.',
  'What changed in the last 28 days?':
    'Sessions up 9% and conversions up 11%, led by organic search. Calls from Google rose 8%. The one dip: Search Console clicks fell for 4 days after the Sep 21 release, then recovered. 212 new reviews came from the request campaign.',
  'Which source is growing fastest?':
    'Business Profile: profile views +12% and website clicks +15%, driven by the Brooklyn posts and the new practitioner listing for Dr. Ruiz.',
  'Which listings hurt us most?':
    'Yelp and Healthgrades. Both show wrong details for Midtown (an old phone number and a missing suite number) and both rank on page one for “halcyon health midtown”. Fixing those two covers most of the risk.',
  'Draft a clean-up plan for Brooklyn':
    '1. Fix 3 inconsistent listings (Yellow Pages, Localeze, Healthgrades).\n2. Remove the Foursquare and MapQuest duplicates.\n3. Submit to Vitals, Nextdoor and Apple Business Connect.\nAbout 2 weeks to go live; uses 11 credits.',
  'Summarize this week’s reviews':
    '23 new reviews, average 4.4. Praise: same-day booking and friendly clinicians. Complaints: psychiatry wait times (4 mentions) and phone access in London (2). 3 low ratings still need a reply.',
  'Which location needs attention?':
    'London. Rating fell from 4.5 to 4.1 this month, 2 reviews mention phone access, and the profile is missing holiday hours.',
  'Which pages are losing traffic?':
    'Three pages explain most of the loss: the care-site psychiatry page (−31%, tagging issue), /blog/sleep-anxiety (−22%, content is 3 years old) and /app (−14%, Carewell added app reviews). The first is a fix, the other two are refreshes.',
  'What should we refresh first?':
    '/blog/sleep-anxiety. It still ranks for 51 keywords but is decaying fast and cites 2021 studies. A refresh with new sources and an FAQ block usually recovers within 4–6 weeks.',
  'Where are we weakest in New York?':
    'Outer Brooklyn and Queens. For “online doctor” you rank 11–18 there versus top 3 in Manhattan. Mendly has city pages for each borough; you have one New York page.',
  'How do we fix inconsistent listings?':
    '9 listings show an old phone number and 4 directories are missing you entirely. Seofied can push the corrected details to 38 directories in one go — approve it in Agents.',
  'What’s overdue?': 'Nothing overdue yet. Two tasks are due today: the canonical fix (dev team) and approving 12 outreach emails (you).',
  'Draft a status update for the team':
    'This week: canonical fix due today, anxiety page in client review, insurance brief ready to write. Done: September report sent. Blocked: nothing. 6 of 10 sprint tasks open.',
  'What is Carewell doing that we aren’t?':
    'Two things. They launched a 41-page insurance hub on Sep 9, which now wins 41 AI answers and 212 keywords. And they publish a named clinician reviewer on every page — you show reviewers visually but not in markup.',
  'Who is growing fastest?':
    'Mendly: up 1.9 pts in 90 days, driven by 60 new psychiatry city pages. They now outrank you on “telehealth psychiatrist near me” (#2 vs #23).',
  'Which sites should we pitch first?':
    'NerdWallet (authority 92) and U.S. News Health (91). Both link to 2–3 competitors from telehealth cost guides that you’d fit naturally. The outreach agent has drafts ready.',
  'Are any links hurting us?':
    '7 low-quality domains link to you with casino anchors — likely a spam attack in July. They’re not causing a measurable drop, but a disavow file is ready if you want to be safe.',
  'Where can we cut ad spend?':
    'You bid on 42 keywords where you already rank top 3 organically. Pausing ads on the 18 where you’re #1 would save about $18K a month with little traffic loss.',
  'Who is bidding on our brand?':
    'Carewell and Mendly have both run ads on “halcyon health” since Sep 10. Carewell’s headline mentions insurance coverage — the same gap AI answers flag.',
  'Which brief should we write first?':
    '“Insurance coverage by provider.” It closes the biggest AI-answer gap (41 answers), targets 12K searches a month, and nothing on your site covers it today.',
  'What makes the anxiety page score 88?':
    'It answers the question in the first 50 words, has a named clinician reviewer, FAQ markup and 5 cited sources. It’s missing links from two hub pages — that’s the remaining 12 points.',
  'Make the narrative shorter':
    'Visibility rose to 34.2% (+3.1 pts) on the therapy refresh. One tagging issue on the care site is being fixed. AI assistants mention Halcyon in 22% of answers, up 5 pts. Next: an insurance hub.',
  'What should we promise for next month?':
    'Three realistic commitments: recover the care-site keywords once the fix ships, publish the insurance hub, and lift AI mentions to 25%.',
  'What happened overnight?':
    'Two things: rank watch confirmed the care-site drop is stabilising (no new losses), and Carewell published 3 more insurance pages. Nothing new needs you today.',
  'Which alerts can I ignore?':
    'The Sep 7 page-one gain is good news, and the mobile speed alert is already in Jira. Only the care-site drop and the Carewell insurance hub need decisions.',
  'What did the agents do this week?':
    'Health check opened 6 tickets, Rank watch explained the care-site drop within an hour, Brief writer drafted 3 briefs, and Link outreach drafted 12 emails waiting for your approval.',
  'Is it safe to let outreach send on its own?':
    'I’d keep it on “Ask first” for now. Its drafts had a 94% approval rate this month, but outreach is visible to publishers. Switch to “Act” after another 20 approvals.',
  'Who hasn’t signed in for 30 days?':
    'Nobody on your team. One client viewer at Kestrel Bank last signed in 41 days ago — you could resend their monthly report link.',
  'Are we close to any plan limits?':
    'Seats: 18 of 25. Keywords: 69% used. AI questions: 70% of the daily limit. Nothing needs an upgrade this quarter at the current growth rate.',
  'Which clients need attention this week?':
    'Three, in order:\n\n1. Meridian Hotels — visibility down 3.8 pts after a template change removed headings on 1,900 hotel pages.\n2. Ferro & Finch — lost 214 page-one keywords to a competitor’s new category hub.\n3. Juniper Kitchens — AI assistants mention them in only 6% of answers.\n\nWant me to draft a client update for each?',
  'Draft a portfolio summary for leadership':
    'Week 39 · 14 clients · 48,210 tracked keywords.\n\nAverage visibility 29.8% (up 1.2). Biggest win: Cobalt Robotics, up 4.6 pts from its integrations hub. Biggest risk: Meridian Hotels, down 3.8. Critical issues down 9 to 37. AI share of voice up 3 pts portfolio-wide.',
  'Where are we losing to AI answers?':
    'Juniper Kitchens (6%) and Kestrel Bank (9%) trail most — AI assistants cite comparison pages and review hubs neither has. Halcyon Health is also missing from 41 insurance questions where Carewell is cited.',
  'Why did visibility jump in September?':
    'Mostly the therapy pages. 212 keywords reached page one after the Aug 28 content refresh — “online therapy for anxiety” moved 20 → 14 and “virtual primary care” 11 → 8. Those pages carry 61% of the gain.\n\nPartly offset by the care subdomain, which lost ground after the Sep 21 release.',
  'What should we fix first?':
    'The canonical tags on care.halcyonhealth.com. 1,240 pages point Google at versions it isn’t allowed to index, putting ~18,400 visits/mo at risk. It’s a one-line template change — the fix is ready in Site health.',
  'Summarize this week for the client':
    'Hi Priya — visibility rose to 34.2% (up 3.1 pts), driven by the refreshed therapy pages. 62 more keywords reached page one. We found a tagging issue on the care subdomain after the Sep 21 release; a fix is ready for your developers. AI assistants now mention Halcyon in 22% of tracked questions, up 5 pts.',
  'Find high-intent terms Carewell ranks for and we don’t':
    '5 keywords match — people ready to book or buy, where a competitor is top 5 and you’re not on page one. Together 157K searches a month. Best bet: “telehealth psychiatrist near me” (22K/mo, medium difficulty) — you’re at 23 with a thin location page.',
  'Which keywords are cheapest to win?':
    'Easiest with real volume, where you already rank:\n\n• telehealth vs in person visit — easy, you’re #12\n• is online therapy covered by insurance — easy, you’re #31\n• online prescription refill — medium, you’re #11\n\nThe second needs a dedicated insurance page; the others need internal links.',
  'Group opportunities into content clusters':
    '5 topics cover 94% of the opportunity. Mental health is largest (412K searches/mo, you cover 38%). Weight management has 301K searches but you cover only 9% — the biggest gap.',
  'Explain the drop on care.halcyonhealth.com':
    '14 keywords on the care subdomain fell 9–12 places between Sep 21 and 24, right after a release changed canonical tags on 1,240 pages to point at print versions Google can’t index. Reverting that template should recover rankings in 1–3 weeks.',
  'Which keywords are close to page one?':
    '38 keywords sit at positions 11–15 — worth ~9,200 visits/mo on page one. Top three: online prescription refill (11), telehealth vs in person visit (12), online therapy for anxiety (14). All three lack links from your strongest pages.',
  'Which SERP features can we capture?':
    'FAQ boxes are the easiest: they appear on 212 of your keywords and you hold 31. Adding FAQ and medical-page markup to condition and therapy pages is a small template change.',
  'Which issues cost us the most traffic?':
    '1. Canonical tags on the care subdomain — ~18,400 visits/mo at risk.\n2. Slow mobile loading on condition pages — ~6,100 visits/mo.\n3. UK/US language tags — ~2,900 visits/mo sent to the wrong country.\n\nEverything else combined is under 1,000.',
  'Write Jira tickets for all errors':
    'Drafted 3 tickets:\n\nSEO-482 · Fix canonical tags on care templates (urgent)\nSEO-483 · Stop 5xx errors on provider pages (urgent)\nSEO-484 · Add UK↔US language tags (high)\n\nEach includes affected URLs, the fix and how to verify. Send to Jira?',
  'Explain the hreflang issue simply':
    'Your US page says “the UK version is over there,” but the UK page doesn’t say it back. Google ignores one-way tags, so some UK visitors land on US pricing. Adding the return tag to 412 UK pages fixes it.',
  'Why does Perplexity prefer Carewell?':
    'Perplexity favours pages with clear, sourced facts. Carewell’s insurance hub lists 40+ insurers with dated coverage details; you have no equivalent. On 41 insurance questions Perplexity cites Carewell 29 times and you 0.',
  'Which pages should we update for AI Overviews?':
    '1. /therapy/anxiety — add a short, sourced “how it works” summary at the top.\n2. /conditions/uti — already cited; add pricing to keep it.\n3. A new /insurance hub — the gap costing the most mentions.',
  'Where are we described negatively?':
    'Gemini says Halcyon’s “pricing is unclear” in 12 answers, drawing on a 2024 Reddit thread. ChatGPT mentions “long waits for psychiatry” in 4. A public pricing page would address the most frequent one.',
};
const CLIENTS = [
  ['Meridian Hotels', 'Travel & hospitality', 4, 25.1, -3.8, 1775, 69, 12, 3, 'A template release removed page headings on 1,900 hotel pages.'],
  ['Ferro & Finch', 'Retail · Home goods', 5, 28.7, -1.4, 2016, 74, 15, 2, 'A competitor’s new category hub took 214 page-one keywords.'],
  ['Juniper Kitchens', 'Retail · D2C', 3, 16.8, -0.7, 842, 77, 6, 2, 'Missing from every “best knife set” AI answer.'],
  ['Halcyon Health', 'Healthcare', 3, 34.2, 3.1, 1284, 87, 22, 1, 'Up 3.1 pts — one tagging issue on the care site to fix.'],
  ['Kestrel Bank', 'Financial services', 6, 19.3, 2.2, 3440, 81, 9, 0, 'Steady growth from the mortgage calculator pages.'],
  ['Cobalt Robotics', 'B2B SaaS', 2, 22.4, 4.6, 1150, 88, 19, 0, 'Integrations hub now ranks for 118 new keywords.'],
  ['Orbital Freight', 'Logistics', 2, 41.9, 0.6, 912, 92, 31, 0, 'Stable. Nothing needs you.'],
  ['Northstar Legal', 'Professional services', 1, 37.6, 1.0, 604, 95, 27, 0, 'Stable. Nothing needs you.'],
];
const VIS = {
  you: [24.1, 25.0, 25.8, 26.3, 27.9, 28.4, 29.8, 30.2, 31.1, 31.0, 33.4, 34.2],
  carewell: [36.0, 36.4, 35.9, 36.8, 37.1, 36.5, 36.9, 37.4, 36.8, 36.2, 35.9, 35.6],
  mendly: [18.0, 19.2, 20.1, 21.4, 22.0, 23.5, 24.1, 24.8, 25.9, 26.3, 27.0, 27.8],
  vitapath: [29.0, 28.4, 28.9, 27.6, 27.1, 26.8, 26.0, 25.7, 25.2, 24.9, 24.4, 24.1],
};
const KW = [
  ['online therapy for anxiety', 'Ready to compare', 74000, 68, 12.4, 14, 3, 'carewell.com', 92, 4],
  ['telehealth psychiatrist near me', 'Ready to book', 22200, 54, 18.9, 23, 2, 'mendly.com', 88, 5],
  ['how to get adhd diagnosis as adult', 'Researching', 40500, 47, 6.1, null, 5, 'carewell.com', 85, 5],
  ['virtual primary care', 'Ready to compare', 18100, 61, 21.3, 8, 1, 'carewell.com', 79, 3],
  ['online prescription refill', 'Ready to book', 33100, 58, 9.8, 11, 4, 'vitapath.org', 77, 5],
  ['is online therapy covered by insurance', 'Researching', 12100, 39, 7.4, 31, 6, 'carewell.com', 74, 3],
  ['same day doctor appointment online', 'Ready to book', 9900, 44, 15.2, null, 2, 'mendly.com', 71, 3],
  ['best telehealth app', 'Ready to compare', 14800, 72, 11.1, 19, 1, 'carewell.com', 66, 5],
  ['uti treatment online', 'Ready to book', 27100, 51, 13.6, 6, 3, 'vitapath.org', 63, 3],
  ['weight loss doctor online', 'Ready to compare', 49500, 76, 24.0, 42, 7, 'mendly.com', 58, 8],
  ['online dermatologist prescription', 'Ready to book', 8100, 42, 14.7, null, 4, 'brightlinecare.com', 56, 4],
  ['telehealth vs in person visit', 'Researching', 6600, 33, 4.2, 12, 9, 'healthline.com', 49, 5],
];
const WHY = [
  'Your page ranks #14 but covers only half of what Carewell’s guide does. A comparison table and clinician review could move you into the top 5.',
  'You rank #23 with a thin location page. Mendly ranks #2 with a page per city. Build city pages for your top 10 markets.',
  'You don’t have a page for this yet. 40K people search it monthly and competitors’ guides are 2 years old.',
  'Already on page one at #8. Adding pricing and FAQs is the shortest path to the top 3.',
  'You dropped from #7 to #11 after the Sep 21 release. Fixing the care-site tags should recover it.',
  'You rank #31 from a blog post. A dedicated insurance hub would also win AI answers.',
  'No page yet. Low difficulty and high intent — people want to book today.',
  'Carewell holds #1 with app-store reviews embedded. Add ratings and a feature comparison.',
  'Top 10 already. Add a pricing block to lift click-through.',
  'Hard to win and competitive. Park unless weight management is a priority.',
  'No page yet. Brightline ranks with a thin page — easy to outdo.',
  'Informational. Useful for AI answers more than traffic.',
];
const TOPICS2 = [
  ['Mental health', 38, '412K', 38, 'online therapy for anxiety · telehealth psychiatrist · adhd diagnosis online'],
  ['Weight management', 27, '301K', 9, 'weight loss doctor online · glp-1 prescription · medical weight loss'],
  ['Women’s health', 22, '240K', 44, 'birth control online · uti treatment online · menopause doctor'],
  ['Prescriptions', 24, '190K', 51, 'online prescription refill · dermatologist prescription · rx delivery'],
  ['Primary care', 31, '156K', 47, 'virtual primary care · same day appointment · sick note online'],
  ['Insurance & cost', 19, '88K', 6, 'is online therapy covered · telehealth cost · aetna telehealth'],
];
const SERP_POOL = [
  'healthline.com',
  'carewell.com',
  'webmd.com',
  'mayoclinic.org',
  'mendly.com',
  'reddit.com',
  'vitapath.org',
  'brightlinecare.com',
  'nih.gov',
  'forbes.com',
  'goodrx.com',
];
const RK = [
  ['virtual primary care', 8, 3, 5, '/primary-care', 18100, 'Core'],
  ['uti treatment online', 6, 1, 4, '/conditions/uti', 27100, 'Conditions'],
  ['online prescription refill', 11, -4, 6, '/prescriptions/refill', 33100, 'Prescriptions'],
  ['online therapy for anxiety', 14, 6, 14, '/therapy/anxiety', 74000, 'Mental health'],
  ['telehealth psychiatrist near me', 23, -9, 12, 'care.…/psychiatry', 22200, 'Mental health'],
  ['birth control online', 4, 2, 3, '/womens-health/birth-control', 60500, 'Prescriptions'],
  ['best telehealth app', 19, 2, 15, '/app', 14800, 'Core'],
  ['is online therapy covered by insurance', 31, -12, 18, 'care.…/insurance', 12100, 'Mental health'],
  ['sick note online', 3, 0, 2, '/work-notes', 18100, 'Core'],
  ['halcyon health login', 1, 0, 1, '/login', 9900, 'Brand'],
];
const ISSUES = [
  {
    id: 'can',
    t: 'Google is being pointed at pages it can’t index',
    tech: 'Canonical → non-indexable URL',
    sev: 'Urgent',
    pages: 1240,
    visits: 18400,
    pts: 4,
    effort: '5 min for a developer',
    where: 'care.halcyonhealth.com',
    why: 'Since the Sep 21 release, 1,240 pages on the care site tell Google “the real version is the print page” — but print pages are blocked from Google. So Google is quietly dropping them.',
    steps: ['Open templates/care/base.html', 'Remove “?view=print” from the canonical tag', 'Deploy, then click “Mark fixed” — we’ll re-check tonight'],
    urls: ['care.halcyonhealth.com/psychiatry/new-york', 'care.halcyonhealth.com/insurance/aetna', 'care.halcyonhealth.com/psychiatry/adult-adhd'],
    fix: '- <link rel="canonical" href="{{ url }}?view=print">\n+ <link rel="canonical" href="{{ url }}">',
  },
  {
    id: 'lcp',
    t: 'Condition pages load slowly on phones',
    tech: 'LCP > 4.0s (mobile)',
    sev: 'High',
    pages: 3118,
    visits: 6100,
    pts: 2,
    effort: '~2 hours',
    where: 'halcyonhealth.com/conditions',
    why: 'Hero images are 2400px wide and load after everything else. On a phone the main content takes 4.6 seconds to appear; Google prefers under 2.5.',
    steps: ['Serve an 800px image to phones', 'Mark the hero image as high priority', 'Set width and height to stop layout jumps'],
    urls: ['halcyonhealth.com/conditions/uti', 'halcyonhealth.com/conditions/eczema'],
    fix: '<img src="hero-800.avif" srcset="hero-800.avif 800w, hero-1600.avif 1600w"\n     fetchpriority="high" width="800" height="450">',
  },
  {
    id: 'hre',
    t: 'UK visitors sometimes land on US pages',
    tech: 'Hreflang return links missing',
    sev: 'High',
    pages: 412,
    visits: 2900,
    pts: 1,
    effort: '~30 min',
    where: 'halcyon.co.uk',
    why: 'US pages say “the UK version is over there,” but UK pages don’t say it back. Google ignores one-way tags.',
    steps: ['Add both language tags to every UK page', 'Use the same tags on the US equivalent'],
    urls: ['halcyon.co.uk/online-gp', 'halcyon.co.uk/prescriptions'],
    fix: '<link rel="alternate" hreflang="en-us" href="https://halcyonhealth.com/{{ path }}">\n<link rel="alternate" hreflang="en-gb" href="https://halcyon.co.uk/{{ path }}">',
  },
  {
    id: 'orp',
    t: '764 pages have no links pointing to them',
    tech: 'Orphaned pages',
    sev: 'Medium',
    pages: 764,
    visits: 1200,
    pts: 0,
    effort: 'Review AI suggestions',
    where: 'halcyonhealth.com/conditions',
    why: 'Pages from the CMS import are in the sitemap but nothing links to them, so Google treats them as unimportant.',
    steps: ['Review 1,912 links Seofied suggested from 214 hub pages', 'Approve in bulk'],
    urls: ['halcyonhealth.com/conditions/rosacea'],
    fix: 'Seofied AI has drafted the internal links — approve them in bulk.',
  },
  {
    id: '5xx',
    t: 'Provider pages sometimes fail to load',
    tech: '5xx server errors',
    sev: 'Medium',
    pages: 86,
    visits: 740,
    pts: 0,
    effort: '~1 hour',
    where: 'halcyonhealth.com/providers',
    why: 'The provider directory times out when crawled quickly and returns an error.',
    steps: ['Cache provider API responses for 10 minutes', 'Rate-limit crawler bursts at the CDN'],
    urls: ['halcyonhealth.com/providers/dr-ana-ruiz'],
    fix: 'Cache /api/providers for 600s at the CDN.',
  },
  {
    id: 'dup',
    t: 'Location pages share the same title',
    tech: 'Duplicate title tags',
    sev: 'Low',
    pages: 1022,
    visits: 600,
    pts: 0,
    effort: '~15 min',
    where: 'care.halcyonhealth.com/locations',
    why: 'Every location page is titled “Online Doctor | Halcyon Health”, so Google can’t tell them apart.',
    steps: ['Use the city and state in each title'],
    urls: ['care.halcyonhealth.com/locations/austin'],
    fix: 'Online Doctor in {{ city }}, {{ state }} — Same-Day Visits | Halcyon',
  },
  {
    id: 'sd',
    t: 'Clinical pages don’t say who reviewed them',
    tech: 'Missing MedicalWebPage markup',
    sev: 'Low',
    pages: 2410,
    visits: 0,
    pts: 0,
    effort: '~1 hour',
    where: 'halcyonhealth.com',
    why: 'Google and AI assistants look for who reviewed medical content. Your pages show it visually but not in code.',
    steps: ['Add reviewer and review date markup to clinical templates'],
    urls: ['halcyonhealth.com/therapy/anxiety'],
    fix: '{"@type":"MedicalWebPage","reviewedBy":{"@type":"Physician","name":"{{ reviewer }}"}}',
  },
];
const CATS = [
  ['Indexing', 78],
  ['Speed', 64],
  ['Security', 100],
  ['Links', 82],
  ['Markup', 71],
  ['International', 58],
  ['Content', 88],
];
const ENGINES = [
  ['ChatGPT', 26, 6],
  ['Google AI Overviews', 21, 4],
  ['Perplexity', 31, 9],
  ['Gemini', 17, 2],
  ['Copilot', 14, -1],
  ['Claude', 19, 3],
];
const SOV = [
  ['carewell.com', 34],
  ['halcyonhealth.com', 22, 1],
  ['mendly.com', 18],
  ['vitapath.org', 11],
  ['brightlinecare.com', 9],
];
const PROMPTS = [
  {
    q: 'What is the best online therapy service for anxiety?',
    hits: 4,
    pos: '2nd of 5 brands',
    sent: 'Positive',
    lead: 'carewell.com',
    eng: 'ChatGPT',
    a: 'For anxiety specifically, the most-recommended options are Carewell for its insurance coverage, and ',
    m: 'Halcyon Health',
    b: ', which pairs licensed therapists with psychiatry in one plan and usually books a first session within 48 hours.',
  },
  {
    q: 'Can I get antibiotics for a UTI online the same day?',
    hits: 5,
    pos: 'Named first',
    sent: 'Positive',
    lead: 'You',
    eng: 'Perplexity',
    a: 'Yes. Several services prescribe same-day. ',
    m: 'Halcyon Health',
    b: ' lists a flat $39 visit and sends prescriptions to local pharmacies, usually within an hour.',
  },
  {
    q: 'Which telehealth providers accept Aetna?',
    hits: 1,
    pos: 'Missing in 5 of 6',
    sent: 'Neutral',
    lead: 'carewell.com',
    eng: 'Perplexity',
    a: 'Carewell, Mendly and VitaPath publish Aetna coverage details. ',
    m: 'Halcyon Health',
    b: ' is mentioned as “may accept some plans” with no source.',
  },
  {
    q: 'Is virtual primary care worth it?',
    hits: 4,
    pos: '3rd of 5',
    sent: 'Neutral',
    lead: 'carewell.com',
    eng: 'Gemini',
    a: 'It depends how often you need care. Memberships like Carewell and ',
    m: 'Halcyon Health',
    b: ' cost $15–$30 a month, though Halcyon’s pricing is less clearly published.',
  },
  {
    q: 'How do I get an ADHD diagnosis online as an adult?',
    hits: 1,
    pos: '4th of 4',
    sent: 'Mixed',
    lead: 'mendly.com',
    eng: 'Google AI Overviews',
    a: 'Adults can be evaluated online. Mendly and Carewell describe step-by-step processes; ',
    m: 'Halcyon Health',
    b: ' offers evaluations but some users report long waits for psychiatry.',
  },
];
const GAPS = [
  ['Insurance coverage by provider', 'Carewell is cited in 41 answers. You have no page on this.', 'Plan an insurance hub'],
  ['Adult ADHD diagnosis steps', 'Mentioned by 1 of 6 assistants. Your page lacks steps and FAQs.', 'Improve the page'],
  ['Clear pricing', 'Gemini says “pricing unclear” in 12 answers.', 'Publish a pricing page'],
];
const EVENTS = [
  ['Sep 21', 'Care site release', 'Canonical tags changed on 1,240 pages. 14 keywords dropped 9–12 places.', 1],
  ['Sep 09', 'Carewell launched an insurance hub', 'Now cited in 41 AI answers about coverage.', 1],
  ['Aug 28', 'Therapy pages refreshed', '212 keywords reached page one within three weeks.', 0],
  ['Aug 12', 'Search Console connected', 'Recommendations now use real click data.', 0],
];
const LINK_GAP = [
  ['nerdwallet.com', 92, 3, 'Telehealth cost roundup links to Carewell, Mendly and VitaPath.'],
  ['health.usnews.com', 91, 3, '“Best online therapy” guide cites three competitors.'],
  ['psychologytoday.com', 90, 2, 'Directory profiles for Carewell and Mendly clinicians.'],
  ['verywellmind.com', 88, 2, 'Reviewed Carewell and Mendly; hasn’t reviewed you.'],
];
const NEW_LINKS = [
  ['fastcompany.com', 86, '/therapy/anxiety', 'Sep 24', '“online therapy that works”'],
  ['statnews.com', 84, '/press/series-c', 'Sep 19', '“Halcyon Health”'],
  ['reddit.com/r/ADHD', 91, '/psychiatry/adult-adhd', 'Sep 08', '“halcyon”'],
  ['thepennyhoarder.com', 71, '/pricing', 'Sep 12', '“cheap online doctor”'],
];
const LOST_LINKS = [
  ['healthgrades.com', 83, '/providers', 'Sep 22', 'Their page was removed'],
  ['techcrunch.com', 93, '/about', 'Sep 03', 'Now redirects elsewhere'],
  ['medium.com', 75, '/blog/sleep', 'Sep 15', 'Link removed by author'],
];
const COMP2 = [
  ['carewell.com', 35.6, -0.4, 1512, 34, 6120, 455000, 61000, 'Launched a 41-page insurance coverage hub on Sep 9.'],
  ['mendly.com', 27.8, 1.9, 1104, 18, 3890, 318000, 22400, 'Published 60 psychiatry city pages in August.'],
  ['vitapath.org', 24.1, -1.1, 968, 11, 3310, 276000, 18900, 'Cut UTI visit price to $29 on Sep 2.'],
  ['brightlinecare.com', 12.3, 0.4, 402, 9, 1204, 120000, 6100, 'Quiet this month.'],
];
const YOU2 = [34.2, 1284, 22, 4812, 412000, 48211];
const MOVES = [
  ['Sep 09', 'carewell.com', 'New insurance hub · 41 pages · now cited in 41 AI answers'],
  ['Sep 02', 'vitapath.org', 'Price drop on UTI visits · $39 → $29'],
  ['Aug 20', 'mendly.com', '60 new psychiatry city pages'],
  ['Aug 04', 'carewell.com', 'Joined the Aetna network · 14 press links'],
];
const CT = [
  {
    id: 'c1',
    t: 'Insurance coverage by provider',
    kw: 'is online therapy covered by insurance',
    col: 1,
    owner: 'JL',
    score: 0,
    src: 'From AI answers gap',
    vol: '12.1K',
  },
  {
    id: 'c2',
    t: 'Telehealth psychiatrist in New York',
    kw: 'telehealth psychiatrist near me',
    col: 1,
    owner: 'MR',
    score: 0,
    src: 'From Opportunities',
    vol: '22.2K',
  },
  {
    id: 'c3',
    t: 'Adult ADHD diagnosis online, step by step',
    kw: 'how to get adhd diagnosis as adult',
    col: 2,
    owner: 'JL',
    score: 64,
    src: 'From Opportunities',
    vol: '40.5K',
  },
  {
    id: 'c4',
    t: 'Online therapy for anxiety (refresh)',
    kw: 'online therapy for anxiety',
    col: 3,
    owner: 'Priya',
    score: 88,
    src: 'Client review',
    vol: '74K',
  },
  { id: 'c5', t: 'Halcyon pricing, explained', kw: 'halcyon health cost', col: 0, owner: '—', score: 0, src: 'From AI answers gap', vol: '3.6K' },
  {
    id: 'c6',
    t: 'Same-day doctor visits online',
    kw: 'same day doctor appointment online',
    col: 0,
    owner: '—',
    score: 0,
    src: 'From Opportunities',
    vol: '9.9K',
  },
  { id: 'c7', t: 'UTI treatment online', kw: 'uti treatment online', col: 4, owner: 'MR', score: 93, src: 'Published Sep 12', vol: '27.1K' },
];
const CHECKS = [
  'Answers the question in the first 60 words',
  'Keyword in title and opening paragraph',
  'Named clinician reviewer and review date',
  'FAQ block with markup',
  'Cites 3+ trustworthy sources',
  'Linked from 3 hub pages',
];
const DRAFT =
  'Most major US insurers now cover online therapy the same way they cover in-person sessions — but coverage depends on your plan, your state and whether the therapist is in network.\n\nAt Halcyon Health, we’re in network with Aetna, Cigna, UnitedHealthcare and 14 regional plans. Enter your insurer below to see your exact copay before you book.\n\nWhat to check on your plan\n• Whether “telehealth behavioral health” is listed as a covered benefit\n• Your in-network copay, usually $0–$40 per session\n• Whether you need a referral from a primary care doctor';
const SPEND = [
  ['carewell.com', 186],
  ['mendly.com', 121],
  ['vitapath.org', 72],
  ['brightlinecare.com', 33],
];
const PAID = [
  ['online therapy', '$14.20', [1, 1, 0, 1], 3, 'Organic #3 — test pausing'],
  ['telehealth psychiatrist', '$19.80', [1, 1, 1, 0], 23, 'Worth bidding — organic is weak'],
  ['online doctor', '$16.40', [1, 0, 1, 1], 7, ''],
  ['uti treatment online', '$13.60', [0, 0, 1, 0], 6, ''],
  ['halcyon health', '$2.10', [1, 1, 0, 0], 1, 'Competitors bid on your brand'],
];
const ADCOPY = [
  ['carewell.com', 'Online Therapy — Covered by Most Insurers', 'Licensed therapists within 48 hours. Check your coverage in 30 seconds.', 'Since Sep 9'],
  ['mendly.com', 'See a Psychiatrist Today — From $49', 'Same-week appointments in all 50 states. Book online in minutes.', 'Since Aug 20'],
  ['vitapath.org', 'UTI Treatment Online, $29', 'Prescription sent to your pharmacy in about an hour.', 'Since Sep 2'],
];
const RP_LIST = [
  ['r1', 'September monthly', 'Scheduled · Oct 1', 'Executive'],
  ['r2', 'Q3 quarterly review', 'Draft', 'Detailed'],
  ['r3', 'August monthly', 'Sent Sep 1 · opened 4 times', 'Executive'],
  ['r4', 'AI answers deep-dive', 'Sent Aug 18', 'AI answers'],
];
const NARR = {
  Concise:
    'Visibility rose to 34.2% (+3.1 pts), driven by the refreshed therapy pages. One tagging issue on the care site is being fixed. AI assistants now mention Halcyon in 22% of answers, up 5 pts.',
  Detailed:
    'September was a strong month. Visibility rose to 34.2%, up 3.1 points, as the August therapy refresh put 212 more keywords on page one — led by “online therapy for anxiety” (20 → 14). A release on Sep 21 introduced a tagging issue on the care site that cost 14 keywords 9–12 places; the fix is with your developers and we expect recovery within three weeks. AI assistants now mention Halcyon in 22% of tracked questions (up 5 points), though Carewell still leads on insurance questions.',
  Executive:
    'Search is growing: +3.1 pts visibility and ~412K monthly visits (+8%). One technical risk on the care site is contained with a fix in progress. The biggest opportunity is insurance content, where a competitor currently wins both search and AI answers.',
};
const ALERTS = [
  {
    id: 'al1',
    t: '14 care-site keywords dropped 9–12 places',
    m: 'Started Sep 22, right after a release. Likely cause: canonical tags.',
    time: 'Sep 22 · 06:10',
    sev: 'Urgent',
    go: 'audit',
    b: 'See the fix',
  },
  {
    id: 'al2',
    t: 'Carewell now cited in 41 insurance answers',
    m: 'Up from 3 in August after launching an insurance hub.',
    time: 'Sep 18',
    sev: 'High',
    go: 'ai',
    b: 'Open AI answers',
  },
  {
    id: 'al3',
    t: 'Mobile loading slowed on /conditions',
    m: 'Median went from 3.1s to 4.6s after new hero images.',
    time: 'Sep 14',
    sev: 'Medium',
    go: 'audit',
    b: 'Open Site health',
  },
  {
    id: 'al4',
    t: 'Competitors bidding on “halcyon health”',
    m: 'Carewell and Mendly started brand ads on Sep 10.',
    time: 'Sep 10',
    sev: 'Medium',
    go: 'ads',
    b: 'Open Ads',
  },
  {
    id: 'al5',
    t: '62 new page-one keywords',
    m: 'Mostly therapy pages after the refresh.',
    time: 'Sep 07',
    sev: 'Good news',
    go: 'rankings',
    b: 'Open Rankings',
  },
];
const RULES0 = [
  ['Any tracked keyword drops 5+ places', 'Slack · #halcyon-seo', true],
  ['Site health falls below 85', 'Email · Maya', true],
  ['A competitor publishes 10+ new pages', 'Slack · #halcyon-seo', true],
  ['AI share of voice moves 3+ points', 'Monday digest', false],
];
const AGENTS2 = [
  ['g1', 'Health check', 'Re-checks every site on Saturdays, drafts fixes and opens tickets.', 'Saturdays 02:00', 'Sep 27 · opened 6 tickets', 'Act'],
  ['g2', 'Rank watch', 'Watches keywords hourly and explains big moves.', 'Hourly', '12 min ago · nothing unusual', 'Act'],
  ['g3', 'Brief writer', 'Turns top opportunities and AI gaps into briefs.', 'Mondays', 'Sep 29 · wrote 3 briefs', 'Ask first'],
  ['g4', 'Link outreach', 'Finds link targets and drafts outreach emails.', 'Weekly', 'Sep 26 · drafted 12 emails', 'Ask first'],
  ['g5', 'Report narrator', 'Writes the monthly client report narrative.', '1st of the month', 'Sep 1 · report sent', 'Suggest'],
];
const APPROVALS = [
  ['p1', 'Link outreach', 'Send 12 outreach emails to health publishers', 'NerdWallet, U.S. News Health, Verywell Mind and 9 more'],
  ['p2', 'Brief writer', 'Move “Insurance coverage by provider” into Drafting', 'Brief scored 91 for completeness'],
  ['p3', 'Health check', 'Open a Jira ticket for slow mobile loading', '3,118 pages · ~6.1K visits/mo'],
];
const ALOG = [
  ['09:42', 'Rank watch', 'Checked 1,420 keywords · nothing unusual'],
  ['Sep 29 06:00', 'Brief writer', 'Wrote 3 briefs from this week’s opportunities'],
  ['Sep 27 02:40', 'Health check', 'Opened SEO-482 to SEO-487 in Jira'],
  ['Sep 26 15:10', 'Link outreach', 'Found 18 targets and drafted 12 emails'],
  ['Sep 22 06:10', 'Rank watch', 'Flagged the care-site drop and linked it to the Sep 21 release'],
];
const MEMBERS = [
  ['Maya Reyes', 'maya@northwind.agency', 'Admin', 'All clients', 'Active now'],
  ['Jordan Lee', 'jordan@northwind.agency', 'Strategist', '6 clients', '2h ago'],
  ['Aisha Khan', 'aisha@northwind.agency', 'Strategist', '5 clients', 'Yesterday'],
  ['Sam Park', 'sam@northwind.agency', 'Analyst', '8 clients', 'Sep 26'],
  ['Priya Shah', 'priya@halcyonhealth.com', 'Client viewer', 'Halcyon Health', 'Sep 28'],
];
const USAGE = [
  ['Seats', 18, 25, ''],
  ['Tracked keywords', 48210, 70000, ''],
  ['Pages checked per month', 1200000, 2000000, ''],
  ['AI questions per day', 3500, 5000, ''],
];
const INVOICES = [
  ['Sep 1, 2026', '$8,400', 'Paid'],
  ['Aug 1, 2026', '$8,400', 'Paid'],
  ['Jul 1, 2026', '$7,900', 'Paid'],
];
const INTEG2 = [
  ['Google Search Console', '38 properties · synced 12 min ago', true],
  ['Google Analytics 4', '21 properties · synced 1h ago', true],
  ['Slack', '9 channels', true],
  ['Jira', 'Project SEO', true],
  ['BigQuery', 'Daily export at 04:00', true],
  ['Looker Studio', 'Live dashboards', false],
  ['Google Ads', 'Paid keyword data', false],
  ['Microsoft Teams', 'Alerts and digests', false],
];
const KEYS0 = [
  ['Production', 'sf_live_••••8f2a', 'Created Mar 2 · used 3 min ago'],
  ['Looker sync', 'sf_live_••••19bc', 'Created Jun 14 · used today'],
  ['Staging', 'sf_test_••••a771', 'Created Aug 30 · never used'],
];
const AUDIT_LOG = [
  ['Sep 30 09:14', 'Maya Reyes', 'Changed Jordan Lee’s role to Strategist'],
  ['Sep 29 06:00', 'Brief writer · agent', 'Created 3 briefs in Halcyon Health'],
  ['Sep 28 17:22', 'Priya Shah', 'Viewed report “August monthly”'],
  ['Sep 27 02:40', 'Health check · agent', 'Opened 6 Jira tickets'],
  ['Sep 26 11:05', 'Maya Reyes', 'Rotated API key “Production”'],
  ['Sep 25 08:30', 'Okta · SCIM', 'Added sam@northwind.agency as Analyst'],
];
const NOTIFS = [
  ['n1', 'Care-site keywords dropped 9–12 places', 'Rank watch · 2h ago', 'var(--warn)', 'rankings'],
  ['n2', 'Brief writer finished 3 briefs', 'Agents · 6h ago', 'var(--c4)', 'content'],
  ['n3', 'Priya commented on “Online therapy for anxiety”', 'Content · yesterday', 'var(--c2)', 'content'],
  ['n4', 'September report is ready to approve', 'Reports · yesterday', 'var(--c3)', 'reports'],
  ['n5', 'Carewell published 3 insurance pages', 'Competitors · 2 days ago', 'var(--c6)', 'competitors'],
];
const GOALS = [
  ['Visibility to 37%', 34.2, 37, '%', 'On track'],
  ['1,500 page-one keywords', 1284, 1500, '', 'On track'],
  ['AI mentions to 25%', 22, 25, '%', 'At risk'],
  ['Site health 94+', 87, 94, '', 'Needs fixes'],
];
const TOPIC_C = {
  'Mental health': 'var(--c2)',
  'Insurance & cost': 'var(--c4)',
  'Primary care': 'var(--c3)',
  'Women’s health': 'var(--c6)',
  Pricing: 'var(--c5)',
};
const CT_TOPIC = {
  c1: 'Insurance & cost',
  c2: 'Mental health',
  c3: 'Mental health',
  c4: 'Mental health',
  c5: 'Pricing',
  c6: 'Primary care',
  c7: 'Women’s health',
};
const CT_DUE = { c1: 9, c2: 14, c3: 6, c4: 2, c5: 22, c6: 27, c7: null };
const PAGES = [
  ['/therapy/anxiety', 'Mental health', 48200, 12, 182, 'Healthy', 41],
  ['/conditions/uti', 'Conditions', 39100, 4, 96, 'Healthy', 28],
  ['/primary-care', 'Primary care', 27400, 6, 141, 'Healthy', 17],
  ['/prescriptions/refill', 'Prescriptions', 22800, -9, 77, 'Declining', 9],
  ['care.…/psychiatry', 'Mental health', 18100, -31, 64, 'Issue', 3],
  ['/womens-health/birth-control', 'Women’s health', 17600, 3, 58, 'Healthy', 12],
  ['/app', 'Core', 12400, -14, 39, 'Declining', 6],
  ['/blog/sleep-anxiety', 'Blog', 8900, -22, 51, 'Decaying', 2],
];
const SECTIONS = [
  ['Therapy & mental health', 148, 'var(--c2)'],
  ['Conditions', 96, 'var(--c3)'],
  ['Prescriptions', 71, 'var(--c4)'],
  ['Primary care', 54, 'var(--c1)'],
  ['Care site', 28, 'var(--c5)'],
  ['Blog', 15, 'var(--c6)'],
];
const LOCAL_KW = ['online doctor', 'urgent care near me', 'therapist near me'];
const CITIES = [
  ['New York', 2.1, 0.4],
  ['London (UK)', 3.1, 0.9],
  ['Los Angeles', 3.8, 1.1],
  ['Chicago', 4.4, -0.6],
  ['Houston', 6.9, -1.8],
  ['Phoenix', 8.2, 0.2],
];
const TASKS0 = [
  ['t1', 'Fix canonical tags on care templates', 'audit', 'Dev team', 'Today', 'Urgent', false],
  ['t2', 'Approve 12 outreach emails', 'links', 'Maya', 'Today', 'High', false],
  ['t3', 'Review “Online therapy for anxiety” draft', 'content', 'Priya', 'Oct 4', 'High', false],
  ['t4', 'Write brief: insurance coverage hub', 'content', 'Jordan', 'Oct 6', 'High', false],
  ['t5', 'Compress hero images on /conditions', 'audit', 'Dev team', 'Oct 7', 'Medium', false],
  ['t6', 'Pause ads on 18 keywords where we’re #1', 'ads', 'Aisha', 'Oct 8', 'Medium', false],
  ['t8', 'Add UK↔US language tags', 'audit', 'Dev team', 'Oct 10', 'Medium', false],
  ['t9', 'Publish a pricing page', 'content', 'Jordan', 'Oct 22', 'Medium', false],
  ['t10', 'Build NYC borough psychiatry pages', 'keywords', 'Sam', 'Oct 24', 'Low', false],
  ['t7', 'Send September report', 'reports', 'Maya', 'Oct 1', 'High', true],
];
const GL = [
  ['online therapy for anxiety', 20, 14, 74000, 'Mental health', 'Content refresh', '/therapy/anxiety'],
  ['virtual primary care', 11, 8, 18100, 'Primary care', 'New FAQ section', '/primary-care'],
  ['birth control online', 6, 4, 60500, 'Women’s health', 'Faster page', '/womens-health/birth-control'],
  ['uti treatment online', 7, 3, 27100, 'Women’s health', 'Content refresh', '/conditions/uti'],
  ['adhd test online adults', null, 9, 14800, 'Mental health', 'New page', '/psychiatry/adult-adhd'],
  ['sick note online', 5, 3, 18100, 'Primary care', 'Internal links', '/work-notes'],
  ['online therapist that takes insurance', 24, 15, 9900, 'Insurance & cost', 'Content refresh', '/therapy/insurance'],
  ['telehealth for depression', 13, 10, 12100, 'Mental health', 'Content refresh', '/therapy/depression'],
  ['is online therapy covered by insurance', 19, 31, 12100, 'Insurance & cost', 'Care-site release', 'care.…/insurance'],
  ['telehealth psychiatrist near me', 14, 23, 22200, 'Mental health', 'Care-site release', 'care.…/psychiatry'],
  ['online prescription refill', 7, 11, 33100, 'Prescriptions', 'Care-site release', '/prescriptions/refill'],
  ['aetna telehealth coverage', 9, null, 6600, 'Insurance & cost', 'Care-site release', 'care.…/insurance/aetna'],
  ['best telehealth app', 15, 19, 14800, 'Primary care', 'Competitor update', '/app'],
  ['online psychiatrist new york', 8, 17, 5400, 'Mental health', 'Care-site release', 'care.…/psychiatry/new-york'],
  ['weight loss doctor online', 38, 42, 49500, 'Weight management', 'Competitor update', '/weight-loss'],
  ['sleep anxiety tips', 12, 21, 8100, 'Mental health', 'Content ageing', '/blog/sleep-anxiety'],
];
const GL_SUM = { '7 days': [184, 131, 21, 9, '+2.1K'], '30 days': [612, 298, 62, 23, '+6.8K'], '90 days': [1340, 702, 212, 58, '+18.9K'] };
const GL_TOP = [
  ['Mental health', 96, 61],
  ['Primary care', 58, 22],
  ['Women’s health', 51, 14],
  ['Prescriptions', 34, 49],
  ['Insurance & cost', 12, 41],
  ['Weight management', 20, 26],
];
const CM_TOP = [
  [
    'Mental health',
    [
      ['own', 14, 180],
      ['cannibal', 9, 140],
      ['weak', 15, 92],
    ],
  ],
  [
    'Weight management',
    [
      ['gap', 11, 120],
      ['weak', 8, 96],
      ['gap', 8, 85],
    ],
  ],
  [
    'Women’s health',
    [
      ['own', 7, 64],
      ['own', 6, 70],
      ['weak', 9, 106],
    ],
  ],
  [
    'Prescriptions',
    [
      ['weak', 8, 38],
      ['own', 6, 52],
      ['own', 10, 100],
    ],
  ],
  [
    'Primary care',
    [
      ['own', 12, 41],
      ['weak', 9, 63],
      ['own', 10, 52],
    ],
  ],
  [
    'Insurance & cost',
    [
      ['gap', 8, 40],
      ['gap', 6, 30],
      ['weak', 5, 18],
    ],
  ],
];
const CM_CL = {
  'Mental health': [
    [
      'Anxiety therapy',
      [
        ['own', 4, 62],
        ['cannibal', 3, 74],
        ['own', 4, 38],
      ],
    ],
    [
      'Depression care',
      [
        ['own', 3, 41],
        ['weak', 2, 22],
        ['weak', 3, 18],
      ],
    ],
    [
      'Adult ADHD',
      [
        ['weak', 3, 40],
        ['gap', 2, 18],
        ['weak', 3, 14],
      ],
    ],
    [
      'Psychiatry near me',
      [
        ['gap', 2, 12],
        ['cannibal', 2, 16],
        ['weak', 4, 22],
      ],
    ],
    [
      'Couples therapy',
      [
        ['gap', 2, 25],
        ['gap', 1, 10],
        ['gap', 1, 4],
      ],
    ],
  ],
  'Insurance & cost': [
    [
      'Coverage by insurer',
      [
        ['gap', 4, 22],
        ['gap', 3, 18],
        ['weak', 2, 8],
      ],
    ],
    [
      'Cost without insurance',
      [
        ['gap', 2, 12],
        ['gap', 2, 8],
        ['weak', 2, 6],
      ],
    ],
    [
      'HSA / FSA',
      [
        ['gap', 2, 6],
        ['gap', 1, 4],
        ['gap', 1, 4],
      ],
    ],
  ],
};
const CM_GEN = {
  'Weight management': ['GLP-1 prescriptions', 'Medical weight loss', 'Nutrition coaching'],
  'Women’s health': ['Birth control', 'UTI care', 'Menopause'],
  Prescriptions: ['Refills', 'Dermatology Rx', 'Rx delivery'],
  'Primary care': ['Same-day visits', 'Sick notes', 'Annual check-ups'],
};
const DRAFT_HTML =
  '<h1>Does insurance cover online therapy?</h1><p>Most major US insurers now cover online therapy the same way they cover in-person sessions — but coverage depends on your plan, your state and whether the therapist is in network.</p><p>At Halcyon Health, we’re in network with Aetna, Cigna, UnitedHealthcare and 14 regional plans. Enter your insurer below to see your exact copay before you book.</p><h2>What to check on your plan</h2><ul><li>Whether “telehealth behavioral health” is listed as a covered benefit</li><li>Your in-network copay, usually $0–$40 per session</li><li>Whether you need a referral from a primary care doctor</li></ul><h2>How much it costs without insurance</h2><p>Without insurance, a 50-minute session with a licensed therapist costs $89. Many people use HSA or FSA funds to pay.</p>';
const ED_FAQ =
  '<h2>Frequently asked questions</h2><p><strong>Is Halcyon in network with Aetna?</strong> Yes — most Aetna commercial plans cover sessions with a $0–$30 copay.</p><p><strong>Do I need a referral?</strong> Usually not. Some HMO plans require one from your primary care doctor.</p><p><strong>Can I use HSA or FSA funds?</strong> Yes, therapy is an eligible medical expense.</p>';
const ED_SRC =
  '<h2>Sources</h2><ol><li>Centers for Medicare &amp; Medicaid Services, Telehealth coverage, 2026</li><li>American Psychological Association, Telepsychology guidelines, 2025</li><li>KFF, Employer Health Benefits Survey, 2025</li></ol>';
const ED_EXP =
  '<p>Coverage for online therapy expanded quickly after 2020, and most states now require insurers to cover telehealth visits at the same rate as office visits. That means your copay for a video session is usually identical to an in-person one.</p><p>If your plan uses a deductible, sessions may cost the full $89 until you meet it. Halcyon shows your remaining deductible at checkout so there are no surprises.</p>';
const ED_LNK = '<p>Related: <a href="#">Online therapy for anxiety</a> · <a href="#">How our pricing works</a> · <a href="#">Find a psychiatrist</a></p>';
const ED_REV = '<p><em>Medically reviewed by Dr. Lena Ortiz, PsyD · October 2026</em></p>';
const SH0 = [
  ['Maya Reyes', 'maya@northwind.agency', 'Admin', 'Active'],
  ['Jordan Lee', 'jordan@northwind.agency', 'Strategist', 'Active'],
  ['Priya Shah', 'priya@halcyonhealth.com', 'Client viewer', 'Active'],
  ['Dr. Lena Ortiz', 'lena.ortiz@halcyonhealth.com', 'Client viewer', 'Invited'],
];
const QUOTAS = [
  ['Seats', 18, 25, 1, 120],
  ['Tracked keywords', 48210, 70000, 5000, 150],
  ['Client projects', 14, 20, 5, 200],
  ['Pages checked / month', 1200000, 2000000, 500000, 250],
  ['AI questions / day', 3500, 5000, 1000, 180],
  ['Local grid points / month', 1940, 2500, 1000, 90],
  ['Content credits / month', 640, 1000, 250, 75],
  ['API calls / day', 41000, 100000, 50000, 100],
  ['White-label portals', 9, 15, 5, 50],
];
const CA = [
  [4120, 6000],
  [7310, 9000],
  [2210, 4000],
  [9800, 12000],
  [6900, 8000],
  [1640, 3000],
  [4400, 6000],
  [3120, 4000],
];
const BOTS = [
  ['GPTBot', 'OpenAI · ChatGPT training', 'Allowed'],
  ['OAI-SearchBot', 'ChatGPT search', 'Allowed'],
  ['ClaudeBot', 'Anthropic · Claude', 'Allowed'],
  ['PerplexityBot', 'Perplexity', 'Blocked'],
  ['Google-Extended', 'Gemini & AI Overviews', 'Allowed'],
  ['Bingbot', 'Microsoft Copilot', 'Allowed'],
  ['CCBot', 'Common Crawl', 'Partial'],
];
const AEO_PG = [
  ['/therapy/anxiety', 82, 1, 'FAQ, MedicalWebPage', 5, 'Sep 2026', 'Add a 40-word summary at the top'],
  ['/conditions/uti', 78, 1, 'MedicalWebPage', 3, 'Aug 2026', 'Put pricing in a simple table'],
  ['/primary-care', 66, 1, 'None', 2, 'May 2026', 'Add FAQ markup'],
  ['/blog/sleep-anxiety', 44, 0, 'Article', 1, 'Mar 2023', 'Refresh — sources are 3 years old'],
  ['care.…/insurance', 31, 0, 'None', 0, 'Jan 2025', 'Rewrite as one direct answer per insurer'],
  ['/pricing', 0, 0, '—', 0, '—', 'Page missing — AI says “pricing unclear”'],
];
const AI_SRC = [
  ['reddit.com', 'Forum', 412, 'No', 'Answer real questions in r/therapy and r/ADHD'],
  ['healthline.com', 'Publisher', 356, 'Yes', 'Pitch an expert quote for more pages'],
  ['carewell.com', 'Competitor', 301, 'No', 'Out-publish their insurance hub'],
  ['nih.gov', 'Government', 214, 'No', 'Cite NIH research on clinical pages'],
  ['verywellmind.com', 'Publisher', 188, 'No', 'Pitch a Halcyon review'],
  ['halcyonhealth.com', 'You', 176, 'Yes', 'Keep pages fresh'],
  ['forbes.com', 'Publisher', 142, 'No', 'Get into “best online therapy” roundups'],
  ['youtube.com', 'Video', 97, 'No', 'Publish 60-second explainers'],
];
const LOCS = [
  ['Midtown Manhattan', '350 5th Ave, Suite 400, New York, NY 10118', '(212) 555-0142', 86],
  ['Brooklyn Heights', '75 Court St, Brooklyn, NY 11201', '(718) 555-0190', 72],
  ['Austin', '600 Congress Ave, Austin, TX 78701', '(512) 555-0117', 91],
  ['London', '10 Finsbury Sq, London EC2A 1AF', '+44 20 7946 0321', 64],
];
const DIRS = [
  ['Google Business Profile', 'Search engine', 'Accurate', '', 100],
  ['Apple Business Connect', 'Maps', 'Missing', 'Not listed on Apple Maps', 95],
  ['Bing Places', 'Search engine', 'Pending', 'Submitted Sep 28 · verifying', 90],
  ['Yelp', 'Reviews', 'Inconsistent', 'Phone shows (212) 555-0199', 93],
  ['Facebook', 'Social', 'Accurate', '', 96],
  ['Healthgrades', 'Healthcare', 'Inconsistent', 'Address is missing “Suite 400”', 84],
  ['Zocdoc', 'Healthcare', 'Accurate', '', 82],
  ['Vitals', 'Healthcare', 'Missing', 'No listing found', 71],
  ['WebMD Care', 'Healthcare', 'Accurate', '', 88],
  ['Yellow Pages', 'Directory', 'Inconsistent', 'Name shows “Halcyon Health Inc.”', 74],
  ['Foursquare', 'Maps', 'Duplicate', '2 listings for this location', 79],
  ['Data Axle', 'Aggregator', 'Accurate', '', 85],
  ['Neustar Localeze', 'Aggregator', 'Inconsistent', 'Old suite number', 80],
  ['Nextdoor', 'Hyperlocal', 'Missing', 'No listing found', 77],
  ['BBB', 'Directory', 'Accurate', '', 83],
  ['MapQuest', 'Maps', 'Duplicate', 'Duplicate with an old address', 70],
  ['Hotfrog', 'Directory', 'Missing', 'No listing found', 52],
  ['Manta', 'Directory', 'Accurate', '', 60],
];
const CAMPS0 = [
  { n: 'Midtown clean-up', loc: 'Midtown Manhattan', type: 'Clean-up', live: 9, sub: 3, tot: 14, s: 'In progress', own: 'JL', due: 'Oct 18' },
  { n: 'Healthcare directories', loc: 'All New York', type: 'Build', live: 12, sub: 6, tot: 24, s: 'In progress', own: 'SP', due: 'Oct 30' },
  { n: 'Aggregator push · Austin', loc: 'Austin', type: 'Aggregators', live: 4, sub: 0, tot: 4, s: 'Complete', own: 'MR', due: 'Sep 12' },
  { n: 'UK launch citations', loc: 'London', type: 'Build', live: 0, sub: 0, tot: 18, s: 'Draft', own: 'AK', due: 'Nov 15' },
];
const POSTS0 = [
  {
    t: 'Same-day therapy appointments now open in Brooklyn',
    type: 'Update',
    loc: 'Brooklyn Heights',
    when: 'Published Sep 26',
    s: 'Published',
    v: '2.4K views · 86 clicks',
  },
  { t: '$0 first visit for new Aetna members', type: 'Offer', loc: 'All locations', when: 'Oct 6 · 9:00am', s: 'Scheduled', v: '—' },
  { t: 'Free webinar: back-to-school anxiety', type: 'Event', loc: 'Midtown Manhattan', when: 'Oct 14 · 6:00pm', s: 'Scheduled', v: '—' },
  { t: 'Flu shots — walk in, no appointment', type: 'Update', loc: 'Austin', when: 'Draft', s: 'Draft', v: '—' },
];
const REVIEWS = [
  {
    id: 'v1',
    n: 'Danielle R.',
    r: 5,
    src: 'Google',
    loc: 'Midtown Manhattan',
    ago: '2h ago',
    t: 'Booked a therapist the same day and the session was genuinely helpful. The app is easy to use.',
    rep: false,
  },
  {
    id: 'v2',
    n: 'Marcus T.',
    r: 2,
    src: 'Google',
    loc: 'Brooklyn Heights',
    ago: 'Yesterday',
    t: 'Waited 3 weeks for a psychiatry appointment. Once I got in, the doctor was great, but the wait was frustrating.',
    rep: false,
  },
  {
    id: 'v3',
    n: 'Aisha K.',
    r: 4,
    src: 'Yelp',
    loc: 'Midtown Manhattan',
    ago: '2 days ago',
    t: 'Clear pricing and friendly staff. Insurance billing took a while to sort out.',
    rep: false,
  },
  {
    id: 'v5',
    n: 'Priyanka S.',
    r: 1,
    src: 'Google',
    loc: 'London',
    ago: '4 days ago',
    t: 'Couldn’t get through on the phone and my appointment was moved twice.',
    rep: false,
  },
  {
    id: 'v4',
    n: 'Tom W.',
    r: 5,
    src: 'Healthgrades',
    loc: 'Austin',
    ago: '3 days ago',
    t: 'Dr. Ruiz listened and explained everything. Prescription was at my pharmacy within the hour.',
    rep: true,
  },
  {
    id: 'v6',
    n: 'Leo M.',
    r: 5,
    src: 'Google',
    loc: 'Brooklyn Heights',
    ago: '5 days ago',
    t: 'Best telehealth experience I’ve had. Quick, kind, and covered by my insurance.',
    rep: true,
  },
];
const QNA = [
  [
    'Do you accept Medicaid?',
    '',
    '3 days ago',
    'Brooklyn Heights',
    'Yes — we accept New York Medicaid managed care plans, including Fidelis and Healthfirst. Check your plan when you book.',
  ],
  [
    'Can I see a therapist in Spanish?',
    'Yes — 14 of our therapists offer sessions in Spanish. Choose “Spanish” when you book.',
    '1 week ago',
    'Midtown Manhattan',
    '',
  ],
  [
    'Is there parking?',
    '',
    '2 weeks ago',
    'Austin',
    'There’s a public garage at 601 Brazos St, a 2-minute walk. Most visits are online, so you may not need to come in.',
  ],
];
const HOURS = [
  ['Mon', '8:00 – 20:00'],
  ['Tue', '8:00 – 20:00'],
  ['Wed', '8:00 – 20:00'],
  ['Thu', '8:00 – 20:00'],
  ['Fri', '8:00 – 18:00'],
  ['Sat', '9:00 – 14:00'],
  ['Sun', 'Closed'],
];
const ATTRS = [
  'Online appointments',
  'Accepts new patients',
  'Wheelchair accessible',
  'LGBTQ+ friendly',
  'Language: Spanish',
  'Women-led',
  'Free Wi-Fi',
  'Telehealth',
];
const RQ = [
  ['After-visit email · New York', 'Email', 1840, 61, 22, 212],
  ['SMS follow-up · Austin', 'SMS', 620, 78, 31, 88],
  ['Win-back · lapsed patients', 'Email', 940, 44, 9, 31],
];
const BL = [
  ['fastcompany.com', '/2026/09/online-therapy-that-works', 'online therapy that works', '/therapy/anxiety', 86, 'Follow', 'Sep 24', 'New'],
  ['statnews.com', '/2026/09/19/halcyon-series-c', 'Halcyon Health', '/press/series-c', 84, 'Follow', 'Sep 19', 'New'],
  ['healthline.com', '/health/telehealth-guide', 'telehealth services', '/', 91, 'Follow', 'Mar 2', 'Live'],
  ['reddit.com', '/r/ADHD/comments/…', 'halcyon', '/psychiatry/adult-adhd', 91, 'Nofollow', 'Sep 8', 'Live'],
  ['thepennyhoarder.com', '/save-money/cheap-online-doctor', 'cheap online doctor', '/pricing', 71, 'Follow', 'Sep 12', 'Live'],
  ['nerdwallet.com', '/article/health/telehealth-costs', 'Halcyon Health', '/pricing', 92, 'Nofollow', 'Aug 2', 'Live'],
  ['verywellmind.com', '/best-online-therapy', 'Halcyon', '/therapy', 88, 'Follow', 'Jun 18', 'Live'],
  ['healthgrades.com', '/providers/halcyon', 'Halcyon Health', '/providers', 83, 'Follow', 'Jan 4', 'Lost'],
  ['techcrunch.com', '/2025/halcyon-raises', 'Halcyon', '/about', 93, 'Follow', 'Feb 2025', 'Lost'],
  ['medium.com', '/@drlena/sleep-and-anxiety', 'sleep anxiety', '/blog/sleep-anxiety', 75, 'Nofollow', 'Sep 15', 'Lost'],
  ['casino-bonus-24.xyz', '/links/page-41', 'best online casino', '/', 3, 'Follow', 'Jul 14', 'Toxic'],
  ['seo-links-pro.ru', '/dir/health', 'click here', '/', 2, 'Follow', 'Jul 15', 'Toxic'],
];
const RD = [
  ['healthline.com', 91, 14, 100, 'Mar 2024', 'Publisher'],
  ['nerdwallet.com', 92, 3, 33, 'Aug 2026', 'Publisher'],
  ['psychologytoday.com', 90, 6, 50, '2024', 'Directory'],
  ['verywellmind.com', 88, 5, 80, 'Jun 2026', 'Publisher'],
  ['fastcompany.com', 86, 1, 100, 'Sep 2026', 'News'],
  ['statnews.com', 84, 2, 100, 'Sep 2026', 'News'],
  ['reddit.com', 91, 28, 0, '2023', 'Forum'],
  ['thepennyhoarder.com', 71, 2, 100, 'Sep 2026', 'Blog'],
];
const PROS0 = [
  { d: 'nerdwallet.com', c: 'Jamie Fox · Health editor', a: 92, st: 1, last: 'Sent Sep 30', camp: 0 },
  { d: 'health.usnews.com', c: 'Rae Kim · Senior writer', a: 91, st: 2, last: 'Replied today', camp: 0 },
  { d: 'verywellmind.com', c: 'Sam Ortiz · Reviews lead', a: 88, st: 3, last: 'Asked for a demo account', camp: 0 },
  { d: 'goodrx.com', c: 'Editorial team', a: 87, st: 0, last: 'Found Sep 29', camp: 0 },
  { d: 'forbes.com', c: 'Health desk', a: 94, st: 0, last: 'Found Sep 29', camp: 1 },
  { d: 'thepennyhoarder.com', c: 'Lee Park', a: 71, st: 4, last: 'Link live Sep 12', camp: 1 },
  { d: 'mindbodygreen.com', c: 'Partnerships', a: 82, st: 2, last: 'Interested — wants stats', camp: 1 },
  { d: 'psychcentral.com', c: 'Dana Wu · Editor', a: 85, st: 1, last: 'Follow-up due Oct 4', camp: 2 },
];
const OUT_CAMPS = ['Insurance hub links', 'Telehealth cost report', 'Broken link building'];
const MON = [
  ['nerdwallet.com/…/telehealth-costs', '/pricing', 'Halcyon Health', 'Live', '2h ago', ''],
  ['thepennyhoarder.com/…/cheap-online-doctor', '/pricing', 'cheap online doctor', 'Live', '2h ago', ''],
  ['verywellmind.com/best-online-therapy', '/therapy', 'Halcyon', 'Changed', 'Yesterday', 'Switched to nofollow'],
  ['healthgrades.com/providers/halcyon', '/providers', 'Halcyon Health', 'Removed', 'Sep 22', 'Their page was deleted'],
  ['fastcompany.com/…/online-therapy', '/therapy/anxiety', 'online therapy that works', 'Live', '2h ago', ''],
];
const TOX = [
  ['casino-bonus-24.xyz', 96, 'Casino anchors · link farm', 14],
  ['seo-links-pro.ru', 91, 'Paid link directory', 9],
  ['best-pills-online.top', 88, 'Pharma spam', 6],
  ['free-backlinks.click', 84, 'Auto-generated pages', 22],
  ['article-spinner.net', 79, 'Spun content', 4],
  ['linkwheel-host.info', 73, 'Private blog network', 11],
  ['wp-comments-bot.biz', 68, 'Comment spam', 31],
];
const RP_KV = {
  month: [
    ['34.2%', '▲ 3.1 pts', '▲ 9.8 pts'],
    ['412K', '▲ 8%', '▲ 31%'],
    ['3,820', '▲ 11%', '▲ 42%'],
    ['1,284', '▲ 62', '▲ 318'],
    ['22%', '▲ 1 pt', '▲ 8 pts'],
    ['3,140', '▲ 8%', '▲ 26%'],
    ['4.6', '▲ 0.1', '▲ 0.3'],
    ['38', '▲ 12', '▲ 21'],
  ],
  quarter: [
    ['34.2%', '▲ 3.1 pts', '▲ 9.8 pts'],
    ['1.18M', '▲ 14%', '▲ 33%'],
    ['10.9K', '▲ 17%', '▲ 45%'],
    ['1,284', '▲ 212', '▲ 318'],
    ['22%', '▲ 4 pts', '▲ 8 pts'],
    ['9,020', '▲ 11%', '▲ 24%'],
    ['4.6', '▲ 0.1', '▲ 0.3'],
    ['102', '▲ 29', '▲ 48'],
  ],
  ytd: [
    ['34.2%', '▲ 8.1 pts', '▲ 9.8 pts'],
    ['3.21M', '▲ 27%', '▲ 29%'],
    ['29.4K', '▲ 36%', '▲ 39%'],
    ['1,284', '▲ 401', '▲ 318'],
    ['22%', '▲ 7 pts', '▲ 8 pts'],
    ['24.8K', '▲ 19%', '▲ 22%'],
    ['4.6', '▲ 0.2', '▲ 0.3'],
    ['281', '▲ 77', '▲ 90'],
  ],
  custom: [
    ['33.9%', '▲ 2.4 pts', '▲ 9.1 pts'],
    ['640K', '▲ 9%', '▲ 30%'],
    ['5,910', '▲ 12%', '▲ 40%'],
    ['1,284', '▲ 88', '▲ 318'],
    ['22%', '▲ 2 pts', '▲ 8 pts'],
    ['4,880', '▲ 8%', '▲ 25%'],
    ['4.6', '▲ 0.1', '▲ 0.3'],
    ['57', '▲ 15', '▲ 30'],
  ],
};
const RP_NARR = {
  quarter:
    'Q3 was the strongest quarter yet. Visibility rose 3.1 points to 34.2% and visits from search grew 14% to 1.18M. The therapy refresh in August drove most of the gain; a release on Sep 21 caused a short dip on the care site, now being fixed. AI assistants mention Halcyon in 22% of answers, up 4 points, and Google calls rose 11%.',
  ytd: 'Since January, visits from search are up 27% to 3.21M and conversions up 36%. Halcyon closed most of the gap to Carewell (12 points down to 1.4). The biggest remaining opportunity is insurance content, where Carewell still wins both search and AI answers.',
  custom: 'For the selected period, visibility averaged 33.9% and visits from search grew 9% against the previous period.',
};
const DB_K = [
  ['Sessions', '186K', '▲ 9%', 'GA4', 'var(--c2)'],
  ['Conversions', '3,820', '▲ 11%', 'GA4', 'var(--c2)'],
  ['Revenue', '$412K', '▲ 14%', 'GA4', 'var(--c2)'],
  ['Search clicks', '148K', '▲ 7%', 'Search Console', 'var(--c1)'],
  ['Impressions', '6.2M', '▲ 12%', 'Search Console', 'var(--c1)'],
  ['Avg position', '17.4', '▲ 2.3', 'Search Console', 'var(--c1)'],
  ['Profile views', '48.2K', '▲ 12%', 'Business Profile', 'var(--c3)'],
  ['Calls', '3,140', '▲ 8%', 'Business Profile', 'var(--c3)'],
  ['Average rating', '4.6', '▲ 0.1', 'Reviews', 'var(--c4)'],
  ['New reviews', '212', '▲ 18%', 'Reviews', 'var(--c4)'],
  ['Citation consistency', '86', '▲ 4', 'Citations', 'var(--c5)'],
  ['AI share of voice', '22%', '▲ 5 pts', 'AI answers', 'var(--c6)'],
];
const DB_SRC = [
  ['Google Analytics 4', 'Synced 8 min ago', 1],
  ['Search Console', 'Synced 12 min ago', 1],
  ['Business Profile', '6 listings · 5 min ago', 1],
  ['Reviews', 'Google, Yelp, Healthgrades', 1],
  ['Citations', '18 directories', 1],
  ['Google Ads', 'Not connected', 0],
];
const DB_Q = [
  ['online therapy for anxiety', '8,420', '121K', '7.0%', '12.4'],
  ['halcyon health', '6,910', '18K', '38.4%', '1.1'],
  ['uti treatment online', '4,880', '96K', '5.1%', '6.2'],
  ['virtual primary care', '3,140', '52K', '6.0%', '8.1'],
  ['online prescription refill', '2,260', '88K', '2.6%', '11.3'],
];
const DB_C = [
  ['Midtown citation clean-up', 'Citations', 'var(--c5)', 64, 'In progress', 'JL', 'Yelp correction pending'],
  ['Insurance hub outreach', 'Link building', 'var(--c1)', 45, 'In progress', 'MR', '3 replies to follow up'],
  ['After-visit review requests · NY', 'Reviews', 'var(--c4)', 72, 'In progress', 'SP', '212 new reviews so far'],
  ['October content sprint', 'Content', 'var(--c2)', 30, 'In progress', 'JL', '2 of 6 pieces drafted'],
  ['Care-site canonical fix', 'Technical', 'var(--c3)', 90, 'In progress', 'Dev', 'Deploying today'],
  ['UK launch citations', 'Citations', 'var(--c5)', 0, 'Draft', 'AK', 'Starts Nov 1'],
];
const DB_E = [
  ['Sep 29', 'Campaigns', 'Review requests passed 200 new reviews', 'After-visit emails · New York'],
  ['Sep 26', 'Reviews', 'Rating in Brooklyn up to 4.4', 'Replies sent to 18 older reviews'],
  ['Sep 22', 'Site changes', 'Care-site release', 'Canonical tags changed on 1,240 pages'],
  ['Sep 18', 'Google updates', 'Google core update rolled out', 'Health sites volatile for about 10 days'],
  ['Sep 12', 'Campaigns', 'Outreach win: thepennyhoarder.com', 'New link to /pricing'],
  ['Sep 9', 'Competitors', 'Carewell launched an insurance hub', '41 pages · now cited in AI answers'],
  ['Aug 28', 'Site changes', 'Therapy pages refreshed', '212 keywords reached page one'],
];
const GBL0 = [
  { n: 'Halcyon Health — Midtown', type: 'Clinic', loc: 'Midtown Manhattan', s: 'Verified', r: 4.7, rev: 812, h: 92 },
  { n: 'Halcyon Psychiatry — Midtown', type: 'Department', loc: 'Midtown Manhattan', s: 'Verified', r: 4.5, rev: 211, h: 84 },
  { n: 'Dr. Ana Ruiz, MD', type: 'Practitioner', loc: 'Midtown Manhattan', s: 'Verified', r: 4.9, rev: 96, h: 88 },
  { n: 'Halcyon Health — Brooklyn Heights', type: 'Clinic', loc: 'Brooklyn Heights', s: 'Verified', r: 4.4, rev: 344, h: 78 },
  { n: 'Halcyon Health — Austin', type: 'Clinic', loc: 'Austin', s: 'Verified', r: 4.8, rev: 290, h: 95 },
  { n: 'Halcyon Health — London', type: 'Clinic', loc: 'London', s: 'Pending verification', r: 4.1, rev: 121, h: 70 },
];
const GBL_FOUND = [
  ['Halcyon Urgent Care — Midtown', 'Department', '350 5th Ave, New York, NY'],
  ['Dr. Lee Chen, DO', 'Practitioner', '75 Court St, Brooklyn, NY'],
  ['Halcyon Health — Jersey City', 'Clinic', '30 Montgomery St, Jersey City, NJ'],
];
const AR0 = [
  { n: 'Thank 5-star reviews', stars: [5], kw: '', src: 'All platforms', act: 'Post automatically', tone: 'Warm', delay: '2 hours', on: true, cnt: 118 },
  {
    n: '4 stars: thank and invite back',
    stars: [4],
    kw: '',
    src: 'Google, Yelp',
    act: 'Post automatically',
    tone: 'Warm',
    delay: '4 hours',
    on: true,
    cnt: 41,
  },
  {
    n: 'Mentions waiting or appointments',
    stars: [1, 2, 3],
    kw: 'wait, appointment',
    src: 'All platforms',
    act: 'Draft for approval',
    tone: 'Formal',
    delay: 'Immediately',
    on: true,
    cnt: 12,
  },
  {
    n: '1–2 stars: alert the care team',
    stars: [1, 2],
    kw: '',
    src: 'All platforms',
    act: 'Alert + draft for approval',
    tone: 'Formal',
    delay: 'Immediately',
    on: true,
    cnt: 7,
  },
  {
    n: 'Healthgrades reviews',
    stars: [1, 2, 3, 4, 5],
    kw: '',
    src: 'Healthgrades',
    act: 'Draft for approval',
    tone: 'Brief',
    delay: 'Next business morning',
    on: false,
    cnt: 0,
  },
];
const WR_T = [
  ['Does insurance cover online therapy?', 'is online therapy covered by insurance', '12.1K', 39, 'Researching', 'Carewell wins 41 AI answers here'],
  ['How to get an ADHD diagnosis as an adult', 'how to get adhd diagnosis as adult', '40.5K', 47, 'Researching', 'No page yet'],
  ['Telehealth psychiatrist in New York', 'telehealth psychiatrist near me', '22.2K', 54, 'Ready to book', 'You rank #23'],
  ['GLP-1 prescriptions online: cost and safety', 'glp-1 prescription online', '33.1K', 61, 'Ready to compare', 'Topic coverage 9%'],
  ['Same-day doctor appointments online', 'same day doctor appointment online', '9.9K', 44, 'Ready to book', 'No page yet'],
  ['Online therapy vs in-person', 'telehealth vs in person visit', '6.6K', 33, 'Researching', 'AI answers cite Healthline'],
];
const WR_ANG = [
  ['The insurer-by-insurer guide', 'Plan-level coverage and copays for 40+ insurers — the gap no competitor fills.', 'Best for AI answers'],
  ['The 5-minute explainer', 'A plain answer first, then the three things to check on your plan.', 'Best for quick wins'],
  ['The cost story', 'What a session really costs with and without insurance, with a calculator.', 'Best for conversions'],
];
const WR_OUT = [
  ['The short answer', 150],
  ['Which insurers cover it — and how', 450],
  ['What to check on your plan', 300],
  ['What it costs without insurance', 250],
  ['Using HSA or FSA funds', 150],
  ['Frequently asked questions', 300],
  ['Sources', 50],
];
const WR_TXT = [
  'Yes — most major US insurers cover online therapy the same way they cover in-person sessions. Whether you pay $0 or $40 depends on your plan and whether the therapist is in network.',
  'Aetna, Cigna and UnitedHealthcare cover telehealth behavioral health on nearly all commercial plans. Medicaid coverage varies by state; in New York, managed care plans including Fidelis and Healthfirst cover it.',
  'Look for “telehealth” or “virtual behavioral health” in your benefits summary, confirm your in-network copay, and check whether your plan needs a referral first.',
  'Without insurance, a 50-minute session at Halcyon costs $89. That is in line with the national average of $80–$120 for licensed therapists.',
  'Therapy is an eligible medical expense, so you can pay with HSA or FSA funds — including for online sessions.',
  'Is Halcyon in network with Aetna? Yes. Do I need a referral? Usually not. Can I switch therapists? Any time, at no cost.',
  'CMS telehealth coverage, 2026 · APA telepsychology guidelines, 2025 · KFF Employer Health Benefits Survey, 2025.',
];
const AIP = [
  ['seofied', 'Seofied AI', 'Built in · no key needed', 'Included', 1],
  ['claude', 'Anthropic Claude', 'Claude Opus · Claude Sonnet', 'sk-ant-••••3f9a', 1],
  ['openai', 'OpenAI', 'Latest GPT models', 'sk-••••a12c', 1],
  ['perplexity', 'Perplexity', 'Sonar · answers with live citations', 'pplx-••••77d0', 1],
  ['gemini', 'Google Gemini', 'Gemini Pro · Gemini Flash', '', 0],
  ['azure', 'Azure OpenAI', 'Your Azure tenant · data stays in-region', '', 0],
  ['bedrock', 'AWS Bedrock', 'Claude, Llama and Mistral in your AWS account', '', 0],
  ['mistral', 'Mistral', 'Mistral Large', '', 0],
];
const AIP_SPEND = { seofied: 'Included', claude: '$412', openai: '$186', perplexity: '$94', gemini: '—', azure: '—', bedrock: '—', mistral: '—' };
const AIP_JOBS = [
  ['copilot', 'Copilot chat', 'claude'],
  ['research', 'Deep research', 'perplexity'],
  ['writing', 'Content drafting', 'claude'],
  ['replies', 'Review replies', 'openai'],
  ['narratives', 'Report narratives', 'claude'],
  ['agents', 'Agents', 'seofied'],
];
const AN_M = {
  ga4: [
    ['Sessions', 42, 'K'],
    ['Users', 31, 'K'],
    ['Conversions', 0.9, 'K'],
    ['Revenue', 98, 'K $'],
    ['Engagement rate', 61, '%'],
  ],
  gsc: [
    ['Clicks', 34, 'K'],
    ['Impressions', 1420, 'K'],
    ['CTR', 2.4, '%'],
    ['Avg position', 17.4, ''],
  ],
};
const AN_B = {
  ga4: {
    Channel: [
      ['Organic search', '148K', '2,410', '5.1%', '▲ 9%'],
      ['Direct', '21K', '610', '4.8%', '▲ 2%'],
      ['Paid search', '9K', '420', '6.2%', '▼ 4%'],
      ['Referral', '5K', '180', '3.9%', '▲ 11%'],
      ['Social', '3K', '40', '1.6%', '▲ 1%'],
    ],
    'Landing page': [
      ['/therapy/anxiety', '48K', '1,010', '4.1%', '▲ 12%'],
      ['/conditions/uti', '39K', '1,320', '6.8%', '▲ 4%'],
      ['/primary-care', '27K', '540', '3.2%', '▲ 6%'],
      ['/prescriptions/refill', '23K', '480', '3.9%', '▼ 9%'],
      ['/blog/sleep-anxiety', '9K', '30', '0.4%', '▼ 22%'],
    ],
    Device: [
      ['Mobile', '121K', '2,180', '3.8%', '▲ 11%'],
      ['Desktop', '58K', '1,490', '5.4%', '▲ 5%'],
      ['Tablet', '7K', '150', '2.9%', '▼ 2%'],
    ],
    Country: [
      ['United States', '164K', '3,480', '4.4%', '▲ 9%'],
      ['United Kingdom', '17K', '290', '3.1%', '▲ 14%'],
      ['Canada', '3K', '40', '2.0%', '▲ 3%'],
    ],
  },
  gsc: {
    Query: DB_Q.map((q) => [q[0], q[1], q[2], q[3], q[4]]),
    Page: [
      ['/therapy/anxiety', '14.2K', '188K', '7.6%', '9.8'],
      ['/conditions/uti', '11.9K', '142K', '8.4%', '5.1'],
      ['/primary-care', '7.1K', '96K', '7.4%', '8.2'],
      ['care.…/psychiatry', '3.0K', '71K', '4.2%', '19.6'],
    ],
    Device: [
      ['Mobile', '96K', '4.1M', '2.3%', '17.9'],
      ['Desktop', '49K', '1.9M', '2.6%', '16.4'],
    ],
    Country: [
      ['United States', '131K', '5.3M', '2.5%', '16.8'],
      ['United Kingdom', '14K', '760K', '1.8%', '21.2'],
    ],
  },
};

// Onboarding and settings reference lists from the prototype.
const OB_SITES = [
  ['halcyonhealth.com', 'Main site'],
  ['care.halcyonhealth.com', 'Patient portal'],
  ['halcyon.co.uk', 'UK site'],
  ['blog.halcyonhealth.com', 'Blog'],
];
const MARKETS = ['United States', 'United Kingdom', 'Canada', 'Australia'];
const COMPS = [
  ['carewell.com', '64%'],
  ['mendly.com', '58%'],
  ['vitapath.org', '51%'],
  ['brightlinecare.com', '47%'],
  ['healthline.com', '39%'],
  ['medivista.com', '33%'],
];
const TOPICS = [
  ['Mental health', 380],
  ['Prescriptions', 240],
  ['Primary care', 310],
  ['Insurance & cost', 190],
  ['Weight management', 270],
  ['Women’s health', 220],
  ['Urgent care', 170],
];
const INTEG = [
  ['Google Search Console', 'Real clicks, queries and indexing'],
  ['Google Analytics 4', 'Conversions and revenue per page'],
  ['Slack', 'Alerts and a Monday digest'],
  ['Jira', 'Send fixes straight to developers'],
];
const INTEG_CAT = [
  [
    'Search & analytics',
    [
      ['Google Search Console', 'Queries, clicks, indexing', 1],
      ['Google Analytics 4', 'Conversions and revenue', 1],
      ['Bing Webmaster Tools', 'Bing queries and crawl data', 0],
      ['Adobe Analytics', 'Enterprise web analytics', 0],
    ],
  ],
  [
    'Advertising',
    [
      ['Google Ads', 'Real spend and paid keywords', 0],
      ['Microsoft Ads', 'Bing paid search', 0],
      ['Meta Ads', 'Social ad spend', 0],
    ],
  ],
  [
    'Local',
    [
      ['Google Business Profile', 'Listings, reviews, local posts', 0],
      ['Apple Business Connect', 'Apple Maps listings', 0],
      ['Yelp', 'Reviews and listings', 0],
    ],
  ],
  [
    'Websites & CMS',
    [
      ['WordPress', 'Publish drafts, fix on-page issues', 0],
      ['Webflow', 'Publish drafts', 0],
      ['Contentful', 'Headless CMS publishing', 0],
      ['Shopify', 'Product and collection pages', 0],
    ],
  ],
  [
    'Data & BI',
    [
      ['BigQuery', 'Daily raw data export', 1],
      ['Snowflake', 'Warehouse export', 0],
      ['Looker Studio', 'Live dashboards', 0],
      ['Power BI', 'Dashboards', 0],
      ['Tableau', 'Dashboards', 0],
    ],
  ],
  [
    'Work & alerts',
    [
      ['Slack', 'Alerts and digests', 1],
      ['Jira', 'Fix tickets', 1],
      ['Microsoft Teams', 'Alerts and digests', 0],
      ['Asana', 'Tasks', 0],
      ['Linear', 'Tasks', 0],
    ],
  ],
  [
    'CRM',
    [
      ['HubSpot', 'Leads from organic search', 0],
      ['Salesforce', 'Pipeline from organic search', 0],
    ],
  ],
];

export const DEMO_CLIENT_ROWS = CLIENTS;
export const DEMO_REFERENCE_DATA = { OB_SITES, MARKETS, COMPS, TOPICS, INTEG, INTEG_CAT, OUT_CAMPS };

export const DEMO_WORKSPACE_DATA = {
  MEMBERS,
  USAGE,
  INVOICES,
  INTEG2,
  KEYS0,
  AUDIT_LOG,
  QUOTAS,
  CA,
  AIP,
  AIP_SPEND,
  AIP_JOBS,
};

export const DEMO_CLIENT_DATA = {
  CANNED,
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
  AN_M,
  AN_B,
};
