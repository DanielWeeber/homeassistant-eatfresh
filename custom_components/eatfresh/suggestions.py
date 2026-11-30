"""Dinner suggestions: filter, main groups, choice and the pool of new hits.

Pure Python: no Home Assistant imports. The runtime fetches the collection,
the meal plan and search hits; this module decides what counts as a dinner,
which main group a recipe belongs to and which recipes are shown. The pool
of new hits and the limits per source and day live here as well, so they
can be tested with a fake clock.
"""

from __future__ import annotations

import random
import re
import time
import unicodedata
from collections.abc import Callable, Iterable, Sequence
from dataclasses import dataclass, field
from datetime import date
from typing import Any

from .categories import canonical_category, suggest_categories
from .models import Recipe, SearchHit

# ----- limits (contract of 0.6.0) ---------------------------------------

DEFAULT_SUGGESTIONS = 5
MAX_SUGGESTIONS = 10
# Share of new recipes: 2 of 5 (the rest comes from the collection).
NEW_SHARE = 2 / 5
# New hits stay in the pool for 24 hours.
POOL_TTL = 24 * 60 * 60
# A search is sent only if fewer unused hits are left ...
POOL_MIN_UNUSED = 10
# ... or if they belong to fewer main groups.
POOL_MIN_GROUPS = 2
# Searches per source and day.
MAX_SEARCHES_PER_DAY = 12
# Seconds all searches of one selection may take together; then the pool
# is used as it is.
SEARCH_TIMEOUT = 10
# A search starts only with at least this many seconds of the budget left,
# and only a search that ran at least this long makes its source rest.
MIN_SEARCH_BUDGET = 2
# Seconds a source rests after it took too long (only in memory).
REST_AFTER_TIMEOUT = 15 * 60
# Hits asked for per search.
SEARCH_LIMIT = 20
# Selections whose recipes are not shown again (only in memory).
RECENT_SELECTIONS = 2

# Search words for dinners, used in turn.
KEYWORDS: tuple[str, ...] = (
    "Hähnchen",
    "Hackfleisch",
    "Lachs",
    "Curry",
    "Pfanne",
    "Auflauf",
    "Nudeln",
    "Risotto",
    "Eintopf",
    "Gemüse",
    "Linsen",
    "Kartoffeln",
    "Ofengemüse",
    "Bowl",
    "Wok",
)

# ----- main groups ------------------------------------------------------

OTHER_GROUP = "other"
GROUPS: tuple[str, ...] = (
    "poultry",
    "beef",
    "pork",
    "mince",
    "fish",
    "seafood",
    "pasta",
    "rice",
    "potato",
    "legumes",
    "vegetables",
    "soup",
    "salad",
    "egg_cheese",
    OTHER_GROUP,
)


def normalize(text: str) -> str:
    """Return lower case words without accents, separated by one space.

    ``ß`` becomes ``ss`` and ``ä`` becomes ``a``, so the patterns below are
    written without umlauts. Hyphens and punctuation separate words.
    """
    text = text.casefold().replace("ß", "ss")
    text = "".join(
        char
        for char in unicodedata.normalize("NFKD", text)
        if not unicodedata.combining(char)
    )
    return " ".join(re.findall(r"[^\W_]+", text))


def _rx(*patterns: str) -> re.Pattern[str]:
    return re.compile("|".join(f"(?:{pattern})" for pattern in patterns))


# Checked in this order: the first match wins ("Hähnchen-Nudel-Suppe" is a
# soup, "Rinderhack" is mince, "Tintenfisch" is seafood).
_GROUP_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    (
        "soup",
        _rx(
            r"suppe",
            r"eintopf",
            r"\bramen\b",
            r"\bpho\b",
            r"minestrone",
            r"soljanka",
            r"borschtsch",
            r"\bsoups?\b",
            r"\bstews?\b",
            r"chowder",
        ),
    ),
    ("salad", _rx(r"salat", r"\bsalads?\b")),
    (
        "seafood",
        _rx(
            r"garnele",
            r"shrimp",
            r"scampi",
            r"krabbe",
            r"muschel",
            r"tintenfisch",
            r"calamar",
            r"oktopus",
            r"meeresfrucht",
            r"gambas",
            r"prawn",
        ),
    ),
    (
        "fish",
        _rx(
            r"fisch",
            r"lachs",
            r"kabeljau",
            r"forelle",
            r"dorade",
            r"zander",
            r"scholle",
            r"hering",
            r"makrele",
            r"sardine",
            r"sardelle",
            r"rotbarsch",
            r"heilbutt",
            r"pangasius",
            r"\bfish",
            r"salmon",
            r"\btuna\b",
        ),
    ),
    (
        "mince",
        _rx(
            r"hack",
            r"frikadelle",
            r"bulette",
            r"\bkoft[ae]",
            r"meatball",
            r"bolognese",
            r"burger",
            r"cevapcici",
            r"chili con carne",
            r"moussaka",
        ),
    ),
    (
        "poultry",
        _rx(
            r"hahnchen",
            r"huhnchen",
            r"\bhuhn",
            r"huhner",
            r"chicken",
            r"\bputen?",
            r"truthahn",
            r"\benten?",
            r"geflugel",
            r"\bganse",
            r"\bgans\b",
            r"poulet",
            r"\bwings\b",
        ),
    ),
    (
        "beef",
        _rx(
            r"\brind",
            r"rinder",
            r"\bbeef\b",
            r"steak",
            r"gulasch",
            r"roulade",
            r"\bkalb",
            r"tafelspitz",
            r"sauerbraten",
            r"entrecote",
        ),
    ),
    (
        "pork",
        _rx(
            r"schwein",
            r"\bpork\b",
            r"schnitzel",
            r"kass?e?ler",
            r"wurst",
            r"kotelett",
            r"spareribs",
            r"\bhaxe",
            r"leberkas",
            r"pulled",
        ),
    ),
    (
        "pasta",
        _rx(
            r"nudel",
            r"pasta",
            r"spaghetti",
            r"\bpenne\b",
            r"tagliatelle",
            r"fusilli",
            r"rigatoni",
            r"ravioli",
            r"tortellini",
            r"ma(?:c|cc|k|kk)(?:a|e|h)roni",
            r"maccheroni",
            r"lasagne",
            r"lasagna",
            r"gnocchi",
            r"spatzle",
            r"linguine",
            r"farfalle",
            r"orecchiette",
            r"cannelloni",
            r"noodle",
            r"\budon\b",
            r"\borzo\b",
            r"kritharaki",
            r"pappardelle",
        ),
    ),
    (
        "rice",
        _rx(
            r"\breis",
            r"reis\b",
            r"risotto",
            r"paella",
            r"jambalaya",
            r"biryani",
            r"pilaw",
            r"pilaf",
            r"\brice\b",
            r"bibimbap",
            r"sushi",
        ),
    ),
    (
        "potato",
        _rx(
            r"kartoffel",
            r"potato",
            r"\brosti\b",
            r"\bwedges\b",
            r"pommes",
        ),
    ),
    (
        "legumes",
        _rx(
            r"linse",
            r"kichererbse",
            r"bohne",
            r"\bdh?al\b",
            r"falafel",
            r"hummus",
            r"edamame",
            r"\btofu\b",
            r"tempeh",
            r"\blentil",
            r"\bbeans?\b",
            r"chickpea",
        ),
    ),
    (
        "egg_cheese",
        _rx(
            r"\beier?\b",
            r"\beiern\b",
            r"spiegelei",
            r"ruhrei",
            r"omelett",
            r"frittata",
            r"sha?kshuka",
            r"kase",
            r"halloumi",
            r"\bfeta\b",
            r"mozzarella",
            r"camembert",
            r"raclette",
            r"fondue",
            r"quiche",
            r"souffle",
            r"\beggs?\b",
            r"cheese",
        ),
    ),
    (
        "vegetables",
        _rx(
            r"gemuse",
            r"brokk?oli",
            r"broccoli",
            r"blumenkohl",
            r"zucchini",
            r"paprika",
            r"aubergine",
            r"spinat",
            r"kurbis",
            r"pilz",
            r"champignon",
            r"mohre",
            r"karotte",
            r"mangold",
            r"\blauch",
            r"porree",
            r"kohl",
            r"wirsing",
            r"spargel",
            r"tomate",
            r"ratatouille",
            r"fenchel",
            r"rote bee?te",
            r"pastinake",
            r"sellerie",
            r"vegetable",
            r"veggie",
        ),
    ),
)

# Groups that ingredient names may give: "Zwiebel", "Ei" or "Käse" are in
# almost every recipe and say nothing about the dish.
_INGREDIENT_GROUPS = frozenset(
    {"seafood", "fish", "mince", "poultry", "beef", "pork", "pasta", "rice"}
    | {"potato", "legumes"}
)


def _group_of(text: str, allowed: frozenset[str] | None = None) -> str | None:
    for group, pattern in _GROUP_PATTERNS:
        if allowed is not None and group not in allowed:
            continue
        if pattern.search(text):
            return group
    return None


def main_group(title: str, ingredients: Iterable[str] = ()) -> str:
    """Return the main group of a dish from its title, else its ingredients.

    The ingredients count only for meat, fish, pasta, rice, potatoes and
    legumes. Without a hint the group is ``other``.
    """
    if group := _group_of(normalize(title or "")):
        return group
    for name in ingredients:
        if isinstance(name, str) and (
            group := _group_of(normalize(name), _INGREDIENT_GROUPS)
        ):
            return group
    return OTHER_GROUP


# ----- dinner filter ----------------------------------------------------

# Savory dishes with dough or a sweet looking word: never sorted out by the
# baking category or by "kuchen".
_SAVORY_DOUGH = _rx(
    r"flammkuchen",
    r"zwiebelkuchen",
    r"lauchkuchen",
    r"gemusekuchen",
    r"speckkuchen",
    r"spinatkuchen",
    r"kartoffelkuchen",
    r"reibekuchen",
    r"fischkuchen",
    r"pizza",
    r"quiche",
    r"lasagne",
    r"lasagna",
    r"calzone",
    r"tarte flambee",
    r"\bb[o]rek",
    r"\bburek",
    r"empanada",
)

# Words of dishes that are no dinner: sweets, pastry, drinks, breakfast,
# bread and basic recipes. Found anywhere in the title or a tag.
_NOT_DINNER = _rx(
    # cakes and pastry ("kuchen" after the savory ones are blanked out)
    r"kuchen",
    r"torten?\b",
    r"tortchen",
    r"platzchen",
    r"keks",
    r"cookie",
    r"muffin",
    r"cupcake",
    r"brownie",
    r"blondie",
    r"waffel",
    r"\bwaffles?\b",
    r"pancake",
    r"scones?\b",
    r"geback",
    r"\bcakes?\b",
    r"cake\b",
    r"donut",
    r"krapfen",
    r"^berliner$",
    r"berliner (?:pfannkuchen|ballen|krapfen)",
    r"tatin",
    r"buchtel",
    r"rohrnudel",
    r"mohnnudel",
    r"dampfnudel",
    r"kuchle",
    r"scheiterhaufen",
    r"nussecke",
    r"florentiner",
    r"spitzbub",
    r"heidesand",
    r"\blinzer",
    r"dominostein",
    r"cantuccini",
    r"amerikaner",
    r"bienenstich",
    r"pavlova",
    r"baklava",
    r"churros",
    r"bratapfel",
    r"suzette",
    r"kipferl",
    r"zimtstern",
    r"printen",
    r"panettone",
    r"streusel",
    r"rumkugel",
    r"gugelhupf",
    r"biskuit",
    r"schnitten\b",
    r"macaron",
    r"madeleine",
    r"whoopie",
    r"cinnamon",
    r"semifreddo",
    r"affogato",
    r"zabaione",
    r"crema catalana",
    r"cobbler",
    r"mochi",
    r"halva",
    r"marillenknodel",
    r"zwetschg?enknodel",
    r"quarkballchen",
    r"quarkkeulchen",
    r"mutzen",
    r"frozen (?:joghurt|yogh?urt)",
    r"(?:zitronen|vanille|mascarpone|quark|joghurt|butter|sahne|erdbeer|mango)creme\b",
    r"stollen\b",
    r"spekulatius",
    r"makrone",
    r"baiser",
    r"meringue",
    r"windbeutel",
    r"eclair",
    r"croissant",
    r"schnecken?\b",
    r"plunder",
    r"\bkrokant",
    r"cheesecake",
    # desserts
    r"dessert",
    r"nachtisch",
    r"nachspeise",
    r"sussspeise",
    r"tiramisu",
    r"pudding",
    r"mousse",
    r"panna cotta",
    r"creme brulee",
    r"crumble",
    r"sorbet",
    r"parfait",
    r"grutze",
    r"trifle",
    r"quarkspeise",
    r"milchreis",
    r"griess?brei",
    r"schmarrn",
    r"germknodel",
    r"dampfnudel",
    r"arme ritter",
    r"french toast",
    r"pralinen?",
    r"konfekt",
    r"fudge",
    r"energy ?balls?",
    r"riegel\b",
    r"obstsalat",
    r"fruchtsalat",
    r"\beis\b",
    r"(?<![r])eis\b",
    r"erdbeereis",
    r"wassereis",
    r"eiscreme",
    r"nice ?cream",
    r"ice ?cream",
    # sweet hints
    r"\bsuss(?:e|er|es|en)?\b",
    r"zucker\b",
    r"puderzucker",
    r"schoko",
    r"chocolate",
    r"nutella",
    r"vanille",
    r"karamell",
    r"caramel",
    r"marzipan",
    r"nougat",
    r"\bzimt",
    # drinks
    r"smoothie",
    r"shake\b",
    r"cocktail",
    r"mocktail",
    r"bowle\b",
    r"likor",
    r"liqueur",
    r"punsch",
    r"gluhwein",
    r"limonade",
    r"lemonade",
    r"sirup",
    r"\btee\b",
    r"eistee",
    r"\bchai\b",
    r"\blatte\b",
    r"kakao",
    r"kaffee",
    r"(?<!braten)saft\b",
    r"drinks?\b",
    r"getrank",
    r"\bspritz\b",
    r"aperol",
    r"\bhugo\b",
    r"\blassi\b",
    r"eggnog",
    # breakfast
    r"fruhstuck",
    r"breakfast",
    r"brunch",
    r"musli",
    r"muesli",
    r"granola",
    r"porridge",
    r"\boats\b",
    r"overnight",
    r"marmelade",
    r"konfiture",
    r"\bgelee\b",
    r"aufstrich",
    # bread
    r"\bbrot\b",
    r"brot(?:e|en)?\b",
    r"brotchen",
    r"zopf\b",
    r"baguette",
    r"ciabatta",
    r"focaccia",
    r"bagel",
    r"brezel",
    r"\blaugen",
    r"\bbread\b",
    r"\bbuns?\b",
    # basic recipes
    r"grundrezept",
    r"beilage",
    r"gewurz(?:mischung|salz|paste)",
)

# Dishes that are sweet when fruit or sugar is named with them, else a meal
# ("Pfannkuchen mit Spinat" stays, "Apfelpfannkuchen" goes).
_AMBIGUOUS_DOUGH = _rx(
    r"pfannkuchen",
    r"eierkuchen",
    r"crepe",
    r"palatschinke",
)
# Usually sweet: a tart, strudel or pie stays only with a savory word
# ("Zwiebeltarte", "Spinatstrudel", "Chicken Pot Pie").
_SWEET_DOUGH = _rx(
    r"tartes?\b",
    r"tarten\b",
    r"strudel",
    r"\bpies?\b",
    r"\w+pie\b",
    r"clafoutis",
    r"galette",
)
_SAVORY = _rx(
    r"zwiebel",
    r"lauch",
    r"porree",
    r"spinat",
    r"mangold",
    r"kase",
    r"cheese",
    r"feta",
    r"speck",
    r"schinken",
    r"bacon",
    r"hahnchen",
    r"huhn",
    r"chicken",
    r"pute",
    r"\bbeef",
    r"steak",
    r"fleisch",
    r"\bhack",
    r"lamm",
    r"wurst",
    r"chorizo",
    r"lachs",
    r"thunfisch",
    r"fisch",
    r"pilz",
    r"champignon",
    r"tomate",
    r"brokk?oli",
    r"spargel",
    r"zucchini",
    r"paprika",
    r"wirsing",
    r"sauerkraut",
    r"kartoffel",
    r"gemuse",
    r"\bpot pie",
    r"shepherd",
    r"cottage pie",
)
_FRUIT = _rx(
    r"apfel",
    r"\bapfeln?\b",
    r"banane",
    r"beere",
    r"kirsch",
    r"birne",
    r"pflaume",
    r"zwetsch",
    r"aprikose",
    r"pfirsich",
    r"rhabarber",
    r"mango",
    r"\bquark",
    r"honig",
    r"ahornsirup",
    r"\bobst",
    r"frucht",
)

# Sauces, dips and sides: no dinner on their own. They count only when no
# word outside of them names a dish ("Basilikum-Pesto" goes, "Spaghetti mit
# Pesto" stays).
_ALONE = _rx(
    r"\bdips?\b",
    r"dip\b",
    r"sauce\b",
    r"sosse\b",
    r"pesto",
    r"dressing",
    r"vinaigrette",
    r"marinade",
    r"butter\b",
    r"aioli",
    r"tzatziki",
    r"guacamole",
    r"\bsalsa\b",
    r"chutney",
    r"ketchup",
    r"mayo",
    r"remoulade",
    r"bruhe\b",
    r"\bfond\b",
    r"teig\b",
    r"puree\b",
    r"pommes",
    r"knodel",
    r"klosse?\b",
    r"kroketten",
    r"hummus",
    r"creme\b",
    r"apfelmus",
    r"kompott",
    r"\b(?:joghurt|jogh?urt|quark|skyr|topfen)\b",
    # drinks as whole words: "Bier-Gulasch" or "Hähnchen in Weißwein" stay
    r"\b(?:bier|gin|tonic|rum|wein|rotwein|weisswein|sekt|prosecco|radler)\b",
    r"\b(?:mojito|sangria|caipirinha|daiquiri|martini|negroni|margarita)\b",
    r"\b(?:whisky|whiskey|wodka|vodka|aperitif|ouzo|grappa|pina|colada)\b",
)

# Words that name a dish when a sauce or side is in the title as well.
_MAIN_DISH = _rx(
    r"pizza",
    r"auflauf",
    r"pfanne",
    r"curry",
    r"\bbowls?\b",
    r"\bwok\b",
    r"gratin",
    r"risotto",
    r"burger",
    r"\bwraps?\b",
    r"tacos?\b",
    r"burrito",
    r"chili",
    r"gulasch",
    r"braten",
    r"schnitzel",
    r"frikadelle",
    r"quiche",
    r"flammkuchen",
    r"lasagne",
    r"ofengemuse",
    r"eintopf",
    r"suppe",
    r"salat",
    r"gefullte",
    r"puffer",
    r"doner",
    r"gyros",
    r"kebab",
    r"falafel",
    r"currywurst",
)
# A dumpling with a sauce is a meal ("Semmelknödel mit Pilzsauce").
_MEAL_DUMPLING = _rx(r"(?:semmel|spinat|kase|speck|brezen|servietten)knodel")
# Bread that only holds the meal: "Döner im Fladenbrot".
_IN_BREAD = re.compile(r"\b(?:im|in|auf|mit) \w*brot(?:e|en|chen)?\b")
# "Süß-sauer" is a savory sauce.
_SWEET_SOUR = re.compile(r"\bsuss(?:e|er|es|en)? ?sau(?:er|re|ren|res)\b")
_MAIN_GROUPS = frozenset(
    {"seafood", "fish", "mince", "poultry", "beef", "pork", "pasta", "rice"}
    | {"potato", "legumes", "egg_cheese"}
)

_NOT_DINNER_CATEGORIES = frozenset({"dessert", "breakfast"})


def _category_ids(title: str, tags: Sequence[str]) -> set[str]:
    recipe = Recipe(source="", id="", url="", title=title, tags=list(tags))
    ids = set()
    for name in suggest_categories(recipe, "en"):
        if (category := canonical_category(name)) is not None:
            ids.add(category.id)
    return ids


def _has_main(tokens: list[str]) -> bool:
    """Return True if words outside of sauces and sides name a dish."""
    if "mit" in tokens and any(_MEAL_DUMPLING.search(token) for token in tokens):
        return True
    rest = " ".join(token for token in tokens if not _ALONE.search(token))
    if not rest:
        return False
    return bool(_MAIN_DISH.search(rest)) or _group_of(rest, _MAIN_GROUPS) is not None


def is_dinner(title: str, tags: Iterable[str] = ()) -> bool:  # noqa: PLR0911
    """Return True if a recipe can be a dinner.

    Sorted out: desserts, cakes, cookies, pastry, sweet dishes, drinks,
    breakfast, bread, basic recipes, and sauces, dips, sides or drinks on
    their own. Savory dishes with dough (pizza, quiche, Flammkuchen,
    lasagne) stay; a tart, strudel or pie only with a savory word. When in
    doubt a dish is sorted out.
    """
    tag_list = [tag for tag in tags if isinstance(tag, str)]
    text = normalize(title or "")
    if not text:
        return False
    tag_text = normalize(" ".join(tag_list))
    categories = _category_ids(title or "", tag_list)
    if categories & _NOT_DINNER_CATEGORIES:
        return False
    # Savory words that look sweet are blanked out before the word lists.
    checked = _SWEET_SOUR.sub(" ", text)
    checked = _AMBIGUOUS_DOUGH.sub(" ", _SAVORY_DOUGH.sub(" ", checked))
    checked = _SWEET_DOUGH.sub(" ", checked)
    bread_free = _IN_BREAD.sub(" ", checked)
    if bread_free != checked and _has_main(bread_free.split()):
        checked = bread_free
    if _NOT_DINNER.search(checked) or _NOT_DINNER.search(tag_text):
        return False
    if _AMBIGUOUS_DOUGH.search(text) and (
        _FRUIT.search(text) or _FRUIT.search(tag_text)
    ):
        return False
    if _SWEET_DOUGH.search(text) and not _SAVORY.search(_SWEET_DOUGH.sub(" ", text)):
        return False
    tokens = text.split(" ")
    alone = any(_ALONE.search(token) for token in tokens) or bool(
        _ALONE.search(tag_text)
    )
    if alone and not _has_main(tokens):
        return False
    if "baking" in categories and not _SAVORY_DOUGH.search(text):
        # Only a tag like "Backen" said so: a baked meal with meat, fish,
        # pasta or a dish word stays, everything else goes.
        return bool(_MAIN_DISH.search(text) or _group_of(text, _MAIN_GROUPS))
    return True


# ----- choice -----------------------------------------------------------


@dataclass(slots=True)
class Candidate:
    """A recipe that can be suggested.

    ``ident`` is unique across kinds (``ko:<id>`` or the key of a hit).
    ``data`` is passed through to the answer.
    """

    kind: str
    ident: str
    group: str
    data: dict[str, Any] = field(default_factory=dict)


def new_share(count: int) -> int:
    """Return how many of ``count`` suggestions should be new (2 of 5)."""
    return round(count * NEW_SHARE)


def choose(
    collection: Sequence[Candidate],
    new: Sequence[Candidate],
    count: int,
    rng: random.Random,
    recent: Sequence[Iterable[str]] = (),
) -> list[Candidate]:
    """Choose up to ``count`` suggestions: a mix with different main groups.

    About 2 of 5 are new, the rest from the collection, as far as each side
    has recipes; only a side with too few fills up from the other. Within
    that mix each card gets another main group where possible (``other``
    may repeat); groups repeat rather than breaking the mix. The recipes
    of ``recent`` selections (newest first) are left out as long as enough
    remain: first both, then only the newest, then none.
    """
    if count <= 0:
        return []
    pools = (list(collection), list(new))
    recent_sets = [set(idents) for idents in recent]
    for depth in range(len(recent_sets), -1, -1):
        skip: set[str] = set().union(*recent_sets[:depth]) if depth else set()
        own = [item for item in pools[0] if item.ident not in skip]
        fresh = [item for item in pools[1] if item.ident not in skip]
        if len(own) + len(fresh) >= count or depth == 0:
            break
    rng.shuffle(own)
    rng.shuffle(fresh)

    want_new = min(new_share(count), len(fresh))
    want_own = min(count - want_new, len(own))
    want_new = min(count - want_own, len(fresh))

    chosen: list[Candidate] = []
    groups: set[str] = set()
    taken: set[str] = set()

    def take(items: list[Candidate], limit: int, distinct: bool) -> None:
        for item in items:
            if limit <= 0 or len(chosen) >= count:
                return
            if item.ident in taken:
                continue
            if distinct and item.group != OTHER_GROUP and item.group in groups:
                continue
            chosen.append(item)
            taken.add(item.ident)
            groups.add(item.group)
            limit -= 1

    def kinds_left(kind: str, wanted: int) -> int:
        return wanted - sum(1 for item in chosen if item.kind == kind)

    # The share comes first: within it different groups if possible, then
    # any group. Only a side that is really empty is filled by the other.
    take(fresh, want_new, True)
    take(own, want_own, True)
    take(fresh, kinds_left("new", want_new), False)
    take(own, kinds_left("collection", want_own), False)
    take(own, count, True)
    take(fresh, count, True)
    take(own, count, False)
    take(fresh, count, False)
    rng.shuffle(chosen)
    return chosen


# ----- pool of new hits and limits --------------------------------------


@dataclass(slots=True)
class _SourceDay:
    day: date
    searches: int = 0
    blocked: bool = False


class SuggestionPool:
    """New hits of the recipe pages in memory, with the limits per source.

    Nothing is stored on disk; a restart starts empty.
    """

    def __init__(self, clock: Callable[[], float] = time.monotonic) -> None:
        """Start with an empty pool."""
        self._clock = clock
        # key -> (time added, hit)
        self._hits: dict[str, tuple[float, SearchHit]] = {}
        # keys already shown in a selection
        self._used: set[str] = set()
        self._days: dict[str, _SourceDay] = {}
        self._keyword_index = 0
        # source -> clock time until which it is not asked
        self._resting: dict[str, float] = {}
        self._turn = 0
        # idents of the last selections, newest first
        self.recent: list[list[str]] = []

    def _expire(self) -> None:
        now = self._clock()
        for key in [k for k, (t, _h) in self._hits.items() if now - t >= POOL_TTL]:
            del self._hits[key]
            self._used.discard(key)

    def hits(self) -> list[SearchHit]:
        """Return the hits that are still fresh, oldest first."""
        self._expire()
        return [hit for _t, hit in self._hits.values()]

    def add(self, hits: Iterable[SearchHit]) -> int:
        """Add hits (a known key keeps its age). Return the number added."""
        now = self._clock()
        added = 0
        for hit in hits:
            if hit.key not in self._hits:
                self._hits[hit.key] = (now, hit)
                added += 1
        return added

    def is_used(self, key: str) -> bool:
        """Return True if a hit was shown in a selection already."""
        return key in self._used

    def mark_used(self, keys: Iterable[str]) -> None:
        """Remember hits that were shown."""
        self._used.update(key for key in keys if key in self._hits)

    def remember_selection(self, idents: Sequence[str]) -> None:
        """Remember the recipes of a selection (only the last two count)."""
        self.recent.insert(0, list(idents))
        del self.recent[RECENT_SELECTIONS:]

    def _day(self, source_id: str, today: date) -> _SourceDay:
        state = self._days.get(source_id)
        if state is None or state.day != today:
            state = self._days[source_id] = _SourceDay(today)
        return state

    def may_search(self, source_id: str, today: date) -> bool:
        """Return True if the source may be asked once more today."""
        state = self._day(source_id, today)
        return (
            not state.blocked
            and state.searches < MAX_SEARCHES_PER_DAY
            and not self.is_resting(source_id)
        )

    def rest(self, source_id: str) -> None:
        """Leave a source alone for ``REST_AFTER_TIMEOUT`` (after a timeout)."""
        self._resting[source_id] = self._clock() + REST_AFTER_TIMEOUT

    def is_resting(self, source_id: str) -> bool:
        """Return True while a source rests after a timeout."""
        until = self._resting.get(source_id)
        if until is None:
            return False
        if self._clock() >= until:
            del self._resting[source_id]
            return False
        return True

    def is_blocked(self, source_id: str, today: date) -> bool:
        """Return True if the source refused requests today."""
        return self._day(source_id, today).blocked

    def count_search(self, source_id: str, today: date) -> None:
        """Count one search of a source (also a failed one)."""
        self._day(source_id, today).searches += 1

    def block(self, source_id: str, today: date) -> None:
        """Leave a source alone for the rest of the day."""
        self._day(source_id, today).blocked = True

    def searches_today(self, source_id: str, today: date) -> int:
        """Return the number of searches of a source today."""
        return self._day(source_id, today).searches

    def next_keyword(self) -> str:
        """Return the next search word.

        One cursor for all sources: two sources asked one after the other
        get different words (and so hits of different groups).
        """
        index = self._keyword_index
        self._keyword_index = index + 1
        return KEYWORDS[index % len(KEYWORDS)]

    def in_turn(self, source_ids: Sequence[str]) -> list[str]:
        """Return the sources in an order that starts with another one each time."""
        ids = list(source_ids)
        if not ids:
            return ids
        start = self._turn % len(ids)
        self._turn += 1
        return ids[start:] + ids[:start]
