export type Severity = "high" | "medium" | "low";
export interface Clause { id:number; text:string; category:string; icon:string; severity:Severity; score:number; flags:string[]; plain:string; tip:string; }
export interface Report {
  score:number; verdict:string; words:number; sentences:number; readingMinutes:number; readability:number; readabilityLabel:string;
  clauses:Clause[]; counts:Record<string,number>; money:string[]; dates:string[]; durations:string[]; percents:string[];
  missing:{label:string;why:string}[]; present:string[]; summary:string[]; questions:string[];
}
const CATS:{name:string;icon:string;keys:string[];plain:string;tip:string}[]=[
 {name:"Auto-renewal",icon:"🔁",keys:["auto-renew","automatically renew","automatic renewal","renews automatically","evergreen"],plain:"This can renew by itself — you may keep paying unless you cancel in time.",tip:"Ask for a reminder before renewal and a shorter cancellation window."},
 {name:"Termination",icon:"🚪",keys:["terminate","termination","cancel this agreement","end this agreement","suspend your account"],plain:"This explains how the deal can be ended — check who can end it and how much notice you get.",tip:"Ask for written notice and time to export your data / finish paid work."},
 {name:"Liability",icon:"⚖️",keys:["liability","liable","damages","not responsible","no responsibility","as is","as-is","without warranty","disclaims"],plain:"This limits who pays if something goes wrong. One-sided limits can leave you carrying the loss.",tip:"Ask for a fair liability cap for both sides, not just one."},
 {name:"Intellectual Property",icon:"💡",keys:["intellectual property","copyright","ownership","you grant","license to use","work product","moral rights","perpetual license"],plain:"This decides who owns the work and what rights you give away.",tip:"Make sure you keep ownership of your own work and only license what is needed."},
 {name:"Payment & Fees",icon:"💳",keys:["payment","invoice","fee","fees","charge","billing","refund","late fee","interest","price may change","fees may change"],plain:"Money terms — check when you pay, extra fees, refunds and price changes.",tip:"Ask for fixed pricing during the term and a clear refund policy."},
 {name:"Confidentiality",icon:"🔒",keys:["confidential","non-disclosure","nda","trade secret","proprietary information"],plain:"Secret information must be protected — check what counts and for how long.",tip:"Ask that confidentiality ends after a reasonable period, e.g. 2 years."},
 {name:"Disputes & Law",icon:"🏛️",keys:["arbitration","jurisdiction","governing law","court","waive","class action","jury trial","legal proceedings"],plain:"This decides where and how fights are settled — it can be expensive or far away.",tip:"Ask for disputes in your own city/country and keep your right to go to court."},
 {name:"Non-compete",icon:"🚧",keys:["non-compete","non compete","shall not compete","compete with","solicit","exclusivity","exclusive","non-solicit","not solicit"],plain:"This can stop you working for others or taking other clients.",tip:"Narrow it: shorter time, smaller area, and only direct competitors."},
 {name:"Data & Privacy",icon:"🗄️",keys:["personal data","your data","collect","cookies","privacy","share your","third parties","sell your"],plain:"This covers your data — what is collected, shared or sold.",tip:"Ask what data is shared, with whom, and how you can delete it."},
 {name:"Indemnity",icon:"🛡️",keys:["indemnify","indemnification","hold harmless","defend against","legal costs"],plain:"You may have to pay the other side's legal costs and losses.",tip:"Make indemnity mutual and limited to your own mistakes."},
 {name:"Changes to Terms",icon:"✏️",keys:["we may change","may modify","change these terms","may change","reserve the right to change","update these terms","change at any time","sole discretion"],plain:"The other side can change the rules — sometimes without telling you.",tip:"Ask for advance notice and the right to leave if terms get worse."},
 {name:"Deadlines & Notice",icon:"⏰",keys:["notice period","days' notice","days notice","within","deadline","business days","calendar days"],plain:"A time limit or notice period hides here — missing it can cost you.",tip:"Put every deadline in your calendar with a reminder."},
];
const DANGER:{k:string;w:number;flag:string}[]=[
 {k:"unlimited",w:22,flag:"“Unlimited” exposure"},{k:"sole discretion",w:18,flag:"One side decides alone"},{k:"without notice",w:18,flag:"No notice needed"},{k:"without prior notice",w:18,flag:"No notice needed"},
 {k:"irrevocable",w:16,flag:"Cannot be taken back"},{k:"perpetual",w:14,flag:"Lasts forever"},{k:"waive",w:16,flag:"You give up a right"},{k:"waiver",w:14,flag:"You give up a right"},
 {k:"at any time",w:10,flag:"Can happen any time"},{k:"for any reason",w:14,flag:"No reason needed"},{k:"non-refundable",w:16,flag:"No refund"},{k:"no refund",w:16,flag:"No refund"},
 {k:"automatically",w:8,flag:"Happens automatically"},{k:"you agree to pay",w:10,flag:"You must pay"},{k:"late fee",w:10,flag:"Late fee"},{k:"penalty",w:12,flag:"Penalty clause"},
 {k:"exclusive",w:10,flag:"Exclusivity"},{k:"worldwide",w:8,flag:"Worldwide scope"},{k:"royalty-free",w:12,flag:"Royalty-free use of your work"},{k:"as is",w:10,flag:"No warranty (“as is”)"},
 {k:"not liable",w:12,flag:"Other side not liable"},{k:"no liability",w:12,flag:"Other side not liable"},{k:"indemnify",w:12,flag:"You cover their losses"},
 {k:"binding arbitration",w:14,flag:"Forced arbitration"},{k:"class action",w:12,flag:"Class-action waiver"},{k:"may change",w:8,flag:"Terms can change"},{k:"immediately",w:6,flag:"Immediate effect"},
];
const PROTECTIONS:{label:string;keys:string[];why:string}[]=[
 {label:"Termination notice period",keys:["days' notice","days notice","notice period","written notice"],why:"Without it, the deal can end overnight."},
 {label:"Liability cap",keys:["liability shall not exceed","cap","maximum liability","limited to the amount"],why:"Without a cap, your possible loss is open-ended."},
 {label:"Payment schedule",keys:["within 30 days","net 30","payment terms","payable within","invoice due"],why:"Unclear payment timing means late money."},
 {label:"IP ownership for you",keys:["you retain","you own","ownership remains","your intellectual property"],why:"Your work could end up owned by the other side."},
 {label:"Confidentiality duty",keys:["confidential"],why:"Your private information may not be protected."},
 {label:"Refund policy",keys:["refund"],why:"You may have no way to get money back."},
 {label:"Dispute process",keys:["arbitration","mediation","governing law","jurisdiction"],why:"No agreed process makes disputes messy and costly."},
 {label:"Data deletion / export",keys:["delete your data","export your data","data deletion","return your data"],why:"Your data could be locked in or kept forever."},
];
export function splitClauses(text:string):string[]{
  const clean=text.replace(/\r/g,"").replace(/\n{2,}/g,"\n");
  const parts:string[]=[];
  for(const line of clean.split("\n")){
    const t=line.trim(); if(!t) continue;
    // split long lines into sentences, keep numbered headings with next sentence
    const sents=t.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g)||[t];
    for(const s of sents){ const x=s.trim(); if(x.length>12) parts.push(x); }
  }
  return parts.slice(0,400);
}
function syllables(w:string){ w=w.toLowerCase().replace(/[^a-z]/g,""); if(!w) return 0; const m=w.match(/[aeiouy]+/g); let n=m?m.length:1; if(w.endsWith("e")&&n>1)n--; return Math.max(1,n); }
export function analyze(text:string):Report|null{
  const raw=text.trim(); if(raw.length<80) return null;
  const sentences=splitClauses(raw);
  const words=raw.split(/\s+/).filter(Boolean);
  const clauses:Clause[]=[]; const counts:Record<string,number>={};
  sentences.forEach((s,i)=>{
    const low=" "+s.toLowerCase()+" ";
    let best:typeof CATS[0]|null=null; let bestHits=0;
    for(const c of CATS){ const hits=c.keys.filter(k=>low.includes(k)).length; if(hits>bestHits){bestHits=hits;best=c;} }
    const flags:string[]=[]; let score=0;
    for(const d of DANGER){ if(low.includes(d.k)){ score+=d.w; if(!flags.includes(d.flag))flags.push(d.flag);} }
    if(!best && score===0) return;
    if(best){ score+=8+bestHits*3; counts[best.name]=(counts[best.name]||0)+1; }
    score=Math.min(100,score);
    const severity:Severity=score>=34?"high":score>=18?"medium":"low";
    clauses.push({id:i,text:s,category:best?best.name:"General risk",icon:best?best.icon:"⚠️",severity,score,flags,
      plain:best?best.plain:"Strong wording here — read this line carefully before signing.",tip:best?best.tip:"Ask what this means in practice, in writing."});
  });
  clauses.sort((a,b)=>b.score-a.score);
  const high=clauses.filter(c=>c.severity==="high").length, med=clauses.filter(c=>c.severity==="medium").length;
  const missing=PROTECTIONS.filter(p=>!p.keys.some(k=>raw.toLowerCase().includes(k)));
  const present=PROTECTIONS.filter(p=>p.keys.some(k=>raw.toLowerCase().includes(k))).map(p=>p.label);
  let score=Math.round(Math.min(96, 8 + high*7.5 + med*3 + missing.length*2 + (clauses.length? clauses.slice(0,5).reduce((a,c)=>a+c.score,0)/5*0.32:0)));
  if(clauses.length===0) score=8;
  const verdict=score>=65?"High risk — negotiate before signing":score>=40?"Medium risk — read the flagged clauses":score>=20?"Low–medium risk — a few things to check":"Looks fairly balanced";
  const uniq=(a:string[])=>[...new Set(a.map(x=>x.trim()))].slice(0,14);
  const money=uniq(raw.match(/(?:\$|€|£|Rs\.?|PKR|USD|EUR)\s?[\d,]+(?:\.\d+)?(?:\s?(?:million|thousand|k))?/gi)||[]);
  const dates=uniq(raw.match(/\b(?:\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{4}-\d{2}-\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4})\b/gi)||[]);
  const durations=uniq(raw.match(/\b\d+\s?(?:business\s|calendar\s)?(?:days?|weeks?|months?|years?)\b/gi)||[]);
  const percents=uniq(raw.match(/\b\d+(?:\.\d+)?\s?%/g)||[]);
  const syl=words.reduce((a,w)=>a+syllables(w),0);
  const readability=Math.max(0,Math.min(100,Math.round(206.835-1.015*(words.length/Math.max(1,sentences.length))-84.6*(syl/Math.max(1,words.length)))));
  const readabilityLabel=readability>=70?"Easy to read":readability>=50?"Fairly hard — typical contract":readability>=30?"Hard — dense legal language":"Very hard — lawyer-level density";
  const summary:string[]=[];
  summary.push(`We scanned ${words.length.toLocaleString()} words and flagged ${clauses.length} clause${clauses.length===1?"":"s"} worth your attention (${high} high-risk, ${med} medium).`);
  const topCats=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>k);
  if(topCats.length) summary.push(`Most of the risk sits in: ${topCats.join(", ")}.`);
  if(money.length) summary.push(`Money mentioned: ${money.slice(0,5).join(", ")}${percents.length?` · percentages: ${percents.slice(0,4).join(", ")}`:""}.`);
  if(durations.length) summary.push(`Time limits to calendar: ${durations.slice(0,6).join(", ")}.`);
  if(missing.length) summary.push(`Missing protections: ${missing.map(m=>m.label.toLowerCase()).join(", ")}.`);
  const questions:string[]=[];
  for(const c of clauses.filter(x=>x.severity==="high").slice(0,4)) questions.push(`About “${c.category}”: ${c.tip}`);
  for(const m of missing.slice(0,3)) questions.push(`Can we add ${m.label.toLowerCase()}? ${m.why}`);
  if(!questions.length) questions.push("Can you confirm the total cost, cancellation process and renewal date in writing?");
  return {score,verdict,words:words.length,sentences:sentences.length,readingMinutes:Math.max(1,Math.round(words.length/180)),readability,readabilityLabel,
    clauses,counts,money,dates,durations,percents,missing:missing.map(m=>({label:m.label,why:m.why})),present,summary,questions:[...new Set(questions)].slice(0,7)};
}
export const SAMPLES:{name:string;title:string;text:string}[]=[
 {name:"Freelance contract",title:"Freelance Web Development Agreement",text:`FREELANCE SERVICES AGREEMENT
This agreement is between the Client and the Contractor for website development services. The total fee is $2,500, payable within 30 days of each invoice. A late fee of 5% per month applies to overdue amounts, and all payments are non-refundable.
The Contractor grants the Client a perpetual, irrevocable, worldwide, royalty-free license to use all work product, including pre-existing tools and code libraries. All intellectual property created during the project becomes the sole property of the Client.
The Client may terminate this agreement at any time, for any reason, without notice, and without payment for work in progress. The Contractor shall not compete with the Client or solicit its customers for 24 months after termination, anywhere in the world.
The Contractor agrees to indemnify and hold harmless the Client against any and all claims, damages and legal costs, with unlimited liability. The Client shall not be liable for any indirect or consequential damages, and the services are provided "as is" without warranty of any kind.
All confidential information of the Client must be kept secret forever. Any dispute shall be resolved by binding arbitration in a location chosen at the sole discretion of the Client, and the Contractor waives the right to a jury trial and class action. The Client may change these terms at any time without prior notice, effective immediately.`},
 {name:"SaaS terms",title:"Cloud App Terms of Service",text:`TERMS OF SERVICE
Your subscription costs $19 per month and will automatically renew each month unless you cancel at least 7 days before the renewal date. Fees may change at any time and charges are non-refundable.
We may suspend or terminate your account immediately, without notice, for any reason at our sole discretion. We may modify these terms at any time; continued use means you accept the changes.
We collect personal data and may share your data with third parties for marketing. You grant us a perpetual license to use any content you upload, royalty-free and worldwide.
The service is provided "as is" without warranty. We are not liable for lost data or damages of any kind. You agree to indemnify us against claims arising from your use. Disputes must go to binding arbitration and you waive class action rights.`},
 {name:"Fair agreement",title:"Balanced Consulting Agreement",text:`CONSULTING AGREEMENT
The Consultant will provide marketing advice for a fee of $800 per month, payable within 30 days of invoice. Either party may terminate this agreement with 30 days written notice. If the Client cancels early, fees for completed work remain payable and any prepaid unused amount will be refunded.
Each party retains ownership of its own intellectual property. The Client owns the final deliverables once payment is complete, and the Consultant may reuse general skills and know-how.
Both parties agree to keep confidential information secret for 2 years. Each party's total liability shall not exceed the amount paid in the previous 3 months. Neither party is liable for indirect damages.
On termination, the Consultant will return or delete your data within 14 days and help export your data on request. Disputes will first go to mediation, then to the courts under the governing law of the Client's country. Prices are fixed for 12 months and any change needs 60 days written notice.`},
];
export function reportText(title:string,r:Report):string{
  return [`ClauseForge report — ${title}`,`Risk score: ${r.score}/100 — ${r.verdict}`,`Words: ${r.words} · Flagged clauses: ${r.clauses.length} · Readability: ${r.readability}/100 (${r.readabilityLabel})`,"",
  "SUMMARY",...r.summary.map(s=>"- "+s),"","TOP FLAGGED CLAUSES",
  ...r.clauses.slice(0,10).map(c=>`[${c.severity.toUpperCase()} · ${c.category}] ${c.text}\n   Why: ${c.plain}${c.flags.length?`\n   Flags: ${c.flags.join(", ")}`:""}`),
  "","MISSING PROTECTIONS",...(r.missing.length?r.missing.map(m=>`- ${m.label}: ${m.why}`):["- None detected"]),
  "","QUESTIONS TO ASK BEFORE SIGNING",...r.questions.map(q=>"- "+q),"","Generated by ClauseForge. Educational only — not legal advice."].join("\n");
}
