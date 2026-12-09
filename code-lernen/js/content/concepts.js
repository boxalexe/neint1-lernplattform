/* Gemeinsame Konzepte: gelten in jeder Sprache gleich. Eine Sprach-Lektion setzt ihre Code-Beispiele darauf auf. */
(function () {
  'use strict';
  const A = window.Academy;

  /* ================= 1. Ausgabe ================= */
  A.concept({
    id: 'hello', stage: 1, title: 'Dein erstes Programm: Ausgabe',
    goal: 'Du verstehst, was ein Programm ist, wie es abläuft, und du bringst den Computer dazu, etwas auszugeben.',
    // Wird im Sprachvergleich über den Code-Karten gezeigt. Quiz, Übungen und Stolperfallen stehen in den Lektionen.
    idea: [A.text('Die Idee dahinter', 'Ein Programm ist eine Anleitung, die der Computer von oben nach unten ausführt, genau so, wie sie dasteht. Die Ausgabe heißt in jeder Sprache anders (`print`, `console.log`, `System.out.println`, `Console.WriteLine`, `printf`, `cout`), gemeint ist überall dasselbe wie `AUSGABE` im Pseudocode. Achte im Vergleich auf die **Syntax**: Semikolon am Zeilenende, Klammern um die Argumente, und wo das Programm beginnt: in einer `main`-Funktion (Java, C, C++, klassisches C#) oder einfach in der ersten Zeile (Python, JavaScript und C# mit Top-Level-Statements). Grundlagen: [Ausgabe und Ablauf](/code-lernen/kurs/pseudo/hello/).')]
  });

  /* ================= 2. Variablen ================= */
  A.concept({
    id: 'vars', stage: 1, title: 'Variablen und Datentypen',
    goal: 'Du kannst Werte speichern, benennen und wieder verwenden und weißt, welche Arten von Werten es gibt.',
    // Wird im Sprachvergleich über den Code-Karten gezeigt. Quiz, Übungen und Stolperfallen stehen in den Lektionen.
    idea: [A.text('Die Idee dahinter', 'Eine Variable ist ein beschriftetes Fach: der Name außen, der Wert innen. Im Vergleich siehst du den größten Unterschied der Sprachen. **Statisch typisierte** Sprachen (Java, C#, C, C++) verlangen den Datentyp bei der Deklaration (`int menge = 2;`), und er bleibt fest. C# erlaubt mit `var`, den Typ wegzulassen, er steht trotzdem fest. **Dynamisch typisierte** Sprachen (Python, JavaScript) leiten den Typ aus dem Wert ab, dieselbe Variable darf später einen Wert anderen Typs bekommen. Die Zuweisung schreiben alle mit `=`, im Pseudocode steht `<-`. Grundlagen: [Variablen und Eingabe](/code-lernen/kurs/pseudo/vars/).')]
  });

  /* ================= 3. Rechnen und Vergleichen ================= */
  A.concept({
    id: 'ops', stage: 1, title: 'Rechnen, Vergleichen und Verknüpfen',
    goal: 'Du kannst mit Operatoren rechnen, Werte vergleichen und Bedingungen mit UND, ODER und NICHT verknüpfen.',
    // Sprachvergleich: Die Sprachkurse behandeln Operatoren in der Lektion „vars“, darum zeigt der Vergleich dieses gemeinsame Beispiel (geprüft mit echten Compilern)
    compareFrom: 'vars',
    compareCode: {
      python: A.code('python', ['preis_in_cent = 1999', 'menge = 3', 'summe = preis_in_cent * menge§Rechnen: 5997', 'euro = summe // 100§`//` teilt ganzzahlig: 59. Ein einfaches `/` ergäbe 59.97.', 'cent = summe % 100§`%` liefert den Rest (Modulo): 97.', 'versandfrei = summe >= 5000§Ein Vergleich ergibt einen Wahrheitswert.', 'gleich = menge == 3§Ein `=` weist zu, zwei `==` vergleichen.', 'stammkunde = False', 'rabatt = versandfrei and stammkunde§UND heißt in Python `and`: beide müssen wahr sein.', 'hinweis = versandfrei or stammkunde§ODER heißt `or`: einer reicht.', 'neukunde = not stammkunde§NICHT heißt `not`.', 'print(f"{euro},{cent} EUR", versandfrei, gleich, rabatt, hinweis, neukunde)§Ausgabe: 59,97 EUR True True False True True. Python schreibt True und False groß.'], 'Python'),
      javascript: A.code('javascript', ['const preisInCent = 1999;', 'const menge = 3;', 'const summe = preisInCent * menge;§Rechnen: 5997', 'const euro = Math.floor(summe / 100);§JavaScript kennt nur eine Zahlenart: `/` ergibt 59.97, `Math.floor` rundet ab.', 'const cent = summe % 100;§`%` liefert den Rest (Modulo): 97.', 'const versandfrei = summe >= 5000;', 'const gleich = menge === 3;§Drei Gleichheitszeichen vergleichen Wert **und** Typ. `==` wandelt vorher um: `"3" == 3` ist true.', 'const stammkunde = false;', 'const rabatt = versandfrei && stammkunde;§UND: `&&`', 'const hinweis = versandfrei || stammkunde;§ODER: `||`', 'const neukunde = !stammkunde;§NICHT: `!`', 'console.log(`${euro},${cent} EUR`, versandfrei, gleich, rabatt, hinweis, neukunde);§Ausgabe: 59,97 EUR true true false true true'], 'JavaScript'),
      java: A.code('java', ['int preisInCent = 1999;', 'int menge = 3;', 'int summe = preisInCent * menge;§Rechnen: 5997', 'int euro = summe / 100;§Zwei int: Ganzzahldivision, die Nachkommastellen fallen weg: 59.', 'int cent = summe % 100;§`%` liefert den Rest (Modulo): 97.', 'boolean versandfrei = summe >= 5000;', 'boolean gleich = menge == 3;§`==` vergleicht. Bei Strings nimmt man `equals`.', 'boolean stammkunde = false;', 'boolean rabatt = versandfrei && stammkunde;§`&&` prüft kurzschlüssig: Ist links false, wird rechts nicht mehr ausgewertet.', 'boolean hinweis = versandfrei || stammkunde;§ODER: `||`', 'boolean neukunde = !stammkunde;§NICHT: `!`', 'System.out.println(euro + "," + cent + " EUR " + versandfrei + " " + gleich + " " + rabatt + " " + hinweis + " " + neukunde);§Ausgabe: 59,97 EUR true true false true true'], 'Java'),
      csharp: A.code('csharp', ['int preisInCent = 1999;', 'int menge = 3;', 'int summe = preisInCent * menge;§Rechnen: 5997', 'int euro = summe / 100;§Wie in Java: Ganzzahldivision, 59.', 'int cent = summe % 100;§`%` liefert den Rest (Modulo): 97.', 'bool versandfrei = summe >= 5000;§Der Typ heißt in C# `bool`, nicht boolean.', 'bool gleich = menge == 3;§Bei Strings vergleicht `==` in C# den Inhalt, anders als in Java.', 'bool stammkunde = false;', 'bool rabatt = versandfrei && stammkunde;§UND: `&&`', 'bool hinweis = versandfrei || stammkunde;§ODER: `||`', 'bool neukunde = !stammkunde;§NICHT: `!`', 'Console.WriteLine($"{euro},{cent} EUR {versandfrei} {gleich} {rabatt} {hinweis} {neukunde}");§Ausgabe: 59,97 EUR True True False True True. C# schreibt Wahrheitswerte bei der Ausgabe groß.'], 'C#'),
      c: A.code('c', ['int preisInCent = 1999;', 'int menge = 3;', 'int summe = preisInCent * menge;§Rechnen: 5997', 'int euro = summe / 100;§Ganzzahldivision: 59.', 'int cent = summe % 100;§`%` liefert den Rest (Modulo): 97.', 'bool versandfrei = summe >= 5000;§`bool`, `true` und `false` gibt es in C erst mit `#include <stdbool.h>`.', 'bool gleich = menge == 3;', 'bool stammkunde = false;', 'bool rabatt = versandfrei && stammkunde;§UND: `&&`', 'bool hinweis = versandfrei || stammkunde;§ODER: `||`', 'bool neukunde = !stammkunde;§NICHT: `!`', 'printf("%d,%02d EUR %d %d %d %d %d\\n", euro, cent, versandfrei, gleich, rabatt, hinweis, neukunde);§Ausgabe: 59,97 EUR 1 1 0 1 1. In C ist wahr einfach 1 und falsch 0.'], 'C'),
      cpp: A.code('cpp', ['int preisInCent = 1999;', 'int menge = 3;', 'int summe = preisInCent * menge;§Rechnen: 5997', 'int euro = summe / 100;§Ganzzahldivision: 59.', 'int cent = summe % 100;§`%` liefert den Rest (Modulo): 97.', 'bool versandfrei = summe >= 5000;§`bool` ist in C++ fest eingebaut.', 'bool gleich = menge == 3;', 'bool stammkunde = false;', 'bool rabatt = versandfrei && stammkunde;§UND: `&&` (C++ erlaubt auch das Wort `and`)', 'bool hinweis = versandfrei || stammkunde;§ODER: `||` (oder `or`)', 'bool neukunde = !stammkunde;§NICHT: `!` (oder `not`)', 'cout << euro << "," << cent << " EUR " << boolalpha << versandfrei << " " << gleich << " " << rabatt << " " << hinweis << " " << neukunde << "\\n";§Ausgabe: 59,97 EUR true true false true true. Ohne `boolalpha` gäbe `cout` 1 und 0 aus.'], 'C++')
    },
    // Wird im Sprachvergleich über den Code-Karten gezeigt. Quiz, Übungen und Stolperfallen stehen in den Lektionen.
    idea: [A.text('Die Idee dahinter', 'Rechnen, vergleichen und verknüpfen funktioniert überall gleich, mit drei Stellen, an denen sich die Sprachen unterscheiden. **Division**: Bei zwei ganzen Zahlen ergibt `7 / 2` in Java, C#, C und C++ den Wert 3, die Nachkommastellen fallen weg. Python und JavaScript liefern 3.5, Python hat für das ganzzahlige Teilen eigens `//`. **UND, ODER, NICHT** heißen `&&`, `||` und `!`, nur Python schreibt `and`, `or` und `not`. **Gleichheit** prüft `==`, in JavaScript nimmt man `===`, weil `==` vorher den Typ umwandelt. Grundlagen: [Rechnen und Vergleichen](/code-lernen/kurs/pseudo/ops/).')]
  });

  /* ================= 4. Entscheidungen ================= */
  A.concept({
    id: 'cond', stage: 2, title: 'Entscheidungen: if und else',
    goal: 'Du kannst ein Programm je nach Situation unterschiedliche Wege gehen lassen.',
    // Wird im Sprachvergleich über den Code-Karten gezeigt. Quiz, Übungen und Stolperfallen stehen in den Lektionen.
    idea: [A.text('Die Idee dahinter', 'Eine Verzweigung ist eine Weiche: Die Bedingung wird geprüft, und genau ein Zweig läuft. Im Vergleich unterscheidet sich nur die Form. Python markiert den Block durch **Einrückung** und schreibt `elif`, alle anderen setzen den Block in **geschweifte Klammern**, die Bedingung in runde Klammern und schreiben `else if`. Für viele feste Einzelwerte gibt es zusätzlich `switch` (in Python `match`). Grundlagen: [Entscheidungen mit WENN](/code-lernen/kurs/pseudo/cond/).')]
  });

  /* ================= 5. Schleifen ================= */
  A.concept({
    id: 'loops', stage: 2, title: 'Schleifen: Dinge wiederholen',
    goal: 'Du kannst Anweisungen automatisch wiederholen lassen, mit Zähler oder mit Bedingung.',
    // Wird im Sprachvergleich über den Code-Karten gezeigt. Quiz, Übungen und Stolperfallen stehen in den Lektionen.
    idea: [A.text('Die Idee dahinter', 'Eine **Zählschleife** nimmst du, wenn die Anzahl feststeht, eine **Bedingungsschleife**, wenn nur das Ende bekannt ist. Im Vergleich: Java, C#, C, C++ und JavaScript schreiben die Zählschleife mit drei Teilen, `for (int i = 0; i < 5; i++)`, also Start, Laufbedingung und Schritt. Python zählt mit `range(5)`, das die 5 selbst nicht mehr enthält. Für jedes Element einer Liste: `for x in liste` (Python), `for (String x : liste)` (Java), `for (auto x : liste)` (C++), `foreach (var x in liste)` (C#), `for (const x of liste)` (JavaScript), C kennt nur die Zählschleife. Eine fußgesteuerte Schleife (`do … while`) gibt es überall außer in Python. Grundlagen: [Schleifen](/code-lernen/kurs/pseudo/loops/).')]
  });

  /* ================= 6. Funktionen ================= */
  A.concept({
    id: 'funcs', stage: 2, title: 'Funktionen: Code wiederverwenden',
    goal: 'Du kannst eigene Funktionen schreiben und aufrufen und verstehst Parameter und Rückgabewert.',
    // Wird im Sprachvergleich über den Code-Karten gezeigt. Quiz, Übungen und Stolperfallen stehen in den Lektionen.
    idea: [A.text('Die Idee dahinter', 'Eine Funktion ist ein Automat: Parameter hinein, Rückgabewert heraus. Im Vergleich: Die statisch typisierten Sprachen schreiben den Rückgabetyp vor den Namen (`int versand(int warenwert)`) und `void`, wenn nichts zurückkommt. Python beginnt mit `def`, JavaScript mit `function`. In Java und C# steht jede Funktion in einer Klasse und heißt dort **Methode**, `static` bedeutet: Aufruf ohne Objekt. Grundlagen: [Funktionen](/code-lernen/kurs/pseudo/funcs/).')]
  });

  /* ================= 7. Sammlungen ================= */
  A.concept({
    id: 'coll', stage: 3, title: 'Listen, Arrays und Texte',
    goal: 'Du kannst viele Werte in einer Sammlung speichern, auf einzelne Werte zugreifen und alle durchlaufen.',
    // Wird im Sprachvergleich über den Code-Karten gezeigt. Quiz, Übungen und Stolperfallen stehen in den Lektionen.
    idea: [A.text('Die Idee dahinter', 'Eine Liste ist eine Reihe nummerierter Fächer, und der Index beginnt in allen sechs Sprachen bei 0. Im Vergleich: Ein **Array** hat eine feste Größe (Java, C#, C, C++), eine **Liste** wächst mit (`ArrayList` in Java, `List<T>` in C#, `vector` in C++). In Python (`list`) und JavaScript (`Array`) wachsen Listen immer. Die Länge heißt `len(l)`, `l.length`, `l.size()`, `l.Count` oder `l.Length`, in C muss man sie selbst mitführen. Grundlagen: [Listen](/code-lernen/kurs/pseudo/coll/).')]
  });

  /* ================= 8. Klassen und Objekte ================= */
  A.concept({
    id: 'oop', stage: 3, title: 'Klassen und Objekte',
    goal: 'Du verstehst die Idee der Objektorientierung und kannst eine einfache Klasse mit Attributen und Methoden schreiben.',
    // Wird im Sprachvergleich über den Code-Karten gezeigt. Quiz, Übungen und Stolperfallen stehen in den Lektionen.
    idea: [A.text('Die Idee dahinter', 'Die Klasse ist der Bauplan, das Objekt das gebaute Haus, der Konstruktor das Bauen, und die Variable hält nur die Adresse. Im Vergleich: Ein Objekt entsteht mit `new` (Java, C#, JavaScript, in C++ auch ohne), in Python durch den Aufruf der Klasse wie eine Funktion. Auf die eigenen Attribute zeigt `this`, in Python `self`, das dort als erster Parameter jeder Methode ausdrücklich dasteht. C kennt keine Klassen, sondern nur `struct`: gebündelte Daten ohne Methoden. Grundlagen: [Klasse, Objekt und UML-Kasten](/code-lernen/kurs/oop/warum/).')]
  });

  /* ================= 9. Fehler ================= */
  A.concept({
    id: 'err', stage: 4, title: 'Fehler verstehen und behandeln',
    goal: 'Du erkennst, welche Arten von Fehlern es gibt, liest Fehlermeldungen richtig und kannst Ausnahmen abfangen.',
    // Wird im Sprachvergleich über den Code-Karten gezeigt. Quiz, Übungen und Stolperfallen stehen in den Lektionen.
    idea: [A.text('Die Idee dahinter', 'Es gibt drei Fehlerarten: **Syntaxfehler** (das Programm startet nicht), **Laufzeitfehler** (es bricht ab) und **Logikfehler** (es rechnet falsch, ohne Meldung). Gegen erwartbare Laufzeitfehler hilft die Ausnahmebehandlung: `try … catch`, in Python `try … except`. Fange gezielt den erwarteten Typ ab, nicht pauschal alles, sonst versteckst du Fehler. C hat keine Ausnahmen: Funktionen melden Fehler über Rückgabewerte wie `-1` oder `NULL`, die man nach jedem Aufruf prüfen muss. Grundlagen: [Schreibtischtest und Fehlersuche](/code-lernen/kurs/pseudo/schreibtisch/).')]
  });

  /* ================= Glossar ================= */
  [
    ['Algorithmus', 'Eine eindeutige Schrittfolge, die ein Problem löst, z. B. ein Rezept oder das Verfahren zum Sortieren einer Liste.'],
    ['Anweisung', 'Ein einzelner Befehl in einem Programm, z. B. eine Ausgabe oder eine Zuweisung.'],
    ['Argument', 'Der konkrete Wert, den du beim **Aufruf** einer Funktion übergibst (`quadrat(7)`: 7 ist das Argument).'],
    ['Array', 'Eine Sammlung mit fester Größe, in der die Elemente über einen Index (ab 0) erreichbar sind. Verwandt mit der **Liste**.'],
    ['Attribut', 'Eine Eigenschaft eines Objekts, also eine Variable, die zu einer Klasse gehört (`name`, `alter`).'],
    ['Ausnahme (Exception)', 'Ein Fehlerereignis zur Laufzeit, das man mit `try`/`catch` abfangen kann.'],
    ['Bedingung', 'Ein Ausdruck, der WAHR oder FALSCH ergibt, z. B. `alter >= 18`.'],
    ['Block', 'Eine Gruppe zusammengehöriger Anweisungen, z. B. der Körper einer Schleife oder eines if-Zweigs.'],
    ['Boolean (Wahrheitswert)', 'Ein Datentyp mit nur zwei Werten: WAHR (true) und FALSCH (false).'],
    ['Compiler', 'Ein Programm, das den ganzen Quellcode vor dem Start übersetzt: bei C und C++ in Maschinencode, bei Java und C# in einen Zwischencode (Bytecode), den eine Laufzeitumgebung ausführt.'],
    ['Datentyp', 'Beschreibt, welche Art von Wert eine Variable hält (ganze Zahl, Kommazahl, Text oder Wahrheitswert).'],
    ['Debugging', 'Die Suche und Beseitigung von Fehlern („Bugs“) im Programm.'],
    ['Fremdschlüssel', 'In SQL: Eine Spalte, die auf den Primärschlüssel einer anderen Tabelle verweist und so Daten verknüpft.'],
    ['Funktion', 'Ein benannter, wiederverwendbarer Codeblock, der Parameter entgegennimmt und einen Wert zurückgeben kann.'],
    ['IDE', 'Integrierte Entwicklungsumgebung: Editor, Compiler oder Interpreter, Debugger und Projektverwaltung in einem Programm, z. B. IntelliJ IDEA, VS Code oder Visual Studio.'],
    ['Index', 'Die Nummer eines Elements in einer Liste. Sie beginnt bei 0.'],
    ['Instanz', 'Ein konkretes Objekt einer Klasse. „Instanziieren“ heißt, ein Objekt aus der Klasse zu erzeugen.'],
    ['Interpreter', 'Ein Programm, das Quellcode **zeilenweise direkt ausführt**, ohne vorher alles zu übersetzen (z. B. Python, JavaScript).'],
    ['Kapselung', 'Daten eines Objekts werden verborgen und nur über Methoden verändert. Das schützt vor ungültigen Zuständen.'],
    ['Klasse', 'Ein Bauplan für Objekte: legt Attribute und Methoden fest.'],
    ['Kommentar', 'Text im Quellcode, den der Computer ignoriert und der Menschen etwas erklärt (`//` oder `#`).'],
    ['Konstante', 'Eine Variable, deren Wert sich nach dem Setzen nicht mehr ändern darf (z. B. `PI`).'],
    ['Konstruktor', 'Spezielle Methode, die beim Erzeugen eines Objekts läuft und Anfangswerte setzt.'],
    ['Methode', 'Eine Funktion, die zu einer Klasse bzw. einem Objekt gehört.'],
    ['Operator', 'Ein Zeichen oder Wort, das eine Operation ausführt: `+`, `*`, `==`, `UND`.'],
    ['Parameter', 'Der Platzhalter in der Definition einer Funktion, der beim Aufruf einen Wert bekommt.'],
    ['Polymorphie', '„Vielgestaltigkeit“: Derselbe Methodenaufruf verhält sich je nach tatsächlichem Objekt unterschiedlich (`tier.laut()` bei Hund und Katze).'],
    ['Primärschlüssel', 'In SQL: Die Spalte (oder Spaltenkombination), die jede Zeile einer Tabelle eindeutig kennzeichnet, meist `id`.'],
    ['Pseudocode', 'Eine sprachunabhängige, menschenlesbare Beschreibung eines Algorithmus, nicht ausführbar im strengen Sinn, aber gut zum Planen.'],
    ['Quellcode', 'Der von Menschen geschriebene Programmtext.'],
    ['Referenz', 'Ein Verweis auf ein Objekt oder einen Wert im Speicher, statt einer Kopie.'],
    ['Rekursion', 'Eine Funktion ruft sich **selbst** auf, mit einem kleineren Teilproblem, bis ein einfacher Fall (Abbruchbedingung) erreicht ist.'],
    ['Rückgabewert', 'Das Ergebnis, das eine Funktion mit `return` an den Aufrufer liefert.'],
    ['Schleife', 'Wiederholt einen Block mehrmals, z. B. `for` oder `while`.'],
    ['Schnittstelle (Interface)', 'Beschreibt, **welche Methoden** eine Klasse anbieten muss, ohne zu sagen, **wie** sie arbeiten.'],
    ['Scope (Gültigkeitsbereich)', 'Der Bereich, in dem eine Variable sichtbar ist, z. B. nur innerhalb einer Funktion.'],
    ['String', 'Datentyp für Text, also eine Folge von Zeichen.'],
    ['Syntax', 'Die Schreibregeln (Grammatik) einer Programmiersprache.'],
    ['UML', 'Unified Modeling Language: eine genormte Zeichensprache für Diagramme, z. B. Klassendiagramme und Sequenzdiagramme.'],
    ['Variable', 'Ein benannter Speicherplatz für einen Wert, der sich ändern kann.'],
    ['Vererbung', 'Eine Klasse übernimmt Attribute und Methoden einer anderen und ergänzt eigene (Hund erbt von Tier).'],
    ['Zeiger (Pointer)', 'In C und C++: eine Variable, die die **Speicheradresse** einer anderen Variable enthält.'],
    ['Zuweisung', 'Das Speichern eines Werts in einer Variable, meist mit `=`.']
  ].forEach(([n, t]) => A.term(n, t));

  /* ================= Pseudocode: Kurzübersicht und Beispiele ================= */
  A.pseudoRef = [
    'x <- 5                 Zuweisung (auch ←, := oder SETZE x AUF 5)',
    'AUSGABE a, b           Ausgabe, Komma = Leerzeichen dazwischen',
    'EINGABE x              Wert einlesen (Eingaben unten ins Feld, eine pro Zeile)',
    'WENN … DANN … SONST WENN … DANN … SONST … ENDE WENN',
    'SOLANGE bedingung … ENDE SOLANGE',
    'WIEDERHOLE … BIS bedingung          hört auf, sobald die Bedingung WAHR ist',
    'WIEDERHOLE … SOLANGE bedingung      macht weiter, solange die Bedingung WAHR ist',
    'FÜR i VON 1 BIS 10 [SCHRITT 2] … ENDE FÜR',
    'FÜR JEDES element IN liste … ENDE FÜR',
    'FUNKTION name(a, b) … GIB ZURÜCK wert … ENDE FUNKTION',
    'Listen: [1, 2, 3]   liste[0] (Index ab 0)   LÄNGE(liste)   ANHÄNGEN(liste, wert)',
    'Rechnen: + - * /  DIV (ganzzahlig)  MOD (Rest)',
    'Vergleichen: = != < > <= >=     Verknüpfen: UND ODER NICHT',
    'Werte: 42  3.14  "Text"  WAHR  FALSCH',
    'Eingebaut: BETRAG WURZEL ABRUNDEN AUFRUNDEN RUNDEN MAX MIN TEXT ZAHL',
    'Kommentare: // … oder # …'
  ].join('\n');
  A.pseudoSamples = {
    'Summe von 1 bis 10': 'summe <- 0\nFÜR i VON 1 BIS 10\n  summe <- summe + i\nENDE FÜR\nAUSGABE "Summe:", summe',
    'Gerade oder ungerade': 'EINGABE zahl\nWENN zahl MOD 2 = 0 DANN\n  AUSGABE zahl, "ist gerade"\nSONST\n  AUSGABE zahl, "ist ungerade"\nENDE WENN',
    'Maximum einer Liste': 'zahlen <- [3, 17, 4, 9, 12]\nhoechste <- zahlen[0]\nFÜR JEDES z IN zahlen\n  WENN z > hoechste DANN\n    hoechste <- z\n  ENDE WENN\nENDE FÜR\nAUSGABE "Das Maximum ist", hoechste',
    'Primzahl prüfen': 'zahl <- 29\nist_prim <- WAHR\nteiler <- 2\nSOLANGE teiler * teiler <= zahl UND ist_prim\n  WENN zahl MOD teiler = 0 DANN\n    ist_prim <- FALSCH\n  ENDE WENN\n  teiler <- teiler + 1\nENDE SOLANGE\nAUSGABE zahl, "ist prim:", ist_prim',
    'Fakultät (Funktion)': 'FUNKTION fakultaet(n)\n  ergebnis <- 1\n  FÜR i VON 2 BIS n\n    ergebnis <- ergebnis * i\n  ENDE FÜR\n  GIB ZURÜCK ergebnis\nENDE FUNKTION\n\nAUSGABE "5! =", fakultaet(5)',
    'FizzBuzz': 'FÜR i VON 1 BIS 15\n  WENN i MOD 15 = 0 DANN\n    AUSGABE "FizzBuzz"\n  SONST WENN i MOD 3 = 0 DANN\n    AUSGABE "Fizz"\n  SONST WENN i MOD 5 = 0 DANN\n    AUSGABE "Buzz"\n  SONST\n    AUSGABE i\n  ENDE WENN\nENDE FÜR',
    'Größter gemeinsamer Teiler (Euklid)': 'a <- 48\nb <- 18\nSOLANGE b != 0\n  rest <- a MOD b\n  a <- b\n  b <- rest\nENDE SOLANGE\nAUSGABE "ggT:", a'
  };
  A.jsSample = '// Probiere etwas aus. Mit console.log(...) gibst du etwas aus.\nconst namen = ["Ada", "Alan", "Grace"];\nfor (const name of namen) {\n  console.log("Hallo " + name + "!");\n}\n';

  /* ================= UML-Beispiele für die Werkstatt ================= */
  A.umlSamples = {
    'Tiere (Vererbung)': 'klasse Tier abstrakt\n  # name: String\n  + essen(): void\n  + laut(): String\nklasse Hund\n  + bellen(): void\nklasse Katze\n  + miauen(): void\nHund --|> Tier\nKatze --|> Tier',
    'Bibliothek': 'klasse Bibliothek\n  - name: String\n  + buchHinzufuegen(b: Buch): void\nklasse Buch\n  - titel: String\n  - isbn: String\n  + ausleihen(): void\nklasse Leser\n  - name: String\n  + leihen(b: Buch): void\nBibliothek "1" *-- "*" Buch : besitzt\nLeser "*" --> "*" Buch : leiht aus',
    'Zahlung (Schnittstelle)': 'schnittstelle Zahlungsart\n  + bezahlen(betrag: double): boolean\nklasse Kreditkarte\n  - nummer: String\n  + bezahlen(betrag: double): boolean\nklasse PayPal\n  - mail: String\n  + bezahlen(betrag: double): boolean\nklasse Warenkorb\n  + kasse(z: Zahlungsart): void\nKreditkarte ..|> Zahlungsart\nPayPal ..|> Zahlungsart\nWarenkorb ..> Zahlungsart : nutzt'
  };

  /* ================= SQL: Beispieldatenbank ================= */
  A.sqlSetup = `
CREATE TABLE kunde (id INTEGER PRIMARY KEY, name TEXT NOT NULL, stadt TEXT, geburtsjahr INTEGER);
CREATE TABLE produkt (id INTEGER PRIMARY KEY, name TEXT NOT NULL, kategorie TEXT, preis REAL);
CREATE TABLE bestellung (id INTEGER PRIMARY KEY, kunde_id INTEGER REFERENCES kunde(id), produkt_id INTEGER REFERENCES produkt(id), menge INTEGER, datum TEXT);
INSERT INTO kunde VALUES (1,'Anna Berger','Berlin',1990),(2,'Ben Koch','Hamburg',1985),(3,'Clara Weiss','Berlin',2001),(4,'David Roth','München',1978),(5,'Eva Lang','Köln',1995),(6,'Felix Maurer','Hamburg',1999),(7,'Gina Rossi','Berlin',1988),(8,'Hans Jung',NULL,1972);
INSERT INTO produkt VALUES (1,'Laptop','Computer',899.0),(2,'Maus','Zubehör',19.9),(3,'Tastatur','Zubehör',49.5),(4,'Monitor','Computer',229.0),(5,'USB-Stick','Zubehör',9.99),(6,'Webcam','Zubehör',39.0),(7,'Tablet','Computer',329.0),(8,'Kopfhörer','Audio',79.0);
INSERT INTO bestellung VALUES (1,1,1,1,'2024-01-10'),(2,1,2,2,'2024-01-10'),(3,2,4,1,'2024-02-03'),(4,3,3,1,'2024-02-14'),(5,3,5,3,'2024-02-14'),(6,4,1,1,'2024-03-01'),(7,5,8,2,'2024-03-09'),(8,6,2,1,'2024-03-15'),(9,7,7,1,'2024-04-02'),(10,1,6,1,'2024-04-20'),(11,2,2,4,'2024-05-05'),(12,5,3,2,'2024-05-11'),(13,7,5,10,'2024-05-30'),(14,3,8,1,'2024-06-12');
CREATE TABLE ticket (id INTEGER PRIMARY KEY, kunde_id INTEGER REFERENCES kunde(id), prioritaet TEXT NOT NULL, zustand TEXT NOT NULL, erfasst TEXT NOT NULL, erledigt TEXT);
INSERT INTO ticket VALUES (1,1,'hoch','erledigt','2024-03-04 09:15','2024-03-04 11:45'),(2,2,'mittel','erledigt','2024-03-11 14:00','2024-03-13 10:00'),(3,1,'niedrig','erledigt','2024-04-02 08:30','2024-04-09 16:00'),(4,3,'hoch','erledigt','2024-04-15 16:40','2024-04-16 08:10'),(5,5,'mittel','erledigt','2024-05-06 10:05','2024-05-06 15:35'),(6,7,'hoch','in Arbeit','2024-05-27 11:20',NULL),(7,2,'niedrig','offen','2024-06-03 09:00',NULL),(8,1,'mittel','offen','2024-06-10 13:45',NULL),(9,3,'niedrig','erledigt','2023-12-18 10:00','2024-01-08 09:00'),(10,5,'hoch','offen','2023-11-28 08:00',NULL);
CREATE TABLE team (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
INSERT INTO team VALUES (1,'Service-Desk'),(2,'Lager'),(3,'Datenbank');
CREATE TABLE mitarbeiter (id INTEGER PRIMARY KEY, name TEXT NOT NULL, team_id INTEGER REFERENCES team(id), leitung_id INTEGER REFERENCES mitarbeiter(id));
INSERT INTO mitarbeiter VALUES (1,'Mara Vogt',1,NULL),(2,'Jonas Peters',1,1),(3,'Lea Schulz',2,1),(4,'Tim Becker',2,3),(5,'Nora Klein',NULL,1);`;
})();
