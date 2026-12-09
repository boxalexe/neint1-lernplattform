/* Kurs: C# – 16 Module nach dem Java-/Python-Muster (Onlineshop, Login, Ticketsystem) */
(function () {
  'use strict';
  const A = window.Academy, C = (lines, h, o) => A.code('csharp', lines, h, o);
  const PP = (prompt, code, ans, hint, expl) => Object.assign(A.predict(prompt, code, ans, hint, expl), { lang: 'csharp' });
  A.moved['csharp-ops'] = 'csharp-vars'; // „Rechnen und Vergleichen“ ist in Modul 2 und 3 aufgegangen

  A.track({
    id: 'csharp', title: 'C#', tag: 'C#',
    desc: 'Die moderne Sprache der .NET-Welt am durchgehenden Onlineshop-Projekt: von Console.WriteLine, Datentypen und Methoden über List<T>, Properties, Interfaces und Architektur bis zu Clean Code, Bug-Arena und LINQ.',
    intro: 'C# (gesprochen „C Sharp“) ist streng typisiert und objektorientiert wie Java, aber oft kompakter: Properties, String-Interpolation mit `$`, `switch`-Ausdrücke und LINQ sparen viel Schreibarbeit. Wie in Java, Python und JavaScript zieht sich ein **Onlineshop für IT-Zubehör** als roter Faden durch alle 16 Module – ergänzt um **Benutzerverwaltung** und **IT-Ticketsystem**.\n\nZum Ausprobieren auf deinem Rechner brauchst du das **.NET SDK** (dotnet.microsoft.com): `dotnet new console -o ShopDemo` anlegen und mit `dotnet run` starten. Seit C# 9 erlaubt `Program.cs` Top-Level-Statements direkt ohne Klasse drumherum.',
    lessons: [
      /* ---------- 1. Erstes Programm ---------- */
      {
        concept: 'hello', standalone: true, domain: 'shop', stage: 1,
        title: 'Das erste Programm: eine Bestellbestätigung',
        goal: 'Du gibst Text mit Console.WriteLine und Console.Write aus, kennst Top-Level-Statements gegen die klassische Main-Methode und weißt, wie C# mit dem .NET SDK übersetzt und gestartet wird.',
        terms: ['Quellcode', 'Compiler', 'Syntaxfehler'],
        parts: [
          A.text('Der rote Faden dieses Kurses', 'Durch alle 16 Module wächst derselbe Onlineshop wie in Java, Python und JavaScript: Heute druckt er eine Bestellbestätigung, danach speichert er Preise in Cent, berechnet Versandkosten und Rabatte, durchsucht Ticketlisten und wird schließlich zum sauberen 4-Klassen-Modell ausgebaut.'),
          C([
            '// Bestellbestätigung für den Onlineshop§Ein Kommentar: alles hinter // ignoriert der Compiler.',
            'Console.WriteLine("Vielen Dank für deine Bestellung!");§Gibt die Zeile aus und macht danach einen Zeilenumbruch. Jede Anweisung endet mit ;.',
            'Console.WriteLine("Bestellnummer: 10427");',
            'Console.Write("Versand: ");§Write macht KEINEN Zeilenumbruch – die nächste Ausgabe folgt in derselben Zeile.',
            'Console.WriteLine("kostenlos");§Erscheint direkt hinter „Versand: “.'
          ], 'Die Bestellbestätigung (Top-Level-Statements)', { praxis: 'Konsolenprogramme in C# werden für Import-Tools, Schnittstellen-Skripte und Server-Dienste im .NET-Ökosystem eingesetzt.' }),
          C([
            'using System;§Macht Console ohne Vorsatz nutzbar (in neuen .NET-Projekten meist automatisch aktiv).',
            'class Programm {§Klassische Form, wie sie in älteren Projekten und vielen Prüfungen steht.',
            '    static void Main() {§Einstiegspunkt des Programms.',
            '        Console.WriteLine("Bestellung 10427 bestätigt");',
            '    }',
            '}'
          ], 'Die klassische Form mit Main', { praxis: 'In IHK-Prüfungen und älteren Firmenprojekten begegnest du oft der klassischen Form mit class und static void Main().' }),
          A.text('Vom Quellcode zum laufenden Programm', 'C# ist eine **kompilierte** Sprache: Der **Compiler** prüft deinen **Quellcode** (`.cs`) vor dem Start komplett auf **Syntaxfehler** und Typfehler und erzeugt Zwischencode (IL), den die .NET-Laufzeitumgebung (CLR) ausführt – ganz ähnlich wie Bytecode und JVM bei Java.'),
          A.table(['', 'C#', 'Java', 'Python'], [
            ['Ausgabe mit Umbruch', '`Console.WriteLine("Hallo");`', '`System.out.println("Hallo");`', '`print("Hallo")`'],
            ['Ohne Umbruch', '`Console.Write("Hallo");`', '`System.out.print("Hallo");`', '`print("Hallo", end="")`'],
            ['Methodennamen', '`PascalCase` (`WriteLine`)', '`camelCase` (`println`)', '`snake_case` (`print`)']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java, Modul 1](/code-lernen/kurs/java/hello/) und [Python, Modul 1](/code-lernen/kurs/python/hello/).')
        ],
        tips: [
          A.warn('C# unterscheidet Groß- und Kleinschreibung: `Console.WriteLine`, niemals `console.writeline`. Methodennamen beginnen in C# groß (**PascalCase**).')
        ],
        quiz: [
          A.q('Welche Anweisung gibt Text mit anschließendem Zeilenumbruch aus?', ['Console.WriteLine()', 'Console.Write()', 'System.out.println()', 'console.log()'], 0, 'WriteLine macht einen Zeilenumbruch, Write bleibt in derselben Zeile.'),
          A.q('Was passiert bei einem fehlenden Semikolon in Zeile 4?', ['Der Compiler meldet einen Syntaxfehler, das Programm startet nicht', 'Zeilen 1 bis 3 laufen normal, dann bricht Zeile 4 ab', 'Der Compiler ergänzt das Semikolon automatisch still', 'Nur Zeile 4 wird beim Ausführen übersprungen'], 0, 'C# kompiliert vor dem Start; Syntaxfehler verhindern die Ausführung.'),
          A.q('Wie schreibt man Methodennamen nach C#-Konvention?', ['Groß am Anfang (PascalCase, z. B. WriteLine)', 'Klein am Anfang (camelCase, z. B. writeLine)', 'Klein mit Unterstrich (snake_case, z. B. write_line)', 'Immer komplett in Großbuchstaben'], 0, 'C# nutzt PascalCase für Methoden und Properties.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['Console.WriteLine("Bestellung 10427");', 'Console.Write("Versand: ");', 'Console.WriteLine("frei");'], 'Bestellung 10427\nVersand: frei', 'Write macht keinen Zeilenumbruch, WriteLine schon.', 'Nach „Bestellung 10427“ folgt ein Umbruch; „Versand: “ und „frei“ stehen in einer Zeile.'),
          A.fill('Gib eine Zeile mit Zeilenumbruch in C# aus.', 'Console.{{WriteLine}}("Lieferung in 2 Werktagen");', 'Methode von Console mit Zeilenumbruch (PascalCase).'),
          A.bug('Shop: Der Compiler bricht mit einem Syntaxfehler ab.', 'csharp', [
            'Console.WriteLine("Vielen Dank!");',
            'Console.WriteLine("Bestellnummer: 10427")',
            'Console.WriteLine("Versand: kostenlos");'
          ], { line: 1, kind: 'syntax', fixes: [
            'Console.WriteLine("Bestellnummer: 10427");',
            'Console.WriteLine("Bestellnummer: 10427"):',
            'console.WriteLine("Bestellnummer: 10427");',
            'Console.Write("Bestellnummer: 10427")'
          ], expect: 'Vielen Dank!\nBestellnummer: 10427\nVersand: kostenlos' }, 'Womit muss jede Anweisung in C# enden?', 'In Zeile 2 fehlt das Semikolon am Zeilenende.')
        ]
      },

      /* ---------- 2. Variablen, Datentypen, Rechnen ---------- */
      {
        concept: 'vars', standalone: true, domain: 'shop', stage: 1,
        title: 'Variablen, Datentypen und Umwandlung: Preise, Mengen, Eingaben',
        goal: 'Du wählst passende C#-Datentypen (int, long, decimal, string, bool), rechnest sicher mit Ganzzahl-Division und Modulo, nutzt $-Interpolation und wandelst Eingaben sicher mit int.TryParse um.',
        terms: ['Variable', 'Datentyp', 'Konstante', 'Modulo', ['Parsen', 'parsen'], ['Cast (Typumwandlung)', 'Cast']],
        parts: [
          A.text('Feste Datentypen und exaktes Geld', 'Jede **Variable** hat in C# einen festen **Datentyp**. Geldbeträge speicherst du entweder als ganze Zahl in Cent (`long` oder `int`) – oder mit C#s eigenem Dezimaltyp `decimal` (`19.99m`), der im Gegensatz zu `double` exakt im Zehnersystem rechnet. Mit `const` legst du eine unveränderliche **Konstante** fest.'),
          A.bild('Eine Variable ist ein **beschriftetes Fach**: Das Etikett ist der Name, der Inhalt der Wert, und ein neuer Wert verdrängt den alten. In C# trägt jedes Fach ein **festes Format** (`int`, `decimal`, `string`). `var` heißt nur, dass der Compiler das Format am ersten Inhalt abliest. Danach steht es genauso fest: Aus `var menge = 2` wird nie ein Text.'),
          C([
            'string artikel = "Funkmaus";§Text (string klein geschrieben).',
            'long preisInCent = 1999;§Ganze Zahl in Cent – exakt wie in Java und Python.',
            'int menge = 2;',
            'bool lieferbar = true;§Wahrheitswert: true oder false.',
            'const long VersandInCent = 495;§Konstante: darf nicht mehr geändert werden.',
            'menge = menge + 1;§Erst rechts rechnen, dann speichern: 3.',
            'long summeInCent = preisInCent * menge;',
            'Console.WriteLine($"{menge} x {artikel}: {summeInCent} Cent");§$-Interpolation setzt Variablen direkt in {} ein.'
          ], 'Ein Artikel in C#-Variablen', { praxis: '$-Interpolation ist das C#-Gegenstück zu Pythons f-Strings und JavaScripts Backticks – sauber, kurz und direkt vom Compiler geprüft.' }),
          C([
            'long summeInCent = 3998;',
            'long euro = summeInCent / 100;§Ganzzahl-Division: 3998 / 100 ergibt 39 (Rest abgeschnitten).',
            'long cent = summeInCent % 100;§Modulo (%): Rest der Division ist 98.',
            'Console.WriteLine($"{euro},{cent:D2} Euro");§D2 formatiert zweistellig (z. B. 05 statt 5).',
            'double schnitt = (double)17 / 4;§Expliziter Cast auf double: 4.25 statt ganzzahlig 4.',
            'bool gleich = ("admin" == "ad" + "min");§Wichtig: In C# vergleicht == bei string den INHALT (True)!'
          ], 'Ganzzahl-Division, Modulo, Cast und String-Vergleich', { praxis: 'Anders als in Java darfst du Strings in C# direkt mit == vergleichen – C# prüft dabei den Textinhalt, nicht die Objektadresse.' }),
          C([
            'string eingabe = "3";§Console.ReadLine() liefert immer Text (string).',
            'int menge = int.Parse(eingabe);§Parsen: wirft bei "drei" eine FormatException.',
            'bool ok = int.TryParse("drei", out int sicher);§TryParse stürzt nie ab: liefert false und sicher = 0.',
            'Console.WriteLine($"{menge} {ok} {sicher}");'
          ], 'Eingaben sicher parsen mit int.TryParse', { praxis: 'int.TryParse ist die C#-Standardlösung für Benutzereingaben: keine Exception bei Tippfehlern, stattdessen ein sauberer bool.' }),
          A.table(['Datentyp', 'Größe', 'Wertebereich'], [
            ['`sbyte`', '8 Bit mit Vorzeichen', '−128 bis 127'],
            ['`byte`', '8 Bit ohne Vorzeichen', '0 bis 255'],
            ['`short`', '16 Bit mit Vorzeichen', '−32.768 bis 32.767'],
            ['`ushort`', '16 Bit ohne Vorzeichen', '0 bis 65.535'],
            ['`int`', '32 Bit mit Vorzeichen', '−2.147.483.648 bis 2.147.483.647'],
            ['`uint`', '32 Bit ohne Vorzeichen', '0 bis 4.294.967.295'],
            ['`long`', '64 Bit mit Vorzeichen', 'etwa ±9,2 Trillionen']
          ], 'Ganzzahltypen (IHK-Prüfungsanlage)', 'In Prüfungsaufgaben steht diese Tabelle oft in der Anlage: Prozentwerte (0–100) passen in `byte`, große Cent-Summen in `long`.'),
          A.table(['C#', 'Java', 'Python'], [
            ['`$"Summe: {s} Cent"`', '`"Summe: " + s + " Cent"`', '`f"Summe: {s} Cent"`'],
            ['`int.TryParse(s, out int n)`', '`Integer.parseInt(s)` + `try/catch`', '`int(s)` + `try/except`'],
            ['`a == b` (bei `string`: Inhalt!)', '`a.equals(b)`', '`a == b`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java, Modul 2](/code-lernen/kurs/java/vars/) und [Python, Modul 2](/code-lernen/kurs/python/vars/).')
        ],
        tips: [
          A.warn('`7 / 2` ergibt bei zwei `int` in C# **3**, nicht 3,5! Für eine Kommazahl braucht mindestens eine Seite ein `(double)` oder `2.0`.')
        ],
        quiz: [
          A.q('Was ergibt `17 / 5` und `17 % 5` bei `int`-Zahlen in C#?', ['3 und 2', '3,4 und 2', '2 und 3', '3 und 0,4'], 0, 'Zwei int teilen ganzzahlig (3), % liefert den Rest (2).'),
          A.q('Was unterscheidet `int.TryParse` von `int.Parse` bei ungültiger Eingabe `"zwei"`?', ['TryParse liefert false ohne Absturz, Parse wirft eine FormatException', 'Parse liefert 0 ohne Absturz, TryParse wirft eine FormatException', 'Beide werfen eine FormatException, TryParse ist nur kürzer', 'TryParse wandelt das Wort "zwei" automatisch in die Zahl 2 um'], 0, 'TryParse ist ideal für Formulareingaben, weil kein try/catch nötig ist.'),
          A.q('Was prüft `a == b` bei zwei `string`-Variablen in C#?', ['Den Textinhalt beider Strings', 'Ausschließlich die Speicheradresse im Heap', 'Nur die Länge beider Strings', 'Es löst in C# einen Compilerfehler aus'], 0, 'Im Gegensatz zu Java vergleicht == bei string in C# den Inhalt.'),
          A.q('Welcher Datentyp speichert Prozentwerte (0–100) am speichersparsamsten?', ['byte (8 Bit)', 'int (32 Bit)', 'long (64 Bit)', 'double (64 Bit)'], 0, 'byte braucht nur 1 Byte und deckt 0 bis 255 ab.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['int summe = 22905;', 'Console.WriteLine($"{summe / 100} {summe % 100}");'], '229 5', 'Ganzzahl-Division liefert Euro, % liefert Cent.', '22905 / 100 = 229, Rest 5.'),
          A.fill('Wandle den Text `eingabe` absturzsicher in eine Ganzzahl um.', 'bool ok = int.{{TryParse}}(eingabe, out int menge);', 'Die absturzsichere Variante von Parse.'),
          A.bug('Produktbewertung: Bei 17 Sternen aus 4 Bewertungen zeigt C# 4 statt 4.25.', 'csharp', [
            'int summe = 17;',
            'int anzahl = 4;',
            'double schnitt = summe / anzahl;',
            'Console.WriteLine(schnitt);'
          ], { line: 2, kind: 'logik', fixes: [
            'double schnitt = (double)summe / anzahl;',
            'double schnitt = (double)(summe / anzahl);',
            'int schnitt = summe / anzahl;',
            'double schnitt = summe % anzahl;'
          ], expect: '4.25' }, 'Wann wird in Zeile 3 geteilt, und welchen Typ haben beide Operanden?', 'Zwei int teilen ganzzahlig zu 4. Erst der Cast (double) vor summe erzwingt eine Fließkommadivision.')
        ]
      },

      /* ---------- 3. Verzweigungen ---------- */
      {
        concept: 'cond', standalone: true, domain: 'shop', stage: 1,
        title: 'Verzweigungen: Versandkosten, Altersfreigabe, Login-Sperre',
        goal: 'Du triffst Entscheidungen mit if/else if/else, modernem switch-Ausdruck und Bedingungsoperator, verknüpfst Bedingungen mit &&, || und ! und prüfst Grenzwerte sicher.',
        terms: ['Verzweigung', 'Bedingung', 'Grenzwert', 'Bedingungsoperator', 'Wahrheitstabelle'],
        parts: [
          A.text('Entscheidungen im Shop und Service-Desk', 'Wie in Java prüft jede **Verzweigung** mit `if` eine **Bedingung** in runden Klammern. C# verlangt dabei zwingend einen echten `bool` – ein versehentliches `if (x = 5)` fängt der Compiler sofort ab. Besonders elegant ist der moderne **`switch`-Ausdruck**, der direkt einen Wert zurückliefert.'),
          A.bild('Eine Verzweigung ist eine **Weiche im Paketzentrum**: Jedes Paket wird geprüft und fährt auf genau einem Band weiter. Bei mehreren Bedingungen biegt es an der ersten passenden Weiche ab, die Weichen dahinter sieht es nicht mehr. Wie in Java muss die Prüfung an der Weiche ein `bool` liefern. Für viele feste Ziele gibt es `switch`: ein Verteilerkreuz statt vieler Weichen hintereinander.'),
          C([
            'const long VersandfreiAb = 5000;',
            'long warenwert = 4790;',
            'bool istPrime = false;',
            'long versand = (warenwert >= VersandfreiAb || istPrime) ? 0 : 495;§Bedingungsoperator ? : mit ODER (||).',
            'Console.WriteLine($"Versand: {versand} Cent");'
          ], 'Versandkosten mit Bedingungsoperator', { praxis: 'Ab 50 Euro oder mit Prime-Status entfallen die Versandkosten – exakt am Grenzwert 5000 gilt >=.' }),
          C([
            'int fehlversuche = 3;',
            'bool passwortRichtig = true;',
            'if (fehlversuche >= 3) {§Sperre immer zuerst prüfen!',
            '    Console.WriteLine("Konto gesperrt");',
            '} else if (passwortRichtig) {',
            '    Console.WriteLine("Willkommen");',
            '} else {',
            '    Console.WriteLine("Passwort falsch");',
            '}'
          ], 'Login mit Sperre', { praxis: 'Dieselbe Reihenfolge wie in Java, Python und JavaScript: Ein gesperrtes Konto bleibt auch bei richtigem Passwort zu.' }),
          C([
            'int prio = 2;',
            'string reaktion = prio switch {§switch-Ausdruck: kein break nötig, kein Fall-through-Bug möglich!',
            '    1 => "sofort",',
            '    2 => "4 Stunden",',
            '    3 => "1 Tag",',
            '    _ => "1 Woche"§Unterstrich (_) fängt alle übrigen Fälle auf (wie default).',
            '};',
            'Console.WriteLine($"Priorität {prio}: {reaktion}");'
          ], 'Moderner switch-Ausdruck im Ticketsystem', { praxis: 'Der switch-Ausdruck ist eine Stärke von C#: kompakt, garantiert ohne vergessenes break und direkt prüfbar.' }),
          C(['int x = 7;§Erster Durchgang: ein Wert über der Grenze.', 'if (x > 5)§7 > 5 ist **true**: Der if-Zweig läuft.', '    Console.WriteLine($"{x} > 5 ist true: if-Zweig");', 'else', '    Console.WriteLine($"{x} > 5 ist false: else-Zweig");', 'x = 5;§Zweiter Durchgang: genau auf der Grenze.', 'if (x > 5)§5 > 5 ist **false**: C# springt zu else.', '    Console.WriteLine($"{x} > 5 ist true: if-Zweig");', 'else', '    Console.WriteLine($"{x} > 5 ist false: else-Zweig");', 'Console.WriteLine($"{7 > 5} {5 > 5}");§Eine Bedingung ist selbst ein Wert vom Typ bool. C# schreibt ihn groß: True und False.'], 'Trocken: dieselbe Bedingung einmal true, einmal false', { praxis: 'So testet man jede Bedingung: einmal mit einem Wert, der sie wahr macht, einmal mit einem, der sie falsch macht, am besten genau auf der Grenze. In der Qualitätssicherung heißen diese Testfälle Positiv- und Negativtest.' }),
          A.table(['a', 'b', '`a && b`', '`a || b`', '`!a`'], [['true', 'true', '**true**', '**true**', 'false'], ['true', 'false', 'false', '**true**', 'false'], ['false', 'true', 'false', '**true**', '**true**'], ['false', 'false', 'false', 'false', '**true**']], 'Wahrheitstabelle: alle Fälle von true und false', '`&&` ist nur true, wenn beide Seiten true sind. `||` ist nur false, wenn beide Seiten false sind. `!` dreht um. Zwei Wahrheitswerte ergeben genau vier Kombinationen, wer eine verknüpfte Bedingung prüft, geht alle vier durch. In der Ausgabe schreibt C# `True` und `False` groß, im Code klein.'),
          A.table(['C#', 'Java', 'Python'], [
            ['`prio switch { 1 => "sofort", _ => "1 Woche" };`', '`switch (prio) { case 1 -> "sofort"; default -> "1 Woche"; };`', '`match prio: case 1: ... case _: ...`'],
            ['`&&`, `||`, `!`', '`&&`, `||`, `!`', '`and`, `or`, `not`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java, Modul 3](/code-lernen/kurs/java/cond/) und [Python, Modul 3](/code-lernen/kurs/python/cond/).')
        ],
        tips: [
          A.tip('Nutze bei festen Zuordnungen (Priorität → Reaktionszeit, Status → Text) den `switch`-Ausdruck mit `_` als Auffangfall.')
        ],
        quiz: [
          A.q('Wofür steht der Unterstrich `_` im C#-`switch`-Ausdruck?', ['Für alle übrigen Fälle (wie default)', 'Für einen ungültigen Wert null', 'Für das erste Element eines Arrays', 'Für das Abbrechen einer Schleife'], 0, 'Der Unterstrich (Discard) fängt alle noch nicht abgedeckten Fälle auf.'),
          A.q('Welchen großen Vorteil hat der `switch`-Ausdruck gegenüber dem klassischen `switch`?', ['Kein break nötig und kein Fall-through', 'Er braucht gar keine Bedingungen mehr', 'Er funktioniert nur für feste Strings', 'Er ersetzt alle Schleifen im Programm'], 0, 'Jeder Zweig liefert genau einen Ausdruck und endet automatisch.'),
          A.q('`warenwert = 5000`. Welcher Zweig läuft bei `warenwert >= 5000 ? 0 : 495`?', ['0 (Versand kostenlos)', '495 (Standardversand)', '5000', 'Compilerfehler'], 0, '5000 >= 5000 ist wahr, also wird der Wert vor dem Doppelpunkt gewählt.'),
          A.q('Ein Test prüft `x > 5` nur mit x = 7. Was fehlt noch?', ['Ein Test mit einem Wert, der die Bedingung false macht', 'Ein zweiter Test mit einem noch größeren Wert wie 70', 'Nichts, ein bestandener Test beweist die Bedingung komplett', 'Ein Test, ob 7 wirklich als ganze Zahl gespeichert ist'], 0, 'Erst der Gegenfall zeigt, ob der else-Zweig stimmt. Am besten genau auf der Grenze: x = 5.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['int prio = 4;', 'string r = prio switch { 1 => "sofort", 2 => "4h", _ => "normal" };', 'Console.WriteLine(r);'], 'normal', 'Prüfe, ob 4 bei 1 oder 2 passt.', '4 fällt in den Auffangfall _ und ergibt „normal“.'),
          A.fill('Ergänze den Auffangfall im C#-`switch`-Ausdruck.', 'string s = prio switch { 1 => "sofort", {{_}} => "1 Woche" };', 'Ein einzelnes Zeichen für „alle übrigen Fälle“.'),
          A.bug('Shop: Ab genau 5000 Cent soll der Versand 0 Cent kosten, aber bei 5000 Cent werden 495 Cent verlangt.', 'csharp', [
            'long warenwert = 5000;',
            'long versand = warenwert > 5000 ? 0 : 495;',
            'Console.WriteLine(versand);'
          ], { line: 1, kind: 'logik', fixes: [
            'long versand = warenwert >= 5000 ? 0 : 495;',
            'long versand = warenwert < 5000 ? 0 : 495;',
            'long versand = warenwert >= 5000 ? 495 : 0;',
            'long versand = warenwert != 5000 ? 0 : 495;'
          ], expect: '0' }, 'Gehört der Grenzwert 5000 zu „ab 50 Euro“ dazu?', '> schließt 5000 aus. Richtig ist >= 5000.'),
          PP('Alle Fälle von && und ||: Was gibt das Programm aus?', ['bool a = true, b = false;', 'Console.WriteLine($"{a && b} {a || b} {!b}");'], 'False True True', '&& braucht beide Seiten true, || nur eine. ! dreht um.', 'true && false ist False, true || false ist True, !false ist True. C# gibt bool großgeschrieben aus.')
        ]
      },

      /* ---------- 4. Schleifen ---------- */
      {
        concept: 'loops', standalone: true, domain: 'shop', stage: 2,
        title: 'Schleifen: Warenkorb, Login-Versuche, Ticketlisten',
        goal: 'Du nutzt foreach, for, while und do…while gezielt für Warenkörbe, Login-Versuche und Ticketlisten und vermeidest Off-by-one-Fehler.',
        terms: ['Schleife', 'Endlosschleife', 'Off-by-one-Fehler', ['Kopfgesteuerte Schleife', 'kopfgesteuert'], ['Fußgesteuerte Schleife', 'fußgesteuert']],
        parts: [
          A.text('Vier Schleifen für echte Aufgaben', 'In C# heißt die komfortable Schleife über Arrays und Listen **`foreach (var item in sammlung)`**. Brauchst du den Index, nimmst du `for`; hängt das Ende von einem Ereignis ab (z. B. Login-Versuche), nimmst du `while`.'),
          A.bild('Eine Schleife ist der **Kommissionierer mit Pickliste**: Er geht Zeile für Zeile ab und macht bei jeder dasselbe. Was vor der Schleife steht, passiert einmal, was darin steht, in jeder Runde. `foreach (var preis in preise)` ist die Pickliste ohne Nummern. Brauchst du die Position, etwa für ein zweites Array, nimm `for (int i = 0; i < preise.Length; i++)`. Während `foreach` eine Liste abgeht, darf sie nicht wachsen oder schrumpfen, sonst gibt es eine Exception.'),
          C([
            'long[] preise = { 1999, 999, 3490 };',
            'long summe = 0;',
            'foreach (long preis in preise) {§foreach liest jedes Element sauber ohne Index.',
            '    summe += preis;',
            '}',
            'Console.WriteLine($"Warenkorb: {summe} Cent");'
          ], 'foreach: Warenkorb summieren', { praxis: 'foreach schließt IndexOutOfRangeException komplett aus und ist der Standard in C# für fast alle Listen-Durchläufe.' }),
          C([
            'string[] eingaben = { "1234", "geheim", "Sommer2024!" };',
            'int i = 0;',
            'while (i < eingaben.Length && i < 3) {§Kopfgesteuert: maximal 3 Versuche.',
            '    if (eingaben[i] == "Sommer2024!") {',
            '        Console.WriteLine($"Login ok bei Versuch {i + 1}");',
            '        break;§break verlässt die Schleife sofort.',
            '    }',
            '    i++;§Zähler erhöhen – sonst Endlosschleife!',
            '}'
          ], 'while mit break: Login-Versuche', { praxis: 'Mit break spart sich der Server unnötige weitere Prüfungen, sobald ein Treffer feststeht.' }),
          C([
            'int[] bestaende = { 35, 0, 14, 0, 8 };',
            'int lieferbar = 0;',
            'for (int i = 0; i < bestaende.Length; i++) {§Index läuft von 0 bis Length - 1 (<, nicht <=).',
            '    if (bestaende[i] == 0) continue;§continue springt direkt zum nächsten Artikel.',
            '    lieferbar++;',
            '}',
            'Console.WriteLine($"Lieferbar: {lieferbar}");'
          ], 'for mit continue: ausverkaufte Ware überspringen', { praxis: 'Wenn du neben dem Wert auch die Position im Array brauchst (z. B. Zeilennummer auf der Rechnung), ist for die richtige Wahl.' }),
          C(['int zaehler = 5;§Ein Startwert, der die Bedingung schon vor dem ersten Durchlauf **false** macht.', 'while (zaehler < 3) {§Kopfgesteuert: 5 < 3 ist false, der Block läuft kein einziges Mal.', '    Console.WriteLine($"while-Block: {zaehler}");', '    zaehler++;', '}', 'Console.WriteLine($"nach while: {zaehler}");§zaehler ist unverändert 5.', 'zaehler = 5;', 'do {§Fußgesteuert: Der Block läuft zuerst, ohne Prüfung.', '    Console.WriteLine($"do-Block: {zaehler}");', '    zaehler++;', '} while (zaehler < 3);§Erst jetzt wird geprüft: 6 < 3 ist false, Schluss.', 'Console.WriteLine($"nach do-while: {zaehler}");'], 'Trocken: while und do-while, wenn die Bedingung sofort false ist', { praxis: 'while ist kopfgesteuert: Eine leere Druckwarteschlange druckt nichts. do-while ist fußgesteuert: Ein Menü erscheint auch dann einmal, wenn als Erstes „Beenden“ gewählt wird. Mit Startwert 1 laufen beide gleich oft. Den Unterschied sieht man nur, wenn die Bedingung schon am Anfang falsch ist.' }),
          A.table(['C#', 'Java', 'Python'], [
            ['`foreach (long p in preise)`', '`for (long p : preise)`', '`for p in preise:`'],
            ['`for (int i = 0; i < a.Length; i++)`', '`for (int i = 0; i < a.length; i++)`', '`for i in range(len(a)):`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java, Modul 4](/code-lernen/kurs/java/loops/) und [Python, Modul 4](/code-lernen/kurs/python/loops/).')
        ],
        tips: [
          A.warn('`<= preise.Length` ist ein klassischer **Off-by-one-Fehler** und wirft in C# eine `IndexOutOfRangeException`. Immer `< preise.Length`!')
        ],
        quiz: [
          A.q('Wie heißt die Schleife in C#, die alle Elemente eines Arrays ohne Zähler durchläuft?', ['foreach (var x in arr)', 'for (var x of arr)', 'for (var x : arr)', 'each (var x in arr)'], 0, 'foreach … in ist C#, for … of ist JavaScript, for … : ist Java.'),
          A.q('Was passiert bei `for (int i = 0; i <= arr.Length; i++)` beim Zugriff `arr[i]`?', ['IndexOutOfRangeException beim letzten Durchlauf', 'arr[arr.Length] liefert automatisch 0', 'Der Compiler bricht schon beim Übersetzen ab', 'Die Schleife läuft einmal zu wenig'], 0, 'Der letzte gültige Index ist Length - 1. Bei i == Length knallt es zur Laufzeit.'),
          A.q('Wofür steht `continue;` in einer Schleife?', ['Überspringt den Rest dieses Durchlaufs und geht zum nächsten', 'Beendet die gesamte Schleife sofort', 'Startet den aktuellen Durchlauf mit demselben i neu', 'Verlässt die gesamte Methode sofort'], 0, 'continue springt zum nächsten Durchlauf, break bricht die ganze Schleife ab.'),
          A.q('Die Bedingung ist schon beim Start falsch. Wie oft laufen while und do-while?', ['while 0-mal, do-while genau 1-mal', 'Beide laufen kein einziges Mal', 'Beide laufen genau einmal durch', 'while 1-mal, do-while 0-mal'], 0, 'while prüft vor dem ersten Durchlauf (kopfgesteuert), do-while erst danach (fußgesteuert).')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['int[] preise = { 1000, 2500, 500 };', 'int summe = 0;', 'foreach (int p in preise) { if (p >= 1000) summe += p; }', 'Console.WriteLine(summe);'], '3500', 'Addiere nur Preise >= 1000.', '1000 + 2500 = 3500.'),
          A.fill('Durchlaufe alle Artikelnamen im Array `namen` ohne Zähler.', '{{foreach}} (string name {{in}} namen) { Console.WriteLine(name); }', 'C#-Schlüsselwort für die Element-Schleife und das verbindende Wort.'),
          A.bug('Warenkorb: Das Programm stürzt mit IndexOutOfRangeException ab.', 'csharp', [
            'int[] preise = { 1999, 999, 3490 };',
            'int summe = 0;',
            'for (int i = 0; i <= preise.Length; i++) {',
            '    summe += preise[i];',
            '}',
            'Console.WriteLine(summe);'
          ], { line: 2, kind: 'laufzeit', fixes: [
            'for (int i = 0; i < preise.Length; i++) {',
            'for (int i = 1; i <= preise.Length; i++) {',
            'for (int i = 0; i < preise.Length - 1; i++) {',
            'for (int i = 0; i <= preise.Length; i--) {'
          ], expect: '6488' }, 'Welcher Index ist bei Länge 3 der letzte gültige?', 'Gültig sind 0, 1 und 2. Mit <= greift i = 3 außerhalb des Arrays zu.'),
          PP('Kopf- gegen fußgesteuert: Was gibt das Programm aus?', ['int n = 10;', 'while (n < 5) { n++; }', 'do { n++; } while (n < 5);', 'Console.WriteLine(n);'], '11', 'Prüfe bei beiden Schleifen, wann die Bedingung zum ersten Mal geprüft wird.', 'while: 10 < 5 ist false, kein Durchlauf. do-while: ein Durchlauf ohne Prüfung, n wird 11, dann ist 11 < 5 false.')
        ]
      },

      /* ---------- 5. Methoden ---------- */
      {
        concept: 'funcs', standalone: true, domain: 'shop', stage: 2,
        title: 'Methoden: Versand, Rabatt und Prüfungen als Bausteine',
        goal: 'Du schreibst Methoden mit klarem Rückgabetyp und PascalCase-Namen, trennst Berechnung (return) von Ausgabe (void), nutzt =>-Kurzformen und Standardparameter.',
        terms: ['Methode', 'Parameter', 'Rückgabewert', 'Lokale Variable'],
        parts: [
          A.text('Bausteine mit Rückgabewert statt Ausgabe', 'Eine **Methode** in C# legt ihren **Rückgabewert** (z. B. `long` oder `bool`, oder `void` für nichts) und die Typen aller **Parameter** fest. Kurze Einzeiler lassen sich mit `=>` (Expression-Bodied Member) besonders sauber schreiben.'),
          A.bild('Eine Funktion ist ein **Getränkeautomat**: Parameter hinein, Rückgabewert heraus, das Innere bleibt verborgen. Weiterverwenden kannst du nur, was zurückgegeben wird. Auch in C# steht auf dem Automaten, was hinein- und was herauskommt: `static decimal Versand(decimal warenwert)`. `void` ist ein Automat ohne Ausgabeschacht. Optionale Parameter mit Standardwert (`int rabatt = 0`) sind Tasten, die man nicht drücken muss.'),
          C([
            'static long RabattInCent(long summeInCent, int prozent = 10) {§Standardparameter: ohne 2. Argument gelten 10 %.',
            '    if (summeInCent < 10000) return 0;',
            '    return summeInCent * prozent / 100;§return liefert das Ergebnis an den Aufrufer.',
            '}',
            'static long VersandInCent(long warenwert) => warenwert >= 5000 ? 0 : 495;§Kurzform mit => für Einzeiler.',
            'long summe = 12500;',
            'long rabatt = RabattInCent(summe);§Ergebnis wird direkt weiterverarbeitet.',
            'Console.WriteLine($"Zu zahlen: {summe - rabatt + VersandInCent(summe - rabatt)} Cent");'
          ], 'Shop-Methoden mit return, Standardwert und =>', { praxis: 'In .NET-Projekten werden Geschäftsregeln als kleine, reine Methoden mit Rückgabewert geschrieben – nur so können xUnit/NUnit-Tests sie automatisch prüfen.' }),
          C(['static bool IstSchaltjahr(int jahr) {', '    if (jahr % 400 == 0) return true;§Durch 400 teilbar: immer ein Schaltjahr.', '    if (jahr % 100 == 0) return false;§Durch 100, aber nicht durch 400: kein Schaltjahr.', '    return jahr % 4 == 0;§Sonst entscheidet die 4. Der Vergleich ist schon true oder false.', '}', '// in main', 'foreach (int jahr in new[] { 2024, 2023, 1900, 2000 })§Testwerte für jede Regel, für true und für false.', '    Console.WriteLine($"{jahr} {IstSchaltjahr(jahr)}");'], 'Trocken: eine Prüfmethode mit beiden Ergebnissen', { praxis: 'Kalender, Fristen und Zinstage hängen an dieser Regel. Zu einer Prüffunktion gehören Testwerte für beide Ergebnisse. Wer nur 2024 testet, merkt nicht, dass die Ausnahme für 1900 fehlt.' }),
          C(['static void BucheEntnahme(int menge) {', '    if (menge <= 0) {', '        Console.WriteLine($"Abgelehnt: Menge {menge} ist ungültig");', '        return;§**Früher Ausstieg**: return ohne Wert beendet eine void-Methode sofort.', '    }', '    Console.WriteLine($"Gebucht: {menge} Stück entnommen");§Läuft nur, wenn das return oben nicht gegriffen hat.', '}', '// in main', 'BucheEntnahme(5);§Bedingung false: Die Methode läuft bis zum Ende.', 'BucheEntnahme(-5);§Bedingung true: Ausstieg direkt nach der Meldung.'], 'Trocken: früher Ausstieg und Normalfall', { praxis: 'Lagerbuchungen, Zahlungen, Formulare: Ungültiges wird am Anfang abgewiesen, der Normalfall folgt ohne Verschachtelung. Dieses Muster heißt Guard Clause und kommt im Modul Clean Code wieder.' }),
          A.table(['C#', 'Java', 'Python'], [
            ['`static long Rabatt(long s, int p = 10)`', '`static long rabatt(long s, int p)` (keine Default-Params)', '`def rabatt(s, p=10):`'],
            ['`static bool IstFrei(long w) => w >= 5000;`', '`static boolean istFrei(long w) { return w >= 5000; }`', '`def ist_frei(w): return w >= 5000`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java, Modul 5](/code-lernen/kurs/java/funcs/) und [Python, Modul 5](/code-lernen/kurs/python/funcs/).')
        ],
        tips: [
          A.tip('Parameter und Variablen innerhalb einer Methode sind **lokale Variablen** – sie existieren nur während des Aufrufs.')
        ],
        quiz: [
          A.q('Was bedeutet der Rückgabetyp `void` an einer C#-Methode?', ['Die Methode gibt keinen Wert zurück', 'Die Methode gibt immer 0 zurück', 'Die Methode darf keine Parameter haben', 'Die Methode ist automatisch privat'], 0, 'void heißt leer: nur eine Aktion (z. B. Ausgabe), kein Rückgabewert.'),
          A.q('Wofür steht `static long Versand(long w) => w >= 5000 ? 0 : 495;`?', ['Kurze Methode mit direkter Rückgabe', 'Ein Vergleich zwischen Versand und 5000', 'Eine Schleife über alle Werte ab 5000', 'Eine Variable vom Typ long ohne Wert'], 0, 'Expression-Bodied Method: spart geschweifte Klammern und return bei Einzeilern.'),
          A.q('Wie ruft man `static long Rabatt(long summe, int prozent = 10)` mit dem Standardwert auf?', ['Rabatt(12000)', 'Rabatt(12000, default)', 'Rabatt(prozent)', 'Rabatt()'], 0, 'Lässt man den optionalen Parameter weg, gilt automatisch der Standardwert 10.'),
          A.q('Was macht `return;` in einer `void`-Methode?', ['Es beendet die Methode sofort, ohne Rückgabewert', 'Es springt zurück an den Anfang der Methode', 'Es gibt automatisch den Wert 0 an den Aufrufer', 'Es beendet das gesamte Programm auf der Stelle'], 0, 'Der Aufrufer macht hinter dem Aufruf normal weiter. Nur die Methode selbst ist zu Ende.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['static long Rabatt(long s) => s >= 10000 ? s * 10 / 100 : 0;', 'Console.WriteLine($"{Rabatt(9999)} {Rabatt(15000)}");'], '0 1500', 'Prüfe 9999 und 15000 gegen >= 10000.', '9999 → 0, 15000 → 1500.'),
          A.fill('Ergänze den Rückgabetyp für eine Prüfmethode, die `true` oder `false` liefert.', 'static {{bool}} IstLieferbar(int lager) => lager > 0;', 'In C# heißt der Wahrheitswert-Typ kurz … (4 Buchstaben).'),
          PP('Einlasskontrolle mit frühem Ausstieg: Was gibt das Programm aus?', ['static string Einlass(int alter) {', '    if (alter < 0) return "Fehler";', '    if (alter >= 18) return "Einlass";', '    return "Abgewiesen";', '}', '// in main', 'Console.WriteLine($"{Einlass(18)} {Einlass(17)} {Einlass(-1)}");'], 'Einlass Abgewiesen Fehler', 'Gehe für jeden Aufruf die return-Zeilen von oben durch. Das erste, das greift, beendet die Methode.', '18 >= 18 ist true: Einlass. 17 erfüllt keine der ersten beiden Bedingungen: Abgewiesen. -1 < 0 greift schon in der ersten Zeile: Fehler.')
        ]
      },

      /* ---------- 6. Arrays, List<T>, Dictionary & 4 Standardalgorithmen ---------- */
      {
        concept: 'coll', standalone: true, domain: 'shop', stage: 2,
        title: 'Arrays, List<T>, Dictionary und die vier Standardalgorithmen',
        goal: 'Du unterscheidest Arrays (.Length), List<T> (.Count) und Dictionary<K, V> und wendest die vier IHK-Standardalgorithmen (Summieren, Zählen, Min/Max, Suchen) sicher an.',
        terms: ['Liste', 'Lineare Suche', 'Generics'],
        parts: [
          A.text('Feste Arrays, dynamische Listen und Dictionaries', 'Ein **Array** (`int[]`) hat eine feste Größe (`.Length`). Eine **`List<T>`** nutzt **Generics** (`<T>`), wächst dynamisch mit `.Add()` und meldet ihre Größe über `.Count`. Ein **`Dictionary<TKey, TValue>`** speichert Schlüssel-Wert-Paare (wie Artikelnummer → Preis) für blitzschnelles Nachschlagen.'),
          A.bild('Eine Liste ist eine **Reihe Schließfächer**: Die Nummer am Fach ist der Index, und gezählt wird wie bei Stockwerken ab dem Erdgeschoss 0. Bei 5 Fächern ist das letzte Fach 4. Ein C#-Array ist eine fest eingebaute Reihe (`new int[5]`, Länge über `Length`), eine `List<T>` lässt sich mit `Add` verlängern (Länge über `Count`). Ein `Dictionary` ist ein **Schlüsselbrett**: Statt Nummern hängen Namen an den Haken, `bestand["Maus"]`.'),
          C([
            'int[] preise = { 1999, 4950, 999, 3490 };§Vier Artikelpreise in Cent.',
            '// 1. Summieren & 2. Zählen (ab 20 Euro)',
            'int summe = 0, ab20 = 0;',
            'foreach (int p in preise) { summe += p; if (p >= 2000) ab20++; }§Addiert alle Preise und zählt Artikel ab 20 Euro.',
            '// 3. Minimum: immer mit dem ersten Element starten!',
            'int min = preise[0];§Nie mit 0 starten, sonst bleibt min bei positiven Preisen immer 0.',
            'foreach (int p in preise) { if (p < min) min = p; }',
            '// 4. Lineare Suche',
            'int fundIndex = -1;§-1 steht für „nicht gefunden“.',
            'for (int i = 0; i < preise.Length; i++) { if (preise[i] == 999) { fundIndex = i; break; } }',
            'Console.WriteLine($"{summe} {ab20} {min} {fundIndex}");'
          ], 'Die vier IHK-Standardalgorithmen in C#', { praxis: 'Genau diese vier Muster (Summieren, Filtern/Zählen, Min/Max, Suchen) werden in der IHK-Prüfung regelmäßig abgefragt.' }),
          C([
            'var korb = new List<string>();§Dynamische Liste für Artikelnamen.',
            'korb.Add("Funkmaus");',
            'korb.Add("Headset");',
            'var lager = new Dictionary<string, int> { ["Funkmaus"] = 35, ["Tastatur"] = 0 };§Schlüssel -> Wert.',
            'Console.WriteLine($"Im Korb: {korb.Count}, Maus-Lager: {lager["Funkmaus"]}");'
          ], 'List<T> und Dictionary im Onlineshop', { praxis: 'List<T> ist die meistgenutzte Sammlung in C#, Dictionary ersetzt langsames Suchen in Listen durch direkten Zugriff über die Artikelnummer.' }),
          C(['string zeile = "Kiel;Bonn;Ulm";', 'string[] teile = zeile.Split(\';\');§Hin: Split zerlegt den Text in 3 Teile.', 'string wieder = string.Join(";", teile);§Zurück: Join klebt die Teile wieder zusammen.', 'Console.WriteLine($"{teile.Length} Teile, gleich wie vorher: {wieder == zeile}");', 'string name = "Funkmaus";', 'Console.WriteLine($"{name.ToUpper()} {name.ToUpper().ToLower()}");§Nicht jeder Rückweg ist verlustfrei: Aus „Funkmaus“ wird „funkmaus“.', 'var korb = new List<string> { "Maus", "Kabel" };', 'korb.Add("Headset");§Hin: ein drittes Element.', 'korb.Remove("Headset");§Zurück: Remove nimmt es wieder heraus.', 'Console.WriteLine(korb.Count);'], 'Gegenstücke: Hin- und Rückweg', { praxis: 'Gegenstücke testet man als Hin- und Rückweg: Zerlegen und wieder Zusammensetzen muss beim Original landen. Genau so prüfen Import/Export-Schnittstellen, ob beim Speichern und Laden nichts verloren geht.' }),
          C(['string datei = "bericht.final.pdf";', 'int erster = datei.IndexOf(\'.\');§Von vorn gesucht: der erste Punkt steht an Index 7.', 'int letzter = datei.LastIndexOf(\'.\');§Von hinten gesucht: der letzte Punkt an Index 13.', 'Console.WriteLine($"{erster} {letzter} {datei.Substring(letzter + 1)}");§Hinter dem letzten Punkt steht die Endung.', 'Console.WriteLine($"{Math.Floor(4.2)} {Math.Ceiling(4.2)}");§Abrunden und Aufrunden: 4 und 5.', 'Console.WriteLine($"{Math.Min(7, 3)} {Math.Max(7, 3)}");'], 'Gegenstücke: vorn und hinten, unten und oben', { praxis: 'Dateiname und Endung trennen, Preise auf ganze Kartons runden, kleinsten und größten Messwert finden: Diese Paare kommen in fast jedem Programm vor. Wer eins kennt, sucht das andere gleich mit.' }),
          A.table(['Hin', 'Zurück', 'Wofür'], [['`text.Split(\';\')`', '`string.Join(";", teile)`', 'CSV-Zeile zerlegen und wieder bauen'], ['`liste.Add(x)`', '`liste.Remove(x)`', 'Warenkorb füllen und leeren'], ['`int.Parse("42")`', '`zahl.ToString()`', 'Text zu Zahl und zurück'], ['`ToUpper()`', '`ToLower()`', 'Eingaben vergleichbar machen'], ['`IndexOf(x)`', '`LastIndexOf(x)`', 'von vorn oder von hinten suchen'], ['`StartsWith(x)`', '`EndsWith(x)`', 'Präfix oder Endung prüfen'], ['`Math.Floor(x)`', '`Math.Ceiling(x)`', 'ab- oder aufrunden'], ['`Math.Min(a, b)`', '`Math.Max(a, b)`', 'kleinster oder größter Wert']], 'Gegenstücke auf einen Blick', 'Zu fast jeder Operation gibt es eine, die sie umkehrt oder von der anderen Seite her arbeitet. Nicht jeder Rückweg ist verlustfrei: Nach Großschreibung und wieder Kleinschreibung ist die ursprüngliche Schreibweise weg.'),
          A.table(['C#', 'Java', 'Python'], [
            ['`arr.Length` / `list.Count`', '`arr.length` / `list.size()`', '`len(liste)`'],
            ['`List<string>` + `.Add(x)`', '`ArrayList<String>` + `.add(x)`', '`list` + `.append(x)`'],
            ['`Dictionary<string, int>`', '`HashMap<String, Integer>`', '`dict`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java, Modul 6](/code-lernen/kurs/java/coll/) und [Python, Modul 6](/code-lernen/kurs/python/coll/).')
        ],
        tips: [
          A.warn('Typische C#-Stolperfalle: Array hat `.Length`, `List<T>` hat `.Count` – beide **ohne** Klammern!')
        ],
        quiz: [
          A.q('Welche Eigenschaft liefert die Anzahl der Elemente einer `List<string>` in C#?', ['.Count', '.Length', '.size()', 'len()'], 0, 'Arrays haben .Length, Listen und Dictionaries haben .Count.'),
          A.q('Womit startest du beim Suchen des günstigsten Preises im Array `preise`?', ['int min = preise[0];', 'int min = 0;', 'int min = -1;', 'int min = preise.Length;'], 0, 'Bei 0 würde kein positiver Preis kleiner sein als min.'),
          A.q('Welche Datenstruktur eignet sich am besten, um zu einer Artikelnummer sofort den Lagerbestand nachzuschlagen?', ['Dictionary<int, int>', 'Ein Array int[]', 'Ein langer string', 'Eine Liste bool[]'], 0, 'Dictionary ordnet jedem Schlüssel (Artikelnummer) direkt einen Wert (Bestand) zu.'),
          A.q('Welcher Aufruf macht `zeile.Split(\';\')` rückgängig?', ['string.Join(";", teile)', 'teile.Reverse()', 'zeile.Trim(\';\')', 'string.Concat(zeile, ";")'], 0, 'Split zerlegt an jedem Trennzeichen, Join setzt die Teile mit demselben Trennzeichen wieder zusammen.'),
          A.q('Was ergibt `"Funkmaus".ToUpper().ToLower()`?', ['"funkmaus", die ursprüngliche Schreibweise ist weg', '"Funkmaus", das Gegenstück stellt alles wieder her', '"FUNKMAUS", ToLower wirkt nur auf neue Texte', 'Einen Compilerfehler wegen der doppelten Umwandlung'], 0, 'ToLower kennt das Original nicht mehr, es macht einfach alles klein. Nicht jedes Gegenstück ist ein verlustfreier Rückweg.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', ['var korb = new List<string> { "Monitor", "Kabel", "Maus" };', 'korb.RemoveAt(0);', 'Console.WriteLine($"{korb[0]} {korb.Count}");'], 'Kabel 2', 'RemoveAt(0) entfernt das erste Element; der Rest rückt nach.', 'Monitor fällt weg, Kabel ist neu auf Index 0, 2 Elemente bleiben.'),
          A.fill('Lege eine leere Liste für Artikelnamen an und füge das Headset hinzu.', 'var korb = new {{List}}<string>();\nkorb.{{Add}}("Headset");', 'Generische Liste in C# und ihre Methode zum Anhängen (PascalCase).'),
          A.bug('Preisvergleich: Als günstigster Preis wird 0 ausgegeben, obwohl kein Artikel 0 Cent kostet.', 'csharp', [
            'int[] preise = { 1999, 4950, 999, 3490 };',
            'int min = 0;',
            'foreach (int p in preise) { if (p < min) min = p; }',
            'Console.WriteLine(min);'
          ], { line: 1, kind: 'logik', fixes: [
            'int min = preise[0];',
            'int min = 1;',
            'int min = -1;',
            'int min = preise.Length;'
          ], expect: '999' }, 'Kann ein positiver Preis kleiner als 0 sein?', 'Der Startwert muss das erste Element preise[0] sein.'),
          PP('Warenkorb hin und zurück: Was gibt das Programm aus?', ['var korb = new List<string> { "Maus" };', 'korb.Add("Kabel");', 'korb.Add("Headset");', 'korb.Remove("Maus");', 'Console.WriteLine($"{korb.Count} {korb[0]} {string.Join("+", korb)}");'], '2 Kabel Kabel+Headset', 'Verfolge die Liste nach jedem Aufruf. Was rückt nach, wenn vorn etwas entfernt wird?', 'Nach Add steht [Maus, Kabel, Headset]. Remove("Maus") nimmt das erste Element heraus, die anderen rücken nach vorn: [Kabel, Headset].')
        ]
      },

      /* ---------- 7. Texte verarbeiten ---------- */
      {
        id: 'texte', standalone: true, domain: 'tickets', stage: 2,
        title: 'Texte verarbeiten: Konfigurationen, Namen und Dateinamen',
        goal: 'Du zerlegst Texte, liest Werte aus Konfigurationszeilen, änderst sie und setzt alles wieder zusammen, vergleichst Strings richtig, baust Texte mit StringBuilder und erzeugst Dateinamen mit fester Breite.',
        terms: ['String', ['Unveränderlich (immutable)', 'unveränderlich'], 'StringBuilder', 'Schaltjahr'],
        parts: [
          A.text('Text ist das häufigste Datenformat', 'Konfigurationsdateien, Logzeilen, Namen aus einer Datenbank, Dateinamen mit Datum: Ein großer Teil der Arbeit im IT-Alltag besteht darin, Text zu zerlegen, zu prüfen und neu zusammenzusetzen. Wie das Zeichen für Zeichen funktioniert, zeigt die Lektion [Texte im Pseudocode](/code-lernen/kurs/pseudo/texte/). `Split` und `string.Join` kennst du aus der [Listen-Lektion](/code-lernen/kurs/csharp/coll/). Hier geht es um die typischen Aufgaben dahinter.\n\nEine Regel gilt für alles in dieser Lektion: Ein `string` ist in C# **unveränderlich**. Jede Methode wie `ToUpper` oder `Replace` liefert einen **neuen** String, das Original bleibt, wie es war.'),
          A.table(['Ausdruck', 'Liefert', 'Beispiel mit `t = "Funkmaus"`'], [
            ['`t.Length`', 'Anzahl der Zeichen, eine Eigenschaft ohne Klammern', '`8`'],
            ['`t[i]`, `t[^1]`', 'Zeichen an Index `i`, mit `^` von hinten gezählt', '`t[4]` ist `\'m\'`, `t[^1]` ist `\'s\'`'],
            ['`t.Substring(start, länge)`', 'Ausschnitt ab `start` mit `länge` Zeichen', '`t.Substring(4, 2)` ist `"ma"`'],
            ['`t[a..b]`', 'Ausschnitt von Index `a` bis `b - 1`', '`t[0..4]` ist `"Funk"`'],
            ['`t.IndexOf(x)` / `t.LastIndexOf(x)`', 'erste oder letzte Position von `x`, sonst `-1`', '`t.IndexOf(\'u\')` ist `1`, `t.LastIndexOf(\'u\')` ist `6`'],
            ['`t.Contains(x)`', '`true` oder `false`', '`t.Contains("maus")` ist `true`'],
            ['`t.StartsWith(x)` / `t.EndsWith(x)`', 'beginnt oder endet der Text mit `x`?', '`t.EndsWith("maus")` ist `true`'],
            ['`t.ToUpper()` / `t.ToLower()`', 'neuer Text in Groß- oder Kleinbuchstaben', '`"FUNKMAUS"`'],
            ['`t.Trim()`', 'neuer Text ohne Leerraum am Anfang und Ende', ''],
            ['`t.Replace(a, b)`', 'ersetzt **jedes** Vorkommen', '`t.Replace("u", "o")` ist `"Fonkmaos"`'],
            ['`$"{n:D2}"`', 'Zahl mit mindestens zwei Stellen, vorn mit Nullen', '`7` wird `"07"`']
          ], 'Die wichtigsten String-Methoden'),
          C([
            'string config = "resolution: 1920x1080\\nfullscreen: true\\nvsync: true";§Drei Zeilen einer Konfigurationsdatei in einem String. \\n ist der Zeilenumbruch.',
            'foreach (string zeile in config.Split(\'\\n\')) {§Am Zeilenumbruch zerlegen: ein Array mit drei Zeilen.',
            '    int pos = zeile.IndexOf(\':\');§Wo endet der Schlüssel? Bei "resolution: 1920x1080" an Index 10.',
            '    string schluessel = zeile.Substring(0, pos);§Ab Index 0 genau pos Zeichen: alles vor dem Doppelpunkt.',
            '    string wert = zeile.Substring(pos + 1).Trim();§Ohne Länge geht Substring bis zum Ende. Trim entfernt das Leerzeichen.',
            '    Console.WriteLine($"{schluessel} = {wert}");',
            '}'
          ], 'Eine Konfiguration zeilenweise auslesen', { praxis: 'So lesen Programme INI-Dateien, HTTP-Header (`Content-Type: text/html`) und einfache Einstellungsdateien. Für JSON gibt es `System.Text.Json`, aber viele Formate sind schlichte „Schlüssel: Wert“-Zeilen.' }),
          C([
            'string config = "resolution: 1920x1080\\nfullscreen: true\\nvsync: true";',
            'string[] zeilen = config.Split(\'\\n\');',
            'for (int i = 0; i < zeilen.Length; i++) {§for statt foreach, weil wir das Element im Array ersetzen wollen.',
            '    if (zeilen[i].StartsWith("vsync:")) {',
            '        zeilen[i] = "vsync: false";§Die Zeile neu bauen und ins Array zurückschreiben.',
            '    }',
            '}',
            'config = string.Join("\\n", zeilen);§Gegenstück zu Split: wieder ein einziger Text, Zeilen durch \\n getrennt.',
            'Console.WriteLine(config);',
            'Console.WriteLine(config.Contains("vsync: false"));§Kontrolle: Steht die neue Zeile drin? True.'
          ], 'Einen Wert ändern und alles wieder zusammensetzen', { praxis: 'Genau so arbeitet ein Einstellungsdialog: Datei lesen, eine Zeile ersetzen, Datei als Ganzes zurückschreiben. Der Rest der Datei bleibt Zeichen für Zeichen erhalten.' }),
          C([
            'using System.Text;§Ganz oben in der Datei, für StringBuilder.',
            'string schluessel = new StringBuilder("wi").Append("dth").ToString();§Zur Laufzeit gebaut, wie ein Text aus einer Datei: Inhalt "width".',
            'Console.WriteLine(schluessel == "width");§== vergleicht bei string den **Inhalt**: True.',
            'Console.WriteLine(ReferenceEquals(schluessel, "width"));§Dasselbe Objekt? Nein: False.',
            'Console.WriteLine(schluessel == "Width");§Ein Großbuchstabe Unterschied: False.',
            'Console.WriteLine(string.Equals(schluessel, "WIDTH", StringComparison.OrdinalIgnoreCase));§Ohne Rücksicht auf Groß- und Kleinschreibung: True.'
          ], 'Trocken: == und ReferenceEquals', { p: 'Anders als in Java ist `==` bei `string` in C# so umgebaut, dass es den Inhalt vergleicht. Ob zwei Variablen auf dasselbe Objekt zeigen, fragt man ausdrücklich mit `ReferenceEquals`. Das braucht man bei Texten praktisch nie.', praxis: 'Benutzernamen, Befehle und Dateiendungen vergleicht man meist ohne Groß- und Kleinschreibung. `StringComparison.OrdinalIgnoreCase` ist dafür der übliche Weg, weil es nicht von der Spracheinstellung des Rechners abhängt.' }),
          C([
            'string satz = "Heute Morgen habe ich Tee getrunken.";',
            'string[] woerter = satz.Split(\' \');',
            'for (int i = 1; i < woerter.Length; i += 2) {§Jedes zweite Wort: Index 1, 3 und 5.',
            '    woerter[i] = new string(\'*\', woerter[i].Length);§new string(zeichen, anzahl) wiederholt ein Zeichen.',
            '}',
            'Console.WriteLine(string.Join(" ", woerter));§"getrunken." hat mit Punkt 10 Zeichen, also 10 Sterne.'
          ], 'Jedes zweite Wort maskieren', { praxis: 'Maskieren gehört zum Datenschutz-Alltag: Kreditkarten als `**** **** **** 4242`, Passwörter in Logdateien, Schimpfwortfilter im Chat. Strings ändert man dabei nie direkt, man baut neue.' }),
          C([
            'using System.Text;',
            'var sb = new StringBuilder();§Ein veränderlicher Puffer für Text.',
            'for (int nr = 1004; nr <= 1006; nr++) {',
            '    if (sb.Length > 0) sb.Append(", ");§Das Trennzeichen nur zwischen den Stücken.',
            '    sb.Append(nr);',
            '}',
            'string liste = sb.ToString();',
            'Console.WriteLine(liste);',
            'Console.WriteLine(liste.Split(", ").Length);§Gegenstück: wieder zerlegen, zurück bei drei Stücken.',
            'char[] zeichen = liste.ToCharArray();§Strings haben kein Reverse: erst in ein char-Array umwandeln …',
            'Array.Reverse(zeichen);§… das Array umdrehen …',
            'Console.WriteLine(new string(zeichen));§… und daraus einen neuen String bauen.'
          ], 'Gegenstücke: sammeln und verbinden, zerlegen und umdrehen', { p: 'Texte mit `+=` in einer Schleife zu verlängern, erzeugt in jedem Durchlauf einen neuen String und kopiert alles Bisherige. Ein **StringBuilder** hängt an denselben Puffer an. Bei drei Stücken egal, bei 100.000 Logzeilen ein Unterschied von Sekunden.', praxis: 'Berichte, CSV-Exporte und HTML-Tabellen entstehen genau so: in einer Schleife Stück für Stück in einen StringBuilder, am Ende einmal `ToString()`.' }),
          C([
            'string wort = "Funkmaus";',
            'Console.WriteLine(wort.Substring(4, 2));§Ab Index 4 **zwei Zeichen**: "ma". In Java hieße substring(4, 2) „bis Index 2“ und würde abbrechen.',
            'Console.WriteLine(wort[4..6]);§Der Bereich 4..6 meint Index 4 bis 5: ebenfalls "ma".',
            'string eingabe = "Tee  getrunken";§Zwei Leerzeichen zwischen den Wörtern.',
            'Console.WriteLine(eingabe.Split(\' \').Length);§Dazwischen entsteht ein leeres Stück: 3.',
            'Console.WriteLine(eingabe.Split(\' \', StringSplitOptions.RemoveEmptyEntries).Length);§Leere Stücke weglassen: 2.',
            'Console.WriteLine(string.Join("|", "proxy: http://10.0.0.1:8080".Split(\':\', 2)));§Höchstens zwei Teile, der Rest bleibt im letzten: proxy| http://10.0.0.1:8080.'
          ], 'Falle: Substring, leere Stücke und Split mit Grenze', { p: 'Der zweite Parameter von `Substring` ist die **Länge**, nicht das Ende. Wer aus Java kommt, liegt hier regelmäßig daneben. Der Bereichsoperator `[a..b]` arbeitet dagegen mit dem Ende, genau wie `substring` in Java.', praxis: 'Benutzereingaben und kopierte Tabellen enthalten oft doppelte Leerzeichen. `RemoveEmptyEntries` gehört deshalb fast immer dazu, wenn man nach Wörtern trennt.' }),
          C([
            'static int MaxTag(int jahr, int monat) {',
            '    if (monat == 4 || monat == 6 || monat == 9 || monat == 11) return 30;',
            '    if (monat == 2) {§**Schaltjahr**: durch 4 teilbar, aber nicht durch 100, es sei denn durch 400.',
            '        return (jahr % 4 == 0 && jahr % 100 != 0) || jahr % 400 == 0 ? 29 : 28;',
            '    }',
            '    return 31;',
            '}',
            'int jahr = 2024, monat = 2;',
            'Console.WriteLine($"Import_{jahr:D4}{monat:D2}{MaxTag(jahr, monat):D2}.csv");§:D2 füllt auf zwei Stellen mit führender Null auf, :D4 auf vier.',
            'Console.WriteLine($"{MaxTag(2100, 2)} {MaxTag(2000, 2)}");§2100 ist durch 100 teilbar, aber nicht durch 400: 28. 2000 ist durch 400 teilbar: 29.',
            'Console.WriteLine(DateTime.DaysInMonth(2024, 2));§Gegenprobe mit der eingebauten Methode: 29.'
          ], 'Dateinamen mit fester Breite und Monatsende', { p: 'C# kennt das Monatsende selbst: `DateTime.DaysInMonth(jahr, monat)` und `DateTime.IsLeapYear(jahr)`. Die eigene Funktion ist in der Prüfung gefragt, weil sie die Regel sichtbar macht.', praxis: 'Datum mit fester Breite im Dateinamen (`20240229`) sorgt dafür, dass die Dateien im Explorer alphabetisch gleich chronologisch sortiert sind.' }),
          A.table(['Hin', 'Zurück', 'Wofür'], [
            ['`text.Split(\'\\n\')`', '`string.Join("\\n", zeilen)`', 'Datei in Zeilen zerlegen und wieder zusammensetzen'],
            ['`zeile.Substring(0, pos)`', '`zeile.Substring(pos + 1)`', 'Teil vor und Teil hinter einer Stelle'],
            ['`t.IndexOf(x)`', '`t.LastIndexOf(x)`', 'von vorn oder von hinten suchen'],
            ['`t.ToUpper()`', '`t.ToLower()`', 'Groß- und Kleinschreibung, aber kein verlustfreier Rückweg'],
            ['`zahl.ToString()`', '`int.Parse(text)`', 'Zahl zu Text und zurück'],
            ['`sb.Append(x)`', '`sb.ToString()`', 'Stücke sammeln und als fertigen String abholen']
          ], 'Gegenstücke bei Texten'),
          A.table(['Aufgabe', 'C#', 'Java', 'Python'], [
            ['Länge', '`t.Length`', '`t.length()`', '`len(t)`'],
            ['Ausschnitt', '`t.Substring(start, länge)`', '`t.substring(start, ende)`', '`t[start:ende]`'],
            ['Inhalt vergleichen', '`a == b`', '`a.equals(b)`', '`a == b`'],
            ['Text bauen', '`StringBuilder`', '`StringBuilder`', '`"".join(teile)`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java: Texte](/code-lernen/kurs/java/texte/) und [Python: Texte](/code-lernen/kurs/python/texte/).')
        ],
        tips: [
          A.warn('Strings sind unveränderlich: `t.Replace("e", "a");` allein ändert nichts. Richtig ist `t = t.Replace("e", "a");`.'),
          A.warn('`IndexOf` liefert `-1`, wenn nichts gefunden wird. `Substring(0, -1)` wirft dann eine `ArgumentOutOfRangeException`. Vor dem Ausschneiden prüfen.'),
          A.tip('`\'a\'` ist ein `char`, `"a"` ein `string`. `Split` und `IndexOf` nehmen beides, `new string(\'*\', 3)` nur ein `char`.')
        ],
        quiz: [
          A.q('Was liefert `"Funkmaus"[4]`?', ['\'m\'', '\'k\'', '\'a\'', '"Funk"'], 0, 'Gezählt wird ab 0: F ist 0, u ist 1, n ist 2, k ist 3, m ist 4.'),
          A.q('Was liefert `"Funkmaus".Substring(4, 2)`?', ['"ma"', '"m"', '"nk"', 'eine ArgumentOutOfRangeException'], 0, 'In C# ist der zweite Parameter die Länge: ab Index 4 zwei Zeichen.'),
          A.q('Was liefert `"a;b;;c".Split(\';\').Length`?', ['4', '3', '5', '2'], 0, 'Zwischen den beiden Semikolons steht ein leeres Feld: "a", "b", "", "c".'),
          A.q('Was liefert `"Tee".Replace("e", "a")`?', ['"Taa"', '"Tae"', '"Tee"', '"Ta"'], 0, 'In C# ersetzt Replace jedes Vorkommen. In JavaScript wäre es nur das erste.'),
          A.q('Warum nimmt man in einer langen Schleife einen `StringBuilder` statt `+=`?', ['Weil += jedes Mal einen neuen String baut und alles kopiert', 'Weil += bei Strings einen Compilerfehler auslöst', 'Weil StringBuilder automatisch Trennzeichen einfügt', 'Weil += nur bei Zahlen funktioniert'], 0, 'Strings sind unveränderlich. StringBuilder hängt an einen Puffer an, ohne jedes Mal neu zu kopieren.'),
          A.q('Ist 1900 ein Schaltjahr?', ['Nein: durch 100 teilbar, nicht durch 400', 'Ja: 1900 ist durch 4 teilbar', 'Ja: Jahrhundertjahre sind es immer', 'Nein: 1900 ist nicht durch 4 teilbar'], 0, 'Jahrhundertjahre sind nur Schaltjahre, wenn sie durch 400 teilbar sind: 2000 ja, 1900 und 2100 nicht.')
        ],
        tasks: [
          PP('Datenschutz im Log: Was gibt das Programm aus?', ['string[] w = "Das Passwort lautet Sommer2026 und bleibt geheim".Split(\' \');', 'for (int i = 1; i < w.Length; i += 2) {', '    w[i] = new string(\'*\', w[i].Length);', '}', 'Console.WriteLine(string.Join(" ", w));'], 'Das ******** lautet ********** und ****** geheim', 'Zähle die Wörter ab 0. Ersetzt werden die mit ungeradem Index.', 'Index 1 Passwort (8 Zeichen), 3 Sommer2026 (10), 5 bleibt (6).'),
          PP('Serienbrief: Die Datenbank liefert „Nachname, Vorname“. Was gibt das Programm aus?', ['string roh = "Müller, Lisa";', 'string[] teile = roh.Split(\',\');', 'string nachname = teile[0], vorname = teile[1].Trim();', 'Console.WriteLine($"Anrede: {vorname} {nachname}");', 'Console.WriteLine($"{nachname.Length} {vorname[0]}");'], 'Anrede: Lisa Müller\n6 L', 'Nach dem Komma steht ein Leerzeichen. Wo wird es entfernt?', 'Split trennt am Komma, Trim entfernt das Leerzeichen vor „Lisa“. Müller hat 6 Zeichen, das ü zählt als eines.'),
          PP('Artikelnummer zerlegen: Was gibt das Programm aus?', ['string nr = "DE-2024-00815";', 'int a = nr.IndexOf(\'-\');', 'int b = nr.LastIndexOf(\'-\');', 'Console.WriteLine(nr.Substring(a + 1, 4));', 'Console.WriteLine(nr.Substring(b + 1));', 'Console.WriteLine(int.Parse(nr.Substring(b + 1)));'], '2024\n00815\n815', 'Der zweite Parameter von Substring ist eine Länge. Was macht int.Parse mit führenden Nullen?', 'Ab dem ersten Bindestrich vier Zeichen: 2024. Hinter dem letzten Bindestrich steht 00815 als Text. int.Parse macht daraus die Zahl 815, die Nullen fallen weg.'),
          A.bug('Konfiguration einlesen: Das Programm bricht in der ersten Zeile mit einer IndexOutOfRangeException ab.', 'csharp', [
            'string[] zeilen = { "# Grafik", "vsync: true", "fullscreen: false" };',
            'foreach (string zeile in zeilen) {',
            '    string wert = zeile.Split(\':\')[1].Trim();',
            '    Console.WriteLine(wert);',
            '}'
          ], { line: 2, kind: 'laufzeit', fixes: [
            '    if (!zeile.Contains(\':\')) continue;\n    string wert = zeile.Split(\':\')[1].Trim();',
            '    string wert = zeile.Split(\':\')[0].Trim();',
            '    string wert = zeile.Split(\':\', 1)[1].Trim();',
            '    string wert = zeile.Split(\' \')[1].Trim();'
          ], expect: 'true\nfalse' }, 'Wie viele Teile liefert Split bei einer Zeile ohne Doppelpunkt?', 'Die Kommentarzeile hat keinen Doppelpunkt. Split liefert ein einziges Stück, Index 1 gibt es nicht. Solche Zeilen überspringt man vorher.'),
          PP('Import-Dateinamen: Was gibt das Programm aus?', ['static int MaxTag(int jahr, int monat) {', '    if (monat == 4 || monat == 6 || monat == 9 || monat == 11) return 30;', '    if (monat == 2) return (jahr % 4 == 0 && jahr % 100 != 0) || jahr % 400 == 0 ? 29 : 28;', '    return 31;', '}', 'int[,] daten = { { 2023, 12 }, { 2022, 2 }, { 2026, 4 } };', 'for (int i = 0; i < 3; i++) {', '    int j = daten[i, 0], m = daten[i, 1];', '    Console.WriteLine($"Import_{j}{m:D2}{MaxTag(j, m):D2}");', '}'], 'Import_20231231\nImport_20220228\nImport_20260430', 'Ist 2022 ein Schaltjahr? Wie viele Tage hat der April?', 'Dezember hat 31 Tage, 2022 ist nicht durch 4 teilbar, also hat der Februar 28 Tage, der April hat 30.'),
          A.fill('Lies den Wert hinter dem Doppelpunkt aus.', 'int pos = zeile.{{IndexOf}}(\':\');\nstring wert = zeile.{{Substring}}(pos + 1).Trim();', 'Erst die Position suchen, dann ab der Stelle dahinter ausschneiden.'),
          A.choose('Alle drei Varianten geben gleich viele Sterne aus. Welche ist am saubersten?', 'csharp', [
            ['string wort = "Headset";', 'string sterne = "";', 'foreach (char z in wort) {', '    sterne += "*";', '}', 'Console.WriteLine(sterne);'],
            ['string wort = "Headset";', 'Console.WriteLine(new string(\'*\', wort.Length));'],
            ['string wort = "Headset";', 'Console.WriteLine(string.Concat(Enumerable.Repeat("*", wort.Length)));']
          ], { a: 1, expect: '*******' }, 'Welche Variante sagt in einer Zeile, was passieren soll?', 'new string(\'*\', n) drückt die Absicht direkt aus. Die Schleife baut in jedem Durchlauf einen neuen String. Die LINQ-Variante ist richtig, aber umständlich.')
        ]
      },

      /* ---------- 8. Sortieren, Suchen, Vergleichen ---------- */
      {
        id: 'sortieren', standalone: true, domain: 'shop', stage: 2,
        title: 'Sortieren, Suchen und Vergleichen: Bubblesort, Array.Sort und BinarySearch',
        goal: 'Du führst Bubblesort von Hand und in C# aus, sortierst auf- und absteigend und nach eigenem Schlüssel, suchst binär mit Array.BinarySearch und vergleichst Arrays nach Inhalt und nach Referenz.',
        terms: [['Bubble Sort', 'Bubblesort'], ['Stabiles Sortierverfahren', 'stabil'], ['Lineare Suche', 'lineare Suche', 'linearen Suche'], ['Binäre Suche', 'binäre Suche', 'binären Suche'], 'O-Notation', 'Referenz', 'Zeichencode'],
        parts: [
          A.text('Erst sortieren, dann schnell finden', '„Preis aufsteigend“ im Shop, die Bestsellerliste, das Telefonbuch: Sortierte Daten sind leichter zu lesen und viel schneller zu durchsuchen. Die **lineare Suche** aus der [Listen-Lektion](/code-lernen/kurs/csharp/coll/) prüft Element für Element, und genau das tun auch `Contains` und `Array.IndexOf`. In einem sortierten Array halbiert die **binäre Suche** den Suchbereich bei jedem Schritt. Beide Verfahren von Hand zeigt die Lektion [Standardalgorithmen im Pseudocode](/code-lernen/kurs/pseudo/algos/).\n\nIm Programmieralltag sortierst du mit `Array.Sort`, `List.Sort` oder LINQ. Ein Verfahren wie Bubblesort selbst zu schreiben, ist trotzdem Prüfungsstoff, und es zeigt, was in diesen Methoden steckt.'),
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
          ], 'Bubblesort von Hand: [2, 6, 1, 3, 5, 4]', 'Nach jedem Durchlauf steht der größte noch unsortierte Wert ganz hinten (fett). Der dritte Durchlauf tauscht nichts mehr, also ist das Array sortiert.'),
          C([
            'int[] zahlen = { 2, 6, 1, 3, 5, 4 };',
            'int n = zahlen.Length;',
            'for (int durchlauf = 0; durchlauf < n - 1; durchlauf++) {§Höchstens n - 1 Durchläufe.',
            '    bool getauscht = false;§Merkt sich, ob in diesem Durchlauf etwas passiert ist.',
            '    for (int j = 0; j < n - 1 - durchlauf; j++) {§Hinten stehen schon die fertigen Werte.',
            '        if (zahlen[j] > zahlen[j + 1]) {',
            '            (zahlen[j], zahlen[j + 1]) = (zahlen[j + 1], zahlen[j]);§Tausch per Tupel: rechts entsteht ein Paar mit beiden Werten, links wird es verteilt. Eine Hilfsvariable ist nicht nötig.',
            '            getauscht = true;',
            '        }',
            '    }',
            '    Console.WriteLine($"Durchlauf {durchlauf + 1}: {string.Join(", ", zahlen)}");',
            '    if (!getauscht) break;§Kein Tausch: fertig, auch wenn noch Durchläufe übrig wären.',
            '}'
          ], 'Bubblesort in C#', { praxis: 'Bubblesort braucht im schlechtesten Fall rund n²/2 Vergleiche, in der **O-Notation** O(n²). Bei 10 Artikeln egal, bei 100.000 Bestellungen nicht mehr. Für echte Daten nimmt man `Array.Sort`.' }),
          A.table(['Verfahren', 'Idee', 'Stabil', 'Aufwand'], [
            ['Bubblesort', 'Nachbarn vergleichen und tauschen', 'ja', 'O(n²)'],
            ['Selection Sort (Auswahl)', 'das kleinste Element suchen und nach vorn holen', 'nein', 'O(n²)'],
            ['Insertion Sort (Einfügen)', 'jedes Element in den schon sortierten Teil einfügen', 'ja', 'O(n²), bei fast sortierten Daten schnell'],
            ['Merge Sort', 'halbieren, beide Hälften sortieren, zusammenführen', 'ja', 'O(n log n)'],
            ['Quicksort', 'ein Pivot-Element wählen, kleinere links, größere rechts, dann beide Seiten weiter sortieren', 'nein', 'im Mittel O(n log n)']
          ], 'Sortierverfahren im Überblick', 'Ein Verfahren ist **stabil**, wenn gleich große Elemente ihre bisherige Reihenfolge behalten. Hier unterscheiden sich die C#-Werkzeuge: `Array.Sort` und `List.Sort` arbeiten mit Introsort (Quicksort, Heapsort und Insertion Sort gemischt) und sind **nicht** stabil. LINQ mit `OrderBy` ist stabil.'),
          C([
            'int[] preise = { 3490, 999, 22900, 1999, 4950 };',
            'int[] kopie = (int[])preise.Clone();§Clone erzeugt ein neues Array mit demselben Inhalt.',
            'Array.Sort(kopie);§Sortiert das Array selbst, aufsteigend. Rückgabe: keine (void).',
            'Console.WriteLine(string.Join(", ", kopie));',
            'Array.Reverse(kopie);§Gegenstück: umdrehen ergibt absteigend.',
            'Console.WriteLine(string.Join(", ", kopie));',
            'Console.WriteLine(string.Join(", ", preise));§Das Original ist unverändert, weil wir die Kopie sortiert haben.'
          ], 'Aufsteigend und absteigend', { praxis: 'Die Klickspalte „Preis“ in einem Shop-Backend: einmal aufsteigend, beim zweiten Klick absteigend. Sortiert wird meist eine Kopie, damit die Originalreihenfolge (zum Beispiel nach Bestelleingang) erhalten bleibt.' }),
          C([
            'string[] namen = { "bernd", "Anna", "Ärger", "anton", "Bea" };',
            'Array.Sort(namen, StringComparer.Ordinal);§Ordinal heißt: nach **Zeichencode**. Großbuchstaben (A ist 65) vor Kleinbuchstaben (a ist 97), Umlaute ganz hinten.',
            'Console.WriteLine(string.Join(", ", namen));',
            'var deutsch = StringComparer.Create(new System.Globalization.CultureInfo("de-DE"), false);§Ein Vergleicher mit deutscher Sortierreihenfolge.',
            'Array.Sort(namen, deutsch);',
            'Console.WriteLine(string.Join(", ", namen));§Ä steht bei A, Groß und Klein gemischt wie im Telefonbuch.'
          ], 'Trocken: Texte nach Zeichencode und nach Sprache', { p: 'Ohne Vergleicher sortiert `Array.Sort` Texte nach der Spracheinstellung des Rechners. Auf einem deutschen Windows kommt die Telefonbuch-Reihenfolge heraus, auf einem Server mit anderer Einstellung vielleicht nicht. Wer ein festes Ergebnis braucht, gibt den Vergleicher ausdrücklich mit.', praxis: 'Typischer Fehler im Betrieb: Auf dem Entwicklerrechner stimmt die Sortierung, im Docker-Container mit invarianter Kultur steht „Ärger“ plötzlich ganz hinten.' }),
          C([
            'var artikel = new List<(string Name, int Preis)> {§Eine Liste von Tupeln mit benannten Feldern.',
            '    ("Maus", 1999), ("Kabel", 999), ("Headset", 4950), ("Hub", 1999)',
            '};',
            'foreach (var a in artikel.OrderBy(a => a.Preis)) {§OrderBy bekommt jedes Element und liefert den Sortierwert. Das Ergebnis ist eine neue Folge.',
            '    Console.WriteLine($"{a.Name} {a.Preis}");§Maus und Hub kosten gleich viel und behalten ihre Reihenfolge: OrderBy ist stabil.',
            '}',
            'Console.WriteLine(artikel.OrderByDescending(a => a.Preis).First().Name);§Gegenstück: absteigend, der teuerste Artikel zuerst.'
          ], 'Nach eigenem Schlüssel sortieren mit LINQ', { praxis: 'Bestellungen nach Datum, Kunden nach Ort, Tickets nach Priorität: Fast immer sortiert man Datensätze nach einem ihrer Felder. Mit `ThenBy` kommt ein zweites Kriterium dazu, etwa erst nach Preis, dann nach Name.' }),
          C([
            'int[] preise = { 999, 1999, 3490, 4950, 22900 };§Aufsteigend sortiert: Voraussetzung für die binäre Suche.',
            'Console.WriteLine(Array.BinarySearch(preise, 3490));§Gefunden: Index 2.',
            'int pos = Array.BinarySearch(preise, 2500);',
            'Console.WriteLine(pos);§Nicht gefunden: eine negative Zahl, hier -3.',
            'Console.WriteLine(~pos);§Der Operator ~ dreht alle Bits um und liefert die Einfügeposition: 2.'
          ], 'Binär suchen mit Array.BinarySearch', { p: 'Ein negatives Ergebnis heißt „nicht gefunden“. Es ist nicht einfach `-1`, sondern das Bit-Komplement der Stelle, an der der Wert stehen müsste. Für die Frage „vorhanden?“ reicht `pos >= 0`.', praxis: 'Bei 1000 Elementen braucht die binäre Suche höchstens 10 Schritte, die lineare bis zu 1000. Wer in eine sortierte Liste einfügen will, ohne neu zu sortieren, nutzt genau die Einfügeposition `~pos`.' }),
          C([
            'int[] nummern = { 4950, 999, 22900, 1999, 3490 };§Unsortiert.',
            'Console.WriteLine(Array.BinarySearch(nummern, 1999));§1999 steht an Index 3, gemeldet wird -1. Die Suche schaut in die Mitte (22900), schließt daraus, 1999 müsse links liegen, und sucht dort vergeblich.',
            'Array.Sort(nummern);§Erst sortieren …',
            'Console.WriteLine(Array.BinarySearch(nummern, 1999));§… dann stimmt es: Index 1.'
          ], 'Trocken: binäre Suche ohne und mit Sortierung', { praxis: 'Das ist der gefährlichste Fehlertyp: keine Ausnahme, keine Warnung, nur ein falsches Ergebnis. Ein Artikel, der da ist, wird als „nicht vorhanden“ gemeldet.' }),
          C([
            'int[] soll = { 35, 0, 8 };§Bestand laut Warenwirtschaft.',
            'int[] ist = { 35, 0, 8 };§Bei der Inventur gezählt: gleicher Inhalt, aber ein eigenes Array.',
            'int[] auchSoll = soll;§Keine Kopie, sondern eine zweite **Referenz** auf dasselbe Array.',
            'Console.WriteLine(soll == ist);§== vergleicht bei Arrays die Referenz, nicht den Inhalt: False.',
            'Console.WriteLine(soll == auchSoll);§Dasselbe Array: True.',
            'Console.WriteLine(soll.SequenceEqual(ist));§Inhalt vergleichen, Element für Element: True.',
            'auchSoll[1] = 5;§Ändert das gemeinsame Array …',
            'Console.WriteLine(string.Join(", ", soll));§… also auch soll.'
          ], 'Arrays vergleichen: Referenz und Inhalt', { p: 'Hier unterscheiden sich `string` und Arrays: Bei `string` vergleicht `==` den Inhalt, bei Arrays und Listen nur, ob es dasselbe Objekt ist. Den Inhalt prüft `SequenceEqual` aus LINQ.', praxis: 'Inventur gegen Warenwirtschaft, Soll-Konfiguration gegen Ist-Konfiguration: Wer hier `==` schreibt, bekommt bei gleichem Inhalt `False` und sucht einen Unterschied, den es nicht gibt.' }),
          C([
            'int[] gescannt = { 1003, 1001, 1002 };§Artikelnummern in der Reihenfolge, in der sie gescannt wurden.',
            'int[] erwartet = { 1001, 1002, 1003 };',
            'Console.WriteLine(gescannt.SequenceEqual(erwartet));§Gleiche Nummern, andere Reihenfolge: False.',
            'Console.WriteLine(gescannt.Order().SequenceEqual(erwartet));§Order liefert eine sortierte Folge, das Original bleibt: True.',
            'Console.WriteLine(string.Join(", ", gescannt));§Das Original behält die Scan-Reihenfolge.'
          ], 'Vergleichen ohne Rücksicht auf die Reihenfolge', { praxis: 'Lieferung gegen Bestellung prüfen, Teilnehmerlisten abgleichen: Ob alles da ist, hängt nicht von der Reihenfolge ab. Sortierte Folgen machen beide Listen vergleichbar.' }),
          A.table(['Das eine', 'Das andere', 'Unterschied'], [
            ['`Array.Sort(arr)`', '`arr.Order()` / `OrderBy(…)`', 'sortiert das Array selbst oder liefert eine neue Folge'],
            ['`Array.Sort` / `List.Sort`', '`OrderBy`', 'nicht stabil oder stabil'],
            ['`OrderBy(…)`', '`OrderByDescending(…)`', 'aufsteigend oder absteigend'],
            ['`Array.IndexOf(arr, x)`', '`Array.BinarySearch(arr, x)`', 'lineare Suche, geht immer, oder binäre Suche, nur sortiert, dafür viel schneller'],
            ['`a == b`', '`a.SequenceEqual(b)`', 'dieselbe Referenz oder gleicher Inhalt'],
            ['`int[] b = a;`', '`int[] b = (int[])a.Clone();`', 'zweite Referenz oder echte Kopie']
          ], 'Gegenstücke beim Sortieren und Vergleichen'),
          A.table(['Aufgabe', 'C#', 'Java', 'Python'], [
            ['Array sortieren', '`Array.Sort(arr)`', '`Arrays.sort(arr)`', '`liste.sort()`'],
            ['Nach Feld sortieren', '`liste.OrderBy(a => a.Preis)`', '`liste.sort(Comparator.comparing(…))`', '`sorted(liste, key=…)`'],
            ['Binäre Suche', '`Array.BinarySearch(arr, x)`', '`Arrays.binarySearch(arr, x)`', '`bisect_left(liste, x)`'],
            ['Inhalt vergleichen', '`a.SequenceEqual(b)`', '`Arrays.equals(a, b)`', '`a == b`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java: Sortieren](/code-lernen/kurs/java/sortieren/) und [Python: Sortieren](/code-lernen/kurs/python/sortieren/).')
        ],
        tips: [
          A.warn('`Array.Sort` gibt nichts zurück. `var x = Array.Sort(arr);` ist ein Compilerfehler. Das Array selbst ist danach sortiert.'),
          A.warn('`Array.BinarySearch` setzt ein aufsteigend sortiertes Array voraus. Auf unsortierten Daten liefert es falsche Ergebnisse, ohne Fehlermeldung.'),
          A.tip('Beim Bubblesort von Hand: Zähle Vergleiche und Tauschvorgänge getrennt. Bei n Elementen hat der erste Durchlauf n - 1 Vergleiche, jeder weitere einen weniger.')
        ],
        quiz: [
          A.q('Wie sieht `{ 2, 6, 1, 3, 5, 4 }` nach dem ersten Bubblesort-Durchlauf aus?', ['{ 2, 1, 3, 5, 4, 6 }', '{ 1, 2, 3, 4, 5, 6 }', '{ 2, 1, 6, 3, 5, 4 }', '{ 1, 2, 6, 3, 5, 4 }'], 0, 'Die 6 wandert Tausch für Tausch nach hinten. Die anderen Werte rücken je eine Stelle nach vorn.'),
          A.q('Was liefert `Array.BinarySearch(new[] { 10, 20, 30 }, 25)`?', ['-3', '2', '-1', '1'], 0, 'Nicht gefunden. 25 gehört an Index 2, das Bit-Komplement ~2 ist -3.'),
          A.q('Welche Sortierung in C# ist garantiert stabil?', ['OrderBy aus LINQ', 'Array.Sort', 'List.Sort', 'Array.Reverse'], 0, 'Array.Sort und List.Sort nutzen Introsort und sind nicht stabil. OrderBy behält bei gleichen Schlüsseln die Reihenfolge.'),
          A.q('Was liefert `new[] { 1, 2 } == new[] { 1, 2 }`?', ['False', 'True', 'einen Compilerfehler', 'eine Exception'], 0, 'Zwei Array-Objekte, zwei Referenzen. Für den Inhalt braucht man SequenceEqual.'),
          A.q('Welche Voraussetzung braucht die binäre Suche?', ['Das Array muss sortiert sein', 'Das Array muss eine gerade Länge haben', 'Das gesuchte Element muss vorhanden sein', 'Das Array darf keine Duplikate enthalten'], 0, 'Nur in einem sortierten Array weiß man nach dem Vergleich mit der Mitte, in welcher Hälfte weitergesucht wird.'),
          A.q('Wie viele Schritte braucht die binäre Suche bei 1000 Elementen höchstens?', ['10', '500', '1000', '100'], 0, 'Jeder Schritt halbiert den Bereich. 2 hoch 10 ist 1024, also reichen 10 Schritte.')
        ],
        tasks: [
          PP('Postleitzahlen: Was gibt das Programm aus?', ['int[] plz = { 10115, 20095, 34117, 50667, 80331 };', 'int a = Array.BinarySearch(plz, 34117);', 'int b = Array.BinarySearch(plz, 40210);', 'Console.WriteLine($"{a} {b >= 0} {~b}");'], '2 False 3', 'Was bedeutet ein negatives Ergebnis, und was liefert der Operator ~ daraus?', '34117 steht an Index 2. 40210 fehlt, das Ergebnis ist negativ. ~b ist die Einfügeposition: zwischen 34117 und 50667, also Index 3.'),
          PP('Referenzen: Was gibt das Programm aus?', ['int[] a = { 3, 1, 2 };', 'int[] b = a;', 'int[] c = (int[])a.Clone();', 'Array.Sort(b);', 'Console.WriteLine($"{string.Join("", a)} {string.Join("", c)} {a == b}");'], '123 312 True', 'Ist b eine Kopie oder eine zweite Referenz?', 'b zeigt auf dasselbe Array wie a, also ist a nach dem Sortieren auch sortiert. c ist eine echte Kopie und behält 3, 1, 2.'),
          PP('Top-Artikel: Was gibt das Programm aus?', ['var verkauft = new List<(string Name, int Stueck)> {', '    ("Maus", 120), ("Kabel", 35), ("Hub", 120), ("Headset", 8)', '};', 'foreach (var v in verkauft.OrderByDescending(v => v.Stueck).Take(3)) {', '    Console.Write(v.Name + " ");', '}', 'Console.WriteLine(verkauft[0].Name);'], 'Maus Hub Kabel Maus', 'OrderByDescending ist stabil. Ändert es die Liste selbst?', 'Maus und Hub haben beide 120 und behalten ihre Reihenfolge. Take(3) nimmt die ersten drei. Die Liste selbst bleibt unverändert, an Index 0 steht weiter Maus.'),
          A.bug('Preisanzeige: Der Shop soll die Preise absteigend zeigen, zeigt sie aber aufsteigend.', 'csharp', [
            'int[] preise = { 1999, 22900, 999, 4950 };',
            'Array.Sort(preise);',
            'preise.Reverse();',
            'Console.WriteLine(string.Join(" ", preise));'
          ], { line: 2, kind: 'logik', fixes: [
            'Array.Reverse(preise);',
            'preise.Reverse().ToArray();',
            'Array.Sort(preise);',
            'preise.OrderByDescending(p => p);'
          ], expect: '22900 4950 1999 999' }, 'Ändert preise.Reverse() das Array, oder liefert es nur etwas zurück?', 'Bei einem Array ist preise.Reverse() die LINQ-Methode: Sie liefert eine umgedrehte Folge und lässt das Array, wie es ist. Das Ergebnis wird hier weggeworfen. Array.Reverse dreht das Array selbst um.'),
          A.bug('Lagerabfrage: Artikel 1999 ist im Lager, die Suche meldet ihn als fehlend.', 'csharp', [
            'int[] nummern = { 4950, 999, 22900, 1999, 3490 };',
            'int pos = Array.BinarySearch(nummern, 1999);',
            'Console.WriteLine(pos >= 0 ? "vorhanden" : "fehlt");'
          ], { line: 1, kind: 'logik', fixes: [
            'Array.Sort(nummern);\nint pos = Array.BinarySearch(nummern, 1999);',
            'Array.Reverse(nummern);\nint pos = Array.BinarySearch(nummern, 1999);',
            'Array.Sort(nummern, (a, b) => b.CompareTo(a));\nint pos = Array.BinarySearch(nummern, 1999);',
            'var liste = new List<int>(nummern);\nint pos = liste.BinarySearch(1999);'
          ], expect: 'vorhanden' }, 'Was setzt die binäre Suche über das Array voraus?', 'Das Array ist unsortiert, die Suche schaut an der falschen Stelle. Erst Array.Sort, dann BinarySearch. Absteigend sortiert hilft nicht, weil BinarySearch aufsteigende Reihenfolge erwartet, und eine Liste mit demselben unsortierten Inhalt hat dasselbe Problem.'),
          A.fill('Sortiere nach Preis und vergleiche zwei Arrays nach Inhalt.', 'var guenstig = artikel.{{OrderBy}}(a => a.Preis);\nbool gleich = soll.{{SequenceEqual}}(ist);', 'LINQ-Methode zum Sortieren nach einem Schlüssel, LINQ-Methode zum Vergleich Element für Element.'),
          A.choose('Alle drei Varianten geben den höchsten Preis aus. Welche ist am saubersten?', 'csharp', [
            ['int[] preise = { 1999, 4950, 999 };', 'Array.Sort(preise);', 'Console.WriteLine(preise[preise.Length - 1]);'],
            ['int[] preise = { 1999, 4950, 999 };', 'Console.WriteLine(preise.Max());'],
            ['int[] preise = { 1999, 4950, 999 };', 'int max = preise[0];', 'foreach (int p in preise) if (p > max) max = p;', 'Console.WriteLine(max);']
          ], { a: 1, expect: '4950' }, 'Welche Variante verändert nichts und sortiert nicht unnötig?', 'Max sagt direkt, was gesucht ist, und läuft einmal durch. Variante 1 sortiert das Original um, nur um einen Wert zu lesen. Variante 3 ist korrekt, baut aber nach, was Max schon kann. In der Prüfung ohne LINQ ist sie die richtige Wahl.')
        ]
      },

      /* ---------- 9. Klassen und Objekte ---------- */
      {
        concept: 'oop', standalone: true, domain: 'shop', stage: 3,
        title: 'Klassen und Objekte: aus Arrays wird der Artikel',
        goal: 'Du baust Klassen mit Properties, Konstruktor und Methoden, erzeugst Objekte mit new und unterscheidest Wert- und Referenztypen in C#.',
        terms: ['Klasse', 'Objekt', 'Instanz', 'Attribut', 'Konstruktor', 'Referenz'],
        parts: [
          A.text('Bauplan mit Properties', 'Statt getrennter Arrays bündelt eine **Klasse** wie `Artikel` alle Daten (**Attribute** / Properties) und Methoden eines Objekts. Mit `new` entsteht eine **Instanz** (ein **Objekt**), initialisiert durch den **Konstruktor**.'),
          A.bild('Die Klasse ist der **Bauplan**, jedes Objekt ein nach diesem Plan gebautes Haus mit eigenen Bewohnern (eigenen Attributwerten), und der Konstruktor ist das Bauen selbst. Wie in Java baut `new Artikel("Funkmaus", 1999)` das Haus, und die Variable hält seine Adresse. Properties wie `public string Name { get; }` sind die Türen, über die man von außen fragt, statt durchs Fenster ins Wohnzimmer zu greifen.'),
          C([
            'var maus = new Artikel("Funkmaus", 1999, 35);§new erzeugt ein Objekt und ruft den Konstruktor auf.',
            'var tastatur = new Artikel("Tastatur", 4950, 0);',
            'Console.WriteLine($"{maus.Name}: {maus.IstLieferbar()} | {tastatur.Name}: {tastatur.IstLieferbar()}");',
            'class Artikel {§Bauplan für alle Shop-Artikel.',
            '    public string Name { get; }§Nur lesbare Property: einmal im Konstruktor gesetzt.',
            '    public long PreisInCent { get; }',
            '    public int Lager { get; set; }',
            '    public Artikel(string name, long preisInCent, int lager) {§Konstruktor: heißt wie die Klasse.',
            '        Name = name; PreisInCent = preisInCent; Lager = lager;',
            '    }',
            '    public bool IstLieferbar() => Lager > 0;',
            '}'
          ], 'Die Klasse Artikel in C#', { praxis: 'In C# ersetzen Properties (public string Name { get; }) die langen Getter/Setter-Blöcke aus Java.' }),
          A.uml('klasse Artikel\n  + Name: string\n  + PreisInCent: long\n  + Lager: int\n  + Artikel(name: string, preisInCent: long, lager: int)\n  + IstLieferbar(): bool', 'Dieselbe Klasse im UML', 'Mehr zur Modellierung in [Modellieren: Warum Objekte?](/code-lernen/kurs/oop/warum/).'),
          A.table(['C#', 'Java', 'Python'], [
            ['`public string Name { get; }`', '`private final String name;` + `getName()`', '`@property def name(self): …`'],
            ['`var a = new Artikel(…);`', '`Artikel a = new Artikel(…);`', '`a = Artikel(…)`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java, Modul 9](/code-lernen/kurs/java/oop/) und [Python, Modul 9](/code-lernen/kurs/python/oop/).')
        ],
        tips: [
          A.warn('`int` und `bool` sind **Werttypen** (Kopie des Werts), `class`-Objekte sind **Referenztypen** (`var b = a;` zeigt auf dasselbe Objekt!).')
        ],
        quiz: [
          A.q('Was bewirkt `public string Name { get; }` bei einer C#-Property?', ['Name wird im Konstruktor gesetzt und ist von außen nur lesbar', 'Name darf von überall beliebig oft überschrieben werden', 'Name ist von außen überhaupt nicht sichtbar', 'Name ist eine statische Methode ohne Parameter'], 0, 'Ohne set ist die Property von außen unveränderlich (read-only).'),
          A.q('Nach `var b = a; b.Lager = 0;` (für ein Artikel-Objekt `a`): Welchen Wert hat `a.Lager`?', ['0', 'den ursprünglichen Wert', 'null', 'Compilerfehler'], 0, 'Klassen sind Referenztypen: a und b verweisen auf dasselbe Objekt.'),
          A.q('Woran erkennst du in C# einen Konstruktor?', ['Heißt wie die Klasse, kein Rückgabetyp', 'Er trägt immer den Namen constructor', 'Er trägt immer den Rückgabetyp void', 'Er beginnt immer mit dem Wort init'], 0, 'Genau wie in Java: Klassenname ohne Rückgabetyp.')
        ],
        tasks: [
          PP('Was gibt das Programm aus?', [
            'var a = new Artikel("Headset", 14);',
            'var b = new Artikel("Headset", 14);',
            'a.Verkaufen(3);',
            'Console.WriteLine($"{a.Lager} {b.Lager}");',
            'class Artikel {',
            '    public string Name { get; }',
            '    public int Lager { get; private set; }',
            '    public Artikel(string n, int l) { Name = n; Lager = l; }',
            '    public void Verkaufen(int m) { Lager -= m; }',
            '}'
          ], '11 14', 'Zwei new-Aufrufe erzeugen zwei unabhängige Artikel-Objekte.', 'Nur a verkauft 3 Stück (11), b bleibt bei 14.'),
          A.fill('Erzeuge ein neues Ticket mit der ID 505.', 'var t = {{new}} Ticket(505);', 'Schlüsselwort zum Anlegen einer Instanz.')
        ]
      },

      /* ---------- 10. Kapselung ---------- */
      {
        id: 'kapselung', standalone: true, domain: 'shop', stage: 3,
        title: 'Kapselung: Properties, Lagerbestand und Passwort schützen',
        goal: 'Du kapselst Zustände mit private Feldern und { get; private set; }, erzwingst Geschäftsregeln in Methoden wie Verkaufen() und liest Sichtbarkeiten im UML.',
        terms: ['Kapselung', ['Getter und Setter', 'Getter', 'Setter'], 'Sichtbarkeit'],
        parts: [
          A.text('Kapselung in einer Zeile: { get; private set; }', 'In C# brauchst du für einfache **Kapselung** keine separaten **Getter und Setter**-Methoden: `public int Lager { get; private set; }` macht das Lesen öffentlich (`+`) und das Schreiben privat (`-`). Geschäftsregeln wie „Bestand nie negativ“ sitzen in fachlichen Methoden wie `Verkaufen(int menge)`.'),
          A.bild('Kapselung ist ein **Geldautomat**: Der Tresor ist verschlossen, von außen gibt es nur Kartenschlitz und Tastatur. Weil niemand direkt ins Geldfach greift, kann der Automat jede Anfrage prüfen. `{ get; private set; }` ist der Tresor in einer Zeile: Von außen darf jeder den Kontostand ablesen, ändern kann ihn nur die Klasse selbst. Soll von außen etwas geändert werden, bekommt der Setter eine Prüfung.'),
          C([
            'var maus = new Artikel("Funkmaus", 35);',
            'Console.WriteLine($"{maus.Verkaufen(50)} {maus.Verkaufen(5)} {maus.Lager}");',
            'class Artikel {',
            '    public string Name { get; }',
            '    public int Lager { get; private set; }§Außen lesbar, ändern nur innerhalb von Artikel erlaubt!',
            '    public Artikel(string name, int lager) {',
            '        if (lager < 0) throw new ArgumentException("Bestand darf nicht negativ sein");',
            '        Name = name; Lager = lager;',
            '    }',
            '    public bool Verkaufen(int menge) {§Die einzige Stelle, die den Bestand senkt.',
            '        if (menge <= 0 || menge > Lager) return false;',
            '        Lager -= menge;',
            '        return true;',
            '    }',
            '}'
          ], 'Gekapselter Artikel in C#', { praxis: 'Wenn ein Entwickler versucht, von außen maus.Lager = -10 zu schreiben, verhindert der C#-Compiler das sofort beim Übersetzen.' }),
          A.uml('klasse Artikel\n  - Name: string\n  - Lager: int\n  + Artikel(name: string, lager: int)\n  + Verkaufen(menge: int): bool', 'Die gekapselte Klasse im UML', 'Mehr zu Sichtbarkeiten (`+ - # ~`) in [Modellieren: Kapselung](/code-lernen/kurs/oop/kapselung/).'),
          A.table(['Sichtbarkeit in C#', 'UML', 'Wer darf zugreifen?'], [
            ['`public`', '`+`', 'alle'],
            ['`protected`', '`#`', 'eigene Klasse und Unterklassen'],
            ['`internal`', '`~`', 'alle Klassen im selben Projekt (Assembly)'],
            ['`private`', '`-`', 'nur die eigene Klasse']
          ], 'Die vier Sichtbarkeiten in C#'),
          A.table(['Dasselbe in anderen Kursen', 'Direktlink'], [
            ['Java: Kapselung', '[Java, Modul 10](/code-lernen/kurs/java/kapselung/)'],
            ['Python: Kapselung', '[Python, Modul 10](/code-lernen/kurs/python/kapselung/)']
          ], 'Sprachvergleich')
        ],
        tips: [
          A.tip('C# nennt die Paket-Sichtbarkeit (`~` im UML) **`internal`** – sie gilt für das gesamte .NET-Projekt (Assembly).')
        ],
        quiz: [
          A.q('Was bewirkt `{ get; private set; }` bei `public int Lager`?', ['Lesen ist öffentlich, Ändern nur innerhalb der eigenen Klasse', 'Ändern ist öffentlich, Lesen nur innerhalb der eigenen Klasse', 'Weder Lesen noch Ändern ist innerhalb der Klasse erlaubt', 'Die Property wird automatisch statisch für alle Objekte'], 0, 'So schützt du den Lagerbestand vor direktem Überschreiben von außen.'),
          A.q('Welche Sichtbarkeit in C# entspricht `~` (Paket-Sichtbarkeit) im UML?', ['internal', 'protected', 'private', 'static'], 0, 'internal macht Klassen oder Member im gesamten eigenen Projekt (Assembly) sichtbar.'),
          A.q('Wann ist eine fachliche Methode `Verkaufen(int menge)` besser als ein öffentlicher Setter?', ['Wenn Geschäftsregeln wie „nie unter 0“ erzwungen werden sollen', 'Wenn das Attribut überhaupt nicht verändert werden darf', 'Wenn die Klasse keine Konstruktoren besitzt', 'Wenn der Wert nur einmal angezeigt werden soll'], 0, 'Verkaufen() bündelt Prüfung und Bestandsänderung an genau einer Stelle.')
        ],
        tasks: [
          A.fill('Mache `Lager` öffentlich lesbar, aber nur innerhalb der Klasse änderbar.', 'public int Lager { get; {{private}} set; }', 'Das Schlüsselwort für „nur innerhalb dieser Klasse“.'),
          A.bug('Lager: Den letzten Artikel auf Lager (5 von 5) kann niemand kaufen.', 'csharp', [
            'var a = new Artikel(5);',
            'Console.WriteLine($"{a.Verkaufen(6)} {a.Verkaufen(5)} {a.Lager}");',
            'class Artikel {',
            '    public int Lager { get; private set; }',
            '    public Artikel(int l) { Lager = l; }',
            '    public bool Verkaufen(int m) {',
            '        if (m <= 0 || m >= Lager) return false;',
            '        Lager -= m; return true;',
            '    }',
            '}'
          ], { line: 6, kind: 'logik', fixes: [
            'if (m <= 0 || m > Lager) return false;',
            'if (m <= 0 || m < Lager) return false;',
            'if (m < 0 || m >= Lager) return false;',
            'if (m <= 0 && m > Lager) return false;'
          ], expect: 'False True 0' }, 'Darf man genau die vorhandene Lagermenge kaufen?', 'Erst bei m > Lager ist zu wenig da; >= blockiert den Kauf des letzten Stücks.')
        ]
      },

      /* ---------- 11. Vererbung, Polymorphie & Interfaces ---------- */
      {
        id: 'vererbung', standalone: true, domain: 'shop', stage: 3,
        title: 'Vererbung, Polymorphie und Interfaces: Artikelarten und Zahlungsmethoden',
        goal: 'Du leitest Klassen mit : ab, nutzt virtual, override und base(...), definierst Interfaces mit I-Präfix (IZahlungsmethode) und nutzt Polymorphie für erweiterbaren Code.',
        terms: ['Vererbung', ['Oberklasse und Unterklasse', 'Oberklasse', 'Unterklasse'], ['Überschreiben (Override)', 'Überschreiben', 'überschreibt'], 'Polymorphie', ['Schnittstelle (Interface)', 'Interface']],
        parts: [
          A.text('Doppelpunkt, virtual und override', 'In C# steht für **Vererbung** und **Interface**-Realisierung derselbe Doppelpunkt (`:`). Anders als in Java darf eine Methode nur dann überschrieben werden, wenn die Oberklasse sie ausdrücklich als **`virtual`** freigibt – und die Unterklasse muss **`override`** schreiben. Den Oberklassen-Konstruktor rufst du mit **`base(...)`** auf.'),
          A.bild('Vererbung beantwortet die Frage **„ist ein?“**: Ein Elektroauto ist ein Auto, hat alles, was ein Auto hat, und macht manches anders, es lädt statt zu tanken. Ein Auto **hat** einen Motor, ist aber keiner: Das ist keine Vererbung, sondern eine Beziehung. `class Lizenz : Artikel`: Eine Lizenz ist ein Artikel. Anders als in Java darf die Unterklasse nur überschreiben, was die Oberklasse mit `virtual` ausdrücklich freigibt, und sie kennzeichnet es mit `override`.'),
          C([
            'Artikel a = new Artikel("Headset", 3490);',
            'Artikel d = new DigitalArtikel("Lizenz", 9900);',
            'Console.WriteLine($"{a.Info()} | {d.Info()}");',
            'class Artikel {',
            '    protected string Name;',
            '    protected long PreisInCent;',
            '    public Artikel(string name, long preis) { Name = name; PreisInCent = preis; }',
            '    public virtual long VersandInCent() => 495;§virtual erlaubt Unterklassen das Überschreiben.',
            '    public string Info() => $"{Name}: {PreisInCent} + {VersandInCent()} Cent";',
            '}',
            'class DigitalArtikel : Artikel {§Doppelpunkt = Vererbung (--|> im UML).',
            '    public DigitalArtikel(string name, long preis) : base(name, preis) { }§base(...) ruft den Konstruktor der Oberklasse.',
            '    public override long VersandInCent() => 0;§override ist Pflicht und schützt vor Tippfehlern!',
            '}'
          ], 'Vererbung mit virtual, override und base()', { praxis: 'Weil override in C# Pflicht ist, erkennt der Compiler Tippfehler im Methodennamen sofort – anders als in Python oder JavaScript.' }),
          C([
            'IZahlungsmethode[] arten = { new PayPal(), new Rechnung() };',
            'foreach (var z in arten) Console.WriteLine($"{z.Name}: {z.GebuehrInCent(10000)} Cent");',
            'interface IZahlungsmethode {§Interfaces beginnen in C# nach Konvention immer mit einem großen I.',
            '    string Name { get; }',
            '    long GebuehrInCent(long betragInCent);',
            '}',
            'class PayPal : IZahlungsmethode {§Realisierung (..|> im UML).',
            '    public string Name => "PayPal";',
            '    public long GebuehrInCent(long b) => b * 249 / 10000 + 35;',
            '}',
            'class Rechnung : IZahlungsmethode {',
            '    public string Name => "Rechnung";',
            '    public long GebuehrInCent(long b) => 0;',
            '}'
          ], 'Interface IZahlungsmethode und Polymorphie', { praxis: 'In ASP.NET Core (Dependency Injection) ist fast jeder Dienst über ein I-Interface gekoppelt: IZahlungsdienst, ILagerService, IEmailSender.' }),
          A.table(['C#', 'Java', 'Python'], [
            ['`class Digital : Artikel`', '`class Digital extends Artikel`', '`class Digital(Artikel):`'],
            ['`: base(name, preis)`', '`super(name, preis);`', '`super().__init__(name, preis)`'],
            ['`virtual` + `override` (Pflicht)', '`@Override` (empfohlen)', 'einfach neu definieren'],
            ['`interface IZahlung` + `: IZahlung`', '`interface Zahlung` + `implements`', 'Duck Typing / `ABC`']
          ], 'Dasselbe in Java und Python', 'Weiter zum Vergleich: [Java, Modul 11](/code-lernen/kurs/java/vererbung/), [Python, Modul 11](/code-lernen/kurs/python/vererbung/) und [Modellieren: Polymorphie](/code-lernen/kurs/oop/poly/).')
        ],
        tips: [
          A.warn('Vergiss in der Oberklasse nicht `virtual`! Ohne `virtual` (oder `abstract`) verbietet der C#-Compiler `override` in der Unterklasse.')
        ],
        quiz: [
          A.q('Welche zwei Schlüsselwörter gehören in C# beim Überschreiben einer Methode zusammen?', ['virtual in der Oberklasse und override in der Unterklasse', 'extends in der Oberklasse und super in der Unterklasse', 'static in der Oberklasse und final in der Unterklasse', 'private in der Oberklasse und public in der Unterklasse'], 0, 'Ohne virtual darf die Methode nicht überschrieben werden; override bestätigt das Überschreiben.'),
          A.q('Wie heißt in C# das Gegenstück zu `super(...)` in Java?', ['base(...)', 'parent(...)', 'upper(...)', 'this(...)'], 0, 'base(...) ruft den Konstruktor oder Methoden der Basisklasse auf.'),
          A.q('Woran erkennst du nach C#-Namenskonvention sofort ein Interface?', ['Der Name beginnt mit einem großen I', 'Der Name steht komplett in Kleinbuchstaben', 'Der Name endet immer auf _Interface', 'Der Name beginnt mit einem Unterstrich'], 0, 'Das führende I (IEnumerable, IDisposable, IZahlungsmethode) ist fester .NET-Standard.')
        ],
        tasks: [
          A.fill('Leite `DigitalArtikel` von `Artikel` ab und rufe den Oberklassen-Konstruktor auf.', 'class DigitalArtikel {{:}} Artikel {\n    public DigitalArtikel(string n, long p) : {{base}}(n, p) { }\n}', 'Doppelpunkt für Vererbung, base für den Oberklassen-Konstruktor.'),
          A.fill('Überschreibe die virtuelle Methode `VersandInCent()` in der Unterklasse.', 'public {{override}} long VersandInCent() => 0;', 'Das Pflicht-Schlüsselwort in C# beim Überschreiben.')
        ]
      },

      /* ---------- 12. Exceptions ---------- */
      {
        concept: 'err', standalone: true, domain: 'shop', stage: 3,
        title: 'Exceptions: Fehler abfangen statt abstürzen',
        goal: 'Du fängst Exceptions mit try, catch und finally gezielt ab, löst eigene Exceptions mit throw aus und liest .NET-Stacktraces sicher.',
        terms: [['Ausnahme (Exception)', 'Exception'], 'Laufzeitfehler', 'Stacktrace'],
        parts: [
          A.text('Gezielt abfangen statt Absturz', 'Eine **Exception** meldet in C# einen **Laufzeitfehler** (z. B. `FormatException` beim Parsen oder `InvalidOperationException` bei leerem Lager). Anders als Java kennt C# keine „Checked Exceptions“ – du entscheidest selbst, wo `try`/`catch` sinnvoll ist.'),
          A.bild('Eine Exception ist ein **Feuermelder**: Wo etwas schiefgeht, wird Alarm ausgelöst, und der Alarm wandert die Aufrufkette hinauf, bis jemand zuständig ist. Findet sich niemand, stürzt das Programm ab. In C# muss niemand einen Alarm deklarieren, alle Exceptions sind „unchecked“. Umso wichtiger ist es, gezielt `FormatException` zu fangen statt pauschal `Exception`. Für Eingaben gibt es oft einen Weg ganz ohne Alarm: `int.TryParse` meldet mit `true` oder `false`, ob es geklappt hat.'),
          C([
            'string[] eingaben = { "2", "zwei", "5" };',
            'int gesamt = 0;',
            'foreach (string e in eingaben) {',
            '    try {',
            '        gesamt += int.Parse(e);§Bei "zwei" fliegt eine FormatException.',
            '    } catch (FormatException) {§Fängt genau diesen Fehlertyp.',
            '        Console.WriteLine($"Ungültige Menge: {e}");',
            '    }',
            '}',
            'Console.WriteLine($"Gesamt: {gesamt}");§2 + 5 = 7, kein Absturz.'
          ], 'try und catch bei Formulareingaben', { praxis: 'Bei Zahlen-Parsing nutzt man in C# meist int.TryParse – aber für Dateien, Datenbanken und Geschäftsregeln ist try/catch unverzichtbar.' }),
          C([
            'static void Entnehmen(int bestand, int menge) {',
            '    if (menge > bestand) throw new InvalidOperationException($"Nur noch {bestand} auf Lager");',
            '}',
            'try {',
            '    Entnehmen(3, 5);',
            '} catch (InvalidOperationException ex) {',
            '    Console.WriteLine($"Abgelehnt: {ex.Message}");',
            '} finally {§Läuft immer – mit oder ohne Fehler.',
            '    Console.WriteLine("Prüfung abgeschlossen");',
            '}'
          ], 'throw und finally', { praxis: 'In echten .NET-Services wirft die Lagerlogik InvalidOperationException oder ArgumentException, und der Web-Controller wandelt sie in HTTP 400/409 um.' }),
          A.table(['C#-Exception', 'Ursache', 'Beispiel'], [
            ['`NullReferenceException`', 'Zugriff auf ein Objekt, das `null` ist', '`ticket.Bearbeiter.Length` bei `null`'],
            ['`IndexOutOfRangeException`', 'Array-Index außerhalb `0 .. Length-1`', '`preise[preise.Length]`'],
            ['`FormatException`', 'Text lässt sich nicht parsen', '`int.Parse("zwei")`'],
            ['`ArgumentException`', 'ungültiger Methodenparameter', 'negativer Preis im Konstruktor']
          ], 'Die häufigsten Exceptions im .NET-Stacktrace'),
          A.table(['Dasselbe in anderen Kursen', 'Direktlink'], [
            ['Java: Exceptions', '[Java, Modul 12](/code-lernen/kurs/java/err/)'],
            ['Python: Exceptions', '[Python, Modul 12](/code-lernen/kurs/python/err/)']
          ], 'Sprachvergleich')
        ],
        tips: [
          A.warn('Fange immer die **spezifischste** Exception (`FormatException`, `InvalidOperationException`) statt blind `catch (Exception) {}`.')
        ],
        quiz: [
          A.q('Welche Exception wirft `int.Parse("zwei")` in C#?', ['FormatException', 'NumberFormatException', 'ValueError', 'TypeError'], 0, 'In C# heißt sie FormatException (in Java NumberFormatException, in Python ValueError).'),
          A.q('Wann läuft der `finally`-Block in C#?', ['Immer – mit oder ohne Exception', 'Nur wenn eine Exception aufgetreten ist', 'Nur wenn kein catch-Block gepasst hat', 'Nur wenn das Programm ohne Fehler läuft'], 0, 'finally garantiert Aufräumarbeiten (bei Dateien/DB auch mit using).'),
          A.q('Wie heißt in C# die Exception bei einem Methodenaufruf auf `null`?', ['NullReferenceException', 'NullPointerException', 'TypeError', 'EmptyObjectException'], 0, 'NullPointerException ist Java, in C# heißt sie NullReferenceException.')
        ],
        tasks: [
          A.fill('Fange gezielt die Exception ab, die `int.Parse("zwei")` in C# wirft.', '} catch ({{FormatException}} ex) {', 'Der C#-Typ für ungültiges Zahlenformat.'),
          A.fill('Löse eine Exception aus, wenn der Betrag negativ ist.', 'if (betrag < 0) {{throw}} new ArgumentException("Negativer Betrag");', 'Schlüsselwort zum Werfen einer Exception.')
        ]
      },

      /* ---------- 13. Architektur ---------- */
      {
        id: 'architektur', standalone: true, domain: 'shop', stage: 4,
        title: 'Zusammenhänge: Warenkorb, Position, Artikel und RabattRechner',
        goal: 'Du liest das 4-Klassen-Shop-Modell in C#, erkennst Single Responsibility, Komposition und Assoziation und verfolgst den Checkout quer durch die Klassen.',
        terms: ['Klassendiagramm', 'Sequenzdiagramm', 'Komposition', 'Assoziation', 'Single Responsibility'],
        parts: [
          A.text('Vier Klassen, eine Bestellung', 'Hier fügen sich alle Bausteine zum kompletten 4-Klassen-Shop zusammen – identisch zu Java, Python, JavaScript und dem Modellieren-Kurs (**Single Responsibility**: jede Klasse hat genau eine Aufgabe).'),
          A.bild('Mehrere Klassen arbeiten zusammen wie eine **Kfz-Werkstatt**: Der Serviceberater nimmt den Auftrag an, der Mechaniker repariert, das Lager liefert Teile. Jeder hat genau eine Aufgabe und spricht die anderen nur über klare Übergaben an. Im Shop sind das Warenkorb, Position, Artikel und RabattRechner. In C# gruppieren **Namespaces** die Abteilungen, und `using` öffnet die Tür zu einer anderen. Eine Datei darf mehrere Klassen enthalten, üblich ist aber eine Klasse pro Datei.'),
          A.uml('klasse Warenkorb\n  - positionen: List<Position>\n  + Hinzufuegen(a: Artikel, menge: int): void\n  + SummeInCent(): long\nklasse Position\n  - menge: int\n  + BetragInCent(): long\nklasse Artikel\n  - Name: string\n  - PreisInCent: long\nklasse RabattRechner\n  + RabattInCent(summeInCent: long): long\nWarenkorb "1" *-- "*" Position : enthält\nPosition "*" --> "1" Artikel', 'Das Shop-Klassendiagramm'),
          C([
            'var korb = new Warenkorb();',
            'korb.Hinzufuegen(new Artikel("Funkmaus", 1999), 2);',
            'korb.Hinzufuegen(new Artikel("Monitor 27 Zoll", 22900), 1);',
            'long summe = korb.SummeInCent();',
            'long rabatt = new RabattRechner().RabattInCent(summe);',
            'Console.WriteLine($"Summe {summe}, Rabatt {rabatt}, zu zahlen {summe - rabatt} Cent");',
            'class Artikel {',
            '    public string Name { get; }',
            '    public long PreisInCent { get; }',
            '    public Artikel(string name, long preis) { Name = name; PreisInCent = preis; }',
            '}',
            'class Position {',
            '    private readonly Artikel artikel;§Gerichtete Assoziation (* --> 1).',
            '    private readonly int menge;',
            '    public Position(Artikel a, int m) { artikel = a; menge = m; }',
            '    public long BetragInCent() => artikel.PreisInCent * menge;',
            '}',
            'class Warenkorb {',
            '    private readonly List<Position> positionen = new();§Komposition (1 *-- *).',
            '    public void Hinzufuegen(Artikel a, int m) => positionen.Add(new Position(a, m));',
            '    public long SummeInCent() { long s = 0; foreach (var p in positionen) s += p.BetragInCent(); return s; }',
            '}',
            'class RabattRechner {',
            '    public long RabattInCent(long summe) => summe >= 10000 ? summe * 10 / 100 : 0;',
            '}'
          ], 'Das 4-Klassen-Modell in C#', { praxis: 'readonly bei privaten Feldern entspricht final in Java: Die Referenz wird im Konstruktor gesetzt und kann danach nicht mehr ausgetauscht werden.' }),
          A.seq(['Main', 'Warenkorb', 'Position', 'Artikel', 'RabattRechner'], [
            ['Main', 'Warenkorb', 'SummeInCent()'],
            ['Warenkorb', 'Position', 'BetragInCent()'],
            ['Position', 'Artikel', 'PreisInCent'],
            ['Artikel', 'Position', '1999', 'ret'],
            ['Position', 'Warenkorb', '3998', 'ret'],
            ['Warenkorb', 'Main', '26898', 'ret'],
            ['Main', 'RabattRechner', 'RabattInCent(26898)'],
            ['RabattRechner', 'Main', '2689', 'ret']
          ], 'Der Aufruf im Sequenzdiagramm'),
          A.table(['Dasselbe Modell in anderen Kursen', 'Direktlink'], [
            ['Java, Modul 13', '[Java: Zusammenhänge](/code-lernen/kurs/java/architektur/)'],
            ['Python, Modul 13', '[Python: Zusammenhänge](/code-lernen/kurs/python/architektur/)'],
            ['Modellieren, Lektion 7', '[Modellieren: Entwurf](/code-lernen/kurs/oop/entwurf/)']
          ], 'Quer durch alle Sprachen')
        ],
        quiz: [
          A.q('Wofür steht `private readonly Artikel artikel;` in C#?', ['Das Feld ist privat und darf nur im Konstruktor gesetzt werden', 'Das Feld ist öffentlich lesbar und änderbar', 'Das Feld ist statisch und für alle Positionen gleich', 'Das Feld darf nur Zahlen speichern'], 0, 'readonly ist das C#-Gegenstück zu final in Java.'),
          A.q('Ab morgen gibt es 15 % Rabatt ab 200 Euro. Welche Klasse änderst du?', ['Nur RabattRechner', 'Warenkorb und RabattRechner', 'Artikel und Position', 'Alle vier Klassen'], 0, 'Single Responsibility: Rabattregeln leben an genau einer Stelle.')
        ],
        tasks: [
          A.fill('Ergänze den Typ der Positionsliste im Warenkorb.', 'private readonly List<{{Position}}> positionen = new();', 'Die Klasse der Elemente in der Liste.')
        ]
      },

      /* ---------- 14. Clean Code ---------- */
      {
        id: 'clean', standalone: true, domain: 'shop', stage: 4,
        title: 'Clean Code: lesbar schreiben, was andere lesen müssen',
        goal: 'Du erkennst unsauberen C#-Code (Magic Numbers, verschachtelte ifs, Wiederholungen) und wählst sauberes Refactoring bei gleichem Verhalten.',
        terms: ['Clean Code', 'Magic Number', 'Guard Clause', 'DRY', 'Single Responsibility', 'Refactoring'],
        parts: [
          A.text('Lesbarer C#-Code im Team', '**Clean Code** und **Refactoring** folgen in C# denselben Prinzipien wie in Java und Python: sprechende Namen mit Einheit (`preisInCent`), benannte Konstanten statt **Magic Numbers**, **Guard Clauses** statt tiefer Verschachtelung, **DRY** und **Single Responsibility**.'),
          C([
            'static string PruefeBestellung(int menge, int lager, bool bezahlt) {§Guard Clauses statt 3 Ebenen if/else.',
            '    if (menge <= 0) return "ungültige Menge";',
            '    if (menge > lager) return "nicht genug auf Lager";',
            '    if (!bezahlt) return "auf Zahlung warten";',
            '    return "versenden";',
            '}',
            'Console.WriteLine(PruefeBestellung(2, 5, true));'
          ], 'Guard Clauses in C#', { praxis: 'Jeder Sonderfall steigt sofort mit return aus – der Normalfall steht klar und uneingerückt am Ende.' })
        ],
        quiz: [
          A.q('Was ist eine Magic Number?', ['Unerklärte Zahl mitten im Code', 'Zufallszahl aus Random.Next()', 'Eine benannte Konstante const', 'Der Rückgabewert einer Methode'], 0, 'Benannte Konstanten machen klar, wofür 5000 oder 495 steht.'),
          A.q('Was darf sich bei einem Refactoring ändern?', ['Nur die Struktur, niemals das Verhalten', 'Struktur und Ausgabe gleichzeitig', 'Nur die Kommentare im Code', 'Alle Methodennamen der öffentlichen API'], 0, 'Refactoring verbessert Lesbarkeit bei identischem Ergebnis.')
        ],
        tasks: [
          A.choose('Beide Varianten rechnen dasselbe. Welche ist sauberer?', 'csharp', [
            ['int a = 3; int b = 1999; int c = a * b; Console.WriteLine(c);'],
            ['int menge = 3; int preisInCent = 1999; int summeInCent = menge * preisInCent; Console.WriteLine(summeInCent);']
          ], { a: 1, expect: '5997' }, 'Welche Namen erklären Einheit und Bedeutung von selbst?', 'Sprechende Namen mit Einheit machen sofort klar, dass in Cent gerechnet wird.'),
          A.choose('Alle Varianten liefern dasselbe. Welche ist am saubersten?', 'csharp', [
            ['static bool IstLieferbar(int l) { if (l > 0) { return true; } else { return false; } }', 'Console.WriteLine(IstLieferbar(3));'],
            ['static bool IstLieferbar(int l) => l > 0;', 'Console.WriteLine(IstLieferbar(3));']
          ], { a: 1, expect: 'True' }, 'Was liefert l > 0 bereits selbst?', 'Der Vergleich ist bereits ein bool – die Einzeiler-Methode mit => ist klar und fehlerfrei.'),
          A.choose('Beide Varianten berechnen die Versandkosten gleich. Welche folgt DRY?', 'csharp', [
            ['Console.WriteLine(3000 >= 5000 ? 0 : 495);', 'Console.WriteLine(7200 >= 5000 ? 0 : 495);'],
            ['static long Versand(long w) => w >= 5000 ? 0 : 495;', 'Console.WriteLine(Versand(3000));', 'Console.WriteLine(Versand(7200));']
          ], { a: 1, expect: '495\n0' }, 'Wo steht die Versandregel nur einmal?', 'DRY: Die Methode Versand() bündelt die Regel an genau einer Stelle.')
        ]
      },

      /* ---------- 15. Bug-Arena ---------- */
      {
        id: 'bugs', standalone: true, domain: 'shop', stage: 4,
        title: 'Bug-Arena: Fehler finden und beheben',
        goal: 'Du findest in fremdem C#-Code die fehlerhafte Zeile, bestimmst die Fehlerart (Syntax, Laufzeit, Logik) und wählst den richtigen Fix.',
        terms: ['Syntaxfehler', 'Laufzeitfehler', 'Logikfehler', 'Off-by-one-Fehler', 'Debugging'],
        parts: [
          A.text('Fehlersuche wie in der Prüfung', 'Geh beim **Debugging** systematisch vor: **Wo** liegt die Ursache, **welche Fehlerart** ist es (**Syntaxfehler**, **Laufzeitfehler** oder **Logikfehler**), und was ist der **kleinste richtige Fix**? Typische C#-Fallen sind der **Off-by-one-Fehler** (`<= Length`), `NullReferenceException`, Ganzzahl-Division und Operator-Priorität.')
        ],
        quiz: [
          A.q('Ein C#-Programm startet gar nicht, weil `int` statt `bool` im `if` steht. Welche Fehlerart?', ['Syntaxfehler', 'Laufzeitfehler', 'Logikfehler', 'Netzwerkfehler'], 0, 'Der C#-Compiler prüft Typen schon vor dem Start.'),
          A.q('Das Programm rechnet ohne Absturz 4445 statt 4045 Cent. Welche Fehlerart?', ['Logikfehler', 'Syntaxfehler', 'Laufzeitfehler', 'Compilerfehler'], 0, 'Kein Abbruch, aber falsches Ergebnis = Logikfehler.')
        ],
        tasks: [
          A.bug('Ticketsystem: Beim Zählen der zugewiesenen Tickets stürzt das Programm mit NullReferenceException ab.', 'csharp', [
            'string[] bearbeiter = { "m.weber", null, "s.kaya" };',
            'int zugewiesen = 0;',
            'foreach (string name in bearbeiter) {',
            '    if (name.Length > 0) zugewiesen++;',
            '}',
            'Console.WriteLine(zugewiesen);'
          ], { line: 3, kind: 'laufzeit', fixes: [
            'if (name != null && name.Length > 0) zugewiesen++;',
            'if (name.Length > 0 && name != null) zugewiesen++;',
            'if (name != null || name.Length > 0) zugewiesen++;',
            'if (name == null) zugewiesen++;'
          ], expect: '2' }, 'In welcher Reihenfolge prüft &&, und was passiert bei null.Length?', 'name != null muss links stehen, damit && bei null sofort abbricht.'),
          A.bug('Kasse: 10 % Rabatt auf Ware + Versand soll 4045 Cent ergeben, nicht 4445.', 'csharp', [
            'int preis = 4000;',
            'int versand = 495;',
            'int gesamt = preis + versand * 90 / 100;',
            'Console.WriteLine(gesamt);'
          ], { line: 2, kind: 'logik', fixes: [
            'int gesamt = (preis + versand) * 90 / 100;',
            'int gesamt = preis + (versand * 90) / 100;',
            'int gesamt = (preis + versand) * 10 / 100;',
            'int gesamt = preis * 90 / 100 + versand;'
          ], expect: '4045' }, 'Punkt vor Strich: Worauf wirkt * 90 / 100 ohne Klammern?', 'Erst (preis + versand) addieren, dann mit 90 / 100 rabattieren.')
        ]
      },

      /* ---------- 16. Vertiefung: LINQ & Lambdas ---------- */
      {
        id: 'adv', standalone: true, domain: 'tickets', stage: 4,
        title: 'Vertiefung: LINQ und Lambdas im Ticketsystem',
        goal: 'Du filterst, transformierst und zählst Listen mit LINQ (Where, Select, Count, Sum, OrderBy) und Lambdas (t => …).',
        terms: ['Lambda'],
        parts: [
          A.text('LINQ: Abfragen wie SQL direkt im C#-Code', '**LINQ** (Language Integrated Query) verbindet C#-Listen mit einer Abfragesprache ähnlich SQL – nur typsicher vom Compiler geprüft. Jede Station bekommt ein kurzes **Lambda** (`t => …`).'),
          A.bild('LINQ ist ein **Förderband mit Stationen**: `Where` lässt nur passende Tickets durch, `OrderBy` sortiert, `Select` formt jedes um. Das Band läuft erst los, wenn am Ende jemand das Ergebnis abholt, etwa mit `ToList()` oder `Count()`.'),
          C([
            'using System.Linq;',
            'var tickets = new List<Ticket> {',
            '    new(501, "Drucker", 3, "offen"),',
            '    new(502, "Server down", 1, "in Arbeit"),',
            '    new(504, "VPN bricht ab", 2, "offen")',
            '};',
            'var offeneTitel = tickets§Fließband über die Ticketliste.',
            '    .Where(t => t.Status == "offen")§Filter: nur offene Tickets.',
            '    .OrderBy(t => t.Prio)§Sortieren: wichtigste Priorität (kleinste Zahl) zuerst.',
            '    .Select(t => t.Titel);§Umwandeln: nur noch die Titel.',
            'Console.WriteLine(string.Join(", ", offeneTitel));§VPN bricht ab, Drucker',
            'Console.WriteLine($"Offen: {tickets.Count(t => t.Status == "offen")}");§Direkt zählen.',
            'record Ticket(int Id, string Titel, int Prio, string Status);§record: kompakte Datenklasse in einer Zeile.'
          ], 'LINQ am IT-Ticketsystem', { praxis: 'In fast jedem modernen C#/.NET-Projekt laufen Datenbankabfragen (Entity Framework Core) und Listen-Auswertungen komplett über LINQ.' }),
          A.table(['LINQ (C#)', 'Java Stream', 'SQL'], [
            ['`.Where(t => …)`', '`.filter(t -> …)`', '`WHERE …`'],
            ['`.Select(t => …)`', '`.map(t -> …)`', '`SELECT …`'],
            ['`.OrderBy(t => …)`', '`.sorted(…)`', '`ORDER BY …`'],
            ['`.Count()` / `.Sum()`', '`.count()` / `.sum()`', '`COUNT(*)` / `SUM(…)`']
          ], 'LINQ im Vergleich zu Java Streams und SQL', 'Weiter zum Vergleich: [Java, Modul 16: Streams](/code-lernen/kurs/java/adv/) und [SQL: Filtern mit WHERE](/code-lernen/kurs/sql/where/).')
        ],
        quiz: [
          A.q('Welche LINQ-Methode entspricht der SQL-Klausel `WHERE`?', ['Where(t => …)', 'Select(t => …)', 'OrderBy(t => …)', 'First(t => …)'], 0, 'Where filtert Elemente nach einer Bedingung.'),
          A.q('Was macht `.Select(t => t.Titel)` in LINQ?', ['Wandelt jedes Ticket in seinen Titel (string) um', 'Sortiert die Tickets alphabetisch nach Titel', 'Löscht alle Tickets ohne Titel aus der Liste', 'Zählt, wie viele Tickets denselben Titel haben'], 0, 'Select entspricht map in Java/JavaScript und SELECT in SQL.')
        ],
        tasks: [
          A.fill('Filtere mit LINQ alle kritischen Tickets (Priorität 1).', 'var kritisch = tickets.{{Where}}(t => t.Prio == 1);', 'LINQ-Methode zum Filtern (wie in SQL).')
        ]
      }
    ]
  });
})();
