"""Tests for the pure part of the dinner suggestions (0.6.0)."""

from __future__ import annotations

import random
from datetime import date, timedelta

import pytest

from custom_components.eatfresh.models import SearchHit
from custom_components.eatfresh.suggestions import (
    KEYWORDS,
    MAX_SEARCHES_PER_DAY,
    OTHER_GROUP,
    POOL_TTL,
    Candidate,
    SuggestionPool,
    choose,
    is_dinner,
    main_group,
    new_share,
    normalize,
)

NOT_DINNER = [
    "Saftiger Schokoladenkuchen",
    "Apfelkuchen vom Blech",
    "Käsekuchen ohne Boden",
    "Schwarzwälder Kirschtorte",
    "Vanillekipferl",
    "Butterplätzchen zu Weihnachten",
    "Schoko-Cookies",
    "Kekse mit Haferflocken",
    "Blaubeer-Muffins",
    "Fudgy Brownies",
    "Belgische Waffeln",
    "Süße Pfannkuchen",
    "Pfannkuchen mit Zucker und Zimt",
    "Apfelpfannkuchen",
    "Crêpes mit Nutella",
    "Tiramisu klassisch",
    "Schokoladenpudding",
    "Mousse au Chocolat",
    "Erdbeereis selber machen",
    "Vanilleeis",
    "Eis am Stiel",
    "Bananen-Smoothie",
    "Hugo Cocktail",
    "Erdbeerbowle",
    "Eierlikör",
    "Heiße Schokolade",
    "Erdbeermarmelade",
    "Aprikosenkonfitüre",
    "Knuspriges Granola",
    "Porridge mit Beeren",
    "Bircher Müsli",
    "Overnight Oats",
    "Frühstücks-Muffins",
    "Bananenbrot",
    "Kürbisbrot",
    "Dinkelbrötchen",
    "Hefezopf",
    "Knoblauch-Dip",
    "Basilikum-Pesto",
    "Joghurt-Dressing",
    "Gewürzmischung für Gyros",
    "Tzatziki",
    "Kartoffelpüree",
    "Gemüsebrühe selber machen",
    "Pizzateig Grundrezept",
    "Zimtschnecken",
    "Panna Cotta mit Himbeeren",
    "Rote Grütze",
    "Kaiserschmarrn",
    "Milchreis",
    "Obstsalat",
    "Apfelstrudel",
    "Lebkuchen",
    "Chocolate Chip Cookies",
    "Banana Bread",
    # found by the review
    "Tarte Tatin",
    "Zitronentarte",
    "Topfenstrudel",
    "Crêpes Suzette",
    "Apple Pie",
    "Pumpkin Pie",
    "Bratapfel",
    "Bratäpfel mit Vanillesoße",
    "Buchteln",
    "Rohrnudeln",
    "Mohnnudeln",
    "Apfelküchle",
    "Scheiterhaufen",
    "Nussecken",
    "Florentiner",
    "Spitzbuben",
    "Heidesand",
    "Linzer Augen",
    "Dominosteine",
    "Cantuccini",
    "Amerikaner",
    "Bienenstich",
    "Pavlova",
    "Baklava",
    "Churros",
    "Joghurt mit Beeren",
    "Quark mit Früchten",
    "Apfelmus",
    "Apfelkompott",
    "Gin Tonic",
    "Mojito",
    "Sangria",
    "Bier",
    "Glühwein",
    "Berliner",
    "Zitronencreme",
    "Kräutercreme",
]

DINNER = [
    "Pizza Margherita",
    "Quiche Lorraine",
    "Flammkuchen mit Speck und Zwiebeln",
    "Zwiebelkuchen",
    "Lasagne Bolognese",
    "Spinat-Lasagne",
    "Rotes Linsen-Curry",
    "Thai-Curry mit Garnelen",
    "Kartoffelsuppe",
    "Tomatensuppe",
    "Hühnersuppe",
    "Griechischer Salat mit Hähnchen",
    "Nudelsalat",
    "Hähnchen-Curry mit Reis",
    "Spaghetti mit Pesto",
    "Penne mit Tomatensauce",
    "Lachs aus dem Ofen",
    "Chili con Carne",
    "Gemüse-Risotto",
    "Ofengemüse mit Feta",
    "Rindergulasch",
    "Schweinefilet im Speckmantel",
    "Garnelen-Pfanne",
    "Shakshuka",
    "Käsespätzle",
    "Hackbraten",
    "Zucchini-Puffer",
    "Süßkartoffel-Curry",
    "Wok-Gemüse mit Tofu",
    "Herzhafte Pfannkuchen mit Spinat",
    "Hähnchen mit Joghurt-Dip",
    "Buddha Bowl",
    "Gefüllte Paprika",
    "Ratatouille",
    "Kichererbsen-Eintopf",
    "Brokkoli-Auflauf",
    "Burger mit Pommes",
    "Gnocchi-Pfanne",
    "Hähnchenbrust mit Gemüsereis",
    "Fischstäbchen mit Kartoffelsalat",
    "Honig-Senf-Hähnchen",
    "Hähnchen mit Crème fraîche",
    # savory counterparts and normal dinners found by the review
    "Zwiebeltarte",
    "Lauch-Quiche",
    "Spinatstrudel",
    "Chicken Pot Pie",
    "Bier-Gulasch",
    "Rotweinbraten",
    "Hähnchen in Weißwein",
    "Süß-saures Hähnchen",
    "Currywurst Berliner Art",
    "Berliner Currywurst",
    "Schweinebraten mit Bratensaft",
    "Lachs mit Kräutercreme",
    "Döner im Fladenbrot",
    "Semmelknödel mit Pilzsauce",
    "Spinatknödel mit Sauce",
    "Kartoffelpuffer mit Apfelmus",
    "Ziegenkäse-Tarte mit Feigen und Speck",
]


def test_lists_are_long_enough() -> None:
    assert len(NOT_DINNER) >= 40
    assert len(DINNER) >= 40


@pytest.mark.parametrize("title", NOT_DINNER)
def test_not_dinner(title: str) -> None:
    assert not is_dinner(title)


@pytest.mark.parametrize("title", DINNER)
def test_dinner(title: str) -> None:
    assert is_dinner(title)


@pytest.mark.parametrize(
    ("title", "tags"),
    [
        ("Omas Liebling", ["Nachspeise"]),
        ("Omas Liebling", ["Dessert"]),
        ("Sonntagsglück", ["Frühstück"]),
        ("Sonntagsglück", ["Kuchen"]),
        ("Ganz einfach", ["Backen"]),
        ("Grüne Soße", ["Dips & Saucen"]),
    ],
)
def test_tags_sort_out(title: str, tags: list[str]) -> None:
    assert not is_dinner(title, tags)


@pytest.mark.parametrize(
    ("title", "tags"),
    [
        ("Hähnchen aus dem Ofen", ["Backen"]),
        ("Flammkuchen klassisch", ["Backen"]),
        ("Linsen-Dal", ["Hauptgericht", "Vegan"]),
        ("Kartoffelsuppe", ["Suppe", "Schnell"]),
    ],
)
def test_tags_keep(title: str, tags: list[str]) -> None:
    assert is_dinner(title, tags)


def test_empty_title_is_no_dinner() -> None:
    assert not is_dinner("")
    assert not is_dinner("   ")


def test_normalize() -> None:
    assert normalize("Süße Crêpes-Füllung!") == "susse crepes fullung"


@pytest.mark.parametrize(
    ("title", "group"),
    [
        ("Hähnchen-Curry", "poultry"),
        ("Putenbrust mit Gemüse", "poultry"),
        ("Rindergulasch", "beef"),
        ("Schweinebraten", "pork"),
        ("Rinderhack-Pfanne", "mince"),
        ("Lasagne Bolognese", "mince"),
        ("Lachsfilet mit Dill", "fish"),
        ("Tintenfisch vom Grill", "seafood"),
        ("Garnelen-Pfanne", "seafood"),
        ("Spaghetti Aglio e Olio", "pasta"),
        ("Gemüse-Risotto", "rice"),
        ("Bratkartoffeln mit Ei", "potato"),
        ("Rotes Linsen-Dal", "legumes"),
        ("Ratatouille", "vegetables"),
        ("Hähnchen-Nudel-Suppe", "soup"),
        ("Linseneintopf", "soup"),
        ("Griechischer Salat", "salad"),
        ("Shakshuka", "egg_cheese"),
        ("Pizza Margherita", OTHER_GROUP),
    ],
)
def test_main_group_from_title(title: str, group: str) -> None:
    assert main_group(title) == group


def test_main_group_from_ingredients() -> None:
    assert main_group("Omas Sonntagsessen", ["Zwiebel", "Rinderbraten"]) == "beef"
    # Onions, eggs and cheese say nothing about the dish.
    assert main_group("Omas Sonntagsessen", ["Zwiebel", "Ei", "Käse"]) == OTHER_GROUP
    # The title wins over the ingredients.
    assert main_group("Lachs mit Reis", ["Reis", "Lachs"]) == "fish"


# ----- choice -----------------------------------------------------------


def cand(kind: str, ident: str, group: str) -> Candidate:
    return Candidate(kind=kind, ident=ident, group=group, data={"title": ident})


GROUP_NAMES = ["poultry", "beef", "pork", "fish", "pasta", "rice", "potato"]


def own_pool(count: int = 10) -> list[Candidate]:
    return [
        cand("collection", f"ko:{index}", GROUP_NAMES[index % len(GROUP_NAMES)])
        for index in range(count)
    ]


def new_pool(count: int = 10) -> list[Candidate]:
    groups = ["soup", "salad", "legumes", "vegetables", "egg_cheese", "seafood"]
    return [
        cand("new", f"fakea:{index}", groups[index % len(groups)])
        for index in range(count)
    ]


def test_new_share() -> None:
    assert [new_share(count) for count in (1, 2, 3, 5, 10)] == [0, 1, 1, 2, 4]


def test_choose_mix_and_different_groups() -> None:
    chosen = choose(own_pool(), new_pool(), 5, random.Random(1))
    assert len(chosen) == 5
    assert sum(item.kind == "collection" for item in chosen) == 3
    assert sum(item.kind == "new" for item in chosen) == 2
    groups = [item.group for item in chosen]
    assert len(set(groups)) == 5


@pytest.mark.parametrize("seed", range(20))
def test_choose_groups_differ_for_many_seeds(seed: int) -> None:
    chosen = choose(own_pool(14), new_pool(12), 5, random.Random(seed))
    groups = [item.group for item in chosen]
    assert len(groups) == len(set(groups)) == 5


def test_choose_is_reproducible_with_seed_and_varies() -> None:
    first = [i.ident for i in choose(own_pool(), new_pool(), 5, random.Random(7))]
    again = [i.ident for i in choose(own_pool(), new_pool(), 5, random.Random(7))]
    assert first == again
    seen = {
        tuple(
            sorted(i.ident for i in choose(own_pool(), new_pool(), 5, random.Random(s)))
        )
        for s in range(10)
    }
    assert len(seen) > 1


def test_choose_keeps_the_mix_for_1000_seeds() -> None:
    """With 2 new hits and 3 collection recipes there are always 2 new ones,
    even if all new hits share the group of a collection recipe."""
    own = [cand("collection", f"ko:{i}", GROUP_NAMES[i % 3]) for i in range(6)]
    fresh = [cand("new", f"fakea:{i}", "poultry") for i in range(4)]
    for seed in range(1000):
        for new_items in (fresh, fresh[:2], new_pool(3)):
            for own_items in (own, own[:3], own_pool(10)):
                chosen = choose(own_items, new_items, 5, random.Random(seed))
                assert sum(item.kind == "new" for item in chosen) == 2, seed
                assert len(chosen) == 5


def test_choose_other_group_may_repeat() -> None:
    own = [cand("collection", f"ko:{i}", OTHER_GROUP) for i in range(5)]
    chosen = choose(own, [], 5, random.Random(0))
    assert len(chosen) == 5


def test_choose_prefers_variety_then_fills_up() -> None:
    # Only chicken in the collection: the mix stays 3 + 2.
    own = [cand("collection", f"ko:{i}", "poultry") for i in range(6)]
    chosen = choose(own, new_pool(6), 5, random.Random(3))
    assert sum(item.kind == "new" for item in chosen) == 2
    assert len(chosen) == 5
    # New hits avoid the groups of each other.
    new_groups = [item.group for item in chosen if item.kind == "new"]
    assert len(set(new_groups)) == 2
    # Nothing else there: groups repeat rather than showing fewer cards.
    chosen = choose(own, [], 5, random.Random(3))
    assert len(chosen) == 5


def test_choose_one_side_fills_the_other() -> None:
    chosen = choose(own_pool(10), [], 5, random.Random(2))
    assert len(chosen) == 5
    assert all(item.kind == "collection" for item in chosen)
    chosen = choose([], new_pool(10), 5, random.Random(2))
    assert len(chosen) == 5
    assert all(item.kind == "new" for item in chosen)
    chosen = choose(own_pool(1), new_pool(1), 5, random.Random(2))
    assert len(chosen) == 2
    assert choose([], [], 5, random.Random(2)) == []
    assert choose(own_pool(), new_pool(), 0, random.Random(2)) == []


def test_choose_leaves_out_recent_while_enough_remain() -> None:
    own = own_pool(14)
    new = new_pool(12)
    rng = random.Random(5)
    first = choose(own, new, 5, rng)
    second = choose(own, new, 5, rng, [[i.ident for i in first]])
    third = choose(
        own, new, 5, rng, [[i.ident for i in second], [i.ident for i in first]]
    )
    first_ids = {i.ident for i in first}
    second_ids = {i.ident for i in second}
    third_ids = {i.ident for i in third}
    assert not first_ids & second_ids
    assert not third_ids & (first_ids | second_ids)


def test_choose_shows_recent_again_when_too_few() -> None:
    own = own_pool(5)
    recent = [[f"ko:{i}" for i in range(3)], [f"ko:{i}" for i in range(3, 5)]]
    chosen = choose(own, [], 5, random.Random(1), recent)
    assert len(chosen) == 5
    # Only the newest selection is left out when that is enough.
    chosen = choose(own, [], 2, random.Random(1), recent)
    assert {i.ident for i in chosen} == {"ko:3", "ko:4"}
    recent = [[f"ko:{i}" for i in range(3)], [f"ko:{i}" for i in range(3, 5)]]
    chosen = choose(own, [], 2, random.Random(1), recent[::-1])
    assert {i.ident for i in chosen} <= {"ko:0", "ko:1", "ko:2"}


# ----- pool -------------------------------------------------------------


class Clock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now


def hit(key_id: str, source: str = "fakea") -> SearchHit:
    return SearchHit(
        source=source,
        id=key_id,
        title=f"Hähnchen {key_id}",
        url=f"https://recipes.example.com/{source}/{key_id}",
    )


def test_pool_expires_after_a_day() -> None:
    clock = Clock()
    pool = SuggestionPool(clock)
    assert pool.add([hit("a"), hit("b")]) == 2
    assert pool.add([hit("a")]) == 0
    pool.mark_used(["fakea:a", "fakea:unknown"])
    assert pool.is_used("fakea:a")
    assert not pool.is_used("fakea:unknown")
    clock.now += POOL_TTL - 1
    assert len(pool.hits()) == 2
    clock.now += 1
    assert pool.hits() == []
    assert not pool.is_used("fakea:a")


def test_pool_limits_per_day() -> None:
    pool = SuggestionPool(Clock())
    day = date(2026, 11, 30)
    for _ in range(MAX_SEARCHES_PER_DAY):
        assert pool.may_search("fakea", day)
        pool.count_search("fakea", day)
    assert not pool.may_search("fakea", day)
    assert pool.searches_today("fakea", day) == MAX_SEARCHES_PER_DAY
    # A new day starts again.
    assert pool.may_search("fakea", day + timedelta(days=1))
    pool.block("fakeb", day)
    assert pool.is_blocked("fakeb", day)
    assert not pool.may_search("fakeb", day)
    assert pool.may_search("fakeb", day + timedelta(days=1))


def test_pool_keywords_and_turns() -> None:
    pool = SuggestionPool(Clock())
    words = [pool.next_keyword() for _ in range(len(KEYWORDS) + 1)]
    assert words[: len(KEYWORDS)] == list(KEYWORDS)
    assert words[-1] == KEYWORDS[0]
    # One cursor for all sources: the next source gets the next word.
    assert pool.next_keyword() == KEYWORDS[1]
    assert pool.in_turn(["a", "b", "c"]) == ["a", "b", "c"]
    assert pool.in_turn(["a", "b", "c"]) == ["b", "c", "a"]
    assert pool.in_turn([]) == []


def test_pool_remembers_two_selections() -> None:
    pool = SuggestionPool(Clock())
    pool.remember_selection(["a"])
    pool.remember_selection(["b"])
    pool.remember_selection(["c"])
    assert pool.recent == [["c"], ["b"]]
