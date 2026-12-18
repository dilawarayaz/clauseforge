"use client";
import { useEffect, useMemo, useState } from "react";
import { analyze, SAMPLES, reportText, type Severity } from "../lib/clause";

const sevStyle:Record<Severity,string>={high:"border-red-500/50 bg-red-500/10 text-red-200",medium:"border-amber-500/50 bg-amber-500/10 text-amber-200",low:"border-emerald-500/40 bg-emerald-500/10 text-emerald-200"};
export default function Home(){
  const [title,setTitle]=useState(SAMPLES[0].title);
  const [text,setText]=useState(SAMPLES[0].text);
  const [filter,setFilter]=useState<"all"|Severity>("all");
  const [cat,setCat]=useState("All categories");
  const [copied,setCopied]=useState("");
  const [history,setHistory]=useState<{title:string;score:number;when:string}[]>([]);
  const r=useMemo(()=>analyze(text),[text]);
  useEffect(()=>{ try{ setHistory(JSON.parse(localStorage.getItem("clauseforge-history")||"[]")); }catch{} },[]);
  useEffect(()=>{ if(!r) return; const t=setTimeout(()=>{ setHistory(h=>{ const next=[{title:title||"Untitled",score:r.score,when:new Date().toLocaleDateString()},...h.filter(x=>x.title!==title)].slice(0,6); localStorage.setItem("clauseforge-history",JSON.stringify(next)); return next; }); },1200); return ()=>clearTimeout(t); },[r?.score,title]); // eslint-disable-line
  const shown=r?r.clauses.filter(c=>(filter==="all"||c.severity===filter)&&(cat==="All categories"||c.category===cat)):[];
  const copy=async(s:string,label:string)=>{ await navigator.clipboard.writeText(s); setCopied(label); setTimeout(()=>setCopied(""),1800); };
  const download=()=>{ if(!r)return; const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([reportText(title,r)],{type:"text/plain"})); a.download="clauseforge-report.txt"; a.click(); };
  const ring=r?2*Math.PI*52*(1-r.score/100):0;
  const scoreColor=!r?"#64748b":r.score>=65?"#f87171":r.score>=40?"#fbbf24":"#34d399";
  return(<main className="min-h-screen bg-[#0a0a14] text-slate-100">
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="text-center fadeup">
        <div className="text-5xl">📜🔍</div>
        <h1 className="mt-3 text-4xl md:text-6xl font-black tracking-tight">Clause<span className="text-violet-400">Forge</span></h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-300">Never sign blind again. Paste any contract, terms or agreement — ClauseForge scans it <b>in your browser</b> and flags risky clauses, hidden fees, auto-renewals and missing protections in plain English.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">{["100% private — nothing uploaded","No sign-up","Free forever","Not legal advice"].map(x=><span key={x} className="rounded-full border border-white/15 bg-white/5 px-3 py-1">{x}</span>)}</div>
      </header>

      <section className="mt-8 grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="flex flex-wrap gap-2">{SAMPLES.map(s=><button key={s.name} onClick={()=>{setTitle(s.title);setText(s.text);setFilter("all");setCat("All categories");}} className="rounded-full bg-violet-600/80 px-3 py-1.5 text-sm font-semibold hover:bg-violet-500">Try: {s.name}</button>)}
          <button onClick={()=>{setTitle("");setText("");}} className="rounded-full border border-white/20 px-3 py-1.5 text-sm">Clear</button></div>
          <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Document title (e.g. Freelance contract)" className="mt-4 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 outline-none focus:border-violet-400"/>
          <textarea value={text} onChange={e=>setText(e.target.value)} rows={16} placeholder="Paste the full contract or terms here… (at least a few sentences)" className="mt-3 w-full resize-y rounded-xl border border-white/10 bg-black/40 px-4 py-3 leading-relaxed outline-none focus:border-violet-400"/>
          <p className="mt-2 text-xs text-slate-400">{text.trim()?`${text.trim().split(/\s+/).length.toLocaleString()} words`:"Waiting for text…"} · Analysis updates live as you type · Your text never leaves this device.</p>
          {history.length>0&&<div className="mt-4"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Recent scans (this device only)</p><div className="mt-2 flex flex-wrap gap-2">{history.map((h,i)=><span key={i} className="rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs">{h.title} · <b style={{color:h.score>=65?"#f87171":h.score>=40?"#fbbf24":"#34d399"}}>{h.score}/100</b> · {h.when}</span>)}</div></div>}
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-center">
            {r?<>
              <div className="relative mx-auto h-36 w-36">
                <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90"><circle cx="60" cy="60" r="52" fill="none" stroke="#1e293b" strokeWidth="10"/><circle cx="60" cy="60" r="52" fill="none" stroke={scoreColor} strokeWidth="10" strokeLinecap="round" strokeDasharray={2*Math.PI*52} strokeDashoffset={ring}/></svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-4xl font-black" style={{color:scoreColor}}>{r.score}</span><span className="text-xs text-slate-400">risk / 100</span></div>
              </div>
              <p className="mt-2 font-bold">{r.verdict}</p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
                <div className="rounded-xl bg-black/30 p-2"><b className="text-red-300">{r.clauses.filter(c=>c.severity==="high").length}</b><br/><span className="text-xs text-slate-400">high risk</span></div>
                <div className="rounded-xl bg-black/30 p-2"><b className="text-amber-300">{r.clauses.filter(c=>c.severity==="medium").length}</b><br/><span className="text-xs text-slate-400">medium</span></div>
                <div className="rounded-xl bg-black/30 p-2"><b>{r.readingMinutes}m</b><br/><span className="text-xs text-slate-400">read time</span></div>
              </div>
              <p className="mt-3 text-sm text-slate-300">Readability <b>{r.readability}/100</b> — {r.readabilityLabel}</p>
              <div className="mt-4 flex gap-2"><button onClick={()=>copy(reportText(title,r),"report")} className="flex-1 rounded-xl bg-violet-600 py-2.5 font-bold hover:bg-violet-500">{copied==="report"?"Copied ✓":"Copy report"}</button>
              <button onClick={download} className="flex-1 rounded-xl border border-white/20 py-2.5 font-bold">Download .txt</button></div>
            </>:<p className="py-10 text-slate-400">Paste a contract (or tap a sample) and your risk score will appear here instantly.</p>}
          </div>
          {r&&<div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <h2 className="font-black">🧾 Plain-English summary</h2>
            <ul className="mt-2 space-y-2 text-sm text-slate-200">{r.summary.map((s,i)=><li key={i}>• {s}</li>)}</ul>
            {(r.money.length||r.dates.length||r.durations.length||r.percents.length)>0&&<div className="mt-4 space-y-2 text-sm">
              {r.money.length>0&&<p>💰 <b>Money:</b> {r.money.join(" · ")}</p>}
              {r.percents.length>0&&<p>％ <b>Percentages:</b> {r.percents.join(" · ")}</p>}
              {r.durations.length>0&&<p>⏰ <b>Time limits:</b> {r.durations.join(" · ")}</p>}
              {r.dates.length>0&&<p>📅 <b>Dates:</b> {r.dates.join(" · ")}</p>}
            </div>}
          </div>}
        </div>
      </section>

      {r&&<>
      <section className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-red-500/30 bg-red-500/5 p-5">
          <h2 className="font-black">🕳️ Missing protections ({r.missing.length})</h2>
          {r.missing.length?r.missing.map(m=><div key={m.label} className="mt-3 rounded-xl bg-black/30 p-3 text-sm"><b>{m.label}</b><p className="text-slate-300">{m.why}</p></div>):<p className="mt-2 text-emerald-300 text-sm">Great — all standard protections we check for appear to be present.</p>}
          {r.present.length>0&&<p className="mt-3 text-xs text-slate-400">Present: {r.present.join(" · ")}</p>}
        </div>
        <div className="rounded-3xl border border-violet-500/30 bg-violet-500/5 p-5">
          <h2 className="font-black">💬 Ask before you sign</h2>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-200">{r.questions.map((q,i)=><li key={i}>{q}</li>)}</ol>
          <button onClick={()=>copy(r.questions.map((q,i)=>`${i+1}. ${q}`).join("\n"),"q")} className="mt-4 rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold hover:bg-violet-500">{copied==="q"?"Copied ✓":"Copy questions"}</button>
        </div>
      </section>

      <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-2 text-xl font-black">Flagged clauses ({shown.length})</h2>
          {(["all","high","medium","low"] as const).map(f=><button key={f} onClick={()=>setFilter(f)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${filter===f?"bg-violet-600":"border border-white/20"}`}>{f==="all"?"All":f}</button>)}
          <select value={cat} onChange={e=>setCat(e.target.value)} className="rounded-full border border-white/20 bg-black/50 px-3 py-1.5 text-sm"><option>All categories</option>{Object.keys(r.counts).sort().map(c=><option key={c}>{c}</option>)}</select>
        </div>
        {Object.keys(r.counts).length>0&&<div className="mt-3 flex flex-wrap gap-2">{Object.entries(r.counts).sort((a,b)=>b[1]-a[1]).map(([k,v])=><button key={k} onClick={()=>setCat(k)} className="rounded-full bg-white/10 px-3 py-1 text-xs">{k} × {v}</button>)}</div>}
        <div className="mt-4 space-y-3">
          {shown.length?shown.map(c=><article key={c.id} className={`rounded-2xl border p-4 ${sevStyle[c.severity]}`}>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide"><span>{c.icon} {c.category}</span><span className="rounded-full bg-black/40 px-2 py-0.5">{c.severity} risk · {c.score}</span>{c.flags.map(f=><span key={f} className="rounded-full bg-black/30 px-2 py-0.5 normal-case font-semibold">{f}</span>)}</div>
            <p className="mt-2 leading-relaxed text-slate-100">“{c.text}”</p>
            <p className="mt-2 text-sm text-slate-200"><b>In plain English:</b> {c.plain}</p>
            <p className="mt-1 text-sm text-violet-200"><b>Negotiation tip:</b> {c.tip}</p>
          </article>):<p className="text-slate-400">No clauses match this filter. 🎉</p>}
        </div>
      </section>
      </>}

      <section className="mt-8 grid gap-4 md:grid-cols-3 text-sm">
        {[["🔁 Auto-renewal traps","Subscriptions that renew silently and charge you again — flagged with the cancellation window."],["💡 IP giveaways","“Perpetual, royalty-free, worldwide” licences over your own work, spotted instantly."],["⚖️ One-sided liability","Unlimited liability for you, zero for them — plus forced arbitration and waived rights."]].map(([t,d])=><div key={t} className="rounded-3xl border border-white/10 bg-white/5 p-5"><h3 className="font-black">{t}</h3><p className="mt-1 text-slate-300">{d}</p></div>)}
      </section>
      <footer className="mt-10 text-center text-sm text-slate-400">
        <p>ClauseForge is an educational scanner, <b>not legal advice</b>. For important contracts, talk to a qualified lawyer.</p>
        <p className="mt-1">Built in public with Next.js, TypeScript & Tailwind CSS · Runs 100% in your browser</p>
      </footer>
    </div>
  </main>);
}
