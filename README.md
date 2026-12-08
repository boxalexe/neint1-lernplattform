# Layer 8 Academy

Lernplattform für die IHK-Abschlussprüfung Teil 1 (AP1) der IT-Berufe, dazu Programmiergrundlagen und Übungsprüfungen für die AP2.
Kostenlos, ohne Anmeldung, ohne Tracking.

**Live:** https://layer8academy.boxberger.app/

![Startseite](docs/vorschau.png)

## Funktionen

| Bereich | Inhalt |
|---|---|
| Nachschlagewerk | 52 Kapitel (Netzwerke, IT-Sicherheit, Systeme, Software, Wirtschaft), Volltextsuche |
| Fragen | 1583 Multiple-Choice-Fragen in 53 Kategorien, Karteikartenmodus, Wiederholung falscher Antworten, Karten zum Ausdrucken |
| Glossar | 758 Begriffe, Erklärung beim Darüberfahren im Text |
| AP1-Simulator | Übungsprüfungen mit Zeitlimit und Auswertung |
| AP2-Simulator | Übungsprüfungen FIAE und FISI, jeweils Teil 1 und Teil 2, mit Lösungsbogen |
| Subnetting-Trainer | IPv4 und IPv6 |
| Code lesen | 11 Kurse, 146 Lektionen: Pseudocode, Softwareplanung, OOP/UML, SQL, Python, JavaScript, Java, C#, C, C++, Prüfungswissen AP2 |

Code lesen: Erklärung zu jeder Codezeile, Quiz, Übungen, Schritt-für-Schritt-Ausführung von Pseudocode und Java (mit dem JDK aufgezeichnet), interaktive Schreibtischtests, Bug-Arena (Fehlerzeile, Fehlerart und Korrektur finden; jede Korrektur ist mit dem JDK geprüft), JavaScript und SQL laufen im Browser, Autovervollständigung in den Codefeldern, Erklärung von Schlüsselwörtern beim Darüberfahren.

## Technik

- HTML, CSS und JavaScript ohne Framework, kein Build-Schritt für die Seiten
- Hosting: Cloudflare Workers (Static Assets), Push auf `main` deployt
- Statische Einzelseiten und Sitemaps für Suchmaschinen, erzeugt mit Node-Skripten in `tools/`
- SQL über [sql.js](https://github.com/sql-js/sql.js) (WebAssembly, lokal eingebunden)
- Fortschritt nur im `localStorage` des Browsers, kein Server, keine Datenbank

## Aufbau

```
index.html, app.js, styles.css   Hauptseite: Nachschlagewerk, Fragen, Glossar
seiten.js, seiten.css            Kopf und Navigation der erzeugten Einzelseiten
nachschlagen/, themen/           erzeugte Kapitel- und Themenseiten
ap1-simulator/                   Übungsprüfungen AP1 (Prüfungsoberfläche, wird von der AP2 mitgenutzt)
ap2-simulator/                   Übungsprüfungen AP2 FIAE und FISI
subnetting-trainer/              Subnetting-Trainer
code-lernen/
  js/core.js                     Inhaltsmodell, Textformat, Syntaxfärbung
  js/app.js                      Oberfläche, Routing, Quiz, Übungen
  js/pseudo.js                   Pseudocode-Interpreter mit Ablaufprotokoll
  js/uml.js                      SVG-Renderer für Klassen-, Sequenz-, Use-Case-, Aktivitätsdiagramme, Struktogramme
  js/editor.js                   Autovervollständigung
  js/sandbox.js, js/runner.js    JavaScript-Ausführung im Web Worker
  js/content/                    Kursinhalte, Begriffe, Kürzel, Praxis-Szenarien (domains.js)
  js/content/traces-java.js      aufgezeichnete Java-Abläufe für Player und Schreibtischtests (erzeugt)
  kurs/                          erzeugte Seiten pro Kurs und Lektion
tools/                           Build- und Prüfskripte (werden nicht ausgeliefert)
_headers, _redirects             Sicherheits-Header, Weiterleitungen
```

## Lokal starten

```
python -m http.server 8000
```

Dann `http://localhost:8000/` öffnen. Ein Webserver ist nötig, weil Web Worker und WebAssembly nicht über `file://` laufen.

## Skripte

| Befehl | Zweck |
|---|---|
| `node tools/seiten-bauen.mjs` | Kapitel- und Themenseiten der Hauptseite und `sitemap.xml` erzeugen |
| `node tools/code-lernen/seiten-bauen.js` | Seiten pro Kurs und Lektion und `code-lernen/sitemap.xml` erzeugen |
| `node tools/code-lernen/check.js` | Inhalte prüfen: Musterlösungen ausführen, Quiz, Doppelte, Antwortlängen |
| `node tools/code-lernen/trace-bauen.js [java|python]` | Beispiele schrittweise ausführen und die Abläufe aufzeichnen: Java über JDI (JDK nötig), Python über `sys.settrace` (`trace-python/tracer.py`, nur Standardbibliothek) |
| `node tools/code-lernen/pseudo-test.js` | Tests des Pseudocode-Interpreters |
| `node tools/code-lernen/run-predict.js` | Vorhersage- und Bug-Aufgaben mit echten Compilern prüfen (Python, JDK, .NET, gcc lokal nötig) |

Beide Seitenbauer kennen `--pruefen` und melden veraltete Seiten. Nach Änderungen an Java- oder Python-Beispielen zuerst `trace-bauen.js` für die Sprache, dann `check.js`, dann den Seitenbauer. `check.js` meldet veraltete Abläufe.

## Sicherheit

- Content Security Policy in `_headers`; Code lesen ohne Netzwerkzugriff (`connect-src 'none'`)
- JavaScript-Übungen laufen in einem Web Worker mit eigener CSP, `fetch`, `WebSocket`, `importScripts` und ähnliche sind vorher gesperrt, Abbruch nach 2,5 s
- Python, Java, C#, C und C++ werden nicht ausgeführt, dort gibt es Vorhersage-Aufgaben
- Keine Nutzerdaten auf einem Server

## Hinweis

Privates Lernprojekt, kein Angebot der IHK. Inhalte, Aufbau und Didaktik sind eigene Arbeit; programmiert mit KI-Unterstützung (Claude Code).
