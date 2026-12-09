/* Kurs: C++ – 16 Module nach dem Java-/Python-/C#-Muster (Onlineshop, Login, Ticketsystem) */
(function () {
  'use strict';
  const A = window.Academy, C = (lines, h, o) => A.code('cpp', lines, h, o);
  const PP = (prompt, code, ans, hint, expl) => Object.assign(A.predict(prompt, code, ans, hint, expl), { lang: 'cpp' });
  A.moved['cpp-ops'] = 'cpp-vars'; // „Rechnen und Vergleichen“ ist in Modul 2 und 3 aufgegangen

  A.track({
    id: 'cpp', title: 'C++', tag: 'C++',
    desc: 'C mit Klassen, Referenzen und moderner Standardbibliothek am Onlineshop-Projekt: von cout, vector und Referenzen über Klassen, virtual/override und Architektur bis zu Clean Code, Bug-Arena, unique_ptr und Algorithmen.',
    intro: 'C++ verbindet die Geschwindigkeit von C mit **Objektorientierung**, **Referenzen** und einer starken **Standardbibliothek** (`string`, `vector`, `map`, `unique_ptr`, `<algorithm>`). Spiele-Engines, Browser, Datenbanken und Hochleistungs-Server laufen in C++. Wie in Java, Python, JavaScript und C# zieht sich unser **Onlineshop für IT-Zubehör** als roter Faden durch alle 16 Module.\n\nÜbersetzen mit **g++**: `g++ -std=c++17 -Wall main.cpp -o main`, starten: `./main`.',
    lessons: [
      /* ---------- 1. Erstes Programm ---------- */
      {
        concept: 'hello', standalone: true, domain: 'shop', stage: 1,
        title: 'Das erste Programm: eine Bestellbestätigung',
        goal: 'Du gibst Text mit cout << aus, kennst #include <iostream> und "\\n" gegen endl und weißt, wie g++ C++-Code kompiliert.',
        terms: ['Quellcode', 'Compiler', 'Syntaxfehler'],
        parts: [
          A.text('Schnell wie C, komfortabel wie Java', 'C++ übersetzt deinen **Quellcode** über den **Compiler** (`g++`) direkt in Maschinencode – fehlt ein Semikolon, meldet `g++` sofort einen **Syntaxfehler**. Ausgaben schiebst du mit `<<` in den Ausgabestrom `cout`.'),
          C([
            '#include <iostream>§Bindet cout und cin ein.',
            'using namespace std;§Erlaubt cout statt std::cout.',
            'int main() {',
            '    cout << "Vielen Dank fuer deine Bestellung!\\n";§\\n macht einen Zeilenumbruch (schneller als endl).',
            '    cout << "Bestellnummer: " << 10427 << "\\n";§Mehrere << lassen sich beliebig verketten.',
            '    return 0;',
            '}'
          ], 'Die Bestellbestätigung in C++', { praxis: 'In C++-Tools und Server-Anwendungen werden Ausgaben über Streams (cout, cerr, Dateistreams) mit genau diesem <<-Operator gebaut.' }),
          A.table(['', 'C++', 'C', 'Java'], [
            ['Ausgabe', '`cout << "Nr: " << 10427 << "\\n";`', '`printf("Nr: %d\\n", 10427);`', '`System.out.println("Nr: " + 10427);`'],
            ['Texttyp', '`string` (dynamisch, sicher)', '`char[]` (feste Größe + `\\0`)', '`String`']
          ], 'Dasselbe in C und Java', 'Weiter zum Vergleich: [C, Modul 1](/code-lernen/kurs/c/hello/) und [Java, Modul 1](/code-lernen/kurs/java/hello/).')
        ],
        tips: [
          A.tip('Nutze `"\\n"` statt `endl`, wenn du nicht sofort den Puffer leeren musst – das ist schneller und genauso lesbar.')
        ],
        quiz: [
          A.q('Was bewirkt `<<` in `cout << "Hallo" << "\\n";`?', ['Es schiebt Werte der Reihe nach in die Ausgabe', 'Es vergleicht zwei Strings auf Gleichheit', 'Es weist einer Variable einen neuen Wert zu', 'Es kommentiert den Rest der Zeile aus'], 0, 'Bei cout füttert << den Ausgabestrom.'),
          A.q('Welcher Header wird in C++ für `cout` und `cin` eingebunden?', ['#include <iostream>', '#include <stdio.h>', '#include <vector>', '#include <string>'], 0, 'iostream steht für Input/Output Stream.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['cout << "Bestellung " << 10427 << "\\n";', 'cout << "Versand: " << "frei\\n";'], 'Bestellung 10427\nVersand: frei', '<< verkettet ohne automatisches Leerzeichen.', 'Beide Zeilen werden exakt so ausgegeben.'),
          A.fill('Binde die Standard-Ein-/Ausgabe für `cout` ein.', '#include <{{iostream}}>', 'Name des Stream-Headers in C++.')
        ]
      },

      /* ---------- 2. Variablen, Datentypen, Rechnen ---------- */
      {
        concept: 'vars', standalone: true, domain: 'shop', stage: 1,
        title: 'Variablen, Datentypen und Umwandlung: Preise, Mengen, Eingaben',
        goal: 'Du nutzt int, long, double, string und bool, rechnest Preise exakt in Cent, kennst const, auto, stoi/to_string und vergleichst C++-Strings mit ==.',
        terms: ['Variable', 'Datentyp', 'Konstante', 'Modulo', ['Parsen', 'parsen'], ['Cast (Typumwandlung)', 'Cast']],
        parts: [
          A.text('Echte Strings und feste Typen', 'Anders als C bringt C++ mit `std::string` einen komfortablen Text-**Datentyp** mit, der sogar direkt mit `==` den **Inhalt** vergleicht. Wie in C gilt: Jede lokale **Variable** sofort initialisieren! Mit `const` schützt du **Konstanten**, `stoi("3")` übernimmt das **Parsen** von Text in Zahlen, und für eine Komma-Division aus zwei `int` brauchst du einen **Cast** wie `(double)summe / anzahl`.'),
          A.bild('Eine Variable ist ein **beschriftetes Fach**: Das Etikett ist der Name, der Inhalt der Wert, und ein neuer Wert verdrängt den alten. In C++ hat das Fach wie in C ein festes Format und eine Adresse. Neu ist die **Referenz** `int& r = menge;`: ein zweites Etikett am selben Fach. Wer über `r` etwas hineinlegt, ändert `menge`. Mit `auto` liest der Compiler das Format am Startwert ab, fest ist es trotzdem.'),
          C([
            'string artikel = "Funkmaus";§Echter String – wächst automatisch, kein \\0-Stress.',
            'long preisInCent = 1999;§Preise in Cent als ganze Zahl.',
            'int menge = 2;',
            'const long VERSAND_IN_CENT = 495;',
            'menge = menge + 1;',
            'long summe = preisInCent * menge;',
            'cout << summe / 100 << "," << summe % 100 << " Euro\\n";§Ganzzahl-Division und Modulo.',
            'int eingabe = stoi("3");§Parsen: Text -> int (umgekehrt: to_string(3)).',
            'cout << (artikel == "Funkmaus") << " " << eingabe << "\\n";§String-Vergleich mit == liefert 1 (wahr).'
          ], 'Artikel, Modulo, stoi und String-Vergleich', { praxis: 'Bei cout immer Vergleiche wie (artikel == "Funkmaus") einklammern, weil << sonst stärker bindet als ==.' })
        ],
        quiz: [
          A.q('Wie wandelst du in C++ den Text `"25"` in ein `int` um?', ['stoi("25")', 'int.Parse("25")', 'Integer.parseInt("25")', 'Number("25")'], 0, 'stoi steht für „string to int“ (aus <string>).'),
          A.q('Was prüft `a == b` bei zwei `std::string`-Variablen in C++?', ['Den Textinhalt beider Strings', 'Nur die Speicheradresse im RAM', 'Nur die Anzahl der Buchstaben', 'Es erzeugt einen Compilerfehler'], 0, 'Anders als C-Strings (char[]) vergleicht std::string mit == den Inhalt.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['int summe = 22905;', 'cout << summe / 100 << " " << summe % 100 << "\\n";'], '229 5', 'Ganzzahl-Division liefert Euro, % liefert Rest-Cent.', '22905 / 100 = 229, Rest 5.'),
          A.bug('Bewertung: 17 Sterne aus 4 Bewertungen ergeben 4 statt 4.25.', 'cpp', [
            'int summe = 17;',
            'int anzahl = 4;',
            'double schnitt = summe / anzahl;',
            'cout << schnitt << "\\n";'
          ], { line: 2, kind: 'logik', fixes: [
            'double schnitt = (double)summe / anzahl;',
            'double schnitt = (double)(summe / anzahl);',
            'int schnitt = summe / anzahl;',
            'double schnitt = summe % anzahl;'
          ], expect: '4.25' }, 'Zwei int teilen ganzzahlig. Wo muss der Cast hin?', 'Mit (double)summe / anzahl wird als Fließkommazahl geteilt.')
        ]
      },

      /* ---------- 3. Verzweigungen ---------- */
      {
        concept: 'cond', standalone: true, domain: 'shop', stage: 1,
        title: 'Verzweigungen: Versandkosten, Login-Sperre und switch',
        goal: 'Du steuerst Business-Logik mit if/else if/else, switch und ? : und vermeidest Fall-through- und = statt ==-Fehler.',
        terms: ['Verzweigung', 'Bedingung', 'Grenzwert', 'Bedingungsoperator', 'Wahrheitstabelle'],
        parts: [
          A.text('Entscheidungen im Shop', 'Verzweigungen funktionieren in C++ wie in C und Java. Prüfe jeden **Grenzwert** (wie `5000` Cent) genau und achte auf `==` statt `=` im `if` sowie auf `break;` im `switch`.'),
          A.bild('Eine Verzweigung ist eine **Weiche im Paketzentrum**: Jedes Paket wird geprüft und fährt auf genau einem Band weiter. Bei mehreren Bedingungen biegt es an der ersten passenden Weiche ab, die Weichen dahinter sieht es nicht mehr. C++ hat `bool`, nimmt aber wie C auch Zahlen als Bedingung: 0 ist falsch, alles andere wahr. `if (menge = 0)` übersetzt also und ist immer falsch. Vergleiche mit `==` und übersetze mit Warnungen (`-Wall`).'),
          C([
            'long warenwert = 4790;',
            'bool istPrime = false;',
            'long versand = (warenwert >= 5000 || istPrime) ? 0 : 495;§Bedingungsoperator ? :.',
            'cout << "Versand: " << versand << " Cent\\n";',
            'int prio = 2;',
            'switch (prio) {',
            '    case 1: cout << "sofort\\n"; break;',
            '    case 2: cout << "4 Stunden\\n"; break;',
            '    default: cout << "1 Woche\\n";',
            '}'
          ], 'Versandkosten und switch in C++', { praxis: 'Mit -Wall warnt g++ dich sofort, wenn du im if versehentlich = statt == schreibst.' }),
          C(['int x = 7;§Erster Durchgang: ein Wert über der Grenze.', 'if (x > 5) {§7 > 5 ist **true**: Der if-Zweig läuft.', '    cout << x << " > 5 ist true: if-Zweig\\n";', '} else {', '    cout << x << " > 5 ist false: else-Zweig\\n";', '}', 'x = 5;§Zweiter Durchgang: genau auf der Grenze.', 'if (x > 5) {§5 > 5 ist **false**: C++ springt zu else.', '    cout << x << " > 5 ist true: if-Zweig\\n";', '} else {', '    cout << x << " > 5 ist false: else-Zweig\\n";', '}', 'cout << (7 > 5) << " " << (5 > 5) << "\\n";§cout gibt bool als 1 und 0 aus.', 'cout << boolalpha << (7 > 5) << " " << (5 > 5) << "\\n";§Mit boolalpha steht da true und false.'], 'Trocken: dieselbe Bedingung einmal true, einmal false', { praxis: 'So testet man jede Bedingung: einmal mit einem Wert, der sie wahr macht, einmal mit einem, der sie falsch macht, am besten genau auf der Grenze. In der Qualitätssicherung heißen diese Testfälle Positiv- und Negativtest.' }),
          A.table(['a', 'b', '`a && b`', '`a || b`', '`!a`'], [['true', 'true', '**true**', '**true**', 'false'], ['true', 'false', 'false', '**true**', 'false'], ['false', 'true', 'false', '**true**', '**true**'], ['false', 'false', 'false', 'false', '**true**']], 'Wahrheitstabelle: alle Fälle von true und false', '`&&` ist nur true, wenn beide Seiten true sind. `||` ist nur false, wenn beide Seiten false sind. `!` dreht um. Zwei Wahrheitswerte ergeben genau vier Kombinationen, wer eine verknüpfte Bedingung prüft, geht alle vier durch. Ohne `boolalpha` gibt `cout` statt true und false die Zahlen 1 und 0 aus.')
        ],
        quiz: [
          A.q('Was passiert im C++-`switch`, wenn nach `case 2:` das `break;` fehlt?', ['Der Code im nächsten case läuft ebenfalls mit (Fall-through)', 'Der switch endet automatisch am Ende von case 2', 'Der Compiler wirft immer einen Fehler', 'Der default-Zweig wird übersprungen'], 0, 'Ohne break rutscht die Ausführung in den nächsten Fall durch.'),
          A.q('Ein Test prüft `x > 5` nur mit x = 7. Was fehlt noch?', ['Ein Test mit einem Wert, der die Bedingung false macht', 'Ein zweiter Test mit einem noch größeren Wert wie 70', 'Nichts, ein bestandener Test beweist die Bedingung komplett', 'Ein Test, ob 7 wirklich als ganze Zahl gespeichert ist'], 0, 'Erst der Gegenfall zeigt, ob der else-Zweig stimmt. Am besten genau auf der Grenze: x = 5.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['long w = 5000;', 'long v = w >= 5000 ? 0 : 495;', 'cout << w + v << "\\n";'], '5000', '5000 >= 5000 ist wahr.', 'Versand ist 0, also Ausgabe 5000.'),
          PP('Alle Fälle von && und ||: Was gibt das Programm aus?', ['int x = 5;', 'cout << boolalpha << (x > 5 && x < 10) << " " << (x > 5 || x < 10) << " " << !(x > 5) << "\\n";'], 'false true true', 'Werte zuerst die beiden Vergleiche für x = 5 aus. boolalpha schreibt true und false aus.', 'x > 5 ist false, x < 10 ist true. false && true ist false, false || true ist true, !false ist true.')
        ]
      },

      /* ---------- 4. Schleifen ---------- */
      {
        concept: 'loops', standalone: true, domain: 'shop', stage: 2,
        title: 'Schleifen: Warenkorb, Login-Versuche, Ticketlisten',
        goal: 'Du nutzt die bereichsbasierte for-Schleife (for (int p : preise)), Zählschleifen und while-Schleifen sicher ohne Off-by-one-Fehler.',
        terms: ['Schleife', 'Endlosschleife', 'Off-by-one-Fehler', ['Kopfgesteuerte Schleife', 'kopfgesteuert'], ['Fußgesteuerte Schleife', 'fußgesteuert']],
        parts: [
          A.text('Moderne for-Schleife über Vektoren', 'Anders als C kennt C++ die **bereichsbasierte `for`-Schleife** `for (int p : preise)` – genau wie `for (int p : preise)` in Java. So vermeidest du Indexfehler beim Summieren und Filtern; bei `while` musst du den Zustand im Rumpf ändern, sonst droht eine **Endlosschleife**.'),
          A.bild('Eine Schleife ist der **Kommissionierer mit Pickliste**: Er geht Zeile für Zeile ab und macht bei jeder dasselbe. Was vor der Schleife steht, passiert einmal, was darin steht, in jeder Runde. `for (int preis : preise)` geht einen `vector` als Pickliste ab, und der `vector` kennt seine Länge selbst (`size()`). Willst du die Artikel in der Schleife ändern, brauchst du eine Referenz, `for (int& preis : preise)`, sonst bearbeitest du nur Kopien.'),
          C([
            'vector<int> preise = {1999, 999, 3490};',
            'int summe = 0;',
            'for (int p : preise) {§Bereichsbasiert: kein Index, kein Off-by-one-Fehler.',
            '    summe += p;',
            '}',
            'cout << "Warenkorb: " << summe << " Cent\\n";'
          ], 'Warenkorb-Summe mit range-based for', { praxis: 'Bei großen Objekten schreibst du for (const auto &a : artikel) – so wird kein einziges Objekt kopiert.' }),
          C(['int zaehler = 5;§Ein Startwert, der die Bedingung schon vor dem ersten Durchlauf **false** macht.', 'while (zaehler < 3) {§Kopfgesteuert: 5 < 3 ist false, der Block läuft kein einziges Mal.', '    cout << "while-Block: " << zaehler << "\\n";', '    zaehler++;', '}', 'cout << "nach while: " << zaehler << "\\n";§zaehler ist unverändert 5.', 'zaehler = 5;', 'do {§Fußgesteuert: Der Block läuft zuerst, ohne Prüfung.', '    cout << "do-Block: " << zaehler << "\\n";', '    zaehler++;', '} while (zaehler < 3);§Erst jetzt wird geprüft: 6 < 3 ist false, Schluss.', 'cout << "nach do-while: " << zaehler << "\\n";'], 'Trocken: while und do-while, wenn die Bedingung sofort false ist', { praxis: 'while ist kopfgesteuert: Eine leere Druckwarteschlange druckt nichts. do-while ist fußgesteuert: Ein Menü erscheint auch dann einmal, wenn als Erstes „Beenden“ gewählt wird. Mit Startwert 1 laufen beide gleich oft. Den Unterschied sieht man nur, wenn die Bedingung schon am Anfang falsch ist.' })
        ],
        quiz: [
          A.q('Wie lautet die moderne C++-Schleife über alle Elemente eines `vector<int> preise`?', ['for (int p : preise)', 'foreach (int p in preise)', 'for (int p of preise)', 'for p in preise:'], 0, 'C++ nutzt den Doppelpunkt wie Java.'),
          A.q('Die Bedingung ist schon beim Start falsch. Wie oft laufen while und do-while?', ['while 0-mal, do-while genau 1-mal', 'Beide laufen kein einziges Mal', 'Beide laufen genau einmal durch', 'while 1-mal, do-while 0-mal'], 0, 'while prüft vor dem ersten Durchlauf (kopfgesteuert), do-while erst danach (fußgesteuert).')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['vector<int> preise = {1000, 2500, 500};', 'int s = 0;', 'for (int p : preise) { if (p >= 1000) s += p; }', 'cout << s << "\\n";'], '3500', 'Addiere nur Preise >= 1000.', '1000 + 2500 = 3500.'),
          PP('Kopf- gegen fußgesteuert: Was gibt das Programm aus?', ['int n = 10;', 'while (n < 5) { n++; }', 'do { n++; } while (n < 5);', 'cout << n << "\\n";'], '11', 'Prüfe bei beiden Schleifen, wann die Bedingung zum ersten Mal geprüft wird.', 'while: 10 < 5 ist false, kein Durchlauf. do-while: ein Durchlauf ohne Prüfung, n wird 11, dann ist 11 < 5 false.')
        ]
      },

      /* ---------- 5. Funktionen & Referenzen ---------- */
      {
        concept: 'funcs', standalone: true, domain: 'shop', stage: 2,
        title: 'Funktionen und Referenzen: Bausteine ohne teure Kopien',
        goal: 'Du schreibst Funktionen mit return/void, nutzt Referenzen (&) zum Ändern von Originalen und const-Referenzen (const T &) zum schnellen Lesen ohne Kopie.',
        terms: ['Funktion', 'Parameter', 'Rückgabewert', 'Referenz'],
        parts: [
          A.text('Referenzen statt roher Zeiger', 'Standardmäßig kopiert C++ Parameter wie C. Mit **`&`** am Parameter entsteht eine **Referenz** – ein zweiter Name für das Original, ganz ohne Zeiger-Syntax (`*` und `->`). Für große Objekte, die nur gelesen werden, ist **`const string &`** der C++-Standard: keine Kopie, und garantiert unveränderlich.'),
          A.bild('Eine Funktion ist ein **Getränkeautomat**: Parameter hinein, Rückgabewert heraus, das Innere bleibt verborgen. Weiterverwenden kannst du nur, was zurückgegeben wird. Standardmäßig bekommt der Automat eine **Kopie** jeder Zutat. Bei großen Zutaten wie einem `vector` mit tausend Artikeln ist das teuer. `const vector<int>& preise` reicht ihm stattdessen das Original hinter einer Glasscheibe: Er kann alles sehen, aber nichts verändern.'),
          C([
            'long rabattInCent(long summe) {',
            '    return summe >= 10000 ? summe * 10 / 100 : 0;',
            '}',
            'void verkaufen(int &lager, int menge) {§Referenz (&): ändert das Original lager in main!',
            '    if (menge > 0 && menge <= lager) lager -= menge;',
            '}',
            '// in main',
            'int bestand = 35;',
            'verkaufen(bestand, 5);§Kein & beim Aufruf nötig!',
            'cout << bestand << " " << rabattInCent(12000) << "\\n";§30 und 1200.'
          ], 'Funktionen mit Rückgabewert und Referenz', { praxis: 'const vector<Artikel> &korb spart in Hochleistungs-Anwendungen tausende unnötige Kopien pro Sekunde.' }),
          C(['bool istSchaltjahr(int jahr) {', '    if (jahr % 400 == 0) return true;§Durch 400 teilbar: immer ein Schaltjahr.', '    if (jahr % 100 == 0) return false;§Durch 100, aber nicht durch 400: kein Schaltjahr.', '    return jahr % 4 == 0;§Sonst entscheidet die 4. Der Vergleich ist schon true oder false.', '}', '// in main', 'for (int jahr : {2024, 2023, 1900, 2000}) {§Testwerte für jede Regel, für true und für false.', '    cout << jahr << " " << boolalpha << istSchaltjahr(jahr) << "\\n";', '}'], 'Trocken: eine Prüffunktion mit beiden Ergebnissen', { praxis: 'Kalender, Fristen und Zinstage hängen an dieser Regel. Zu einer Prüffunktion gehören Testwerte für beide Ergebnisse. Wer nur 2024 testet, merkt nicht, dass die Ausnahme für 1900 fehlt.' }),
          C(['void bucheEntnahme(int menge) {', '    if (menge <= 0) {', '        cout << "Abgelehnt: Menge " << menge << " ist ungültig\\n";', '        return;§**Früher Ausstieg**: return ohne Wert beendet eine void-Funktion sofort.', '    }', '    cout << "Gebucht: " << menge << " Stück entnommen\\n";§Läuft nur, wenn das return oben nicht gegriffen hat.', '}', '// in main', 'bucheEntnahme(5);§Bedingung false: Die Funktion läuft bis zum Ende.', 'bucheEntnahme(-5);§Bedingung true: Ausstieg direkt nach der Meldung.'], 'Trocken: früher Ausstieg und Normalfall', { praxis: 'Lagerbuchungen, Zahlungen, Formulare: Ungültiges wird am Anfang abgewiesen, der Normalfall folgt ohne Verschachtelung. Dieses Muster heißt Guard Clause und kommt im Modul Clean Code wieder.' })
        ],
        quiz: [
          A.q('Was bewirkt `const string &name` als Parameter einer C++-Funktion?', ['Vermeidet eine Kopie und schützt das Original vor Änderungen', 'Erzeugt zwei Kopien des Strings im Heap', 'Erlaubt der Funktion, den Original-String zu überschreiben', 'Wandelt den String automatisch in ein int um'], 0, 'Referenz (&) spart die Kopie, const verhindert versehentliche Änderungen.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['void buche(int &lager, int m) { lager -= m; }', '// in main', 'int b = 14; buche(b, 4);', 'cout << b << "\\n";'], '10', 'lager ist eine Referenz auf b.', 'b wird direkt von 14 auf 10 verringert.'),
          PP('Schaltjahr-Regeln: Was gibt das Programm aus?', ['bool istSchaltjahr(int j) {', '    if (j % 400 == 0) return true;', '    if (j % 100 == 0) return false;', '    return j % 4 == 0;', '}', '// in main', 'cout << boolalpha << istSchaltjahr(1900) << " " << istSchaltjahr(2024) << " " << istSchaltjahr(2023) << "\\n";'], 'false true false', 'Prüfe für jedes Jahr die Regeln in der Reihenfolge der Funktion.', '1900 ist durch 100, aber nicht durch 400 teilbar: false. 2024 erreicht die letzte Zeile und ist durch 4 teilbar: true. 2023 nicht: false.')
        ]
      },

      /* ---------- 6. vector, map & 4 Standardalgorithmen ---------- */
      {
        concept: 'coll', standalone: true, domain: 'shop', stage: 2,
        title: 'vector, map und die vier Standardalgorithmen',
        goal: 'Du nutzt vector<T> (push_back, size, at) und map<K, V> und wendest die vier IHK-Standardalgorithmen sicher an.',
        terms: ['Liste', 'Lineare Suche'],
        parts: [
          A.text('Sichere Container aus der Standardbibliothek', '`std::vector<T>` ist die dynamische **Liste** in C++ (wie `ArrayList` in Java): `.push_back()` hängt an, `.size()` liefert die Länge, und **`.at(i)`** prüft anders als `[i]` die Array-Grenzen! Über `vector` setzt du Summieren, Minimum und **lineare Suche** direkt mit einer Schleife um; `std::map<string, int>` speichert Schlüssel-Wert-Paare.'),
          A.bild('Eine Liste ist eine **Reihe Schließfächer**: Die Nummer am Fach ist der Index, und gezählt wird wie bei Stockwerken ab dem Erdgeschoss 0. Bei 5 Fächern ist das letzte Fach 4. `std::vector` ist eine Reihe, die selbst weiß, wie viele Fächer sie hat (`size()`), und mit `push_back` wächst. `v[7]` prüft nicht, ob es Fach 7 gibt, `v.at(7)` schon: Es wirft eine Exception, statt ins Nachbarregal zu greifen. Eine `map` ist ein **Schlüsselbrett** mit Namen statt Nummern.'),
          C([
            'vector<int> preise = {1999, 4950, 999, 3490};',
            'preise.push_back(22900);§Hängt den Monitor hinten an.',
            'int summe = 0, min = preise[0];',
            'for (int p : preise) { summe += p; if (p < min) min = p; }§Summieren & Minimum.',
            'map<string, int> lager = {{"Funkmaus", 35}, {"Tastatur", 0}};',
            'cout << preise.size() << " " << min << " " << lager["Funkmaus"] << "\\n";'
          ], 'vector und map im Onlineshop', { praxis: 'Im Vergleich zu rohen C-Arrays verwaltet vector seinen Speicher automatisch – kein malloc und kein free nötig!' }),
          C(['int menge = 42;', 'string text = to_string(menge);§Hin: Zahl wird Text.', 'int zurueck = stoi(text);§Zurück: stoi macht aus dem Text wieder eine Zahl.', 'cout << text << " " << zurueck << " " << (zurueck == menge) << "\\n";§Der Vergleich erscheint als 1.', 'vector<string> korb = {"Maus", "Kabel"};', 'korb.push_back("Headset");§Hin: hinten anhängen.', 'cout << korb.size() << " " << korb.back() << "\\n";', 'korb.pop_back();§Zurück: das letzte Element wieder entfernen.', 'cout << korb.size() << " " << korb.back() << "\\n";', 'map<string, int> lager;', 'lager["Maus"] = 35;§Eintrag anlegen.', 'cout << lager.count("Maus") << " ";§1: vorhanden.', 'lager.erase("Maus");§Gegenstück: Eintrag löschen.', 'cout << lager.count("Maus") << "\\n";§0: weg.'], 'Gegenstücke: Hin- und Rückweg', { praxis: 'Gegenstücke testet man als Hin- und Rückweg: Zerlegen und wieder Zusammensetzen muss beim Original landen. Genau so prüfen Import/Export-Schnittstellen, ob beim Speichern und Laden nichts verloren geht.' }),
          A.table(['Hin', 'Zurück', 'Wofür'], [['`to_string(n)`', '`stoi(text)`', 'Zahl zu Text und zurück'], ['`push_back(x)`', '`pop_back()`', 'hinten anhängen und hinten wegnehmen'], ['`m[k] = v` oder `insert`', '`erase(k)`', 'Eintrag anlegen und löschen'], ['`front()`', '`back()`', 'erstes oder letztes Element'], ['`new`', '`delete`', 'Speicher holen und zurückgeben, besser gleich `vector` oder Smart Pointer'], ['`min(a, b)`', '`max(a, b)`', 'kleinster oder größter Wert, aus `<algorithm>`']], 'Gegenstücke auf einen Blick', 'Zu fast jeder Operation gibt es eine, die sie umkehrt oder von der anderen Seite her arbeitet. Nicht jeder Rückweg ist verlustfrei: Nach Großschreibung und wieder Kleinschreibung ist die ursprüngliche Schreibweise weg.')
        ],
        quiz: [
          A.q('Was unterscheidet `preise.at(10)` von `preise[10]` bei einem `vector` mit 4 Elementen?', ['at() prüft die Grenzen und wirft out_of_range, [] prüft nicht', '[] wirft out_of_range, at() liefert automatisch 0', 'Beide vergrößern den vector automatisch auf 11 Elemente', 'at() funktioniert nur bei map, nicht bei vector'], 0, 'at() schützt vor undefiniertem Speicherzugriff.'),
          A.q('Welche Funktion macht `to_string(n)` rückgängig?', ['stoi(text)', 'text.size()', 'text.clear()', 'to_string(text)'], 0, 'to_string macht aus der Zahl einen string, stoi (string to int) liest daraus wieder eine Zahl.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['vector<int> p = {1999, 999};', 'p.push_back(3490);', 'cout << p[0] << " " << p.at(2) << " " << p.size() << "\\n";'], '1999 3490 3', 'Nach push_back hat p drei Elemente (Indizes 0, 1, 2).', 'Index 0 ist 1999, Index 2 ist 3490, Größe ist 3.'),
          PP('Vektor hin und zurück: Was gibt das Programm aus?', ['vector<int> v = {4, 8};', 'v.push_back(15);', 'v.pop_back();', 'v.push_back(16);', 'cout << v.size() << " " << v.back() << " " << to_string(v.back()).size() << "\\n";'], '3 16 2', 'pop_back nimmt das zuletzt angehängte Element wieder weg.', 'push_back(15) und pop_back() heben sich auf. Danach kommt 16 dazu: {4, 8, 16}. to_string(16) ist "16", also 2 Zeichen.')
        ]
      },

      /* ---------- 7. Texte verarbeiten ---------- */
      {
        id: 'texte', standalone: true, domain: 'tickets', stage: 2,
        title: 'Texte verarbeiten: Konfigurationen, Namen und Dateinamen',
        goal: 'Du zerlegst Texte mit getline und istringstream, suchst mit find und prüfst gegen string::npos, schneidest mit substr aus, änderst Strings direkt und baust Dateinamen mit setw und setfill.',
        terms: ['String', 'Zeichencode', 'Schaltjahr'],
        parts: [
          A.text('std::string: ein Text, den man ändern darf', 'Wie man Texte Zeichen für Zeichen verarbeitet, zeigt die Lektion [Texte im Pseudocode](/code-lernen/kurs/pseudo/texte/). `vector` und `to_string` kennst du aus der [vector-Lektion](/code-lernen/kurs/cpp/coll/).\n\nIn C++ ist ein `std::string` anders als in Java, C#, Python und JavaScript **veränderlich**: `s[0] = \'H\'`, `s += "x"` und `s.replace(…)` ändern das Objekt selbst. Dafür fehlen Komfortfunktionen wie `split` und `trim`. Zerlegt wird mit Streams, und wo nichts gefunden wird, steht kein `-1`, sondern **`string::npos`**.'),
          A.table(['Ausdruck', 'Liefert', 'Beispiel mit `string t = "Funkmaus";`'], [
            ['`t.size()` / `t.length()`', 'Anzahl der Zeichen (Bytes)', '`8`'],
            ['`t[i]`, `t.back()`', 'Zeichen an Index `i`, letztes Zeichen, beide änderbar', '`t[4]` ist `\'m\'`'],
            ['`t.substr(start, länge)`', 'Ausschnitt ab `start` mit `länge` Zeichen', '`t.substr(4, 2)` ist `"ma"`'],
            ['`t.find(x)` / `t.rfind(x)`', 'erste oder letzte Position von `x`, sonst `string::npos`', '`t.find(\'u\')` ist `1`, `t.rfind(\'u\')` ist `6`'],
            ['`t.find_first_not_of(" ")`', 'erste Position, an der **kein** Leerzeichen steht', 'praktisch für trim'],
            ['`t.replace(pos, n, s)`', 'ersetzt `n` Zeichen ab `pos` durch `s`, **im selben String**', ''],
            ['`string(n, c)`', 'neuer String aus `n`-mal dem Zeichen `c`', '`string(3, \'*\')` ist `"***"`'],
            ['`getline(strom, teil, \';\')`', 'liest bis zum Trennzeichen, leere Felder inklusive', 'siehe unten']
          ], 'Die wichtigsten String-Werkzeuge'),
          C([
            '#include <sstream>',
            '// in main',
            'string config = "resolution: 1920x1080\\nfullscreen: true\\nvsync: true";§Drei Zeilen einer Konfigurationsdatei in einem String.',
            'istringstream ein(config);§Ein Stream, der aus dem String liest wie aus einer Datei.',
            'string zeile;',
            'while (getline(ein, zeile)) {§getline liest bis zum Zeilenumbruch, solange etwas kommt.',
            '    size_t pos = zeile.find(\':\');§size_t: Positionen sind vorzeichenlos.',
            '    if (pos == string::npos) continue;§npos heißt: nicht gefunden.',
            '    string schluessel = zeile.substr(0, pos);§Ab 0 genau pos Zeichen.',
            '    size_t start = zeile.find_first_not_of(\' \', pos + 1);§Hinter dem Doppelpunkt das erste Zeichen, das kein Leerzeichen ist.',
            '    cout << schluessel << " = " << zeile.substr(start) << "\\n";§Ohne Länge geht substr bis zum Ende.',
            '}'
          ], 'Eine Konfiguration zeilenweise auslesen', { praxis: 'Mit einem `ifstream` statt `istringstream` liest dieselbe Schleife eine echte Datei. So arbeiten viele Spiele und Tools mit ihren `.ini`- und `.cfg`-Dateien.' }),
          C([
            '#include <sstream>',
            '// in main',
            'string config = "resolution: 1920x1080\\nfullscreen: true\\nvsync: true";',
            'istringstream ein(config);',
            'string zeile, neu;',
            'while (getline(ein, zeile)) {',
            '    if (zeile.find("vsync:") == 0) {§Position 0 heißt: Die Zeile beginnt damit.',
            '        zeile.replace(7, string::npos, "false");§Ab Index 7 alles ersetzen. Der String selbst wird geändert.',
            '    }',
            '    if (!neu.empty()) neu += "\\n";§Trennzeichen nur zwischen den Zeilen.',
            '    neu += zeile;§+= hängt an denselben String an. Kein neues Objekt wie in Java.',
            '}',
            'cout << neu << "\\n";',
            'cout << (neu.find("vsync: false") != string::npos) << "\\n";§Kontrolle: Steht die neue Zeile drin? 1.'
          ], 'Einen Wert ändern und alles wieder zusammensetzen', { p: 'Weil `std::string` veränderlich ist, ist `+=` in einer Schleife in C++ kein Leistungsproblem. Der String wächst wie ein `vector`. In Java und C# würde man dafür einen `StringBuilder` brauchen.', praxis: 'Genau so arbeitet ein Einstellungsdialog: Datei lesen, eine Zeile ersetzen, Datei als Ganzes zurückschreiben. Der Rest der Datei bleibt Zeichen für Zeichen erhalten.' }),
          C([
            'string schluessel = "wi";',
            'schluessel += "dth";§Zur Laufzeit gebaut, wie ein Text aus einer Datei.',
            'cout << (schluessel == "width") << "\\n";§== vergleicht bei std::string den **Inhalt**: 1.',
            'cout << (schluessel == "Width") << "\\n";§Ein Großbuchstabe Unterschied: 0.',
            'cout << (string("Maus") < string("maus")) << "\\n";§M (77) kommt vor m (109): 1.',
            'cout << (string("10") < string("9")) << "\\n";§Zeichen für Zeichen: \'1\' vor \'9\', also ist "10" kleiner: 1.'
          ], 'Trocken: Vergleichen mit == und <', { p: '`std::string` vergleicht mit `==` und `<` den Inhalt, Zeichen für Zeichen nach **Zeichencode**. Die Falle sind nackte Literale: `"10" < "9"` ohne `string(…)` vergleicht zwei `const char*`-Adressen wie in C, und das Ergebnis ist Zufall.', praxis: 'Versionsnummern und Artikelnummern als Text vergleichen geht schief, sobald sie unterschiedlich lang sind. „10“ kommt dann vor „9“. Wer nach Zahlenwert vergleichen will, wandelt vorher mit `stoi` um.' }),
          C([
            '#include <sstream>',
            '// in main',
            'istringstream woerter("Heute  Morgen habe ich Tee getrunken.");§Zwei Leerzeichen nach Heute.',
            'string wort, ergebnis;',
            'int i = 0;',
            'while (woerter >> wort) {§>> liest ein Wort und überspringt beliebig viel Leerraum.',
            '    if (i % 2 == 1) wort = string(wort.size(), \'*\');§Jedes zweite Wort durch gleich viele Sterne ersetzen.',
            '    ergebnis += (i > 0 ? " " : "") + wort;',
            '    i++;',
            '}',
            'cout << ergebnis << "\\n";'
          ], 'Jedes zweite Wort maskieren', { praxis: 'Maskieren gehört zum Datenschutz-Alltag: Kreditkarten als `**** **** **** 4242`, Passwörter in Logdateien. `>>` ist dabei der bequemste Weg, Text in Wörter zu zerlegen, weil doppelte Leerzeichen keine Rolle spielen.' }),
          C([
            '#include <sstream>',
            '#include <algorithm>',
            '// in main',
            'istringstream ein("Kiel;Bonn;;Ulm");§Ein leeres Feld zwischen Bonn und Ulm.',
            'vector<string> teile;',
            'string teil;',
            'while (getline(ein, teil, \';\')) teile.push_back(teil);§Das dritte Argument ist das Trennzeichen.',
            'cout << teile.size() << "\\n";§getline behält leere Felder: 4 Teile, anders als strtok in C.',
            'string zurueck;',
            'for (size_t k = 0; k < teile.size(); k++) zurueck += (k > 0 ? ";" : "") + teile[k];§Gegenstück: mit Trennzeichen wieder zusammensetzen.',
            'cout << zurueck << "\\n";',
            'reverse(zurueck.begin(), zurueck.end());§reverse aus <algorithm> dreht den String an Ort und Stelle um.',
            'cout << zurueck << "\\n";'
          ], 'Gegenstücke: zerlegen und zusammensetzen, umdrehen', { praxis: 'CSV-Dateien mit leeren Feldern sind der Normalfall, etwa eine fehlende Telefonnummer. Weil `getline` jedes Feld liefert, bleiben die Spalten an ihrem Platz.' }),
          C([
            'string datei = "bericht.pdf";',
            'cout << datei.substr(4, 2) << "\\n";§Ab Index 4 **zwei Zeichen**: "ch". Der zweite Parameter ist die Länge.',
            'cout << datei.find(\'x\') << "\\n";§Nicht gefunden: npos, die größte Zahl, die size_t darstellen kann.',
            'cout << (datei.find(\'x\') == string::npos) << "\\n";§So prüft man richtig: 1.',
            'cout << (datei.find("ber") ? "ja" : "nein") << "\\n";§Falle: "ber" steht an Position 0, und 0 gilt als falsch: nein.'
          ], 'Falle: npos, Position 0 und substr mit Länge', { p: 'Die riesige Zahl in der zweiten Zeile ist `string::npos`, auf 64-Bit-Systemen 18446744073709551615. `find` als Bedingung zu benutzen ist doppelt falsch: Ein Treffer am Anfang (0) gilt als falsch, kein Treffer (npos) als wahr. Seit C++20 gibt es dafür `starts_with` und `contains` (C++23).', praxis: 'Der `if (s.find(x))`-Fehler übersteht oft jeden Test, weil zufällig kein Testwert am Anfang des Textes steht. In Code-Reviews ist er ein Dauerbrenner.' }),
          C([
            '#include <sstream>',
            '#include <iomanip>',
            'int max_tag(int jahr, int monat) {',
            '    if (monat == 4 || monat == 6 || monat == 9 || monat == 11) return 30;',
            '    if (monat == 2) {§**Schaltjahr**: durch 4 teilbar, aber nicht durch 100, es sei denn durch 400.',
            '        return (jahr % 4 == 0 && jahr % 100 != 0) || jahr % 400 == 0 ? 29 : 28;',
            '    }',
            '    return 31;',
            '}',
            '// in main',
            'int jahr = 2024, monat = 2;',
            'ostringstream name;§Ein Stream, der in einen String schreibt.',
            'name << "Import_" << setfill(\'0\') << setw(4) << jahr§setfill bleibt bestehen, setw gilt nur für den nächsten Wert.',
            '     << setw(2) << monat << setw(2) << max_tag(jahr, monat) << ".csv";§Deshalb vor jeder Zahl ein eigenes setw.',
            'cout << name.str() << "\\n";§str() holt den fertigen String ab.',
            'cout << max_tag(2100, 2) << " " << max_tag(2000, 2) << "\\n";§2100 ist durch 100 teilbar, aber nicht durch 400: 28. 2000 ist durch 400 teilbar: 29.'
          ], 'Dateinamen mit fester Breite und Monatsende', { praxis: 'Datum mit fester Breite im Dateinamen (`20240229`) sorgt dafür, dass die Dateien alphabetisch gleich chronologisch sortiert sind. Wer `setw` nur einmal schreibt, bekommt `Import_202422.csv` und wundert sich über die Sortierung.' }),
          A.table(['Hin', 'Zurück', 'Wofür'], [
            ['`getline(ein, teil, \';\')`', 'Schleife mit `+=` und Trennzeichen', 'zerlegen und wieder zusammensetzen'],
            ['`t.find(x)`', '`t.rfind(x)`', 'von vorn oder von hinten suchen'],
            ['`t.substr(0, pos)`', '`t.substr(pos + 1)`', 'Teil vor und Teil hinter einer Stelle'],
            ['`to_string(n)`', '`stoi(t)`', 'Zahl zu Text und zurück'],
            ['`reverse(t.begin(), t.end())`', 'nochmal `reverse`', 'zweimal umdrehen ergibt das Original'],
            ['`toupper(c)`', '`tolower(c)`', 'ein Zeichen umwandeln, kein verlustfreier Rückweg']
          ], 'Gegenstücke bei Texten'),
          A.table(['Aufgabe', 'C++', 'Java', 'Python'], [
            ['Nicht gefunden', '`string::npos`', '`-1`', '`-1`'],
            ['Ausschnitt', '`t.substr(start, länge)`', '`t.substring(start, ende)`', '`t[start:ende]`'],
            ['Inhalt vergleichen', '`a == b`', '`a.equals(b)`', '`a == b`'],
            ['Zeichen ändern', '`t[0] = \'H\';`', 'nicht möglich, neuer String', 'nicht möglich, neuer String']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java: Texte](/code-lernen/kurs/java/texte/) und [Python: Texte](/code-lernen/kurs/python/texte/).')
        ],
        tips: [
          A.warn('`find` liefert `string::npos`, nicht `-1`. Speichere das Ergebnis in `size_t` und vergleiche mit `== string::npos`. `if (s.find(x))` ist fast immer ein Fehler.'),
          A.warn('`substr(start, länge)`: Der zweite Parameter ist eine Länge. Ist `start` größer als `size()`, wirft `substr` eine `out_of_range`-Exception.'),
          A.tip('`>>` trennt an beliebigem Leerraum, `getline(…, \';\')` an genau einem Zeichen und behält leere Felder. Für Wörter das eine, für CSV das andere.')
        ],
        quiz: [
          A.q('Was liefert `string("Funkmaus").substr(4, 2)`?', ['"ma"', '"m"', '"nk"', 'eine out_of_range-Exception'], 0, 'Der zweite Parameter ist die Länge: ab Index 4 zwei Zeichen.'),
          A.q('Was liefert `t.find(\'x\')`, wenn `x` nicht vorkommt?', ['string::npos', '-1', '0', 'eine Exception'], 0, 'npos ist der größte Wert von size_t und steht für „keine Position“.'),
          A.q('Wie viele Teile liefert `getline` mit Trenner `\';\'` für `"a;b;;c"`?', ['4', '3', '5', '2'], 0, 'getline liefert auch das leere Feld zwischen den beiden Semikolons: a, b, leer, c.'),
          A.q('Was steht nach `string t = "Tee"; t[1] = \'a\';` in `t`?', ['"Tae"', '"Tee"', '"Taa"', 'ein Compilerfehler'], 0, 'std::string ist veränderlich. Das Zeichen an Index 1 wird direkt überschrieben.'),
          A.q('Wofür gilt `setw(2)` in `cout << setw(2) << a << b;`?', ['Nur für a', 'Für a und b', 'Für alle folgenden Ausgaben', 'Nur für Text, nicht für Zahlen'], 0, 'setw wirkt nur auf die nächste Ausgabe. setfill dagegen bleibt eingestellt.'),
          A.q('Ist 1900 ein Schaltjahr?', ['Nein: durch 100 teilbar, nicht durch 400', 'Ja: 1900 ist durch 4 teilbar', 'Ja: Jahrhundertjahre sind es immer', 'Nein: 1900 ist nicht durch 4 teilbar'], 0, 'Jahrhundertjahre sind nur Schaltjahre, wenn sie durch 400 teilbar sind: 2000 ja, 1900 und 2100 nicht.')
        ],
        tasks: [
          PP('Datenschutz im Log: Was gibt das Programm aus?', ['#include <sstream>', '// in main', 'istringstream ein("Das Passwort lautet Sommer2026 und bleibt geheim");', 'string w, aus;', 'int i = 0;', 'while (ein >> w) {', '    if (i % 2 == 1) w = string(w.size(), \'*\');', '    aus += (i > 0 ? " " : "") + w;', '    i++;', '}', 'cout << aus << "\\n";'], 'Das ******** lautet ********** und ****** geheim', 'Zähle die Wörter ab 0. Ersetzt werden die mit ungeradem Index.', 'Index 1 Passwort (8 Zeichen), 3 Sommer2026 (10), 5 bleibt (6).'),
          PP('Lieferadresse zerlegen: Was gibt das Programm aus?', ['#include <sstream>', '// in main', 'istringstream ein("Hauptstr. 5;;34117;Kassel");', 'vector<string> f;', 'string t;', 'while (getline(ein, t, \';\')) f.push_back(t);', 'cout << f.size() << " [" << f[1] << "] " << f[2] << "\\n";'], '4 [] 34117', 'Wie behandelt getline das leere Feld?', 'getline liefert auch das leere Feld: vier Teile. f[1] ist leer, f[2] die Postleitzahl.'),
          PP('Serienbrief: Die Datenbank liefert „Nachname, Vorname“. Was gibt das Programm aus?', ['string roh = "Schmidt, Lisa";', 'size_t k = roh.find(\',\');', 'string nachname = roh.substr(0, k);', 'string vorname = roh.substr(k + 2);', 'cout << "Anrede: " << vorname << " " << nachname << "\\n";', 'cout << nachname.size() << " " << vorname[0] << "\\n";'], 'Anrede: Lisa Schmidt\n7 L', 'Was überspringt k + 2?', 'Das Komma steht an Index 7. substr(0, 7) ist Schmidt, ab k + 2 beginnt hinter Komma und Leerzeichen der Vorname.'),
          A.bug('Aktive Einstellungen zählen: Gezählt werden sollen nur Zeilen, die mit vsync **beginnen**. Ausgegeben wird 2 statt 1.', 'cpp', [
            'vector<string> zeilen = {"vsync: true", "fullscreen: false", "# vsync aus"};',
            'int treffer = 0;',
            'for (const string& z : zeilen) {',
            '    if (z.find("vsync")) treffer++;',
            '}',
            'cout << treffer << "\\n";'
          ], { line: 3, kind: 'logik', fixes: [
            '    if (z.find("vsync") == 0) treffer++;',
            '    if (z.find("vsync") != string::npos) treffer++;',
            '    if (z.find("vsync") > 0) treffer++;',
            '    if (z.find("vsync") >= 0) treffer++;'
          ], expect: '1' }, 'Was liefert find bei einem Treffer ganz am Anfang, und was ohne Treffer? Wie wirken beide Werte in einer Bedingung?', 'find liefert 0 für die erste Zeile (falsch) und npos für die zweite (wahr). „Beginnt mit“ heißt: find liefert genau 0. != npos zählt auch die Kommentarzeile, und >= 0 ist bei size_t immer wahr.'),
          PP('Import-Dateinamen: Was gibt das Programm aus?', ['#include <iomanip>', 'int max_tag(int jahr, int monat) {', '    if (monat == 4 || monat == 6 || monat == 9 || monat == 11) return 30;', '    if (monat == 2) return (jahr % 4 == 0 && jahr % 100 != 0) || jahr % 400 == 0 ? 29 : 28;', '    return 31;', '}', '// in main', 'int daten[3][2] = {{2023, 12}, {2022, 2}, {2026, 4}};', 'cout << setfill(\'0\');', 'for (auto& d : daten) {', '    cout << "Import_" << d[0] << setw(2) << d[1] << setw(2) << max_tag(d[0], d[1]) << "\\n";', '}'], 'Import_20231231\nImport_20220228\nImport_20260430', 'Ist 2022 ein Schaltjahr? Wie viele Tage hat der April?', 'Dezember hat 31 Tage, 2022 ist nicht durch 4 teilbar, also hat der Februar 28 Tage, der April hat 30. setw(2) mit Füllzeichen 0 macht aus 2 und 4 „02“ und „04“.'),
          A.fill('Suche den Doppelpunkt und prüfe, ob es ihn gibt.', 'size_t pos = zeile.{{find}}(\':\');\nif (pos != string::{{npos}}) cout << zeile.substr(pos + 1) << "\\n";', 'Welche Methode sucht, und welcher Wert steht für „nicht gefunden“?'),
          A.choose('Alle drei Varianten geben gleich viele Sterne aus. Welche ist am saubersten?', 'cpp', [
            ['string wort = "Headset";', 'string sterne;', 'for (size_t i = 0; i < wort.size(); i++) sterne += "*";', 'cout << sterne << "\\n";'],
            ['string wort = "Headset";', 'cout << string(wort.size(), \'*\') << "\\n";'],
            ['string wort = "Headset";', 'for (char& c : wort) c = \'*\';', 'cout << wort << "\\n";']
          ], { a: 1, expect: '*******' }, 'Welche Variante sagt in einer Zeile, was passieren soll, und lässt das Wort unverändert?', 'string(n, \'*\') drückt die Absicht direkt aus. Die Schleife baut von Hand nach. Variante 3 überschreibt das Original, danach ist das Wort weg.')
        ]
      },

      /* ---------- 8. Sortieren, Suchen, Vergleichen ---------- */
      {
        id: 'sortieren', standalone: true, domain: 'shop', stage: 2,
        title: 'Sortieren, Suchen und Vergleichen: Bubblesort, sort und lower_bound',
        goal: 'Du führst Bubblesort von Hand und in C++ aus, sortierst mit sort auf- und absteigend und mit Lambda nach eigenem Schlüssel, suchst binär mit binary_search und lower_bound und vergleichst vectors nach Inhalt.',
        terms: [['Bubble Sort', 'Bubblesort'], ['Stabiles Sortierverfahren', 'stabil'], ['Lineare Suche', 'lineare Suche', 'linearen Suche'], ['Binäre Suche', 'binäre Suche', 'binären Suche'], 'O-Notation', 'Referenz', 'Lambda'],
        parts: [
          A.text('Erst sortieren, dann schnell finden', '„Preis aufsteigend“ im Shop, die Bestenliste, das Telefonbuch: Sortierte Daten sind leichter zu lesen und viel schneller zu durchsuchen. Die **lineare Suche** aus der [vector-Lektion](/code-lernen/kurs/cpp/coll/) prüft Element für Element, und genau das tut auch `find` aus `<algorithm>`. In einem sortierten Container halbiert die **binäre Suche** den Suchbereich bei jedem Schritt. Beide Verfahren von Hand zeigt die Lektion [Standardalgorithmen im Pseudocode](/code-lernen/kurs/pseudo/algos/).\n\n`<algorithm>` bringt `sort`, `stable_sort`, `binary_search` und `lower_bound` mit. Alle arbeiten mit einem Bereich aus zwei Iteratoren, meist `v.begin()` und `v.end()`.'),
          A.table(['Durchlauf', 'Vergleich', 'Tauschen?', 'vector danach'], [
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
          ], 'Bubblesort von Hand: {2, 6, 1, 3, 5, 4}', 'Nach jedem Durchlauf steht der größte noch unsortierte Wert ganz hinten (fett). Der dritte Durchlauf tauscht nichts mehr, also ist der vector sortiert.'),
          C([
            'vector<int> zahlen = {2, 6, 1, 3, 5, 4};',
            'size_t n = zahlen.size();',
            'for (size_t durchlauf = 0; durchlauf + 1 < n; durchlauf++) {§Höchstens n - 1 Durchläufe. durchlauf + 1 < n vermeidet den Unterlauf von size_t bei n = 0.',
            '    bool getauscht = false;',
            '    for (size_t j = 0; j + 1 < n - durchlauf; j++) {§Hinten stehen schon die fertigen Werte.',
            '        if (zahlen[j] > zahlen[j + 1]) {',
            '            swap(zahlen[j], zahlen[j + 1]);§std::swap tauscht zwei Werte, eine Hilfsvariable ist nicht nötig.',
            '            getauscht = true;',
            '        }',
            '    }',
            '    cout << "Durchlauf " << durchlauf + 1 << ":";',
            '    for (int z : zahlen) cout << " " << z;',
            '    cout << "\\n";',
            '    if (!getauscht) break;§Kein Tausch: fertig, auch wenn noch Durchläufe übrig wären.',
            '}'
          ], 'Bubblesort in C++', { praxis: 'Bubblesort braucht im schlechtesten Fall rund n²/2 Vergleiche, in der **O-Notation** O(n²). Bei 10 Artikeln egal, bei 100.000 Bestellungen nicht mehr. Für echte Daten nimmt man `sort`.' }),
          A.table(['Verfahren', 'Idee', 'Stabil', 'Aufwand'], [
            ['Bubblesort', 'Nachbarn vergleichen und tauschen', 'ja', 'O(n²)'],
            ['Selection Sort (Auswahl)', 'das kleinste Element suchen und nach vorn holen', 'nein', 'O(n²)'],
            ['Insertion Sort (Einfügen)', 'jedes Element in den schon sortierten Teil einfügen', 'ja', 'O(n²), bei fast sortierten Daten schnell'],
            ['Merge Sort', 'halbieren, beide Hälften sortieren, zusammenführen', 'ja', 'O(n log n)'],
            ['Quicksort', 'ein Pivot-Element wählen, kleinere links, größere rechts, dann beide Seiten weiter sortieren', 'nein', 'im Mittel O(n log n)']
          ], 'Sortierverfahren im Überblick', 'Ein Verfahren ist **stabil**, wenn gleich große Elemente ihre bisherige Reihenfolge behalten. C++ bietet beides: `sort` (Introsort, **nicht** stabil, garantiert O(n log n)) und `stable_sort` (Merge Sort, stabil).'),
          C([
            '#include <algorithm>',
            '#include <functional>',
            '// in main',
            'vector<int> preise = {3490, 999, 22900, 1999, 4950};',
            'sort(preise.begin(), preise.end());§Sortiert den vector selbst, aufsteigend mit <.',
            'for (int p : preise) cout << p << " ";',
            'cout << "\\n";',
            'sort(preise.begin(), preise.end(), greater<int>());§Gegenstück: greater vergleicht mit > und sortiert absteigend.',
            'for (int p : preise) cout << p << " ";',
            'cout << "\\n";',
            'vector<string> namen = {"bernd", "Anna", "anton", "Bea"};',
            'sort(namen.begin(), namen.end());§Texte nach Zeichencode: Großbuchstaben vor Kleinbuchstaben.',
            'for (const string& s : namen) cout << s << " ";',
            'cout << "\\n";'
          ], 'Aufsteigend und absteigend', { p: 'Die Vergleichsfunktion für `sort` liefert in C++ **`bool`**: `true`, wenn das erste Element vor das zweite gehört. Das ist anders als in C und JavaScript, wo eine negative oder positive Zahl zurückkommt.', praxis: 'Die Klickspalte „Preis“ in einem Shop-Backend: einmal aufsteigend, beim zweiten Klick absteigend. Mit `greater` oder einem umgedrehten Vergleich ist das eine Zeile.' }),
          C([
            '#include <algorithm>',
            'struct Artikel { string name; int preis; };',
            '// in main',
            'vector<Artikel> artikel = {{"Maus", 1999}, {"Kabel", 999}, {"Headset", 4950}, {"Hub", 1999}};',
            'stable_sort(artikel.begin(), artikel.end(),§stable_sort: gleiche Preise behalten ihre Reihenfolge.',
            '    [](const Artikel& a, const Artikel& b) { return a.preis < b.preis; });§Ein **Lambda** als Vergleich: true, wenn a vor b gehört.',
            'for (const Artikel& a : artikel) cout << a.name << " " << a.preis << "\\n";§Maus steht vor Hub, wie vorher.'
          ], 'Nach eigenem Schlüssel sortieren mit Lambda', { p: 'Der Vergleich muss ein echtes „kleiner als“ sein. Wer `<=` schreibt, verletzt die Regeln von `sort`. Das kann falsche Reihenfolgen oder sogar Speicherzugriffe außerhalb des vectors auslösen.', praxis: 'Bestellungen nach Datum, Kunden nach Ort, Tickets nach Priorität: Fast immer sortiert man Datensätze nach einem ihrer Felder. Soll bei gleicher Priorität die ältere Meldung vorn bleiben, braucht es `stable_sort`.' }),
          C([
            '#include <algorithm>',
            '// in main',
            'vector<int> plz = {10115, 20095, 34117, 50667, 80331};§Aufsteigend sortiert: Voraussetzung für die binäre Suche.',
            'cout << binary_search(plz.begin(), plz.end(), 34117) << "\\n";§Nur ja oder nein: 1.',
            'auto it = lower_bound(plz.begin(), plz.end(), 34117);§Zeigt auf das erste Element, das nicht kleiner ist.',
            'cout << (it - plz.begin()) << "\\n";§Iterator minus Anfang ergibt den Index: 2.',
            'it = lower_bound(plz.begin(), plz.end(), 40210);',
            'bool gefunden = it != plz.end() && *it == 40210;§Gefunden nur, wenn dort wirklich der Wert steht.',
            'cout << gefunden << " " << (it - plz.begin()) << "\\n";§Nicht gefunden, Einfügeposition 3.'
          ], 'Binär suchen mit binary_search und lower_bound', { p: '`binary_search` sagt nur, **ob** ein Wert da ist. `lower_bound` sagt, **wo** er steht oder stehen müsste. Ob er wirklich dort steht, prüft man selbst, und vorher, ob der Iterator nicht hinter dem Ende liegt.', praxis: 'Bei 1000 Elementen braucht die binäre Suche höchstens 10 Schritte, die lineare bis zu 1000. Wer in eine sortierte Liste einfügen will, ohne neu zu sortieren, nimmt genau die Position von `lower_bound`.' }),
          C([
            '#include <algorithm>',
            '// in main',
            'vector<int> nummern = {4950, 999, 22900, 1999, 3490};§Unsortiert.',
            'cout << binary_search(nummern.begin(), nummern.end(), 1999) << "\\n";§1999 ist da, gemeldet wird 0. Die Suche schaut in die Mitte (22900), schließt daraus, 1999 müsse links liegen, und sucht dort vergeblich.',
            'sort(nummern.begin(), nummern.end());§Erst sortieren …',
            'cout << binary_search(nummern.begin(), nummern.end(), 1999) << "\\n";§… dann stimmt es: 1.'
          ], 'Trocken: binäre Suche ohne und mit Sortierung', { praxis: 'Das ist der gefährlichste Fehlertyp: keine Exception, keine Warnung, nur ein falsches Ergebnis. Ein Artikel, der da ist, wird als „nicht vorhanden“ gemeldet.' }),
          C([
            'vector<int> soll = {35, 0, 8};§Bestand laut Warenwirtschaft.',
            'vector<int> ist = {35, 0, 8};',
            'cout << (soll == ist) << "\\n";§== vergleicht bei vector den **Inhalt**: 1.',
            'vector<int> kopie = soll;§Zuweisung kopiert in C++ den ganzen vector.',
            'vector<int>& ref = soll;§Erst mit & entsteht eine **Referenz**, ein zweiter Name für dasselbe Objekt.',
            'kopie[1] = 5;§Ändert nur die Kopie.',
            'ref[2] = 9;§Ändert soll.',
            'cout << soll[1] << " " << soll[2] << " " << (soll == ist) << "\\n";'
          ], 'vector vergleichen und kopieren', { p: 'Hier ist C++ anders als Java, C# und JavaScript: Ein `vector` verhält sich wie ein Wert. `=` kopiert ihn, `==` vergleicht den Inhalt. Wer zwei Namen für dasselbe Objekt will, schreibt ausdrücklich `&`.', praxis: 'Die Kehrseite: Ein `vector` als Parameter ohne `&` wird bei jedem Aufruf komplett kopiert. Bei großen Daten übergibt man deshalb `const vector<int>&`.' }),
          C([
            '#include <algorithm>',
            '// in main',
            'vector<int> gescannt = {1003, 1001, 1002};§Artikelnummern in der Reihenfolge, in der sie gescannt wurden.',
            'vector<int> erwartet = {1001, 1002, 1003};',
            'cout << (gescannt == erwartet) << "\\n";§Gleiche Nummern, andere Reihenfolge: 0.',
            'vector<int> sortiert = gescannt;§Kopie, damit das Original bleibt.',
            'sort(sortiert.begin(), sortiert.end());',
            'cout << (sortiert == erwartet) << " " << gescannt[0] << "\\n";§Sortierte Kopie ist gleich: 1. Das Original beginnt weiter mit 1003.'
          ], 'Vergleichen ohne Rücksicht auf die Reihenfolge', { praxis: 'Lieferung gegen Bestellung prüfen, Teilnehmerlisten abgleichen: Ob alles da ist, hängt nicht von der Reihenfolge ab. Sortierte Kopien machen beide Listen vergleichbar.' }),
          A.table(['Das eine', 'Das andere', 'Unterschied'], [
            ['`sort`', '`stable_sort`', 'nicht stabil oder stabil'],
            ['`sort(b, e)`', '`sort(b, e, greater<int>())`', 'aufsteigend oder absteigend'],
            ['`find(b, e, x)`', '`binary_search(b, e, x)`', 'lineare Suche, geht immer, oder binäre Suche, nur sortiert, dafür viel schneller'],
            ['`binary_search`', '`lower_bound`', 'nur ob vorhanden, oder auch wo'],
            ['`vector<int> b = a;`', '`vector<int>& b = a;`', 'echte Kopie oder Referenz auf dasselbe Objekt']
          ], 'Gegenstücke beim Sortieren und Vergleichen'),
          A.table(['Aufgabe', 'C++', 'Java', 'Python'], [
            ['Sortieren', '`sort(v.begin(), v.end())`', '`Collections.sort(list)`', '`liste.sort()`'],
            ['Nach Feld sortieren', '`sort(…, [](auto& a, auto& b) { return a.preis < b.preis; })`', '`list.sort(Comparator.comparing(…))`', '`liste.sort(key=…)`'],
            ['Binäre Suche', '`lower_bound(v.begin(), v.end(), x)`', '`Collections.binarySearch(list, x)`', '`bisect_left(liste, x)`'],
            ['Inhalt vergleichen', '`a == b`', '`a.equals(b)`', '`a == b`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java: Sortieren](/code-lernen/kurs/java/sortieren/) und [Python: Sortieren](/code-lernen/kurs/python/sortieren/).')
        ],
        tips: [
          A.warn('`binary_search` und `lower_bound` setzen einen aufsteigend sortierten Bereich voraus. Auf unsortierten Daten liefern sie falsche Ergebnisse, ohne Fehlermeldung.'),
          A.warn('`*it` nur lesen, wenn `it != v.end()`. Das Element hinter dem Ende gibt es nicht, der Zugriff ist undefiniertes Verhalten.'),
          A.tip('Beim Bubblesort von Hand: Zähle Vergleiche und Tauschvorgänge getrennt. Bei n Elementen hat der erste Durchlauf n - 1 Vergleiche, jeder weitere einen weniger.')
        ],
        quiz: [
          A.q('Wie sieht `{2, 6, 1, 3, 5, 4}` nach dem ersten Bubblesort-Durchlauf aus?', ['{2, 1, 3, 5, 4, 6}', '{1, 2, 3, 4, 5, 6}', '{2, 1, 6, 3, 5, 4}', '{1, 2, 6, 3, 5, 4}'], 0, 'Die 6 wandert Tausch für Tausch nach hinten. Die anderen Werte rücken je eine Stelle nach vorn.'),
          A.q('Was liefert die Vergleichsfunktion für `sort` in C++?', ['bool: true, wenn a vor b gehört', 'int: negativ, 0 oder positiv', 'den kleineren der beiden Werte', 'void, sie tauscht selbst'], 0, 'C++ erwartet ein „kleiner als“ als bool. Negativ/positiv ist die Regel in C (qsort) und JavaScript.'),
          A.q('Welche Sortierung in C++ ist garantiert stabil?', ['stable_sort', 'sort', 'sort mit greater', 'partial_sort'], 0, 'sort nutzt Introsort und ist nicht stabil. stable_sort behält die Reihenfolge gleicher Elemente.'),
          A.q('Was passiert bei `vector<int> b = a; b[0] = 9;`?', ['Nur b ändert sich, b ist eine Kopie', 'a und b ändern sich, beide zeigen auf dasselbe', 'Compilerfehler, vector kann man nicht zuweisen', 'a ändert sich, b bleibt leer'], 0, 'Zuweisung kopiert einen vector. Eine Referenz entsteht nur mit &.'),
          A.q('Was meldet `binary_search` auf einem unsortierten vector?', ['Möglicherweise false, obwohl der Wert vorhanden ist', 'Immer eine Exception', 'Immer das richtige Ergebnis, nur langsamer', 'Einen Compilerfehler'], 0, 'Die binäre Suche verlässt sich auf die Sortierung und schaut sonst in der falschen Hälfte.'),
          A.q('Wie viele Schritte braucht die binäre Suche bei 1000 Elementen höchstens?', ['10', '500', '1000', '100'], 0, 'Jeder Schritt halbiert den Bereich. 2 hoch 10 ist 1024, also reichen 10 Schritte.')
        ],
        tasks: [
          PP('Bestenliste: Was gibt das Programm aus?', ['#include <algorithm>', '#include <functional>', '// in main', 'vector<int> punkte = {120, 35, 1500, 8};', 'sort(punkte.begin(), punkte.end(), greater<int>());', 'cout << punkte[0] << " " << punkte.back() << "\\n";'], '1500 8', 'greater sortiert absteigend. Was steht vorn, was hinten?', 'Absteigend steht der größte Wert vorn, der kleinste hinten.'),
          PP('Kopie oder Referenz? Was gibt das Programm aus?', ['vector<int> a = {3, 1, 2};', 'vector<int> b = a;', 'vector<int>& c = a;', 'b[0] = 7;', 'c[1] = 9;', 'cout << a[0] << a[1] << a[2] << " " << (a == b) << "\\n";'], '392 0', 'Welche Variable ist eine Kopie, welche ein zweiter Name für a?', 'b ist eine Kopie, b[0] = 7 ändert a nicht. c ist eine Referenz, c[1] = 9 ändert a. a ist 3, 9, 2, b ist 7, 1, 2, also nicht gleich.'),
          PP('Postleitzahlen: Was gibt das Programm aus?', ['#include <algorithm>', '// in main', 'vector<int> plz = {10115, 20095, 34117, 50667, 80331};', 'auto it = lower_bound(plz.begin(), plz.end(), 50667);', 'cout << (it - plz.begin()) << " ";', 'it = lower_bound(plz.begin(), plz.end(), 99999);', 'cout << (it == plz.end()) << "\\n";'], '3 1', 'Wohin zeigt lower_bound, wenn alle Werte kleiner sind?', '50667 steht an Index 3. 99999 ist größer als alles, lower_bound zeigt auf end().'),
          A.bug('Zustellprüfung: Die Postleitzahl 40210 gibt es nicht im Liefergebiet, wird aber als zustellbar gemeldet.', 'cpp', [
            '#include <algorithm>',
            '// in main',
            'vector<int> plz = {10115, 20095, 34117, 50667, 80331};',
            'for (int g : {34117, 40210, 99999}) {',
            '    auto it = lower_bound(plz.begin(), plz.end(), g);',
            '    cout << g << (it != plz.end() ? " zustellbar" : " unbekannt") << "\\n";',
            '}'
          ], { line: 5, kind: 'logik', fixes: [
            '    cout << g << (it != plz.end() && *it == g ? " zustellbar" : " unbekannt") << "\\n";',
            '    cout << g << (it != plz.end() && *it != g ? " zustellbar" : " unbekannt") << "\\n";',
            '    cout << g << (it - plz.begin() < 5 ? " zustellbar" : " unbekannt") << "\\n";',
            '    cout << g << (it != plz.begin() ? " zustellbar" : " unbekannt") << "\\n";'
          ], expect: '34117 zustellbar\n40210 unbekannt\n99999 unbekannt' }, 'Worauf zeigt lower_bound, wenn der Wert fehlt, aber größere Werte da sind?', 'lower_bound liefert die Einfügeposition. Für 40210 zeigt es auf 50667. Gefunden ist der Wert nur, wenn der Iterator nicht am Ende steht und dort wirklich g steht.'),
          A.bug('Sortierung nach Preis: Die Artikel erscheinen absteigend statt aufsteigend.', 'cpp', [
            '#include <algorithm>',
            'struct Artikel { string name; int preis; };',
            '// in main',
            'vector<Artikel> a = {{"Hub", 2490}, {"Kabel", 999}, {"Maus", 1999}};',
            'sort(a.begin(), a.end(), [](const Artikel& x, const Artikel& y) { return x.preis > y.preis; });',
            'for (const Artikel& z : a) cout << z.name << " ";',
            'cout << "\\n";'
          ], { line: 4, kind: 'logik', fixes: [
            'sort(a.begin(), a.end(), [](const Artikel& x, const Artikel& y) { return x.preis < y.preis; });',
            'sort(a.begin(), a.end(), [](const Artikel& x, const Artikel& y) { return x.name > y.name; });',
            'sort(a.begin(), a.end(), [](const Artikel& x, const Artikel& y) { return x.name < y.name; });',
            'sort(a.rbegin(), a.rend(), [](const Artikel& x, const Artikel& y) { return x.preis < y.preis; });'
          ], expect: 'Kabel Maus Hub' }, 'Wann soll das Lambda true liefern?', 'Das Lambda liefert true, wenn x vor y gehört. Für aufsteigende Preise heißt das x.preis < y.preis. Nach Name sortiert ergibt Hub, Kabel, Maus oder umgekehrt, aber nie die Preisreihenfolge, und rbegin/rend dreht die Reihenfolge wieder um.'),
          A.fill('Sortiere aufsteigend und prüfe, ob der Wert vorhanden ist.', '{{sort}}(v.begin(), v.end());\nbool da = {{binary_search}}(v.begin(), v.end(), 1999);', 'Erst die Sortierfunktion aus <algorithm>, dann die Funktion, die nur ja oder nein liefert.'),
          A.choose('Alle drei Varianten geben den höchsten Preis aus. Welche ist am saubersten?', 'cpp', [
            ['#include <algorithm>', '// in main', 'vector<int> preise = {1999, 4950, 999};', 'sort(preise.begin(), preise.end());', 'cout << preise.back() << "\\n";'],
            ['#include <algorithm>', '// in main', 'vector<int> preise = {1999, 4950, 999};', 'cout << *max_element(preise.begin(), preise.end()) << "\\n";'],
            ['vector<int> preise = {1999, 4950, 999};', 'int m = preise[0];', 'for (int p : preise) if (p > m) m = p;', 'cout << m << "\\n";']
          ], { a: 1, expect: '4950' }, 'Welche Variante verändert nichts und sortiert nicht unnötig?', 'max_element sagt direkt, was gesucht ist, und läuft einmal durch. Variante 1 sortiert den vector um, nur um einen Wert zu lesen. Variante 3 ist korrekt, baut aber nach, was max_element schon kann.')
        ]
      },

      /* ---------- 9. Klassen und Objekte ---------- */
      {
        concept: 'oop', standalone: true, domain: 'shop', stage: 3,
        title: 'Klassen und Objekte: aus Vektoren wird der Artikel',
        goal: 'Du definierst C++-Klassen mit private:/public:, Konstruktor und const-Methoden und legst Objekte direkt auf dem Stack ohne new an.',
        terms: ['Klasse', 'Objekt', 'Instanz', 'Attribut', 'Konstruktor'],
        parts: [
          A.text('Objekte ohne new – direkt auf dem Stack', 'Eine C++-**Klasse** teilt sich in `private:`- und `public:`-Abschnitte für **Attribute** und Methoden und endet zwingend mit einem **Semikolon (`};`)**. Anders als in Java brauchst du kein `new`: `Artikel maus("Funkmaus", 1999, 35);` legt die **Instanz** (das **Objekt**) direkt und blitzschnell auf dem Stack an.'),
          A.bild('Die Klasse ist der **Bauplan**, jedes Objekt ein nach diesem Plan gebautes Haus mit eigenen Bewohnern (eigenen Attributwerten), und der Konstruktor ist das Bauen selbst. In C++ kann ein Objekt ohne `new` entstehen: `Artikel maus("Funkmaus", 1999);` baut das Haus an Ort und Stelle auf dem Stack und reißt es am Ende des Blocks automatisch wieder ab. Das Abreißen erledigt der **Destruktor** `~Artikel()`.'),
          C([
            'class Artikel {',
            'private:§Standard in class: von außen nicht sichtbar.',
            '    string name;',
            '    long preisInCent;',
            '    int lager;',
            'public:',
            '    Artikel(string n, long p, int l) : name(n), preisInCent(p), lager(l) {}§Initialisierungsliste im Konstruktor.',
            '    bool istLieferbar() const { return lager > 0; }§const: diese Methode ändert das Objekt nicht.',
            '    long getPreisInCent() const { return preisInCent; }',
            '};§Semikolon am Klassenende nicht vergessen!',
            '// in main',
            'Artikel maus("Funkmaus", 1999, 35);§Kein new nötig!',
            'cout << maus.istLieferbar() << " " << maus.getPreisInCent() << "\\n";'
          ], 'Die Klasse Artikel in C++', { praxis: 'Initialisierungslisten (: name(n)) und const-Methoden sind das Markenzeichen von sauberem, schnellem C++-Code.' })
        ],
        quiz: [
          A.q('Was bedeutet `const` hinter der Klammer in `long getPreisInCent() const`?', ['Die Methode verspricht, keine Attribute des Objekts zu verändern', 'Die Methode gibt immer eine unveränderliche Zahl 0 zurück', 'Die Methode darf nur einmal im Programm aufgerufen werden', 'Die Methode ist privat und nur in der Klasse sichtbar'], 0, 'const-Methoden dürfen auch auf const-Referenzen (const Artikel &a) aufgerufen werden.')
        ],
        tasks: [
          A.fill('Ergänze das Pflichtzeichen am Ende jeder C++-Klassendefinition.', 'class Artikel {\n    int lager;\n}{{;}}', 'Anders als in Java oder C# endet class { ... } in C++ mit diesem Zeichen.')
        ]
      },

      /* ---------- 10. Kapselung ---------- */
      {
        id: 'kapselung', standalone: true, domain: 'shop', stage: 3,
        title: 'Kapselung: Lagerbestand und Passwort schützen',
        goal: 'Du kapselst Zustände mit private:-Abschnitten, prüfst Eingaben in Konstruktor und Methoden und liest Sichtbarkeiten im UML.',
        terms: ['Kapselung', ['Getter und Setter', 'Getter', 'Setter'], 'Sichtbarkeit'],
        parts: [
          A.text('private: als Standard', 'In einer C++-`class` ist alles vor dem ersten Label automatisch `private:`. Durch **Kapselung** über `private:` und fachliche Methoden wie `verkaufen()` stellst du sicher, dass kein Bestand negativ wird.'),
          A.bild('Kapselung ist ein **Geldautomat**: Der Tresor ist verschlossen, von außen gibt es nur Kartenschlitz und Tastatur. Weil niemand direkt ins Geldfach greift, kann der Automat jede Anfrage prüfen. In einer C++-`class` ist ohne Angabe alles hinter Schloss und Riegel (`private`), in einem `struct` steht alles offen. Getter, die nichts verändern, markiert man mit `const`: ein Sichtfenster, durch das man nur hineinschauen kann.'),
          C([
            'class Artikel {',
            'private:',
            '    int lager;',
            'public:',
            '    Artikel(int l) : lager(l < 0 ? 0 : l) {}',
            '    int getLager() const { return lager; }§Getter (const).',
            '    bool verkaufen(int menge) {§Geprüfte fachliche Methode statt offenem Setter.',
            '        if (menge <= 0 || menge > lager) return false;',
            '        lager -= menge;',
            '        return true;',
            '    }',
            '};',
            '// in main',
            'Artikel maus(35);',
            'cout << maus.verkaufen(50) << " " << maus.verkaufen(5) << " " << maus.getLager() << "\\n";'
          ], 'Gekapselter Artikel in C++', { praxis: 'Dieselbe Regel wie in Java, Python und C#: Kein Code außerhalb von Artikel kann lager direkt auf -15 setzen.' })
        ],
        quiz: [
          A.q('Welche Sichtbarkeit haben Attribute in einer C++-`class`, wenn kein `public:` davor steht?', ['private', 'public', 'protected', 'static'], 0, 'In class ist private der Standard (in struct wäre es public).')
        ],
        tasks: [
          A.bug('Lager: Bei Bestand 5 schlägt der Kauf von genau 5 Stück fehl.', 'cpp', [
            'class Artikel {',
            '    int lager;',
            'public:',
            '    Artikel(int l) : lager(l) {}',
            '    bool verkaufen(int m) {',
            '        if (m <= 0 || m >= lager) return false;',
            '        lager -= m; return true;',
            '    }',
            '    int getLager() const { return lager; }',
            '};',
            '// in main',
            'Artikel a(5);',
            'cout << a.verkaufen(6) << " " << a.verkaufen(5) << " " << a.getLager() << "\\n";'
          ], { line: 5, kind: 'logik', fixes: [
            'if (m <= 0 || m > lager) return false;',
            'if (m <= 0 || m < lager) return false;',
            'if (m < 0 || m >= lager) return false;',
            'if (m <= 0 && m > lager) return false;'
          ], expect: '0 1 0' }, 'Darf man genau den Restbestand kaufen?', '>= weist auch m == lager ab; richtig ist m > lager.')
        ]
      },

      /* ---------- 11. Vererbung, virtual & Polymorphie ---------- */
      {
        id: 'vererbung', standalone: true, domain: 'shop', stage: 3,
        title: 'Vererbung, Polymorphie und rein virtuelle Schnittstellen',
        goal: 'Du nutzt : public Oberklasse, virtual, override, den virtuellen Destruktor und rein virtuelle Methoden (= 0) als Schnittstelle in C++.',
        terms: ['Vererbung', ['Oberklasse und Unterklasse', 'Oberklasse', 'Unterklasse'], ['Überschreiben (Override)', 'Überschreiben'], 'Polymorphie', ['Schnittstelle (Interface)', 'Interface']],
        parts: [
          A.text('virtual ist Pflicht für Polymorphie', 'Bei **Vererbung** (`: public Oberklasse`) braucht **Polymorphie** in C++ drei Dinge: **`virtual`** in der Oberklasse, **`override`** beim **Überschreiben** in der Unterklasse und den Aufruf über eine **Referenz oder einen Zeiger** (`Artikel &` oder `Artikel *`). Ein **Interface** gibt es als abstrakte Klasse mit rein virtuellen Methoden (`= 0`) und virtuellem Destruktor.'),
          A.bild('Vererbung beantwortet die Frage **„ist ein?“**: Ein Elektroauto ist ein Auto, hat alles, was ein Auto hat, und macht manches anders, es lädt statt zu tanken. Ein Auto **hat** einen Motor, ist aber keiner: Das ist keine Vererbung, sondern eine Beziehung. `class Lizenz : public Artikel`: Eine Lizenz ist ein Artikel. Damit beim Aufruf über einen Zeiger oder eine Referenz auf `Artikel` die Version der Unterklasse läuft, muss die Methode in der Oberklasse `virtual` sein. Ohne `virtual` entscheidet der Typ des Zeigers, nicht das echte Objekt.'),
          C([
            'class Zahlungsmethode {§Abstrakte Klasse als Interface in C++.',
            'public:',
            '    virtual long gebuehrInCent(long betrag) const = 0;§= 0: rein virtuell (muss überschrieben werden).',
            '    virtual ~Zahlungsmethode() = default;§Virtueller Destruktor: Pflicht bei Polymorphie!',
            '};',
            'class PayPal : public Zahlungsmethode {',
            'public:',
            '    long gebuehrInCent(long b) const override { return b * 249 / 10000 + 35; }',
            '};',
            'class Rechnung : public Zahlungsmethode {',
            'public:',
            '    long gebuehrInCent(long b) const override { return 0; }',
            '};',
            '// in main',
            'PayPal pp; Rechnung r;',
            'const Zahlungsmethode &z1 = pp; const Zahlungsmethode &z2 = r;',
            'cout << z1.gebuehrInCent(10000) << " " << z2.gebuehrInCent(10000) << "\\n";'
          ], 'Rein virtuelles Interface und Polymorphie in C++', { praxis: 'Ohne virtual ruft C++ aus Geschwindigkeitsgründen immer die Methode des Variablentyps auf – Polymorphie schaltest du in C++ bewusst mit virtual ein.' })
        ],
        quiz: [
          A.q('Was bedeutet `= 0` am Ende einer virtuellen Methode (`virtual long gebuehr() = 0;`)?', ['Rein virtuell: abstrakte Vorgabe ohne Rumpf (Interface)', 'Die Methode gibt immer 0 zurück', 'Die Methode darf nicht überschrieben werden', 'Die Methode wird zur Laufzeit gelöscht'], 0, 'Eine Klasse mit mindestens einer = 0-Methode ist abstrakt und dient als Interface.'),
          A.q('Warum braucht eine polymorphe Basisklasse in C++ einen `virtual` Destruktor?', ['Damit beim Löschen über Basiszeiger die Unterklasse aufgeräumt wird', 'Damit Objekte ohne eigenen Konstruktor direkt erzeugt werden können', 'Damit die Unterklasse kein override an Methoden mehr schreiben muss', 'Damit das Objekt beim Verlassen der Funktion auf dem Stack bleibt'], 0, 'Ohne virtuellen Destruktor entsteht beim Löschen über Basiszeiger undefiniertes Verhalten.')
        ],
        tasks: [
          A.fill('Leite `DigitalArtikel` öffentlich von `Artikel` ab.', 'class DigitalArtikel : {{public}} Artikel { };', 'Sichtbarkeit bei normaler C++-Vererbung.')
        ]
      },

      /* ---------- 12. Exceptions ---------- */
      {
        concept: 'err', standalone: true, domain: 'shop', stage: 3,
        title: 'Exceptions: Fehler abfangen statt abstürzen',
        goal: 'Du fängst Exceptions mit try und catch (const exception &e) ab, wirfst eigene Fehler mit throw runtime_error und liest e.what().',
        terms: [['Ausnahme (Exception)', 'Exception'], 'Laufzeitfehler'],
        parts: [
          A.text('Immer per const-Referenz fangen', 'Anders als C kennt C++ `try`, `catch` und `throw` (aus `<stdexcept>`), um einen **Laufzeitfehler** wie ungültige Texteingaben bei `stoi` sauber abzufangen. Fange Exceptions immer als **`const`-Referenz** (`catch (const exception &e)`), um unnötiges Kopieren zu vermeiden. Die Beschreibung liefert `e.what()`.'),
          A.bild('Eine Exception ist ein **Feuermelder**: Wo etwas schiefgeht, wird Alarm ausgelöst, und der Alarm wandert die Aufrufkette hinauf, bis jemand zuständig ist. Findet sich niemand, stürzt das Programm ab. C++ hat den Feuermelder wieder: `throw`, `try` und `catch`. Gefangen wird mit `const std::exception& e`, also per Referenz, damit die genaue Meldung der Unterklasse erhalten bleibt. Wer per Wert fängt, kopiert nur den allgemeinen Teil.'),
          C([
            '#include <stdexcept>',
            'try {',
            '    int menge = stoi("zwei");§Wirft invalid_argument.',
            '    cout << menge << "\\n";',
            '} catch (const invalid_argument &e) {',
            '    cout << "Ungueltige Menge\\n";',
            '} catch (const exception &e) {',
            '    cout << "Fehler: " << e.what() << "\\n";',
            '}'
          ], 'try und catch in C++', { praxis: 'C++ hat kein finally – stattdessen räumt RAII (Destruktoren, unique_ptr, vector) am Blockende automatisch auf, selbst wenn eine Exception fliegt!' })
        ],
        quiz: [
          A.q('Warum gibt es in C++ kein `finally` wie in Java oder C#?', ['Weil Destruktoren (RAII) am Blockende automatisch aufräumen', 'Weil Exceptions in C++ das Programm immer sofort beenden', 'Weil catch in C++ automatisch doppelt ausgeführt wird', 'Weil C++ gar keine try-Blöcke unterstützt'], 0, 'RAII (Resource Acquisition Is Initialization) schließt Dateien und Speicher deterministisch am Blockende.')
        ],
        tasks: [
          A.fill('Wirf in C++ eine eigene Ausnahme bei leerem Lager.', 'if (menge > lager) {{throw}} runtime_error("Zu wenig auf Lager");', 'Schlüsselwort zum Auslösen einer Exception.')
        ]
      },

      /* ---------- 13. Architektur ---------- */
      {
        id: 'architektur', standalone: true, domain: 'shop', stage: 4,
        title: 'Zusammenhänge: Warenkorb, Position, Artikel und RabattRechner',
        goal: 'Du liest das 4-Klassen-Shop-Modell in C++ und erkennst Komposition (vector<Position>), Assoziation und Single Responsibility.',
        terms: ['Klassendiagramm', 'Komposition', 'Assoziation', 'Single Responsibility'],
        parts: [
          A.text('Vier Klassen, eine Bestellung', 'Exakt dasselbe 4-Klassen-Shop-Modell wie in Java, Python, JavaScript und C# – hier in modernem C++ mit `vector<Position>` (**Komposition**) und `const Artikel *` (**Assoziation**).'),
          A.bild('Mehrere Klassen arbeiten zusammen wie eine **Kfz-Werkstatt**: Der Serviceberater nimmt den Auftrag an, der Mechaniker repariert, das Lager liefert Teile. Jeder hat genau eine Aufgabe und spricht die anderen nur über klare Übergaben an. Im Shop sind das Warenkorb, Position, Artikel und RabattRechner. In C++ trennt man Aushang und Werkstatt: Die Header-Datei (`.h`) zeigt, was eine Klasse anbietet, die `.cpp`-Datei enthält, wie sie es macht. Wer die Klasse nutzt, braucht nur den Aushang.'),
          A.uml('klasse Warenkorb\n  - positionen: vector<Position>\n  + hinzufuegen(a: Artikel, menge: int): void\n  + summeInCent(): long\nklasse Position\n  - menge: int\n  + betragInCent(): long\nklasse Artikel\n  - name: string\n  - preisInCent: long\n  + getPreisInCent(): long\nklasse RabattRechner\n  + rabattInCent(summeInCent: long): long\nWarenkorb "1" *-- "*" Position : enthält\nPosition "*" --> "1" Artikel', 'Das Shop-Klassendiagramm'),
          C([
            'class Artikel {',
            '    string name; long preis;',
            'public:',
            '    Artikel(string n, long p) : name(n), preis(p) {}',
            '    long getPreis() const { return preis; }',
            '};',
            'class Position {',
            '    const Artikel *artikel; int menge;§Assoziation (* --> 1).',
            'public:',
            '    Position(const Artikel *a, int m) : artikel(a), menge(m) {}',
            '    long betrag() const { return artikel->getPreis() * menge; }',
            '};',
            'class Warenkorb {',
            '    vector<Position> positionen;§Komposition (1 *-- *): lebt im Warenkorb.',
            'public:',
            '    void hinzufuegen(const Artikel &a, int m) { positionen.push_back(Position(&a, m)); }',
            '    long summe() const { long s = 0; for (const auto &p : positionen) s += p.betrag(); return s; }',
            '};',
            '// in main',
            'Artikel maus("Funkmaus", 1999), monitor("Monitor", 22900);',
            'Warenkorb korb; korb.hinzufuegen(maus, 2); korb.hinzufuegen(monitor, 1);',
            'long s = korb.summe(); long r = s >= 10000 ? s * 10 / 100 : 0;',
            'cout << "Zu zahlen: " << (s - r) << " Cent\\n";'
          ], 'Das 4-Klassen-Modell in C++', { praxis: 'Dank vector<Position> auf dem Stack wird beim Verlassen von main alles ohne ein einziges delete sauber abgeräumt.' })
        ],
        quiz: [
          A.q('Warum nutzt `Warenkorb` ein `vector<Position>` statt eines rohen `new Position[]`?', ['vector verwaltet seinen Speicher automatisch ohne Speicherlecks', 'vector kann nur genau zwei Positionen speichern', 'new ist in C++ für Klassen verboten', 'vector sortiert alle Positionen automatisch nach Preis'], 0, 'Standardcontainer wie vector sind sicherer und genauso schnell wie rohe Arrays.')
        ],
        tasks: [
          A.fill('Hänge in `Warenkorb` eine neue Position ans Ende des Vektors an.', 'positionen.{{push_back}}(Position(&a, m));', 'Die vector-Methode zum Anhängen ans Ende.')
        ]
      },

      /* ---------- 14. Clean Code ---------- */
      {
        id: 'clean', standalone: true, domain: 'shop', stage: 4,
        title: 'Clean Code in C++: lesbar und speichersicher',
        goal: 'Du erkennst unsauberen C++-Code und wählst sauberes Refactoring (Guard Clauses, Konstanten, DRY, const-Referenzen).',
        terms: ['Clean Code', 'Magic Number', 'Guard Clause', 'DRY', 'Refactoring'],
        parts: [
          A.text('Sauberes, modernes C++', 'Neben den allgemeinen **Clean Code**-Regeln (sprechende Namen, keine **Magic Numbers**, **Guard Clauses**, **DRY**) gilt in C++: kein rohes `new`/`delete`, immer `const &` bei großen Parametern und `vector` statt C-Arrays.'),
          C([
            'string pruefe(int menge, int lager, bool bezahlt) {',
            '    if (menge <= 0) return "ungueltig";§Guard Clauses statt tiefer if-Treppe.',
            '    if (menge > lager) return "zu wenig";',
            '    if (!bezahlt) return "warten";',
            '    return "versenden";',
            '}',
            '// in main',
            'cout << pruefe(2, 5, true) << "\\n";'
          ], 'Guard Clauses in C++', { praxis: 'Lesbarer Code reduziert in C++ nicht nur Denkfehler, sondern auch gefährliche Speicherfehler.' })
        ],
        quiz: [
          A.q('Was ändert sich bei einem echten Refactoring?', ['Nur die innere Struktur, niemals das Verhalten', 'Sowohl die innere Struktur als auch die Ausgabe', 'Nur die gewählten Compiler-Flags beim Bauen', 'Alle berechneten Preise werden neu gerundet'], 0, 'Refactoring verbessert Wartbarkeit bei identischem Ergebnis.')
        ],
        tasks: [
          A.choose('Beide Varianten rechnen die Versandkosten gleich. Welche folgt DRY?', 'cpp', [
            ['cout << (3000 >= 5000 ? 0 : 495) << "\\n";', 'cout << (7200 >= 5000 ? 0 : 495) << "\\n";'],
            ['long versand(long w) { return w >= 5000 ? 0 : 495; }', '// in main', 'cout << versand(3000) << "\\n";', 'cout << versand(7200) << "\\n";']
          ], { a: 1, expect: '495\n0' }, 'Welche Variante hat die Versandregel an genau einer Stelle?', 'Mit der Funktion versand() steht die Regel genau einmal im Code.')
        ]
      },

      /* ---------- 15. Bug-Arena ---------- */
      {
        id: 'bugs', standalone: true, domain: 'shop', stage: 4,
        title: 'Bug-Arena: typische C++-Fehler finden und beheben',
        goal: 'Du findest klassische C++-Bugs (Off-by-one, fehlendes break, Rabatt-Klammerung) und wählst den kleinsten richtigen Fix.',
        terms: ['Syntaxfehler', 'Laufzeitfehler', 'Logikfehler', 'Off-by-one-Fehler', 'Debugging'],
        parts: [
          A.text('Fehlersuche wie in der Prüfung', 'Trenne beim **Debugging** in C++ sauber zwischen **Syntaxfehler**, **Laufzeitfehler** (z. B. `out_of_range`) und **Logikfehler** – achte besonders auf **Off-by-one-Fehler** (weil `vec[i]` nicht prüft), fehlende `break` im `switch` und Operator-Priorität.')
        ],
        quiz: [
          A.q('Welcher Fehler tritt auf, wenn ein Programm durchläuft, aber 4445 statt 4045 Cent berechnet?', ['Logikfehler', 'Syntaxfehler', 'Laufzeitfehler', 'Linkerfehler'], 0, 'Kein Abbruch, aber falsches Ergebnis = Logikfehler.')
        ],
        tasks: [
          A.bug('Kasse: 10 % Rabatt auf Ware + Versand soll 4045 Cent ergeben, nicht 4445.', 'cpp', [
            'int preis = 4000;',
            'int versand = 495;',
            'int gesamt = preis + versand * 90 / 100;',
            'cout << gesamt << "\\n";'
          ], { line: 2, kind: 'logik', fixes: [
            'int gesamt = (preis + versand) * 90 / 100;',
            'int gesamt = preis + (versand * 90) / 100;',
            'int gesamt = (preis + versand) * 10 / 100;',
            'int gesamt = preis * 90 / 100 + versand;'
          ], expect: '4045' }, 'Worauf wirkt * 90 / 100 ohne Klammern?', 'Erst (preis + versand) addieren, dann 90 % nehmen.')
        ]
      },

      /* ---------- 16. Vertiefung: Smart Pointer & Algorithmen ---------- */
      {
        id: 'adv', standalone: true, domain: 'tickets', stage: 4,
        title: 'Vertiefung: Smart Pointer (unique_ptr) und Algorithmen mit Lambdas',
        goal: 'Du vermeidest Speicherlecks mit unique_ptr (RAII) und nutzt Standard-Algorithmen wie sort und count_if mit Lambdas am Ticketsystem.',
        terms: ['Lambda'],
        parts: [
          A.text('unique_ptr statt new und delete', 'Rohes `new` und `delete` sind in modernem C++ veraltet, weil vergessene `delete`s Speicherlecks erzeugen. **`std::unique_ptr`** gibt das Objekt am Blockende **automatisch** frei (RAII).'),
          A.bild('`unique_ptr` ist ein **Mietvertrag mit automatischer Kündigung**: Genau einer hält den Schlüssel, und verlässt er den Block, wird die Wohnung von selbst zurückgegeben. Kopieren lässt sich der Schlüssel nicht, weitergeben nur mit `std::move`: Dann wechselt er den Besitzer.'),
          C([
            '#include <memory>',
            '{',
            '    auto t = make_unique<string>("Server nicht erreichbar");§Erzeugt das Objekt sicher im unique_ptr.',
            '    cout << *t << "\\n";',
            '}§Am Blockende wird der Speicher automatisch freigegeben – kein delete nötig!'
          ], 'Speichersicherheit mit unique_ptr', { noRun: true, praxis: 'In modernem C++ (ab C++14) gilt die Regel: kein rohes new/delete im Anwendungscode – immer Objekte direkt oder unique_ptr.' }),
          C([
            '#include <algorithm>',
            'vector<int> prios = {3, 1, 4, 2, 1};',
            'sort(prios.begin(), prios.end());§Sortiert aufsteigend: 1, 1, 2, 3, 4.',
            'int kritisch = count_if(prios.begin(), prios.end(), [](int p) { return p == 1; });§Lambda [](int p) zählt alle Prio-1-Tickets.',
            'cout << "Wichtigste: " << prios[0] << ", Kritisch: " << kritisch << "\\n";'
          ], 'sort und count_if mit Lambda im Ticketsystem', { praxis: 'Die STL-Algorithmen (<algorithm>) sind hochoptimiert und funktionieren auf allen Containern – genau wie LINQ in C# oder Streams in Java.' })
        ],
        quiz: [
          A.q('Welches Problem löst `std::unique_ptr` in modernem C++?', ['Er gibt dynamischen Speicher am Blockende automatisch frei', 'Er kopiert jedes Objekt automatisch in zwei Threads', 'Er ersetzt alle for-Schleifen durch Rekursion', 'Er verhindert Syntaxfehler beim Kompilieren'], 0, 'RAII: Kein vergessenes delete, kein Speicherleck.'),
          A.q('Wofür steht `[](int p) { return p == 1; }` in C++?', ['Ein Lambda (kurze namenlose Funktion)', 'Ein Array mit einem Element', 'Eine Klassendefinition ohne Namen', 'Eine Präprozessor-Anweisung'], 0, 'Die eckigen Klammern [] leiten in C++ ein Lambda ein.')
        ],
        tasks: [
          A.fill('Erzeuge einen sicheren Smart Pointer für ein `Ticket` ohne rohes `new`.', 'auto t = {{make_unique}}<Ticket>(502);', 'Hilfsfunktion aus <memory> für unique_ptr.')
        ]
      }
    ]
  });
})();
