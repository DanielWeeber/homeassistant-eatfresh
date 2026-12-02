# EatFresh

[Deutsch](#deutsch) · [English](#english)

## Deutsch

EatFresh ist eine Integration für Home Assistant. Sie bringt ein eigenes Panel „EatFresh“ in die Seitenleiste: Wochenplan, Kochbuch, Rezeptsuche auf ausgewählten Webseiten, Kochmodus und Einkaufsliste, auf Wunsch mit dem Picnic-Warenkorb. Gespeichert wird alles in [KitchenOwl](https://kitchenowl.org): Rezepte, Essensplan und Einkaufsliste. Die Oberfläche nennt KitchenOwl nicht, bedient wird nur EatFresh.

### Installation über HACS

1. HACS öffnen, oben rechts das Menü wählen, dann **Benutzerdefinierte Repositories**.
2. Adresse `https://github.com/DanielWeeber/homeassistant-eatfresh` eintragen, Typ **Integration**.
3. EatFresh herunterladen und Home Assistant neu starten.

Mindestversion: Home Assistant 2026.11. Getestet mit KitchenOwl 0.8.1. KitchenOwl lädt das Foto eines Rezepts selbst von der Rezeptseite herunter.

### Einrichtung

1. **Einstellungen > Geräte & Dienste > Integration hinzufügen > EatFresh**.
2. Adresse von KitchenOwl (zum Beispiel `https://kitchenowl.example.com`) und einen langlebigen Zugangsschlüssel aus KitchenOwl eingeben.
3. Haushalt und Einkaufsliste wählen.

Danach erscheint „EatFresh“ in der Seitenleiste. Unter **Konfigurieren** wählst du die Rezeptquellen, wie oft EatFresh den Essensplan abgleicht (1 bis 60 Minuten, Standard: jede Minute), die „Standard-Portionen“ (1 bis 12, Standard: 3) und ob EatFresh „Kategorien in KitchenOwl eintragen“ darf (Standard: an).

### Die Oberfläche

Das Panel liegt unter `/eatfresh` und hat vier Bereiche: „Start“, „Woche“, „Rezepte“ und „Einkauf“. Dazu kommen die Rezeptseite mit Kochmodus, die Formulare „Rezept ändern“ und „Neues Rezept“ und die Ansicht „Picnic“. Sprache (Deutsch, sonst Englisch) und helles oder dunkles Aussehen kommen von Home Assistant. Die Oberfläche läuft auf Handy, Tablet und Laptop.

- Adressen der Versionen 0.x (zum Beispiel `/eatfresh/planner`, `/eatfresh/shopping` oder `/eatfresh/collection/<id>`) führen auf die passende neue Seite. Eine unbekannte Adresse führt zu „Start“.
- Ist nach einem Update noch ein Fenster mit der alten Fassung offen, zeigt Home Assistant einmal den Hinweis „EatFresh wurde aktualisiert.“ mit „Neu laden“.

### Start

- „Heute“ zeigt das Gericht des Tages mit „Jetzt kochen“ und „Rezept ansehen“. Ist nichts geplant, steht dort „Heute ist noch nichts geplant.“ mit „Gericht wählen“. Steht für heute eine Notiz im Plan, zeigt „Heute“ die Notiz.
- „Diese Woche“ zeigt, wie viele Tage geplant sind, und jeden Tag mit seinem Gericht. Ein freier Tag öffnet „Gericht wählen“.
- Darunter steht die Zahl der offenen Dinge auf der Einkaufsliste. Fehlen Zutaten geplanter Gerichte dieser Woche noch auf der Liste, setzt „Auf die Liste setzen“ sie darauf.
- Zuletzt kommen die „Ideen fürs Abendessen“ (siehe unten).

### Woche

Die „Woche“ zeigt Montag bis Sonntag (Zeitzone von Home Assistant). Reiter wählen „Diese Woche“, „Nächste“ und die Woche danach. „Letzte“ zeigt die Woche davor, von dort geht es mit „Woche davor“ weiter zurück. Grundlage ist der Essensplan von KitchenOwl.

- **Gericht wählen:** Ein freier Tag oder das Plus am Tag öffnet „Gericht wählen“ mit „Ideen“, „Im Kochbuch“ und nach einer Suche „Neu im Netz“. Ein Gericht aus dem Netz kommt dabei auch ins Kochbuch. Auf der Rezeptseite plant „Einplanen“ ein Rezept an einem Tag dieser oder der nächsten Woche oder an einem „Anderes Datum“ ein.
- **Menü eines Eintrags:** Der Knopf „Mehr zu“ am Eintrag öffnet die „Portionen“ mit **−** und **+**, „Auf anderen Tag verschieben“, „Notiz für diesen Tag“, „Noch ein Gericht für diesen Tag“ und „Aus der Woche nehmen“ (mit „Rückgängig“). Auf breiten Bildschirmen lässt sich ein Eintrag auch auf einen anderen Tag ziehen.
- **Ohne Tag:** Einträge ohne Tag stehen in einer eigenen Zeile „Ohne Tag“, nur wenn es welche gibt. „Tag wählen“ gibt ihnen einen Tag.
- **Zutaten auf die Einkaufsliste:** Jedes Gericht im Plan merkt sich, ob EatFresh seine Zutaten schon auf die Liste gesetzt hat. „Zutaten auf die Einkaufsliste“ überträgt nur die Gerichte der Woche, deren Zutaten noch fehlen, jedes mit seinen Portionen. Ein Rezept, das an zwei Tagen geplant ist, kommt zweimal auf die Liste. Einträge „Ohne Tag“ bleiben außen vor. Ist alles übertragen, steht dort „Die Zutaten stehen auf der Einkaufsliste“. Die Marke wandert beim Verschieben mit, bleibt bei geänderten Portionen und endet, wenn der Eintrag aus dem Plan fällt. Wochen, die mit Version 0.6 ganz übertragen wurden, erkennt EatFresh am Zeitpunkt, an dem KitchenOwl den Eintrag angelegt hat. Einträge, die danach verschoben oder in den Portionen geändert wurden, bietet EatFresh deshalb vielleicht noch einmal an.

Jeder Eintrag mit Tag hat eigene Portionen. „Einplanen“ nimmt die Zahl aus der geöffneten Rezeptseite mit. KitchenOwl speichert die Portionen je Eintrag. Beim Übertrag auf die Einkaufsliste gilt je Eintrag seine Zahl. Ein Eintrag ohne Zahl nimmt den Startwert des Rezepts, und ohne Portionsangabe im Rezept gibt es keinen Zähler. Stehen die Zutaten des Eintrags schon auf der Liste, sagt EatFresh nach einer Änderung: „Die Einkaufsliste ändert sich dadurch nicht.“ Ein Rezept, das du aus der Woche öffnest, öffnet mit der Zahl des Eintrags.

KitchenOwl ändert die Zahl eines vorhandenen Eintrags nicht direkt. Deshalb nimmt EatFresh ihn heraus und legt ihn mit der neuen Zahl wieder an. Klappt das Anlegen nicht, kommt er mit der alten Zahl zurück. Scheitert auch das, meldet EatFresh, dass der Eintrag fehlt, und du planst das Rezept neu ein. Steht dasselbe Rezept zusätzlich „Ohne Tag“ im Plan, lassen sich die Portionen nicht ändern, denn KitchenOwl würde den Eintrag ohne Tag dabei entfernen. Plane ihn zuerst an einem Tag ein oder nimm ihn heraus.

Verschieben: „Auf anderen Tag verschieben“ öffnet das Blatt „Verschieben“ mit den Tagen dieser und der nächsten Woche und „Anderes Datum“. Ein Tipp verschiebt, die Portionen bleiben, die Einkaufsliste bleibt unberührt, „Rückgängig“ verschiebt zurück. Am Zieltag darf schon ein anderes Rezept stehen. Steht dasselbe Rezept dort schon oder zusätzlich „Ohne Tag“, verschiebt EatFresh nicht. KitchenOwl kann den Tag nicht direkt ändern: EatFresh legt den Eintrag am neuen Tag an und nimmt ihn am alten heraus, im Verlauf von KitchenOwl steht das als neu geplant und entfernt. Geht dabei etwas schief, bleibt der Eintrag am alten Tag (im ungünstigsten Fall steht er an beiden Tagen, verloren geht er nie still).

Notiz: Jeder Tag kann eine eigene Zeile als „Notiz“ tragen (höchstens 120 Zeichen), zum Beispiel wenn ihr auswärts esst. Sie darf neben Rezepten stehen. Die Notiz steht nur in EatFresh (nicht in KitchenOwl, im Kalender oder im Sensor). „Notiz löschen“ lässt sich mit „Rückgängig“ zurücknehmen.

### Rezepte

„Rezepte“ hat zwei Reiter:

- „Entdecken“ zeigt die Ideen fürs Abendessen und unter „Worauf hast du Lust?“ eine Kachel je Kategorie mit der Zahl ihrer Rezepte.
- „Kochbuch“ zeigt die Rezepte im Kochbuch, mit „Alle“ und einem Reiter je Kategorie. Den Reiter „Ausgeblendet“ gibt es nur, wenn es ausgeblendete Rezepte gibt.

Suche: Im Feld „Suchen im Kochbuch und im Netz“ sucht EatFresh beim Tippen im Kochbuch (Name, Kategorien, Zutaten). Ab drei Buchstaben und nach einer kurzen Pause sucht es auch auf den eingeschalteten Rezeptseiten. Antwortet eine Seite nicht oder lässt sie keine Abrufe zu, steht das in einem Satz bei den Treffern.

„Rezept hinzufügen“ bietet „Link einfügen“ (ein Rezept von einer Webseite holen) und „Selbst schreiben“ (das Formular „Neues Rezept“).

### Quellen

- Gaumenfreundin, Emmi kocht einfach, Küchengötter: standardmäßig an.
- „Link einfügen“ unter „Rezept hinzufügen“: geht immer, für jede Seite mit Rezeptdaten (schema.org/Recipe).
- Chefkoch: standardmäßig **aus**. Die AGB von Chefkoch (Ziffer 5.1) schränken automatische Abrufe ein. Einschalten geht nur mit einem eigenen Häkchen. Die Nutzung liegt in deiner eigenen Verantwortung. Ist Chefkoch aus, sperrt EatFresh die Quelle über ihre bekannten Hostnamen.

Welche Rezeptseiten durchsucht werden, stellst du in den Optionen der Integration ein, nicht je Suche. Das Suchlimit gilt **je Quelle**: Eine Suche liefert von jeder Quelle höchstens 20 Treffer (im WebSocket-Befehl `eatfresh/search` über `limit` bis 50 einstellbar). Bei drei Quellen kommen also bis zu 60 Treffer zurück, gemischt.

### Sparsame Abrufe

EatFresh ruft Rezeptseiten nur ab, wenn du suchst, ein Rezept aus dem Netz öffnest oder einen Link einfügst, und für die Ideen, wenn du „Start“ oder „Rezepte“ öffnest oder nach einer Weile dorthin zurückkommst. Im Hintergrund ruft EatFresh keine Rezeptseite ab. Je Webseite läuft höchstens ein Abruf gleichzeitig, mit Pause dazwischen. Suchergebnisse bleiben eine Stunde, Rezepte 24 Stunden im Zwischenspeicher. Lehnt eine Seite ab (403, 429, Captcha), versucht EatFresh es nicht noch einmal.

### Ideen fürs Abendessen

Auf „Start“ und unter „Entdecken“ stehen die „Ideen fürs Abendessen“: bis zu 6, davon bis zu 2 neue von den Rezeptseiten und der Rest aus dem Kochbuch (auf breiten Bildschirmen 4 davon). Jede Karte hat ein Herz (ins Kochbuch) und ein Plus (einplanen). „Andere Ideen zeigen“ holt eine neue Auswahl.

- Nur Abendessen: Desserts, Kuchen, Plätzchen, Frühstück, Getränke, Brot und Dips werden aussortiert. Herzhaftes mit Teig (Pizza, Quiche, Lasagne) bleibt.
- Abwechslung: jede Karte eine andere Hauptzutat (Geflügel, Fisch, Nudeln, Gemüse, …). Rezepte, die in den letzten 14 oder nächsten 7 Tagen im Wochenplan stehen, und die Ideen der letzten zwei Auswahlen kommen nicht.
- Neue Rezepte kommen nur aus Suchtreffern von Gaumenfreundin, Emmi kocht einfach und Küchengötter, nie von Chefkoch. EatFresh hält einen Vorrat für 24 Stunden und sucht höchstens 12 Mal je Seite und Tag, nacheinander, und wartet je Abruf der Ideen höchstens 10 Sekunden. Ist eine Seite nicht erreichbar, kommen nur Ideen aus dem Kochbuch.
- WebSocket-Befehl: `eatfresh/suggestions` (`count` 1 bis 10, Standard 5).

### Rezeptseite und Kochmodus

- Die Rezeptseite zeigt Foto, Titel, Zeit, „Zutaten“ und „Zubereitung“. „Zur Quelle“ führt zur Adresse des Rezepts. Antippen einer Zutat hakt sie ab, nur für diesen Besuch.
- Das Herz heißt „Im Kochbuch merken“ und „Aus dem Kochbuch nehmen“. Herausnehmen blendet das Rezept aus, mit „Rückgängig“ (siehe „Ausblenden“).
- „Einplanen“ öffnet die Wahl des Tages. „Kochen“ startet den Kochmodus. Ist das Gericht für heute geplant, steht „Jetzt kochen“ vorn.
- „Zutaten auf die Einkaufsliste“ setzt die Zutaten in der gewählten Portionszahl auf die Liste. Ein Rezept aus dem Netz kommt dabei ins Kochbuch. Ist das Rezept mit derselben Portionszahl geplant und fehlen seine Zutaten noch, gilt der Übertrag für diesen Eintrag im Plan.
- Das Menü „Mehr zum Rezept“ eines Rezepts im Kochbuch bietet „Ändern“, „Kategorien ändern“ und „Ausblenden“ (bei einem ausgeblendeten Rezept „Wieder ins Kochbuch“).
- Kochmodus: zuerst „Alles da?“ mit den Zutaten, dann „Los geht’s“ und ein Schritt nach dem anderen in großer Schrift („Weiter“, am Ende „Fertig“). Der Bildschirm bleibt an, wo der Browser das erlaubt. „Kochen beenden“ führt zurück.

### Rezept ändern und Neues Rezept

„Ändern“ im Menü einer Rezeptseite öffnet „Rezept ändern“, „Selbst schreiben“ unter „Rezept hinzufügen“ öffnet „Neues Rezept“.

- Felder: „Titel“ (Pflicht), „Kurztext“, „Zeit in Minuten“, die Portionen („Für wie viele Portionen ist das Rezept?“, die Zahl rechnet keine Mengen um), „Foto“, die Zutaten mit je zwei Feldern („Menge“ und „Zutat“), Schritte und „Kategorien“.
- Foto: „Foto hinzufügen“ nimmt ein Foto von der Kamera oder aus den Fotos des Geräts. Der Browser verkleinert es, dann nimmt Home Assistant es an (`POST /api/eatfresh/photo`, nur angemeldet, höchstens 3 MB). Mit Pillow schreibt EatFresh das Foto neu als JPEG mit höchstens 1600 px, ohne Metadaten und damit ohne Ortsangabe. Ohne Pillow nimmt es nur JPEG bis 2 MB und schneidet die Metadaten heraus.
- Gesendet werden nur geänderte Felder. Grenzen prüft EatFresh vor dem Senden und zeigt sie am Feld.
- Hat jemand anders das Rezept inzwischen geändert, fragt EatFresh nach („Trotzdem speichern“ oder „Neu laden“), deine Eingaben bleiben stehen.
- Wer das Formular mit ungespeicherten Eingaben verlässt, wird einmal gefragt („Änderungen verwerfen?“). Der Text der Felder bleibt außerdem im Speicher dieser Browser-Sitzung (`sessionStorage`), je Benutzer und Formular, ohne Foto. Beim nächsten Öffnen bietet das Formular „Wiederherstellen“ oder „Verwerfen“ an. Nichts davon geht an Home Assistant oder nach außen.
- „Rückgängig“ nach dem Ändern schreibt den alten Stand zurück, 10 Minuten lang, solange niemand das Rezept geändert hat. „Rückgängig“ nach dem Anlegen blendet das neue Rezept aus. Ein Doppeltipp legt kein zweites Rezept an.
- Eine Zutat, die du aus dem Rezept nimmst oder umbenennst, bleibt als Artikel in KitchenOwl. Ein neues Rezept hat keine Quelle. KitchenOwl entfernt Fotodateien, die an keinem Rezept mehr hängen, selbst einmal im Monat. Ein entferntes oder ersetztes Foto ist danach endgültig weg.

### Kochbuch, Kategorien und Ausblenden

- Das Kochbuch zeigt die Rezepte aus KitchenOwl. Antippen öffnet ein Rezept so, wie es in KitchenOwl gespeichert ist. Die Rezeptseite im Netz wird dafür nicht abgerufen.
- Kategorien: Vorspeise, Hauptspeise, Nachspeise, Vegetarisch, Vegan, Pasta, Suppe, Salat, Backen, Frühstück, dazu eigene. Beim Merken schlägt EatFresh passende Kategorien aus den Angaben der Rezeptseite (Tags, Stichwörter) und dem Titel vor. Der Hinweis „Im Kochbuch gemerkt“ nennt sie und bietet „Kategorien“ zum Ändern an. Nur diese Kategorien kommen als Tags nach KitchenOwl. Vegetarisch und Vegan schlägt EatFresh nur vor, wenn ein ganzer Tag der Rezeptseite genau das sagt (`Vegetarisch`, `vegane Rezepte`) oder die Rezeptdaten es als Ernährungsform angeben. Nie aus den Zutaten, nie aus dem Titel und nie aus Teilen längerer Tags (`Vegane Alternativen`, `vegetarisch möglich`). Es bleibt ein Vorschlag: Bitte prüfen, bevor sich jemand darauf verlässt.
- „Kategorien ändern“ im Menü der Rezeptseite ändert die Kategorien eines Rezepts. „Eigene Kategorie“ legt eine neue an.
- Ein Rezept-Link wird nur einmal gespeichert, egal wie er geschrieben ist (mit oder ohne `www.`, mit Anhängseln wie `utm_…` oder `fbclid`, als AMP-Seite). Bei eingefügten Links übernimmt EatFresh die kanonische Adresse der Seite.
- **Per Link geholt, von selbst gespeichert:** Ein Rezept über „Link einfügen“ und „Rezept holen“ landet ohne weiteres Antippen im Kochbuch. Der Hinweis „Im Kochbuch gespeichert“ nennt die vorgeschlagenen Kategorien und bietet „Kategorien“ und „Rückgängig“ an. „Rückgängig“ blendet das Rezept aus, in KitchenOwl bleibt es. Stand das Rezept schon im Kochbuch, heißt es „Das Rezept stand schon im Kochbuch.“ (ein ausgeblendetes Rezept kommt dabei zurück), und es gibt nichts rückgängig zu machen. Rezepte aus Suchtreffern kommen ins Kochbuch, wenn du sie mit dem Herz merkst, einplanst oder ihre Zutaten auf die Liste setzt.
- **Ausblenden:** Herz aus oder „Ausblenden“ nimmt das Rezept nur aus dem Kochbuch in EatFresh. In KitchenOwl bleibt es. Es steht dann unter „Ausgeblendet“, nicht mehr in Ideen, Suche und Kochbuch, und zählt nicht als gemerkt. „Wieder ins Kochbuch“ oder das Herz holen es zurück. Gelöscht wird nichts.
- **Zutaten gehen nicht verloren:** EatFresh merkt sich die Zutaten jedes Rezepts selbst. Löscht jemand in KitchenOwl einen Artikel, nimmt KitchenOwl ihn aus allen Rezepten. In EatFresh bleibt die Zutat sichtbar (markiert mit „fehlt“), die Suche findet sie, und sie kommt weiter auf die Einkaufsliste (EatFresh trägt sie davor wieder in KitchenOwl ein). Auf der Rezeptseite steht dann ein Hinweis mit „Wiederherstellen“ (trägt die Zutaten wieder in KitchenOwl ein) und „Vergessen“ (EatFresh vergisst sie nach der Rückfrage „Ja, vergessen“; in KitchenOwl ändert sich nichts). Im Formular „Rezept ändern“ stehen solche Zutaten mit „Fehlt im Rezept“; bleiben sie stehen, kommen sie beim Speichern zurück. Das gilt auch, wenn jemand in KitchenOwl eine Zutat absichtlich aus einem Rezept nimmt: EatFresh kann das nicht von einem gelöschten Artikel unterscheiden, zeigt sie weiter und trägt sie beim nächsten Übertrag auf die Einkaufsliste wieder ein (auch aus der Woche und über die Aktion `eatfresh.add_recipe_to_shopping_list`). Dauerhaft weg ist sie erst mit „Vergessen“ oder wenn du sie in „Rezept ändern“ herausnimmst. Das gilt auch, wenn im Rezept in KitchenOwl eine Zutat gegen eine andere getauscht wird: Die alte gilt dann als fehlend. Ein Rezept, das 30 Tage nicht mehr in KitchenOwl steht, vergisst EatFresh. Etwas auf der Einkaufsliste abzuhaken, ändert kein Rezept.

### Portionen

- Auf der Rezeptseite eines Rezepts im Kochbuch steht ein Zähler mit den „Portionen“. Mit **−** und **+** wählst du 1 bis 99. Die Mengen der Zutaten rechnen sich um.
- Ein Rezept öffnet mit den „Standard-Portionen“ (Option, Standard: 3), wenn es in KitchenOwl für 2 bis 8 Portionen gedacht ist. Steht dort 1 oder mehr als 8, öffnet es mit dieser Zahl, denn gemeint ist oft ein ganzer Kuchen oder eine Menge Stück. Hat das Rezept in KitchenOwl keine Portionsangabe oder mehr als 99, gibt es keinen Zähler, und die Mengen bleiben unverändert. EatFresh speichert deine Wahl nicht: Ein neu geöffnetes Rezept beginnt wieder mit dem Startwert, aus der Woche geöffnet mit der Zahl des Eintrags. Weicht die Zahl vom Rezept ab, steht darunter klein „Im Rezept“ mit der Zahl aus dem Rezept.
- Mengen werden auf glatte Werte gerundet: g und ml in Schritten (1 unter 20, 5 unter 250, 10 unter 1000, 50 ab 1000), kg und l in Schritten von 0,05 (unter 1 wird daraus g oder ml), EL, TL, Tasse und andere Maße in halben Schritten, Prisen ganz. Unteilbares (Dose, Packung, Becher, Glas, Bund, Zehe, Stück, Ei) wird auf ganze Stück **aufgerundet**, denn 1,5 Dosen kann man nicht kaufen. Liegt die Zahl bis 0,1 über einer ganzen Zahl, rundet EatFresh ab (2,08 wird 2). Weicht die ganze Zahl um mehr als 0,01 von der genauen ab, steht hinter der Menge dezent „gerechnet“ mit der genauen Zahl.
- Als Menge liest EatFresh auch Bereiche und Brüche (`2-3`, `1/2`), ein Dezimalkomma (`1,5 kg`), einen Tausenderpunkt (`1.000 g`) und eine Einheit ohne Zahl (`Bund` zählt als 1 und wird zu `3 Bund`, nur `Prise` bleibt `Prise`). Ein einzelnes Wort nach der Zahl zählt als Stück (`3 Eier`). Weitere Wörter nach einer bekannten Einheit bleiben stehen, nur die Zahl ändert sich (`2 EL gehäuft`).
- **Das Rezept in KitchenOwl bleibt unverändert.** EatFresh schreibt wegen der Portionen weder die Portionsangabe noch Zutaten eines Rezepts.
- Auf die Einkaufsliste kommen die umgerechneten Mengen. Was EatFresh nicht als Menge lesen kann, bleibt wie es ist.

### Einkauf

Die Ansicht „Einkauf“ zeigt die Einkaufsliste aus KitchenOwl. Ohne Picnic ist sie einfach eine Liste zum Abhaken.

- **Etwas hinzufügen:** Ins Feld „Etwas hinzufügen“ tippst du einen Eintrag mit oder ohne Menge (`Milch 2 l`, `2 l Milch`, `Milch, 2 l`, höchstens 120 Zeichen). EatFresh liest daraus Name und Menge, der Name bleibt, wie getippt. Mehlsorten wie `Mehl Type 405` bleiben im Namen. Steht der Name schon auf der Liste, zählt die Menge dazu. Vorschläge kommen aus „Erledigt“ und den Zutaten des Kochbuchs. Ein neuer Name legt in KitchenOwl einen Artikel an, der dort bleibt, auch mit Tippfehler, denn EatFresh löscht nie einen Artikel.
- **„Im Laden“:** Die Einträge stehen nach Gängen wie Obst und Gemüse, Milchprodukte oder Gewürze, in der Reihenfolge eines Supermarkts, Unbekanntes unter Sonstiges. Zuerst gilt die Kategorie, die der Artikel in KitchenOwl schon hat. Hat er keine, sortiert EatFresh nach dem Namen.
- **„Nach Rezept“:** Die Einträge stehen bei dem Rezept, das sie auf die Liste gesetzt hat, mit seinem Tag, der Rest unter „Ohne Rezept“. Eine Zutat mehrerer Rezepte steht einmal, beim Rezept mit dem frühesten Tag, mit „auch für“ und den anderen Rezepten. Die Liste zeigt dabei nur die ganze Menge, nie einen Teil je Rezept. Die Herkunft kennt EatFresh nur für Zutaten, die es ab Version 1.0 selbst überträgt. Je Rezept wählst du „Selbst“ oder „Picnic“ (Standard: „Selbst“). Die Wahl ordnet nur und hakt in der Ansicht „Picnic“ vor, nichts geht dadurch an Picnic. Sie gilt, solange ein Eintrag des Rezepts auf der Liste oder unter „Erledigt“ steht, höchstens 30 Tage.
- **Eintrag ändern:** Der Knopf „Mehr zu“ an einem Eintrag öffnet ein Blatt: „Menge“ ändern (höchstens 60 Zeichen, der Name bleibt), „Gang ändern“ und „Von der Liste nehmen“ (ohne „Erledigt“). Eine andere Wahl des Gangs gilt für die Zutat, bis du sie wieder änderst. Jede Änderung und jedes Abhaken bietet „Rückgängig“ (10 Minuten, bis zu einem Neustart von Home Assistant).
- **Abhaken:** Der runde Knopf hakt einen Eintrag ab. EatFresh liest dafür die Liste und nimmt den Eintrag sofort von der Einkaufsliste in KitchenOwl, wenn er dort steht. Unter „Erledigt“ steht er noch 3 Tage. Antippen setzt ihn dort zurück auf die Liste. Die Mengen zählen dabei zusammen, wenn der Artikel inzwischen wieder auf der Liste steht.
- **Neu laden:** Öffnen der Ansicht, Herunterziehen und „Neu laden“ lesen die Liste und räumen auf (siehe unten). Solange die Ansicht offen ist, liest EatFresh die Liste alle 20 Sekunden neu und schreibt dabei nichts.
- **Was EatFresh in KitchenOwl schreibt:** Kategorien, solange „Kategorien in KitchenOwl eintragen“ an ist. Das passiert, wenn du „Gang ändern“ nutzt, und nach einem Übertrag auf die Liste oder einem neuen getippten Artikel für Artikel, die noch keine Kategorie haben (höchstens 40, im Hintergrund, ein Fehler hält den Übertrag nicht auf). Fehlt die Kategorie, legt EatFresh sie an. Eine Kategorie, die ein Artikel schon hat, ändert EatFresh nie von selbst. Schiebst du einen Eintrag nach Sonstiges, leert EatFresh seine Kategorie in KitchenOwl. Ist die Option aus, ändert EatFresh dort keine Kategorie.
- **Was EatFresh von der Liste nimmt:** abgehakte Einträge und solche, die du mit „Von der Liste nehmen“ entfernst, sofort; Einträge im Picnic-Warenkorb 3 Tage nach dem Senden, aber nur, wenn ihr Mengentext noch derselbe ist wie beim Senden. Einträge, die aus Version 0.4 stammen (dort wurde kein Mengentext gemerkt), nimmt EatFresh nie von der Liste, ihre Markierung fällt nach 3 Tagen weg. Das Aufräumen passiert beim Öffnen der Ansicht „Einkauf“ oder „Picnic“, beim Herunterziehen, mit „Neu laden“ und vor einem Übertrag auf die Liste, nie beim Nachladen von selbst und nie nach der Uhr im Hintergrund. **EatFresh löscht nie einen Artikel und nie ein Rezept.** Ein Artikel, der von der Liste geht, bleibt in KitchenOwl und in seinen Rezepten.

### Picnic

Wer bei Picnic einkauft, legt aus EatFresh Produkte in den Picnic-Warenkorb. In „Einkauf“ führt „An Picnic geben“ zur Ansicht „Picnic“.

- **Voraussetzung:** In Home Assistant ist die Picnic-Integration eingerichtet und angemeldet. EatFresh bekommt keine eigenen Picnic-Zugangsdaten, es nutzt die Picnic-Integration. Ohne sie läuft „Einkauf“ ohne die Picnic-Teile, und „Picnic“ sagt „Picnic ist nicht eingerichtet“.
- **Wer es benutzen kann:** Jeder angemeldete Nutzer von Home Assistant kann „Einkauf“ und „Picnic“ benutzen und damit Produkte suchen, in den Picnic-Warenkorb legen und wieder herausnehmen, auch Kinder oder Gäste mit eigenem Zugang. EatFresh prüft dabei keine Rechte, und Home Assistant kann das Panel nicht für einzelne Nutzer sperren. Wer das nicht möchte, richtet die Picnic-Integration nicht ein.
- **Die Ansicht:** „Für Picnic“ zeigt die Einträge der Rezepte mit „Picnic“, angehakt. „Kaufst du selbst“ und „Nie bei Picnic“ lassen sich aufklappen, „Vielleicht im Warenkorb“ steht eigens. Ein Kästchen je Eintrag entscheidet, was mitgeht. Oben stehen die Zahl der Produkte und die Summe.
- **Produkt wählen:** Für jede Zutat wählst du einmal mit „Produkt wählen“ ein Picnic-Produkt aus (Name, Packungsgröße, Preis), über „Suchen“. EatFresh merkt sich die Wahl („Gemerkt“), „Vergessen“ nimmt sie zurück. Ein Tipp auf das gewählte Produkt (Name und Packung in der Zeile) öffnet das Blatt wieder, dort wählst du neu. Die Stückzahl ist ein Vorschlag aus Menge und Packungsgröße und lässt sich mit **−** und **+** ändern. Steht auf der Liste eine Zahl mit Packungs-Einheit (`2 Dose`), heißt sie Packungen des Produkts, auch wenn dieses in Stück angegeben ist. Eine Stückzahl, die du selbst änderst, merkt sich EatFresh fest für die Zutat. „Nie bei Picnic kaufen“ nimmt eine Zutat dauerhaft aus. Unter „Nie bei Picnic“ holt „Wieder aufnehmen“ sie zurück.
- **Warenkorb füllen:** „In den Picnic-Warenkorb“ legt die angehakten Produkte nacheinander in den Warenkorb, mit kurzer Pause dazwischen, in Teilen von höchstens 60 Einträgen. Vorher fragt EatFresh „In den Picnic-Warenkorb legen?“ mit Zahl der Produkte und Summe. Erst „In den Warenkorb legen“ sendet. Vor dem ersten Produkt liest EatFresh den Picnic-Warenkorb einmal, damit es weiß, wie viele Stücke schon darin liegen. Klappt das nicht, legt EatFresh nichts hinein und sagt das. Nach jedem Produkt liest EatFresh den Warenkorb aus der Antwort von Picnic. Nur wenn das Produkt dort in der erwarteten Stückzahl liegt (Stücke, die schon vorher darin lagen, mitgezählt), gilt der Eintrag als „Im Picnic-Warenkorb“. Zeilen im Warenkorb ohne erkennbare Stückzahl stören die anderen Produkte nicht. Steht das gewählte Produkt selbst in so einer Zeile, legt EatFresh es nicht hinein. Die Einträge bleiben 3 Tage auf der KitchenOwl-Liste, danach nimmt EatFresh sie herunter, aber nur, wenn ihr Mengentext noch derselbe ist wie beim Senden. Hat ein späterer Übertrag dazugezählt, gilt der Eintrag sofort wieder als offen, mit dem Hinweis „Schon im Warenkorb“ und der Menge, die hineinging. Er ist dann nicht zum Senden vorgewählt, damit nichts doppelt im Warenkorb landet. Dann lässt er sich noch einmal senden.
- **Kleinere Packung:** Braucht die letzte Packung nur einen kleinen Rest (höchstens 60 % ihres Inhalts), steht beim Eintrag, dass für den Rest eine kleinere Packung reicht. „Wählen“ öffnet die Produktsuche, Treffer mit „reicht für den Rest“ stehen oben. EatFresh merkt sich die Wahl wie das Hauptprodukt, der Eintrag bekommt eine zweite Zeile „Kleinere Packung“ mit eigener Stückzahl, und „Entfernen“ im Blatt nimmt sie wieder weg. Beim Senden gehen beide Produkte nacheinander in den Warenkorb. Klappt das zweite nicht, bleibt das erste im Warenkorb, und EatFresh meldet den Fehler. „Rückgängig“ nimmt beide heraus. Der Vorschlag kommt aus den Mengen, die EatFresh selbst auf die Liste gesetzt hat. Hat jemand die Liste von Hand geändert, gibt es keinen Vorschlag, und mit einer festen, gemerkten Stückzahl auch nicht.
- **Beim ersten Fehler hört EatFresh auf:** Antwortet Picnic nicht, nicht rechtzeitig oder nicht lesbar, lehnt es die Anmeldung ab oder legt es ein Produkt nicht in den Warenkorb (zum Beispiel, weil es nicht lieferbar ist), schickt EatFresh nichts mehr an Picnic. Die übrigen Produkte werden nicht versucht und bleiben angehakt. Auch eine fehlgeschlagene Suche wiederholt EatFresh nicht von selbst.
- **Vielleicht im Warenkorb:** Antwortet Picnic nicht rechtzeitig oder nicht eindeutig, kann das Produkt trotzdem im Warenkorb liegen. Der Eintrag zeigt dann „Vielleicht im Warenkorb: Picnic hat nicht eindeutig geantwortet. Sieh in der Picnic-App nach und nimm es bei Bedarf dort heraus.“ EatFresh legt ihn nicht von selbst noch einmal hinein und nimmt ihn auch nicht heraus. Nach 3 Tagen fällt die Markierung weg, der Eintrag bleibt auf der Liste. Liegt er nicht im Warenkorb, tippe auf „Ist nicht im Warenkorb“, dann kannst du ihn noch einmal senden. Das passiert auch, wenn sich der Warenkorb verändert hat, das Produkt aber nicht in der erwarteten Stückzahl darin steht, zum Beispiel weil Picnic es im Warenkorb unter einer anderen Nummer führt als in der Suche. Dass ein Produkt sicher nicht hineingelegt wurde, meldet EatFresh nur, wenn Picnic ausdrücklich abgelehnt hat oder der Warenkorb ganz unverändert geblieben ist.
- **Rückgängig:** „Rückgängig“ gibt es nur für Einträge im Picnic-Warenkorb, je Eintrag in „Einkauf“ bei „Im Picnic-Warenkorb“ und gleich nach dem Senden als „Alles rückgängig“. Die Markierung gilt 3 Tage. Es nimmt die Stückzahl heraus, die EatFresh hineingelegt hat, nie mehr. Picnic zieht diese Zahl einfach ab: Hast du das Produkt inzwischen in der Picnic-App geändert, nimm es lieber dort heraus, sonst können auch Stücke wegfallen, die du selbst hineingelegt hast. Vorher liest EatFresh den Warenkorb einmal. Liegen dort weniger Stücke, als EatFresh hineingelegt hat, nimmt es nichts heraus, und der Eintrag zeigt „Vielleicht im Warenkorb“. Ist die Antwort auf „Rückgängig“ unklar oder ist die Stückzahl darin nicht um die gesendete Zahl gesunken, zeigt der Eintrag ebenfalls „Vielleicht im Warenkorb“, und EatFresh nimmt nichts mehr heraus.
- **Es wird nie bestellt.** „EatFresh bestellt nie. Du prüfst den Warenkorb und bestellst selbst in der Picnic-App.“ EatFresh bucht kein Lieferfenster und bezahlt nichts. Prüfe den Warenkorb vor jeder Bestellung in der Picnic-App. Ändere während des Sendens nichts in der Picnic-App, sonst kann EatFresh den Stand des Warenkorbs falsch einschätzen.
- **Sparsam:** EatFresh ruft Picnic nur auf, wenn du suchst, den Warenkorb füllst oder etwas rückgängig machst, nie im Hintergrund. Öffnen einer Ansicht und Neuladen der Liste rufen Picnic nicht auf. Ein Lauf liest den Warenkorb einmal und legt dann jedes Produkt mit einem eigenen Aufruf hinein. „Rückgängig“ liest den Warenkorb einmal und nimmt dann heraus. Es läuft immer nur ein Aufruf: Hängt einer, wartet EatFresh, bis er zu Ende ist, bevor der nächste an Picnic geht. Bleibt Picnic in EatFresh deshalb lange beschäftigt, hilft ein Neustart von Home Assistant. Lehnt Picnic die Anmeldung ab, in Home Assistant die Picnic-Integration neu anmelden.
- **Eigene Verantwortung:** Die Picnic-Integration nutzt eine nicht öffentliche Schnittstelle der Picnic-App. Picnic kann sie jederzeit ändern, dann gehen Suche oder Warenkorb nicht mehr, bis die Integration angepasst ist. Automatische Zugriffe können gegen die AGB von Picnic verstoßen. Bitte lies die AGB von Picnic und entscheide selbst, ob und mit welchem Konto du das nutzt.

### Was EatFresh in KitchenOwl ändert

Schreiben in KitchenOwl tut EatFresh nur, wenn du es in EatFresh antippst oder eine Aktion von EatFresh aufrufst. Ausnahmen sind die Kategorien nach einem Übertrag (siehe „Einkauf“) und das Aufräumen der Liste beim Öffnen von „Einkauf“ oder „Picnic“.

- Rezepte: ein Rezept von einer Webseite speichern, mit Kategorien als Tags; ein Rezept ändern (Titel, Kurztext, Zeit, Portionen, Foto, Zutaten, Schritte, Kategorien), dabei dürfen einzelne Zutaten aus dem Rezept verschwinden; ein eigenes Rezept anlegen; ein Foto hochladen; fehlende Zutaten wiederherstellen.
- Essensplan: einplanen, Portionen ändern, verschieben, herausnehmen.
- Einkaufsliste: Zutaten übertragen, getippte Einträge setzen (ein neuer Name legt einen Artikel an), Menge ändern, abhaken, zurück auf die Liste setzen, einen Eintrag entfernen, Rückgängig.
- Artikel: Kategorien, solange die Option an ist.

**EatFresh löscht nie ein Rezept, nie einen Artikel und nie eine Datei.** Entfernt wird nur ein Eintrag der Einkaufsliste oder ein Eintrag des Essensplans. Der Abgleich des Essensplans und das Nachladen der Liste lesen nur.

### Fotos

EatFresh zeigt Fotos in zwei Breiten, 480 und 1200 px. Beim ersten Abruf holt Home Assistant das Original einmal (dieselben Bilder wie bisher, keine neue Adresse), verkleinert es mit Pillow und legt beide Breiten als JPEG im Zwischenspeicher `<config>/.cache/eatfresh/images` ab, höchstens 300 MB. Die am längsten nicht genutzten Dateien fallen zuerst weg. Der Ordner darf jederzeit gelöscht werden, er baut sich beim nächsten Abruf neu auf. Pillow ist optional und steht nicht in den `requirements`. Ohne Pillow kommen die Fotos unverändert, es entsteht kein Zwischenspeicher, und eigene Fotos nimmt EatFresh nur als JPEG bis 2 MB an.

### Kalender und Sensor

Das Gerät „EatFresh“ hat zwei Entitäten:

- Kalender **Wochenplan**: ein ganztägiger Termin je geplantem Rezept.
- Sensor **Heute**: die Namen der heutigen Gerichte mit Komma, sonst unbekannt. Das Attribut `recipes` enthält je Gericht `kitchenowl_id`, `name`, `image`, `image_small` (kleines Foto, 480 px breit) und `servings` (die Portionen des Eintrags, sonst der Startwert des Rezepts, sonst unbekannt). Das Attribut `week` listet die Gerichte von heute bis in sechs Tagen nach Datum, je Gericht `date`, `recipe_id`, `name` und `servings`.

EatFresh holt den Essensplan jede Minute (einstellbar unter **Konfigurieren**) und sofort nach jeder Änderung in EatFresh. Eine Änderung in der KitchenOwl-App ist so nach etwa einer Minute in Kalender, Sensor und Karten zu sehen. Jeder Abgleich ist eine einzige Anfrage an KitchenOwl. Ist KitchenOwl nicht erreichbar, sind beide Entitäten nicht verfügbar. Lehnt KitchenOwl den Zugangsschlüssel ab, fragt Home Assistant nach einem neuen.

Zur Diagnose gibt es den Sensor `sensor.eatfresh_version` (unter Diagnose am Gerät EatFresh): Sein Zustand ist die installierte Version. Die Attribute nennen die Speicher-Version, ob der letzte Abruf des Essensplans geklappt hat, und die Startzeit.

### Karten fürs Dashboard

EatFresh lädt zwei Karten automatisch auf allen Dashboards. Die Wochenkarte öffnet die „Woche“ in EatFresh, ein Gericht der Heute-Karte seine Rezeptseite.

```yaml
type: custom:eatfresh-week-card
title: Wochenplan
days: 7
```

```yaml
type: custom:eatfresh-today-card
title: Heute gibt es
```

`title` und `days` sind freiwillig.

### Aktionen

- `eatfresh.import_recipe` mit `url`: Rezept in KitchenOwl speichern. Antwort: `kitchenowl_id`, `title`, `created`.
- `eatfresh.add_recipe_to_shopping_list` mit `recipe_id` und `servings` (freiwillig, 1 bis 99): Zutaten auf die Einkaufsliste, auf `servings` umgerechnet. Antwort: `added`.
- `eatfresh.search_collection` mit `query`, `limit` und `name_only` (alle freiwillig): Kochbuch nach Name oder Zutat durchsuchen, Groß- und Kleinschreibung egal. Mit `name_only: true` trifft `query` nur den Namen, nicht die Zutaten (Standard `false`). Ohne `query` kommt das ganze Kochbuch, ausgeblendete Rezepte fehlen. `limit` begrenzt die Zahl der Rezepte in der Antwort (1 bis 200, Standard 50). Antwort: `recipes` mit `recipe_id`, `name`, `time`, `yields`, `tags` und `planned_dates` (Tage als `YYYY-MM-DD`), dazu `total` (Zahl aller Treffer). Ist nur der Essensplan nicht ladbar, bleibt `planned_dates` leer.
- `eatfresh.get_planner` mit `start_date` (freiwillig, Standard heute) und `days` (1 bis 31, Standard 7): Essensplan lesen. Antwort: `start_date`, `days`, `entries` mit `date`, `recipe_id`, `name`, `servings` sowie `unscheduled` (Rezepte ohne Tag) mit `recipe_id`, `name`, `servings`.
- `eatfresh.plan_recipe` mit `recipe_id`, `date` und `servings` (freiwillig, 1 bis 99): Rezept an einem Tag einplanen, für `servings` Portionen. Antwort: `recipe_id`, `date`.
- `eatfresh.unplan_recipe` mit `recipe_id` und `date` (freiwillig): Rezept von einem Tag nehmen, ohne `date` den Eintrag ohne Tag. Das Rezept selbst bleibt. Antwort: `recipe_id`, `date`.

`recipe_id` ist die ID in KitchenOwl. Ohne `servings` gilt der Startwert des Rezepts (siehe „Portionen“): Die Mengen auf der Liste sind dann auf diese Zahl umgerechnet und nicht mehr die Mengen des Rezepts unverändert. Hat das Rezept in KitchenOwl keine Portionsangabe (oder mehr als 99), werden `servings` ignoriert, und die Mengen bleiben unverändert. `servings` ist eine ganze Zahl von 1 bis 99. Die Aktionen nehmen auch `3.0`, aber nicht `2.5`. Es gehen nur Rezepte des eigenen Kochbuchs. Kalender und Sensor zeigen eine Änderung sofort. `search_collection` und `get_planner` brauchen eine Antwortvariable (`response_variable`).

Beispiel: ein Skript, das ein Nudelgericht für morgen für vier Portionen einplant und die nächsten drei Tage meldet.

```yaml
alias: Nudeln für morgen
sequence:
  - action: eatfresh.search_collection
    data:
      query: nudeln
    response_variable: found
  - if: '{{ found.recipes | count > 0 }}'
    then:
      - action: eatfresh.plan_recipe
        data:
          recipe_id: '{{ found.recipes[0].recipe_id }}'
          date: '{{ (now() + timedelta(days=1)).date().isoformat() }}'
          servings: 4
      - action: eatfresh.get_planner
        data:
          days: 3
        response_variable: plan
      - action: persistent_notification.create
        data:
          message: |-
            {% for item in plan.entries %}{{ item.date }}: {{ item.name }} ({{ item.servings }})
            {% endfor %}
```

### Für Entwickler

Release: Version in `manifest.json` und `const.py` setzen, den Abschnitt `## X.Y.Z (Datum)` in `CHANGELOG.md` ergänzen, `release.json` anpassen, nach `main` schieben und danach den Tag `vX.Y.Z` schieben. Der Workflow `release.yaml` veröffentlicht das GitHub-Release, sobald `pytest`, `panel`, `hassfest` und `hacs` grün sind. Ist ein geplanter Lauf von `hassfest` oder `hacs` am selben Commit rot: den Lauf neu starten und den Workflow danach von Hand mit dem Tag wiederholen. Bau der Oberfläche: Node-Version aus `frontend/.nvmrc`, dann `npm ci` und `npm run build` im Ordner `frontend`. Es entstehen genau zwei Dateien, `eatfresh-panel.js` (Panel) und `eatfresh-cards.js` (Karten). Die gebauten Dateien müssen dabei unverändert bleiben.

### Lizenz

EatFresh steht unter der MIT-Lizenz, siehe [`LICENSE`](LICENSE). Die Panel-Datei und die Karten-Datei enthalten gebündelte Pakete Dritter (Lit, tslib; die Karten-Datei zusätzlich Material Design Icons). Die Schrift des Panels, Archivo, liegt als zwei Schriftdateien bei und steht unter der SIL Open Font License 1.1. Die Lizenzhinweise stehen in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## English

EatFresh is a Home Assistant integration. It adds its own "EatFresh" panel to the sidebar: week plan, cookbook, recipe search on selected websites, cooking mode and shopping list, optionally with the Picnic cart. Everything is stored in [KitchenOwl](https://kitchenowl.org): recipes, meal plan and shopping list. The interface does not name KitchenOwl; you only use EatFresh.

### Installation with HACS

1. Open HACS, choose the menu in the top right corner, then **Custom repositories**.
2. Add `https://github.com/DanielWeeber/homeassistant-eatfresh` with type **Integration**.
3. Download EatFresh and restart Home Assistant.

Minimum version: Home Assistant 2026.11. Tested with KitchenOwl 0.8.1. KitchenOwl downloads the photo of a recipe itself from the recipe page.

### Setup

1. **Settings > Devices & services > Add integration > EatFresh**.
2. Enter the KitchenOwl address (for example `https://kitchenowl.example.com`) and a long-lived access token from KitchenOwl.
3. Choose the household and the shopping list.

"EatFresh" then appears in the sidebar. Use **Configure** to choose the recipe sources, how often EatFresh fetches the meal plan (1 to 60 minutes, default: every minute), the "Default servings" (1 to 12, default: 3) and whether EatFresh may "Write categories to KitchenOwl" (default: on).

### The interface

The panel lives under `/eatfresh` and has four sections: "Home", "Week", "Recipes" and "Shopping". On top of these there are the recipe page with the cooking mode, the forms "Change recipe" and "New recipe" and the view "Picnic". Language (German, otherwise English) and light or dark look come from Home Assistant. The interface works on phone, tablet and laptop.

- Addresses of the 0.x versions (for example `/eatfresh/planner`, `/eatfresh/shopping` or `/eatfresh/collection/<id>`) lead to the matching new page. An unknown address leads to "Home".
- If a window with the old build is still open after an update, Home Assistant shows the note "EatFresh was updated." once, with "Reload".

### Home

- "Today" shows the dish of the day with "Cook now" and "View recipe". If nothing is planned, it says "Nothing is planned for today yet." with "Choose a dish". If there is a note for today in the plan, "Today" shows the note.
- "This week" shows how many days are planned and every day with its dish. A free day opens "Choose a dish".
- Below is the number of open things on the shopping list. If ingredients of planned dishes of this week are still missing on the list, "Put on the list" puts them there.
- Last come the "Dinner ideas" (see below).

### Week

"Week" shows Monday to Sunday (time zone of Home Assistant). Tabs choose "This week", "Next" and the week after. "Last" shows the week before; from there "Week before" goes further back. The data is the meal plan of KitchenOwl.

- **Choose a dish:** a free day or the plus on a day opens "Choose a dish" with "Ideas", "In the cookbook" and, after a search, "New on the web". A dish from the web goes into the cookbook as well. On the recipe page, "Plan" puts a recipe on a day of this or the next week or on "Another date".
- **Menu of an entry:** the button "More about" on the entry opens the "Servings" with **−** and **+**, "Move to another day", "Note for this day", "One more dish for this day" and "Take out of the week" (with "Undo"). On wide screens an entry can also be dragged to another day.
- **No day:** entries without a day are in a row of their own, "No day", only when there are any. "Choose a day" gives them a day.
- **Ingredients to the shopping list:** every dish in the plan remembers whether EatFresh put its ingredients on the list already. "Ingredients to the shopping list" sends only the dishes of the week whose ingredients are still missing, each with its servings. A recipe planned on two days goes on the list twice. Entries under "No day" are left out. When everything is sent, it says "The ingredients are on the shopping list". The mark moves with the entry, stays when the servings change and ends when the entry leaves the plan. Weeks sent completely with version 0.6 are recognised by the time KitchenOwl created the entry, so EatFresh may offer entries moved or with changed servings after that once more.

Every entry with a day has its own servings. "Plan" takes the number from the open recipe page along. KitchenOwl stores the servings per entry. When ingredients go to the shopping list, each entry counts with its own number. An entry without a number takes the start value of its recipe, and without servings in the recipe there is no counter. If the ingredients of the entry are on the list already, EatFresh says after a change: "This does not change the shopping list." A recipe you open from the week opens with the number of the entry.

KitchenOwl does not change the number of an existing entry directly. So EatFresh takes the entry out and creates it again with the new number. If creating fails, the entry comes back with the old number. If that fails too, EatFresh says the entry is missing, and you plan the recipe again. If the same recipe is in the plan under "No day" as well, the servings cannot be changed, because KitchenOwl would remove the entry without a day. Plan it on a day first or take it out.

Moving: "Move to another day" opens the sheet "Move" with the days of this and the next week and "Another date". One tap moves it; the servings stay, the shopping list is not touched, "Undo" moves it back. Another recipe may already be on the target day. If the same recipe is already there or also under "No day", EatFresh does not move it. KitchenOwl cannot change the day directly: EatFresh creates the entry on the new day and takes it off the old one, which KitchenOwl's history shows as planned and removed. If something fails, the entry stays on the old day (at worst it is on both days; it is never lost silently).

Note: every day can carry a line of your own as a "Note" (at most 120 characters), for example when you eat out. It may stand next to recipes. The note stays in EatFresh only (not in KitchenOwl, the calendar or the sensor). "Delete note" can be taken back with "Undo".

### Recipes

"Recipes" has two tabs:

- "Discover" shows the dinner ideas and, under "What do you feel like?", a tile per category with its number of recipes.
- "Cookbook" shows the recipes in the cookbook, with "All" and a tab per category. The tab "Hidden" is there only when there are hidden recipes.

Search: in the field "Search the cookbook and the web", EatFresh searches the cookbook while you type (name, categories, ingredients). From three letters on and after a short pause it also searches the recipe sites that are switched on. If a site does not answer or allows no requests, one sentence next to the hits says so.

"Add a recipe" offers "Paste a link" (get a recipe from a website) and "Write it yourself" (the form "New recipe").

### Sources

- Gaumenfreundin, Emmi kocht einfach, Küchengötter: on by default.
- "Paste a link" under "Add a recipe": always available, for any page with recipe data (schema.org/Recipe).
- Chefkoch: **off** by default. The Chefkoch terms of use (section 5.1) restrict automated access. You can only turn it on with an extra checkbox. You use it at your own responsibility. While Chefkoch is off, EatFresh blocks the source by its known host names.

Which recipe sites are searched is set in the options of the integration, not per search. The search limit applies **per source**: a search returns at most 20 hits from each source (up to 50 with `limit` in the WebSocket command `eatfresh/search`). With three sources you get up to 60 hits, mixed.

### Gentle on websites

EatFresh only loads recipe pages when you search, open a recipe from the web or paste a link, and for the ideas when you open "Home" or "Recipes" or come back there after a while. It loads no recipe page in the background. Only one request per website runs at a time, with a pause between requests. Search results are cached for one hour, recipes for 24 hours. When a site refuses (403, 429, captcha), EatFresh does not retry.

### Dinner ideas

"Home" and "Discover" show the "Dinner ideas": up to 6, up to 2 of them new from the recipe sites and the rest from the cookbook (4 of them on wide screens). Each card has a heart (into the cookbook) and a plus (plan it). "Show other ideas" picks again.

- Dinner only: desserts, cakes, cookies, breakfast, drinks, bread and dips are left out. Savory dishes with dough (pizza, quiche, lasagne) stay.
- Variety: each card has a different main ingredient (poultry, fish, pasta, vegetables, ...). Recipes planned in the last 14 or next 7 days, and the ideas of the last two picks, are left out.
- New recipes come only from search hits of Gaumenfreundin, Emmi kocht einfach and Küchengötter, never from Chefkoch. EatFresh keeps a pool for 24 hours, searches at most 12 times per site and day, one request after the other, and waits at most 10 seconds per request for ideas. If a site cannot be reached, only ideas from the cookbook are shown.
- WebSocket command: `eatfresh/suggestions` (`count` 1 to 10, default 5).

### Recipe page and cooking mode

- The recipe page shows photo, title, time, "Ingredients" and "Method". "To the source" leads to the address of the recipe. Tapping an ingredient ticks it off, for this visit only.
- The heart says "Keep in the cookbook" and "Take out of the cookbook". Taking out hides the recipe, with "Undo" (see "Hide" below).
- "Plan" opens the choice of the day. "Cook" starts the cooking mode. If the dish is planned for today, "Cook now" comes first.
- "Ingredients to the shopping list" puts the ingredients on the list in the chosen number of servings. A recipe from the web goes into the cookbook as well. If the recipe is planned with the same servings and its ingredients are still missing, this counts for that entry of the plan.
- The menu "More about the recipe" of a recipe in the cookbook offers "Change", "Change categories" and "Hide" ("Back into the cookbook" for a hidden recipe).
- Cooking mode: first "Everything there?" with the ingredients, then "Let’s go" and one step after the other in large type ("Next", at the end "Done"). The screen stays on where the browser allows it. "Stop cooking" leads back.

### Change recipe and New recipe

"Change" in the menu of a recipe page opens "Change recipe"; "Write it yourself" under "Add a recipe" opens "New recipe".

- Fields: "Title" (required), "Short text", "Time in minutes", the servings ("How many servings is the recipe for?"; the number calculates no amounts), "Photo", the ingredients with two fields each ("Amount" and "Ingredient"), steps and "Categories".
- Photo: "Add a photo" takes a photo from the camera or from the photos of the device. The browser makes it smaller, then Home Assistant takes it (`POST /api/eatfresh/photo`, signed-in users only, at most 3 MB). With Pillow EatFresh writes the photo anew as JPEG of at most 1600 px, without metadata and so without location. Without Pillow it only takes JPEG up to 2 MB and cuts the metadata out.
- Only changed fields are sent. Limits are checked before sending and shown at the field.
- If somebody else changed the recipe in the meantime, EatFresh asks ("Save anyway" or "Reload"); your input stays.
- Leaving the form with unsaved input asks once ("Discard the changes?"). The text of the fields is also kept in the storage of this browser session (`sessionStorage`), per user and per form, without the photo. On the next visit the form offers "Restore" or "Discard". None of it goes to Home Assistant or anywhere else.
- "Undo" after a change writes the old state back, for 10 minutes, as long as nobody changed the recipe. "Undo" after creating hides the new recipe. A double tap does not create a second recipe.
- An ingredient you take out of the recipe or rename stays as an article in KitchenOwl. A new recipe has no source. KitchenOwl itself removes photo files that no recipe uses once a month, so a removed or replaced photo is gone for good after that.

### Cookbook, categories and hiding

- The cookbook shows the recipes stored in KitchenOwl. Tap a recipe to open it as stored in KitchenOwl. The recipe page on the web is not loaded for this.
- Categories: Starter, Main course, Dessert, Vegetarian, Vegan, Pasta, Soup, Salad, Baking, Breakfast, plus your own. When you keep a recipe, EatFresh suggests categories from what the recipe page says (tags, keywords) and from the title. The note "Kept in the cookbook" names them and offers "Categories" to change them. Only these categories become tags in KitchenOwl. Vegetarian and Vegan are only suggested when a whole tag of the recipe page says exactly that (`Vegetarian`, `vegan recipes`) or the recipe data names it as the diet. Never from the ingredients, never from the title and never from parts of longer tags (`vegan alternatives`, `can be made vegetarian`). It stays a suggestion: please check before anyone relies on it.
- "Change categories" in the menu of the recipe page changes the categories of a recipe. "Own category" adds a new one.
- A recipe link is saved only once, however it is written (with or without `www.`, with additions such as `utm_…` or `fbclid`, as an AMP page). For pasted links EatFresh uses the canonical address of the page.
- **Got by link, saved by itself:** a recipe from "Paste a link" and "Get the recipe" goes into the cookbook without another tap. The note "Saved in the cookbook" names the suggested categories and offers "Categories" and "Undo". "Undo" hides the recipe; it stays in KitchenOwl. If the recipe was in the cookbook already, the note says "The recipe was in the cookbook already." (a hidden recipe comes back with it), and there is nothing to undo. Recipes from search hits go into the cookbook when you keep them with the heart, plan them or put their ingredients on the list.
- **Hide:** the heart off or "Hide" takes the recipe out of the EatFresh cookbook only. It stays in KitchenOwl. It is then under "Hidden", no longer in ideas, search and cookbook, and does not count as kept. "Back into the cookbook" or the heart bring it back. Nothing is deleted.
- **Ingredients do not get lost:** EatFresh keeps its own copy of the ingredients of every recipe. When somebody deletes an article in KitchenOwl, KitchenOwl takes it out of all recipes. In EatFresh the ingredient stays visible (marked "missing"), the search finds it, and it still goes to the shopping list (EatFresh puts it back into KitchenOwl first). The recipe page then shows a notice with "Restore" (puts the ingredients back into KitchenOwl) and "Forget" (EatFresh forgets them after the question "Yes, forget"; nothing changes in KitchenOwl). In the form "Change recipe" such ingredients are marked "Missing in the recipe"; if they stay there, saving puts them back. The same holds when somebody takes an ingredient out of a recipe in KitchenOwl on purpose: EatFresh cannot tell that from a deleted article, keeps showing it and puts it back with the next transfer to the shopping list (also from the week and through the action `eatfresh.add_recipe_to_shopping_list`). It is only gone for good after "Forget" or when you take it out in "Change recipe". This also applies when an ingredient is swapped for another one in the recipe in KitchenOwl: the old one then counts as missing. EatFresh forgets a recipe that has not been in KitchenOwl for 30 days. Ticking something off the shopping list changes no recipe.

### Servings

- The recipe page of a recipe in the cookbook has a counter with the "Servings". Use **−** and **+** to choose 1 to 99. The amounts of the ingredients are recalculated.
- A recipe opens with the "Default servings" (option, default: 3) if it is made for 2 to 8 servings in KitchenOwl. If it says 1 or more than 8, it opens with that number, because it often means a whole cake or a number of pieces. If the recipe has no servings in KitchenOwl or more than 99, there is no counter and the amounts stay as they are. EatFresh does not store your choice: a recipe opened anew starts with the start value again, or with the number of the entry when opened from the week. If the number differs from the recipe, "In the recipe" with the number from the recipe is shown below in small type.
- Amounts are rounded to round values: g and ml in steps (1 below 20, 5 below 250, 10 below 1000, 50 from 1000), kg and l in steps of 0.05 (below 1 they become g or ml), tbsp, tsp, cups and other measures in halves, pinches whole. Things you cannot split (can, pack, tub, jar, bunch, clove, piece, egg) are **rounded up** to whole pieces, because you cannot buy 1.5 cans. If the number is up to 0.1 above a whole number, EatFresh rounds down (2.08 becomes 2). If the whole number differs from the exact one by more than 0.01, "calculated" with the exact number is shown quietly behind the amount.
- EatFresh also reads ranges and fractions (`2-3`, `1/2`), a decimal comma (`1,5 kg`), a dot for thousands (`1.000 g`) and a unit without a number (`Bund` counts as 1 and becomes `3 Bund`; only `Prise` stays `Prise`). A single word after the number counts as pieces (`3 Eier`). More words after a known unit stay as they are, only the number changes (`2 EL gehäuft`).
- **The recipe in KitchenOwl stays unchanged.** EatFresh does not write the servings or the ingredients of a recipe because of the servings.
- The shopping list gets the recalculated amounts. What EatFresh cannot read as an amount stays as it is.

### Shopping

The view "Shopping" shows the shopping list from KitchenOwl. Without Picnic it is simply a list to tick off.

- **Add something:** in the field "Add something" you type an entry with or without an amount (`Milch 2 l`, `2 l Milch`, `Milch, 2 l`, at most 120 characters). EatFresh reads a name and an amount from it; the name stays as typed. Flour grades such as `Mehl Type 405` stay in the name. If the name is on the list already, the amount is added up. Suggestions come from "Done" and from the ingredients of the cookbook. A new name creates an article in KitchenOwl that stays there, typing errors as well, because EatFresh never deletes an article.
- **"In the shop":** the entries are in aisles like fruit and vegetables, dairy or spices, in the order of a supermarket, unknown ones under Other. The category the article already has in KitchenOwl comes first. If it has none, EatFresh sorts by the name.
- **"By recipe":** the entries are listed with the recipe that put them on the list, with its day; the rest under "Without a recipe". An ingredient of several recipes is listed once, with the recipe of the earliest day, with "also for" and the other recipes. The list then shows only the whole amount, never a part per recipe. EatFresh knows the origin only for ingredients it sends itself from version 1.0 on. Per recipe you choose "Myself" or "Picnic" (default: "Myself"). The choice only orders the list and preselects in the view "Picnic"; nothing goes to Picnic by it. It holds while an entry of the recipe is on the list or under "Done", at most 30 days.
- **Change an entry:** the button "More about" on an entry opens a sheet: change the "Amount" (at most 60 characters; the name stays), "Change aisle" and "Take off the list" (without "Done"). Another aisle holds for the ingredient until you change it again. Every change and every tick offers "Undo" (10 minutes, until Home Assistant restarts).
- **Ticking off:** the round button ticks an entry off. EatFresh reads the list for this and takes the entry off the shopping list in KitchenOwl at once, if it is there. It stays under "Done" for 3 more days. Tapping it there puts it back on the list. The amounts add up if the article is on the list again by then.
- **Reload:** opening the view, pulling down and "Reload" read the list and tidy it (see below). While the view is open, EatFresh reads the list again every 20 seconds and writes nothing then.
- **What EatFresh writes to KitchenOwl:** categories, as long as "Write categories to KitchenOwl" is on. This happens when you use "Change aisle", and after a transfer to the list or a new typed article for the articles that have no category yet (at most 40, in the background; an error does not stop the transfer). If the category is missing, EatFresh creates it. EatFresh never changes a category an article already has by itself. If you move an entry to Other, EatFresh clears its category in KitchenOwl. If the option is off, EatFresh changes no category there.
- **What EatFresh takes off the list:** ticked entries and those you remove with "Take off the list" at once; entries in the Picnic cart 3 days after sending, but only if their amount text is still the one sent. Entries from version 0.4 (no amount text was remembered then) are never taken off the list; their mark goes away after 3 days. Tidying happens when you open the view "Shopping" or "Picnic", pull down, tap "Reload" and before a transfer to the list, never with the reload by itself and never by the clock in the background. **EatFresh never deletes an article and never deletes a recipe.** An article that leaves the list stays in KitchenOwl and in its recipes.

### Picnic

If you shop at Picnic, you can put products into the Picnic cart from EatFresh. In "Shopping", "Hand to Picnic" leads to the view "Picnic".

- **Requirement:** the Picnic integration is set up and signed in in Home Assistant. EatFresh gets no Picnic credentials of its own; it uses the Picnic integration. Without it "Shopping" works without the Picnic parts, and "Picnic" says "Picnic is not set up".
- **Who can use it:** every signed-in user of Home Assistant can use "Shopping" and "Picnic" to search products, put them into the Picnic cart and take them out again, children or guests with their own login too. EatFresh checks no permissions, and Home Assistant cannot lock the panel for single users. If you do not want that, do not set up the Picnic integration.
- **The view:** "For Picnic" shows the entries of the recipes set to "Picnic", ticked. "You buy yourself" and "Never at Picnic" fold open; "Maybe in the cart" has a place of its own. A box per entry decides what goes along. The number of products and the sum are shown at the top.
- **Choose a product:** for each ingredient you pick a Picnic product once with "Choose product" (name, pack size, price), through "Search". EatFresh remembers the choice ("Remembered"); "Forget" takes it back. Tapping the chosen product (name and pack in the row) opens the sheet again, where you pick another one. The quantity is a suggestion from the amount and the pack size and can be changed with **−** and **+**. A number with a pack unit on the list (`2 Dose`) means packs of the product, even if the product is given in pieces. A quantity you change yourself is remembered for the ingredient as a fixed one. "Never buy at Picnic" leaves an ingredient out for good. Under "Never at Picnic", "Include again" brings it back.
- **Fill the cart:** "Into the Picnic cart" puts the ticked products into the cart one after the other, with a short pause in between, in parts of at most 60 entries. Before that EatFresh asks "Put into the Picnic cart?" with the number of products and the sum. Only "Put into the cart" sends. Before the first product EatFresh reads the Picnic cart once, so it knows how many pieces are in it already. If that fails, EatFresh puts nothing in and says so. After each product EatFresh reads the cart from Picnic's answer. Only if the product is there with the expected quantity (pieces that were there before counted in), the entry counts as "In the Picnic cart". Lines in the cart without a readable quantity do not disturb the other products. If the chosen product itself is in such a line, EatFresh does not put it in. The entries stay on the KitchenOwl list for 3 days; after that EatFresh takes them off, but only if their amount text is still the one sent. If a later transfer added to it, the entry is open again at once, with the note "Already in the cart" and the amount that went in. It is then not preselected for sending, so nothing ends up in the cart twice. Then you can send it again.
- **Smaller pack:** if the last pack is needed only for a small rest (at most 60 % of its content), the entry says that a smaller pack is enough for the rest. "Choose" opens the product search; hits marked "enough for the rest" come first. EatFresh remembers the choice like the main product, the entry gets a second line "Smaller pack" with a quantity of its own, and "Remove" in the sheet takes it away. When sending, both products go into the cart one after the other. If the second fails, the first stays in the cart and EatFresh reports the error. "Undo" takes out both. The suggestion comes from the amounts EatFresh itself put on the list. If somebody changed the list by hand, there is no suggestion, and with a fixed, remembered quantity there is none either.
- **EatFresh stops at the first error:** if Picnic does not answer, answers too late or unreadably, rejects the login or does not put a product into the cart (for example because it is not available), EatFresh sends nothing more to Picnic. The other products are not tried and stay ticked. A failed search is not repeated by itself either.
- **Maybe in the cart:** if Picnic does not answer in time or not clearly, the product may be in the cart anyway. The entry then shows "Maybe in the cart: Picnic's answer was not clear. Check the Picnic app and take it out there if needed." EatFresh does not add it again by itself and does not take it out either. After 3 days the mark goes away and the entry stays on the list. If it is not in the cart, tap "Not in the cart"; then you can send it again. This also happens when the cart changed but does not show the product with the expected quantity, for example because Picnic keeps it under another number in the cart than in the search. EatFresh only reports a product as surely not added when Picnic refused it explicitly or the cart stayed unchanged in every number.
- **Undo:** "Undo" is only offered for entries in the Picnic cart: per entry in "Shopping" under "In the Picnic cart", and right after sending as "Undo all". The mark lasts 3 days. It takes out the quantity EatFresh put in, never more. Picnic simply subtracts that number: if you changed the product in the Picnic app in the meantime, better take it out there, or pieces you added yourself may go too. Before that EatFresh reads the cart once. If it holds fewer pieces than EatFresh put in, EatFresh takes nothing out and the entry shows "Maybe in the cart". If the answer to "Undo" is not clear or the quantity in it did not drop by the number sent, the entry shows "Maybe in the cart" as well, and EatFresh takes nothing more out.
- **Nothing is ever ordered.** "EatFresh never orders. You check the cart and order yourself in the Picnic app." EatFresh books no delivery slot and pays nothing. Check the cart in the Picnic app before every order. Do not change anything in the Picnic app while EatFresh is sending, otherwise EatFresh may misjudge what is in the cart.
- **Gentle:** EatFresh only calls Picnic when you search, fill the cart or undo, never in the background. Opening a view and reloading the list do not call Picnic. A run reads the cart once and then puts in each product with a call of its own. "Undo" reads the cart once and then takes out. Only one call runs at a time: if one hangs, EatFresh waits until it has ended before the next one goes to Picnic. If Picnic stays busy in EatFresh for long because of that, restarting Home Assistant helps. If Picnic rejects the login, sign in again in the Picnic integration of Home Assistant.
- **Your own responsibility:** the Picnic integration uses a non-public interface of the Picnic app. Picnic can change it at any time; search or cart then stop working until the integration is updated. Automated access may break the terms of Picnic. Please read the terms of Picnic and decide yourself whether and with which account you use this.

### What EatFresh changes in KitchenOwl

EatFresh writes to KitchenOwl only when you tap it in EatFresh or call an action of EatFresh. The exceptions are the categories after a transfer (see "Shopping") and tidying the list when "Shopping" or "Picnic" is opened.

- Recipes: save a recipe from a website, with categories as tags; change a recipe (title, short text, time, servings, photo, ingredients, steps, categories), where single ingredients may leave the recipe; create a recipe of your own; upload a photo; restore missing ingredients.
- Meal plan: plan, change servings, move, take out.
- Shopping list: send ingredients, put typed entries on it (a new name creates an article), change an amount, tick off, put back on the list, remove an entry, undo.
- Articles: categories, as long as the option is on.

**EatFresh never deletes a recipe, an article or a file.** It only removes an entry of the shopping list or an entry of the meal plan. Fetching the meal plan and reloading the list only read.

### Photos

EatFresh shows photos in two widths, 480 and 1200 px. On the first request Home Assistant fetches the original once (the same images as before, no new address), shrinks it with Pillow and keeps both widths as JPEG in the cache `<config>/.cache/eatfresh/images`, at most 300 MB. The files unused for the longest time go first. The folder may be deleted at any time; it builds itself again on the next request. Pillow is optional and not in the `requirements`. Without Pillow the photos come unchanged, no cache is made, and EatFresh takes own photos only as JPEG of at most 2 MB.

### Calendar and sensor

The device "EatFresh" has two entities:

- Calendar **Week plan**: one all-day event per planned recipe.
- Sensor **Today**: the names of today's meals separated by commas, otherwise unknown. The attribute `recipes` holds `kitchenowl_id`, `name`, `image`, `image_small` (small photo, 480 px wide) and `servings` (the servings of the entry, else the start value of the recipe, else unknown) of each meal. The attribute `week` lists the meals from today to six days ahead by date, each with `date`, `recipe_id`, `name` and `servings`.

EatFresh fetches the meal plan every minute (adjustable under **Configure**) and right after every change made in EatFresh. A change made in the KitchenOwl app shows up in the calendar, the sensor and the cards after about a minute. Each fetch is a single request to KitchenOwl. If KitchenOwl cannot be reached, both entities are unavailable. If KitchenOwl rejects the access token, Home Assistant asks for a new one.

For diagnostics there is the sensor `sensor.eatfresh_version` (under Diagnostic on the EatFresh device): its state is the installed version. The attributes give the store version, whether the last fetch of the meal plan worked, and the start time.

### Dashboard cards

EatFresh loads two cards on all dashboards automatically. The week card opens "Week" in EatFresh, a dish of the today card its recipe page.

```yaml
type: custom:eatfresh-week-card
title: Week plan
days: 7
```

```yaml
type: custom:eatfresh-today-card
title: Today’s menu
```

`title` and `days` are optional.

### Actions

- `eatfresh.import_recipe` with `url`: save a recipe in KitchenOwl. Response: `kitchenowl_id`, `title`, `created`.
- `eatfresh.add_recipe_to_shopping_list` with `recipe_id` and `servings` (optional, 1 to 99): put the ingredients on the shopping list, recalculated to `servings`. Response: `added`.
- `eatfresh.search_collection` with `query`, `limit` and `name_only` (all optional): search the cookbook by name or ingredient, ignoring case. With `name_only: true`, `query` only matches the name, not the ingredients (default `false`). Without `query` the whole cookbook comes back; hidden recipes are left out. `limit` caps the number of recipes in the response (1 to 200, default 50). Response: `recipes` with `recipe_id`, `name`, `time`, `yields`, `tags` and `planned_dates` (days as `YYYY-MM-DD`), plus `total` (number of all matches). If only the meal plan cannot be loaded, `planned_dates` stays empty.
- `eatfresh.get_planner` with `start_date` (optional, default today) and `days` (1 to 31, default 7): read the meal plan. Response: `start_date`, `days`, `entries` with `date`, `recipe_id`, `name`, `servings`, and `unscheduled` (recipes without a day) with `recipe_id`, `name`, `servings`.
- `eatfresh.plan_recipe` with `recipe_id`, `date` and `servings` (optional, 1 to 99): plan a recipe on a day, for `servings` servings. Response: `recipe_id`, `date`.
- `eatfresh.unplan_recipe` with `recipe_id` and `date` (optional): take a recipe off a day; without `date` the entry without a day. The recipe itself stays. Response: `recipe_id`, `date`.

`recipe_id` is the id in KitchenOwl. Without `servings` the start value of the recipe applies (see "Servings"): the amounts on the list are then recalculated to that number and are no longer the amounts of the recipe unchanged. If the recipe has no servings in KitchenOwl (or more than 99), `servings` is ignored and they stay unchanged. `servings` is a whole number from 1 to 99. The actions also take `3.0`, but not `2.5`. Only recipes of the own cookbook are accepted. The calendar and the sensor show a change at once. `search_collection` and `get_planner` need a response variable (`response_variable`).

Example: a script that plans a pasta dish for tomorrow for four servings and reports the next three days.

```yaml
alias: Pasta for tomorrow
sequence:
  - action: eatfresh.search_collection
    data:
      query: pasta
    response_variable: found
  - if: '{{ found.recipes | count > 0 }}'
    then:
      - action: eatfresh.plan_recipe
        data:
          recipe_id: '{{ found.recipes[0].recipe_id }}'
          date: '{{ (now() + timedelta(days=1)).date().isoformat() }}'
          servings: 4
      - action: eatfresh.get_planner
        data:
          days: 3
        response_variable: plan
      - action: persistent_notification.create
        data:
          message: |-
            {% for item in plan.entries %}{{ item.date }}: {{ item.name }} ({{ item.servings }})
            {% endfor %}
```

### For developers

Release: set the version in `manifest.json` and `const.py`, add the section `## X.Y.Z (date)` to `CHANGELOG.md`, update `release.json`, push to `main` and then push the tag `vX.Y.Z`. The workflow `release.yaml` publishes the GitHub release once `pytest`, `panel`, `hassfest` and `hacs` are green. If a scheduled run of `hassfest` or `hacs` on the same commit is red, re-run that run and then start the workflow again by hand with the tag. Interface build: Node version from `frontend/.nvmrc`, then `npm ci` and `npm run build` in the `frontend` folder. It gives exactly two files, `eatfresh-panel.js` (panel) and `eatfresh-cards.js` (cards). The built files must stay unchanged.

### License

EatFresh is licensed under the MIT License, see [`LICENSE`](LICENSE). The panel file and the cards file bundle third-party packages (Lit, tslib; the cards file also Material Design Icons). The panel's typeface, Archivo, ships as two font files under the SIL Open Font License 1.1. The license notices are in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
