// Fake `hass` for the EatFresh dev pages. All data here is invented.
// URL options: ?theme=dark  ?lang=en  ?delay=600
//   ?fail=favorite,unfavorite,shopping,collection,search,recipe,sources,
//         korecipe,hide,unhide,tags,set_tags,planner,plan,unplan,week_shopping
//   A link to https://rezepte.example.com/emmi/eintopf is already in the collection (id 102).
//   ?failonce=favorite (the named calls fail the first time only, like a short outage)
//   ?empty=collection,planner
//   ?today=YYYY-MM-DD (today of Home Assistant, default: the browser's day)
// Shopping list to Picnic (0.4.0), all products invented:
//   ?picnic=none       Picnic integration not set up
//   ?picnic=nosearch   Picnic set up, but its product search is not available
//   ?picnic=partial    every second entry of a send fails (partial success)
//   ?picnic=used       some entries already have a product, one is in the cart, one is excluded
//   ?picnic=noread     the cart cannot be read at the start of a send: the run does not start
//   ?picnic=cartchanged  "undo" finds fewer pieces in the cart: nothing taken out, "maybe in the cart"
//   ?fail=shopping,picnic_search,picnic_map,picnic_unmap,picnic_skip,picnic_send,picnic_undo
//   ?failonce=picnic_send (fails the first time only)
//   ?empty=shopping    the KitchenOwl shopping list is empty
// The source "Küchengötter" always reports an error in the search, to show the banner.
//
// Interface of 1.0.0 (dev/index.html): ?set=v100 switches to its own invented data (more recipes, a plan over
// four weeks, notes); a page may also hand in its own data as the second argument of createMock.
//   ?loose=1           two entries of the plan without a day
//   ?missing=1         the recipe of today has two ingredients that are gone from the store
//   ?sites=down        the recipe sites cannot be asked: ideas only from the cookbook
//   ?srcerr=1          the source "Küchengötter" reports an error in the search (always, without ?set=v100)
//   ?srcblock=1        the source "Emmikochteinfach" allows no requests in the search (code source_blocked)
//   ?hide=<n>          n more recipes of the cookbook are hidden (the last ones)
//   ?many=1            this week holds many dishes from today on (more than the core takes in one transfer)
//   A link (eatfresh/recipe with url) holding "kaputt" has no recipe, "gesperrt" is blocked, "stumm" does not answer.
//   ?empty=today,collection,planner,ideas,list
//   ?fail=range,auth,summary,suggestions,move,note,servings,list,listpart,restore,forget,korecipe,collection,
//         search,recipe,favorite,unfavorite,hide,unhide,tags,set_tags,...
//   ?failonce=...      the named calls fail the first time only
//   ?fail=collection   the cookbook fails with an error that has no sentence of its own (the view names the place);
//   ?fail=collection_auth  the cookbook fails because the login is gone
//   ?hold=<command>    the first call of the command is answered only after mock.release("<command>")
// Shopping list of the new interface (1.0.0, stage 3: eatfresh/shopping with tidy, groups and origin; add, update,
// remove, undo, set_buyer, check, uncheck, set_department, in the shapes of the core):
//   The list holds part of the ingredients of today's and tomorrow's dish and three things typed in.
//   ?empty=shopping    the list is empty
//   ?fail=shopping     the list cannot be read; ?fail=shopping_auth the store refused the login
//   ?fail=shop_add,shop_update,shop_remove,shop_undo,set_buyer,shop_check,shop_uncheck,set_department (also ?failonce=)
//   ?entry=changed     the next update or remove finds the amount changed elsewhere (entry_changed with the text now)
//   ?picnic=used       one entry surely in the cart, one maybe, one whose amount grew after it went in, one in the
//                      cart for 4 days (the next read with tidy takes it off), tomorrow's dish comes with Picnic
//   ?picnic=none       Picnic is not set up (no choice "Selbst/Picnic", every buyer is "self")
// Picnic of the new interface (1.0.0, stage 3; the commands answer in the shapes of the core, all products invented):
//   ?picnic=ready      tomorrow's dish and the typed entries come with Picnic; most of them have a product: one with
//                      a fixed count of 2, one whose last pack is needed in part (rest), one with a smaller pack
//                      (0 of the main product), one without a price, one without a product; one ingredient of
//                      today's dish is "Nie bei Picnic", one has a product (it does not go along by itself)
//   ?picnic=many       65 typed entries more, each with a product, all for Picnic (a send takes two parts)
//   ?picnic=off        Picnic is set up but not running (reason_code not_loaded); ?picnic=form  unknown_form
//   ?picnic=nosearch   no product search (reason_code no_search)
//   ?send=partial      the second entry of a send is not added (not_added): the run stops, the rest is not tried
//   ?send=maybe        the second entry is maybe in the cart (maybe_sent): the run stops
//   ?send=stop         the second entry fails because the login is refused (auth): the run stops
//   ?send=small        the smaller pack of the first entry that has one is not added: its main product is in
//   ?send=busy         a send is refused before it starts (picnic_busy); ?send=noread  the cart cannot be read
//   ?send=lost         the first send runs in full, but its answer is lost on the way (the connection drops:
//                      the call is rejected with a number as code, as Home Assistant does)
//   ?send=nosmall      no smaller pack is remembered any more when a send runs: an entry that asks only for the
//                      smaller pack fails with "error", and the core goes on with the next entry (no stop)
//   ?undo=changed      the first "undo" finds fewer pieces in the cart (cart_changed, the entry becomes "maybe");
//                      later ones work
//   ?undo=auth         the first "undo" fails because the login is refused; later ones work
//   A search finds the invented catalogue, else three invented products named after the search text; a text
//   holding "nichts" finds nothing. ?fail=picnic_search,... and mock.failNext("eatfresh/picnic/search",
//   "picnic_<code>") as before.
//   At run time: mock.advance(ms) moves the clock of the page on; mock.list(), mock.done(), mock.setAmount(name, text).
// Changing and writing recipes (1.0.0, stage 2: recipe_form, update, create, undo_update, POST /api/eatfresh/photo):
//   ?fail=form,update,create,undo        the command fails (the store is out of reach); ?failonce= the first time only
//   ?failonce=create_lost                the recipe is created, but the answer is lost: the next try with the same
//                                        request_id gets it back with created: false
//     What it stands for: the answer of the core to the browser is lost, and the core knows the result of that
//     request_id. What it does not stand for: the answer of KitchenOwl to the core is lost. The core then only marks
//     the request_id as unsure and on the next try looks for a recipe with the title, text and ingredient names of
//     the input sent now; with changed input it creates a second recipe (known, see the CHANGELOG). Unlike the
//     core, the mock keys results by request_id only (not by user and request_id) and keeps them without a time limit.
//   Like the core, a create with the request_id of a create that is still held back waits for that one, then
//   answers its result with created: false.
//   ?err=<command>:<code>[:field[:index]]  the next call of form, update, create or undo fails with this code of the
//                                        core, e.g. err=update:invalid_recipe:steps:1 or err=undo:undo_expired
//   ?changed=1         right after a recipe is read for the form it changes "elsewhere": saving answers recipe_changed
//   ?photomissing=1    the store does not take the photo: update, create and undo answer photo_missing: true
//   ?expired=1         the first photo is gone when the recipe is saved (upload_expired)
//   ?fail=photo_large,photo_format,photo_unreadable,photo_slow,photo_auth,photo_down
//                      the photo call answers 413, 415, 422, 408, 401 or 503; ?failonce= the first time only
//   ?hold=photo        the first photo call is answered only after mock.release("photo")
//   ?user=<id>         id of the signed-in user (default "mock-user"); the unsaved input of a form is kept per user
//   ?long=1            the first recipe of the cookbook has a short text over 2000 signs and a step over 1000 signs
//   ?favhit=1          the hit "Gemüsecurry mit Kokosmilch" is kept already: a recipe of the cookbook has its address,
//                      spelled another way (with "www." and a slash at the end)
//   ?favhit=nolink     the same hit is kept, but under a recipe whose address differs (the page cannot find it)
// At run time, for tests: window.mock = { calls, photos, hold(type, count), release(type),
//   failNext(type, code, placeholders), touch(id) (a recipe changes "elsewhere"),
//   partialNext(type) (the next "eatfresh/collection/update" writes, then fails like a store that broke off),
//   recipes() (id and name of every recipe of the cookbook), answers (request_id and created of every answered
//   create) }.

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const plusDays = (s, n) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
const mondayOf = (s) => plusDays(s, -((parse(s).getDay() + 6) % 7));

export function createMock(params = new URLSearchParams(location.search), seed = null) {
  const fail = new Set((params.get("fail") ?? "").split(",").filter(Boolean));
  const failOnce = new Set((params.get("failonce") ?? "").split(",").filter(Boolean));
  const empty = new Set((params.get("empty") ?? "").split(",").filter(Boolean));
  const delay = Number(params.get("delay") ?? 350);
  const dark = params.get("theme") === "dark";
  const lang = params.get("lang") ?? "de";
  // Data of the new interface (1.0.0): asked for by the page, or handed in.
  const v100 = params.get("set") === "v100" || !!seed;

  const palette = ["#e9a23b", "#7fb069", "#d1495b", "#5b8e7d", "#8e7dbe", "#f4a259", "#4f9d9a", "#bc4b51"];
  const placeholder = (i) => {
    const c = palette[i % palette.length];
    const c2 = palette[(i + 3) % palette.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="200" cy="160" r="88" fill="#fff" opacity=".85"/><circle cx="200" cy="160" r="62" fill="${c}" opacity=".55"/><circle cx="${170 + (i % 3) * 20}" cy="140" r="14" fill="${c2}"/><circle cx="225" cy="${170 + (i % 2) * 12}" r="10" fill="#fff" opacity=".9"/></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };

  const sources = [
    { id: "gaumenfreundin", name: "Gaumenfreundin", enabled: true, searchable: true },
    { id: "emmi", name: "Emmikochteinfach", enabled: true, searchable: true },
    { id: "kuechengoetter", name: "Küchengötter", enabled: true, searchable: true },
    { id: "chefkoch", name: "Chefkoch", enabled: false, searchable: true },
    { id: "jsonld", name: "Link", enabled: true, searchable: false },
  ];
  const titles = [
    "Ofengemüse mit Kräuterquark", "Linsensuppe mit Möhren", "Schnelle Tomatenpasta", "Kürbis-Risotto mit Salbei",
    "Gefüllte Paprika aus dem Ofen", "Apfel-Zimt-Pfannkuchen", "Bunter Couscous-Salat", "Spinat-Feta-Quiche",
    "Kartoffelgratin mit Thymian", "Gemüsecurry mit Kokosmilch", "Zucchini-Puffer mit Dip", "Pilzpfanne mit Knödeln",
  ];
  const hits = titles.map((title, i) => {
    const source = ["gaumenfreundin", "emmi", "kuechengoetter"][i % 3];
    const id = `beispiel-${i + 1}`;
    return {
      key: `${source}:${id}`, source, id, title,
      url: `https://rezepte.example.com/${source}/${id}`,
      image: i === 5 ? null : placeholder(i),
      total_time: [25, 45, 15, 50, 70, 30, 20, 85, 95, 35, 40, 120][i],
      rating: null,
    };
  });

  const categories = lang.startsWith("de")
    ? ["Vorspeise", "Hauptspeise", "Nachspeise", "Vegetarisch", "Vegan", "Pasta", "Suppe", "Salat", "Backen", "Frühstück"]
    : ["Starter", "Main course", "Dessert", "Vegetarian", "Vegan", "Pasta", "Soup", "Salad", "Baking", "Breakfast"];

  const favorites = new Map([[hits[1].key, 101]]);
  let nextKo = 200;
  const collection = empty.has("collection") ? [] : [
    { kitchenowl_id: 101, name: hits[1].title, image: placeholder(1), source: hits[1].url, time: 45, yields: 4, tags: ["Suppe", "Vegan"], hidden: false },
    { kitchenowl_id: 102, name: "Omas Gemüseeintopf", image: placeholder(9), source: "https://rezepte.example.com/emmi/eintopf", time: 60, yields: 6, tags: ["Suppe", "Hauptspeise", "Vegetarisch"], hidden: false },
    { kitchenowl_id: 103, name: "Haferflocken-Bananen-Brot", image: placeholder(4), source: null, time: 75, yields: 12, tags: ["Backen", "Frühstück", "Vegetarisch"], hidden: false },
    { kitchenowl_id: 104, name: "Ofenkartoffeln mit Kräuterdip", image: null, source: "https://rezepte.example.com/gaumenfreundin/ofenkartoffeln", time: 50, yields: 2, tags: ["Hauptspeise", "Vegetarisch"], hidden: false },
    { kitchenowl_id: 105, name: "Feierabend-Nudelauflauf mit extra langem Namen zum Testen", image: placeholder(7), source: "https://rezepte.example.com/x/auflauf", time: 40, yields: 4, tags: ["Pasta", "Hauptspeise", "Familienessen", "Schnell"], hidden: false },
    { kitchenowl_id: 106, name: "Alter Kartoffelsalat", image: placeholder(6), source: "https://rezepte.example.com/x/salat", time: 30, yields: 4, tags: ["Salat"], hidden: true },
  ];
  const byId = (id) => collection.find((r) => r.kitchenowl_id === id);

  // Week plan: entries relative to today, plus one without a day.
  // ?today=YYYY-MM-DD plays a Home Assistant in another time zone than the browser.
  const now = params.get("today") ?? iso(new Date());
  const weekLists = new Map();
  const plan = empty.has("planner") ? [] : [
    { id: 102, date: now },
    { id: 101, date: plusDays(now, 1) },
    { id: 103, date: plusDays(now, 1) },
    { id: 105, date: plusDays(now, 3) },
    { id: 104, date: plusDays(now, -2) },
    { id: 104, date: null },
  ];

  const ingredients = [
    { name: "Mehl", amount: 250, unit: "g", note: "Type 405", raw: "250 g Mehl (Type 405)" },
    { name: "Milch", amount: 0.5, unit: "l", note: null, raw: "½ l Milch" },
    { name: "Eier", amount: 2, unit: null, note: null, raw: "2 Eier" },
    { name: "Zwiebel", amount: 1, unit: null, note: "fein gewürfelt", raw: "1 Zwiebel" },
    { name: "Olivenöl", amount: 1.5, unit: "EL", note: null, raw: "1,5 EL Olivenöl" },
    { name: "Salz und Pfeffer", amount: null, unit: null, note: null, raw: "Salz und Pfeffer" },
  ];
  const steps = [
    "Alle Zutaten bereitstellen und den Ofen auf 200 °C vorheizen.",
    "Zwiebel in Öl glasig dünsten, dann die übrigen Zutaten nach und nach dazugeben.",
    "Alles gut verrühren und etwa 20 Minuten garen, bis es duftet.",
    "Mit Salz und Pfeffer abschmecken und warm servieren.",
  ];
  const makeRecipe = (hit) => ({
    key: hit.key, source: hit.source, id: hit.id, url: hit.url, title: hit.title,
    description: "Ein erfundenes Beispielrezept für die Entwicklung. Schmeckt nur in der Fantasie.",
    image: hit.image, servings: 4, prep_time: 15, cook_time: Math.max(5, (hit.total_time ?? 30) - 15), total_time: hit.total_time,
    ingredients, steps, tags: ["Beispiel"],
  });
  const koRecipe = (r) => ({
    key: `kitchenowl:${r.kitchenowl_id}`, source: "kitchenowl", id: String(r.kitchenowl_id), url: r.source ?? "",
    title: r.name, description: "Aus KitchenOwl gelesen, ohne Abruf der Rezeptseite (Beispiel).",
    image: r.image, servings: r.yields, prep_time: null, cook_time: null, total_time: r.time,
    ingredients: ingredients.map((i) => ({ name: i.name, amount: null, unit: null, note: null, raw: `${[i.amount, i.unit].filter((x) => x != null).join(" ")} ${i.name}`.trim() })),
    steps, tags: r.tags,
  });

  // ---- 1.0.0: data of the new interface
  let defaultServings = 3;
  let openCount = empty.has("list") ? 0 : 12;
  let ideaTurn = 0;
  const notes = new Map();
  // kitchenowl_id or key of a hit -> its recipe in the seed (ingredients with amount and unit, steps)
  const details = new Map();
  // kitchenowl_id -> names of ingredients that are gone from the store (EatFresh remembers them)
  const gone = new Map();
  const block = (color) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="${color}"/></svg>`);
  if (v100) {
    const data = seed ?? V100_SEED;
    collection.length = 0;
    plan.length = 0;
    hits.length = 0;
    favorites.clear();
    nextKo = 301;
    const bySlug = new Map();
    for (const r of data.recipes) {
      const image = r.image_small ?? (r.color ? block(r.color) : null);
      const picture = { image: r.image_large ?? image, image_small: image, image_large: r.image_large ?? image, color: image ? (r.color ?? null) : null };
      if (r.saved) {
        const id = nextKo++;
        bySlug.set(r.id, id);
        details.set(id, r);
        if (!empty.has("collection"))
          collection.push({ kitchenowl_id: id, name: r.title, ...picture, source: r.url ?? null, time: r.minutes ?? null, yields: r.servings ?? null, tags: r.tags ?? [], hidden: !!r.hidden, items: r.ingredients.map((i) => i.name), group: r.group ?? null });
      } else {
        const key = `${r.source}:${r.id}`;
        details.set(key, r);
        hits.push({ key, source: r.source, id: r.id, title: r.title, url: r.url ?? `https://rezepte.example.com/${r.source}/${r.id}`, ...picture, total_time: r.minutes ?? null, rating: null });
      }
    }
    // The plan stands relative to today: two days gone by, today, tomorrow, later this and next week, and a note.
    const wanted = (data.week ?? []).map((slug) => bySlug.get(slug)).filter((id) => id && byId(id));
    const pool = [...wanted, ...collection.filter((c) => !c.hidden && c.image && !wanted.includes(c.kitchenowl_id)).map((c) => c.kitchenowl_id)];
    const put = (offset, i, extra = {}) => {
      if (pool.length) plan.push({ id: pool[i % pool.length], date: offset === null ? null : plusDays(now, offset), ...extra });
    };
    if (!empty.has("planner")) {
      put(-9, 6);
      put(-8, 7);
      put(-6, 8);
      put(-2, 3);
      put(-1, 4);
      if (!empty.has("today")) put(0, 0, { on_list: true });
      put(1, 1, { on_list: true });
      put(4, 2);
      put(8, 5);
      notes.set(plusDays(now, 3), lang.startsWith("de") ? "Auswärts essen" : "Eating out");
      notes.set(plusDays(now, -7), lang.startsWith("de") ? "Grillen bei Freunden" : "Barbecue with friends");
      if (params.get("loose")) {
        put(null, 9);
        put(null, 10);
      }
    }
    if (params.get("missing") && pool.length) gone.set(pool[0], (details.get(pool[0])?.ingredients ?? []).slice(1, 3).map((i) => i.name));
    // Stored text over the limits of the form: only a change of that field may be refused.
    if (params.get("long") && collection.length) {
      const first = collection[0].kitchenowl_id;
      const d = details.get(first);
      details.set(first, { ...d, intro: "Lange Einleitung. ".repeat(120).trim(), steps: [...(d.steps ?? []), `Ein sehr langer Schritt. ${"Weiter rühren. ".repeat(80)}`.trim()] });
    }
    // A hit that is kept already; with "nolink" the recipe it is kept under has another address.
    const favhit = params.get("favhit");
    const curry = hits.find((h) => h.id === "gemuesecurry");
    if (favhit && curry) {
      const id = nextKo++;
      details.set(id, details.get(curry.key));
      collection.push({ kitchenowl_id: id, name: curry.title, image: curry.image, image_small: curry.image_small, image_large: curry.image_large, color: curry.color, source: favhit === "nolink" ? `${curry.url}-alt` : `${curry.url.replace("://", "://www.")}/`, time: curry.total_time, yields: 4, tags: ["Vegan"], hidden: false, items: (details.get(curry.key)?.ingredients ?? []).map((i) => i.name), group: "vegetables" });
      favorites.set(curry.key, id);
    }
    // Many dishes this week: every recipe that is not hidden on every day from today on, up to eight a day.
    if (params.get("many") && !empty.has("planner")) {
      const ids = collection.filter((c) => !c.hidden).map((c) => c.kitchenowl_id).slice(0, 8);
      const monday = mondayOf(now);
      for (let d = 0; d < 7; d++) {
        const date = plusDays(monday, d);
        if (date < now) continue;
        for (const id of ids) if (!plan.some((p) => p.id === id && p.date === date)) plan.push({ id, date });
      }
    }
  }
  // More hidden recipes: the last ones of the cookbook that are shown.
  const toHide = Number(params.get("hide") ?? 0);
  if (toHide > 0) for (const r of collection.filter((c) => !c.hidden).slice(-toHide)) r.hidden = true;
  /** An amount the way the store keeps it for an ingredient of a recipe: "250g", "2 EL", "3", "0.5 TL". */
  const describe = (i) => {
    // An amount typed into the form is kept as it was typed.
    if (i.text != null) return i.text;
    if (i.amount == null) return i.unit ?? "";
    const n = String(i.amount);
    if (!i.unit || i.unit === "Stück") return n;
    return /^(g|kg|ml|l)$/.test(i.unit) ? `${n}${i.unit}` : `${n} ${i.unit}`;
  };
  /** Like the core, roughly: grams in steps, spoons in quarters, pieces rounded up to whole ones. */
  const scale = (text, base, servings) => {
    const m = /^(\d+(?:\.\d+)?)(\s*)(.*)$/.exec(text);
    if (!m || !base || !servings || base === servings) return { description: text, scaled: false, rounded_from: null };
    const exact = (Number(m[1]) * servings) / base;
    const unit = (m[3].match(/^[A-Za-zÄÖÜäöüß]+/) ?? [""])[0];
    let n;
    let rounded = null;
    if (/^(g|ml)$/.test(unit)) n = exact < 20 ? Math.max(1, Math.round(exact)) : exact < 250 ? Math.round(exact / 5) * 5 : Math.round(exact / 10) * 10;
    else if (/^(kg|l|EL|TL|Tasse)$/.test(unit)) n = Math.max(0.25, Math.round(exact * 4) / 4);
    else {
      n = Math.max(1, Math.ceil(exact - 1e-9));
      if (Math.abs(n - exact) > 0.01) rounded = String(Math.round(exact * 100) / 100);
    }
    return { description: `${n}${m[2]}${m[3]}`, scaled: true, rounded_from: rounded };
  };
  /** A recipe of the cookbook as `eatfresh/collection/recipe` answers: amounts in `raw`, scaled to the servings. */
  const ownRecipe = (r, servings) => {
    const d = details.get(r.kitchenowl_id);
    const base = r.yields ?? null;
    const start = startOf(r.kitchenowl_id);
    const scalable = start != null;
    const shown = scalable ? (servings ?? start) : start;
    const lost = new Set((gone.get(r.kitchenowl_id) ?? []).map((n) => n.toLowerCase()));
    const list = d
      ? d.ingredients.map((i) => {
          const s = scale(describe(i), base, scalable ? shown : null);
          return { name: i.name, amount: null, unit: null, note: null, raw: `${s.description} ${i.name}`.trim(), portion: { scaled: s.scaled, rounded_from: s.rounded_from } };
        })
      : koRecipe(r).ingredients;
    return {
      recipe: { ...koRecipe(r), ...pictures(r), description: null, servings: scalable ? shown : base, ingredients: list, steps: d?.steps ?? steps },
      kitchenowl_id: r.kitchenowl_id,
      tags: r.tags,
      hidden: r.hidden,
      missing: [...lost].length ? (gone.get(r.kitchenowl_id) ?? []) : [],
      portions: { servings: shown, base, default: defaultServings, start, scalable },
    };
  };
  /** A recipe of a recipe site as `eatfresh/recipe` answers: amount and unit apart. */
  const siteRecipe = (hit) => {
    const d = details.get(hit.key);
    if (!d) return makeRecipe(hit);
    return {
      ...makeRecipe(hit),
      ...pictures(hit),
      description: null,
      servings: d.servings ?? null,
      ingredients: d.ingredients.map((i) => ({ name: i.name, amount: i.amount ?? null, unit: i.unit && i.unit !== "Stück" ? i.unit : null, note: i.note ?? null, raw: `${describe(i)} ${i.name}`.trim() })),
      steps: d.steps,
      tags: d.tags ?? [],
    };
  };

  const wsError = (code, message, extra = {}) => Object.assign(new Error(message), { code, message, ...extra });
  const wait = () => new Promise((r) => setTimeout(r, delay));
  const extraRecipes = new Map();
  const check = (name) => {
    if (fail.has(name) || failOnce.delete(name)) throw wsError("kitchenowl_error", `Mock: ${name} failed`);
  };
  // 1.0.0: every answer with a picture carries it in two widths and with its colour; an entry of the plan
  // also says whether its ingredients are on the list. The old data keeps its old shape.
  const pictures = (x) => ({ image: x?.image ?? null, image_small: x?.image_small ?? x?.image ?? null, image_large: x?.image_large ?? x?.image ?? null, color: x?.color ?? null });
  const startOf = (id) => {
    const base = byId(id)?.yields ?? null;
    if (base == null || base < 1 || base > 99) return null;
    return base >= 2 && base <= 8 ? defaultServings : base;
  };
  const entry = (id, p) => {
    const r = byId(id);
    const out = { kitchenowl_id: id, name: r?.name ?? `#${id}`, image: r?.image ?? null };
    if (!v100) return out;
    return { ...out, ...pictures(r), servings: p?.date ? (p.servings ?? startOf(id)) : startOf(id), base: r?.yields ?? null, on_list: !!(p?.date && p.on_list) };
  };
  const week = (week_start) => {
    const start = week_start ?? mondayOf(now);
    const days = Array.from({ length: 7 }, (_, i) => plusDays(start, i)).map((date) => ({
      date,
      entries: plan.filter((p) => p.date === date).map((p) => entry(p.id, p)),
    }));
    return { week_start: start, today: now, days, unscheduled: plan.filter((p) => !p.date).map((p) => entry(p.id, p)) };
  };

  // ---- 1.0.0, stage 2: changing and writing recipes (S7 to S11), in the shapes of the core
  const hex = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n / 2)), (b) => b.toString(16).padStart(2, "0")).join("");
  const coreError = (code, message, placeholders = null) => wsError(code, message, { translation_key: code, translation_domain: "eatfresh", translation_placeholders: placeholders });
  const invalid = (field, message, index = null) => coreError("invalid_recipe", message, index === null ? { field } : { field, index: String(index) });
  const oneLine = (v) => (typeof v === "string" ? v.split(/\s+/).filter(Boolean).join(" ") : null);
  const count = (text) => [...text].length;
  // token of a photo -> where the page can show it from; the core keeps at most three
  const photos = new Map();
  const photoLog = [];
  // undo token -> the state before the change; request id -> the answer of the recipe it created
  const undos = new Map();
  const createdBy = new Map();
  // request id -> the gate of a create that is held back (a second create with that id waits for it, like the core)
  const createsHeld = new Map();
  const createAnswers = [];
  let dropFirstPhoto = params.get("expired") === "1";
  const touched = new Set();
  // Commands whose next call writes and then fails (window.mock.partialNext).
  const partial = new Set();
  // ?err=update:invalid_recipe:steps:1 -> the next call of the command fails with this code
  const scripted = new Map();
  for (const part of (params.get("err") ?? "").split(",").filter(Boolean)) {
    const [command, code, field, index] = part.split(":");
    scripted.set(command, [...(scripted.get(command) ?? []), { code, field, index }]);
  }
  const script = (command) => {
    const next = scripted.get(command)?.shift();
    if (!next) return;
    const where = next.field ? { field: next.field, ...(next.index !== undefined ? { index: next.index } : {}), ...(next.code === "duplicate_ingredient" ? { name: "x" } : {}) } : null;
    throw coreError(next.code, `Mock: ${command} answers ${next.code}`, where);
  };
  const detailOf = (id) => {
    if (!details.has(id)) details.set(id, { ingredients: ingredients.map((i) => ({ name: i.name, amount: i.amount, unit: i.unit ?? "" })), steps: [...steps], intro: null });
    return details.get(id);
  };
  const formRows = (id) => {
    const lost = new Set((gone.get(id) ?? []).map((n) => n.toLowerCase()));
    return detailOf(id).ingredients.map((i) => ({ name: i.name, amount_text: describe(i), optional: !!i.optional, missing: lost.has(i.name.toLowerCase()) }));
  };
  /** Names the stored state, as the core does with a hash over the content: 16 hex signs. */
  const revisionOf = (r) => {
    const d = detailOf(r.kitchenowl_id);
    const text = JSON.stringify([r.name, d.intro ?? "", d.steps, r.yields ?? null, r.time ?? null, r.image ?? "", [...r.tags].sort(), formRows(r.kitchenowl_id).map((i) => [i.name, i.amount_text, i.optional]).sort()]);
    let a = 0x811c9dc5;
    let b = 0x01000193;
    for (let i = 0; i < text.length; i++) {
      a = Math.imul(a ^ text.charCodeAt(i), 0x01000193) >>> 0;
      b = Math.imul(b + text.charCodeAt(i), 0x85ebca6b) >>> 0;
    }
    return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
  };
  /** The checks of the core (recipe_edit.py, check_form): only the fields given, cleaned; the first broken limit throws. */
  const checkForm = (msg, create) => {
    const clean = {};
    if ("title" in msg || create) {
      const title = oneLine(msg.title);
      if (!title || count(title) > 128) throw invalid("title", "The title needs 1 to 128 characters");
      clean.title = title;
    }
    if ("intro" in msg) {
      let intro = msg.intro ?? "";
      if (typeof intro !== "string") throw invalid("intro", "The short text must be text");
      intro = intro.replace(/\r\n?/g, "\n").trim();
      if (count(intro) > 2000) throw invalid("intro", "The short text has more than 2000 characters");
      clean.intro = intro;
    }
    if ("steps" in msg) {
      const list = msg.steps ?? [];
      if (!Array.isArray(list) || list.length > 40) throw invalid("steps", "At most 40 steps");
      clean.steps = list.map((step, index) => {
        const text = oneLine(step);
        if (!text || count(text) > 1000) throw invalid("steps", "A step needs 1 to 1000 characters", index);
        return text;
      });
    }
    for (const [name, low, high] of [["servings", 1, 99], ["time", 0, 1440]]) {
      if (!(name in msg)) continue;
      const value = msg[name];
      if (value !== null && (!Number.isInteger(value) || value < low || value > high)) throw invalid(name, `${name} must be empty or ${low} to ${high}`);
      clean[name] = value;
    }
    if ("ingredients" in msg) {
      const list = msg.ingredients ?? [];
      if (!Array.isArray(list) || list.length > 100) throw invalid("ingredients", "At most 100 ingredients");
      const seen = new Set();
      clean.ingredients = list.map((item, index) => {
        if (!item || typeof item !== "object" || Object.keys(item).some((k) => !["name", "amount_text", "optional"].includes(k))) throw invalid("ingredients", "An ingredient has name and amount", index);
        const name = oneLine(item.name);
        if (!name || count(name) > 128) throw invalid("ingredients", "An ingredient needs 1 to 128 characters", index);
        const amount = item.amount_text == null ? "" : oneLine(item.amount_text);
        if (amount === null || count(amount) > 64) throw invalid("ingredients", "An amount has at most 64 characters", index);
        const optional = item.optional ?? false;
        if (typeof optional !== "boolean") throw invalid("ingredients", "optional is true or false", index);
        if (seen.has(name.toLowerCase())) throw coreError("duplicate_ingredient", "Two ingredients have the same name", { field: "ingredients", index: String(index), name });
        seen.add(name.toLowerCase());
        return { name, amount_text: amount, optional };
      });
    }
    if ("tags" in msg) {
      const tags = msg.tags ?? [];
      if (!Array.isArray(tags) || tags.length > 30 || tags.some((x) => typeof x !== "string" || count(x) > 64)) throw invalid("tags", "At most 30 categories of up to 64 characters");
      clean.tags = [...tags];
    }
    if (msg.photo != null) {
      const photo = msg.photo;
      if (typeof photo === "object" && Object.keys(photo).join() === "token" && /^[0-9a-f]{32}$/.test(photo.token)) clean.photo = { token: photo.token };
      else if (!create && typeof photo === "object" && Object.keys(photo).join() === "remove" && photo.remove === true) clean.photo = { remove: true };
      else throw invalid("photo", "The photo is a token or remove: true");
    }
    return clean;
  };
  const snapshot = (r) => structuredClone({ row: r, detail: detailOf(r.kitchenowl_id), gone: gone.get(r.kitchenowl_id) ?? null });
  const restore = (r, before) => {
    Object.assign(r, before.row);
    details.set(r.kitchenowl_id, before.detail);
    if (before.gone) gone.set(r.kitchenowl_id, before.gone);
    else gone.delete(r.kitchenowl_id);
  };
  /** Writes the cleaned fields. Returns true when the store did not take the photo (the rest is written). */
  const writeForm = (r, clean) => {
    const id = r.kitchenowl_id;
    const d = { ...detailOf(id) };
    let photoMissing = false;
    // Like the core: a photo that is not there any more stops the change before anything is written.
    if (clean.photo?.token && !photos.has(clean.photo.token)) throw coreError("upload_expired", "The photo is no longer there; choose it again", { field: "photo" });
    if ("title" in clean) r.name = clean.title;
    if ("intro" in clean) d.intro = clean.intro || null;
    if ("steps" in clean) d.steps = clean.steps;
    if ("servings" in clean) r.yields = clean.servings;
    if ("time" in clean) r.time = clean.time;
    if ("ingredients" in clean) {
      d.ingredients = clean.ingredients.map((i) => ({ name: i.name, text: i.amount_text, optional: i.optional, amount: null, unit: "" }));
      r.items = clean.ingredients.map((i) => i.name);
      // What stays in the list is in the recipe again; what was taken out is forgotten.
      gone.delete(id);
    }
    if ("tags" in clean) {
      const tags = [];
      for (const x of clean.tags.map((t) => oneLine(t)).filter(Boolean)) if (!tags.some((c) => c.toLowerCase() === x.toLowerCase())) tags.push(x);
      r.tags = tags;
    }
    if (clean.photo?.remove) Object.assign(r, { image: null, image_small: null, image_large: null, color: null });
    else if (clean.photo?.token) {
      if (params.get("photomissing") === "1") photoMissing = true;
      else {
        const url = photos.get(clean.photo.token).url;
        Object.assign(r, { image: url, image_small: url, image_large: url, color: null });
      }
    }
    details.set(id, d);
    return photoMissing;
  };
  const editAnswer = (r) => ({ kitchenowl_id: r.kitchenowl_id, revision: revisionOf(r), tags: r.tags, ...pictures(r) });
  /** A recipe changes "elsewhere" (another device, the app of the store): its time moves by five minutes. */
  const touch = (id) => {
    const r = byId(id);
    if (r) r.time = Math.min(1440, (r.time ?? 0) + 5);
  };
  /** POST /api/eatfresh/photo as the core answers it (photo_view.py): the bytes of a picture in, a token out. */
  const photoCall = async (body) => {
    const answer = (status, code) => new Response(code ? JSON.stringify({ code }) : "", { status, headers: code ? { "Content-Type": "application/json" } : {} });
    const mode = ["large", "format", "unreadable", "slow", "auth", "down"].find((m) => fail.has(`photo_${m}`) || failOnce.delete(`photo_${m}`));
    if (mode === "auth") return answer(401);
    if (mode === "down") return answer(503, "not_loaded");
    if (mode === "slow") return answer(408, "photo_unreadable");
    if (!(body instanceof Blob)) return answer(415, "invalid_format");
    if (mode === "large" || body.size > 3 * 1024 * 1024) return answer(413, "photo_too_large");
    const head = new Uint8Array(await body.slice(0, 12).arrayBuffer());
    const starts = (...bytes) => bytes.every((b, i) => head[i] === b);
    const webp = starts(0x52, 0x49, 0x46, 0x46) && String.fromCharCode(...head.slice(8, 12)) === "WEBP";
    if (mode === "format" || !(starts(0xff, 0xd8, 0xff) || starts(0x89, 0x50, 0x4e, 0x47) || webp)) return answer(415, "invalid_format");
    let size;
    try {
      if (mode === "unreadable") throw new Error("unreadable");
      const bitmap = await createImageBitmap(body);
      size = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
    } catch {
      return answer(422, "photo_unreadable");
    }
    const token = hex(32);
    photoLog.push({ token, blob: body, ...size });
    if (dropFirstPhoto) dropFirstPhoto = false;
    else {
      photos.set(token, { url: URL.createObjectURL(body) });
      while (photos.size > 3) photos.delete(photos.keys().next().value);
    }
    return new Response(JSON.stringify({ photo_token: token, ...size, bytes: body.size }), { status: 200, headers: { "Content-Type": "application/json" } });
  };

  // ---- shopping list to Picnic (invented products, cart in memory)
  const picnicMode = new Set((params.get("picnic") ?? "").split(",").filter(Boolean));
  const catalog = [
    { id: "p-milch-1", name: "Frische Vollmilch 3,5 %", unit_quantity: "1 l", price: 119 },
    { id: "p-milch-2", name: "Haltbare Milch 1,5 %", unit_quantity: "1 l", price: 99 },
    { id: "p-milch-3", name: "Hafer-Drink ohne Milch", unit_quantity: "1 l", price: 189 },
    { id: "p-mehl-1", name: "Weizenmehl Type 405", unit_quantity: "1 kg", price: 89 },
    { id: "p-mehl-2", name: "Dinkelmehl Type 630", unit_quantity: "1 kg", price: 199 },
    { id: "p-eier-1", name: "Eier aus Freilandhaltung", unit_quantity: "10 Stück", price: 329 },
    { id: "p-eier-2", name: "Bio-Eier", unit_quantity: "6 Stück", price: 279 },
    { id: "p-tomaten-1", name: "Gehackte Tomaten", unit_quantity: "400 g", price: 79 },
    { id: "p-tomaten-2", name: "Strauchtomaten", unit_quantity: "500 g", price: 229 },
    { id: "p-zwiebeln-1", name: "Gemüsezwiebeln", unit_quantity: "1 kg", price: 149 },
    { id: "p-zwiebeln-2", name: "Rote Zwiebeln", unit_quantity: "500 g", price: 119 },
    { id: "p-spaghetti-1", name: "Spaghetti Nr. 5", unit_quantity: "500 g", price: 139 },
    { id: "p-spaghetti-2", name: "Vollkorn-Spaghetti", unit_quantity: "500 g", price: 169 },
    { id: "p-basilikum-1", name: "Basilikum im Topf", unit_quantity: "1 Stück", price: null },
    { id: "p-olivenoel-1", name: "Natives Olivenöl extra", unit_quantity: "750 ml", price: 799 },
    { id: "p-parmesan-1", name: "Hartkäse am Stück, gereift, mit sehr langem Produktnamen zum Testen", unit_quantity: "4 x 250 g", price: 1249 },
  ];
  const shopping = empty.has("shopping") ? [] : [
    { item_id: 501, name: "Milch", description: "1 l" },
    { item_id: 502, name: "Mehl", description: "500 g" },
    { item_id: 503, name: "Eier", description: "6" },
    { item_id: 504, name: "Tomaten", description: "800 g" },
    { item_id: 505, name: "Zwiebeln", description: "2" },
    { item_id: 506, name: "Spaghetti", description: "1500g" },
    { item_id: 507, name: "Basilikum", description: "1 Bund" },
    { item_id: 508, name: "Olivenöl", description: "" },
    { item_id: 509, name: "Salz", description: "" },
    { item_id: 510, name: "Parmesan", description: "1kg" },
  ];
  const picnicMap = new Map();
  const picnicSkip = new Set();
  const picnicSent = new Map();
  const cart = new Map();
  if (picnicMode.has("used")) {
    const p = (id) => catalog.find((c) => c.id === id);
    picnicMap.set("milch", { product: p("p-milch-1"), amount: 1 });
    picnicMap.set("mehl", { product: p("p-mehl-1"), amount: 1 });
    picnicMap.set("spaghetti", { product: p("p-spaghetti-1"), amount: 3 });
    picnicMap.set("parmesan", { product: p("p-parmesan-1"), amount: 1 });
    picnicSkip.add("salz");
    picnicSent.set(506, { product_id: "p-spaghetti-1", amount: 3, at: new Date(Date.now() - 40 * 60000).toISOString() });
    cart.set("p-spaghetti-1", 3);
  }
  // ---- 1.0.0, stage 3: the shopping list of the new interface (S12 to S17, check, uncheck, set_department), in
  // the shapes of the core (examples in its notes). Each entry knows the recipes it came from; free entries are typed
  // in. The aisle of an entry is guessed from its name, unless one was chosen for that name.
  const DEPARTMENTS = [
    ["fruits_vegetables", "🥬", "Obst und Gemüse", "Fruits and vegetables", /^(?!gehackte)(?:.*)(?:kartoffel|möhre|paprika|zucchini|zwiebel|knoblauch|tomaten$|basilikum|schnittlauch|petersilie|salbei|kürbis|zitrone|banane|apfel|äpfel|gurke|spinat|brokkoli|thymian|dill|ingwer|pilz|champignon)/i],
    ["bread", "🍞", "Brot und Backwaren", "Bread and bakery", /brot|brötchen|baguette|toast/i],
    ["dairy", "🥛", "Milchprodukte und Eier", "Dairy and eggs", /milch|quark|sahne|butter|käse|parmesan|feta|joghurt|eier|schmand|gouda/i],
    ["refrigerated", "🧊", "Kühlregal", "Refrigerated", /tofu|frisch/i],
    ["meat_fish", "🥩", "Fleisch, Wurst und Fisch", "Meat, sausage and fish", /hähnchen|hackfleisch|^hack|lachs|schinken|rind|wurst/i],
    ["grain", "🌾", "Nudeln, Reis und Getreide", "Pasta, rice and grains", /spaghetti|penne|nudel|reis|couscous|linsen|haferflocken|spätzle/i],
    ["canned", "🥫", "Konserven", "Canned goods", /gehackte tomaten|dose|kichererbsen|kokosmilch/i],
    ["spices", "🧂", "Gewürze, Öl und Soßen", "Spices, oil and sauces", /öl$|salz|pfeffer|kümmel|pulver|muskat|tomatenmark|brühe|senf|zimt|curry/i],
    ["baking", "🧁", "Backzutaten", "Baking", /mehl|zucker|backpulver/i],
    ["freezer", "❄️", "Tiefkühl", "Frozen", /tiefkühl|erbsen/i],
    ["drinks", "🍹", "Getränke", "Drinks", /wein|saft|wasser|kaffee|tee/i],
    ["snacks", "🥜", "Snacks und Süßes", "Snacks and sweets", /schokolade|nüsse|chips/i],
    ["hygiene", "🧻", "Haushalt", "Household", /klopapier|spülmittel|küchenrolle|seife/i],
    ["other", "🛒", "Sonstiges", "Other", null],
  ];
  const lc = (s) => String(s ?? "").trim().toLowerCase();
  const deptName = (key) => {
    const d = DEPARTMENTS.find((x) => x[0] === key) ?? DEPARTMENTS[DEPARTMENTS.length - 1];
    return `${d[1]} ${lang.startsWith("de") ? d[2] : d[3]}`;
  };
  // the aisle chosen for a name (eatfresh/shopping/set_department), else the guess
  const shopDept = new Map();
  const aisleOf = (name) => shopDept.get(lc(name)) ?? DEPARTMENTS.find((d) => d[4] && d[4].test(name))?.[0] ?? "other";
  // item_id -> the entry as it was ticked off (stays 3 days under "Erledigt")
  const shopDone = new Map();
  // "recipe:<id>" or "free" -> "self" | "picnic"
  const buyers = new Map();
  // undo token -> what S15 needs; request id -> the first answer of S12
  const shopUndos = new Map();
  const shopRequests = new Map();
  // Like the catalogue of the store: one number per name, for ever.
  const articles = new Map();
  let nextArticle = 801;
  const articleId = (name) => {
    const k = lc(name);
    if (!articles.has(k)) articles.set(k, nextArticle++);
    return articles.get(k);
  };
  // ?entry=changed: the next S13 or S14 finds the amount changed elsewhere (once)
  let changeNext = params.get("entry") === "changed";
  // ?picnic=ready is set up once the helpers for products exist (below)
  let pendingReady = false;
  const UNITS = { g: "g", gramm: "g", kg: "kg", mg: "mg", ml: "ml", cl: "cl", dl: "dl", l: "l", liter: "l", el: "EL", tl: "TL", pck: "Pck.", "pck.": "Pck.", packung: "Pck.", packungen: "Pck.", "päckchen": "Pck.", dose: "Dose", dosen: "Dosen", bund: "Bund", "stück": "Stück", stk: "Stück", prise: "Prise", zehe: "Zehe", zehen: "Zehen", becher: "Becher", flasche: "Flasche", flaschen: "Flaschen", glas: "Glas", tasse: "Tasse" };
  const COMPACT = new Set(["g", "kg", "mg", "ml", "cl", "dl", "l"]);
  const unitOf = (word) => (word ? UNITS[lc(word)] ?? null : null);
  const numOf = (s) => (s === "½" ? 0.5 : Number(String(s).replace(",", ".")));
  const fmtN = (n) => String(Math.round(n * 1000) / 1000);
  const amountText = (n, unit) => (unit ? (COMPACT.has(unit) ? `${fmtN(n)}${unit}` : `${fmtN(n)} ${unit}`) : fmtN(n));
  const NUM = /^(\d+(?:[.,]\d+)?|½)(?:-(\d+(?:[.,]\d+)?))?([^\d\s]*)$/u;
  const hasLetter = (s) => /\p{L}/u.test(s);
  /** Name and amount of a typed text, roughly like the core (R1 to R4). Null when there is no name. */
  const parseText = (text) => {
    const t = String(text).replace(/​/g, " ").replace(/[﻿⁠]/g, "").replace(/\s+/g, " ").trim();
    if (!t || [...t].length > 120) return null;
    const words = t.split(" ");
    const take = (name, description) => {
      const clean = name.replace(/,\s*$/, "").trim();
      if (!clean || !hasLetter(clean) || (unitOf(clean) && words.length <= 2)) return null;
      return { name: clean, description };
    };
    // R2: 2x Milch, 2 x Milch, Milch x2
    let m = /^(\d+)\s*[x×]$/i.exec(words[0]);
    if (m && words.length > 1) return take(words.slice(1).join(" "), m[1]);
    if (/^\d+$/.test(words[0]) && /^[x×]$/i.test(words[1] ?? "") && words.length > 2) return take(words.slice(2).join(" "), words[0]);
    m = /^[x×](\d+)$/i.exec(words[words.length - 1]);
    if (m && words.length > 1) return take(words.slice(0, -1).join(" "), m[1]);
    // In front: 2 l Milch, 500g Hack, 1 Packung Nudeln, 2-3 Äpfel (R4: the larger number); 7up is a name (R3)
    m = NUM.exec(words[0]);
    if (m) {
      const n = numOf(m[2] ?? m[1]);
      if (m[3] && !unitOf(m[3])) return take(t, "");
      let unit = unitOf(m[3]);
      let rest = words.slice(1);
      if (!unit && rest.length > 1 && unitOf(rest[0])) {
        unit = unitOf(rest[0]);
        rest = rest.slice(1);
      }
      return take(rest.join(" "), amountText(n, unit));
    }
    // At the end (R1): Milch 2 l, Tomaten 500g, Eier 10, Zewa 2 Pck, Milch, 2 l
    const last = words[words.length - 1];
    const before = words[words.length - 2] ?? "";
    if (words.length > 2 && unitOf(last) && NUM.exec(before) && !NUM.exec(before)[3]) {
      const b = NUM.exec(before);
      return take(words.slice(0, -2).join(" "), amountText(numOf(b[2] ?? b[1]), unitOf(last)));
    }
    m = NUM.exec(last);
    if (m && words.length > 1 && (!m[3] || unitOf(m[3]))) return take(words.slice(0, -1).join(" "), amountText(numOf(m[2] ?? m[1]), unitOf(m[3])));
    return take(t, "");
  };
  /** An amount of S13: number and known unit in the form the store adds up ("3 l" → "3l"), else as typed. */
  const normalizeAmount = (text) => {
    const t = String(text).replace(/\s+/g, " ").trim();
    const m = /^(\d+(?:[.,]\d+)?)(?:\s*-\s*(\d+(?:[.,]\d+)?))?\s*([^\d\s]*)$/u.exec(t);
    if (!m || (m[3] && !unitOf(m[3]))) return t;
    return amountText(numOf(m[2] ?? m[1]), unitOf(m[3]));
  };
  /** Like the store: two amounts of one unit add up ("2l" + "1l" = "3L", liters in capitals as measured). */
  const addUp = (a, b) => {
    const pa = /^(\d+(?:\.\d+)?)\s*(\S*)$/.exec(a);
    const pb = /^(\d+(?:\.\d+)?)\s*(\S*)$/.exec(b);
    if (pa && pb && lc(pa[2]) === lc(pb[2])) {
      const unit = pa[2];
      const n = fmtN(Number(pa[1]) + Number(pb[1]));
      if (lc(unit) === "l") return `${n}L`;
      return unit ? (COMPACT.has(lc(unit)) ? `${n}${unit}` : `${n} ${unit}`) : n;
    }
    return `${a}, ${b}`;
  };
  /**
   * An entry that comes back (undo, "back on the list") stands where it stood: the store gives the list in its own
   * order (by name), so a returning entry is not at the end. This list is not sorted by name; its old place stands in.
   */
  const putBack = (entry, place) => shopping.splice(Math.min(place ?? shopping.length, shopping.length), 0, entry);
  /** Puts something on the list the way a transfer of a recipe does: the same name adds up, the origin is noted. */
  const putOnList = (name, description, from = null, free = false) => {
    let it = shopping.find((i) => lc(i.name) === lc(name));
    if (!it) {
      it = { item_id: articleId(name), name, description, from: [], free: false };
      shopping.push(it);
      shopDone.delete(it.item_id);
    } else if (description) it.description = it.description ? addUp(it.description, description) : description;
    if (from) it.from.push(from);
    if (free) it.free = true;
    return it;
  };
  const sentOf = (i) => {
    const s = picnicSent.get(i.item_id);
    if (!s) return { sent: null, hint: null };
    // Changed after it went into the cart: open again, with what is in the cart.
    if (s.description != null && s.description !== i.description) return { sent: null, hint: s.description };
    return { sent: s, hint: null };
  };
  const isInCart = (i) => {
    const { sent } = sentOf(i);
    return !!sent && !sent.uncertain;
  };
  const originOf = (i) => {
    const seen = new Set();
    const out = [];
    for (const f of i.from ?? []) {
      const k = `${f.kitchenowl_id}@${f.date}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ kitchenowl_id: f.kitchenowl_id, name: f.name, date: f.date });
    }
    return out.sort((a, b) => (a.date === b.date ? 0 : a.date === null ? 1 : b.date === null ? -1 : a.date.localeCompare(b.date)));
  };
  const shopItem = (i) => {
    const status = picnicStatus();
    const m = picnicMap.get(lc(i.name));
    const { sent, hint } = sentOf(i);
    const from = originOf(i);
    const group = from.length ? `recipe:${from[0].kitchenowl_id}` : "free";
    const skip = picnicSkip.has(lc(i.name));
    // Like the core: a remembered fixed count wins; without one the amount is split, with what the last pack covers.
    let amount = 1;
    let small_amount = 0;
    let rest = null;
    let small = productView(m?.small);
    if (m) {
      if (m.amount) amount = m.amount;
      else ({ amount, small_amount, rest } = split(i.description, m.product.unit_quantity, m.small?.unit_quantity));
    }
    if (sent) {
      // What went into the cart (and what "undo" takes out).
      amount = sent.amount;
      small = sent.small ? productView(sent.small) : null;
      small_amount = sent.small?.amount ?? 0;
    }
    return {
      item_id: i.item_id,
      name: i.name,
      description: i.description,
      product: productView(m?.product),
      amount,
      skip,
      sent_at: sent?.at ?? null,
      sent_uncertain: !!sent?.uncertain,
      cart_hint: hint,
      rest,
      exact: null,
      small,
      small_amount,
      department: aisleOf(i.name),
      from,
      free: !from.length || !!i.free,
      group,
      buyer: skip || status.reason_code === "not_set_up" ? "self" : (buyers.get(group) ?? "self"),
    };
  };
  const shopGroups = (items) => {
    const status = picnicStatus();
    const counts = new Map();
    for (const it of items) if (!(it.sent_at && !it.sent_uncertain)) counts.set(it.group, (counts.get(it.group) ?? 0) + 1);
    const groups = [];
    for (const [key, count] of counts) {
      if (key === "free") continue;
      const id = Number(key.slice(7));
      const dates = [...new Set(items.flatMap((it) => it.from.filter((f) => f.kitchenowl_id === id && f.date).map((f) => f.date)))].sort();
      const name = items.flatMap((it) => it.from.filter((f) => f.kitchenowl_id === id)).map((f) => f.name).find(Boolean) ?? null;
      groups.push({ key, kitchenowl_id: id, name, dates, buyer: status.reason_code === "not_set_up" ? "self" : (buyers.get(key) ?? "self"), count });
    }
    groups.sort((a, b) => (!a.dates.length - !b.dates.length) || (a.dates[0] ?? "").localeCompare(b.dates[0] ?? "") || lc(a.name).localeCompare(lc(b.name)) || a.kitchenowl_id - b.kitchenowl_id);
    if (counts.has("free")) groups.push({ key: "free", kitchenowl_id: null, name: null, dates: [], buyer: status.reason_code === "not_set_up" ? "self" : (buyers.get("free") ?? "self"), count: counts.get("free") });
    return groups;
  };
  const shopAnswer = () => {
    const items = shopping.map(shopItem);
    const onList = new Set(shopping.map((i) => i.item_id));
    return {
      picnic: picnicStatus(),
      items,
      departments: DEPARTMENTS.map(([key]) => ({ key, name: deptName(key) })),
      done: [...shopDone.values()].filter((d) => !onList.has(d.item_id)).sort((a, b) => b.at.localeCompare(a.at)).map(({ item_id, name, description, department, at }) => ({ item_id, name, description, department, at })),
      done_days: 3,
      groups: shopGroups(items),
    };
  };
  const undoToken = (entry) => {
    const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    shopUndos.set(token, { ...entry, at: Date.now(), used: false });
    return token;
  };
  const onListOrFail = (item_id) => {
    const it = shopping.find((i) => i.item_id === item_id);
    if (!it) throw wsError("not_on_list", "Der Eintrag steht nicht mehr auf der Einkaufsliste.", { translation_key: "not_on_list", translation_domain: "eatfresh", translation_placeholders: null });
    return it;
  };
  const changed = (current) => wsError("entry_changed", "Der Eintrag wurde inzwischen geändert.", { translation_key: "entry_changed", translation_domain: "eatfresh", translation_placeholders: { current } });
  /** ?entry=changed: the amount was changed elsewhere, just before this call. */
  const elsewhere = (it) => {
    if (!changeNext) return;
    changeNext = false;
    it.description = it.description === "5" ? "6" : "5";
  };
  if (v100) {
    shopping.length = 0;
    picnicMap.clear();
    picnicSent.clear();
    cart.clear();
    if (!empty.has("shopping") && !empty.has("list")) {
      // What the plan put there (today's dish and tomorrow's, a part of their ingredients), and three typed in.
      for (const [offset, n] of [[0, 6], [1, 4]]) {
        const p = plan.find((x) => x.date === plusDays(now, offset) && x.on_list);
        if (!p) continue;
        for (const i of (details.get(p.id)?.ingredients ?? []).slice(0, n)) putOnList(i.name, describe(i), { kitchenowl_id: p.id, name: byId(p.id)?.name ?? null, date: p.date });
      }
      const de = lang.startsWith("de");
      putOnList(de ? "Klopapier" : "Toilet paper", "", null, true);
      putOnList(de ? "Kaffee" : "Coffee", "500g", null, true);
      putOnList(de ? "Bananen" : "Bananas", "6", null, true);
      if (picnicMode.has("used")) {
        // One entry surely in the cart, one maybe, one whose amount grew after it went in, one in the cart for 4 days
        // (it leaves the list with the next read that tidies), and tomorrow's dish comes with Picnic.
        const product = catalog[0];
        const ago = (days) => new Date(Date.now() - days * 86400000).toISOString();
        const old = putOnList(de ? "Spülmittel" : "Washing-up liquid", "1 Flasche", null, true);
        picnicSent.set(old.item_id, { product_id: product.id, amount: 1, at: ago(4), description: old.description });
        const [first, second] = shopping;
        if (first) picnicMap.set(lc(first.name), { product: { id: "p-erste-1", name: first.name, unit_quantity: "500 g", price: 149 }, amount: 1 });
        const coffee = shopping.find((i) => lc(i.name) === lc(de ? "Kaffee" : "Coffee"));
        if (coffee) picnicSent.set(coffee.item_id, { product_id: product.id, amount: 1, at: ago(1), description: coffee.description });
        const bananas = shopping.find((i) => lc(i.name) === lc(de ? "Bananen" : "Bananas"));
        if (bananas) picnicSent.set(bananas.item_id, { product_id: product.id, amount: 1, at: ago(0.1), description: bananas.description, uncertain: true });
        if (second) picnicSent.set(second.item_id, { product_id: product.id, amount: 1, at: ago(0.2), description: "2" });
        if (second) picnicMap.set(lc(second.name), { product: { id: "p-zweite-1", name: second.name, unit_quantity: "1 Stück", price: 129 }, amount: 1 });
        const tomorrow = plan.find((x) => x.date === plusDays(now, 1) && x.on_list);
        if (tomorrow) buyers.set(`recipe:${tomorrow.id}`, "picnic");
      }
      if (picnicMode.has("ready")) pendingReady = true;
      if (picnicMode.has("many")) {
        buyers.set("free", "picnic");
        for (let n = 1; n <= 65; n++) {
          const it = putOnList(`${de ? "Vorrat" : "Stock"} ${pad(n)}`, "1", null, true);
          picnicMap.set(lc(it.name), { product: { id: `p-vorrat-${n}`, name: `${de ? "Vorratsdose" : "Storage tin"} ${pad(n)}`, unit_quantity: "1 Stück", price: 100 + n }, amount: 1 });
        }
      }
    }
  }
  // Like the core's suggest_amount: "1500g" with "500 g" packs gives 3, otherwise 1.
  const grams = (text) => {
    const t = String(text).toLowerCase().replace(",", ".");
    const m = t.match(/(?:(\d+)\s*x\s*)?(\d+(?:\.\d+)?)\s*(kg|g|ml|l)\b/);
    if (!m) return null;
    const n = Number(m[1] ?? 1) * Number(m[2]);
    return { kg: 1000, l: 1000, g: 1, ml: 1 }[m[3]] * n;
  };
  const suggest = (description, unit) => {
    const need = grams(description);
    const pack = grams(unit);
    if (!need || !pack) return 1;
    return Math.min(20, Math.max(1, Math.ceil(need / pack - 0.01)));
  };
  const picnicCheck = (name) => {
    if (fail.has(name) || failOnce.delete(name))
      throw wsError("picnic_error", `Mock: ${name} failed`);
  };
  const picnicStatus = () =>
    picnicMode.has("none")
      ? { available: false, search: false, reason: "The Picnic integration is not set up in Home Assistant", reason_code: "not_set_up" }
      : picnicMode.has("off")
        ? { available: false, search: false, reason: "The Picnic integration is set up but not loaded", reason_code: "not_loaded" }
        : picnicMode.has("form")
          ? { available: false, search: false, reason: "The Picnic integration has an unknown form", reason_code: "unknown_form" }
          : picnicMode.has("nosearch")
        ? { available: true, search: false, reason: "The Picnic integration offers no product search", reason_code: "no_search" }
        : { available: true, search: true, reason: null, reason_code: null };
  const needPicnic = () => {
    const status = picnicStatus();
    // Like the core: the reason is the translation key of the error ("picnic_<code>").
    if (!status.available) throw wsError("picnic_unavailable", status.reason ?? "Picnic is not set up", v100 ? { translation_key: `picnic_${status.reason_code}`, translation_domain: "eatfresh" } : {});
  };
  // A Picnic error as the core sends it: the code of the fault is the translation key.
  const picnicError = (code, message, wsCode = "picnic_error") => wsError(wsCode, message, { translation_key: `picnic_${code}`, translation_domain: "eatfresh" });
  const sendMode = new Set((params.get("send") ?? "").split(",").filter(Boolean));
  const undoMode = new Set((params.get("undo") ?? "").split(",").filter(Boolean));
  // ---- 1.0.0, stage 3: amounts and packs roughly like the core (picnic_amount.py), for invented products only
  const quantityOf = (text) => {
    const t = String(text ?? "").toLowerCase().replace(",", ".");
    const m = t.match(/(?:(\d+)\s*x\s*)?(\d+(?:\.\d+)?)\s*(kg|g|ml|l)\b/);
    if (!m) return null;
    const kind = m[3] === "kg" || m[3] === "g" ? "mass" : "volume";
    return { kind, amount: Number(m[1] ?? 1) * Number(m[2]) * (m[3] === "kg" || m[3] === "l" ? 1000 : 1) };
  };
  const restText = (amount, kind) => {
    const value = Math.round(amount);
    const [big, small] = kind === "mass" ? ["kg", "g"] : ["l", "ml"];
    return value % 1000 === 0 ? `${value / 1000} ${big}` : `${value} ${small}`;
  };
  /** Like suggest_split: the packs to buy, the pieces of the smaller pack, and what the last pack only has to cover. */
  const split = (description, unit, smallUnit) => {
    const need = quantityOf(description);
    const pack = quantityOf(unit);
    if (!need || !pack || need.kind !== pack.kind) return { amount: 1, small_amount: 0, rest: null };
    const needed = need.amount / pack.amount;
    const amount = Math.min(20, Math.max(1, Math.ceil(needed - 0.01)));
    const last = needed - (amount - 1);
    if (!(last > 0 && last <= 0.6 + 1e-9)) return { amount, small_amount: 0, rest: null };
    const rest = last * pack.amount;
    const small = quantityOf(smallUnit);
    let count = 0;
    if (small && small.kind === pack.kind && small.amount > 0 && small.amount < pack.amount) {
      count = Math.ceil(rest / small.amount - 0.01);
      if (count > 20 || count * small.amount >= pack.amount) count = 0;
    }
    return { amount: count ? amount - 1 : amount, small_amount: count, rest: restText(rest, pack.kind) };
  };
  /** Like fits_rest: a smaller pack of the same kind that covers the rest. */
  const fitsRest = (rest, unit, main) => {
    const [need, pack, big] = [quantityOf(rest), quantityOf(unit), quantityOf(main)];
    if (!need || !pack || !big || need.kind !== pack.kind || pack.kind !== big.kind) return false;
    return need.amount <= pack.amount * 1.1 && pack.amount > 0 && pack.amount < big.amount;
  };
  const slug = (name) => lc(name).replace(/[^a-z0-9äöüß]+/g, "-").replace(/^-|-$/g, "") || "x";
  /**
   * Three invented products for a name the catalogue does not know: a middle pack, a small one, a large one. What
   * the list counts in pieces ("2", "1 Dose") comes in pieces, everything else by weight.
   */
  const invented = (name) => {
    const word = String(name).trim().slice(0, 40);
    const key = slug(word);
    const seedOf = [...key].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 997, 7);
    const price = 99 + (seedOf % 20) * 10;
    const onList = shopping.find((i) => lc(i.name) === lc(word));
    const [middle, little, large] = onList && !quantityOf(onList.description) ? ["1 Stück", "1 Stück, klein", "3 Stück"] : ["500 g", "250 g", "1 kg"];
    const de = lang.startsWith("de");
    return [
      { id: `p-${key}-1`, name: word, unit_quantity: middle, price },
      { id: `p-${key}-2`, name: `${word}, ${de ? "kleine Packung" : "small pack"}`, unit_quantity: little, price: Math.round(price * 0.6) + 9 },
      { id: `p-${key}-3`, name: `${word}, ${de ? "Vorratspackung" : "large pack"}`, unit_quantity: large, price: Math.round(price * 1.8) - 1 },
    ];
  };
  const productView = (x) => (x ? { id: x.id, name: x.name, unit_quantity: x.unit_quantity ?? null, price: x.price ?? null } : null);
  const stem = (w) => w.slice(0, Math.max(4, w.length - 2));
  if (pendingReady) {
    // Tomorrow's dish and what was typed in come with Picnic; today's dish is bought in the shop.
    const tomorrow = plan.find((x) => x.date === plusDays(now, 1) && x.on_list);
    const today = plan.find((x) => x.date === now && x.on_list);
    const groupOf = (i) => (i.from?.length ? `recipe:${originOf(i)[0].kitchenowl_id}` : "free");
    if (tomorrow) buyers.set(`recipe:${tomorrow.id}`, "picnic");
    buyers.set("free", "picnic");
    const theirs = shopping.filter((i) => groupOf(i) !== (today ? `recipe:${today.id}` : ""));
    const mine = shopping.filter((i) => !theirs.includes(i));
    const give = (i, at, extra = {}) => {
      const product = invented(i.name)[at];
      picnicMap.set(lc(i.name), { product, amount: null, ...extra });
      return product;
    };
    // By weight: the first one gets a large pack, of which only a part is needed (rest); the last one gets a large
    // pack and a smaller one that takes its place (0 of the main product). By the piece: the first one a plain
    // product, the second a fixed count of 2, a third no price. The last entry of all has no product yet.
    const withProduct = theirs.slice(0, -1);
    const weighed = withProduct.filter((i) => quantityOf(i.description));
    const counted = withProduct.filter((i) => !quantityOf(i.description));
    weighed.forEach((i, n) => {
      if (n === 0) give(i, 2);
      else if (n === weighed.length - 1) give(i, 2, { small: invented(i.name)[0] });
      else give(i, 0);
    });
    counted.forEach((i, n) => {
      if (n === 1) give(i, 0, { amount: 2 });
      else if (n === 2) picnicMap.set(lc(i.name), { product: { ...invented(i.name)[0], price: null }, amount: null });
      else give(i, 0);
    });
    if (mine[0]) give(mine[0], 0);
    if (mine[1]) picnicSkip.add(lc(mine[1].name));
  }

  /** `eatfresh/picnic/send` like the core (runtime.async_picnic_send): one entry after the other, stop at the first error. */
  let sendRuns = 0;
  const sendV100 = (items) => {
    if (sendMode.has("busy")) throw picnicError("busy", "Products are being put into the Picnic cart already");
    needPicnic();
    picnicCheck("picnic_send");
    const ok = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
    if (!Array.isArray(items) || items.length < 1 || items.length > 60) throw wsError("invalid_format", "length of value must be at least 1 and at most 60");
    for (const it of items) {
      if (!Number.isInteger(it.item_id) || typeof it.product_id !== "string" || !ok(it.amount, 20) || !ok(it.small_amount ?? 0, 20)) throw wsError("invalid_format", "Bad entry");
      if (it.amount < 1 && (it.small_amount ?? 0) < 1) throw wsError("invalid_format", "amount or small_amount must be at least 1");
    }
    // The cart is read once at the start; without it the run does not start (nothing marked, nothing sent).
    if (picnicMode.has("noread") || sendMode.has("noread")) throw picnicError("cart_unreadable", "EatFresh could not read the Picnic cart and changed nothing; try again later");
    sendRuns += 1;
    const sent = [];
    const failed = [];
    const seen = new Set();
    let stopped = false;
    let tried = 0;
    let smallDone = false;
    const fail = (item_id, code, message) => failed.push({ item_id, code, message });
    const put = (id, n) => cart.set(id, (cart.get(id) ?? 0) + n);
    for (const it of items) {
      const item_id = it.item_id;
      let small_amount = it.small_amount ?? 0;
      if (stopped) {
        fail(item_id, "not_tried", "Not sent: the transfer stopped at an error before");
        continue;
      }
      if (seen.has(item_id)) {
        fail(item_id, "twice", "The entry was in the request twice");
        continue;
      }
      seen.add(item_id);
      const row = shopping.find((i) => i.item_id === item_id);
      if (!row) {
        fail(item_id, "not_on_list", "The entry is no longer on the shopping list");
        continue;
      }
      const before = picnicSent.get(item_id);
      if (before && !(before.description != null && before.description !== row.description)) {
        fail(item_id, "already_sent", "The entry is in the Picnic cart already");
        continue;
      }
      // The smaller product always comes from the store, never from the request.
      const stored = sendMode.has("nosmall") ? null : picnicMap.get(lc(row.name))?.small;
      const small = stored && small_amount >= 1 ? { product_id: stored.id, name: stored.name, unit_quantity: stored.unit_quantity, price: stored.price, amount: small_amount } : null;
      if (it.amount < 1 && !small) {
        fail(item_id, "error", "No smaller product is remembered for this entry");
        continue;
      }
      const at = new Date().toISOString();
      tried += 1;
      let mainIn = false;
      if (it.amount >= 1) {
        // Only in the first call of a page: the second entry tried goes wrong, in the way the switch says.
        const wrong = sendRuns === 1 && tried === 2 ? ["partial", "maybe", "stop"].find((m) => sendMode.has(m) || picnicMode.has(m)) : null;
        if (wrong) {
          stopped = true;
          if (wrong === "partial") fail(item_id, "not_added", "Picnic did not put the product into the cart");
          else if (wrong === "stop") fail(item_id, "auth", "Picnic rejected the login");
          else {
            picnicSent.set(item_id, { product_id: it.product_id, amount: it.amount, at, uncertain: true, description: row.description });
            fail(item_id, "maybe_sent", "Picnic's answer does not show whether the product is in the cart");
          }
          continue;
        }
        put(it.product_id, it.amount);
        picnicSent.set(item_id, { product_id: it.product_id, amount: it.amount, at, description: row.description });
        mainIn = true;
      }
      if (small) {
        if (sendMode.has("small") && !smallDone) {
          // The smaller pack is not added: the main product stays in the cart, the run stops.
          smallDone = true;
          stopped = true;
          fail(item_id, "not_added", "Picnic did not put the product into the cart");
          small_amount = 0;
          if (!mainIn) continue;
        } else {
          put(small.product_id, small.amount);
          picnicSent.set(item_id, { product_id: it.product_id, amount: it.amount, at, description: row.description, small });
        }
      }
      sent.push({ item_id, product_id: it.product_id, amount: it.amount, small_amount: small && small_amount ? small_amount : 0 });
    }
    return { sent, failed };
  };
  /** `eatfresh/picnic/undo` like the core (runtime.async_picnic_undo). */
  let undoRuns = 0;
  const undoV100 = (item_id, remove = true) => {
    picnicCheck("picnic_undo");
    const s = picnicSent.get(item_id);
    if (!s) throw picnicError("nothing_to_undo", "There is nothing to undo for this entry", "not_found");
    if (remove === false) {
      // Only the mark goes: no call to Picnic.
      picnicSent.delete(item_id);
      return {};
    }
    if (s.uncertain) throw picnicError("maybe_no_undo", "EatFresh takes nothing out for an entry that is maybe in the cart");
    needPicnic();
    undoRuns += 1;
    if (undoRuns === 1 && undoMode.has("auth")) throw picnicError("auth", "Picnic rejected the login");
    // Fewer pieces in the cart than put in: nothing is taken out, the entry becomes "maybe in the cart".
    if (picnicMode.has("cartchanged") || (undoRuns === 1 && undoMode.has("changed"))) {
      picnicSent.set(item_id, { ...s, uncertain: true });
      throw picnicError("cart_changed", "The Picnic cart has fewer pieces than EatFresh put in");
    }
    const take = (id, n) => {
      const left = (cart.get(id) ?? 0) - n;
      if (left > 0) cart.set(id, left);
      else cart.delete(id);
    };
    if (s.amount >= 1) take(s.product_id, s.amount);
    if (s.small) take(s.small.product_id, s.small.amount);
    picnicSent.delete(item_id);
    return {};
  };

  const handlers = {
    "eatfresh/sources": () => {
      if (fail.has("sources")) throw wsError("unknown_error", "Mock: sources failed");
      return { sources };
    },
    "eatfresh/search": ({ query, sources: wanted }) => {
      if (fail.has("search") || failOnce.delete("search")) throw wsError("source_error", "Mock: search failed");
      const q = query.toLowerCase();
      const allowed = new Set(wanted ?? sources.filter((s) => s.enabled && s.searchable).map((s) => s.id));
      const words = q.split(/\s+/).filter(Boolean);
      // The new data only lets the source fail when asked to (?srcerr=1); a hit also matches by its ingredients.
      const broken = !v100 || params.get("srcerr") === "1";
      const text = (h) => `${h.title} ${(details.get(h.key)?.ingredients ?? []).map((i) => i.name).join(" ")}`.toLowerCase();
      const blocked = params.get("srcblock") === "1";
      let found = hits.filter((h) => allowed.has(h.source) && !(broken && h.source === "kuechengoetter") && !(blocked && h.source === "emmi"));
      if (q !== "rezept" && q !== "recipe") found = found.filter((h) => words.some((w) => text(h).includes(w)));
      // 1.0.0 (S6): each error carries a code, as the core sends it.
      const errors = [
        ...(broken && allowed.has("kuechengoetter") ? [{ source: "kuechengoetter", message: "Zeitüberschreitung (Beispiel)", ...(v100 ? { code: "source_error" } : {}) }] : []),
        ...(blocked && allowed.has("emmi") ? [{ source: "emmi", message: "429", code: "source_blocked" }] : []),
      ];
      const hidden = new Set(collection.filter((c) => c.hidden).map((c) => c.kitchenowl_id));
      return { hits: found.map((h) => ({ ...h, favorite: favorites.has(h.key) && !hidden.has(favorites.get(h.key)) })), errors };
    },
    "eatfresh/recipe": ({ key, url }) => {
      if (fail.has("recipe") || failOnce.delete("recipe")) throw wsError("source_blocked", "Mock: blocked");
      let hit = key ? hits.find((h) => h.key === key) : hits.find((h) => h.url === url);
      if (!hit && url) {
        if (!/^https?:\/\/[^\s/]+\.[^\s/]+/.test(url)) throw wsError("invalid_format", "expected a URL");
        if (url.includes("kaputt")) throw wsError("not_found", "No recipe data");
        if (url.includes("gesperrt")) throw wsError("source_blocked", "429");
        if (url.includes("stumm")) throw wsError("source_error", "Timeout");
        hit = extraRecipes.get(url) ?? { key: `jsonld:${url}`, source: "jsonld", id: url, url, title: `Rezept von ${new URL(url).hostname}`, image: placeholder(extraRecipes.size + 2), total_time: 35 };
        extraRecipes.set(url, hit);
        hits.push(hit);
      }
      if (!hit) throw wsError("not_found", "Unknown key");
      const koId = favorites.get(hit.key) ?? collection.find((c) => c.source === hit.url)?.kitchenowl_id ?? null;
      return { recipe: v100 ? siteRecipe(hit) : makeRecipe(hit), favorite: favorites.has(hit.key) && !byId(koId)?.hidden, kitchenowl_id: koId };
    },
    "eatfresh/favorite": ({ key }) => {
      if (fail.has("favorite")) throw wsError("kitchenowl_error", "Mock: KitchenOwl down");
      if (failOnce.delete("favorite")) throw wsError("kitchenowl_error", "Mock: KitchenOwl down");
      // Like the core: look in the store, then for a recipe with the same source link.
      if (!favorites.has(key)) {
        const known = hits.find((h) => h.key === key);
        const same = known && collection.find((c) => c.source === known.url);
        if (same) favorites.set(key, same.kitchenowl_id);
      }
      if (favorites.has(key)) {
        const r = byId(favorites.get(key));
        if (r) r.hidden = false;
        return { kitchenowl_id: favorites.get(key), created: false, tags: r?.tags ?? [] };
      }
      const hit = hits.find((h) => h.key === key);
      const id = nextKo++;
      const tags = [categories[1]];
      favorites.set(key, id);
      if (hit) collection.unshift({ kitchenowl_id: id, name: hit.title, image: hit.image, source: hit.url, time: hit.total_time, yields: 4, tags, hidden: false });
      if (hit && v100) {
        const d = details.get(key);
        Object.assign(collection[0], pictures(hit), { yields: d?.servings ?? 4, items: (d?.ingredients ?? []).map((i) => i.name), group: d?.group ?? null });
        if (d) details.set(id, d);
      }
      return { kitchenowl_id: id, created: true, tags };
    },
    "eatfresh/unfavorite": ({ key }) => {
      if (fail.has("unfavorite") || failOnce.delete("unfavorite")) throw wsError("unknown_error", "Mock: store failed");
      favorites.delete(key);
      return {};
    },
    "eatfresh/favorites": () => ({ favorites: [...favorites].map(([key, kitchenowl_id]) => ({ key, kitchenowl_id })) }),
    "eatfresh/collection": ({ include_hidden }) => {
      if (fail.has("collection_auth")) throw wsError("kitchenowl_auth", "Mock: 401");
      if (fail.has("collection")) throw wsError("unknown_error", "Mock: collection failed");
      if (failOnce.delete("collection")) throw wsError("kitchenowl_error", "Mock: collection failed");
      const list = collection.filter((r) => include_hidden || !r.hidden);
      // 1.0.0 (S3): names of the ingredients, the main group and the picture fields.
      return { recipes: v100 ? list.map((r) => ({ ...r, ...pictures(r), items: r.items ?? [], group: r.group ?? null, missing: (gone.get(r.kitchenowl_id) ?? []).length })) : list };
    },
    "eatfresh/collection/recipe": ({ kitchenowl_id, servings }) => {
      check("korecipe");
      const r = byId(kitchenowl_id);
      if (!r) throw wsError("not_found", "Unknown recipe");
      if (v100) return ownRecipe(r, servings);
      return { recipe: koRecipe(r), kitchenowl_id, tags: r.tags, hidden: r.hidden };
    },
    "eatfresh/collection/restore": ({ kitchenowl_id }) => {
      check("restore");
      const restored = gone.get(kitchenowl_id) ?? [];
      gone.delete(kitchenowl_id);
      return { restored, missing: [] };
    },
    "eatfresh/collection/forget": ({ kitchenowl_id }) => {
      check("forget");
      const removed = gone.get(kitchenowl_id) ?? [];
      gone.delete(kitchenowl_id);
      const d = details.get(kitchenowl_id);
      if (d) details.set(kitchenowl_id, { ...d, ingredients: d.ingredients.filter((i) => !removed.includes(i.name)) });
      return { removed, missing: [] };
    },
    "eatfresh/collection/hide": ({ kitchenowl_id }) => {
      check("hide");
      byId(kitchenowl_id).hidden = true;
      return {};
    },
    "eatfresh/collection/unhide": ({ kitchenowl_id }) => {
      check("unhide");
      byId(kitchenowl_id).hidden = false;
      return {};
    },
    "eatfresh/collection/set_tags": ({ kitchenowl_id, tags }) => {
      check("set_tags");
      // Like the core: at most 30 tags of at most 64 characters; tidied, each once.
      if (!Array.isArray(tags) || tags.length > 30 || tags.some((x) => typeof x !== "string" || x.length > 64)) throw wsError("invalid_format", "Bad tags");
      const r = byId(kitchenowl_id);
      if (!r) throw wsError("not_found", "Unknown recipe");
      const clean = [];
      for (const x of tags.map((t) => t.replace(/\s+/g, " ").trim()).filter(Boolean)) if (!clean.some((c) => c.toLowerCase() === x.toLowerCase())) clean.push(x);
      r.tags = clean;
      return { tags: clean };
    },
    // 1.0.0 (S7): a recipe as it is stored, for the form; amounts as text, never scaled.
    "eatfresh/collection/recipe_form": ({ kitchenowl_id }) => {
      check("form");
      script("form");
      const r = byId(kitchenowl_id);
      if (!r) throw wsError("not_found", "The recipe is not in the collection");
      const d = detailOf(kitchenowl_id);
      const out = {
        kitchenowl_id,
        revision: revisionOf(r),
        title: r.name,
        intro: d.intro ?? null,
        steps: d.steps,
        servings: r.yields >= 1 && r.yields <= 99 ? r.yields : null,
        time: r.time != null && r.time <= 1440 ? r.time : null,
        ingredients: formRows(kitchenowl_id),
        tags: r.tags,
        source: r.source ?? null,
        own: !r.source,
        ...pictures(r),
      };
      if (params.get("changed") === "1" && !touched.has(kitchenowl_id)) {
        touched.add(kitchenowl_id);
        touch(kitchenowl_id);
      }
      return out;
    },
    // 1.0.0 (S9): only the fields sent are written, and only while the revision still fits.
    "eatfresh/collection/update": (msg) => {
      check("update");
      script("update");
      const r = byId(msg.kitchenowl_id);
      if (!r) throw wsError("not_found", "The recipe is not in the collection");
      if (msg.revision !== revisionOf(r)) throw coreError("recipe_changed", "The recipe was changed elsewhere; nothing was written");
      const clean = checkForm(msg, false);
      if (!Object.keys(clean).length) return { ...editAnswer(r), undo_token: null, missing: [], photo_missing: false };
      const before = snapshot(r);
      const photoMissing = writeForm(r, clean);
      if (partial.delete("eatfresh/collection/update")) throw wsError("kitchenowl_error", "Mock: the store broke off after writing");
      const token = hex(32);
      undos.set(token, { id: r.kitchenowl_id, before, revision: revisionOf(r) });
      return { ...editAnswer(r), undo_token: token, missing: [], photo_missing: photoMissing };
    },
    // 1.0.0 (S10): a recipe of one's own; the same request_id never creates a second one.
    "eatfresh/collection/create": (msg) => {
      if (typeof msg.request_id !== "string" || !/^[A-Za-z0-9_-]{8,64}$/.test(msg.request_id)) throw invalid("request_id", "The request id needs 8 to 64 signs");
      if (createdBy.has(msg.request_id)) {
        createAnswers.push({ request_id: msg.request_id, created: false });
        return { ...createdBy.get(msg.request_id), created: false };
      }
      check("create");
      script("create");
      const clean = checkForm(msg, true);
      if (clean.photo?.token && !photos.has(clean.photo.token)) throw coreError("upload_expired", "The photo is no longer there; choose it again", { field: "photo" });
      const id = nextKo++;
      const r = { kitchenowl_id: id, name: clean.title, image: null, image_small: null, image_large: null, color: null, source: null, time: null, yields: null, tags: [], hidden: false, items: [], group: null };
      details.set(id, { ingredients: [], steps: [], intro: null });
      collection.unshift(r);
      const photoMissing = writeForm(r, clean);
      const out = { ...editAnswer(r), created: true, photo_missing: photoMissing };
      createdBy.set(msg.request_id, out);
      createAnswers.push({ request_id: msg.request_id, created: true });
      if (failOnce.delete("create_lost")) throw wsError("kitchenowl_error", "Mock: the answer of the store got lost");
      return out;
    },
    // 1.0.0 (S11): the state before the last change, once.
    "eatfresh/collection/undo_update": ({ undo_token }) => {
      check("undo");
      script("undo");
      const u = undos.get(undo_token);
      if (!u) throw coreError("undo_expired", "Undo is no longer possible");
      const r = byId(u.id);
      if (!r) throw wsError("not_found", "The recipe is not in the collection");
      if (revisionOf(r) !== u.revision) throw coreError("recipe_changed", "The recipe was changed elsewhere; nothing was written");
      undos.delete(undo_token);
      restore(r, u.before);
      return { ...editAnswer(r), undo_token: null, missing: [], photo_missing: params.get("photomissing") === "1" };
    },
    "eatfresh/tags": () => {
      check("tags");
      return { categories, tags: [...new Set(collection.flatMap((r) => r.tags))] };
    },
    "eatfresh/planner": ({ week_start }) => {
      check("planner");
      const w = week(week_start);
      const extra = v100 ? { default_servings: defaultServings, notes: Object.fromEntries(w.days.filter((d) => notes.has(d.date)).map((d) => [d.date, notes.get(d.date)])) } : {};
      return { ...w, shopping_list_at: weekLists.get(w.week_start) ?? null, ...extra };
    },
    // 1.0.0 (S1): several weeks in one answer; `start` is any day of the first week.
    "eatfresh/planner/range": ({ start, weeks = 4 }) => {
      if (fail.has("auth")) throw wsError("kitchenowl_auth", "Mock: 401");
      if (fail.has("range") || failOnce.delete("range")) throw wsError("kitchenowl_error", "Mock: range failed");
      const first = mondayOf(start ?? now);
      const list = Array.from({ length: weeks }, (_, i) => week(plusDays(first, 7 * i)));
      const days = list.flatMap((w) => w.days.map((d) => d.date));
      return {
        today: now,
        default_servings: defaultServings,
        weeks: list.map((w) => ({ week_start: w.week_start, shopping_list_at: weekLists.get(w.week_start) ?? null, days: w.days })),
        unscheduled: list[0].unscheduled,
        notes: Object.fromEntries(days.filter((d) => notes.has(d)).map((d) => [d, notes.get(d)])),
      };
    },
    "eatfresh/planner/add": ({ kitchenowl_id, date, servings }) => {
      check("plan");
      // Like KitchenOwl: a recipe that gets a day loses its entry without a day.
      const undated = plan.findIndex((p) => p.id === kitchenowl_id && !p.date);
      if (undated >= 0) plan.splice(undated, 1);
      if (!plan.some((p) => p.id === kitchenowl_id && p.date === date)) plan.push({ id: kitchenowl_id, date, ...(servings != null ? { servings } : {}) });
      return {};
    },
    "eatfresh/planner/remove": ({ kitchenowl_id, date }) => {
      check("unplan");
      const i = plan.findIndex((p) => p.id === kitchenowl_id && p.date === (date ?? null));
      if (i >= 0) plan.splice(i, 1);
      return {};
    },
    "eatfresh/planner/set_servings": ({ kitchenowl_id, date, servings }) => {
      check("servings");
      const p = plan.find((x) => x.id === kitchenowl_id && x.date === date);
      if (!p) throw wsError("plan_entry_lost", "The entry is gone", { translation_key: "plan_entry_lost" });
      p.servings = servings;
      return {};
    },
    "eatfresh/planner/move": ({ kitchenowl_id, from_date, to_date }) => {
      check("move");
      const p = plan.find((x) => x.id === kitchenowl_id && x.date === from_date);
      if (!p) throw wsError("not_found", "Not planned on that day");
      if (plan.some((x) => x.id === kitchenowl_id && x.date === to_date)) throw wsError("already_planned", "Already planned", { translation_key: "already_planned" });
      // The mark "on the list" and the servings go along.
      p.date = to_date;
      return {};
    },
    "eatfresh/planner/note": ({ date, text }) => {
      check("note");
      const clean = String(text ?? "").replace(/\s+/g, " ").trim();
      if ([...clean].length > 120) throw wsError("invalid_format", "A note has at most 120 characters");
      if (clean) notes.set(date, clean);
      else notes.delete(date);
      return {};
    },
    "eatfresh/planner/shopping_list": ({ week_start, confirm, entries }) => {
      // 1.0.0 (S2): only these entries, each for itself; what is on the list already is skipped.
      if (entries) {
        if (fail.has("list") || failOnce.delete("list")) throw wsError("kitchenowl_error", "Mock: shopping failed");
        const part = fail.has("listpart") || failOnce.delete("listpart");
        const seen = new Set();
        let added = 0;
        const results = entries.map((e, index) => {
          const result = (status, error = null) => ({ kitchenowl_id: e.kitchenowl_id, date: e.date, status, error });
          const p = plan.find((x) => x.id === e.kitchenowl_id && x.date === e.date);
          if (!p) return result("failed", "not_found");
          const key = `${e.kitchenowl_id}@${e.date}`;
          if (seen.has(key) || p.on_list) return result("skipped");
          seen.add(key);
          if (part && entries.length > 1 && index === entries.length - 1) return result("failed", "kitchenowl_error");
          p.on_list = true;
          const n = details.get(p.id)?.ingredients.length ?? 6;
          added += n;
          openCount += n;
          for (const i of details.get(p.id)?.ingredients ?? []) putOnList(i.name, describe(i), { kitchenowl_id: p.id, name: byId(p.id)?.name ?? null, date: p.date });
          return result("added");
        });
        return { added, results };
      }
      const w = week(week_start);
      // Like the core: a second transfer of a week needs confirm.
      const before = weekLists.get(w.week_start);
      if (before && !confirm) return { added: 0, recipes: 0, already_added_at: before };
      // A recipe planned on two days counts twice.
      const ids = w.days.flatMap((d) => [...new Set(d.entries.map((e) => e.kitchenowl_id))]);
      if (fail.has("week_shopping"))
        throw wsError("kitchenowl_error", "Mock: shopping failed", {
          translation_key: "shopping_list_partial",
          translation_placeholders: { added_recipes: "1", total: String(ids.length), added: "6", message: "Mock" },
        });
      const at = new Date().toISOString();
      if (ids.length) weekLists.set(w.week_start, at);
      return { added: ids.length * 6, recipes: ids.length, at: ids.length ? at : before ?? null };
    },
    "eatfresh/shopping": ({ tidy }) => {
      check("shopping");
      if (fail.has("shopping_auth") || failOnce.delete("shopping_auth")) throw wsError("kitchenowl_auth", "Mock: the store refused the login");
      if (v100) {
        // Like the core: with tidy (the default) entries surely in the cart for 3 days leave the list first.
        if (tidy !== false)
          for (const [id, s] of [...picnicSent]) {
            if (s.uncertain || Date.now() - Date.parse(s.at) <= 3 * 86400000) continue;
            const at = shopping.findIndex((i) => i.item_id === id);
            if (at >= 0 && (s.description == null || s.description === shopping[at].description)) {
              shopping.splice(at, 1);
              picnicSent.delete(id);
            }
          }
        return shopAnswer();
      }
      return {
        picnic: picnicStatus(),
        items: shopping.map((i) => {
          const m = picnicMap.get(i.name.toLowerCase());
          return {
            ...i,
            product: m?.product ?? null,
            amount: m?.amount ?? 1,
            skip: picnicSkip.has(i.name.toLowerCase()),
            sent_at: picnicSent.get(i.item_id)?.at ?? null,
            sent_uncertain: !!picnicSent.get(i.item_id)?.uncertain,
          };
        }),
      };
    },
    "eatfresh/picnic/search": ({ query, rest = null, main_unit_quantity = null }) => {
      needPicnic();
      if (!picnicStatus().search) throw wsError("picnic_unavailable", "Search not available");
      picnicCheck("picnic_search");
      if (typeof query !== "string" || !query.trim() || query.length > 60) throw wsError("invalid_format", "Bad query");
      const words = query.toLowerCase().split(/\s+/).filter(Boolean).map(stem);
      const found = catalog.filter((c) => words.some((w) => c.name.toLowerCase().includes(w))).slice(0, 8);
      if (!v100) return { products: found };
      // 1.0.0: every hit says whether it is a smaller pack that covers the rest (false without a rest).
      const products = /nichts|nothing/i.test(query) ? [] : found.length ? found : invented(query.trim());
      return { products: products.map((x) => ({ ...productView(x), fits_rest: fitsRest(rest, x.unit_quantity, main_unit_quantity) })) };
    },
    "eatfresh/picnic/map": ({ name, product, amount }) => {
      picnicCheck("picnic_map");
      const key = name.toLowerCase();
      const item = shopping.find((i) => i.name.toLowerCase() === key);
      const value = amount ?? suggest(item?.description ?? "", product.unit_quantity);
      if (v100) {
        // Like the core: without a count the amount is suggested anew on every read; the smaller pack stays, and
        // "Nie bei Picnic" is not touched.
        if (amount != null && (!Number.isInteger(amount) || amount < 1 || amount > 20)) throw wsError("invalid_format", "value must be at least 1 and at most 20");
        if (!product || typeof product.id !== "string" || !product.name) throw wsError("invalid_format", "Bad product");
        const old = picnicMap.get(lc(name));
        picnicMap.set(lc(name), { product: productView(product), amount: amount ?? null, ...(old?.small ? { small: old.small } : {}) });
        return {};
      }
      if (value < 1 || value > 20) throw wsError("invalid_format", "Bad amount");
      picnicMap.set(key, { product, amount: value });
      picnicSkip.delete(key);
      return {};
    },
    "eatfresh/picnic/map_small": ({ name, product }) => {
      picnicCheck("picnic_map_small");
      const m = picnicMap.get(lc(name));
      // Like the core: only for an ingredient with a remembered main product.
      if (!m) throw wsError("not_found", "No Picnic product is remembered for this ingredient");
      if (product === null) delete m.small;
      else m.small = productView(product);
      return {};
    },
    "eatfresh/picnic/unmap": ({ name }) => {
      picnicCheck("picnic_unmap");
      picnicMap.delete(lc(name));
      return {};
    },
    "eatfresh/picnic/skip": ({ name, skip }) => {
      picnicCheck("picnic_skip");
      if (skip) picnicSkip.add(name.toLowerCase());
      else picnicSkip.delete(name.toLowerCase());
      return {};
    },
    "eatfresh/picnic/send": ({ items }) => {
      if (v100) {
        const out = sendV100(items);
        // The core did its work; only the answer does not arrive (once).
        if (sendMode.delete("lost")) throw Object.assign(new Error("Connection lost"), { code: 3, message: "Connection lost" });
        return out;
      }
      needPicnic();
      picnicCheck("picnic_send");
      if (!Array.isArray(items) || items.length > 60) throw wsError("invalid_format", "Too many items");
      // Like the core: the cart is read once at the start; without it the run does not start.
      if (picnicMode.has("noread"))
        throw wsError("picnic_error", "EatFresh could not read the Picnic cart and changed nothing; try again later", { translation_key: "picnic_cart_unreadable" });
      const sent = [];
      const failed = [];
      // Like the core: the run stops at the first error of Picnic, the rest is not tried.
      let stopped = false;
      items.forEach((it, index) => {
        if (stopped) return failed.push({ item_id: it.item_id, code: "not_tried", message: "Not sent: the transfer stopped at an error before" });
        const onList = shopping.some((i) => i.item_id === it.item_id);
        if (!onList || picnicSent.has(it.item_id)) return failed.push({ item_id: it.item_id, code: "not_on_list", message: "The entry is no longer on the shopping list" });
        if (it.amount < 1 || it.amount > 20) throw wsError("invalid_format", "Bad amount");
        if (picnicMode.has("partial") && index === 1) {
          stopped = true;
          return failed.push({ item_id: it.item_id, code: "not_added", message: "Picnic did not put the product into the cart" });
        }
        if (picnicMode.has("maybe") && index === 1) {
          stopped = true;
          picnicSent.set(it.item_id, { product_id: it.product_id, amount: it.amount, at: new Date().toISOString(), uncertain: true });
          return failed.push({ item_id: it.item_id, code: "maybe_sent", message: "Picnic's answer does not show whether the product is in the cart" });
        }
        cart.set(it.product_id, (cart.get(it.product_id) ?? 0) + it.amount);
        picnicSent.set(it.item_id, { product_id: it.product_id, amount: it.amount, at: new Date().toISOString() });
        sent.push({ item_id: it.item_id, product_id: it.product_id, amount: it.amount });
      });
      return { sent, failed };
    },
    "eatfresh/picnic/undo": ({ item_id, remove }) => {
      if (v100) return undoV100(item_id, remove);
      needPicnic();
      picnicCheck("picnic_undo");
      const s = picnicSent.get(item_id);
      if (!s) throw wsError("not_found", "Not sent");
      if (remove === false) {
        picnicSent.delete(item_id);
        return {};
      }
      // Like the core: "maybe in the cart" is never taken out.
      if (s.uncertain) throw wsError("picnic_error", "EatFresh takes nothing out for an entry that is maybe in the cart", { translation_key: "picnic_maybe_no_undo" });
      // Like the core: fewer pieces in the cart than put in, nothing is taken out, the entry becomes "maybe".
      if (picnicMode.has("cartchanged")) {
        picnicSent.set(item_id, { ...s, uncertain: true });
        throw wsError("picnic_error", "The Picnic cart has fewer pieces than EatFresh put in", { translation_key: "picnic_cart_changed" });
      }
      const left = (cart.get(s.product_id) ?? 0) - s.amount;
      if (left > 0) cart.set(s.product_id, left);
      else cart.delete(s.product_id);
      picnicSent.delete(item_id);
      return {};
    },
    "eatfresh/shopping_list/add": ({ kitchenowl_ids }) => {
      if (fail.has("shopping")) throw wsError("kitchenowl_error", "Mock: shopping failed");
      const added = kitchenowl_ids.reduce((n, id) => n + (details.get(id)?.ingredients.length ?? 6), 0);
      openCount += added;
      if (v100) for (const id of kitchenowl_ids) for (const i of details.get(id)?.ingredients ?? []) putOnList(i.name, describe(i), { kitchenowl_id: id, name: byId(id)?.name ?? null, date: null });
      return { added };
    },
    // 1.0.0 (S5): the number of open things, without touching the list.
    "eatfresh/shopping/summary": () => {
      check("summary");
      // 1.0.0: the open entries of the list (not those surely in the Picnic cart).
      return { open: v100 ? shopping.filter((i) => !isInCart(i)).length : openCount };
    },
    // ---- 1.0.0, stage 3 (S12 to S16, check, uncheck, set_department)
    "eatfresh/shopping/add": ({ text, request_id }) => {
      if (typeof text !== "string" || typeof request_id !== "string") throw wsError("invalid_format", "expected str for dictionary value");
      if (!/^[A-Za-z0-9-]{8,64}$/.test(request_id)) throw coreError("invalid_format", "Die Kennung der Anfrage ist ungültig.");
      // The same request again gets the first answer and writes nothing.
      if (shopRequests.has(request_id)) return shopRequests.get(request_id);
      check("shop_add");
      const parsed = parseText(text);
      if (!parsed) throw coreError("invalid_text", "Gib einen Namen mit höchstens 120 Zeichen ein.");
      let it = shopping.find((i) => lc(i.name) === lc(parsed.name));
      let status;
      let undo = null;
      if (!it) {
        status = "added";
        it = putOnList(parsed.name, parsed.description, null, true);
        undo = { kind: "add", status, id: it.item_id, after: it.description };
      } else if (it.description && parsed.description) {
        status = "merged";
        const before = it.description;
        it.description = addUp(before, parsed.description);
        it.free = true;
        undo = { kind: "add", status, id: it.item_id, before, after: it.description };
      } else if (parsed.description) {
        status = "set";
        it.description = parsed.description;
        it.free = true;
        undo = { kind: "add", status, id: it.item_id, before: "", after: it.description };
      } else status = "exists";
      const answer = { status, item: shopItem(it), undo_token: undo ? undoToken(undo) : null, parsed };
      shopRequests.set(request_id, answer);
      return answer;
    },
    "eatfresh/shopping/update": ({ item_id, description, expect }) => {
      check("shop_update");
      const it = onListOrFail(item_id);
      elsewhere(it);
      if (expect != null && expect !== it.description) throw changed(it.description);
      const text = normalizeAmount(description);
      if ([...text].length > 60) throw coreError("invalid_text", "Die Menge hat höchstens 60 Zeichen.");
      if (text === it.description) return { item: shopItem(it), undo_token: null };
      const before = it.description;
      it.description = text;
      return { item: shopItem(it), undo_token: undoToken({ kind: "update", id: item_id, before, after: text }) };
    },
    "eatfresh/shopping/remove": ({ item_id, expect }) => {
      check("shop_remove");
      const it = onListOrFail(item_id);
      elsewhere(it);
      if (expect != null && expect !== it.description) throw changed(it.description);
      const place = shopping.indexOf(it);
      shopping.splice(place, 1);
      const sent = picnicSent.get(item_id) ?? null;
      picnicSent.delete(item_id);
      return { item_id, undo_token: undoToken({ kind: "remove", id: item_id, entry: structuredClone(it), sent, place }) };
    },
    "eatfresh/shopping/undo": ({ undo_token }) => {
      check("shop_undo");
      const u = shopUndos.get(undo_token);
      if (!u || u.used || Date.now() - u.at > 600000) throw coreError("undo_expired", "Rückgängig geht nicht mehr.");
      const it = shopping.find((i) => i.item_id === u.id);
      if (u.kind === "remove") {
        u.used = true;
        if (it) it.description = it.description && u.entry.description ? addUp(it.description, u.entry.description) : it.description || u.entry.description;
        else putBack(structuredClone(u.entry), u.place);
        if (u.sent) picnicSent.set(u.id, u.sent);
        return { kind: "remove", item: shopItem(shopping.find((i) => i.item_id === u.id)) };
      }
      // Changed meanwhile: nothing is written, the mark stays.
      if (!it || it.description !== u.after) throw changed(it?.description ?? "");
      u.used = true;
      if (u.kind === "add" && u.status === "added") {
        shopping.splice(shopping.indexOf(it), 1);
        return { kind: "add", item: null };
      }
      it.description = u.before;
      return { kind: u.kind, item: shopItem(it) };
    },
    "eatfresh/shopping/set_buyer": ({ group, buyer }) => {
      if (typeof group !== "string" || !/^(free|recipe:[1-9]\d{0,9})$/.test(group)) throw wsError("invalid_format", `Expected free or recipe:<id> at 'group'. Got '${group}'`);
      if (buyer !== "self" && buyer !== "picnic") throw wsError("invalid_format", "value must be one of ['picnic', 'self']");
      check("set_buyer");
      buyers.set(group, buyer);
      return {};
    },
    "eatfresh/shopping/check": ({ item_id }) => {
      check("shop_check");
      const it = onListOrFail(item_id);
      const place = shopping.indexOf(it);
      shopping.splice(place, 1);
      shopDone.set(item_id, { item_id, name: it.name, description: it.description, department: aisleOf(it.name), at: new Date().toISOString(), entry: structuredClone(it), place });
      return {};
    },
    "eatfresh/shopping/uncheck": ({ item_id }) => {
      check("shop_uncheck");
      const d = shopDone.get(item_id);
      if (!d) throw wsError("not_done", "Der Eintrag steht nicht unter „Erledigt“.", { translation_key: "not_done", translation_domain: "eatfresh", translation_placeholders: null });
      shopDone.delete(item_id);
      const it = shopping.find((i) => lc(i.name) === lc(d.name));
      if (it) it.description = it.description && d.description ? addUp(it.description, d.description) : it.description || d.description;
      else putBack(structuredClone(d.entry), d.place);
      return {};
    },
    "eatfresh/shopping/set_department": ({ item_id, name, department }) => {
      if (!DEPARTMENTS.some((d) => d[0] === department)) throw wsError("invalid_format", "Expected the key of a group of the shopping list");
      check("set_department");
      onListOrFail(item_id);
      shopDept.set(lc(name), department);
      return {};
    },
    "eatfresh/suggestions": ({ count = 5 }) => {
      check("suggestions");
      if (empty.has("ideas")) return { suggestions: [], sources_ok: true };
      const down = params.get("sites") === "down";
      // Each call brings another choice: the lists turn by one.
      const turn = (list) => list.slice(ideaTurn % Math.max(1, list.length)).concat(list.slice(0, ideaTurn % Math.max(1, list.length)));
      ideaTurn += 1;
      const busy = new Set(plan.filter((p) => p.date && p.date >= plusDays(now, -3) && p.date <= plusDays(now, 13)).map((p) => p.id));
      const own = turn(collection.filter((c) => !c.hidden && !busy.has(c.kitchenowl_id)));
      const fresh = down ? [] : turn(hits.filter((h) => !favorites.has(h.key)));
      const suggestions = [];
      while (suggestions.length < count && (own.length || fresh.length)) {
        if (suggestions.length % 3 === 1 && fresh.length) {
          const h = fresh.shift();
          suggestions.push({ kind: "new", key: h.key, source: h.source, id: h.id, title: h.title, url: h.url, ...pictures(h), total_time: h.total_time, group: details.get(h.key)?.group ?? "other" });
        } else if (own.length) {
          const c = own.shift();
          suggestions.push({ kind: "collection", recipe_id: c.kitchenowl_id, title: c.name, ...pictures(c), total_time: c.time, servings: startOf(c.kitchenowl_id), group: c.group ?? "other" });
        } else fresh.length = 0;
      }
      return { suggestions, sources_ok: !down };
    },
  };

  // Without the new data the mock answers like the core before 1.0.0: its newer commands are unknown.
  if (!v100)
    for (const type of ["suggestions", "planner/range", "planner/set_servings", "planner/move", "planner/note", "shopping/summary", "collection/restore", "collection/forget", "collection/recipe_form", "collection/update", "collection/create", "collection/undo_update"])
      delete handlers[`eatfresh/${type}`];

  window.mockCalls = [];
  window.mockCart = cart;
  // For tests of the new interface: hold back answers, or let the next call of a command fail.
  const holds = new Map();
  const failing = new Map();
  const hold = (type, count = Infinity) => {
    let open;
    const gate = new Promise((r) => (open = r));
    holds.set(type, { gate, open, left: count });
  };
  window.mock = {
    calls: window.mockCalls,
    // Every photo the page handed over, as the core got it: { token, blob, width, height }.
    photos: photoLog,
    hold,
    release: (type) => {
      holds.get(type)?.open();
      holds.delete(type);
    },
    failNext: (type, code = "kitchenowl_error", placeholders = null) => failing.set(type, { code, placeholders }),
    // 1.0.0, stage 3: the clock of the page goes on by `ms` (the list is read again after 20 seconds).
    advance: (ms) => {
      const before = Date.now.bind(Date);
      Date.now = () => before() + ms;
    },
    // The shopping list as the mock holds it: [{ id, name, description }], and the names under "Erledigt".
    list: () => shopping.map((i) => ({ id: i.item_id, name: i.name, description: i.description })),
    done: () => [...shopDone.values()].map((d) => d.name),
    // What the mock holds about Picnic: the remembered products by name, the marks of the cart, "Nie bei Picnic",
    // and the pieces in the invented cart by product id.
    picnic: () => ({
      map: Object.fromEntries([...picnicMap].map(([k, m]) => [k, { id: m.product.id, amount: m.amount ?? null, small: m.small?.id ?? null }])),
      sent: Object.fromEntries([...picnicSent].map(([k, x]) => [k, { amount: x.amount, uncertain: !!x.uncertain, small: x.small?.amount ?? 0 }])),
      skip: [...picnicSkip],
      cart: Object.fromEntries(cart),
    }),
    // Something changes on the list elsewhere (another device): the amount of the entry of that name.
    setAmount: (name, description) => {
      const it = shopping.find((i) => lc(i.name) === lc(name));
      if (it) it.description = description;
    },
    partialNext: (type) => partial.add(type),
    touch,
    recipes: () => collection.map((r) => ({ id: r.kitchenowl_id, name: r.name })),
    answers: createAnswers,
  };
  for (const type of (params.get("hold") ?? "").split(",").filter(Boolean)) hold(type, 1);
  const run = (msg) => {
    const next = failing.get(msg.type);
    if (next) {
      failing.delete(msg.type);
      throw wsError(next.code, `Mock: ${msg.type} failed`, { translation_key: next.code, ...(next.placeholders ? { translation_placeholders: next.placeholders } : {}) });
    }
    const handler = handlers[msg.type];
    if (!handler) throw wsError("unknown_command", `Unknown command ${msg.type}`);
    return structuredClone(handler(msg));
  };
  const hass = {
    language: lang,
    locale: { language: lang },
    themes: { darkMode: dark },
    ...(v100
      ? { config: { time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone }, dockedSidebar: params.get("sidebar") === "hidden" ? "always_hidden" : "docked", user: { id: params.get("user") ?? "mock-user", name: "Test" } }
      : {}),
    async callWS(msg) {
      window.mockCalls.push(msg);
      const held = holds.get(msg.type);
      if (held && held.left > 0) {
        // A late answer: worked out now, from the state of now, and handed over when the test lets go.
        held.left -= 1;
        let out;
        let error;
        try {
          out = run(msg);
        } catch (err) {
          error = err;
        }
        const own = msg.type === "eatfresh/collection/create" && typeof msg.request_id === "string" ? msg.request_id : null;
        if (own !== null) createsHeld.set(own, held.gate);
        await held.gate;
        if (own !== null && createsHeld.get(own) === held.gate) createsHeld.delete(own);
        if (error) throw error;
        return out;
      }
      await wait();
      // The core answers one create at a time: the same request_id waits for the first call, then gets its result.
      if (msg.type === "eatfresh/collection/create" && createsHeld.has(msg.request_id)) await createsHeld.get(msg.request_id);
      return run(msg);
    },
    // 1.0.0, stage 2: the HTTP API of Home Assistant as the signed-in user. Only the photo call exists here.
    ...(v100
      ? {
          async fetchWithAuth(path, init = {}) {
            // Like Home Assistant, which writes its own header into the object it is given.
            if (init.headers && Object.getPrototypeOf(init.headers) !== Object.prototype) throw new TypeError("fetchWithAuth needs its headers as a plain object");
            init.headers = { ...(init.headers ?? {}), authorization: "Bearer mock" };
            const method = init.method ?? "GET";
            window.mockCalls.push({ type: `http/${method} ${path}`, bytes: init.body?.size ?? 0, content_type: init.headers["Content-Type"] ?? null });
            const held = holds.get("photo");
            if (held && held.left > 0) {
              held.left -= 1;
              await held.gate;
            } else await wait();
            if (path !== "/api/eatfresh/photo" || method !== "POST") return new Response("", { status: 404 });
            return photoCall(init.body);
          },
        }
      : {}),
  };
  return { hass, dark, lang };
}


// ---- 1.0.0: invented recipes for the new interface. Pictures are plain colour fields; nothing here is real.
const dish = (id, title, minutes, servings, tags, group, color, ingredients, steps, extra = {}) => ({
  id,
  title,
  minutes,
  servings,
  tags,
  group,
  color,
  saved: true,
  ingredients: ingredients.map(([name, amount, unit]) => ({ name, amount: amount ?? null, unit: unit ?? "" })),
  steps,
  ...extra,
});
const COOK = [
  "Alle Zutaten bereitstellen, das Gemüse waschen und in mundgerechte Stücke schneiden.",
  "Öl in einer großen Pfanne erhitzen und Zwiebeln und Knoblauch darin glasig dünsten.",
  "Die übrigen Zutaten nach und nach dazugeben und bei mittlerer Hitze etwa 15 Minuten garen.",
  "Mit Salz, Pfeffer und den Gewürzen abschmecken und heiß servieren.",
];
const BAKE = [
  "Den Ofen auf 200 °C Ober- und Unterhitze vorheizen und eine Form leicht einfetten.",
  "Alle Zutaten vorbereiten und in der Form verteilen.",
  "Auf der mittleren Schiene backen, bis die Oberfläche goldbraun ist.",
  "Kurz ruhen lassen, dann portionieren und servieren.",
];
const V100_SEED = {
  week: ["ofengemuese", "tomatenpasta", "kuerbis-risotto", "linsensuppe", "haehnchenpfanne", "couscous-salat", "kartoffelgratin", "paprika", "quiche"],
  recipes: [
    dish("ofengemuese", "Ofengemüse mit Kräuterquark", 45, 4, ["Hauptspeise", "Vegetarisch"], "vegetables", "#b7793f",
      [["Kartoffeln", 600, "g"], ["Möhren", 3], ["Paprika", 2], ["Zucchini", 1], ["Rote Zwiebeln", 2], ["Olivenöl", 3, "EL"], ["Quark", 250, "g"], ["Schnittlauch", 1, "Bund"], ["Salz und Pfeffer"]], BAKE,
      { url: "https://rezepte.example.com/gaumenfreundin/ofengemuese" }),
    dish("tomatenpasta", "Schnelle Tomatenpasta mit Basilikum", 20, 2, ["Pasta", "Vegetarisch"], "pasta", "#c2553d",
      [["Spaghetti", 250, "g"], ["Gehackte Tomaten", 1, "Dose"], ["Knoblauch", 2, "Zehe"], ["Olivenöl", 2, "EL"], ["Basilikum", 1, "Bund"], ["Parmesan", 40, "g"]], COOK),
    dish("kuerbis-risotto", "Kürbis-Risotto mit Salbei", 50, 4, ["Hauptspeise", "Vegetarisch"], "rice", "#d39a3c",
      [["Risottoreis", 300, "g"], ["Hokkaido-Kürbis", 500, "g"], ["Zwiebel", 1], ["Gemüsebrühe", 1, "l"], ["Weißwein", 100, "ml"], ["Parmesan", 60, "g"], ["Salbei", 6, "Blatt"], ["Butter", 30, "g"]], COOK,
      { url: "https://rezepte.example.com/emmi/kuerbis-risotto" }),
    dish("linsensuppe", "Linsensuppe mit Möhren und Kreuzkümmel", 40, 4, ["Suppe", "Vegan"], "legumes", "#b5672f",
      [["Rote Linsen", 250, "g"], ["Möhren", 3], ["Zwiebel", 1], ["Knoblauch", 2, "Zehe"], ["Gemüsebrühe", 1.2, "l"], ["Kreuzkümmel", 1, "TL"], ["Zitrone", 0.5], ["Olivenöl", 2, "EL"]], COOK),
    dish("haehnchenpfanne", "Hähnchen-Pfanne mit Paprika und Reis", 35, 4, ["Hauptspeise"], "poultry", "#c88a4a",
      [["Hähnchenbrust", 500, "g"], ["Paprika", 3], ["Reis", 300, "g"], ["Zwiebel", 1], ["Tomatenmark", 2, "EL"], ["Paprikapulver", 2, "TL"], ["Sahne", 200, "ml"]], COOK),
    dish("couscous-salat", "Bunter Couscous-Salat", 20, 4, ["Salat", "Vegan"], "salad", "#9aa85a",
      [["Couscous", 250, "g"], ["Gurke", 1], ["Tomaten", 4], ["Paprika", 1], ["Petersilie", 1, "Bund"], ["Zitrone", 1], ["Olivenöl", 4, "EL"]], COOK),
    dish("kartoffelgratin", "Kartoffelgratin mit Thymian", 95, 6, ["Hauptspeise", "Vegetarisch"], "potato", "#d6b46a",
      [["Kartoffeln", 1.2, "kg"], ["Sahne", 400, "ml"], ["Milch", 200, "ml"], ["Knoblauch", 1, "Zehe"], ["Bergkäse", 150, "g"], ["Thymian", 4, "Zweig"], ["Muskat", 1, "Prise"]], BAKE),
    dish("paprika", "Gefüllte Paprika aus dem Ofen, dazu Joghurt-Dip", 70, 4, ["Hauptspeise"], "mince", "#c0483a",
      [["Paprika", 4], ["Hackfleisch", 400, "g"], ["Reis", 120, "g"], ["Zwiebel", 1], ["Gehackte Tomaten", 1, "Dose"], ["Feta", 100, "g"], ["Joghurt", 200, "g"]], BAKE),
    dish("quiche", "Spinat-Feta-Quiche", 85, 8, ["Backen", "Vegetarisch"], "egg_cheese", "#7f9a5b",
      [["Mehl", 250, "g"], ["Butter", 125, "g"], ["Eier", 4], ["Blattspinat", 500, "g"], ["Feta", 200, "g"], ["Sahne", 200, "ml"], ["Muskat", 1, "Prise"]], BAKE),
    dish("lachs", "Lachs vom Blech mit Zitronen-Kartoffeln", 40, 2, ["Hauptspeise"], "fish", "#e08f6a",
      [["Lachsfilet", 300, "g"], ["Kartoffeln", 500, "g"], ["Zitrone", 1], ["Dill", 0.5, "Bund"], ["Olivenöl", 2, "EL"], ["Grüner Spargel", 250, "g"]], BAKE,
      { url: "https://rezepte.example.com/kuechengoetter/lachs" }),
    dish("nudelauflauf", "Feierabend-Nudelauflauf mit Brokkoli, Kochschinken und einer extra knusprigen Käsekruste", 40, 4, ["Pasta", "Hauptspeise"], "pasta", "#d9a64e",
      [["Penne", 400, "g"], ["Brokkoli", 1], ["Kochschinken", 150, "g"], ["Sahne", 250, "ml"], ["Eier", 2], ["Gouda", 200, "g"]], BAKE),
    dish("gulasch", "Rindergulasch mit Spätzle", 150, 6, ["Hauptspeise"], "beef", "#8d4a32",
      [["Rindergulasch", 1, "kg"], ["Zwiebeln", 4], ["Paprikapulver", 2, "EL"], ["Tomatenmark", 2, "EL"], ["Rinderbrühe", 750, "ml"], ["Spätzle", 500, "g"]], COOK),
    dish("pfannkuchen", "Apfel-Zimt-Pfannkuchen", 30, 4, ["Nachspeise", "Frühstück"], null, "#e2bf7a",
      [["Mehl", 250, "g"], ["Milch", 500, "ml"], ["Eier", 3], ["Äpfel", 2], ["Zimt", 1, "TL"], ["Zucker", 2, "EL"], ["Butter", 30, "g"]], COOK),
    dish("bananenbrot", "Haferflocken-Bananen-Brot", 75, 12, ["Backen", "Frühstück"], null, "#a9793f",
      [["Bananen", 3], ["Haferflocken", 200, "g"], ["Mehl", 150, "g"], ["Eier", 2], ["Backpulver", 1, "Packung"], ["Walnüsse", 80, "g"]], BAKE),
    dish("ofenkartoffeln", "Ofenkartoffeln mit Kräuterdip", 50, 2, ["Hauptspeise", "Vegetarisch"], "potato", null,
      [["Kartoffeln", 4], ["Schmand", 200, "g"], ["Schnittlauch", 1, "Bund"], ["Petersilie", 0.5, "Bund"], ["Olivenöl", 1, "EL"]], BAKE),
    dish("kartoffelsalat", "Alter Kartoffelsalat", 30, 4, ["Salat"], "potato", "#cdbd7a",
      [["Kartoffeln", 1, "kg"], ["Gewürzgurken", 4], ["Zwiebel", 1], ["Brühe", 200, "ml"], ["Senf", 1, "EL"]], COOK, { hidden: true }),
    dish("gemuesecurry", "Gemüsecurry mit Kokosmilch", 35, 4, ["Vegan"], "vegetables", "#d08a2e",
      [["Kokosmilch", 1, "Dose"], ["Currypaste", 2, "EL"], ["Brokkoli", 1], ["Möhren", 2], ["Kichererbsen", 1, "Dose"], ["Reis", 300, "g"]], COOK, { saved: false, source: "gaumenfreundin" }),
    dish("zucchini-puffer", "Zucchini-Puffer mit Dip", 40, 4, ["Vegetarisch"], "vegetables", "#8fa15a",
      [["Zucchini", 3], ["Eier", 2], ["Mehl", 4, "EL"], ["Feta", 100, "g"], ["Joghurt", 200, "g"], ["Knoblauch", 1, "Zehe"]], COOK, { saved: false, source: "emmi" }),
    dish("pilzpfanne", "Pilzpfanne mit Semmelknödeln", 45, 4, ["Vegetarisch"], "vegetables", "#96714d",
      [["Champignons", 500, "g"], ["Zwiebel", 1], ["Sahne", 200, "ml"], ["Petersilie", 1, "Bund"], ["Semmelknödel", 8]], COOK, { saved: false, source: "kuechengoetter" }),
    dish("linsen-bolognese", "Linsen-Bolognese mit Spaghetti, dazu Parmesan und frisches Basilikum", 30, 4, ["Vegetarisch"], "pasta", "#a8562f",
      [["Rote Linsen", 200, "g"], ["Spaghetti", 400, "g"], ["Gehackte Tomaten", 2, "Dose"], ["Möhre", 1], ["Zwiebel", 1], ["Tomatenmark", 2, "EL"]], COOK, { saved: false, source: "gaumenfreundin" }),
    dish("linsen-dal", "Rote-Linsen-Dal mit Reis", 30, 4, ["Vegan"], "legumes", "#cf8f3a",
      [["Rote Linsen", 300, "g"], ["Kokosmilch", 1, "Dose"], ["Ingwer", 20, "g"], ["Kurkuma", 1, "TL"], ["Reis", 300, "g"]], COOK, { saved: false, source: "emmi" }),
    dish("erbsensuppe", "Erbsensuppe mit Minze", 25, 4, ["Vegetarisch"], "soup", "#7fa35c",
      [["Erbsen", 500, "g"], ["Zwiebel", 1], ["Gemüsebrühe", 800, "ml"], ["Minze", 0.5, "Bund"], ["Sahne", 100, "ml"]], COOK, { saved: false, source: "kuechengoetter" }),
  ],
};
