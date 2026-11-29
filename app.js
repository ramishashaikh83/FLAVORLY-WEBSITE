/* Flavorly interface */
(function(){
"use strict";
var D = document;
function $(s, r){ return (r || D).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r || D).querySelectorAll(s)); }

/* ---------- storage ---------- */
var KEY = "flavorly.v1";
var persist = true;
var store = { fav:[], plan:{}, list:{ sel:[], checks:{}, extra:[] }, recent:[], reviews:{}, custom:[], theme:"" };
function load(){
  try { localStorage.setItem("flavorly.t", "1"); localStorage.removeItem("flavorly.t"); } catch(e){ persist = false; }
  try {
    var raw = localStorage.getItem(KEY);
    if (!raw) return;
    var o = JSON.parse(raw);
    if (!o || typeof o !== "object") return;
    ["fav","recent","custom"].forEach(function(k){ if (Array.isArray(o[k])) store[k] = o[k]; });
    if (o.plan && typeof o.plan === "object") store.plan = o.plan;
    if (o.reviews && typeof o.reviews === "object") store.reviews = o.reviews;
    if (o.list && typeof o.list === "object"){
      if (Array.isArray(o.list.sel)) store.list.sel = o.list.sel;
      if (o.list.checks && typeof o.list.checks === "object") store.list.checks = o.list.checks;
      if (Array.isArray(o.list.extra)) store.list.extra = o.list.extra;
    }
    if (typeof o.theme === "string") store.theme = o.theme;
  } catch(e){}
}
function save(){ try { localStorage.setItem(KEY, JSON.stringify(store)); } catch(e){ persist = false; } }

/* ---------- state ---------- */
var S = {
  view:"home", rid:null, prev:"home",
  ex:{ q:"", cat:"", cuisine:"", time:"", diet:"", diff:"" },
  serv:{}, star:0, cook:null, dlg:null,
  ai:{ avail:"checking", state:"idle", msg:"", results:[], matches:[], ctl:null,
       form:{ ing:"", cuisine:"", diet:"", time:"", diff:"" }, sp:null }
};
var VIEWS = ["home","explore","ai","plan","list","saved"];

function allRecipes(){ return RECIPES.concat(store.custom); }
function getRecipe(id){
  var i, a = allRecipes();
  for (i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
  for (i = 0; i < S.ai.results.length; i++) if (S.ai.results[i].id === id) return S.ai.results[i];
  return null;
}
function isFav(id){ return store.fav.indexOf(id) >= 0; }
function total(r){ return r.p + r.k; }

/* ---------- small ui helpers ---------- */
function toast(msg){
  var t = D.createElement("div");
  t.className = "toast"; t.textContent = msg;
  $("#toasts").appendChild(t);
  setTimeout(function(){ if (t.parentNode) t.parentNode.removeChild(t); }, 2800);
}
function dietDot(d){ return '<span class="dd dd-' + esc(d) + '" aria-hidden="true"></span><span class="sr">' + esc(DIET_LABEL[d] || "") + ' </span>'; }
function applyTheme(){
  var root = D.documentElement;
  if (store.theme) root.setAttribute("data-theme", store.theme); else root.removeAttribute("data-theme");
  var dark = isDark();
  var b = $("#theme-btn");
  if (b){ b.innerHTML = ic(dark ? "sun" : "moon", 20); b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode"); }
}
function isDark(){
  if (store.theme) return store.theme === "dark";
  try { return window.matchMedia("(prefers-color-scheme: dark)").matches; } catch(e){ return false; }
}

/* ---------- cards ---------- */
function card(r){
  var f = isFav(r.id);
  return '<article class="card">' +
    '<button class="card-main" type="button" data-act="open" data-id="' + esc(r.id) + '" aria-label="Open recipe: ' + esc(r.n) + '">' +
      '<span class="thumb">' + art(r) + (r.ai ? '<span class="badge">AI-generated</span>' : "") + '</span>' +
      '<span class="card-body"><span class="card-title">' + esc(r.n) + '</span>' +
      '<span class="card-meta">' + dietDot(r.d) + '<span>' + esc(r.c) + '</span><span aria-hidden="true">·</span><span>' + ic("clock", 14) + " " + total(r) + ' min</span><span aria-hidden="true">·</span><span>' + esc(r.df) + '</span></span></span>' +
    '</button>' + favBtn(r) + '</article>';
}
function favBtn(r){
  var f = isFav(r.id);
  return '<button class="fav' + (f ? " on" : "") + '" type="button" data-act="fav" data-id="' + esc(r.id) + '" aria-pressed="' + f + '" aria-label="' + (f ? "Remove from favorites: " : "Add to favorites: ") + esc(r.n) + '">' + ic("heart", 20) + '</button>';
}
function row(id, title, sub, list){
  if (!list.length) return "";
  return '<section class="sec" aria-labelledby="' + id + '"><div class="sec-h"><div><h2 id="' + id + '">' + title + '</h2>' + (sub ? '<p class="sub">' + sub + '</p>' : "") + '</div></div><div class="row" tabindex="0" role="group" aria-label="' + title + '">' + list.map(card).join("") + '</div></section>';
}
function empty(icon, title, text, btns){
  return '<div class="empty">' + ic(icon, 36) + '<h2>' + esc(title) + '</h2><p class="sub">' + esc(text) + '</p>' + (btns || "") + '</div>';
}
function mini(r){ return '<span class="mini">' + art(r) + '</span>'; }

/* ---------- views ---------- */
function recommended(){
  var favs = store.fav.map(getRecipe).filter(Boolean);
  var pool = allRecipes().filter(function(r){ return !isFav(r.id); });
  if (favs.length){
    var cu = {}, ca = {};
    favs.forEach(function(r){ cu[r.c] = (cu[r.c] || 0) + 1; r.cat.forEach(function(c){ ca[c] = (ca[c] || 0) + 1; }); });
    var sc = function(r){ return (cu[r.c] || 0) * 2 + r.cat.reduce(function(a, c){ return a + (ca[c] || 0); }, 0); };
    var out = pool.map(function(r){ return { r:r, s:sc(r) }; }).filter(function(x){ return x.s > 0; }).sort(function(a, b){ return b.s - a.s; }).map(function(x){ return x.r; });
    if (out.length) return { list:out.slice(0, 8), sub:"Based on the recipes you saved" };
  }
  return { list:pool.filter(function(r){ return total(r) <= 25; }).slice(0, 8), sub:"Quick meals, ready in 25 minutes or less" };
}
function greeting(){
  var h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}
function viewHome(){
  var all = allRecipes();
  var pop = all.filter(function(r){ return r.pop; });
  var tr = all.filter(function(r){ return r.tr; });
  var rec = recommended();
  var recent = store.recent.map(getRecipe).filter(Boolean).slice(0, 8);
  var art3 = [pop[0], pop[3], pop[5]].filter(Boolean);
  return '<section class="hero"><div class="hero-copy">' +
      '<p class="eyebrow">' + greeting() + '</p>' +
      '<h1>What would you like to cook today?</h1>' +
      '<form class="search" role="search" data-form="home-search"><span class="si">' + ic("search") + '</span><label class="sr" for="home-q">Search recipes by name or ingredient</label><input id="home-q" type="search" placeholder="Search paneer, rice, pasta" autocomplete="off"><button class="btn primary" type="submit">Search</button></form>' +
      '<div class="hero-actions"><button class="btn soft" type="button" data-act="surprise">' + ic("shuffle", 18) + ' Surprise me</button><button class="btn soft" type="button" data-act="nav" data-v="ai">' + ic("spark", 18) + ' Cook with what I have</button></div>' +
    '</div><div class="hero-art" aria-hidden="true">' + art3.map(function(r){ return '<div class="blob">' + art(r) + '</div>'; }).join("") + '</div></section>' +
    '<section aria-labelledby="cats"><h2 id="cats" class="sr">Categories</h2><div class="chips">' +
      CATS.map(function(c){ return '<button class="chip" type="button" data-act="cat" data-v="' + esc(c) + '">' + esc(c) + '</button>'; }).join("") +
    '</div></section>' +
    row("r-pop", "Popular recipes", "Favourites from the Flavorly library", pop) +
    row("r-tr", "Trending dishes", "Hand-picked for this season", tr) +
    row("r-rec", "Recommended for you", rec.sub, rec.list) +
    row("r-recent", "Recently viewed", "Pick up where you left off", recent) +
    footer();
}
function footer(){
  return '<footer class="foot"><p>Flavorly ships with ' + RECIPES.length + ' sample recipes. Illustrations are drawn in the app, and nutrition values are estimates per serving.</p>' +
    (persist ? '<p>Favorites, meal plans, reviews and your shopping list are saved in this browser only.</p>' : '<p><b>Saving is not available in this view.</b> Favorites, plans and lists will reset when you close the page.</p>') + '</footer>';
}

function chipsHtml(sel){
  return CATS.map(function(c){ return '<button class="chip" type="button" data-act="excat" data-v="' + esc(c) + '" aria-pressed="' + (sel === c) + '">' + esc(c) + '</button>'; }).join("");
}
function selectHtml(id, label, key, opts, val){
  return '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '" data-bind="' + key + '">' +
    opts.map(function(o){ return '<option value="' + esc(o[0]) + '"' + (String(val) === String(o[0]) ? " selected" : "") + '>' + esc(o[1]) + '</option>'; }).join("") + '</select></div>';
}
var OPT_CUISINE = [["","Any cuisine"]].concat(CUISINES.map(function(c){ return [c, c]; }));
var OPT_TIME = [["","Any time"],["15","15 min or less"],["30","30 min or less"],["45","45 min or less"],["60","60 min or less"]];
var OPT_DIET = [["","Any diet"],["veg","Vegetarian"],["vegan","Vegan"],["nonveg","Non-vegetarian"],["gluten","Gluten-free"],["dairy","Dairy-free"],["egg","Egg-free"],["nut","Nut and peanut-free"]];
var OPT_DIFF = [["","Any difficulty"],["Easy","Easy"],["Medium","Medium"],["Hard","Hard"]];

function viewExplore(){
  var e = S.ex;
  return '<div class="page-h"><h1>Explore recipes</h1><p class="sub">Search by dish or ingredient, then narrow it down.</p></div>' +
    '<form class="search" role="search" data-form="ex-search"><span class="si">' + ic("search") + '</span><label class="sr" for="ex-q">Search recipes by name or ingredient</label><input id="ex-q" type="search" data-bind="q" value="' + esc(e.q) + '" placeholder="Search recipes or ingredients" autocomplete="off"></form>' +
    '<div class="chips" id="ex-chips" style="margin-top:16px">' + chipsHtml(e.cat) + '</div>' +
    '<div class="filters">' + selectHtml("ex-cuisine", "Cuisine", "cuisine", OPT_CUISINE, e.cuisine) + selectHtml("ex-time", "Total time", "time", OPT_TIME, e.time) +
      selectHtml("ex-diet", "Dietary preference", "diet", OPT_DIET, e.diet) + selectHtml("ex-diff", "Difficulty", "diff", OPT_DIFF, e.diff) +
      '<button class="btn" type="button" data-act="exclear">Clear filters</button></div>' +
    '<p class="count" id="ex-count" role="status"></p><div id="ex-res"></div>' +
    '<p class="hint">Dietary filters use the ingredient lists. Always check labels if you have an allergy.</p>';
}
function renderResults(){
  var list = filterRecipes(allRecipes(), S.ex);
  var c = $("#ex-count"), res = $("#ex-res");
  if (!c || !res) return;
  c.textContent = list.length + (list.length === 1 ? " recipe" : " recipes") + " found";
  res.innerHTML = list.length ? '<div class="grid">' + list.map(card).join("") + '</div>' :
    empty("search", "No recipes match", "Try fewer filters, a different spelling, or ask the AI kitchen to build something from your ingredients.",
      '<div class="d-actions" style="justify-content:center"><button class="btn" type="button" data-act="exclear">Clear filters</button><button class="btn primary" type="button" data-act="nav" data-v="ai">' + ic("spark", 18) + ' Open AI Kitchen</button></div>');
}
function syncExplore(){
  var e = S.ex;
  $$("#ex-chips .chip").forEach(function(b){ b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === e.cat)); });
  [["ex-cuisine","cuisine"],["ex-time","time"],["ex-diet","diet"],["ex-diff","diff"]].forEach(function(p){ var el = $("#" + p[0]); if (el) el.value = e[p[1]]; });
  var q = $("#ex-q"); if (q && D.activeElement !== q) q.value = e.q;
  renderResults();
}

function ingHtml(r, serv){
  return '<ul class="ings">' + scaleIng(r, serv).map(function(i){ return '<li><span class="q">' + esc(i.qty) + '</span><span>' + esc(i.name) + '</span></li>'; }).join("") + '</ul>';
}
function viewDetail(r){
  var serv = S.serv[r.id] || r.s;
  var steps = r.st.map(parseStep);
  var al = allergensOf(r);
  var sf = safetyNotes(r);
  var revs = store.reviews[r.id] || [];
  var avg = revs.length ? revs.reduce(function(a, x){ return a + x.r; }, 0) / revs.length : 0;
  var f = isFav(r.id);
  return '<div class="detail">' +
    '<div><button class="btn small" type="button" data-act="back">' + ic("left", 16) + ' Back</button></div>' +
    '<div class="d-hero"><div class="d-art">' + art(r) + '</div><div class="d-info">' +
      '<div class="tags"><span class="pill sage">' + dietDot(r.d) + esc(DIET_LABEL[r.d]) + '</span><span class="pill sage">' + esc(r.c) + '</span>' + r.cat.map(function(c){ return '<span class="pill sage">' + esc(c) + '</span>'; }).join("") + (r.ai ? '<span class="pill">' + ic("spark", 14) + ' AI-generated</span>' : "") + '</div>' +
      '<h1>' + esc(r.n) + '</h1>' +
      (r.desc ? '<p class="sub">' + esc(r.desc) + '</p>' : "") +
      (revs.length ? '<p><span class="rev"><span class="st" aria-hidden="true">' + stars(Math.round(avg)) + '</span></span> <span class="sub">' + avg.toFixed(1) + ' from ' + revs.length + (revs.length === 1 ? ' review on this device' : ' reviews on this device') + '</span></p>' : "") +
      '<div class="d-actions"><button class="btn primary" type="button" data-act="cook" data-id="' + esc(r.id) + '">' + ic("play", 18) + ' Start cooking</button>' +
        '<button class="btn" type="button" data-act="fav" data-id="' + esc(r.id) + '" aria-pressed="' + f + '">' + ic("heart", 18) + ' <span class="fav-t">' + (f ? "Saved" : "Save") + '</span></button>' +
        '<button class="btn" type="button" data-act="plan-dlg" data-id="' + esc(r.id) + '">' + ic("cal", 18) + ' Add to plan</button>' +
        '<button class="btn" type="button" data-act="list-add" data-id="' + esc(r.id) + '">' + ic("cart", 18) + ' Shopping list</button></div>' +
    '</div></div>' +
    (r.ai ? '<div class="notice warn">' + ic("info", 20) + '<p>This recipe was written by AI. Check the ingredients for allergens and cook meat, eggs and rice thoroughly before serving.</p></div>' : "") +
    '<div class="tiles">' +
      '<div class="tile"><span class="k">Prep</span><span class="v">' + r.p + ' min</span></div>' +
      '<div class="tile"><span class="k">Cook</span><span class="v">' + r.k + ' min</span></div>' +
      '<div class="tile"><span class="k">Total</span><span class="v">' + total(r) + ' min</span></div>' +
      '<div class="tile"><span class="k">Serves</span><span class="stepper"><button type="button" data-act="serv" data-d="-1" aria-label="Fewer servings">' + ic("minus", 16) + '</button><span class="v" id="serv-v" aria-live="polite">' + serv + '</span><button type="button" data-act="serv" data-d="1" aria-label="More servings">' + ic("plus", 16) + '</button></span></div>' +
      '<div class="tile"><span class="k">Difficulty</span><span class="v">' + esc(r.df) + '</span></div>' +
    '</div>' +
    '<div class="d-cols"><section class="panel" aria-labelledby="h-ing"><h2 id="h-ing">Ingredients</h2><p class="hint" id="serv-note" style="margin-bottom:6px">For <b>' + serv + '</b> ' + (serv === 1 ? "serving" : "servings") + '</p><div id="ing-box">' + ingHtml(r, serv) + '</div></section>' +
    '<section class="panel" aria-labelledby="h-steps"><h2 id="h-steps">Method</h2><ol class="steps">' + steps.map(function(s){ return '<li><div><p>' + esc(s.t) + '</p>' + (s.sec ? '<span class="tm">' + ic("clock", 14) + minLabel(s.sec) + '</span>' : "") + '</div></li>'; }).join("") + '</ol></section></div>' +
    '<div class="d-cols"><div class="stack">' +
      '<section class="panel" aria-labelledby="h-nu"><h2 id="h-nu">Nutrition</h2>' + (r.nu ? '<div class="nutri"><div><b>' + r.nu[0] + '</b><span>kcal</span></div><div><b>' + r.nu[1] + ' g</b><span>protein</span></div><div><b>' + r.nu[2] + ' g</b><span>carbs</span></div><div><b>' + r.nu[3] + ' g</b><span>fat</span></div></div><p class="hint" style="margin-top:8px">Estimated per serving. Values are approximate.</p>' : '<p class="sub">Nutrition information is not available for this recipe.</p>') + '</section>' +
      '<section class="panel" aria-labelledby="h-sf"><h2 id="h-sf">Food safety</h2><div class="notice warn">' + ic("warn", 20) + '<ul class="plain">' + sf.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></div></section>' +
    '</div><div class="stack">' +
      '<section class="panel" aria-labelledby="h-tips"><h2 id="h-tips">Tips and substitutions</h2>' +
        (r.tips && r.tips.length ? '<h3>Tips</h3><ul class="plain" style="margin:8px 0 16px">' + r.tips.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>' : "") +
        (r.subs && r.subs.length ? '<h3>Substitutions</h3><ul class="plain" style="margin-top:8px">' + r.subs.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>' : "") + '</section>' +
      '<section class="panel" aria-labelledby="h-al"><h2 id="h-al">Allergens and swaps</h2>' +
        (al.length ? '<div class="stack" style="gap:10px">' + al.map(function(a){ return '<div class="al"><b>Contains: ' + esc(a.l) + '</b><ul class="plain">' + a.alts.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></div>'; }).join("") + '</div>' : '<p>No common allergens were found in the ingredient list.</p>') +
        '<p class="hint" style="margin-top:10px">Detected from the ingredient names. Always read product labels if you have an allergy.</p></section>' +
    '</div></div>' +
    '<section class="panel" aria-labelledby="h-rev"><h2 id="h-rev">Ratings and reviews</h2><div class="two">' +
      '<form data-form="review" data-id="' + esc(r.id) + '" class="stack" style="gap:12px"><fieldset class="stars" id="stars" aria-label="Your rating"><legend class="sr">Your rating</legend>' +
        [1,2,3,4,5].map(function(n){ return '<label class="' + (S.star >= n ? "on" : "") + '"><input type="radio" name="stars" value="' + n + '"' + (S.star === n ? " checked" : "") + '><span aria-hidden="true">★</span><span class="sr">' + n + ' star' + (n > 1 ? "s" : "") + '</span></label>'; }).join("") + '</fieldset>' +
        '<div class="field"><label for="rev-t">Your review (optional)</label><textarea id="rev-t" maxlength="500" placeholder="How did it turn out?"></textarea></div>' +
        '<div><button class="btn primary" type="submit">Post review</button></div><p class="hint">Reviews are saved on this device only.</p></form>' +
      '<div id="rev-list">' + revHtml(r.id) + '</div></div></section>' +
  '</div>';
}
function stars(n){ var s = ""; for (var i = 1; i <= 5; i++) s += i <= n ? "★" : "☆"; return s; }
function revHtml(id){
  var revs = (store.reviews[id] || []).slice().reverse();
  if (!revs.length) return '<p class="sub">No reviews yet. Be the first to rate this recipe.</p>';
  return revs.map(function(x){ return '<div class="rev"><span class="st" role="img" aria-label="' + x.r + ' out of 5 stars">' + stars(x.r) + '</span>' + (x.t ? '<p>' + esc(x.t) + '</p>' : "") + '<span class="hint">' + esc(x.d) + '</span></div>'; }).join("");
}
function updateServings(r){
  var s = S.serv[r.id] || r.s;
  var v = $("#serv-v"); if (v) v.textContent = s;
  var n = $("#serv-note"); if (n) n.innerHTML = 'For <b>' + s + '</b> ' + (s === 1 ? "serving" : "servings");
  var b = $("#ing-box"); if (b) b.innerHTML = ingHtml(r, s);
}

function viewSaved(){
  var list = store.fav.map(getRecipe).filter(Boolean);
  return '<div class="page-h"><h1>Your favorites</h1><p class="sub">Recipes you saved, all in one place.</p></div>' +
    (list.length ? '<div class="grid">' + list.map(card).join("") + '</div>' :
      empty("heart", "No favorites yet", "Tap the heart on any recipe to keep it here.", '<button class="btn primary" type="button" data-act="nav" data-v="explore">Browse recipes</button>')) + footer();
}

/* planner */
function planGet(d, m){ return store.plan[d] && store.plan[d][m]; }
function planSet(d, m, id){ if (!store.plan[d]) store.plan[d] = {}; if (id) store.plan[d][m] = id; else delete store.plan[d][m]; save(); }
function planIds(){
  var ids = [];
  Object.keys(store.plan).forEach(function(d){ Object.keys(store.plan[d]).forEach(function(m){ var id = store.plan[d][m]; if (id && ids.indexOf(id) < 0 && getRecipe(id)) ids.push(id); }); });
  return ids;
}
function viewPlan(){
  var today = (new Date().getDay() + 6) % 7;
  var n = planIds().length;
  return '<div class="page-h"><h1>Weekly meal planner</h1><p class="sub">Plan the week, then turn it into one shopping list.</p></div>' +
    '<div class="d-actions" style="margin-bottom:18px"><button class="btn primary" type="button" data-act="plan-to-list"' + (n ? "" : " disabled") + '>' + ic("cart", 18) + ' Add plan to shopping list</button><button class="btn" type="button" data-act="plan-clear"' + (n ? "" : " disabled") + '>' + ic("trash", 18) + ' Clear week</button></div>' +
    '<div class="week">' + DAYS.map(function(d, di){
      return '<section class="day' + (di === today ? " today" : "") + '" aria-label="' + d + '"><h2>' + d + (di === today ? '<span class="pill">Today</span>' : "") + '</h2>' +
        MEALS.map(function(m){
          var id = planGet(di, m), r = id && getRecipe(id);
          if (r) return '<div class="slot"><span class="slot-l">' + m + '</span><div class="fill">' + mini(r) + '<button class="nm" type="button" data-act="open" data-id="' + esc(r.id) + '">' + esc(r.n) + '</button><button class="x" type="button" data-act="plan-rm" data-d="' + di + '" data-m="' + m + '" aria-label="Remove ' + esc(r.n) + ' from ' + d + ' ' + m + '">' + ic("x", 16) + '</button></div></div>';
          return '<div class="slot"><span class="slot-l">' + m + '</span><button class="slot empty" type="button" data-act="plan-pick" data-d="' + di + '" data-m="' + m + '" aria-label="Add ' + m + ' on ' + d + '">' + ic("plus", 16) + ' Add</button></div>';
        }).join("") + '</section>';
    }).join("") + '</div>' +
    '<p class="hint" style="margin-top:14px">Planned recipes are added to the shopping list at their standard serving size.</p>';
}
function pickList(q, meal){
  var list = filterRecipes(allRecipes(), { q:q });
  if (meal) list.sort(function(a, b){ return (b.cat.indexOf(meal) >= 0) - (a.cat.indexOf(meal) >= 0); });
  return list.length ? list.map(function(r){ return '<button type="button" data-act="plan-set" data-id="' + esc(r.id) + '">' + mini(r) + '<span><b>' + esc(r.n) + '</b><br><span class="hint">' + esc(r.c) + ' · ' + total(r) + ' min</span></span></button>'; }).join("") : '<p class="sub">No recipes match.</p>';
}

/* shopping list */
function listItems(){
  var items = aggregate(store.list.sel, getRecipe);
  store.list.extra.forEach(function(x){ items.push({ key:"x:" + x.id, name:x.name, u:"", q:null, from:[], extra:true }); });
  return items;
}
function viewList(){
  var sel = store.list.sel.map(function(x){ return { x:x, r:getRecipe(x.id) }; }).filter(function(o){ return o.r; });
  var items = listItems();
  var open = items.filter(function(i){ return !store.list.checks[i.key]; });
  var done = items.filter(function(i){ return store.list.checks[i.key]; });
  var li = function(i){
    var qt = i.extra ? "" : (i.q == null ? "as needed" : qtyText(i.q, i.u));
    if (!i.extra && i.q == null && i.u) qt = i.u;
    return '<li class="' + (store.list.checks[i.key] ? "done" : "") + '"><label><input type="checkbox" data-act="check" data-k="' + esc(i.key) + '"' + (store.list.checks[i.key] ? " checked" : "") + '><span class="q">' + esc(qt) + '</span><span class="nm">' + esc(i.name) + '</span></label>' + (i.extra ? '<button class="icon-btn" style="width:36px;height:36px" type="button" data-act="list-rm-extra" data-k="' + esc(i.key) + '" aria-label="Remove ' + esc(i.name) + '">' + ic("x", 14) + '</button>' : "") + '</li>';
  };
  return '<div class="page-h"><h1>Shopping list</h1><p class="sub">Quantities add up across all the recipes you choose.</p></div><div class="two">' +
    '<section class="panel" aria-labelledby="h-lr"><h2 id="h-lr">Recipes in this list</h2>' +
      (sel.length ? sel.map(function(o){ return '<div class="lrow"><span class="nm">' + esc(o.r.n) + '</span><span class="stepper"><button type="button" data-act="lserv" data-id="' + esc(o.r.id) + '" data-d="-1" aria-label="Fewer servings of ' + esc(o.r.n) + '">' + ic("minus", 14) + '</button><span aria-label="' + o.x.s + ' servings">' + o.x.s + '</span><button type="button" data-act="lserv" data-id="' + esc(o.r.id) + '" data-d="1" aria-label="More servings of ' + esc(o.r.n) + '">' + ic("plus", 14) + '</button></span><button class="icon-btn" style="width:36px;height:36px" type="button" data-act="lrm" data-id="' + esc(o.r.id) + '" aria-label="Remove ' + esc(o.r.n) + '">' + ic("x", 14) + '</button></div>'; }).join("") : '<p class="sub">No recipes yet. Add some below.</p>') +
      '<div class="addrow"><div class="field"><label class="sr" for="list-sel">Add a recipe</label><select id="list-sel"><option value="">Choose a recipe</option>' + allRecipes().map(function(r){ return '<option value="' + esc(r.id) + '">' + esc(r.n) + '</option>'; }).join("") + '</select></div><button class="btn" type="button" data-act="list-add-sel">Add</button></div>' +
      '<div class="bar"><button class="btn small" type="button" data-act="list-from-plan">From meal plan</button><button class="btn small" type="button" data-act="list-from-fav">From favorites</button></div>' +
    '</section>' +
    '<section class="panel" aria-labelledby="h-li"><h2 id="h-li">Items <span class="pill sage">' + done.length + ' of ' + items.length + ' done</span></h2>' +
      (items.length ? '<ul class="items">' + open.map(li).join("") + done.map(li).join("") + '</ul>' : empty("cart", "Your list is empty", "Add a recipe, or a custom item below.")) +
      '<form class="addrow" data-form="extra"><div class="field"><label class="sr" for="extra-t">Add your own item</label><input id="extra-t" type="text" maxlength="60" placeholder="Add your own item, e.g. milk" autocomplete="off"></div><button class="btn" type="submit">Add</button></form>' +
      '<div class="bar"><button class="btn small" type="button" data-act="list-copy"' + (items.length ? "" : " disabled") + '>' + ic("copy", 16) + ' Copy list</button><button class="btn small" type="button" data-act="list-clear-done"' + (done.length ? "" : " disabled") + '>Clear checked</button><button class="btn small" type="button" data-act="list-clear"' + (items.length ? "" : " disabled") + '>' + ic("trash", 16) + ' Clear all</button></div>' +
    '</section></div>';
}
function listAdd(id, s, quiet){
  var r = getRecipe(id); if (!r) return false;
  var found = store.list.sel.filter(function(x){ return x.id === id; })[0];
  if (found){ if (quiet) return false; if (s) found.s = s; }
  else store.list.sel.push({ id:id, s:s || r.s });
  save(); updateBadge(); return true;
}
function updateBadge(){
  var n = listItems().filter(function(i){ return !store.list.checks[i.key]; }).length;
  var b = $("#cart-btn");
  if (b) b.innerHTML = ic("cart", 20) + (n ? '<span class="badge-n" aria-hidden="true">' + (n > 99 ? "99+" : n) + '</span>' : "");
  if (b) b.setAttribute("aria-label", "Shopping list" + (n ? ", " + n + " items to buy" : ""));
}

/* AI kitchen */
function viewAI(){
  var a = S.ai, f = a.form;
  var status = a.avail === "checking" ? '<div class="notice">' + ic("info", 20) + '<p>Checking whether Claude is connected to this page.</p></div>' :
    a.avail ? '<div class="notice">' + ic("spark", 20) + '<p><b>Claude is connected.</b> Generated recipes are written by AI using your own Claude account, and you are asked for permission the first time.</p></div>' :
    '<div class="notice warn">' + ic("info", 20) + '<p><b>AI is not connected in this view.</b> The generator will show matching sample recipes from the Flavorly library instead. These are not written by AI.</p></div>';
  return '<div class="page-h"><h1>AI Recipe Kitchen</h1><p class="sub">List what you have at home and get recipes built around it.</p></div>' +
    '<div id="ai-status" style="margin-bottom:18px">' + status + '</div>' +
    '<div class="ai-grid"><form class="panel" data-form="ai" aria-labelledby="h-ai"><h2 id="h-ai">What do you have?</h2><div class="form-grid">' +
      '<div class="field full"><label for="ai-ing">Ingredients you have</label><textarea id="ai-ing" data-aibind="ing" placeholder="potatoes, onions, tomatoes, rice" required>' + esc(f.ing) + '</textarea><span class="hint">Separate with commas. <button type="button" class="chip" style="min-height:30px;padding:0 10px;font-size:.82rem" data-act="ai-example">Use an example</button></span></div>' +
      selectHtml("ai-cuisine", "Preferred cuisine", "cuisine", OPT_CUISINE, f.cuisine).replace('data-bind="cuisine"', 'data-aibind="cuisine"') +
      selectHtml("ai-diet", "Dietary preference", "diet", OPT_DIET, f.diet).replace('data-bind="diet"', 'data-aibind="diet"') +
      selectHtml("ai-time", "Maximum cooking time", "time", OPT_TIME, f.time).replace('data-bind="time"', 'data-aibind="time"') +
      selectHtml("ai-diff", "Difficulty", "diff", OPT_DIFF, f.diff).replace('data-bind="diff"', 'data-aibind="diff"') +
      '<div class="full"><button class="btn primary" type="submit" id="ai-go"' + (a.state === "loading" ? " disabled" : "") + '>' + ic("spark", 18) + ' Generate recipes</button></div></div></form>' +
    '<div id="ai-out" aria-live="polite">' + aiOut() + '</div></div>';
}
function aiCard(r, info){
  var have = info ? info.have : r.have, need = info ? info.missing : r.need;
  return '<article class="aicard"><div class="th">' + art(r) + '</div><div class="bd"><h3>' + esc(r.n) + '</h3>' +
    (r.desc ? '<p class="sub">' + esc(r.desc) + '</p>' : "") +
    '<div class="card-meta">' + dietDot(r.d) + '<span>' + esc(r.c) + '</span><span aria-hidden="true">·</span><span>' + total(r) + ' min</span><span aria-hidden="true">·</span><span>' + esc(r.df) + '</span><span aria-hidden="true">·</span><span>Serves ' + r.s + '</span></div>' +
    (have && have.length ? '<div class="tags" aria-label="You have">' + have.map(function(x){ return '<span class="tag have">' + esc(x) + '</span>'; }).join("") + '</div>' : "") +
    (need && need.length ? '<div class="tags" aria-label="You will need">' + need.map(function(x){ return '<span class="tag need">+ ' + esc(x) + '</span>'; }).join("") + '</div>' : "") +
    '<div class="d-actions"><button class="btn primary small" type="button" data-act="open" data-id="' + esc(r.id) + '">View recipe</button>' +
    (r.ai ? '<button class="btn small" type="button" data-act="ai-save" data-id="' + esc(r.id) + '">' + ic("heart", 16) + ' Save</button>' : "") + '</div></div></article>';
}
function aiOut(){
  var a = S.ai;
  if (a.state === "loading") return '<div class="panel" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:center;gap:12px"><span class="spin"></span><p><b>Claude is writing your recipes.</b> This can take up to a minute.</p></div><div><button class="btn small" type="button" data-act="ai-stop">Stop</button></div></div><div class="skel"></div><div class="skel"></div>';
  if (a.state === "ok") return '<h2 style="margin-bottom:10px">Recipes by Claude <span class="pill">' + ic("spark", 14) + ' AI-generated</span></h2><div class="notice warn" style="margin-bottom:14px">' + ic("warn", 20) + '<p>AI can make mistakes. Check ingredients for allergens and make sure meat, eggs and rice are cooked through.</p></div>' + a.results.map(function(r){ return aiCard(r); }).join("");
  if (a.state === "fallback"){
    return '<h2 style="margin-bottom:10px">Sample recipe matches</h2><div class="notice warn" style="margin-bottom:14px">' + ic("info", 20) + '<p><b>These are not AI-generated.</b> ' + esc(a.msg) + ' They come from Flavorly\'s built-in library and are ranked by how many of your ingredients they use.</p></div>' +
      (a.matches.length ? a.matches.slice(0, 5).map(function(m){ return aiCard(m.r, m); }).join("") : empty("search", "No sample recipe matches", "Try listing more ingredients or relaxing the filters."));
  }
  if (a.state === "error") return '<div class="notice err">' + ic("warn", 20) + '<p>' + esc(a.msg) + '</p></div><div class="bar"><button class="btn small primary" type="button" data-act="ai-retry">Try again</button><button class="btn small" type="button" data-act="ai-sample">Show sample matches instead</button></div>';
  return empty("spark", "Your recipe ideas appear here", "Enter what you have, choose your preferences and press Generate.") + (a.msg ? '<p class="hint" style="margin-top:10px">' + esc(a.msg) + '</p>' : "");
}
function refreshAI(){
  var o = $("#ai-out"); if (o) o.innerHTML = aiOut();
  var g = $("#ai-go"); if (g) g.disabled = S.ai.state === "loading";
  var st = $("#ai-status"); if (st && S.view === "ai") st.innerHTML = viewAI().match(/<div id="ai-status"[^>]*>([\s\S]*?)<\/div><div class="ai-grid">/)[1];
}
function getSample(){
  if (!S.ai.sp){
    S.ai.sp = (window.claude && typeof window.claude.use === "function") ? window.claude.use("sample").catch(function(){ return null; }) : Promise.resolve(null);
  }
  return S.ai.sp;
}
function aiFallback(reason){
  var f = S.ai.form;
  S.ai.matches = matchPantry(allRecipes().filter(function(r){ return !r.ai; }), parsePantry(f.ing), f);
  S.ai.state = "fallback"; S.ai.msg = reason;
  refreshAI();
}
var HIDE_CODES = ["not_granted","sampling_disabled","not_declared","capability_disabled","capability_removed"];
function aiError(e){
  var code = e && e.code;
  if (code === "cancelled"){ S.ai.state = "idle"; S.ai.msg = "Stopped. Nothing was generated."; refreshAI(); return; }
  if (HIDE_CODES.indexOf(code) >= 0){
    S.ai.avail = false;
    aiFallback(code === "not_granted" ? "You did not allow this page to use Claude, so AI generation is off." : "Claude is not available for this account.");
    return;
  }
  var msgs = {
    rate_limited:"You have reached a usage or rate limit. Wait a little, then try again.",
    session_expired:"Your Claude session expired. Sign in again, then retry.",
    refused:"Claude could not help with that request. Try rewording your ingredient list.",
    invalid_json:"Claude's answer could not be read as recipes. Try again, or list fewer ingredients.",
    empty_completion:"Claude sent back an empty answer. Try again with a slightly different request.",
    prompt_too_large:"The ingredient list is too long. Shorten it and try again."
  };
  S.ai.state = "error"; S.ai.msg = msgs[code] || "Something went wrong reaching Claude. Try again in a moment.";
  refreshAI();
}
function aiGenerate(){
  var f = S.ai.form;
  if (!f.ing.trim()){ S.ai.state = "idle"; S.ai.msg = "Add at least one ingredient first."; refreshAI(); var t = $("#ai-ing"); if (t) t.focus(); return; }
  S.ai.state = "loading"; S.ai.msg = ""; refreshAI();
  var opts = {
    ing:f.ing,
    cuisine:f.cuisine,
    diet:(OPT_DIET.filter(function(o){ return o[0] === f.diet; })[0] || ["",""])[1].replace(/^Any diet$/, ""),
    time:f.time,
    diff:f.diff
  };
  getSample().then(function(sample){
    if (!sample){ S.ai.avail = false; aiFallback("AI is not available in this view."); return; }
    S.ai.avail = true;
    var ctl = new AbortController();
    S.ai.ctl = ctl;
    return sample.json(buildPrompt(opts), { signal:ctl.signal, modelTier:"default", cache:false }).then(function(data){
      var arr = Array.isArray(data) ? data : (data && Array.isArray(data.recipes) ? data.recipes : []);
      var now = Date.now();
      var res = arr.map(function(o, i){ return normAI(o, i, now); }).filter(Boolean).slice(0, 4);
      if (!res.length) throw { code:"invalid_json", message:"No usable recipes" };
      S.ai.results = res; S.ai.state = "ok"; S.ai.msg = "";
      refreshAI();
    }, function(e){ aiError(e); });
  }).catch(function(e){ aiError(e); });
}

/* ---------- navigation ---------- */
var NAV = [["home","Home","home"],["explore","Explore","search"],["ai","AI Kitchen","spark"],["plan","Planner","cal"],["saved","Favorites","heart"]];
function buildNav(){
  var h = NAV.map(function(n){ return '<a href="#' + n[0] + '" data-act="nav" data-v="' + n[0] + '">' + ic(n[2], 20) + '<span>' + n[1] + '</span></a>'; }).join("");
  $("#nav-top").innerHTML = h; $("#nav-bottom").innerHTML = h;
}
function updateNav(){
  $$("#nav-top a, #nav-bottom a").forEach(function(a){
    if (a.getAttribute("data-v") === S.view) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  var c = $("#cart-btn"); if (c) c.setAttribute("aria-current", S.view === "list" ? "page" : "false");
}
function render(){
  var app = $("#app"), html = "";
  if (S.view === "detail"){
    var r = getRecipe(S.rid);
    if (!r){ S.view = "home"; }
    else html = viewDetail(r);
  }
  if (S.view === "home") html = viewHome();
  else if (S.view === "explore") html = viewExplore();
  else if (S.view === "ai") html = viewAI();
  else if (S.view === "plan") html = viewPlan();
  else if (S.view === "list") html = viewList();
  else if (S.view === "saved") html = viewSaved();
  app.style.animation = "none"; void app.offsetWidth; app.style.animation = "";
  app.innerHTML = html;
  if (S.view === "explore") renderResults();
  updateNav(); updateBadge();
  try { D.title = S.view === "detail" ? (getRecipe(S.rid).n + " · Flavorly") : "Flavorly"; } catch(e){}
}
function go(view, opts){
  closeDialog();
  if (S.cook) closeCook(true);
  if (view !== "detail") S.prev = S.view === "detail" ? S.prev : S.view;
  S.view = view;
  if (opts && opts.rid){ S.rid = opts.rid; }
  render();
  window.scrollTo(0, 0);
  try { if (VIEWS.indexOf(view) >= 0 && location.hash !== "#" + view) history.replaceState(null, "", "#" + view); } catch(e){}
  var app = $("#app"); if (app && !(opts && opts.keepFocus)) app.focus({ preventScroll:true });
}
function openRecipe(id){
  var r = getRecipe(id); if (!r) return;
  if (S.view !== "detail") S.prev = S.view;
  S.star = 0;
  store.recent = [id].concat(store.recent.filter(function(x){ return x !== id; })).slice(0, 10); save();
  S.view = "detail"; S.rid = id;
  render(); window.scrollTo(0, 0);
  $("#app").focus({ preventScroll:true });
}

/* ---------- favorites ---------- */
function toggleFav(id){
  var r = getRecipe(id); if (!r) return;
  var i = store.fav.indexOf(id);
  if (i >= 0) store.fav.splice(i, 1);
  else {
    store.fav.push(id);
    if (r.ai && !store.custom.some(function(c){ return c.id === id; })) store.custom.push(r);
  }
  save();
  var f = isFav(id);
  $$('.fav[data-id="' + id + '"]').forEach(function(b){
    b.classList.toggle("on", f); b.setAttribute("aria-pressed", String(f));
    b.setAttribute("aria-label", (f ? "Remove from favorites: " : "Add to favorites: ") + r.n);
  });
  $$('.btn[data-act="fav"][data-id="' + id + '"]').forEach(function(b){ b.setAttribute("aria-pressed", String(f)); var t = $(".fav-t", b); if (t) t.textContent = f ? "Saved" : "Save"; });
  toast(f ? "Saved to favorites" : "Removed from favorites");
  if (S.view === "saved") render();
}

/* ---------- dialogs ---------- */
function openDialog(title, body){
  closeDialog();
  S.dlgFrom = D.activeElement;
  $("#overlay").innerHTML = '<div class="scrim"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><div class="dlg-h"><h2 id="dlg-t">' + esc(title) + '</h2><button class="icon-btn" type="button" data-act="dlg-close" aria-label="Close">' + ic("x", 18) + '</button></div>' + body + '</div></div>';
  S.dlg = true;
  var first = $("#overlay input, #overlay select, #overlay textarea, #overlay button.btn");
  if (first) first.focus(); else { var c = $("#overlay [data-act='dlg-close']"); if (c) c.focus(); }
}
function closeDialog(){
  if (!S.dlg) return;
  $("#overlay").innerHTML = ""; S.dlg = null;
  var f = S.dlgFrom; S.dlgFrom = null;
  try { if (f && f.focus && D.body.contains(f)) f.focus(); } catch(e){}
}
function trapFocus(container, e){
  var f = $$('button:not([disabled]),input:not([disabled]),select,textarea,a[href],[tabindex]:not([tabindex="-1"])', container).filter(function(el){ return el.offsetParent !== null || el === D.activeElement; });
  if (!f.length) return;
  var first = f[0], last = f[f.length - 1];
  if (e.shiftKey && D.activeElement === first){ e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && D.activeElement === last){ e.preventDefault(); first.focus(); }
}
function planDialog(id){
  var r = getRecipe(id); if (!r) return;
  var meal = MEALS.filter(function(m){ return r.cat.indexOf(m) >= 0; })[0] || "Dinner";
  var today = (new Date().getDay() + 6) % 7;
  openDialog("Add to meal plan",
    '<p class="sub" style="margin-bottom:14px">' + esc(r.n) + '</p><div class="form-grid">' +
    '<div class="field"><label for="pd-day">Day</label><select id="pd-day">' + DAYS.map(function(d, i){ return '<option value="' + i + '"' + (i === today ? " selected" : "") + '>' + d + '</option>'; }).join("") + '</select></div>' +
    '<div class="field"><label for="pd-meal">Meal</label><select id="pd-meal">' + MEALS.map(function(m){ return '<option' + (m === meal ? " selected" : "") + '>' + m + '</option>'; }).join("") + '</select></div></div>' +
    '<div class="bar"><button class="btn primary" type="button" data-act="plan-confirm" data-id="' + esc(id) + '">Add to plan</button></div>');
}
function copyList(){
  var items = listItems();
  var text = items.map(function(i){ var q = i.extra ? "" : (i.q == null ? i.u : qtyText(i.q, i.u)); return "- " + (q ? q + " " : "") + i.name; }).join("\n");
  var fallback = function(){
    openDialog("Copy your list", '<div class="field"><label for="copy-t">Select all and copy</label><textarea id="copy-t" readonly rows="8">' + esc(text) + '</textarea></div>');
    var t = $("#copy-t"); if (t){ t.focus(); t.select(); }
  };
  try { navigator.clipboard.writeText(text).then(function(){ toast("List copied"); }, fallback); } catch(e){ fallback(); }
}

/* ---------- cooking mode ---------- */
var tickId = null, audio = null, wl = null;
function openCook(id){
  var r = getRecipe(id); if (!r) return;
  S.cook = { r:r, i:0, t:{}, panel:false, serv:S.serv[id] || r.s, steps:r.st.map(parseStep), from:D.activeElement };
  renderCook();
  tickId = setInterval(tick, 250);
  try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function(l){ wl = l; }, function(){}); } catch(e){}
  var h = $("#cook .cook-top button"); if (h) h.focus();
}
function closeCook(silent){
  if (!S.cook) return;
  clearInterval(tickId); tickId = null;
  try { if (wl){ wl.release(); wl = null; } } catch(e){}
  var from = S.cook.from;
  S.cook = null; $("#cook").innerHTML = "";
  if (!silent){ try { if (from && from.focus) from.focus(); } catch(e){} }
}
function timerOf(i){ var c = S.cook; return c.t[i]; }
function ensureTimer(i, sec){ var c = S.cook; if (!c.t[i]) c.t[i] = { tot:sec, rem:sec, run:false, end:0, done:false }; return c.t[i]; }
function renderCook(){
  var c = S.cook, r = c.r, st = c.steps[c.i], n = c.steps.length;
  var t = c.t[c.i] || (st.sec ? ensureTimer(c.i, st.sec) : null);
  var timerHtml = "";
  if (t){
    timerHtml = '<div class="timer' + (t.done ? " done" : "") + '" id="ck-timer"><span class="time" id="ck-time" role="timer" aria-label="Time left">' + fmtTime(t.rem) + '</span>' +
      (t.done ? '<b>Time is up</b>' : "") +
      '<button class="btn primary" type="button" data-act="ck-toggle" id="ck-toggle">' + (t.run ? ic("pause", 18) + " Pause" : ic("play", 18) + (t.rem < t.tot && !t.done ? " Resume" : " Start")) + '</button>' +
      '<button class="btn" type="button" data-act="ck-reset">Reset</button><button class="btn small" type="button" data-act="ck-add">+1 min</button></div>';
  } else {
    timerHtml = '<div class="timer"><span class="sub">No timer set for this step.</span><button class="btn small" type="button" data-act="ck-set" data-s="60">1 min</button><button class="btn small" type="button" data-act="ck-set" data-s="300">5 min</button><button class="btn small" type="button" data-act="ck-set" data-s="600">10 min</button></div>';
  }
  $("#cook").innerHTML = '<div class="cook" role="dialog" aria-modal="true" aria-label="Cooking mode: ' + esc(r.n) + '"><div class="cook-in">' +
    '<div class="cook-top"><button class="icon-btn" type="button" data-act="ck-close" aria-label="Exit cooking mode">' + ic("x", 18) + '</button><div class="t"><b>' + esc(r.n) + '</b><span class="hint">Step ' + (c.i + 1) + ' of ' + n + '</span></div>' +
    '<button class="btn small" type="button" data-act="ck-ings" aria-expanded="' + c.panel + '">' + ic("list", 16) + ' Ingredients</button></div>' +
    '<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + (c.i + 1) + '"><i style="width:' + Math.round((c.i + 1) / n * 100) + '%"></i></div>' +
    (c.panel ? '<div class="cook-ings">' + ingHtml(r, c.serv) + '</div>' : "") +
    '<div class="cook-step"><p class="big">' + esc(st.t) + '</p>' + timerHtml + '<div id="ck-others"></div></div>' +
    '<div class="cook-nav"><button class="btn" type="button" data-act="ck-prev"' + (c.i === 0 ? " disabled" : "") + '>' + ic("left", 20) + ' Back</button>' +
    '<button class="btn primary" type="button" data-act="ck-next">' + (c.i === n - 1 ? ic("check", 20) + " Finish" : "Next " + ic("right", 20)) + '</button></div></div></div>';
  updateOthers();
}
function updateOthers(){
  var c = S.cook, el = $("#ck-others"); if (!c || !el) return;
  var run = Object.keys(c.t).filter(function(k){ return +k !== c.i && c.t[k].run; });
  el.innerHTML = run.length ? '<p class="hint">Also running: ' + run.map(function(k){ return 'Step ' + (+k + 1) + ' (' + fmtTime(c.t[k].rem) + ')'; }).join(", ") + '</p>' : "";
}
function ensureAudio(){
  try { if (!audio){ var C = window.AudioContext || window.webkitAudioContext; if (C) audio = new C(); } if (audio && audio.state === "suspended") audio.resume(); } catch(e){}
}
function beep(){
  try {
    ensureAudio(); if (!audio) return;
    [0, .35, .7].forEach(function(d){
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = "sine"; o.frequency.value = 880; g.gain.value = .0001;
      o.connect(g); g.connect(audio.destination);
      var t0 = audio.currentTime + d;
      g.gain.exponentialRampToValueAtTime(.25, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .28);
      o.start(t0); o.stop(t0 + .3);
    });
  } catch(e){}
  try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch(e){}
}
function tick(){
  var c = S.cook; if (!c) return;
  var now = Date.now(), finished = false;
  Object.keys(c.t).forEach(function(k){
    var t = c.t[k]; if (!t.run) return;
    t.rem = Math.max(0, Math.ceil((t.end - now) / 1000));
    if (t.rem <= 0){ t.run = false; t.done = true; finished = true; toast("Timer finished for step " + (+k + 1)); beep(); if (+k === c.i) renderCook(); }
  });
  var cur = c.t[c.i], el = $("#ck-time");
  if (cur && el && !finished) el.textContent = fmtTime(cur.rem);
  updateOthers();
}
function ckAct(a, el){
  var c = S.cook; if (!c) return;
  var n = c.steps.length;
  if (a === "ck-close") closeCook();
  else if (a === "ck-prev"){ if (c.i > 0){ c.i--; renderCook(); } }
  else if (a === "ck-next"){ if (c.i < n - 1){ c.i++; renderCook(); } else { closeCook(); toast("Enjoy your meal!"); } }
  else if (a === "ck-ings"){ c.panel = !c.panel; renderCook(); }
  else if (a === "ck-toggle"){
    var t = c.t[c.i]; if (!t) return; ensureAudio();
    if (t.run){ t.rem = Math.max(0, Math.ceil((t.end - Date.now()) / 1000)); t.run = false; }
    else { if (t.done || t.rem <= 0){ t.rem = t.tot; t.done = false; } t.end = Date.now() + t.rem * 1000; t.run = true; }
    renderCook();
  }
  else if (a === "ck-reset"){ var t2 = c.t[c.i]; if (t2){ t2.run = false; t2.done = false; t2.rem = t2.tot; renderCook(); } }
  else if (a === "ck-add"){ var t3 = c.t[c.i]; if (t3){ t3.tot += 60; t3.rem += 60; t3.done = false; if (t3.run) t3.end += 60000; renderCook(); } }
  else if (a === "ck-set"){ var s = parseInt(el.getAttribute("data-s"), 10); ensureTimer(c.i, s); ensureAudio(); renderCook(); }
  var tgt = $('#cook [data-act="' + a + '"]:not([disabled])') || $('#cook [data-act="ck-next"]');
  if (tgt) tgt.focus();
}

/* ---------- events ---------- */
D.addEventListener("click", function(e){
  if (e.target.classList && e.target.classList.contains("scrim")){ closeDialog(); return; }
  var el = e.target.closest("[data-act]"); if (!el) return;
  var a = el.getAttribute("data-act"), id = el.getAttribute("data-id");
  if (a.indexOf("ck-") === 0){ ckAct(a, el); return; }
  if (a === "check") return;
  if (a === "nav"){ e.preventDefault(); go(el.getAttribute("data-v")); }
  else if (a === "skip"){ e.preventDefault(); $("#app").focus(); }
  else if (a === "open") openRecipe(id);
  else if (a === "fav") toggleFav(id);
  else if (a === "back"){ var p = S.prev && S.prev !== "detail" ? S.prev : "home"; go(p); }
  else if (a === "theme"){ store.theme = isDark() ? "light" : "dark"; save(); applyTheme(); }
  else if (a === "surprise"){
    var pool = allRecipes(); var r = pool[Math.floor(Math.random() * pool.length)];
    toast("Surprise! Try " + r.n); openRecipe(r.id);
  }
  else if (a === "cat"){ S.ex = { q:"", cat:el.getAttribute("data-v"), cuisine:"", time:"", diet:"", diff:"" }; go("explore"); }
  else if (a === "excat"){ var v = el.getAttribute("data-v"); S.ex.cat = S.ex.cat === v ? "" : v; syncExplore(); }
  else if (a === "exclear"){ S.ex = { q:"", cat:"", cuisine:"", time:"", diet:"", diff:"" }; syncExplore(); var q = $("#ex-q"); if (q) q.focus(); }
  else if (a === "serv"){
    var r2 = getRecipe(S.rid); if (!r2) return;
    var cur = S.serv[r2.id] || r2.s;
    S.serv[r2.id] = Math.max(1, Math.min(24, cur + parseInt(el.getAttribute("data-d"), 10)));
    updateServings(r2);
  }
  else if (a === "cook") openCook(id);
  else if (a === "plan-dlg") planDialog(id);
  else if (a === "plan-confirm"){
    var d = parseInt($("#pd-day").value, 10), m = $("#pd-meal").value;
    planSet(d, m, id); closeDialog(); toast("Added to " + DAYS[d] + " " + m.toLowerCase());
  }
  else if (a === "plan-pick"){
    S.pick = { d:parseInt(el.getAttribute("data-d"), 10), m:el.getAttribute("data-m") };
    openDialog("Choose " + S.pick.m.toLowerCase() + " for " + DAYS[S.pick.d],
      '<div class="field"><label for="pick-q">Search recipes</label><input id="pick-q" type="search" autocomplete="off" placeholder="Name or ingredient"></div><div class="pick" id="pick-list">' + pickList("", S.pick.m) + '</div>');
  }
  else if (a === "plan-set"){
    if (!S.pick) return;
    planSet(S.pick.d, S.pick.m, id); S.pick = null; closeDialog(); render(); toast("Meal planned");
  }
  else if (a === "plan-rm"){ planSet(el.getAttribute("data-d"), el.getAttribute("data-m"), null); render(); }
  else if (a === "plan-clear"){ store.plan = {}; save(); render(); toast("Week cleared"); }
  else if (a === "plan-to-list"){
    var ids = planIds(), added = 0;
    ids.forEach(function(x){ if (listAdd(x, 0, true)) added++; });
    toast(added ? "Added " + added + (added === 1 ? " recipe" : " recipes") + " to your list" : "Everything is already on your list"); updateBadge();
  }
  else if (a === "list-add"){
    var rr = getRecipe(id), had = store.list.sel.some(function(x){ return x.id === id; });
    if (had && !S.serv[id]) toast(rr.n + " is already on your list");
    else { listAdd(id, S.serv[id] || 0); toast(had ? "Updated servings on your list" : "Added " + rr.n + " to your list"); }
  }
  else if (a === "list-add-sel"){ var sel = $("#list-sel"); if (sel && sel.value){ listAdd(sel.value, 0); render(); toast("Recipe added"); } else toast("Choose a recipe first"); }
  else if (a === "list-from-plan"){ var n2 = 0; planIds().forEach(function(x){ if (listAdd(x, 0, true)) n2++; }); render(); toast(n2 ? "Added " + n2 + " from your plan" : "Nothing new in your plan"); }
  else if (a === "list-from-fav"){ var n3 = 0; store.fav.forEach(function(x){ if (listAdd(x, 0, true)) n3++; }); render(); toast(n3 ? "Added " + n3 + " favorites" : "Nothing new in your favorites"); }
  else if (a === "lserv"){
    var it = store.list.sel.filter(function(x){ return x.id === id; })[0];
    if (it){ it.s = Math.max(1, Math.min(24, it.s + parseInt(el.getAttribute("data-d"), 10))); save(); render(); var nb = $('[data-act="lserv"][data-id="' + id + '"][data-d="' + el.getAttribute("data-d") + '"]'); if (nb) nb.focus(); }
  }
  else if (a === "lrm"){ store.list.sel = store.list.sel.filter(function(x){ return x.id !== id; }); save(); render(); }
  else if (a === "list-rm-extra"){ var k = el.getAttribute("data-k"); store.list.extra = store.list.extra.filter(function(x){ return "x:" + x.id !== k; }); delete store.list.checks[k]; save(); render(); }
  else if (a === "list-clear-done"){
    var chk = store.list.checks; store.list.extra = store.list.extra.filter(function(x){ return !chk["x:" + x.id]; }); store.list.checks = {}; save(); render(); toast("Checked items kept off the list");
  }
  else if (a === "list-clear"){
    if (el.getAttribute("data-sure")){ store.list = { sel:[], checks:{}, extra:[] }; save(); render(); toast("List cleared"); }
    else { el.setAttribute("data-sure", "1"); el.textContent = "Tap again to confirm"; setTimeout(function(){ if (el.isConnected){ el.removeAttribute("data-sure"); el.innerHTML = ic("trash", 16) + " Clear all"; } }, 3500); }
  }
  else if (a === "list-copy") copyList();
  else if (a === "dlg-close") closeDialog();
  else if (a === "ai-example"){ S.ai.form.ing = "potatoes, onions, tomatoes, rice"; var ta = $("#ai-ing"); if (ta){ ta.value = S.ai.form.ing; ta.focus(); } }
  else if (a === "ai-stop"){ try { if (S.ai.ctl) S.ai.ctl.abort(); } catch(err){} }
  else if (a === "ai-retry") aiGenerate();
  else if (a === "ai-sample") aiFallback("You chose to see sample matches.");
  else if (a === "ai-save"){ toggleSaveAI(id); }
});
function toggleSaveAI(id){
  if (!isFav(id)) toggleFav(id); else toast("Already saved to favorites");
}
D.addEventListener("change", function(e){
  var el = e.target;
  if (el.matches && el.matches('input[data-act="check"]')){
    var k = el.getAttribute("data-k");
    if (el.checked) store.list.checks[k] = true; else delete store.list.checks[k];
    save(); render(); updateBadge();
    var again = $$('input[data-act="check"]').filter(function(x){ return x.getAttribute("data-k") === k; })[0]; if (again) again.focus();
    return;
  }
  var b = el.getAttribute && el.getAttribute("data-bind");
  if (b && S.view === "explore"){ S.ex[b] = el.value; syncExplore(); return; }
  var ab = el.getAttribute && el.getAttribute("data-aibind");
  if (ab){ S.ai.form[ab] = el.value; return; }
  if (el.name === "stars"){
    S.star = parseInt(el.value, 10);
    $$("#stars label").forEach(function(l, i){ l.classList.toggle("on", i < S.star); });
  }
});
D.addEventListener("input", function(e){
  var el = e.target;
  var b = el.getAttribute && el.getAttribute("data-bind");
  if (b === "q" && S.view === "explore"){ S.ex.q = el.value; renderResults(); return; }
  var ab = el.getAttribute && el.getAttribute("data-aibind");
  if (ab === "ing"){ S.ai.form.ing = el.value; return; }
  if (el.id === "pick-q" && S.pick){ var pl = $("#pick-list"); if (pl) pl.innerHTML = pickList(el.value, S.pick.m); }
});
D.addEventListener("submit", function(e){
  var f = e.target.getAttribute && e.target.getAttribute("data-form"); if (!f) return;
  e.preventDefault();
  if (f === "home-search"){ S.ex = { q:$("#home-q").value.trim(), cat:"", cuisine:"", time:"", diet:"", diff:"" }; go("explore"); }
  else if (f === "ex-search"){ var q = $("#ex-q"); if (q) q.blur(); }
  else if (f === "ai") aiGenerate();
  else if (f === "extra"){
    var inp = $("#extra-t"), v = inp.value.trim(); if (!v) return;
    store.list.extra.push({ id:Date.now().toString(36) + Math.floor(Math.random() * 1000), name:v.slice(0, 60) }); save(); render(); var nx = $("#extra-t"); if (nx) nx.focus();
  }
  else if (f === "review"){
    var id = e.target.getAttribute("data-id");
    if (!S.star){ toast("Choose a star rating first"); return; }
    var t = $("#rev-t").value.trim().slice(0, 500);
    var dt = new Date(); var ds = dt.toLocaleDateString(undefined, { year:"numeric", month:"short", day:"numeric" });
    (store.reviews[id] = store.reviews[id] || []).push({ r:S.star, t:t, d:ds }); save();
    S.star = 0; render(); toast("Thanks for your review");
    var rv = $("#h-rev"); if (rv) rv.scrollIntoView({ block:"center" });
  }
});
D.addEventListener("keydown", function(e){
  if (S.dlg){
    if (e.key === "Escape"){ e.preventDefault(); closeDialog(); }
    else if (e.key === "Tab") trapFocus($("#overlay"), e);
    return;
  }
  if (S.cook){
    var t = e.target && e.target.tagName;
    if (e.key === "Escape"){ closeCook(); }
    else if (e.key === "ArrowRight" && t !== "INPUT"){ ckAct("ck-next"); }
    else if (e.key === "ArrowLeft" && t !== "INPUT"){ ckAct("ck-prev"); }
    else if (e.key === "Tab") trapFocus($("#cook"), e);
  }
});
window.addEventListener("hashchange", function(){
  var h = (location.hash || "").replace("#", "");
  if (VIEWS.indexOf(h) >= 0 && h !== S.view) go(h, { keepFocus:true });
});

/* ---------- start ---------- */
function init(){
  load();
  buildNav();
  applyTheme();
  var h = ""; try { h = (location.hash || "").replace("#", ""); } catch(e){}
  if (VIEWS.indexOf(h) >= 0) S.view = h;
  render();
  getSample().then(function(s){
    S.ai.avail = !!s;
    if (S.view === "ai" && S.ai.state === "idle"){ var st = $("#ai-status"); if (st) st.innerHTML = viewAI().match(/<div id="ai-status"[^>]*>([\s\S]*?)<\/div><div class="ai-grid">/)[1]; }
  });
}
init();
})();
