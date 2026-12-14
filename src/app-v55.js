/* ─── v5.5 — a filed return series belongs to one manager ───

   funds.json is merged outside this repo, and the merge joins on scheme name
   and AUM, neither of which is unique. Two unrelated managers then end up
   carrying one manager's nine filed periods, and the figures read as ordinary
   performance: nothing about the row says it was taken from somebody else.

   The data has been corrected once, by hand. This is the standing guard, so a
   rebuild of funds.json cannot put it back silently. It runs at load, before
   anything is screened, ranked or scored.

   SEBI's monthly report is the authority: a row marked src "sebi" owns what it
   reports, and a row at a different house holding the same series gives it up.
   Where no SEBI row is in the group nobody can claim it and it is withheld
   from all of them -- a figure published against the wrong manager is worse
   than no figure, and the column already renders an em dash.

   Withheld, not rewritten: the row keeps its identity and records retPulled,
   so a reviewer reading the data can see what was taken and where it went.
   Nothing renders retPulled yet -- the scheme's periods simply show an em
   dash, the same as any scheme that files nothing. Surfacing the reason on
   the strategy page is worth doing and has not been done. */

var SERIES_STOP=/\b(asset|management|company|managers?|portfolio|private|pvt|limited|ltd|llp|india|investment|advisors?|capital|amc|services|financial|wealth|fund|partners|securities|solutions|mutual)\b/g;

/* the first distinctive word of a house name, so "ICICI Prudential AMC Ltd."
   and "ICICI PRUDENTIAL ASSET MANAGEMENT COMPANY LTD." count as one house */
function houseTok(p){
  const w=String(p||"").toLowerCase().replace(/[^a-z ]/g," ")
    .replace(SERIES_STOP," ").trim().split(/\s+/);
  return w[0]||"";
}

function guardSeries(rows){
  const by=new Map();
  for(const f of rows){
    if(!f||!f.r)continue;
    let n=0;for(const v of f.r)if(v!=null)n++;
    /* under three filed periods an identical run can be coincidence */
    if(n<3)continue;
    const k=f.r.join(",");
    if(!by.has(k))by.set(k,[]);
    by.get(k).push(f);
  }
  const pulled=[];
  for(const group of by.values()){
    if(group.length<2)continue;
    const toks=new Set();
    for(const f of group){if(String(f.p||"").trim())toks.add(houseTok(f.p))}
    if(toks.size<2)continue;                       // one house, listed twice
    const sebi=group.filter(f=>f.src==="sebi");
    const w=sebi.length===1?sebi[0]:null;          // two claimants trust neither
    const wt=w?houseTok(w.p):null;
    for(const f of group){
      if(w&&houseTok(f.p)===wt)continue;           // the owner, and its own aliases
      /* the aum came through the same join when it matches to rounding */
      if(w&&f.aum!=null&&w.aum!=null&&Math.abs(f.aum-w.aum)<0.02)delete f.aum;
      delete f.r;delete f.br;delete f.per;delete f.retSrc;
      f.retPulled=w?("series belongs to "+w.s):"owner undeterminable";
      pulled.push(f.s);
    }
  }
  if(pulled.length&&window.console&&console.warn){
    console.warn("[altmarket] withheld "+pulled.length+
      " return series carried by more than one house: "+pulled.join(", ")+
      " — fix the merge that produced funds.json.");
  }
  return rows;
}
