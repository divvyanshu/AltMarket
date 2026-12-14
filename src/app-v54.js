/* ─── v5.4 — the compare tray waits for the fund list ───

   v4.x gated the tray on the route: explore, or a strategy page. That reads as
   correct until you notice #v-explore is a single view with the hero stacked
   above the screener, and that `current` starts life as "explore" — so the
   landing page, hash or no hash, passes the route test. A compare selection
   kept in storage from an earlier visit then floated a bar across the headline
   with no fund on screen to act on, which is what a reader lands to.

   So the route is necessary and not sufficient. On explore the tray also waits
   for the list: it appears once the screener's top edge rises into the
   viewport and stays for anything below it, including the footer. Scrolling
   back up to the hero puts it away again. A strategy page has no such split —
   the whole page is one fund and the compare control is on it — so it keeps
   the plain route test.

   Read live from the layout rather than tracked in a flag, because go() calls
   renderTray() before it scrolls to the top: a cached answer would be the
   previous page's. */

/* the screener may be hidden or absent — then the route test alone decides */
function trayAtList(){
  const sec=$("#screenerSec");
  if(!sec||sec.offsetParent===null)return true;
  /* a tenth of a viewport of the list showing is enough to mean "arrived" */
  return sec.getBoundingClientRect().top < innerHeight*0.9;
}

function renderTray(){
  const fs=cmp.map(s=>DATA.find(f=>f.s===s)).filter(Boolean);
  $("#slots").innerHTML=fs.map(f=>`<span class="slot"><span>${esc(deCaps(f.n))}</span><button type="button" data-uncmp="${f.s}" aria-label="Remove ${esc(f.n)}">×</button></span>`).join("");
  $("#goCmp").textContent=`Compare ${fs.length}`;
  const onFund=current.startsWith("fund-");
  const trayHere=onFund||(current==="explore"&&trayAtList());
  $("#tray").classList.toggle("on",fs.length>0&&trayHere);
}

/* one redraw per crossing, not per scroll event */
var TRAY_WAS=null;
function syncTray(){
  const v=current==="explore"&&trayAtList();
  if(v===TRAY_WAS)return;
  TRAY_WAS=v;renderTray();
}
addEventListener("scroll",syncTray,{passive:true});
addEventListener("resize",syncTray,{passive:true});
