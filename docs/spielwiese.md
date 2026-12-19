# Code lesen: neue Spielwiese mit drei 2D-Welten

Die alte Spielwiese (Pseudocode, JavaScript, SQL, UML-Werkstatt unter `#/play/…`) wird vollständig ersetzt. Die neue Spielwiese
zeigt die 26 Themen aus FUNDAMENT (Pseudocode 12, PSS 7, OOP & UML 7) in drei animierten 2D-Welten. Echter Code nur in Java und Python.

## Entscheidungen (18.12.2026)

- **Fortschritt:** Szenen-Challenges zählen zur Lektion. Sie stehen im Status neben Quiz und Übungen („Szenen 1/2“), „Alles gelöst“
  verlangt auch sie. Abschließen bleibt ein Klick, der Zähler im Menü (z. B. 0/12) springt nicht von allein.
- **Ausbau:** Schritt 1 sind Plan, Stage-Player und je Welt ein Kernmodul mit zwei Szenen. Danach werden die Szenen Welt für Welt nachgezogen.
  Gepusht wird erst, wenn alle 48 Szenen spielbar sind. Bis dahin bleibt die alte Spielwiese online, gebaut wird im Zweig `spielwiese`.
- **Challenges:** Auswahl in der Szene (Operator, Multiplizität, Reihenfolge) und Lücken im Pseudocode. Lückentext wird mit dem vorhandenen
  Interpreter (`js/pseudo.js`) wirklich ausgeführt, die Bühne spielt das Ergebnis ab (Flugzeug kreist endlos, Teil fällt durch). Kein freier
  Java- oder Python-Code, den der Browser nicht ausführen kann.
- **Ablauf je Szene (zweite Runde):** Beispiel → Aufgabe 1 → Aufgabe 2 → Mini-Challenge, jeweils mit „Weiter“. In den Aufgaben schreibt
  man selbst Pseudocode: Das Gerüst hat Lücken (`...`), alles bleibt editierbar. Klick auf `...` im Code öffnet
  die Vorschläge dieser Lücke direkt an der Stelle (nicht alle richtig; Pfeiltasten, Enter, Esc; Alt+Pfeil runter öffnet sie per
  Tastatur). Eine zweite Vorschlagsliste neben dem Editor gibt es bewusst nicht mehr, sie war doppelt. Der Editor färbt Pseudocode wie die Lektionen (Tokyo Hack):
  transparentes Textfeld über einer Farbebene, Lücken gelb markiert. Typen im Pseudocode wie im UML-Klassendiagramm der
  Lektionen: `String`, `int`, `Zimmer[0..*]`. Pseudocode darf man immer selbst schreiben. Java und Python stehen als Musterlösung zum Vergleich da und klappen erst nach dem
  Bestehen (oder „Lösung zeigen“) auf. Ist echter Code fester Teil einer Aufgabe, steht er als `material` über dem Pseudocode.
- **Fortschritt (zweite Runde):** Eine Szene zählt erst, wenn beide Aufgaben und die Challenge bestanden sind. Teilstand steht in
  `P.simTeil[szenenId] = { a0, a1, c }` und wird im Kopf der Szene angezeigt („1 von 3 bestanden“).
- **Lesbarkeit:** Nichts überlappt (Bühne, Beschriftungen, Banner), beim Abspielen springt nichts, Tempo ab 0,15×.
- Der Look der Villa und der Küste ist an Miami-Neon der 80er angelehnt. Der Name „Vice City“ (Marke von Rockstar) kommt nirgends vor, alle
  Grafiken sind selbst gezeichnet (Canvas), keine fremden Assets.

## Routing

| Adresse | Inhalt |
|---|---|
| `/code-lernen/spielwiese/` | Themen- und Szenenauswahl (Hub), vorgerendert von `seiten-bauen.js` |
| `/code-lernen/spielwiese/#/<welt>` | Hub, auf eine Welt gefiltert (`flug`, `villa`, `fabrik`) |
| `/code-lernen/spielwiese/#/<welt>/<lektion>` | Stage-Player einer Szene, z. B. `#/flug/pseudo-cond` |
| `/code-lernen/#/play/…` (alt) | wird per `replaceState` auf `/code-lernen/spielwiese/` umgeschrieben |

Die Szene steht im Anker, weil sie nur mit JavaScript läuft und keine eigene Seite für Suchmaschinen braucht.

## Themen-Matrix (48 Szenen)

Grün = Pseudocode und Algorithmen, Cyan = Software planen (PSS), Amber = OOP und UML.

| Lektion | Flug | Villa | Fabrik |
|---|:-:|:-:|:-:|
| pseudo-algo: Was ist ein Algorithmus? | x | | x |
| pseudo-hello: Ausgabe und Ablauf | | | x |
| pseudo-vars: Variablen und Eingabe | x | | x |
| pseudo-ops: Rechnen und Vergleichen | | | x |
| pseudo-cond: Entscheidungen mit WENN | x | | x |
| pseudo-loops: Schleifen | x | | x |
| pseudo-funcs: Funktionen | | x | x |
| pseudo-coll: Listen | | | x |
| pseudo-texte: Texte | x | | x |
| pseudo-schreibtisch: Schreibtischtest | x | | x |
| pseudo-algos: Standardalgorithmen | x | | x |
| pseudo-sprachen: Von Pseudocode zu Java und Python | x | x | x |
| pss-rechner: Wie ein Computer arbeitet | x | | x |
| pss-planen: Warum man Software plant | x | x | x |
| pss-sdlc: Software-Lebenszyklus | | x | x |
| pss-anforderungen: Anforderungen und User Story | | x | x |
| pss-usecase: Anwendungsfalldiagramm | | | x |
| pss-aktivitaet: Aktivitätsdiagramm | x | | x |
| pss-pap: PAP und Struktogramm | x | | x |
| oop-warum: Klasse, Objekt, UML-Kasten | | x | x |
| oop-kapselung: Kapselung und {static} | | x | x |
| oop-vererbung: Vererbung | | x | |
| oop-poly: Polymorphie, abstrakt, Schnittstelle | | x | x |
| oop-beziehungen: Beziehungen und Multiplizitäten | | x | |
| oop-sequenz: Sequenzdiagramme | | x | x |
| oop-entwurf: Shop-Klassendiagramm | | x | x |

Die Matrix steht in `js/content/spielwiese.js` (`A.spielwiese.themen`) und hängt als `L.scenes` an jeder Lektion (`A.build`).

## Datenmodell einer Szene

```js
SW.szene({
  id: 'plane-pseudo-cond',            // <welt>-<lektion>
  welt: 'plane',                      // 'plane' | 'villa' | 'factory'
  thema: 'pseudo-cond',               // Lektions-ID
  titel, kurz,
  pseudo: '…',                        // wird mit Pseudo.run ausgeführt
  schritte: [{ z, msg, vars, out }],  // statt pseudo: vorgegebener Ablauf (OOP, Diagramme), z = Pseudocode-Zeile ab 1
  languages: { java: [...], python: [...] },  // Zeilen mit Endmarke "  @3" bzw. "  @3,4": gehört zu Pseudocode-Zeile 3
  bild(vars, ev, i, alle) { return zustand; }, // Zustand für die Welt, die Welt blendet zwischen zwei Zuständen über
  notizen: { 3: { bild: '…', beruf: '…' } },   // Zone 2 je Pseudocode-Zeile (ab 1), sonst die Texte der Szene
  metapher, beruf, falle,
  aufgaben: [Aufgabe, Aufgabe],       // zwei eigene Abläufe vor der Challenge
  challenge: { typ: 'luecke' | 'wahl' | 'reihe', … }
})
```

### Aufgabe

```js
{
  titel, text,                         // text: Markdown
  geruest: '…',                        // Pseudocode mit ... als Lücke; „Prüfen“ meldet offene Lücken mit Zeile
  vorschlaege: [                       // je Lückenzeile des Gerüsts eine Liste, in Reihenfolge der Zeilen; auch { t, d }
    ['hoehe < korridor_unten', 'hoehe <= korridor_unten'],
    ['"steigen"', '"halten"']
  ],                                   // flache Liste geht auch: dann zeigt jede Lücke alle Vorschläge
  faelle: [{ name, eingaben: ['900'], ersetze: [[alt, neu]], aus: 'steigen' }],
  //  eingaben: Werte für EINGABE (Java über Scanner, Python über input()); ersetze: andere Startwerte, der Anker muss
  //  in Pseudocode, Java und Python vorkommen; aus: erwartete Ausgabe (getrimmt, mehrzeilig mit \n)
  ziel(res, f) { return true | 'Grund'; },     // optional, läuft vor dem Ausgabevergleich (genauere Begründung)
  muss: [[/regex/, 'Grund']], nicht: [[/regex/, 'Grund']],  // Code muss / darf nicht enthalten
  loesung: '…', java: [...], python: [...],    // Musterlösung; Java/Python ohne Endmarken
  bild(vars, ev, i, alle, x), hud(vars, ev),   // optional, sonst die der Szene; x.fall, x.quelle (Zeilen des eigenen Codes)
  tipp, erklaerung, material: { lang, titel, code: [...] }
}
```

Allgemeine Bilder für eigenen Code: Küstenflug rechnet die Nase aus der Höhenänderung, die Villa zeichnet Objekte aus den
Schnappschüssen des Interpreters (`objektBild`: Villa-Objekte als Villen, Zimmer in ihrer Liste als Räume, andere Objekte als Personen,
unerreichbare Objekte werden abgerissen), die Fabrik zeichnet Sequenzdiagramme aus `ruf`/`rueck`-Ereignissen (`seqBild`, loop/opt aus
der Blockstruktur des Codes).

### OOP im Pseudocode (`js/pseudo.js`)

```
KLASSE Villa [ERBT VON Haus]
  - adresse: String               - privat, # geschützt, + öffentlich, optional <- Startwert
  STATISCH anzahl <- 0
  KONSTRUKTOR Villa(adresse: String)
    DIESES.adresse <- adresse
  ENDE KONSTRUKTOR
  + METHODE beschreibung(): String
    GIB ZURÜCK adresse            Attribute auch ohne DIESES
  ENDE METHODE
ENDE KLASSE
METHODE Lager.reservieren(t) … ENDE METHODE     außerhalb: hängt die Methode an die Klasse
v <- NEU Villa("Ocean Drive 1")   v.beschreibung()   v <- NICHTS   OBERKLASSE(…)
```

Schlüsselwörter der Objekte nur in Großschreibung, Klassennamen exakt (`zimmer` ist nicht `Zimmer`). Privater Zugriff von außen,
Aufruf an NICHTS, Klasse ohne NEU und Methode ohne Objekt haben eigene Fehlermeldungen. `FÜR i VON 1 BIS 0` läuft wie in Java und
Python kein Mal, abwärts nur mit `ABWÄRTS` oder `SCHRITT -1`. Ereignisse tragen `ruf { von, an, methode, args, ctor, zeile }` und
`rueck { von, an, methode, wert, ctor }`.

## Stage-Player (4 Zonen)

1. **Bühne:** Canvas 960×540 (skaliert, scharf bei hoher Pixeldichte). Darunter eine Leiste mit Meldung und Live-Werten und, falls die Szene eines liefert, ein UML-Block. Nichts liegt über dem Bild.
   Knöpfe: Zum Anfang, Zurück, Abspielen/Pause, Weiter, Tempo (0,15× bis 3×, Start 0,5×). `prefers-reduced-motion`: keine Dauerbewegung.
   Gegen das Springen bekommen Leiste (Meldung und HUD), Variablen, Ausgabe und Doppelspur vorab die größte Höhe aller Schritte als Mindesthöhe.
2. **Doppelspur:** „Im Bild“ (Metapher) und „Im Beruf und in der IHK-Prüfung“ (Fachbedeutung, Alltag, Prüfungsfalle).
3. **Code:** Pseudocode mit Zeilenmarke und Variablen, daneben Tabs Java und Python. Die zum Schritt gehörenden Zeilen leuchten mit.
   Über den Zonen die Phasen-Leiste (Beispiel, Aufgabe 1, Aufgabe 2, Mini-Challenge, bestandene mit ✓). In den Aufgaben ersetzt das
   Aufgaben-Panel Zone 3: Text, Editor mit Zeilennummern, Zeilenmarke und Lückenmenü, Fall-Auswahl, Ausführen/Prüfen, Variablen, Ausgabe, Vergleich.
4. **Mini-Challenge:** Lücken (eintippen oder aus der Liste wählen) im Pseudocode oder Auswahl in der Szene. Der Versuch läuft auf der Bühne.
   Eine gewählte Antwort ist neutral (Cyan) markiert, erst „Prüfen“ färbt sie grün (richtig) oder rot (falsch). Grün vor dem Prüfen würde
   „richtig“ vortäuschen. Dasselbe gilt für die Reihenfolge-Liste.
   Bestanden: `P.simTeil[id].c`; sind alle Teile bestanden, `P.sim[szenenId] = true` im selben Speicher wie der übrige Fortschritt (`codelernen.v1`).

## Dateien

- `js/content/spielwiese.js`: Welten, Matrix (wird immer geladen, klein)
- `js/spielwiese/stage.js`: Register, Stage-Player, Hub, Challenges
- `js/spielwiese/welt-*.js`: Zeichnen der Welten; `js/spielwiese/szenen-*.js`: Szenen je Welt. Die Pseudocode-Szenen der Fabrik
  stehen in `szenen-fabrik-pseudo.js` (lädt nach `szenen-fabrik.js`, Helfer über `SW.fabrik`). Neue Dateien in `SW_DATEIEN` (`app.js`) eintragen.
- Fabrik-Bühne: Teile `gpu`, `ram`, `ssd`, `cpu`, `kuehler`, `board`, `karton`; Regalfächer (`ablagen`) wachsen mit dem Namen und
  leuchten mit `akt`; `zettel` zeigt Ausgaben als Ausdruck; `bannerY` legt das Ergebnisbanner tiefer, wenn Fächer die ganze Breite belegen.
- Fabrik-Greifarm: `greifer { x, hoch, zu, name }` hängt an der Deckenschiene. Das gegriffene Teil ist ein normales Teil mit derselben
  `x` und `hoch`, sein Etikett steht mit `labelSeite` daneben (über dem Teil läge es unter dem Greiferkopf). `paletten` sind Stapelplätze
  auf dem Band, `SW.fabrikHoehe` liefert die Höhe je Teiltyp zum Stapeln. Regel: Die Stange des Arms darf nie über einer Station stehen,
  darum greift er links oder rechts davon. Szenen mit Greifarm legen das Banner mit `bannerY: 44` über die Schiene.
- Bewegungsablauf des Arms: Eine Welt darf `mische(von, nach, k)` mitbringen, die Bühne nimmt sie statt der linearen Überblendung.
  Die Fabrik erkennt das getragene Teil (Lage ändert sich, der Arm hält es am Ziel oder hielt es am Start) und spielt nacheinander:
  hinfahren (hoch, rüber, runter), greifen, anheben über alles auf dem Weg, tragen, absetzen, loslassen. Teile, die vorher und nachher
  auf dem Band liegen, fährt das Band, während der Arm trägt (ohne getragenes Teil: erst das Band, dann der Arm). Ein Teil fliegt nie
  allein zum Arm. `einfahren: true` lässt ein neues Teil von links über das Band kommen statt einzublenden.
  Szenen beschreiben daher nur Start und Ziel; sie müssen den Weg nicht kennen. Pickliste: Förderband mit Greifpunkt x 500, die Kisten
  rücken nach. Montage: Station bei x 260, Zuführung rechts davon, kein Teil kreuzt die Station.
- Stationsdisplay: Lange Anzeigen werden bis 10 px verkleinert, statt abgeschnitten zu werden.
- Fabrik-Indexmarken (`[0]`, `[1]` …) stehen auf einer hellen Plakette, weil die Bandbeine bei x 70/300/520/740/900 sonst die Schrift
  verschlucken. Lokale Variablen einer Funktion zeigen die Szenen als Fächer, die nur während des Aufrufs stehen.
- Fabrik-Schreibtischtest: `protokollBild` schreibt aus den Ereignissen ein Prüfprotokoll auf den Zettel (Spalte je Variable,
  Zeile je Änderung, nur geänderte Zellen wie in der Prüfung). Spaltenbreiten gelten für den ganzen Lauf, damit nichts springt;
  sichtbar sind die letzten 9 Zeilen. Die Reihen-Challenge trägt die gewählten Zeilen live ins Protokoll ein.
- Fabrik-Sprachen: Fächer tragen den Java-Typ im Namen (`int preis`), das HUD zeigt die Zuweisung des Schritts in Java und Python.
  Java-Zeichen im Pseudocode (`%`, `==`, `&&`) fängt die Aufgabe über `nicht` mit einer Erklärung ab, bevor der Interpreter abbricht.
- Küstenflug: Hindernis `typ: 'ufo'` schwebt mittig im gesperrten Höhenbereich `von`…`bis`, `label` steht darüber.
- Küstenflug: `sollText` steht auf dunkler Platte und wird nach den Vordergrund-Palmen gezeichnet, sonst verschwindet er bei
  niedriger Sollhöhe in Wedeln und Abendrot. Flug-Variablen nutzen die Linie für den überschriebenen Wert („VORHER … M“).
- Küstenflug-Wegpunkte: Namen stehen auf dunkler Platte (ziehende Wolken). `linie: false` lässt die Fallinie zum Boden weg, für
  frei schwebende Marken wie die Leuchtfeuer der Texte-Szene (ein Zeichen pro Feuer, `[index] zeichen`, 99 px Abstand).
- Der Windpfeil ist eine Bildschirmrichtung der Seitenansicht (0 = nach rechts), keine Kompassrichtung. Gegenwind beim Landen: um 180.
- Küstenflug `aus: true` (Wegpunkte und Korridore) färbt grau: ausgeschlossen, etwa bei der Suche. Bandbeschriftungen stehen auf
  dunkler Platte, bei dünnen Bändern mittig; die Sollinie wird vor den Bändern gezeichnet, damit sie keine Beschriftung durchstreicht.
  Die Algorithmen-Szene zeigt die Mitte der binären Suche an der Bandbeschriftung („◄ mitte“), nicht als eigene Plakette.
- `css/spielwiese.css`
- Stage, Welten, Szenen und CSS lädt `app.js` erst, wenn die Spielwiese geöffnet wird.

## PSS-Szenen (Software planen)

- Das Diagramm hängt als Tafel in der Welt: `zustand.tafel` mit `{ x, y, w, h, titel, knoten, kanten }`, gezeichnet von `SW.tafel`
  im Stil der Welt (`tafel` Fabrik, `klemmbrett` Küstenflug, `bauplan` Villa). Knoten- und Kantenarten stehen im Kopf von
  `SW.tafel` in `stage.js` (u. a. `box`, `aktion`, `raute`, `start`, `ende`, `pende`, `upro`, `oval`, `io`, `akteur`, `balken`,
  `system`, `notiz`, `text`, `klasse`, `nswenn`, `nsschleife`; Kanten `pfeil`, `assoz`, `gestrichelt`, `linie`, `erbt`, `kompo`,
  `aggr` mit `text`, `punkte`, `dx`/`dy`). Koordinaten gelten relativ zur Tafel, der Inhalt beginnt unter der Titelleiste (Höhe 26).
  `system` mit `hl: 0.35` tönt einen Bereich leicht, `hl: 1` markiert den aktiven Knoten. Das Zeichen „…“ nicht verwenden.
- Maße, die sich bewährt haben: Fabrik-Whiteboard `x 16, y 30–34, w 928`, unten höchstens bei 292 (Teile-Etiketten auf dem Band
  bleiben sichtbar) oder `h 302` mit `bannerY: 346`. Klemmbrett `x 436, y 90, w 504, h 336`, das Flugzeug steht bei 380 px: kurze
  Schilder, sonst laufen sie in das Brett. Landebahn RWY 27 bei `x 0.677–0.977`, das Flugzeug für die Tafel bei `x ≤ 0.77` halten.
  Bauplan `x 24, y 54, w 600, h 330`, Villa daneben bei `x 790`, Schildzeilen höchstens etwa 30 Zeichen.
- Gemeinsame Helfer in `szenen-pss.js` über `SW.pss`: `fluss` (Tafel folgt dem Lauf: Knoten nennen ihre Zeilen, aktiver Knoten
  und Kante leuchten, `ende`-Knoten je Pfad), `varNotiz`, `ausNotiz` (letzte Ausgabezeilen), `ende(z, ev, x, gut, fehlerArt)`
  (Ergebnisbanner; mit `fehlerArt` unterscheidet es Syntax-, Laufzeit- und logischen Fehler), `fmt`, `euro`, `ohneMarken`,
  `markiert`, `zeile(x, n, sonst)` (Zeile aus dem laufenden Code, damit die Tafel genau den Code zeigt, der läuft).
  Der Steuerrechner (Fabrik) übersetzt Pseudocode-Zeilen mit `reAsm` in Maschinenbefehle; `reVars`, `reBin`, `reEinsetzen` gehören dazu.
- Syntaxfehler: Läuft keine einzige Zeile, liefert die Bühne ein Fehlerereignis mit `vorStart: true`.
- Aufrufe: `ev.scopes` ist der Aufrufstapel (`[Hauptprogramm, …, innerste Funktion]`, Name wie `f("x", 7)`), das Aufrufereignis
  steht an der `FUNKTION`-Zeile mit `msg` „Aufruf: f(…)“. Damit zeigen Tafeln, welche Ebene gerade arbeitet.
- Challenges der PSS-Szenen sind `wahl`. Die Vorschau zeigt, was die Antwort behauptet (Pfeilrichtung, Ort einer Regel, Spalte
  einer Karte), mit gleicher Markierung bei jeder Option, damit sie die Lösung nicht verrät.
- Interpreter: `<>` gibt es nicht, `≠` geht, besser `LÄNGE(x) > 0`. `n <- "P"` in einer WENN-Zeile liest sich als `n < -"P"`.
  `FÜR i <- 0 BIS n` gibt es nicht: `FÜR JEDES x IN liste` mit eigenem Zähler `i`. Eine Funktion ohne Rückgabe ergibt im Ausdruck
  `NICHTS`. Liste mit Zahl vergleichen ist ein Fehler.
- `ersetze` ersetzt per `split/join` jedes Vorkommen, auch mitten in anderen Zahlen: Zahlenanker so wählen, dass sie im
  ganzen Programm nur einmal vorkommen (80 statt 10, 110 statt 11).

## Prüfen

```
node tools/code-lernen/spielwiese-check.js   # JAVAC, JAVA, PYTHON setzen
```

Werkzeuge zum Bauen und Prüfen (Vorschlagskombinationen, Bildbögen, Klick-Durchlauf) liegen in `tools/code-lernen/spielwiese/`,
Stand und Arbeitsablauf in [spielwiese-uebergabe.md](spielwiese-uebergabe.md).

Führt jede Szene aus (Pseudocode endet ohne Fehler, Endmarken zeigen auf echte Zeilen), prüft jede Challenge (Lösung besteht, jede falsche
Auswahl fällt durch), übersetzt Java, führt Java und Python aus und vergleicht die Ausgabe mit dem Pseudocode.
Aufgaben: Gerüst fällt durch, Lösung besteht jeden Fall und lässt sich aus Gerüst und Vorschlägen bauen (je Lücke aus ihrer eigenen
Liste, Zahl der Listen = Zahl der Lückenzeilen), jeder Vorschlag läuft in seiner Lücke
ohne Absturz von Prüfung und Bild, Java und Python der Musterlösung geben je Fall (stdin, Ersetzungen) dasselbe aus wie der Pseudocode.

Layout-Regeln, die beim Bau weiterer Szenen gelten:

- Neue Klassen vorher in `css/style.css` und `stage.js` suchen: `.sw-lk` (Lektionslinks) und `.sw-gap` (Challenge-Lücken) sind
  vergeben, der Editor nutzt nur `.sw-ed-*`. Spans aus `A.hl` nie über `span`-Selektoren stylen, Beschreibungen haben eigene Klassen.
- Zweispaltig erst ab 980 px Inhaltsbreite (Container-Query, nicht Fensterbreite: die Seitenleiste frisst 290 px).
- Links kleben Bühne und Doppelspur, solange beide ins Fenster passen; sonst klebt nur die Bühne, damit die Vorschau
  einer Auswahl sichtbar bleibt. Einspaltig gibt es stattdessen „Zur Bühne ↑“ und „Zur Aufgabe ↓“.
- Lückentext und Aufgaben: Ergebnis sofort, die Bühne spielt den Versuch parallel im eingestellten Tempo.
- Jede Aufgabe hat genau eine bestehende Kombination aus den Vorschlägen; falsche Vorschläge zeigen typische Fehler
  (Grenzwert, ODER statt UND, Klasse statt Objekt, Stapel statt Warteschlange) mit eigener Begründung.
- Bühnentexte (Banner, Beschriftungen) dürfen nichts verdecken: Sequenzdiagramme halten unten Platz für das Ergebnisbanner frei,
  Linien zu weiter entfernten Figuren laufen im Bogen.
- Ausgaben, die Java und Python vergleichen, enthalten keine Wahrheitswerte (Java `true`, Pseudocode `WAHR`). Beispielszenen mit
  `EINGABE` bekommen ihre Werte über `faelle[].eingaben`, die Prüfung reicht sie als stdin an Java und Python weiter.

## Vor dem Livegang

1. Alle 48 Szenen spielbar, `spielwiese-check.js`, `check.js`, `pseudo-test.js` grün, `seiten-bauen.js --pruefen` AKTUELL.
2. `?v=` in `code-lernen/index.html` hochzählen (style.css, app.js, content) und `SW_V` in `app.js`, Seiten neu bauen.
3. `spielwiese-check.js` in „Prüfen vor jedem Push“ der Roadmap aufnehmen.
