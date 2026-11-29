/* Flavorly logic: pure helpers (no DOM access) */
var DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
var MEALS = ["Breakfast","Lunch","Dinner"];
var CUISINES = ["Indian","Italian","Chinese","Mexican","International"];
var CATS = ["Breakfast","Lunch","Dinner","Snacks","Desserts","Vegetarian","Vegan","Non-Vegetarian"];
var DIET_LABEL = { vegan:"Vegan", veg:"Vegetarian", nonveg:"Non-vegetarian" };
var HUES = [18,26,34,42,48,100,112,350];

function esc(s){
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c];
  });
}

/* ---------- icons ---------- */
var ICONS = {
  home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  heart:'<path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3 5 6.5 5c2 0 3.5 1 5.5 3 2-2 3.5-3 5.5-3C21 5 22.8 8.6 21.5 11.8 19.5 16.4 12 21 12 21z"/>',
  cart:'<path d="M3 4h2l2.4 10.5a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',
  flame:'<path d="M12 22c4 0 7-2.8 7-6.8 0-3-1.8-5-3.5-7-.4 1.6-1.3 2.6-2.5 3 .3-3.2-.9-6.2-4-8.2.2 3.6-1 4.9-2.5 6.7C5 11.4 5 13.4 5 15.2 5 19.2 8 22 12 22z"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  play:'<path d="M7 4.5v15l12-7.5z"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',
  shuffle:'<path d="M3 7h4c4 0 5 10 9 10h5M3 17h4c1.6 0 2.7-1.2 3.6-2.7M14 9.2c.8-1.3 1.2-2.2 2-2.2h5"/><path d="M18.5 4.5L21 7l-2.5 2.5M18.5 14.5L21 17l-2.5 2.5"/>',
  left:'<path d="M15 5l-7 7 7 7"/>',
  right:'<path d="M9 5l7 7-7 7"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  leaf:'<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19c3-5 6-8 10-10"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  warn:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  pot:'<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M2 10h2M20 10h2M9 6c0-1.5 1-1.5 1-3M14 6c0-1.5 1-1.5 1-3"/>',
  list2:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>'
};
function ic(name, size){
  size = size || 20;
  return '<svg class="ic" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || "") + '</svg>';
}

/* ---------- parsing & formatting ---------- */
function parseIng(s){
  var p = String(s).split("|");
  var q = p[0] === "" ? null : parseFloat(p[0]);
  if (q !== null && isNaN(q)) q = null;
  return { q:q, u:p[1] || "", n:p.slice(2).join("|") };
}
function parseStep(s){
  var m = /^([\s\S]*)~(\d+)$/.exec(String(s));
  return m ? { t:m[1].trim(), sec:parseInt(m[2], 10) } : { t:String(s), sec:0 };
}
var FR = [[0,""],[1/8,"⅛"],[1/4,"¼"],[1/3,"⅓"],[3/8,"⅜"],[1/2,"½"],[5/8,"⅝"],[2/3,"⅔"],[3/4,"¾"],[7/8,"⅞"],[1,""]];
function fmtQty(n){
  if (n >= 100) return String(Math.round(n / 5) * 5);
  if (n >= 10) return String(Math.round(n));
  var w = Math.floor(n), f = n - w, best = FR[0], bd = 9;
  for (var i = 0; i < FR.length; i++){
    var d = Math.abs(f - FR[i][0]);
    if (d < bd){ bd = d; best = FR[i]; }
  }
  if (bd > 0.04) return String(Math.round(n * 10) / 10);
  if (best[0] === 1){ w += 1; best = FR[0]; }
  if (w === 0 && best[1] === "") return String(Math.round(n * 100) / 100);
  return (w ? String(w) : "") + best[1];
}
function unitLabel(u, q){
  if (!u) return "";
  if (q != null && q > 1){
    if (u === "cup") return "cups";
    if (u === "can") return "cans";
    if (u === "pinch") return "pinches";
  }
  return u;
}
function qtyText(q, u){
  if (q == null) return u || "";
  return fmtQty(q) + (u ? (/^[a-z]/i.test(u) && u !== "" ? " " : "") + unitLabel(u, q) : "");
}
function scaleIng(r, serv){
  var f = serv / r.s;
  return r.ing.map(function(line){
    var p = parseIng(line);
    var q = p.q == null ? null : p.q * f;
    return { qty: qtyText(q, p.u), name: p.n, q:q, u:p.u };
  });
}
function fmtTime(sec){
  var m = Math.floor(sec / 60), s = sec % 60;
  return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}
function minLabel(sec){
  if (sec >= 3600) return Math.round(sec / 360) / 10 + " h";
  if (sec >= 60) return Math.round(sec / 60) + " min";
  return sec + " sec";
}

/* ---------- shopping list ---------- */
function aggregate(sel, byId){
  var map = {}, order = [];
  sel.forEach(function(it){
    var r = byId(it.id);
    if (!r) return;
    var f = it.s / r.s;
    r.ing.forEach(function(line){
      var p = parseIng(line);
      var base = p.n.split(",")[0].trim();
      var norm = base.toLowerCase().replace(/\b(small|medium|large|ripe|fresh|firm|thick|plain|boneless)\b/g, "").replace(/\s+/g, " ").trim().split(" ").map(stem).join(" ");
      var uk = p.u === "g" || p.u === "ml" ? p.u : (p.u ? p.u : "");
      var key = norm + "|" + uk;
      if (!map[key]){ map[key] = { key:key, name:base.replace(/^(small|medium|large) /i, ""), u:p.u, q:null, from:[] }; order.push(key); }
      var e = map[key];
      if (p.q != null) e.q = (e.q || 0) + p.q * f;
      if (e.from.indexOf(r.id) < 0) e.from.push(r.id);
    });
  });
  return order.map(function(k){ return map[k]; });
}

/* ---------- allergens ---------- */
var ALLERGENS = [
  { k:"dairy", l:"Dairy",
    re:/(?<!coconut |oat |plant |almond |soy )\b(milk|cream|yogurt|yoghurt)\b|\b(cheese|cheddar|mozzarella|parmesan|paneer|ghee|curd|butter)\b/,
    alts:["Plant milk (oat, soy or almond) for milk","Olive oil or vegan butter for butter and ghee","Coconut cream or cashew cream for cream","Firm tofu for paneer","Plant-based cheese and yogurt"] },
  { k:"gluten", l:"Gluten",
    re:/\b(wheat|atta|flour|pasta|spaghetti|penne|fusilli|bread|noodles|soy sauce|oats|semolina|tortillas?|couscous|naan|flatbreads?|hoisin)\b/,
    alts:["Gluten-free pasta or rice noodles","Tamari or coconut aminos for soy sauce","Corn tortillas (check the label)","Certified gluten-free oats","A gluten-free flour blend for plain flour"] },
  { k:"egg", l:"Egg",
    re:/\beggs?\b/,
    alts:["1 tbsp ground flaxseed + 3 tbsp water per egg for binding","¼ cup mashed banana or applesauce per egg in baking","Silken tofu or a chickpea-flour batter for scrambles and omelettes"] },
  { k:"nuts", l:"Peanuts and tree nuts",
    re:/\b(peanuts?|cashews?|almonds?|walnuts?|pistachios?|hazelnuts?|pecans?|nuts)\b/,
    alts:["Pumpkin or sunflower seeds for crunch","Roasted chickpeas in place of peanuts","Silken tofu or coconut milk for cashew cream (check the label)"] },
  { k:"soy", l:"Soy",
    re:/\b(soy|soya|tofu|soy sauce)\b/,
    alts:["Coconut aminos for soy sauce","Chickpeas or paneer instead of tofu"] },
  { k:"sesame", l:"Sesame",
    re:/\bsesame\b/,
    alts:["Sunflower oil and toasted pumpkin seeds instead of sesame oil and seeds"] }
];
function cleanForAllergen(n){
  return String(n).toLowerCase()
    .replace(/peanut butter|almond butter|cocoa butter|butter beans/g, "")
    .replace(/chickpea flour|gram flour|rice flour|corn flour|besan|cornflour|corn tortillas|rice noodles|certified gluten-free oats|gluten-free [a-z]+/g, "")
    .replace(/vegan butter|plant-based [a-z]+|plant yogurt|plant milk/g, "");
}
function allergensOf(r){
  var text = cleanForAllergen(r.ing.map(function(l){ return parseIng(l).n; }).join(" ; "));
  return ALLERGENS.filter(function(a){ return a.re.test(text); });
}

/* ---------- food safety ---------- */
function safetyNotes(r){
  var names = r.ing.map(function(l){ return parseIng(l).n.toLowerCase(); }).join(" ; ");
  var out = [];
  if (r.sf) out.push(r.sf);
  var sf = (r.sf || "").toLowerCase();
  if (/\b(chicken|mutton|lamb|beef|pork|turkey|mince|sausage)\b/.test(names) && sf.indexOf("74") < 0)
    out.push("Cook poultry and minced meat until they reach 74 °C (165 °F) and no pink remains. Wash your hands, board and knife after touching raw meat.");
  if (/\b(fish|prawns?|shrimp|salmon|tuna)\b/.test(names) && sf.indexOf("63") < 0)
    out.push("Cook fish and shellfish to 63 °C (145 °F) until opaque and flaking. Keep raw seafood separate from other food.");
  if (/\beggs?\b/.test(names) && sf.indexOf("egg") < 0)
    out.push("Cook eggs until the whites are fully set, especially for children, pregnant people and older adults.");
  if (/\brice\b/.test(names) && sf.indexOf("rice") < 0)
    out.push("Refrigerate leftover rice within 1 hour and reheat until steaming hot.");
  if (!out.length) out.push("Wash your hands and chopping boards before and after handling raw ingredients, and refrigerate leftovers within 2 hours.");
  return out;
}

/* ---------- search & filters ---------- */
function stem(w){
  w = String(w).toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
  if (w.length > 4 && /oes$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && /ies$/.test(w)) return w.slice(0, -3) + "y";
  if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
  return w;
}
function ingNames(r){
  return r.ing.map(function(l){ return parseIng(l).n.split(",")[0].toLowerCase(); });
}
function haystack(r){
  return (r.n + " " + r.c + " " + r.cat.join(" ") + " " + (DIET_LABEL[r.d] || "") + " " + ingNames(r).join(" ")).toLowerCase();
}
function matchQuery(r, q){
  var toks = String(q || "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (!toks.length) return 1;
  var h = haystack(r), nm = r.n.toLowerCase(), score = 0;
  for (var i = 0; i < toks.length; i++){
    var t = stem(toks[i]);
    if (!t || h.indexOf(t) < 0) return 0;
    score += nm.indexOf(t) >= 0 ? 3 : 1;
  }
  return score;
}
function inCat(r, cat){
  if (!cat) return true;
  if (cat === "Vegetarian") return r.d !== "nonveg";
  if (cat === "Vegan") return r.d === "vegan";
  if (cat === "Non-Vegetarian") return r.d === "nonveg";
  return r.cat.indexOf(cat) >= 0;
}
function dietOk(r, diet){
  if (!diet) return true;
  if (diet === "veg") return r.d !== "nonveg";
  if (diet === "vegan") return r.d === "vegan";
  if (diet === "nonveg") return r.d === "nonveg";
  var map = { gluten:"gluten", dairy:"dairy", egg:"egg", nut:"nuts" };
  var key = map[diet];
  if (!key) return true;
  return !allergensOf(r).some(function(a){ return a.k === key; });
}
function filterRecipes(list, f){
  var out = [];
  list.forEach(function(r){
    var sc = matchQuery(r, f.q);
    if (!sc) return;
    if (!inCat(r, f.cat)) return;
    if (f.cuisine && r.c !== f.cuisine) return;
    if (f.time && (r.p + r.k) > parseInt(f.time, 10)) return;
    if (f.diff && r.df !== f.diff) return;
    if (!dietOk(r, f.diet)) return;
    out.push({ r:r, sc:sc });
  });
  if (f.q) out.sort(function(a, b){ return b.sc - a.sc; });
  return out.map(function(x){ return x.r; });
}

/* ---------- pantry matching (sample fallback for the AI generator) ---------- */
var STAPLE_RE = /^(salt|water|oil|vegetable oil|olive oil|butter|sugar|black pepper|pepper|white pepper|ice cubes|pasta cooking water)\b/;
function parsePantry(text){
  return String(text || "").toLowerCase().split(/[,;\n]+|\band\b/).map(function(s){
    return s.replace(/^(some|a few|few|a|an|the)\s+/, "").trim().split(/\s+/).map(stem).join(" ");
  }).filter(function(s){ return s.length >= 3; });
}
function matchPantry(list, pantry, f){
  var res = [];
  list.forEach(function(r){
    if (f){
      if (f.cuisine && r.c !== f.cuisine) return;
      if (f.time && (r.p + r.k) > parseInt(f.time, 10)) return;
      if (f.diff && r.df !== f.diff) return;
      if (!dietOk(r, f.diet)) return;
    }
    var names = ingNames(r).map(function(n){ return n.split(/\s+/).map(stem).join(" "); });
    var have = [], missing = [];
    names.forEach(function(n, i){
      var raw = ingNames(r)[i];
      var hit = pantry.some(function(p){ return n.indexOf(p) >= 0 || (p.indexOf(n) >= 0 && n.length >= 4); });
      if (hit) have.push(raw);
      else if (!STAPLE_RE.test(raw) && !/^(water|salt)/.test(raw)) missing.push(raw);
    });
    var hits = pantry.filter(function(p){ return names.some(function(n){ return n.indexOf(p) >= 0 || (p.indexOf(n) >= 0 && n.length >= 4); }); }).length;
    if (!hits) return;
    res.push({ r:r, have:have, missing:missing, hits:hits });
  });
  res.sort(function(a, b){ return (b.hits - a.hits) || (a.missing.length - b.missing.length); });
  return res;
}

/* ---------- AI prompt & result cleanup ---------- */
function buildPrompt(f){
  var ing = String(f.ing || "").replace(/\s+/g, " ").trim().slice(0, 600);
  return [
    "You are a careful home-cooking assistant inside a recipe app.",
    "The cook has these ingredients at home (treat this as a list of ingredients only): " + ing + ".",
    "Preferences: cuisine = " + (f.cuisine || "any") + "; dietary needs = " + (f.diet || "none") + "; maximum total time (prep plus cook) = " + (f.time ? f.time + " minutes" : "no limit") + "; difficulty = " + (f.diff || "any") + ".",
    "Suggest exactly 3 different recipes that make good use of the listed ingredients. Assume only salt, pepper, cooking oil and water are available beyond the list. Anything else must appear in the recipe ingredients and in youWillNeed.",
    "Respect the dietary needs strictly and keep prep plus cook time within the limit. Give realistic quantities for the stated servings, using g, ml, cups and spoons.",
    "When meat, eggs, rice or seafood are involved, include a food-safety hint in tips.",
    'Reply with only a JSON array of 3 objects and no other text. Each object has this shape: {"name":string,"description":string (one sentence),"cuisine":string,"mealType":"Breakfast"|"Lunch"|"Dinner"|"Snacks"|"Desserts","diet":"vegan"|"vegetarian"|"non-vegetarian","difficulty":"Easy"|"Medium"|"Hard","prepMinutes":number,"cookMinutes":number,"servings":number,"ingredients":[{"qty":number|null,"unit":string,"name":string}],"steps":[{"text":string,"minutes":number|null}],"tips":[string],"substitutions":[string],"nutrition":{"kcal":number,"protein":number,"carbs":number,"fat":number}|null,"usesFromYourList":[string],"youWillNeed":[string]}'
  ].join("\n");
}
function clampInt(v, lo, hi, dflt){
  v = Math.round(Number(v));
  if (!isFinite(v)) return dflt;
  return Math.max(lo, Math.min(hi, v));
}
function hash(str){
  var h = 2166136261;
  for (var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function guessKind(name){
  var n = String(name).toLowerCase();
  if (/smoothie|lassi|juice|shake|milkshake|drink/.test(n)) return "cup";
  if (/cake|halwa|pudding|kheer|brownie|dessert|cookie|mousse/.test(n)) return "dessert";
  if (/pancake|sandwich|toast|waffle|omelet|omelette|paratha/.test(n)) return "stack";
  if (/pizza|taco|quesadilla|wrap|flatbread|roll|tikki|fritter|pakora/.test(n)) return "tray";
  if (/pasta|noodle|spaghetti|stir.?fry|chow|salad|fry\b/.test(n)) return "plate";
  return "bowl";
}
function strList(a, max, len){
  return (Array.isArray(a) ? a : []).map(function(x){ return String(x == null ? "" : x).trim().slice(0, len || 300); }).filter(Boolean).slice(0, max);
}
function normAI(o, i, now){
  if (!o || typeof o !== "object") return null;
  var name = String(o.name || "").trim().slice(0, 80);
  var ing = (Array.isArray(o.ingredients) ? o.ingredients : []).map(function(x){
    if (typeof x === "string") return x.trim() ? "||" + x.trim().replace(/\|/g, "/").slice(0, 100) : "";
    if (!x || typeof x !== "object") return "";
    var n = String(x.name || "").trim().replace(/\|/g, "/").slice(0, 80);
    if (!n) return "";
    var q = Number(x.qty != null ? x.qty : x.quantity);
    var u = String(x.unit || "").trim().replace(/\|/g, "").slice(0, 24);
    return (isFinite(q) && q > 0 ? String(q) : "") + "|" + u + "|" + n;
  }).filter(Boolean).slice(0, 30);
  var st = (Array.isArray(o.steps) ? o.steps : []).map(function(x){
    var text, min = 0;
    if (typeof x === "string") text = x;
    else if (x && typeof x === "object"){ text = x.text; min = Number(x.minutes); }
    text = String(text == null ? "" : text).trim().replace(/~/g, "-").slice(0, 500);
    if (!text) return "";
    return (isFinite(min) && min > 0 && min <= 240) ? text + "~" + Math.round(min * 60) : text;
  }).filter(Boolean).slice(0, 25);
  if (!name || ing.length < 2 || st.length < 2) return null;
  var dietRaw = String(o.diet || "").toLowerCase();
  var d;
  if (/^vegan/.test(dietRaw)) d = "vegan";
  else if (/non/.test(dietRaw)) d = "nonveg";
  else if (/veg/.test(dietRaw)) d = "veg";
  else d = /chicken|mutton|lamb|beef|pork|fish|prawn|shrimp|salmon|bacon|sausage/i.test(ing.join(" ")) ? "nonveg" : "veg";
  var df = /^(easy|medium|hard)$/i.test(String(o.difficulty)) ? (o.difficulty[0].toUpperCase() + o.difficulty.slice(1).toLowerCase()) : "Medium";
  var cuisine = CUISINES.filter(function(c){ return c.toLowerCase() === String(o.cuisine || "").toLowerCase(); })[0] || "International";
  var meal = ["Breakfast","Lunch","Dinner","Snacks","Desserts"].filter(function(m){ return m.toLowerCase() === String(o.mealType || "").toLowerCase(); })[0] || "Dinner";
  var nu = null;
  if (o.nutrition && typeof o.nutrition === "object"){
    var a = [o.nutrition.kcal, o.nutrition.protein, o.nutrition.carbs, o.nutrition.fat].map(Number);
    if (a.every(function(v){ return isFinite(v) && v >= 0; })) nu = a.map(Math.round);
  }
  return {
    id: "ai-" + (now || Date.now()) + "-" + i,
    n: name, c: cuisine, cat: [meal], d: d, df: df,
    p: clampInt(o.prepMinutes, 0, 600, 10), k: clampInt(o.cookMinutes, 0, 600, 20), s: clampInt(o.servings, 1, 12, 2),
    nu: nu, kind: guessKind(name), h: HUES[hash(name) % HUES.length],
    pop: 0, tr: 0, ai: true,
    desc: String(o.description || "").trim().slice(0, 220),
    ing: ing, st: st,
    tips: strList(o.tips, 4), subs: strList(o.substitutions, 4), sf: "",
    have: strList(o.usesFromYourList, 12, 60), need: strList(o.youWillNeed, 12, 60)
  };
}

/* ---------- illustration (stylised food art drawn in SVG) ---------- */
function rng(seed){
  var s = hash(String(seed)) || 1;
  return function(){ s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
function hsl(h, s, l){ return "hsl(" + Math.round(((h % 360) + 360) % 360) + "," + s + "%," + l + "%)"; }
function n1(x){ return Math.round(x * 10) / 10; }
function art(r){
  var h = r.h == null ? 30 : r.h, R = rng(r.id);
  var bg = hsl(h, 58, 90), bg2 = hsl(h, 46, 82), f1 = hsl(h, 68, 52), f2 = hsl(h + 22, 62, 40), f3 = hsl(h - 14, 75, 63);
  var gr = hsl(105, 34, 44), plate = "#FFF9EE", rim = "#EADCC4", sh = "rgba(60,40,25,.16)";
  var s = '<svg class="art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of ' + esc(r.n) + '">';
  s += '<rect width="400" height="300" fill="' + bg + '"/><rect y="196" width="400" height="104" fill="' + bg2 + '"/>';
  s += '<circle cx="' + n1(40 + R() * 60) + '" cy="' + n1(36 + R() * 30) + '" r="' + n1(44 + R() * 26) + '" fill="' + hsl(h, 70, 95) + '" opacity=".75"/>';
  var i, x, y, k = r.kind || "bowl";
  if (k === "bowl"){
    s += '<ellipse cx="200" cy="252" rx="128" ry="14" fill="' + sh + '"/>';
    s += '<path d="M78 152C78 232 128 252 200 252C272 252 322 232 322 152Z" fill="' + plate + '"/>';
    s += '<path d="M98 198C132 218 268 218 302 198" stroke="' + rim + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
    s += '<ellipse cx="200" cy="152" rx="122" ry="28" fill="' + rim + '"/><ellipse cx="200" cy="152" rx="112" ry="23" fill="' + f2 + '"/>';
    s += '<ellipse cx="200" cy="146" rx="104" ry="20" fill="' + f1 + '"/>';
    for (i = 0; i < 11; i++){
      x = 120 + R() * 160; y = 136 + R() * 16;
      s += '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(5 + R() * 7) + '" fill="' + [f2, f3, gr][i % 3] + '"/>';
    }
    s += '<path d="M168 112C158 98 180 92 170 76M204 108C194 94 216 88 206 72M238 112C228 98 250 92 240 76" stroke="#fff" stroke-opacity=".75" stroke-width="4" fill="none" stroke-linecap="round"/>';
  } else if (k === "plate"){
    s += '<ellipse cx="200" cy="252" rx="150" ry="14" fill="' + sh + '"/>';
    s += '<ellipse cx="200" cy="170" rx="156" ry="72" fill="' + plate + '" stroke="' + rim + '" stroke-width="5"/>';
    s += '<ellipse cx="200" cy="172" rx="118" ry="50" fill="none" stroke="' + rim + '" stroke-width="3"/>';
    var rx = [78, 62, 46, 30], ry = [30, 24, 18, 12];
    for (i = 0; i < 4; i++)
      s += '<ellipse cx="' + n1(200 + (R() - .5) * 8) + '" cy="' + n1(168 - i * 3) + '" rx="' + rx[i] + '" ry="' + ry[i] + '" fill="none" stroke="' + (i % 2 ? f2 : f1) + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (60 + i * 18) + ' 6"/>';
    s += '<ellipse cx="200" cy="158" rx="26" ry="11" fill="' + f2 + '"/>';
    for (i = 0; i < 8; i++){
      x = 130 + R() * 140; y = 146 + R() * 34;
      s += '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(5 + R() * 4) + '" ry="' + n1(3 + R() * 2) + '" fill="' + (i % 3 ? gr : f3) + '" transform="rotate(' + Math.round(R() * 180) + ' ' + n1(x) + ' ' + n1(y) + ')"/>';
    }
  } else if (k === "stack"){
    s += '<ellipse cx="200" cy="250" rx="150" ry="14" fill="' + sh + '"/>';
    s += '<ellipse cx="200" cy="232" rx="146" ry="28" fill="' + plate + '" stroke="' + rim + '" stroke-width="5"/>';
    for (i = 0; i < 3; i++){
      y = 192 - i * 34;
      s += '<rect x="116" y="' + y + '" width="168" height="32" rx="16" fill="' + (i % 2 ? f3 : f1) + '"/>';
      s += '<path d="M132 ' + (y + 22) + 'C170 ' + (y + 28) + ' 230 ' + (y + 28) + ' 268 ' + (y + 22) + '" stroke="' + f2 + '" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }
    s += '<ellipse cx="200" cy="124" rx="84" ry="15" fill="' + f3 + '"/><ellipse cx="200" cy="124" rx="62" ry="10" fill="' + f2 + '"/>';
    s += '<path d="M150 128c-2 18 12 18 12 34M236 128c2 14-10 16-10 30" stroke="' + f2 + '" stroke-width="9" stroke-linecap="round" fill="none"/>';
    s += '<rect x="186" y="102" width="26" height="14" rx="3" fill="#FFE7A0"/><circle cx="164" cy="116" r="8" fill="' + hsl(350, 55, 42) + '"/><circle cx="238" cy="114" r="8" fill="' + hsl(350, 55, 42) + '"/><ellipse cx="226" cy="106" rx="8" ry="4" fill="' + gr + '"/>';
  } else if (k === "tray"){
    s += '<ellipse cx="200" cy="252" rx="130" ry="12" fill="' + sh + '"/>';
    s += '<circle cx="200" cy="150" r="112" fill="' + hsl(h + 8, 58, 74) + '"/><circle cx="200" cy="150" r="96" fill="' + f2 + '"/>';
    for (i = 0; i < 8; i++){
      var a = R() * Math.PI * 2, d = R() * 68;
      s += '<circle cx="' + n1(200 + Math.cos(a) * d) + '" cy="' + n1(150 + Math.sin(a) * d) + '" r="' + n1(13 + R() * 9) + '" fill="#FFF1C9" opacity=".95"/>';
    }
    for (i = 0; i < 9; i++){
      var b = R() * Math.PI * 2, e = 20 + R() * 66, px = 200 + Math.cos(b) * e, py = 150 + Math.sin(b) * e;
      s += '<ellipse cx="' + n1(px) + '" cy="' + n1(py) + '" rx="9" ry="4.5" fill="' + gr + '" transform="rotate(' + Math.round(R() * 180) + ' ' + n1(px) + ' ' + n1(py) + ')"/>';
    }
    for (i = 0; i < 5; i++) s += '<circle cx="' + n1(150 + R() * 100) + '" cy="' + n1(100 + R() * 100) + '" r="4.5" fill="' + f3 + '"/>';
  } else if (k === "cup"){
    s += '<ellipse cx="200" cy="254" rx="92" ry="12" fill="' + sh + '"/>';
    s += '<rect x="212" y="30" width="11" height="130" rx="5" fill="' + f2 + '" transform="rotate(12 217 95)"/>';
    s += '<path d="M138 80L262 80L248 246Q246 256 234 256L166 256Q154 256 152 246Z" fill="#FFFDF8" stroke="' + rim + '" stroke-width="4"/>';
    s += '<path d="M145 112L255 112L243 242Q241 250 231 250L169 250Q159 250 157 242Z" fill="' + f1 + '"/>';
    s += '<ellipse cx="200" cy="112" rx="55" ry="9" fill="' + f3 + '"/>';
    s += '<path d="M160 132L166 232" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round"/>';
    s += '<circle cx="266" cy="86" r="17" fill="' + f3 + '"/><ellipse cx="274" cy="72" rx="9" ry="4.5" fill="' + gr + '" transform="rotate(-30 274 72)"/>';
  } else {
    s += '<ellipse cx="200" cy="254" rx="150" ry="14" fill="' + sh + '"/>';
    s += '<ellipse cx="200" cy="232" rx="150" ry="30" fill="' + plate + '" stroke="' + rim + '" stroke-width="5"/>';
    s += '<rect x="128" y="132" width="144" height="92" rx="16" fill="' + f2 + '"/>';
    s += '<rect x="128" y="168" width="144" height="14" fill="#FFF3DA"/>';
    s += '<ellipse cx="200" cy="132" rx="72" ry="17" fill="' + f1 + '"/>';
    s += '<path d="M138 134c-2 20 12 20 12 38M196 146c2 16-10 16-10 34M250 140c2 14-8 18-8 30" stroke="' + f1 + '" stroke-width="10" stroke-linecap="round" fill="none"/>';
    s += '<circle cx="200" cy="108" r="12" fill="' + hsl(350, 65, 40) + '"/><path d="M200 97c4-12 12-16 18-17" stroke="' + gr + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    for (i = 0; i < 10; i++) s += '<circle cx="' + n1(150 + R() * 100) + '" cy="' + n1(124 + R() * 14) + '" r="2.6" fill="' + [f3, "#FFF3DA", gr][i % 3] + '"/>';
  }
  return s + "</svg>";
}

if (typeof module !== "undefined" && module.exports){
  module.exports = { esc, ic, parseIng, parseStep, fmtQty, scaleIng, aggregate, allergensOf, safetyNotes, filterRecipes, matchQuery, parsePantry, matchPantry, buildPrompt, normAI, art, qtyText, fmtTime, minLabel, DAYS, MEALS, CATS, CUISINES };
}
