# Code lesen: neue Spielwiese mit drei 2D-Welten

Die alte Spielwiese (Pseudocode, JavaScript, SQL, UML-Werkstatt unter `#/play/…`) wird vollständig ersetzt. Die neue Spielwiese
zeigt die 26 Themen aus FUNDAMENT (Pseudocode 12, PSS 7, OOP & UML 7) in drei animierten 2D-Welten. Echter Code nur in Java und Python.

## Entscheidungen (Allvater, 18.12.2026)

- **Fortschritt:** Szenen-Challenges zählen zur Lektion. Sie stehen im Status neben Quiz und Übungen („Szenen 1/2“), „Alles gelöst“
  verlangt auch sie. Abschließen bleibt ein Klick, der Zähler im Menü (z. B. 0/12) springt nicht von allein.
- **Ausbau:** Schritt 1 sind Plan, Stage-Player und je Welt ein Kernmodul mit zwei Szenen. Danach werden die Szenen Welt für Welt nachgezogen.
  Gepusht wird erst, wenn alle 48 Szenen spielbar sind. Bis dahin bleibt die alte Spielwiese online, gebaut wird im Zweig `spielwiese`.
- **Challenges:** Auswahl in der Szene (Operator, Multiplizität, Reihenfolge) und Lücken im Pseudocode. Lückentext wird mit dem vorhandenen
  Interpreter (`js/pseudo.js`) wirklich ausgeführt, die Bühne spielt das Ergebnis ab (Flugzeug kreist endlos, Teil fällt durch). Kein freier
  Java- oder Python-Code, den der Browser nicht ausführen kann.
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
  challenge: { typ: 'luecke' | 'wahl' | 'reihe', … }
})
```

## Stage-Player (4 Zonen)

1. **Bühne:** Canvas 960×540 (skaliert, scharf bei hoher Pixeldichte). Darunter eine Leiste mit Meldung und Live-Werten und, falls die Szene eines liefert, ein UML-Block. Nichts liegt über dem Bild.
   Knöpfe: Zum Anfang, Zurück, Abspielen/Pause, Weiter, Tempo (0,5× bis 3×). `prefers-reduced-motion`: keine Dauerbewegung.
2. **Doppelspur:** „Im Bild“ (Metapher) und „Im Beruf und in der IHK-Prüfung“ (Fachbedeutung, Alltag, Prüfungsfalle).
3. **Code:** Pseudocode mit Zeilenmarke und Variablen, daneben Tabs Java und Python. Die zum Schritt gehörenden Zeilen leuchten mit.
4. **Mini-Challenge:** Lücken (Auswahl) im Pseudocode oder Auswahl in der Szene. Der Versuch läuft auf der Bühne.
   Bestanden: `P.sim[szenenId] = true` im selben Speicher wie der übrige Fortschritt (`codelernen.v1`).

## Dateien

- `js/content/spielwiese.js`: Welten, Matrix (wird immer geladen, klein)
- `js/spielwiese/stage.js`: Register, Stage-Player, Hub, Challenges
- `js/spielwiese/welt-*.js`: Zeichnen der Welten; `js/spielwiese/szenen-*.js`: Szenen je Welt
- `css/spielwiese.css`
- Stage, Welten, Szenen und CSS lädt `app.js` erst, wenn die Spielwiese geöffnet wird.

## Prüfen

```
node tools/code-lernen/spielwiese-check.js   # JAVAC, JAVA, PYTHON setzen
```

Führt jede Szene aus (Pseudocode endet ohne Fehler, Endmarken zeigen auf echte Zeilen), prüft jede Challenge (Lösung besteht, jede falsche
Auswahl fällt durch), übersetzt Java, führt Java und Python aus und vergleicht die Ausgabe mit dem Pseudocode.

Layout-Regeln, die beim Bau weiterer Szenen gelten:

- Zweispaltig erst ab 980 px Inhaltsbreite (Container-Query, nicht Fensterbreite: die Seitenleiste frisst 290 px).
- Links kleben Bühne und Doppelspur, solange beide ins Fenster passen; sonst klebt nur die Bühne, damit die Vorschau
  einer Auswahl sichtbar bleibt. Einspaltig gibt es stattdessen „Zur Bühne ↑“ und „Zur Aufgabe ↓“.
- Lückentext: Ergebnis sofort, die Bühne spielt den Versuch parallel mit mindestens 2× Tempo.

## Vor dem Livegang

1. Alle 48 Szenen spielbar, `spielwiese-check.js`, `check.js`, `pseudo-test.js` grün, `seiten-bauen.js --pruefen` AKTUELL.
2. `?v=` in `code-lernen/index.html` hochzählen (style.css, app.js, content) und `SW_V` in `app.js`, Seiten neu bauen.
3. `spielwiese-check.js` in „Prüfen vor jedem Push“ der Roadmap aufnehmen.
