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
// New interface (1.0.0, dev/app.html): ?set=v100 switches to its own invented data (more recipes, a plan over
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
      : picnicMode.has("nosearch")
        ? { available: true, search: false, reason: "The Picnic integration offers no product search", reason_code: "no_search" }
        : { available: true, search: true, reason: null, reason_code: null };
  const needPicnic = () => {
    if (!picnicStatus().available) throw wsError("picnic_unavailable", "Picnic is not set up");
  };
  const stem = (w) => w.slice(0, Math.max(4, w.length - 2));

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
    "eatfresh/shopping": () => {
      check("shopping");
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
    "eatfresh/picnic/search": ({ query }) => {
      needPicnic();
      if (!picnicStatus().search) throw wsError("picnic_unavailable", "Search not available");
      picnicCheck("picnic_search");
      if (typeof query !== "string" || !query.trim() || query.length > 60) throw wsError("invalid_format", "Bad query");
      const words = query.toLowerCase().split(/\s+/).filter(Boolean).map(stem);
      return { products: catalog.filter((c) => words.some((w) => c.name.toLowerCase().includes(w))).slice(0, 8) };
    },
    "eatfresh/picnic/map": ({ name, product, amount }) => {
      picnicCheck("picnic_map");
      const key = name.toLowerCase();
      const item = shopping.find((i) => i.name.toLowerCase() === key);
      const value = amount ?? suggest(item?.description ?? "", product.unit_quantity);
      if (value < 1 || value > 20) throw wsError("invalid_format", "Bad amount");
      picnicMap.set(key, { product, amount: value });
      picnicSkip.delete(key);
      return {};
    },
    "eatfresh/picnic/unmap": ({ name }) => {
      picnicCheck("picnic_unmap");
      picnicMap.delete(name.toLowerCase());
      return {};
    },
    "eatfresh/picnic/skip": ({ name, skip }) => {
      picnicCheck("picnic_skip");
      if (skip) picnicSkip.add(name.toLowerCase());
      else picnicSkip.delete(name.toLowerCase());
      return {};
    },
    "eatfresh/picnic/send": ({ items }) => {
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
      return { added };
    },
    // 1.0.0 (S5): the number of open things, without touching the list.
    "eatfresh/shopping/summary": () => {
      check("summary");
      return { open: openCount };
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
