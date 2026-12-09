/* Kurs: C – 13 Praxis-Module (Onlineshop, Login, Ticketsystem): von printf bis struct, Zeiger, malloc/free, Clean Code & Bug-Arena */
(function () {
  'use strict';
  const A = window.Academy, C = (lines, h, o) => A.code('c', lines, h, o);
  const PP = (prompt, code, ans, hint, expl) => Object.assign(A.predict(prompt, code, ans, hint, expl), { lang: 'c' });
  A.moved['c-ops'] = 'c-vars'; // „Rechnen und Vergleichen“ ist in Modul 2 und 3 aufgegangen

  A.track({
    id: 'c', title: 'C', tag: 'C',
    desc: 'Die Sprache nahe an der Hardware am Onlineshop- und Ticketsystem-Beispiel: printf, Datentypen, Funktionen, Arrays, struct, Fehlercodes, Zeiger, malloc/free, Clean Code und Bug-Arena.',
    intro: 'C ist klein, extrem schnell und läuft direkt auf der Hardware – in Betriebssystemen, Routern, Kassenterminals und Mikrocontrollern. Es gibt **keine Klassen** und keine automatische Speicherverwaltung: Du arbeitest direkt mit `struct`, Adressen und Speicher. Wer C versteht, versteht, was in Java, Python oder C# unter der Haube passiert.\n\nZum Übersetzen brauchst du z. B. **gcc** (`gcc -Wall main.c -o main`, starten: `./main`). Schalte immer `-Wall` ein – der Compiler warnt dich damit früh vor typischen C-Fallen.',
    lessons: [
      /* ---------- 1. Erstes Programm ---------- */
      {
        concept: 'hello', standalone: true, domain: 'shop', stage: 1,
        title: 'Das erste Programm: eine Bestellbestätigung',
        goal: 'Du schreibst ein lauffähiges C-Programm mit #include <stdio.h>, main und printf, setzt Zeilenumbrüche mit \\n und weißt, was Compiler und Linker tun.',
        terms: ['Quellcode', 'Compiler', 'Linker', 'Syntaxfehler'],
        parts: [
          A.text('Direkt auf die Maschine', 'C übersetzt deinen **Quellcode** über **Compiler** und **Linker** vor dem Start direkt in ausführbaren Maschinencode – fehlt etwa ein Semikolon, stoppt der Compiler sofort mit einem **Syntaxfehler**. Durch alle Module zieht sich unser **Onlineshop** – hier so schlank wie auf einem echten Kassenterminal.'),
          C([
            '#include <stdio.h>§Bindet printf ein. Ohne diese Zeile kennt C keine Ausgabe.',
            'int main(void) {§Hier startet jedes C-Programm. Rückgabewert int ist der Exit-Code.',
            '    printf("Vielen Dank fuer deine Bestellung!\\n");§\\n macht den Zeilenumbruch – C setzt keinen automatisch!',
            '    printf("Bestellnummer: %d\\n", 10427);§%d ist der Platzhalter für eine ganze Zahl.',
            '    return 0;§0 meldet dem Betriebssystem: alles erfolgreich beendet.',
            '}'
          ], 'Die Bestellbestätigung in C', { praxis: 'Kassensysteme, Bondrucker und Embedded-Scanner laufen oft in C: winziger Speicherverbrauch, null Overhead, Ausgabe über printf oder serielle Schnittstellen.' }),
          A.table(['', 'C', 'Java', 'Python'], [
            ['Ausgabe', '`printf("Hallo\\n");`', '`System.out.println("Hallo");`', '`print("Hallo")`'],
            ['Zeilenumbruch', 'manuell mit `\\n`', 'automatisch bei `println`', 'automatisch bei `print`'],
            ['Übersetzung', 'Compiler + Linker → Maschinencode', 'Compiler → Bytecode → JVM', 'Interpreter']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java, Modul 1](/code-lernen/kurs/java/hello/) und [Python, Modul 1](/code-lernen/kurs/python/hello/).')
        ],
        tips: [
          A.warn('Vergiss nie `\\n` am Ende von `printf` – sonst klebt die nächste Ausgabe direkt dahinter. Und `return 0;` am Ende von `main` signalisiert „kein Fehler“.')
        ],
        quiz: [
          A.q('Wofür steht `\\n` in `printf("Fertig\\n");`?', ['Für einen Zeilenumbruch', 'Für das Ende des Programms', 'Für die Zahl Null', 'Für einen Tabulator'], 0, 'C hängt keinen automatischen Zeilenumbruch an.'),
          A.q('Was bedeutet `return 0;` am Ende von `main()`?', ['Das Programm wurde ohne Fehler beendet', 'Das Programm hat 0 Zeilen ausgegeben', 'Der Speicher wird gelöscht und neu gestartet', 'Es ist ein Syntaxfehler aufgetreten'], 0, 'Exit-Code 0 heißt Erfolg; Werte ungleich 0 melden Fehler ans Betriebssystem.'),
          A.q('Welche Aufgabe hat der Linker nach dem C-Compiler?', ['Verbindet Objektdateien und Bibliotheken zur ausführbaren Datei', 'Führt den geschriebenen Quellcode Zeile für Zeile direkt aus', 'Fügt vergessene Semikolons vor dem Start automatisch ein', 'Startet den Debugger vor jeder einzelnen Ausgabezeile'], 0, 'Compiler erzeugt Objektdateien, der Linker baut daraus die fertige Binärdatei.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['printf("Bestellung 10427\\n");', 'printf("Versand: ");', 'printf("frei\\n");'], 'Bestellung 10427\nVersand: frei', 'Nur \\n erzeugt einen Zeilenumbruch.', 'Nach 10427 folgt ein Umbruch; „Versand: “ und „frei“ stehen in derselben Zeile.'),
          A.fill('Binde die Standard-Ein-/Ausgabe für `printf` ein.', '#include <{{stdio.h}}>', 'Header-Datei für Standard Input/Output.'),
          A.bug('Shop: Das Programm lässt sich nicht übersetzen (Syntaxfehler).', 'c', [
            'printf("Vielen Dank!\\n");',
            'printf("Bestellnummer: 10427\\n")',
            'printf("Versand: frei\\n");'
          ], { line: 1, kind: 'syntax', fixes: [
            'printf("Bestellnummer: 10427\\n");',
            'printf("Bestellnummer: 10427\\n"):',
            'print("Bestellnummer: 10427\\n");',
            'printf["Bestellnummer: 10427\\n"];'
          ], expect: 'Vielen Dank!\nBestellnummer: 10427\nVersand: frei' }, 'Womit endet jede Anweisung in C?', 'In Zeile 2 fehlt das Semikolon.')
        ]
      },

      /* ---------- 2. Variablen, Datentypen, Rechnen ---------- */
      {
        concept: 'vars', standalone: true, domain: 'shop', stage: 1,
        title: 'Variablen, Datentypen und Rechnen: Preise, Mengen, Platzhalter',
        goal: 'Du legst Variablen mit Startwert an, nutzt printf-Platzhalter (%d, %ld, %.2f, %c), rechnest mit Ganzzahl-Division und Modulo und kennst 0 als falsch in C.',
        terms: ['Variable', 'Datentyp', 'Konstante', 'Modulo', ['Cast (Typumwandlung)', 'Cast']],
        parts: [
          A.text('Immer initialisieren – sonst Zufallsmüll', 'In C hat eine nicht initialisierte **Variable** (`int menge;`) **keinen** Standardwert 0 – sie enthält beliebigen Datenmüll aus dem Arbeitsspeicher! Gib jeder Variable sofort einen Startwert. Geldbeträge rechnest du auch in C als ganze Zahl in Cent (`int` oder `long`).'),
          A.bild('Eine Variable ist ein **beschriftetes Fach**: Das Etikett ist der Name, der Inhalt der Wert, und ein neuer Wert verdrängt den alten. In C ist das Fach eine feste Stelle im Arbeitsspeicher mit einer eigenen **Hausnummer** (Adresse). Ein frisch angelegtes Fach wird nicht ausgefegt: Ohne Startwert liegt darin, was vorher an dieser Stelle stand. Darum heißt die Regel in C: immer initialisieren.'),
          C([
            'int preisInCent = 1999;§Ganze Zahl in Cent.',
            'int menge = 2;',
            'const int VERSAND_IN_CENT = 495;§Konstante: darf nicht verändert werden.',
            'menge = menge + 1;§Jetzt 3.',
            'int summe = preisInCent * menge;',
            'int euro = summe / 100;§Ganzzahl-Division: 5997 / 100 = 59.',
            'int cent = summe % 100;§Modulo (%): Rest 97.',
            'printf("Summe: %d,%02d Euro\\n", euro, cent);§%02d formatiert zweistellig (z. B. 05 statt 5).',
            'double schnitt = (double)17 / 4;§Cast auf double: 4.25 statt ganzzahlig 4.',
            'printf("Bewertung: %.2f\\n", schnitt);§%.2f zeigt 2 Nachkommastellen.'
          ], 'Variablen, Platzhalter und Modulo in C', { praxis: 'Formatstrings wie %d und %02d stecken in fast jeder C-Logzeile und in jedem Bondrucker-Layout.' }),
          A.table(['Platzhalter', 'Datentyp', 'Beispiel'], [
            ['`%d`', '`int` (ganze Zahl)', '`printf("%d", 1999);`'],
            ['`%ld`', '`long` (große ganze Zahl)', '`printf("%ld", 22900L);`'],
            ['`%.2f`', '`double` (2 Nachkommastellen)', '`printf("%.2f", 19.99);`'],
            ['`%c`', '`char` (ein Zeichen)', '`printf("%c", \'A\');`'],
            ['`%s`', '`char[]` (Zeichenkette)', '`printf("%s", "Funkmaus");`']
          ], 'Die wichtigsten printf-Platzhalter', 'Wahrheitswerte: In C ist **0 falsch** und **jede Zahl ungleich 0 wahr** (mit `#include <stdbool.h>` gibt es `bool`, `true` = 1, `false` = 0).')
        ],
        tips: [
          A.warn('`scanf("%d", &menge);` braucht das **`&`** (Adresse der Variable), damit `scanf` den eingelesenen Wert hineinschreiben kann!')
        ],
        quiz: [
          A.q('Was steht in C in `int menge;` ohne zugewiesenen Startwert?', ['Unvorhersehbarer Zufallsmüll aus dem Speicher', 'Immer automatisch der Wert 0', 'Der spezielle Wert null', 'Der Compiler weist automatisch 1 zu'], 0, 'C nullt lokale Variablen nicht automatisch – immer sofort initialisieren!'),
          A.q('Welcher Platzhalter gehört in `printf` zu einem `int`?', ['%d', '%f', '%c', '%s'], 0, '%d = decimal integer, %f = float/double, %c = char, %s = string.'),
          A.q('Welcher Zahlenwert gilt in C als „falsch“ (false)?', ['0', '-1', '1', '255'], 0, '0 ist falsch, jeder Wert ungleich 0 gilt als wahr.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['int summe = 22905;', 'printf("%d %d\\n", summe / 100, summe % 100);'], '229 5', 'Ganzzahl-Division liefert Euro, % liefert Rest-Cent.', '22905 / 100 = 229, Rest 5.'),
          A.fill('Ergänze den Platzhalter für den Preis in Cent (`int`).', 'printf("Preis: {{%d}} Cent\\n", 1999);', 'Platzhalter für ganze Zahlen in printf.'),
          A.bug('Bewertung: Bei 17 Sternen aus 4 Bewertungen zeigt C 4.00 statt 4.25.', 'c', [
            'int summe = 17;',
            'int anzahl = 4;',
            'double schnitt = summe / anzahl;',
            'printf("%.2f\\n", schnitt);'
          ], { line: 2, kind: 'logik', fixes: [
            'double schnitt = (double)summe / anzahl;',
            'double schnitt = (double)(summe / anzahl);',
            'int schnitt = summe / anzahl;',
            'double schnitt = summe % anzahl;'
          ], expect: '4.25' }, 'Welchen Typ haben summe und anzahl bei der Division?', 'Erst der Cast (double) vor summe macht daraus eine Kommazahl-Division.')
        ]
      },

      /* ---------- 3. Verzweigungen ---------- */
      {
        concept: 'cond', standalone: true, domain: 'shop', stage: 1,
        title: 'Verzweigungen: Versandkosten, Login-Sperre und switch',
        goal: 'Du steuerst Entscheidungen mit if/else if/else, switch und &&/||/!, erkennst die gefährliche if (x = 5)-Falle in C und prüfst Grenzwerte genau.',
        terms: ['Verzweigung', 'Bedingung', 'Grenzwert', 'Bedingungsoperator', 'Wahrheitstabelle'],
        parts: [
          A.text('Vorsicht bei = statt == in C', 'Verzweigungen funktionieren in C wie in Java – mit einer berühmten Falle: **`if (fehlversuche = 3)` ist in C gültiger Code!** Es weist 3 zu, 3 ist ungleich 0 (also wahr), und der Zweig läuft immer. Vergleichen heißt **`==`**.'),
          A.bild('Eine Verzweigung ist eine **Weiche im Paketzentrum**: Jedes Paket wird geprüft und fährt auf genau einem Band weiter. Bei mehreren Bedingungen biegt es an der ersten passenden Weiche ab, die Weichen dahinter sieht es nicht mehr. In C gilt jede Zahl außer 0 als wahr. Darum lässt die Weiche bei `if (menge = 0)` nie etwas durch: `=` legt 0 ins Fach, und 0 heißt falsch. Der Compiler warnt höchstens, verhindern tut er es nicht.'),
          C([
            'int warenwert = 4790;',
            'int istPrime = 0;§0 = falsch, 1 = wahr.',
            'int versand = (warenwert >= 5000 || istPrime) ? 0 : 495;§Bedingungsoperator ? : mit ODER.',
            'printf("Versand: %d Cent\\n", versand);',
            'int prio = 2;',
            'switch (prio) {',
            '    case 1: printf("sofort\\n"); break;§break nicht vergessen!',
            '    case 2: printf("4 Stunden\\n"); break;',
            '    default: printf("1 Woche\\n");',
            '}'
          ], 'Versandkosten und Ticket-Priorität in C', { praxis: 'Auf Mikrocontrollern und in Netzwerk-Daemons ist switch extrem schnell und übersichtlich für Statuscodes.' }),
          C(['int x = 7;§Erster Durchgang: ein Wert über der Grenze.', 'if (x > 5) {§7 > 5 ist **wahr**: Der if-Zweig läuft.', '    printf("%d > 5 ist wahr: if-Zweig\\n", x);', '} else {', '    printf("%d > 5 ist falsch: else-Zweig\\n", x);', '}', 'x = 5;§Zweiter Durchgang: genau auf der Grenze.', 'if (x > 5) {§5 > 5 ist **falsch**: C springt zu else.', '    printf("%d > 5 ist wahr: if-Zweig\\n", x);', '} else {', '    printf("%d > 5 ist falsch: else-Zweig\\n", x);', '}', 'printf("Wert der Bedingungen: %d %d\\n", 7 > 5, 5 > 5);§In C ist eine Bedingung eine Zahl: 1 für wahr, 0 für falsch.'], 'Trocken: dieselbe Bedingung einmal wahr, einmal falsch', { praxis: 'So testet man jede Bedingung: einmal mit einem Wert, der sie wahr macht, einmal mit einem, der sie falsch macht, am besten genau auf der Grenze. In der Qualitätssicherung heißen diese Testfälle Positiv- und Negativtest. In C sieht man dabei direkt die Zahlen 1 und 0.' }),
          A.table(['a', 'b', '`a && b`', '`a || b`', '`!a`'], [['1', '1', '**1**', '**1**', '0'], ['1', '0', '0', '**1**', '0'], ['0', '1', '0', '**1**', '**1**'], ['0', '0', '0', '0', '**1**']], 'Wahrheitstabelle: alle Fälle von 1 und 0', '`&&` ist nur 1, wenn beide Seiten 1 sind. `||` ist nur 0, wenn beide Seiten 0 sind. `!` dreht um. Zwei Wahrheitswerte ergeben genau vier Kombinationen, wer eine verknüpfte Bedingung prüft, geht alle vier durch. C hat ohne `<stdbool.h>` keinen eigenen Wahrheitstyp: 0 ist falsch, jede andere Zahl wahr, und Vergleiche liefern 1 oder 0.')
        ],
        quiz: [
          A.q('Was passiert in C bei `if (x = 5)`?', ['x wird auf 5 gesetzt und die Bedingung ist immer wahr', 'Der Compiler bricht zwingend mit einem Syntaxfehler ab', 'x wird mit 5 verglichen, ohne x zu verändern', 'Die Bedingung ist immer falsch'], 0, 'Eine Zuweisung liefert den zugewiesenen Wert (5 != 0 = wahr). Mit -Wall warnt gcc davor.'),
          A.q('Was passiert im `switch`, wenn nach `case 2:` das `break;` fehlt?', ['Die Anweisungen im nächsten case laufen ebenfalls mit', 'Der switch endet automatisch am Ende von case 2', 'Der Compiler bricht zwingend mit einer Fehlermeldung ab', 'Der Block von case 2 wird komplett übersprungen'], 0, 'Fall-through: ohne break läuft der nächste Fall mit.'),
          A.q('Ein Test prüft `x > 5` nur mit x = 7. Was fehlt noch?', ['Ein Test mit einem Wert, der die Bedingung falsch macht', 'Ein zweiter Test mit einem noch größeren Wert wie 70', 'Nichts, ein bestandener Test beweist die Bedingung komplett', 'Ein Test, ob 7 wirklich als ganze Zahl gespeichert ist'], 0, 'Erst der Gegenfall zeigt, ob der else-Zweig stimmt. Am besten genau auf der Grenze: x = 5.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['int warenwert = 5000;', 'int versand = warenwert >= 5000 ? 0 : 495;', 'printf("%d\\n", warenwert + versand);'], '5000', 'Prüfe den Grenzwert 5000 genau.', '5000 >= 5000 ist wahr (1), also versand = 0.'),
          A.bug('Service-Desk: Priorität 2 druckt sowohl „4 Stunden“ als auch „1 Tag“.', 'c', [
            'int prio = 2;',
            'switch (prio) {',
            '    case 1: printf("sofort\\n"); break;',
            '    case 2: printf("4 Stunden\\n");',
            '    case 3: printf("1 Tag\\n"); break;',
            '    default: printf("1 Woche\\n");',
            '}'
          ], { line: 3, kind: 'logik', fixes: [
            'case 2: printf("4 Stunden\\n"); break;',
            'case 2: printf("4 Stunden\\n"); continue;',
            'case 2: break; printf("4 Stunden\\n");',
            'case 2: return 0;'
          ], expect: '4 Stunden' }, 'Warum läuft case 3 noch mit?', 'In case 2 fehlt das break;.'),
          PP('Alle Fälle von && und ||: Was gibt das Programm aus?', ['int x = 5;', 'printf("%d %d %d\\n", x > 5 && x < 10, x > 5 || x < 10, !(x > 5));'], '0 1 1', 'In C liefert jeder Vergleich 1 (wahr) oder 0 (falsch).', 'x > 5 ist 0, x < 10 ist 1. 0 && 1 ist 0, 0 || 1 ist 1, !0 ist 1.')
        ]
      },

      /* ---------- 4. Schleifen ---------- */
      {
        concept: 'loops', standalone: true, domain: 'shop', stage: 2,
        title: 'Schleifen: Warenkorb, Login-Versuche, Bestände',
        goal: 'Du schreibst for-, while- und do…while-Schleifen sicher, steuerst sie mit break und continue und vermeidest Array-Überschreitungen.',
        terms: ['Schleife', 'Endlosschleife', 'Off-by-one-Fehler', ['Kopfgesteuerte Schleife', 'kopfgesteuert'], ['Fußgesteuerte Schleife', 'fußgesteuert']],
        parts: [
          A.text('Keine foreach-Schleife in C', 'C kennt kein `foreach` – über Arrays läufst du immer mit einer **`for`-Schleife** und einem Index `i` von `0` bis `anzahl - 1`. Da C **keine Array-Grenzen prüft**, ist ein **Off-by-one-Fehler** (`<= anzahl`) hier besonders gefährlich: Er liest fremden Speicher! Und in einer `while`-Schleife droht eine **Endlosschleife**, wenn sich die Abbruchbedingung nie ändert.'),
          A.bild('Eine Schleife ist der **Kommissionierer mit Pickliste**: Er geht Zeile für Zeile ab und macht bei jeder dasselbe. Was vor der Schleife steht, passiert einmal, was darin steht, in jeder Runde. C kennt nur die nummerierte Runde: `for (int i = 0; i < anzahl; i++)`. Wie lang die Pickliste ist, muss der Kommissionierer selbst wissen, denn ein C-Array verrät seine Länge nicht. Geht er eine Zeile zu weit, greift er ins Nachbarregal, und niemand hält ihn auf.'),
          C([
            'int preise[3] = {1999, 999, 3490};',
            'int summe = 0;',
            'for (int i = 0; i < 3; i++) {§Immer < anzahl, niemals <= anzahl!',
            '    summe += preise[i];',
            '}',
            'printf("Warenkorb: %d Cent\\n", summe);'
          ], 'Warenkorb-Summe mit for-Schleife', { praxis: 'In C-Code stehen Array-Größen immer als Konstante oder Parameter dabei – die Schleifenbedingung < n ist das wichtigste Sicherheitsnetz.' }),
          C(['int zaehler = 5;§Ein Startwert, der die Bedingung schon vor dem ersten Durchlauf **falsch** macht.', 'while (zaehler < 3) {§Kopfgesteuert: 5 < 3 ist falsch, der Block läuft kein einziges Mal.', '    printf("while-Block: %d\\n", zaehler);', '    zaehler++;', '}', 'printf("nach while: %d\\n", zaehler);§zaehler ist unverändert 5.', 'zaehler = 5;', 'do {§Fußgesteuert: Der Block läuft zuerst, ohne Prüfung.', '    printf("do-Block: %d\\n", zaehler);', '    zaehler++;', '} while (zaehler < 3);§Erst jetzt wird geprüft: 6 < 3 ist falsch, Schluss.', 'printf("nach do-while: %d\\n", zaehler);'], 'Trocken: while und do-while, wenn die Bedingung sofort falsch ist', { praxis: 'while ist kopfgesteuert: Eine leere Druckwarteschlange druckt nichts. do-while ist fußgesteuert: Ein Menü erscheint auch dann einmal, wenn als Erstes „Beenden“ gewählt wird. Mit Startwert 1 laufen beide gleich oft. Den Unterschied sieht man nur, wenn die Bedingung schon am Anfang falsch ist.' })
        ],
        quiz: [
          A.q('Was passiert in C bei `preise[3]` in einem Array `int preise[3]`?', ['C liest fremden Speicher (undefiniertes Verhalten / Absturz)', 'C wirft automatisch eine IndexOutOfRangeException', 'C liefert garantiert immer den Wert 0', 'C vergrößert das Array automatisch auf 4 Elemente'], 0, 'C prüft Array-Grenzen aus Geschwindigkeitsgründen nicht – Quelle klassischer Buffer-Overflows!'),
          A.q('Welche Schleife läuft garantiert mindestens einmal?', ['do { … } while (bedingung);', 'while (bedingung) { … }', 'for (int i = 0; i < 0; i++) { … }', 'Keine Schleife in C'], 0, 'do…while prüft die Bedingung erst nach dem ersten Durchlauf.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['int p[3] = {1000, 2500, 500};', 'int s = 0;', 'for (int i = 0; i < 3; i++) { if (p[i] >= 1000) s += p[i]; }', 'printf("%d\\n", s);'], '3500', 'Addiere nur Werte >= 1000.', '1000 + 2500 = 3500.'),
          PP('Kopf- gegen fußgesteuert: Was gibt das Programm aus?', ['int n = 10;', 'while (n < 5) { n++; }', 'do { n++; } while (n < 5);', 'printf("%d\\n", n);'], '11', 'Prüfe bei beiden Schleifen, wann die Bedingung zum ersten Mal geprüft wird.', 'while: 10 < 5 ist falsch, kein Durchlauf. do-while: ein Durchlauf ohne Prüfung, n wird 11, dann ist 11 < 5 falsch.')
        ]
      },

      /* ---------- 5. Funktionen ---------- */
      {
        concept: 'funcs', standalone: true, domain: 'shop', stage: 2,
        title: 'Funktionen: Versand, Rabatt und Call by Value',
        goal: 'Du definierst Funktionen vor ihrem Aufruf, trennst Rückgabewert von void und verstehst, warum C standardmäßig Kopien übergibt (Call by Value).',
        terms: ['Funktion', 'Parameter', 'Rückgabewert', 'Lokale Variable'],
        parts: [
          A.text('Kopien vs. Adressen', 'Eine **Funktion** in C muss **vor** ihrem Aufruf bekannt sein (entweder direkt dort definiert oder per Prototyp angekündigt). Parameter werden immer als **Kopie** übergeben (**Call by Value**): Änderst du den Parameter oder eine **lokale Variable** in der Funktion, bleibt das Original in `main` unverändert.'),
          A.bild('Eine Funktion ist ein **Getränkeautomat**: Parameter hinein, Rückgabewert heraus, das Innere bleibt verborgen. Weiterverwenden kannst du nur, was zurückgegeben wird. In C bekommt der Automat immer eine **Kopie** deiner Münze (Call by Value). Was er drinnen mit ihr macht, ändert dein Geld nicht. Soll er wirklich etwas bei dir verändern, gibst du ihm die Hausnummer deines Fachs, einen Zeiger: `void erhoehe(int *menge)`.'),
          C([
            'int rabattInCent(int summe) {§Funktion vor main definieren.',
            '    if (summe < 10000) return 0;',
            '    return summe * 10 / 100;',
            '}',
            'int versandInCent(int warenwert) {',
            '    return warenwert >= 5000 ? 0 : 495;',
            '}',
            '// in main',
            'int summe = 12500;',
            'int r = rabattInCent(summe);',
            'printf("Zu zahlen: %d Cent\\n", summe - r + versandInCent(summe - r));'
          ], 'Shop-Funktionen in C', { praxis: 'In großen C-Projekten stehen die Funktionsköpfe (Prototypen) in Header-Dateien (.h) und die Implementierung in .c-Dateien.' }),
          C(['int istSchaltjahr(int jahr) {§Rückgabe 1 (wahr) oder 0 (falsch).', '    if (jahr % 400 == 0) return 1;§Durch 400 teilbar: immer ein Schaltjahr.', '    if (jahr % 100 == 0) return 0;§Durch 100, aber nicht durch 400: kein Schaltjahr.', '    return jahr % 4 == 0;§Sonst entscheidet die 4. Der Vergleich liefert schon 1 oder 0.', '}', '// in main', 'int jahre[4] = {2024, 2023, 1900, 2000};§Testwerte für jede Regel, für 1 und für 0.', 'for (int i = 0; i < 4; i++) {', '    printf("%d %d\\n", jahre[i], istSchaltjahr(jahre[i]));', '}'], 'Trocken: eine Prüffunktion mit beiden Ergebnissen', { praxis: 'Kalender, Fristen und Zinstage hängen an dieser Regel. Zu einer Prüffunktion gehören Testwerte für beide Ergebnisse. Wer nur 2024 testet, merkt nicht, dass die Ausnahme für 1900 fehlt.' }),
          C(['void bucheEntnahme(int menge) {', '    if (menge <= 0) {', '        printf("Abgelehnt: Menge %d ist ungültig\\n", menge);', '        return;§**Früher Ausstieg**: return ohne Wert beendet eine void-Funktion sofort.', '    }', '    printf("Gebucht: %d Stück entnommen\\n", menge);§Läuft nur, wenn das return oben nicht gegriffen hat.', '}', '// in main', 'bucheEntnahme(5);§Bedingung falsch: Die Funktion läuft bis zum Ende.', 'bucheEntnahme(-5);§Bedingung wahr: Ausstieg direkt nach der Meldung.'], 'Trocken: früher Ausstieg und Normalfall', { praxis: 'Lagerbuchungen, Zahlungen, Formulare: Ungültiges wird am Anfang abgewiesen, der Normalfall folgt ohne Verschachtelung. Dieses Muster heißt Guard Clause und kommt im Modul Clean Code wieder.' })
        ],
        quiz: [
          A.q('Was passiert, wenn eine C-Funktion ihren Parameter `int lager` um 1 verringert?', ['Nur die lokale Kopie ändert sich, das Original in main bleibt gleich', 'Das Original in main wird direkt um 1 verringert', 'Der Compiler meldet einen Fehler wegen fehlendem const', 'Das Programm bricht mit einem Speicherfehler ab'], 0, 'Call by Value: Um das Original zu ändern, braucht die Funktion einen Zeiger (int *lager).')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['int rabatt(int s) { return s >= 10000 ? s * 10 / 100 : 0; }', '// in main', 'printf("%d %d\\n", rabatt(9999), rabatt(15000));'], '0 1500', 'Prüfe beide Werte gegen >= 10000.', '9999 → 0, 15000 → 1500.'),
          PP('Schaltjahr-Regeln: Was gibt das Programm aus?', ['int istSchaltjahr(int j) {', '    if (j % 400 == 0) return 1;', '    if (j % 100 == 0) return 0;', '    return j % 4 == 0;', '}', '// in main', 'printf("%d %d %d\\n", istSchaltjahr(2100), istSchaltjahr(2400), istSchaltjahr(2028));'], '0 1 1', 'Prüfe für jedes Jahr die Regeln in der Reihenfolge der Funktion.', '2100 ist nicht durch 400, aber durch 100 teilbar: 0. 2400 ist durch 400 teilbar: 1. 2028 erreicht die letzte Zeile, 2028 % 4 == 0: 1.')
        ]
      },

      /* ---------- 6. Arrays, char-Strings & 4 Standardalgorithmen ---------- */
      {
        concept: 'coll', standalone: true, domain: 'shop', stage: 2,
        title: 'Arrays, Strings (char[]) und die vier Standardalgorithmen',
        goal: 'Du bestimmst Array-Längen mit sizeof, arbeitest mit nullterminierten char-Strings (strlen, strcmp) und setzt die vier IHK-Standardalgorithmen in C um.',
        terms: ['Lineare Suche'],
        parts: [
          A.text('Arrays ohne .length und Texte mit \\0', 'Ein C-Array kennt seine eigene Länge nicht – im selben Block rechnest du sie mit `sizeof(arr) / sizeof(arr[0])` aus. Und C hat keinen `String`-Typ: Ein Text ist ein **`char`-Array**, abgeschlossen mit dem Nullbyte **`\'\\0\'`**. Vergleichen musst du Texte mit **`strcmp(a, b) == 0`**, niemals mit `==`!'),
          A.bild('Eine Liste ist eine **Reihe Schließfächer**: Die Nummer am Fach ist der Index, und gezählt wird wie bei Stockwerken ab dem Erdgeschoss 0. Bei 5 Fächern ist das letzte Fach 4. Ein C-Array ist eine fest eingebaute Reihe ohne Schild, auf dem die Länge steht: Die Anzahl musst du selbst mitführen. Ein Text ist eine Reihe Zeichen, deren letztes Fach ein unsichtbares Endzeichen `\\0` enthält. Wer dafür kein Fach einplant, schreibt ins Nachbarregal.'),
          C([
            'int preise[4] = {1999, 4950, 999, 3490};',
            'int n = sizeof(preise) / sizeof(preise[0]);§4 Elemente.',
            'int summe = 0, min = preise[0], fund = -1;§min startet beim ersten Element!',
            'for (int i = 0; i < n; i++) {',
            '    summe += preise[i];',
            '    if (preise[i] < min) min = preise[i];',
            '    if (preise[i] == 999 && fund == -1) fund = i;§Lineare Suche.',
            '}',
            'printf("Summe=%d Min=%d Index=%d\\n", summe, min, fund);'
          ], 'Die IHK-Standardalgorithmen in C', { praxis: 'Summieren, Minimum und lineare Suche sehen in C fast genauso aus wie in Java – nur die Array-Länge n musst du explizit mitführen.' }),
          C([
            'char artikel[] = "Maus";§Belegt 5 Bytes: M, a, u, s, \\0!',
            'printf("Laenge: %d, gleich: %d\\n", (int)strlen(artikel), strcmp(artikel, "Maus") == 0);§strcmp liefert 0 bei Gleichheit!'
          ], 'char-Strings mit strlen und strcmp', { praxis: 'Fehlt das Endzeichen \\0 in einem char-Array, liest printf weiter durch den Speicher – eine der bekanntesten C-Sicherheitslücken.' }),
          C(['char text[16];', 'int menge = 42;', 'sprintf(text, "%d", menge);§Hin: Zahl wird Text. In text stehen jetzt die Zeichen \'4\' und \'2\'.', 'int zurueck = atoi(text);§Zurück: atoi macht aus dem Text wieder eine Zahl.', 'printf("Text %s, Zahl %d, gleich: %d\\n", text, zurueck, zurueck == menge);', 'int stapel[5];§Ein Stapel aus Array und Zähler.', 'int oben = 0;§oben zählt, wie viele Elemente liegen.', 'stapel[oben] = 10; oben++;§push: ablegen, dann Zähler erhöhen.', 'stapel[oben] = 20; oben++;', 'oben--; int weg = stapel[oben];§pop, das Gegenstück: erst Zähler senken, dann den obersten Wert holen.', 'printf("pop: %d, übrig: %d\\n", weg, oben);'], 'Gegenstücke: Hin- und Rückweg', { praxis: 'Gegenstücke testet man als Hin- und Rückweg: Zerlegen und wieder Zusammensetzen muss beim Original landen. Genau so prüfen Import/Export-Schnittstellen, ob beim Speichern und Laden nichts verloren geht. In C baut man solche Paare oft selbst, etwa Stapel aus Array und Zähler.' }),
          A.table(['Hin', 'Zurück', 'Wofür'], [['`sprintf(text, "%d", n)`', '`atoi(text)`', 'Zahl zu Text und zurück'], ['`push`: `stapel[oben] = x; oben++;`', '`pop`: `oben--; x = stapel[oben];`', 'Stapel füllen und leeren, Reihenfolge genau umgekehrt'], ['`malloc(groesse)`', '`free(zeiger)`', 'Speicher holen und zurückgeben, jedes malloc braucht ein free'], ['`fopen(name, "r")`', '`fclose(datei)`', 'Datei öffnen und schließen'], ['`toupper(c)`', '`tolower(c)`', 'Zeichen umwandeln, braucht `#include <ctype.h>`'], ['`i++`', '`i--`', 'hoch- und herunterzählen']], 'Gegenstücke auf einen Blick', 'Zu fast jeder Operation gibt es eine, die sie umkehrt oder von der anderen Seite her arbeitet. Nicht jeder Rückweg ist verlustfrei: Nach Großschreibung und wieder Kleinschreibung ist die ursprüngliche Schreibweise weg.')
        ],
        quiz: [
          A.q('Wie viele Bytes belegt `char s[] = "Maus";` im Speicher?', ['5 (4 Buchstaben plus Endzeichen \\0)', '4 (genau die 4 Buchstaben)', '8 (immer ein Vielfaches von 8)', '1 (nur der Zeiger)'], 0, 'Jeder C-String endet automatisch mit dem Nullbyte \\0.'),
          A.q('Wann sind zwei C-Strings `a` und `b` inhaltlich gleich?', ['Wenn strcmp(a, b) == 0 ergibt', 'Wenn a == b ergibt', 'Wenn strcmp(a, b) == 1 ergibt', 'Wenn strlen(a) == strlen(b) ergibt'], 0, 'a == b vergleicht nur Adressen; strcmp liefert 0 bei identischem Inhalt.'),
          A.q('Welche Funktion macht `sprintf(text, "%d", n)` rückgängig?', ['atoi(text)', 'strlen(text)', 'strcpy(text, "")', 'printf(text)'], 0, 'sprintf schreibt die Zahl als Zeichen in text, atoi liest aus diesen Zeichen wieder eine Zahl.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['int preise[3] = {1999, 999, 3490};', 'int min = preise[0];', 'for (int i = 1; i < 3; i++) { if (preise[i] < min) min = preise[i]; }', 'printf("%d\\n", min);'], '999', 'Startwert ist 1999, verglichen wird mit 999 und 3490.', '999 ist der kleinste Wert.'),
          A.fill('Prüfe in C, ob `eingabe` gleich `"admin"` ist.', 'if ({{strcmp}}(eingabe, "admin") == {{0}}) { printf("ok\\n"); }', 'Textvergleichsfunktion aus <string.h> und ihr Rückgabewert bei Gleichheit.'),
          PP('Zahl zu Text und zurück: Was gibt das Programm aus?', ['char t[8];', 'sprintf(t, "%d", 125);', 'int z = atoi(t) + 1;', 'printf("%s %d %d\\n", t, z, (int)strlen(t));'], '125 126 3', 'Was steht nach sprintf in t, und wie viele Zeichen sind das?', 'sprintf schreibt die Zeichen 1, 2, 5 in t. atoi liest 125, plus 1 ergibt 126. strlen zählt 3 Zeichen.')
        ]
      },

      /* ---------- 7. Texte verarbeiten ---------- */
      {
        id: 'texte', standalone: true, domain: 'tickets', stage: 2,
        title: 'Texte verarbeiten: char-Arrays zerlegen, vergleichen und bauen',
        goal: 'Du suchst in C-Strings mit strchr, zerlegst sie mit strtok, kopierst Teile sicher mit Endzeichen, vergleichst mit strcmp, änderst Texte direkt im Array und baust Dateinamen mit snprintf.',
        terms: ['String', 'Zeichencode', 'Schaltjahr'],
        parts: [
          A.text('Text ist ein char-Array mit Endzeichen', 'Wie man Texte Zeichen für Zeichen verarbeitet, zeigt die Lektion [Texte im Pseudocode](/code-lernen/kurs/pseudo/texte/). In C ist das keine Übung, sondern Alltag: Ein **String** ist ein `char`-Array, das mit dem Nullbyte `\'\\0\'` endet, und jede Funktion aus `<string.h>` läuft Zeichen für Zeichen bis zu diesem Endzeichen. `strlen` und `strcmp` kennst du aus der [Array-Lektion](/code-lernen/kurs/c/coll/).\n\nDaraus folgen drei Regeln, die es in Java, Python und C# so nicht gibt: Das Ziel-Array muss groß genug sein, beim Kopieren von Teilen musst du das Endzeichen selbst setzen, und ein `char`-Array kannst du **direkt ändern**, weil es kein unveränderliches String-Objekt gibt.'),
          A.table(['Funktion', 'Liefert', 'Beispiel mit `char t[] = "Funkmaus";`'], [
            ['`strlen(t)`', 'Anzahl der Zeichen bis zum `\\0`', '`8`'],
            ['`t[i]`', 'Zeichen an Index `i`, änderbar', '`t[4]` ist `\'m\'`'],
            ['`strchr(t, c)` / `strrchr(t, c)`', 'Zeiger auf das erste oder letzte Vorkommen von `c`, sonst `NULL`', '`strchr(t, \'u\') - t` ist `1`'],
            ['`strstr(t, s)`', 'Zeiger auf den Anfang von `s` in `t`, sonst `NULL`', '`strstr(t, "maus")` ist nicht `NULL`'],
            ['`strcmp(a, b)`', '`0` bei Gleichheit, sonst negativ oder positiv', '`strcmp(t, "Funkmaus")` ist `0`'],
            ['`strncmp(a, b, n)`', 'vergleicht nur die ersten `n` Zeichen', 'beginnt `t` mit `"Funk"`?'],
            ['`strtok(t, ";")`', 'das nächste Stück, **ändert `t`**', 'siehe unten'],
            ['`snprintf(ziel, groesse, …)`', 'Text formatiert in ein Array schreiben, nie über `groesse` hinaus', '`snprintf(d, 16, "%02d", 7)` ergibt `"07"`'],
            ['`toupper(c)` / `tolower(c)`', 'ein **Zeichen** umwandeln, braucht `<ctype.h>`', '`toupper(\'m\')` ist `\'M\'`']
          ], 'Die wichtigsten String-Funktionen'),
          C([
            'const char *zeilen[] = {"resolution: 1920x1080", "fullscreen: true", "vsync: true"};§Drei Zeilen einer Konfigurationsdatei.',
            'for (int i = 0; i < 3; i++) {',
            '    const char *doppel = strchr(zeilen[i], \':\');§Zeiger auf den Doppelpunkt, oder NULL, wenn keiner da ist.',
            '    if (doppel == NULL) continue;',
            '    int pos = doppel - zeilen[i];§Zeiger minus Anfang ergibt den Index: bei "resolution" 10.',
            '    char schluessel[32];',
            '    strncpy(schluessel, zeilen[i], pos);§Genau pos Zeichen kopieren …',
            '    schluessel[pos] = \'\\0\';§… und das Endzeichen selbst setzen. strncpy tut das hier nicht.',
            '    const char *wert = doppel + 1;§Der Wert beginnt hinter dem Doppelpunkt.',
            '    while (*wert == \' \') wert++;§Führende Leerzeichen überspringen, indem der Zeiger weiterrückt.',
            '    printf("%s = %s\\n", schluessel, wert);',
            '}'
          ], 'Eine Konfiguration zeilenweise auslesen', { p: 'Der Wert wird nicht kopiert: `wert` zeigt einfach mitten in den vorhandenen Text. Das ist typisch C. Kopieren muss man nur, wenn ein Teilstück ein eigenes Endzeichen braucht, wie hier der Schlüssel.', praxis: 'So lesen Router, Drucker und Embedded-Geräte ihre Einstellungsdateien: ohne Bibliothek, Zeile für Zeile, mit strchr und Zeigern.' }),
          C([
            'char liste[] = "Kiel;Bonn;;Ulm";§Ein leeres Feld zwischen Bonn und Ulm.',
            'int anzahl = 0;',
            'for (char *teil = strtok(liste, ";"); teil != NULL; teil = strtok(NULL, ";")) {§Erster Aufruf mit dem Text, jeder weitere mit NULL: weiter im selben Text.',
            '    printf("[%s] ", teil);',
            '    anzahl++;',
            '}',
            'printf("\\n%d Teile\\n", anzahl);§strtok überspringt leere Felder: 3 Teile, nicht 4.',
            'printf("%s\\n", liste);§strtok hat jedes ; durch \\0 ersetzt. Vom Original ist nur "Kiel" lesbar.'
          ], 'Trocken: strtok zerlegt und zerstört', { p: 'Zwei Fallen auf einmal. Erstens schreibt `strtok` Endzeichen in den Text, das Original ist danach kaputt. Wer es noch braucht, kopiert vorher. Zweitens fasst `strtok` aufeinanderfolgende Trennzeichen zusammen. Bei CSV-Daten mit leeren Feldern verrutschen dadurch die Spalten.', praxis: 'Eine CSV-Zeile `"4711;;Maus"` mit leerem Feld für die Farbe liefert mit strtok nur zwei Teile, und „Maus“ landet in der Farbspalte. Für solche Daten sucht man die Trennzeichen selbst mit strchr.' }),
          C([
            'char a[16], b[16];',
            'strcpy(a, "width");§Zwei Arrays mit gleichem Inhalt.',
            'strcpy(b, "width");',
            'char *pa = a, *pb = b;',
            'printf("%d\\n", pa == pb);§== vergleicht Adressen: zwei Arrays, zwei Adressen, also 0.',
            'printf("%d\\n", strcmp(a, b) == 0);§strcmp vergleicht Zeichen für Zeichen: gleich, also 1.',
            'printf("%d\\n", strcmp("Maus", "maus") < 0);§M (77) kommt vor m (109): negativ, also 1.',
            'printf("%d\\n", strcmp("10", "9") < 0);§Zeichen für Zeichen: \'1\' vor \'9\'. Als Text ist "10" kleiner, also 1.'
          ], 'Trocken: == oder strcmp', { p: 'Von `strcmp` zählt nur das Vorzeichen: `0` heißt gleich, negativ heißt „a kommt zuerst“, entschieden am ersten unterschiedlichen Zeichencode. Wie groß der Wert ist, legt der C-Standard nicht fest. `strcmp(a, b) == -1` ist deshalb ein Fehler, auch wenn es auf dem eigenen Rechner zufällig klappt.', praxis: 'Login-Prüfungen mit `==` statt `strcmp` sind ein Klassiker in Code-Reviews: Der Vergleich kompiliert, liefert aber praktisch nie 1, und niemand kommt rein.' }),
          C([
            'char satz[] = "Heute Morgen habe ich Tee getrunken.";§Ein Array: änderbar.',
            'int wort = 0;§Zählt mit, im wievielten Wort wir sind.',
            'for (int i = 0; satz[i] != \'\\0\'; i++) {§Bis zum Endzeichen laufen.',
            '    if (satz[i] == \' \') wort++;§Ein Leerzeichen beginnt das nächste Wort.',
            '    else if (wort % 2 == 1) satz[i] = \'*\';§Jedes zweite Wort: Zeichen direkt im Array überschreiben.',
            '}',
            'printf("%s\\n", satz);'
          ], 'Jedes zweite Wort maskieren, direkt im Array', { p: 'Das geht nur, weil `satz` ein Array ist. Mit `char *satz = "Heute …";` zeigt `satz` auf ein String-Literal, und das darf man nicht ändern. Der Schreibversuch ist undefiniertes Verhalten und endet meist mit einem Absturz (Segmentation Fault).', praxis: 'Maskieren gehört zum Datenschutz-Alltag: Kreditkarten als `**** **** **** 4242`, Passwörter in Logdateien. In C passiert das oft direkt im Puffer, ohne Kopie.' }),
          C([
            'char wort[] = "Lager";',
            'int n = strlen(wort);',
            'for (int i = 0; i < n / 2; i++) {§Nur bis zur Mitte, sonst wird zurückgetauscht.',
            '    char tmp = wort[i];§Klassischer Dreieckstausch mit Hilfsvariable.',
            '    wort[i] = wort[n - 1 - i];',
            '    wort[n - 1 - i] = tmp;',
            '}',
            'printf("%s\\n", wort);',
            'char liste[32] = "";§Leer, aber mit Platz für 31 Zeichen und Endzeichen.',
            'for (int nr = 1004; nr <= 1006; nr++) {',
            '    char stueck[16];',
            '    snprintf(stueck, sizeof stueck, "%s%d", nr > 1004 ? ", " : "", nr);§Trennzeichen nur vor dem zweiten und jedem weiteren Stück.',
            '    strcat(liste, stueck);§strcat hängt an. Platz muss vorher reichen, sonst Pufferüberlauf.',
            '}',
            'printf("%s\\n", liste);'
          ], 'Gegenstücke: umdrehen und zusammenbauen', { praxis: 'Pufferüberläufe beim Zusammenbauen von Texten gehören zu den häufigsten Sicherheitslücken in C-Programmen. `snprintf` mit `sizeof` als Grenze schreibt nie über das Array hinaus, `strcat` und `sprintf` prüfen gar nichts.' }),
          C([
            'int max_tag(int jahr, int monat) {',
            '    if (monat == 4 || monat == 6 || monat == 9 || monat == 11) return 30;',
            '    if (monat == 2) {§**Schaltjahr**: durch 4 teilbar, aber nicht durch 100, es sei denn durch 400.',
            '        return (jahr % 4 == 0 && jahr % 100 != 0) || jahr % 400 == 0 ? 29 : 28;',
            '    }',
            '    return 31;',
            '}',
            '// in main',
            'char datei[32];',
            'int jahr = 2024, monat = 2;',
            'snprintf(datei, sizeof datei, "Import_%04d%02d%02d.csv", jahr, monat, max_tag(jahr, monat));§%02d füllt auf zwei Stellen mit führender Null auf, %04d auf vier.',
            'printf("%s\\n", datei);',
            'printf("%d %d\\n", max_tag(2100, 2), max_tag(2000, 2));§2100 ist durch 100 teilbar, aber nicht durch 400: 28. 2000 ist durch 400 teilbar: 29.'
          ], 'Dateinamen mit fester Breite und Monatsende', { praxis: 'Datum mit fester Breite im Dateinamen (`20240229`) sorgt dafür, dass die Dateien alphabetisch gleich chronologisch sortiert sind. Logrotation auf Linux-Servern benennt Dateien genau so.' }),
          A.table(['Hin', 'Zurück', 'Wofür'], [
            ['`strtok(t, ";")`', '`strcat` oder `snprintf`', 'zerlegen und wieder zusammenbauen, strtok zerstört dabei das Original'],
            ['`strchr(t, c)`', '`strrchr(t, c)`', 'von vorn oder von hinten suchen'],
            ['`toupper(c)`', '`tolower(c)`', 'ein Zeichen umwandeln, kein verlustfreier Rückweg'],
            ['`snprintf(t, n, "%d", z)`', '`atoi(t)`', 'Zahl zu Text und zurück'],
            ['`strcpy(ziel, quelle)`', '`strcmp(a, b)`', 'kopieren und danach prüfen, ob es gleich ist']
          ], 'Gegenstücke bei Texten'),
          A.table(['Aufgabe', 'C', 'Java', 'Python'], [
            ['Länge', '`strlen(t)`', '`t.length()`', '`len(t)`'],
            ['Suchen', '`strchr(t, c)` liefert Zeiger oder `NULL`', '`t.indexOf(c)` liefert Index oder `-1`', '`t.find(c)` liefert Index oder `-1`'],
            ['Inhalt vergleichen', '`strcmp(a, b) == 0`', '`a.equals(b)`', '`a == b`'],
            ['Zerlegen', '`strtok`, ändert das Original', '`t.split(";")`', '`t.split(";")`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java: Texte](/code-lernen/kurs/java/texte/) und [Python: Texte](/code-lernen/kurs/python/texte/).')
        ],
        tips: [
          A.warn('`strncpy(ziel, quelle, n)` setzt kein Endzeichen, wenn `quelle` mindestens `n` Zeichen lang ist. Danach immer `ziel[n] = \'\\0\';` schreiben, und das Ziel muss `n + 1` Plätze haben.'),
          A.warn('`strlen` zählt Bytes, nicht Buchstaben. In UTF-8 belegt ein `ü` zwei Bytes, `strlen("Müller")` ist deshalb 7.'),
          A.tip('Für Vergleiche ohne Groß- und Kleinschreibung gibt es keine Standardfunktion. Unter Linux heißt sie `strcasecmp`, unter Windows `_stricmp`. Portabel ist eine eigene Schleife mit `tolower`.')
        ],
        quiz: [
          A.q('Was liefert `strchr("Funkmaus", \'x\')`?', ['NULL', '-1', '0', '8'], 0, 'strchr liefert einen Zeiger. Gibt es das Zeichen nicht, ist es der Nullzeiger NULL.'),
          A.q('Wie viele Stücke liefert `strtok` für `"a;b;;c"` mit dem Trenner `";"`?', ['3', '4', '2', '5'], 0, 'strtok überspringt leere Felder zwischen zwei Trennzeichen: a, b und c.'),
          A.q('Was steht nach dem ersten `strtok(liste, ";")` mit `char liste[] = "Kiel;Bonn";` in `liste`?', ['"Kiel", weil das ; durch \\0 ersetzt wurde', '"Kiel;Bonn", strtok ändert nichts', '"Bonn", weil der erste Teil entfernt wurde', '"", weil die Liste geleert wurde'], 0, 'strtok schreibt an die Stelle des Trennzeichens ein Endzeichen. printf hört dort auf.'),
          A.q('Wann ist `strcmp(a, b)` negativ?', ['Wenn a nach Zeichencode vor b kommt', 'Wenn a kürzer ist als b, egal welche Zeichen', 'Wenn a und b verschieden lang sind', 'Wenn beim Vergleich ein Fehler auftritt'], 0, 'strcmp vergleicht Zeichen für Zeichen. Am ersten Unterschied entscheidet der kleinere Zeichencode.'),
          A.q('Warum stürzt `char *s = "Maus"; s[0] = \'H\';` meist ab?', ['s zeigt auf ein String-Literal, das man nicht ändern darf', 'Weil s kein Endzeichen hat und printf weiterliest', 'Weil \'H\' als char-Literal hier nicht erlaubt ist', 'Weil Zeiger in C grundsätzlich keinen Index haben'], 0, 'String-Literale liegen oft in schreibgeschütztem Speicher. Mit char s[] = "Maus"; entsteht dagegen eine änderbare Kopie.'),
          A.q('Ist 1900 ein Schaltjahr?', ['Nein: durch 100 teilbar, nicht durch 400', 'Ja: 1900 ist durch 4 teilbar', 'Ja: Jahrhundertjahre sind es immer', 'Nein: 1900 ist nicht durch 4 teilbar'], 0, 'Jahrhundertjahre sind nur Schaltjahre, wenn sie durch 400 teilbar sind: 2000 ja, 1900 und 2100 nicht.')
        ],
        tasks: [
          PP('Datenschutz im Log: Was gibt das Programm aus?', ['char s[] = "Das Passwort lautet Sommer2026 und bleibt geheim";', 'int wort = 0;', 'for (int i = 0; s[i] != \'\\0\'; i++) {', '    if (s[i] == \' \') wort++;', '    else if (wort % 2 == 1) s[i] = \'*\';', '}', 'printf("%s\\n", s);'], 'Das ******** lautet ********** und ****** geheim', 'Zähle die Wörter ab 0. Ersetzt werden die Zeichen in Wörtern mit ungerader Nummer.', 'Wort 1 Passwort (8 Zeichen), 3 Sommer2026 (10), 5 bleibt (6). Die Leerzeichen bleiben stehen.'),
          PP('Lieferadresse zerlegen: Was gibt das Programm aus?', ['char adr[] = "Hauptstr. 5;;34117;Kassel";', 'int n = 0;', 'char *t = strtok(adr, ";");', 'while (t != NULL) {', '    n++;', '    t = strtok(NULL, ";");', '}', 'printf("%d %s\\n", n, adr);'], '3 Hauptstr. 5', 'Wie behandelt strtok das leere Feld? Was ist von adr danach noch lesbar?', 'Das leere Feld wird übersprungen: drei Teile. strtok hat das erste ; durch \\0 ersetzt, also endet adr hinter „Hauptstr. 5“.'),
          PP('Serienbrief: Die Datenbank liefert „Nachname, Vorname“. Was gibt das Programm aus?', ['char roh[] = "Schmidt, Lisa";', 'char *komma = strchr(roh, \',\');', '*komma = \'\\0\';', 'char *vorname = komma + 2;', 'printf("Anrede: %s %s\\n", vorname, roh);', 'printf("%d\\n", (int)strlen(roh));'], 'Anrede: Lisa Schmidt\n7', 'Was bewirkt das Endzeichen an der Stelle des Kommas?', 'An die Stelle des Kommas kommt \\0, roh endet damit hinter „Schmidt“ (7 Zeichen). vorname zeigt zwei Zeichen weiter, hinter Komma und Leerzeichen.'),
          A.bug('Rechteprüfung: Auch der Admin bekommt nur Lesezugriff.', 'c', [
            'char benutzer[2][16] = {"admin", "gast1"};',
            'for (int i = 0; i < 2; i++) {',
            '    if (benutzer[i] == "admin") printf("%s: Vollzugriff\\n", benutzer[i]);',
            '    else printf("%s: Lesezugriff\\n", benutzer[i]);',
            '}'
          ], { line: 2, kind: 'logik', fixes: [
            '    if (strcmp(benutzer[i], "admin") == 0) printf("%s: Vollzugriff\\n", benutzer[i]);',
            '    if (strcmp(benutzer[i], "admin")) printf("%s: Vollzugriff\\n", benutzer[i]);',
            '    if (strlen(benutzer[i]) == strlen("admin")) printf("%s: Vollzugriff\\n", benutzer[i]);',
            '    if (strcmp(benutzer[i], "admin") > 0) printf("%s: Vollzugriff\\n", benutzer[i]);'
          ], expect: 'admin: Vollzugriff\ngast1: Lesezugriff' }, 'Was vergleicht == bei zwei char-Arrays?', '== vergleicht die Adressen des Arrays und des Literals, die nie gleich sind. Den Inhalt prüft strcmp, und Gleichheit heißt Rückgabewert 0.'),
          A.bug('Umdrehen: Der Router-Name soll rückwärts erscheinen, kommt aber unverändert heraus.', 'c', [
            'char wort[] = "Router";',
            'int n = strlen(wort);',
            'for (int i = 0; i < n; i++) {',
            '    char tmp = wort[i];',
            '    wort[i] = wort[n - 1 - i];',
            '    wort[n - 1 - i] = tmp;',
            '}',
            'printf("%s\\n", wort);'
          ], { line: 2, kind: 'logik', fixes: [
            'for (int i = 0; i < n / 2; i++) {',
            'for (int i = 0; i <= n / 2; i++) {',
            'for (int i = 0; i < n - 1; i++) {',
            'for (int i = 1; i < n / 2; i++) {'
          ], expect: 'retuoR' }, 'Was passiert, wenn die Schleife über die Mitte hinausläuft?', 'Jedes Paar wird bis zur Mitte einmal getauscht und danach ein zweites Mal zurück. Die Schleife darf nur bis n / 2 laufen.'),
          PP('Import-Dateinamen: Was gibt das Programm aus?', ['int max_tag(int jahr, int monat) {', '    if (monat == 4 || monat == 6 || monat == 9 || monat == 11) return 30;', '    if (monat == 2) return (jahr % 4 == 0 && jahr % 100 != 0) || jahr % 400 == 0 ? 29 : 28;', '    return 31;', '}', '// in main', 'int daten[3][2] = {{2023, 12}, {2022, 2}, {2026, 4}};', 'char name[32];', 'for (int i = 0; i < 3; i++) {', '    snprintf(name, sizeof name, "Import_%d%02d%02d", daten[i][0], daten[i][1], max_tag(daten[i][0], daten[i][1]));', '    printf("%s\\n", name);', '}'], 'Import_20231231\nImport_20220228\nImport_20260430', 'Ist 2022 ein Schaltjahr? Wie viele Tage hat der April?', 'Dezember hat 31 Tage, 2022 ist nicht durch 4 teilbar, also hat der Februar 28 Tage, der April hat 30.'),
          A.fill('Suche den Doppelpunkt und prüfe, ob es ihn gibt.', 'char *doppel = {{strchr}}(zeile, \':\');\nif (doppel != {{NULL}}) printf("Wert: %s\\n", doppel + 1);', 'Welche Funktion liefert einen Zeiger auf ein Zeichen, und was liefert sie ohne Treffer?'),
          A.choose('Alle drei Varianten geben die Länge 7 aus. Welche ist am saubersten?', 'c', [
            ['char text[] = "Headset";', 'int n = 0;', 'while (text[n] != \'\\0\') n++;', 'printf("%d\\n", n);'],
            ['char text[] = "Headset";', 'printf("%d\\n", (int)strlen(text));'],
            ['char text[] = "Headset";', 'printf("%d\\n", (int)(sizeof text - 1));']
          ], { a: 1, expect: '7' }, 'Welche Variante funktioniert auch, wenn text ein größeres Array oder ein Zeiger ist?', 'strlen ist die Standardfunktion und zählt bis zum Endzeichen. Die Schleife macht dasselbe von Hand. sizeof - 1 klappt nur, weil das Array genau so groß ist wie der Text. Bei char text[32] käme 31 heraus, bei einem Zeiger die Größe des Zeigers.')
        ]
      },

      /* ---------- 8. Sortieren, Suchen, Vergleichen ---------- */
      {
        id: 'sortieren', standalone: true, domain: 'shop', stage: 2,
        title: 'Sortieren, Suchen und Vergleichen: Bubblesort, qsort und bsearch',
        goal: 'Du führst Bubblesort von Hand und in C aus, sortierst mit qsort und einer eigenen Vergleichsfunktion, suchst binär selbst und mit bsearch und vergleichst Arrays mit memcmp.',
        terms: [['Bubble Sort', 'Bubblesort'], ['Stabiles Sortierverfahren', 'stabil'], ['Lineare Suche', 'lineare Suche', 'linearen Suche'], ['Binäre Suche', 'binäre Suche', 'binären Suche'], 'O-Notation', 'Zeichencode'],
        parts: [
          A.text('Erst sortieren, dann schnell finden', '„Preis aufsteigend“ im Kassensystem, die Bestenliste, das Telefonbuch: Sortierte Daten sind leichter zu lesen und viel schneller zu durchsuchen. Die **lineare Suche** aus der [Array-Lektion](/code-lernen/kurs/c/coll/) prüft Element für Element. In einem sortierten Array halbiert die **binäre Suche** den Suchbereich bei jedem Schritt. Beide Verfahren von Hand zeigt die Lektion [Standardalgorithmen im Pseudocode](/code-lernen/kurs/pseudo/algos/).\n\nC bringt mit `qsort` und `bsearch` aus `<stdlib.h>` beides mit. Weil C keine Generics kennt, arbeiten beide mit `void`-Zeigern und einer **Vergleichsfunktion**, die du selbst schreibst.'),
          A.table(['Durchlauf', 'Vergleich', 'Tauschen?', 'Array danach'], [
            ['1', '2 und 6', 'nein', '2, 6, 1, 3, 5, 4'],
            ['1', '6 und 1', 'ja', '2, 1, 6, 3, 5, 4'],
            ['1', '6 und 3', 'ja', '2, 1, 3, 6, 5, 4'],
            ['1', '6 und 5', 'ja', '2, 1, 3, 5, 6, 4'],
            ['1', '6 und 4', 'ja', '2, 1, 3, 5, 4, **6**'],
            ['2', '2 und 1', 'ja', '1, 2, 3, 5, 4, **6**'],
            ['2', '2 und 3', 'nein', '1, 2, 3, 5, 4, **6**'],
            ['2', '3 und 5', 'nein', '1, 2, 3, 5, 4, **6**'],
            ['2', '5 und 4', 'ja', '1, 2, 3, 4, **5**, **6**'],
            ['3', '1 und 2, 2 und 3, 3 und 4', 'nein', '1, 2, 3, 4, 5, 6: kein Tausch, fertig']
          ], 'Bubblesort von Hand: {2, 6, 1, 3, 5, 4}', 'Nach jedem Durchlauf steht der größte noch unsortierte Wert ganz hinten (fett). Der dritte Durchlauf tauscht nichts mehr, also ist das Array sortiert.'),
          C([
            'int zahlen[] = {2, 6, 1, 3, 5, 4};',
            'int n = sizeof zahlen / sizeof zahlen[0];',
            'for (int durchlauf = 0; durchlauf < n - 1; durchlauf++) {§Höchstens n - 1 Durchläufe.',
            '    int getauscht = 0;§Ohne <stdbool.h> gibt es kein bool: 0 heißt falsch.',
            '    for (int j = 0; j < n - 1 - durchlauf; j++) {§Hinten stehen schon die fertigen Werte.',
            '        if (zahlen[j] > zahlen[j + 1]) {',
            '            int tmp = zahlen[j];§Dreieckstausch über eine Hilfsvariable.',
            '            zahlen[j] = zahlen[j + 1];',
            '            zahlen[j + 1] = tmp;',
            '            getauscht = 1;',
            '        }',
            '    }',
            '    printf("Durchlauf %d:", durchlauf + 1);',
            '    for (int k = 0; k < n; k++) printf(" %d", zahlen[k]);',
            '    printf("\\n");',
            '    if (!getauscht) break;§Kein Tausch: fertig, auch wenn noch Durchläufe übrig wären.',
            '}'
          ], 'Bubblesort in C', { praxis: 'Bubblesort braucht im schlechtesten Fall rund n²/2 Vergleiche, in der **O-Notation** O(n²). Auf einem Mikrocontroller mit 20 Messwerten ist das völlig in Ordnung und spart Programmspeicher. Für große Datenmengen nimmt man `qsort`.' }),
          A.table(['Verfahren', 'Idee', 'Stabil', 'Aufwand'], [
            ['Bubblesort', 'Nachbarn vergleichen und tauschen', 'ja', 'O(n²)'],
            ['Selection Sort (Auswahl)', 'das kleinste Element suchen und nach vorn holen', 'nein', 'O(n²)'],
            ['Insertion Sort (Einfügen)', 'jedes Element in den schon sortierten Teil einfügen', 'ja', 'O(n²), bei fast sortierten Daten schnell'],
            ['Merge Sort', 'halbieren, beide Hälften sortieren, zusammenführen', 'ja', 'O(n log n)'],
            ['Quicksort', 'ein Pivot-Element wählen, kleinere links, größere rechts, dann beide Seiten weiter sortieren', 'nein', 'im Mittel O(n log n)']
          ], 'Sortierverfahren im Überblick', 'Ein Verfahren ist **stabil**, wenn gleich große Elemente ihre bisherige Reihenfolge behalten. Der C-Standard schreibt für `qsort` weder ein Verfahren noch Stabilität vor. Wer Stabilität braucht, nimmt ein zweites Sortierkriterium in die Vergleichsfunktion auf.'),
          C([
            'int aufsteigend(const void *a, const void *b) {§qsort übergibt Zeiger auf zwei Elemente, ohne Typ.',
            '    int x = *(const int *)a, y = *(const int *)b;§Erst in int-Zeiger umwandeln, dann den Wert lesen.',
            '    return (x > y) - (x < y);§Liefert -1, 0 oder 1. Ein schlichtes x - y kann bei großen Werten überlaufen.',
            '}',
            'int absteigend(const void *a, const void *b) {',
            '    return aufsteigend(b, a);§Gegenstück: dieselbe Funktion mit vertauschten Argumenten.',
            '}',
            '// in main',
            'int preise[] = {3490, 999, 22900, 1999, 4950};',
            'int n = sizeof preise / sizeof preise[0];',
            'qsort(preise, n, sizeof preise[0], aufsteigend);§Array, Anzahl, Größe eines Elements, Vergleichsfunktion.',
            'for (int i = 0; i < n; i++) printf("%d ", preise[i]);',
            'printf("\\n");',
            'qsort(preise, n, sizeof preise[0], absteigend);',
            'for (int i = 0; i < n; i++) printf("%d ", preise[i]);',
            'printf("\\n");'
          ], 'qsort mit eigener Vergleichsfunktion', { p: 'Die Vergleichsfunktion folgt derselben Regel wie `strcmp`: negativ heißt „a zuerst“, positiv „b zuerst“, 0 „gleich“. Der Funktionsname ohne Klammern übergibt die Funktion selbst, nicht ihr Ergebnis.', praxis: 'Genau dieses Muster mit `void`-Zeigern und Vergleichsfunktion steckt auch in Java (`Comparator`), C# (`Comparison`) und JavaScript (`sort((a, b) => …)`). C zeigt nur offen, wie es intern funktioniert.' }),
          C([
            'int nach_name(const void *a, const void *b) {',
            '    return strcmp(*(const char **)a, *(const char **)b);§Die Elemente sind char-Zeiger, a zeigt also auf einen char-Zeiger.',
            '}',
            '// in main',
            'const char *namen[] = {"bernd", "Anna", "anton", "Bea"};',
            'qsort(namen, 4, sizeof namen[0], nach_name);',
            'for (int i = 0; i < 4; i++) printf("%s ", namen[i]);§Nach Zeichencode: Großbuchstaben (A ist 65) vor Kleinbuchstaben (a ist 97).',
            'printf("\\n");'
          ], 'Texte sortieren nach Zeichencode', { p: '`strcmp` kennt keine Sprache, nur Zeichencodes. Umlaute in UTF-8 bestehen aus zwei Bytes mit Codes über 127 und landen hinter z. Für Sortierung nach Spracheinstellung gibt es `strcoll` mit `setlocale`.', praxis: 'Dateinamen, Hostnamen und Konfigurationsschlüssel sortiert man bewusst nach Zeichencode: Das Ergebnis ist auf jedem System gleich. Für Namen, die Menschen lesen, reicht das nicht.' }),
          C([
            'int binaere_suche(const int *liste, int n, int gesucht) {',
            '    int links = 0, rechts = n - 1;',
            '    while (links <= rechts) {',
            '        int mitte = (links + rechts) / 2;§Ganzzahldivision rundet ab.',
            '        if (liste[mitte] == gesucht) return mitte;',
            '        if (liste[mitte] < gesucht) links = mitte + 1;§Gesuchtes ist größer: rechte Hälfte.',
            '        else rechts = mitte - 1;§Gesuchtes ist kleiner: linke Hälfte.',
            '    }',
            '    return -1;§Bereich leer: nicht vorhanden.',
            '}',
            '// in main',
            'int nummern[] = {4950, 999, 22900, 1999, 3490};§Unsortiert.',
            'printf("%d\\n", binaere_suche(nummern, 5, 1999));§1999 steht an Index 3, gemeldet wird -1. Die Suche schaut in die Mitte (22900), schließt daraus, 1999 müsse links liegen, und sucht dort vergeblich.',
            'int sortiert[] = {999, 1999, 3490, 4950, 22900};',
            'printf("%d\\n", binaere_suche(sortiert, 5, 1999));§Sortiert stimmt es: Index 1.'
          ], 'Trocken: binäre Suche ohne und mit Sortierung', { p: 'Diese Funktion ist Prüfungsstoff in jeder Sprache. In C ist sie zusätzlich nützlich, weil `bsearch` nur einen Zeiger liefert und man den Index erst ausrechnen muss.', praxis: 'Das ist der gefährlichste Fehlertyp: kein Absturz, keine Warnung, nur ein falsches Ergebnis. Ein Artikel, der da ist, wird als „nicht vorhanden“ gemeldet.' }),
          C([
            'int vergleich(const void *a, const void *b) {',
            '    int x = *(const int *)a, y = *(const int *)b;',
            '    return (x > y) - (x < y);',
            '}',
            '// in main',
            'int plz[] = {10115, 20095, 34117, 50667, 80331};§Aufsteigend sortiert.',
            'int gesucht = 34117;',
            'int *fund = bsearch(&gesucht, plz, 5, sizeof plz[0], vergleich);§Liefert einen Zeiger auf das gefundene Element oder NULL.',
            'if (fund != NULL) printf("Index %d\\n", (int)(fund - plz));§Zeiger minus Array-Anfang ergibt den Index: 2.',
            'gesucht = 40210;',
            'fund = bsearch(&gesucht, plz, 5, sizeof plz[0], vergleich);',
            'printf("%s\\n", fund == NULL ? "nicht gefunden" : "gefunden");'
          ], 'Binär suchen mit bsearch', { praxis: 'Bei 1000 Elementen braucht die binäre Suche höchstens 10 Schritte, die lineare bis zu 1000. In Firmware für Steuergeräte liegen Tabellen (Kennlinien, Fehlercodes) deshalb oft sortiert im Flash und werden binär durchsucht.' }),
          C([
            'int soll[] = {35, 0, 8};§Bestand laut Warenwirtschaft.',
            'int ist[] = {35, 0, 8};§Bei der Inventur gezählt: gleicher Inhalt, eigenes Array.',
            'int *auch_soll = soll;§Kein neues Array, nur ein Zeiger auf dasselbe.',
            'printf("%d\\n", (int *)soll == (int *)ist);§== vergleicht Adressen: 0.',
            'printf("%d\\n", auch_soll == soll);§Dieselbe Adresse: 1.',
            'printf("%d\\n", memcmp(soll, ist, sizeof soll) == 0);§memcmp vergleicht Byte für Byte, sizeof soll ist die Größe in Bytes: 1.',
            'auch_soll[1] = 5;§Ändert das Array, auf das beide zeigen …',
            'printf("%d\\n", soll[1]);§… also auch soll.'
          ], 'Arrays vergleichen: Adresse und Inhalt', { p: 'Die Länge für `memcmp` ist in **Bytes** angegeben, nicht in Elementen. `memcmp(a, b, 3)` vergleicht bei `int`-Arrays nur die ersten 3 Bytes, also nicht einmal das erste Element vollständig.', praxis: 'Prüfsummen, Seriennummern, MAC-Adressen: In der hardwarenahen Programmierung vergleicht man Byte-Folgen ständig mit memcmp. Bei Passwörtern und Schlüsseln braucht es eine Variante mit fester Laufzeit, weil memcmp beim ersten Unterschied abbricht und das messbar ist.' }),
          A.table(['Das eine', 'Das andere', 'Unterschied'], [
            ['`aufsteigend(a, b)`', '`aufsteigend(b, a)`', 'aufsteigend oder absteigend, dieselbe Vergleichsfunktion'],
            ['Schleife über alle Elemente', '`bsearch` / eigene binäre Suche', 'lineare Suche, geht immer, oder binäre Suche, nur sortiert, dafür viel schneller'],
            ['`a == b`', '`memcmp(a, b, sizeof a) == 0`', 'gleiche Adresse oder gleicher Inhalt'],
            ['`int *b = a;`', '`memcpy(b, a, sizeof a);`', 'zweiter Zeiger oder echte Kopie in ein eigenes Array'],
            ['`strcmp`', '`strcoll`', 'nach Zeichencode oder nach Spracheinstellung']
          ], 'Gegenstücke beim Sortieren und Vergleichen'),
          A.table(['Aufgabe', 'C', 'Java', 'Python'], [
            ['Sortieren', '`qsort(arr, n, sizeof arr[0], vergleich)`', '`Arrays.sort(arr)`', '`liste.sort()`'],
            ['Binäre Suche', '`bsearch(&x, arr, n, sizeof arr[0], vergleich)`', '`Arrays.binarySearch(arr, x)`', '`bisect_left(liste, x)`'],
            ['Ergebnis „nicht gefunden“', '`NULL`', 'negative Zahl', 'Position prüfen'],
            ['Inhalt vergleichen', '`memcmp(a, b, sizeof a) == 0`', '`Arrays.equals(a, b)`', '`a == b`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java: Sortieren](/code-lernen/kurs/java/sortieren/) und [Python: Sortieren](/code-lernen/kurs/python/sortieren/).')
        ],
        tips: [
          A.warn('`bsearch` setzt ein Array voraus, das mit **derselben** Vergleichsfunktion sortiert ist. Auf unsortierten Daten liefert es `NULL` oder einen falschen Treffer, ohne Fehlermeldung.'),
          A.warn('`sizeof arr` liefert die Größe in Bytes nur dort, wo das Array definiert ist. In einer Funktion mit Parameter `int *arr` oder `int arr[]` ist es die Größe eines Zeigers. Die Anzahl muss man deshalb immer mitgeben.'),
          A.tip('Beim Bubblesort von Hand: Zähle Vergleiche und Tauschvorgänge getrennt. Bei n Elementen hat der erste Durchlauf n - 1 Vergleiche, jeder weitere einen weniger.')
        ],
        quiz: [
          A.q('Wie sieht `{2, 6, 1, 3, 5, 4}` nach dem ersten Bubblesort-Durchlauf aus?', ['{2, 1, 3, 5, 4, 6}', '{1, 2, 3, 4, 5, 6}', '{2, 1, 6, 3, 5, 4}', '{1, 2, 6, 3, 5, 4}'], 0, 'Die 6 wandert Tausch für Tausch nach hinten. Die anderen Werte rücken je eine Stelle nach vorn.'),
          A.q('Was liefert `bsearch`, wenn der Wert nicht im Array steht?', ['NULL', '-1', 'die Einfügeposition', '0'], 0, 'bsearch liefert einen Zeiger auf das Element oder den Nullzeiger.'),
          A.q('Was muss die Vergleichsfunktion für `qsort` zurückgeben, wenn `a` vor `b` gehört?', ['eine negative Zahl', 'eine positive Zahl', '0', '1 für wahr'], 0, 'Dieselbe Regel wie bei strcmp: negativ heißt a zuerst.'),
          A.q('Welche Länge gehört bei `int a[3]` in `memcmp(a, b, …)`?', ['sizeof a, die Größe in Bytes', '3, die Anzahl der Elemente', 'strlen(a), die Länge bis zum Endzeichen', 'sizeof a[0], die Größe eines Elements'], 0, 'memcmp zählt Bytes. Bei 4 Byte pro int sind das 12.'),
          A.q('Welche Voraussetzung braucht die binäre Suche?', ['Das Array muss sortiert sein', 'Das Array muss eine gerade Länge haben', 'Das gesuchte Element muss vorhanden sein', 'Das Array darf nur int enthalten'], 0, 'Nur in einem sortierten Array weiß man nach dem Vergleich mit der Mitte, in welcher Hälfte weitergesucht wird.'),
          A.q('Wie viele Schritte braucht die binäre Suche bei 1000 Elementen höchstens?', ['10', '500', '1000', '100'], 0, 'Jeder Schritt halbiert den Bereich. 2 hoch 10 ist 1024, also reichen 10 Schritte.')
        ],
        tasks: [
          PP('Bestenliste: Was gibt das Programm aus?', ['int absteigend(const void *a, const void *b) {', '    int x = *(const int *)a, y = *(const int *)b;', '    return (y > x) - (y < x);', '}', '// in main', 'int punkte[] = {120, 35, 1500, 8};', 'qsort(punkte, 4, sizeof punkte[0], absteigend);', 'printf("%d %d\\n", punkte[0], punkte[3]);'], '1500 8', 'x und y sind in der Rückgabe vertauscht. Was bedeutet das für die Reihenfolge?', 'Die Vergleichsfunktion liefert negativ, wenn y kleiner als x ist, also kommt der größere Wert zuerst. 1500 steht vorn, 8 hinten.'),
          PP('Postleitzahlen: Was gibt das Programm aus?', ['int vergleich(const void *a, const void *b) {', '    int x = *(const int *)a, y = *(const int *)b;', '    return (x > y) - (x < y);', '}', '// in main', 'int plz[] = {10115, 20095, 34117, 50667, 80331};', 'int g = 50667;', 'int *f = bsearch(&g, plz, 5, sizeof plz[0], vergleich);', 'printf("%d ", f == NULL ? -1 : (int)(f - plz));', 'g = 40210;', 'f = bsearch(&g, plz, 5, sizeof plz[0], vergleich);', 'printf("%d\\n", f == NULL ? -1 : (int)(f - plz));'], '3 -1', 'Was liefert bsearch ohne Treffer?', '50667 steht an Index 3, f - plz ergibt 3. 40210 fehlt, bsearch liefert NULL, ausgegeben wird -1.'),
          PP('Zeiger auf ein Array: Was gibt das Programm aus?', ['int a[] = {3, 1, 2};', 'int *b = a;', 'int c[3];', 'memcpy(c, a, sizeof a);', 'b[0] = 9;', 'printf("%d %d %d\\n", a[0], c[0], memcmp(a, c, sizeof a) == 0);'], '9 3 0', 'Ist b eine Kopie? Wann wurde c gefüllt?', 'b zeigt auf a, also ändert b[0] = 9 auch a[0]. c wurde vorher kopiert und behält die 3. Damit unterscheiden sich a und c, memcmp ist nicht 0.'),
          A.bug('Inventur: Bestände mit gleichem Inhalt werden als abweichend gemeldet.', 'c', [
            'int gleich(const int *a, const int *b, int n) {',
            '    return a == b;',
            '}',
            '// in main',
            'int soll[] = {35, 0, 8}, ist[] = {35, 0, 8}, fehl[] = {35, 0, 7};',
            'printf("%d %d\\n", gleich(soll, ist, 3), gleich(soll, fehl, 3));'
          ], { line: 1, kind: 'logik', fixes: [
            '    return memcmp(a, b, n * sizeof(int)) == 0;',
            '    return memcmp(a, b, n) == 0;',
            '    return *a == *b;',
            '    return memcmp(a, b, n * sizeof(int));'
          ], expect: '1 0' }, 'Was vergleicht == bei zwei Zeigern? In welcher Einheit zählt memcmp?', 'a == b vergleicht Adressen. memcmp vergleicht den Inhalt, braucht aber die Länge in Bytes, also n * sizeof(int), und liefert 0 bei Gleichheit.'),
          A.bug('Lagerabfrage: Artikel 1999 ist im Lager, die Suche meldet ihn als fehlend.', 'c', [
            'int vergleich(const void *a, const void *b) {',
            '    int x = *(const int *)a, y = *(const int *)b;',
            '    return (x > y) - (x < y);',
            '}',
            '// in main',
            'int nummern[] = {4950, 999, 22900, 1999, 3490};',
            'int g = 1999;',
            'int *f = bsearch(&g, nummern, 5, sizeof nummern[0], vergleich);',
            'printf("%s\\n", f != NULL ? "vorhanden" : "fehlt");'
          ], { line: 7, kind: 'logik', fixes: [
            'qsort(nummern, 5, sizeof nummern[0], vergleich);\nint *f = bsearch(&g, nummern, 5, sizeof nummern[0], vergleich);',
            'int *f = bsearch(&g, nummern, 4, sizeof nummern[0], vergleich);',
            'int *f = bsearch(&nummern[3], nummern, 5, sizeof nummern[0], vergleich);',
            'int *f = bsearch(&g, nummern, 5, sizeof g, vergleich);'
          ], expect: 'vorhanden' }, 'Was setzt bsearch über das Array voraus?', 'Das Array ist unsortiert, bsearch schaut an der falschen Stelle. Erst mit derselben Vergleichsfunktion sortieren, dann suchen.'),
          A.fill('Sortiere das Array aufsteigend und vergleiche es mit einer Kopie.', '{{qsort}}(preise, n, sizeof preise[0], aufsteigend);\nint gleich = {{memcmp}}(preise, kopie, sizeof preise) == 0;', 'Sortierfunktion aus <stdlib.h>, Byte-Vergleich aus <string.h>.'),
          A.choose('Alle drei Varianten geben den höchsten Preis aus. Welche ist am saubersten?', 'c', [
            ['int preise[] = {1999, 4950, 999};', 'int max = 0;', 'for (int i = 0; i < 3; i++) if (preise[i] > max) max = preise[i];', 'printf("%d\\n", max);'],
            ['int preise[] = {1999, 4950, 999};', 'int max = preise[0];', 'for (int i = 1; i < 3; i++) if (preise[i] > max) max = preise[i];', 'printf("%d\\n", max);'],
            ['int preise[] = {1999, 4950, 999};', 'for (int i = 0; i < 2; i++)', '    for (int j = 0; j < 2 - i; j++)', '        if (preise[j] > preise[j + 1]) { int t = preise[j]; preise[j] = preise[j + 1]; preise[j + 1] = t; }', 'printf("%d\\n", preise[2]);']
          ], { a: 1, expect: '4950' }, 'Welche Variante funktioniert auch bei negativen Werten und lässt das Array, wie es ist?', 'Der Start mit preise[0] ist immer ein echter Kandidat. Der Start mit 0 versagt, sobald alle Werte negativ sind, etwa bei Temperaturen. Bubblesort findet das Maximum auch, ändert aber das Array und braucht O(n²) für eine Aufgabe, die in einem Durchlauf erledigt ist.')
        ]
      },

      /* ---------- 9. Strukturen (struct) ---------- */
      {
        concept: 'oop', standalone: true, domain: 'shop', stage: 3,
        title: 'Strukturen (struct): Daten bündeln ohne Klassen',
        goal: 'Du bündelst Artikel- und Ticketdaten in einem struct, greifst mit Punkt (.) und Pfeil (->) auf Felder zu und änderst Strukturen über Zeiger.',
        terms: ['Attribut'],
        parts: [
          A.text('Der Vorläufer von Klassen', 'C ist keine objektorientierte Sprache und kennt keine Klassen oder Methoden in Objekten. Stattdessen gruppierst du zusammengehörige Felder (**Attribute**) in einem **`struct`** und übergibst dessen Adresse (`&a`) an Funktionen, die es bearbeiten.'),
          A.bild('Die Klasse ist der **Bauplan**, jedes Objekt ein nach diesem Plan gebautes Haus mit eigenen Bewohnern (eigenen Attributwerten), und der Konstruktor ist das Bauen selbst. C hat keine Baupläne mit Verhalten, nur `struct`: einen **Karteikarten-Vordruck**, in den man Werte einträgt. Die Funktionen, die mit der Karte arbeiten, stehen getrennt daneben, und niemand verhindert, dass jemand ein Feld falsch ausfüllt.'),
          C([
            'struct Artikel {§Bündelt Name, Preis und Lagerbestand.',
            '    char name[32];',
            '    int preisInCent;',
            '    int lager;',
            '};§Semikolon am Ende von struct nicht vergessen!',
            'int verkaufen(struct Artikel *a, int menge) {§Zeiger *a: arbeitet am Original, nicht an einer Kopie.',
            '    if (menge <= 0 || menge > a->lager) return 0;§Pfeil (->) greift über den Zeiger auf ein Feld zu.',
            '    a->lager -= menge;',
            '    return 1;',
            '}',
            '// in main',
            'struct Artikel maus = {"Funkmaus", 1999, 35};',
            'int ok = verkaufen(&maus, 5);§&maus übergibt die Speicheradresse von maus.',
            'printf("%s: ok=%d, Rest=%d\\n", maus.name, ok, maus.lager);§Punkt (.) bei der direkten Variable.'
          ], 'struct Artikel mit Zeiger-Funktion verkaufen()', { praxis: 'Im Linux-Kernel und in C-Netzwerk-Stacks ist exakt dieses Muster Standard: struct für Daten, Funktionen mit Zeiger-Parameter als „Methoden“.' })
        ],
        quiz: [
          A.q('Wann verwendest du in C den Pfeil `a->lager` statt des Punkts `a.lager`?', ['Wenn a ein Zeiger auf das struct ist', 'Wenn lager eine negative Zahl ist', 'Wenn das struct im Stack liegt', 'Wenn a ein Array aus Zahlen ist'], 0, 'a->lager ist die Kurzform für (*a).lager.')
        ],
        tasks: [
          A.fill('Greife über den Zeiger `a` auf das Feld `lager` zu.', 'if (menge > a{{->}}lager) return 0;', 'Zwei Zeichen, die wie ein Pfeil aussehen.')
        ]
      },

      /* ---------- 10. Fehlerbehandlung in C ---------- */
      {
        concept: 'err', standalone: true, domain: 'shop', stage: 3,
        title: 'Fehlerbehandlung in C: Rückgabewerte und NULL prüfen',
        goal: 'Du prüfst Rückgabewerte von Funktionen (0, -1, NULL) statt Exceptions und verstehst, was einen Segmentation fault verursacht.',
        terms: ['Laufzeitfehler'],
        parts: [
          A.text('Rückgabewerte statt try/catch', 'C kennt kein `try`/`catch`. Funktionen signalisieren Fehler über ihren **Rückgabewert** (`0` für fehlgeschlagen, `-1` für nicht gefunden, `NULL` für fehlenden Speicher). Wer den Rückgabewert ignoriert, riskiert einen **Laufzeitfehler** – in C oft den berüchtigten `Segmentation fault`.'),
          A.bild('Eine Exception ist ein **Feuermelder**: Wo etwas schiefgeht, wird Alarm ausgelöst, und der Alarm wandert die Aufrufkette hinauf, bis jemand zuständig ist. Findet sich niemand, stürzt das Programm ab. C hat keinen Feuermelder. Jede Funktion meldet ihr Ergebnis über den Rückgabewert, etwa `NULL` bei `fopen` oder `-1`. Das ist der **Kontrollblick nach jedem Arbeitsschritt**: Wer nicht nachsieht, arbeitet mit einer Datei weiter, die nie geöffnet wurde.'),
          C([
            'int bestand = 3;',
            'int entnehmen(int *lager, int menge) {',
            '    if (lager == NULL || menge <= 0 || menge > *lager) return -1;§Fehlercode -1 statt Absturz.',
            '    *lager -= menge;',
            '    return 0;§0 bedeutet Erfolg.',
            '}',
            '// in main',
            'if (entnehmen(&bestand, 5) != 0) {',
            '    printf("Nicht genug auf Lager (Rest: %d)\\n", bestand);',
            '}'
          ], 'Fehlercodes konsequent prüfen', { praxis: 'Fast jede C-Bibliothek (Dateien, Sockets, Datenbanktreiber) arbeitet mit genau diesen Fehlercodes – deshalb gehört nach jeden kritischen Aufruf ein if.' })
        ],
        quiz: [
          A.q('Wie melden C-Funktionen Fehler an den Aufrufer?', ['Über den Rückgabewert (z. B. -1, 0 oder NULL)', 'Mit try und catch um den Aufruf', 'Mit throw new Exception(...)', 'Über einen automatischen Neustart von main'], 0, 'C hat keine Exceptions – Rückgabewerte müssen immer geprüft werden.')
        ],
        tasks: [
          A.fill('Prüfe, ob ein Zeiger `p` ungültig (leer) ist.', 'if (p == {{NULL}}) return -1;', 'Das C-Makro für einen leeren Zeiger (Großbuchstaben).')
        ]
      },

      /* ---------- 11. Clean Code in C ---------- */
      {
        id: 'clean', standalone: true, domain: 'shop', stage: 4,
        title: 'Clean Code in C: Konstanten, Guard Clauses, klare Funktionen',
        goal: 'Du schreibst wartbaren C-Code ohne Magic Numbers, mit Guard Clauses und kleinen Funktionen (DRY).',
        terms: ['Clean Code', 'Magic Number', 'Guard Clause', 'DRY'],
        parts: [
          A.text('Disziplin schützt vor C-Fehlern', 'Gerade weil C wenig abfängt, ist **Clean Code** doppelt wichtig: benannte `const`-Werte statt **Magic Numbers**, **Guard Clauses** am Funktionsanfang (inkl. `NULL`-Checks) und **DRY** durch kleine Hilfsfunktionen.'),
          C([
            'int pruefe(int menge, int lager, int bezahlt) {',
            '    if (menge <= 0) return -1;§Guard Clause: ungültige Menge sofort raus.',
            '    if (menge > lager) return -2;',
            '    if (!bezahlt) return -3;',
            '    return 0;§Normalfall: versenden.',
            '}',
            '// in main',
            'printf("%d\\n", pruefe(2, 5, 1));'
          ], 'Guard Clauses in C', { praxis: 'Im Linux-Kernel und in Embedded-Code sind frühe returns am Funktionsanfang (Guard Clauses) der Standard für lesbaren, sicheren C-Code.' })
        ],
        quiz: [
          A.q('Welchen Vorteil haben Guard Clauses am Anfang einer C-Funktion?', ['Fehler- und NULL-Fälle werden sofort klar abgewiesen', 'Sie ersetzen alle Schleifen in der Funktion', 'Sie machen Zeiger automatisch sicher vor Speicherlecks', 'Sie sparen das return am Funktionsende'], 0, 'Flacher Code ohne tiefe if-Treppen ist leichter zu prüfen und zu warten.')
        ],
        tasks: [
          A.choose('Beide Varianten rechnen die Versandkosten gleich. Welche folgt dem DRY-Prinzip?', 'c', [
            ['printf("%d\\n", 3000 >= 5000 ? 0 : 495);', 'printf("%d\\n", 7200 >= 5000 ? 0 : 495);'],
            ['int versand(int w) { return w >= 5000 ? 0 : 495; }', '// in main', 'printf("%d\\n", versand(3000));', 'printf("%d\\n", versand(7200));']
          ], { a: 1, expect: '495\n0' }, 'Welche Variante hat die Versandregel an genau einer Stelle?', 'Mit der Funktion versand() steht die Grenze 5000 einmal zentral im Code.')
        ]
      },

      /* ---------- 12. Bug-Arena in C ---------- */
      {
        id: 'bugs', standalone: true, domain: 'shop', stage: 4,
        title: 'Bug-Arena: typische C-Fehler finden und beheben',
        goal: 'Du findest klassische C-Bugs (= im if, Rabatt-Klammerung, Off-by-one) und wählst den kleinsten richtigen Fix.',
        terms: ['Syntaxfehler', 'Laufzeitfehler', 'Logikfehler', 'Debugging'],
        parts: [
          A.text('Typische C-Fallen beim Debugging', 'Anders als **Syntaxfehler** (die der Compiler sofort meldet) und **Laufzeitfehler** (wie ein `Segmentation fault`) kompiliert C viele **Logikfehler** still durch – etwa `if (x = 0)` oder fehlende Klammern. Übersetze immer mit `gcc -Wall -Wextra` und prüfe kritische Stellen im **Debugging** Schritt für Schritt.')
        ],
        quiz: [
          A.q('Warum lohnt sich `gcc -Wall` beim Übersetzen jedes C-Programms?', ['Der Compiler warnt früh vor typischen Fallen wie if (x = 5)', 'Das Programm läuft dadurch automatisch doppelt so schnell', 'Array-Grenzen werden damit zur Laufzeit geprüft', 'malloc-Speicher wird damit automatisch freigegeben'], 0, '-Wall schaltet alle wichtigen Compiler-Warnungen ein.')
        ],
        tasks: [
          A.bug('Kasse: 10 % Rabatt auf Ware + Versand soll 4045 Cent ergeben, nicht 4445.', 'c', [
            'int preis = 4000;',
            'int versand = 495;',
            'int gesamt = preis + versand * 90 / 100;',
            'printf("%d\\n", gesamt);'
          ], { line: 2, kind: 'logik', fixes: [
            'int gesamt = (preis + versand) * 90 / 100;',
            'int gesamt = preis + (versand * 90) / 100;',
            'int gesamt = (preis + versand) * 10 / 100;',
            'int gesamt = preis * 90 / 100 + versand;'
          ], expect: '4045' }, 'Punkt vor Strich: Worauf wirkt * 90 / 100 ohne Klammern?', 'Erst (preis + versand) addieren, dann 90 % berechnen.')
        ]
      },

      /* ---------- 13. Vertiefung: Zeiger, malloc & free ---------- */
      {
        id: 'adv', standalone: true, domain: 'shop', stage: 4,
        title: 'Vertiefung: Zeiger und dynamischer Speicher (malloc & free)',
        goal: 'Du nutzt Zeiger (& und *), um Variablen über ihre Adresse zu ändern, forderst dynamischen Speicher mit malloc an und gibst ihn mit free wieder frei.',
        terms: [['Stack und Heap', 'Heap']],
        parts: [
          A.text('Adressen direkt in der Hand', 'Jede Variable liegt an einer Adresse im Speicher. Ein **Zeiger** (`int *p`) speichert so eine Adresse: **`&x`** holt die Adresse, **`*p`** liest oder schreibt den Wert an dieser Adresse. Und wenn du erst zur Laufzeit weißt, wie viele Artikel im Warenkorb liegen, holst du Speicher auf dem **Heap** mit `malloc` – und gibst ihn mit `free` zwingend wieder zurück.'),
          A.bild('Ein Zeiger ist ein **Zettel mit einer Hausnummer**: nicht das Haus selbst, sondern die Adresse, unter der es steht. `*zeiger` heißt: hingehen und nachsehen. `malloc` mietet eine Wohnung auf Zeit, `free` gibt den Schlüssel zurück. Wer den Schlüssel nie zurückgibt, hat ein Speicherleck, wer nach der Rückgabe noch hineingeht, riskiert einen Absturz.'),
          C([
            'int lager = 35;',
            'int *p = &lager;§p speichert die Speicheradresse von lager.',
            '*p = *p - 5;§Ändert lager direkt über die Adresse: jetzt 30.',
            'printf("Lager: %d\\n", lager);'
          ], 'Zeiger: Adresse (&) und Dereferenzierung (*)', { praxis: 'Zeiger sind das Fundament von C: Ohne sie könnten Funktionen keine Originalwerte ändern und keine großen Daten ohne Kopieren verarbeiten.' }),
          C([
            'int anzahl = 3;',
            'int *preise = malloc(anzahl * sizeof(int));§Speicher für 3 Preise auf dem Heap anfordern.',
            'if (preise == NULL) return 1;§Immer prüfen, ob genug Speicher da war!',
            'preise[0] = 1999; preise[1] = 999; preise[2] = 3490;',
            'printf("Letzter Preis: %d\\n", preise[2]);',
            'free(preise);§Pflicht! Ohne free entsteht ein Speicherleck.'
          ], 'Dynamischer Warenkorb mit malloc und free', { praxis: 'Vergisst ein Server-Programm in C das free(), wächst der RAM-Verbrauch mit jeder Anfrage, bis der Prozess abstürzt (Memory Leak).' })
        ],
        tips: [
          A.warn('Nach `free(preise)` darfst du `preise` nicht mehr benutzen (Use-after-free). Setze `preise = NULL;` direkt danach.')
        ],
        quiz: [
          A.q('Was liefert `&lager` in C?', ['Die Speicheradresse der Variable lager', 'Den doppelten Zahlenwert von lager', 'Eine vollständige Kopie von lager', 'Die genaue Größe von lager in Bytes'], 0, '& ist der Adressoperator, * greift auf den Wert an der Adresse zu.'),
          A.q('Was passiert, wenn du Speicher mit `malloc` holst und nie `free` aufrufst?', ['Es entsteht ein Speicherleck (Memory Leak)', 'C räumt den Speicher beim nächsten Funktionsaufruf auf', 'Der Compiler bricht mit einem Fehler ab', 'Das Array wird automatisch verkleinert'], 0, 'C hat keinen Garbage Collector – jedes malloc braucht ein passendes free.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['int lager = 14;', 'int *p = &lager;', '*p = *p - 4;', 'printf("%d\\n", lager);'], '10', '*p greift direkt auf lager zu.', 'lager wird über den Zeiger p auf 14 - 4 = 10 gesetzt.')
        ]
      }
    ]
  });
})();
