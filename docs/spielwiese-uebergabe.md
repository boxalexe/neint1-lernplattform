# Spielwiese: Übergabe an die nächste Arbeitssitzung

Stand 19.12.2026, Zweig `spielwiese`. Dieses Dokument sagt, wo die Arbeit steht und wie eine Szene gebaut und geprüft wird.
Das Konzept, das Datenmodell und die Layout-Regeln stehen in [spielwiese.md](spielwiese.md); das hier ergänzt es und wiederholt es
nicht. Erst `spielwiese.md` lesen, dann dieses Dokument.

## Stand

Alle 48 Szenen sind fertig, geprüft und auf `main` live (19.12.2026). Die Schritte aus „Vor dem Livegang“ in `spielwiese.md`
sind erledigt: `?v=` und `SW_V` hochgezählt, Seiten neu gebaut, `spielwiese-check.js` steht in der Roadmap unter „Prüfen vor
jedem Push“. Weitere Änderungen an Szenen zählen `SW_V` in `app.js` hoch.

| Welt | Datei |
|---|---|
| Fabrik (`factory`) | `szenen-fabrik-pseudo.js` (Pseudocode), `szenen-fabrik.js` (OOP), `szenen-pss.js` (Software planen) |
| Küstenflug (`plane`) | `szenen-flug.js`, `szenen-pss.js` |
| Villa (`villa`) | `szenen-villa.js`, `szenen-pss.js` |

Jede Szene hat ein Beispiel (meist drei Fälle), zwei Aufgaben mit Gerüst und Vorschlägen je Lücke und eine Mini-Challenge.
Welche Szene es zu welcher Lektion gibt, legt `code-lernen/js/content/spielwiese.js` fest (`A.spielwiese.themen`).

Die PSS-Szenen (Software planen) zeigen das Diagramm als Tafel in der Welt (Entscheidung: „Diagramm in der Welt“): Whiteboard am
Leitstand, Klemmbrett im Cockpit, Bauplan am Bauzaun. Die Tafel folgt dem echten Lauf des Pseudocodes, es gibt keine
vorgegebenen `schritte`. Aufbau und Helfer stehen in `spielwiese.md` („PSS-Szenen“).

Bekannte Grenze: Bei 390 px Breite wird die Bühne mitskaliert, die Schrift auf Tafeln ist dann sehr klein (lesbar beim Vergrößern).
Meldung, Variablen, Ausgabe und alle Texte außerhalb der Bühne bleiben in voller Größe.

## Was der Nutzer festgelegt hat (zusätzlich zu spielwiese.md)

- Alles muss logisch funktionieren und nachvollziehbar sein, ohne fragwürdige Zwischenschritte. Die Bühne zeigt nur, was der Code
  wirklich tut: Ein Schild kündigt keinen Vergleich an, den die Schleife nie macht; eine Warnung erscheint nicht mitten in einem
  richtigen Ablauf; Teile fliegen nicht zum Greifarm, der Arm holt sie (siehe Greifarm-Choreografie in `spielwiese.md`).
- Nichts überlappt, alles bleibt lesbar, auch auf 390 px Breite. Beim Abspielen springt nichts. Tempo ab 0,15×.
- In der Challenge wird die falsch gewählte Antwort rot, die richtige grün (schon gebaut). Vorschauen einer Auswahl zeigen, was
  die Antwort behauptet, und verraten nicht, ob sie stimmt (kein Warnbanner, das bei jeder Option die Lösung zeigt).
- Prüfungsnahe Schreibweise, einsteigerfreundliche Sprache mit Bildern/Metaphern im Ton von Layer8Academy. Keine Quellenhinweise
  in Inhalten oder Commits (keine Kursanbieter, kein „angelehnt an IHK“); das Prüfungsziel zu nennen ist in Ordnung.
- Paare zeigen: wahr/falsch-Fälle und Gegenstücke (zerlegen/zusammensetzen, lineare/binäre Suche, push/pop) gehören zusammen.
- Echte Sprachen nur Java und Python. Java/Python erscheinen erst nach dem Bestehen als Vergleich.
- Eine Lektion mit zwei Welten zeigt in jeder Welt etwas anderes. Beispiel: Fabrik-Algorithmen = Sortieren und Minimum,
  Küstenflug-Algorithmen = lineare und binäre Suche; Fabrik-Texte = zerlegen und zusammensetzen, Küstenflug-Texte = Index und Länge.
- Commits auf Deutsch im Stil „Code lesen: Spielwiese …“. Nur lokal committen, gepusht wird nur auf ausdrückliche Ansage.

## Regeln, die beim Bauen immer wieder zuschlagen

- **Genau eine bestehende Kombination** je Aufgabe und je Lücken-Challenge. Jeder falsche Vorschlag scheitert an einem Fall mit
  eigener Begründung in `erklaerung`. Prüfen mit `kombis.js` und `luecken-kombis.js` (unten).
- **Eine Lücke pro Zeile.** Zwei `...` in einer Zeile sind ein Fehler (`spielwiese-check` meldet „2 Vorschlagslisten für 1
  Lückenzeile“). Lange Bedingungen in Wahrheitswerte aufteilen (`strich <- kennung[1] = "-"`).
- **`ersetze`-Anker** müssen wörtlich in Pseudocode, Java und Python stehen und dürfen nicht zusätzlich in Listen vorkommen
  (`split/join` ersetzt jedes Vorkommen). Wenn der Wert auch in einer Liste steht: `EINGABE` und `faelle[].eingaben` nehmen.
- **Ausgaben ohne Wahrheitswerte**, wenn Java/Python verglichen werden (Java `true` ≠ `WAHR`).
- **Interpreter-Eigenheiten** (`js/pseudo.js`): `%`, `==`, `&&` sind Fehler (dafür `nicht`-Regeln mit Erklärung, siehe
  Fabrik-Sprachen). `7 / 2` = 3.5, `7 DIV 2` = 3. `"0" + 9` ergibt `"09"` (Text + Zahl verkettet), also nicht als falschen
  Vorschlag gegen `"0" + TEXT(n)` stellen. Textindex `t[i]`, `LÄNGE`, `TEXT`, `ZAHL`, `SONST WENN`, `-1`, `!=` gehen. Ein Index
  hinter dem Ende meldet „Index n gibt es nicht“. Endlosschleifen brechen nach 3000 Schritten mit eigener Meldung ab.
- **Küstenflug:** Kamera `cam = x * LEN - 380`, das Flugzeug steht also immer bei 380 px. Höhen über `al(m)` (MAX 2000 m).
  Der Windpfeil ist eine Bildschirmrichtung (0 = nach rechts), keine Kompassrichtung. Schild über dem Flugzeug bei `sy - 56 … -30`,
  Ergebnisbanner oben bei y 46–76: in großer Höhe am Ende das Schild leeren. Hilfen in `szenen-flug.js`: `endkontrolle`
  (SOLL/IST-Banner), `zeilenAus`, `geaendertIn`, `zahlText`, `feuer` und `reihe` (Liste als schwebende Marken), `imBereich`.
- **Fabrik:** Maße und Helfer (`protokollBild`, `sprachBild`, `lagerStapel`, Greifarm über `welt.mische`) stehen in `spielwiese.md`.
  Szenen beschreiben beim Greifarm nur Start und Ziel, den Weg rechnet die Welt.
- Zeilenenden: Die Arbeitskopie hat CRLF (autocrlf). Die Werkzeuge `einfuegen.js` und `ersetzen.js` behalten die Zeilenenden bei.

## Werkzeuge (`tools/code-lernen/spielwiese/`)

| Werkzeug | Zweck |
|---|---|
| `kombis.js [ids]` | alle Vorschlagskombinationen je Aufgabe ausführen; Ziel: jede Aufgabe genau 1 bestehend. `GRUENDE=1` zeigt, warum die anderen fallen |
| `luecken-kombis.js` | dasselbe für Lücken-Challenges |
| `trace.js datei [eingaben]` | Pseudocode ausführen, jedes Ereignis mit Variablen und Ausgabe zeigen |
| `einfuegen.js szenendatei stueck.js` | neue Szene vor dem Schluss der Datei anhängen |
| `ersetzen.js datei paare.js` | exakte Ersetzungen, jeder Anker genau einmal (`module.exports = [[alt, neu]]`) |
| `kontaktbogen.js id ordner [teil]` | jeden Schritt aller Fälle als Bildbogen (Browser); `FSC=1 FCOLS=2 FNUR=7,12` für Einzelbilder in voller Größe |
| `uebergaenge.js id lauf fall von bis out.png` | 7 Zwischenbilder je Übergang (Greifarm, Band) |
| `durchlauf.js ordner breite höhe [ids]` | klickt Beispiel, Aufgaben und Challenge wie ein Nutzer durch, misst Springen, prüft Fortschritt und Konsole |

Browser-Werkzeuge brauchen Playwright (`npm i -D playwright` und `npx playwright install chromium`, oder `PLAYWRIGHT=<pfad>`)
und einen lokalen Server im Repo-Wurzelordner: `python -m http.server 8765 --bind 127.0.0.1` (andere Adresse über `SW_BASIS`).
`spielwiese-check.js` braucht `javac`, `java` und `python` im PATH oder `JAVAC`, `JAVA`, `PYTHON` gesetzt (getestet mit JDK 22,
Python 3.10).

## Ablauf je Szene

1. Lektion lesen (`code-lernen/js/content/…`), die fertige Szene derselben Lektion in der anderen Welt ansehen: nicht doppeln.
2. Szene in eine eigene Datei schreiben, mit `einfuegen.js` anhängen, `node --check`.
3. `node tools/code-lernen/spielwiese-check.js` (0 Fehler, 0 Hinweise), `kombis.js`, `luecken-kombis.js`.
4. `kontaktbogen.js <id> <ordner> alle` und **jedes Bild ansehen**: Überlappungen, verdeckte Schrift (Wolken, Palmen, Bandbeine),
   Schilder, die etwas Falsches behaupten. Kleine Bögen täuschen, im Zweifel `FSC=1`. Bei Greifarm/Band zusätzlich `uebergaenge.js`.
5. `durchlauf.js` bei 1500×1000 und 390×844: alle Phasen bestanden, keine Konsolenfehler, keine Sprünge.
6. `node tools/code-lernen/check.js`, `node tools/code-lernen/pseudo-test.js`, `node tools/code-lernen/seiten-bauen.js --pruefen`
   (AKTUELL).
7. Neue Welt-Fähigkeiten und Stolperfallen in `spielwiese.md` notieren, dann lokal committen.

Ändert eine Szene die Welt (`welt-*.js`), betrifft das alle Szenen dieser Welt: deren Bögen erneut ansehen.
Falsche Versuche (Syntax-, Laufzeit-, logischer Fehler) gehören mit auf den Bogen: Das Banner muss die richtige Fehlerart nennen.

## Vor dem Livegang

Steht in `spielwiese.md` („Vor dem Livegang“): alle 48 Szenen, alle Prüfungen grün, `?v=` und `SW_V` hochzählen, Seiten neu bauen.
