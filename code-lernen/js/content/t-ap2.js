/* Kurs: Prüfungswissen AP2, was bis zur Abschlussprüfung Teil 2 sitzen sollte und in den anderen Kursen noch fehlt */
(function () {
  'use strict';
  const A = window.Academy;
  const PJava = (prompt, code, ans, hint, expl) => Object.assign(A.predict(prompt, code, ans, hint, expl), { lang: 'java' });

  A.track({
    id: 'ap2', title: 'Prüfungswissen AP2', tag: 'BIS ZUR PRÜFUNG',
    desc: 'Fremden Code lesen, 2D-Arrays, Schreibtischtest, binäre Suche, Sortierverfahren, Stapel/Queue, Struktogramm, Testen (C0/C1/C2, TDD), Entwurfsmuster (Factory, Strategy, MVC), UML, ERM & ACID, REST-APIs/JSON, Software-Ergonomie (ISO 9241-110) und sicherer Code.',
    intro: 'Dieser Kurs sammelt die Themen, die in der **Abschlussprüfung Teil 2** regelmäßig vorkommen und über die Grundlagen hinausgehen. Mach zuerst **Pseudocode**, **Objektorientierung und UML** und **SQL**, dann passt hier jedes Teil an seinen Platz. Die Beispiele sind bewusst klein: Es geht ums Verstehen und ums Erklären in eigenen Worten, so wie es die Prüfung verlangt.',
    lessons: [
      /* ---------- 0. Fremden Code lesen ---------- */
      {
        id: 'lesen', stage: 4, title: 'Fremden Code in der Prüfung lesen und erklären', goal: 'Du hast ein festes Vorgehen, um unbekannten Code zu verstehen, kannst ihn mit einem Schreibtischtest durchspielen und in einem Satz sagen, was er tut.',
        parts: [
          A.text('Nicht raten, sondern nachspielen', 'In der Prüfung steht oft ein Stück Code in Pseudocode, Java oder C#, dazu die Frage „Was gibt das Programm aus?“ oder „Beschreiben Sie die Aufgabe dieser Methode“. Niemand erwartet, dass du das auf einen Blick siehst. Profis lesen Code wie ein Detektiv einen Tatort: erst den Überblick, dann Spur für Spur, und alles wird **notiert**.'),
          A.table(['Schritt', 'Was du tust', 'Frage dahinter'], [['1. Überblick', 'Namen von Methode, Parametern und Rückgabetyp lesen', 'Was kommt hinein, was kommt heraus?'], ['2. Variablen sammeln', 'Für jede Variable eine Spalte in einer Tabelle anlegen', 'Was muss ich mir merken?'], ['3. Durchspielen', 'Zeile für Zeile ausführen und jede Änderung in die Tabelle schreiben (Schreibtischtest)', 'Welchen Wert hat was, und wann?'], ['4. Grenzen prüfen', 'Schleifengrenzen und Bedingungen genau lesen: `<` oder `<=`, beginnt der Index bei 0?', 'Wie oft läuft die Schleife wirklich?'], ['5. In einem Satz', 'Das Ergebnis in eigenen Worten zusammenfassen, ohne den Code nachzuerzählen', 'Wozu ist das gut?']], 'Fünf Schritte, jedes Mal'),
          A.pseudo('FUNKTION geheim(zahlen)\n  ergebnis <- 0\n  FÜR JEDES z IN zahlen\n    WENN z MOD 2 = 0 DANN\n      ergebnis <- ergebnis + z\n    ENDE WENN\n  ENDE FÜR\n  GIB ZURÜCK ergebnis\nENDE FUNKTION\nAUSGABE geheim([3, 4, 7, 10])', 'Beispiel: Was tut diese Funktion?', 'Spiel es mit „Ablauf verfolgen“ durch und schreib dabei die Werte von `z` und `ergebnis` mit. 3 wird übersprungen, 4 kommt dazu (4), 7 wird übersprungen, 10 kommt dazu (14). In einem Satz: **Die Funktion addiert alle geraden Zahlen der Liste.** Genau so einen Satz will die Prüfung hören, nicht „sie hat eine Schleife und ein WENN“.'),
          A.table(['z', 'z MOD 2 = 0?', 'ergebnis danach'], [['(Start)', '', '0'], ['3', 'nein', '0'], ['4', 'ja', '4'], ['7', 'nein', '4'], ['10', 'ja', '14']], 'So sieht der Schreibtischtest dazu aus', 'Eine Zeile pro Schleifendurchlauf, eine Spalte pro Variable. Auf Papier in der Prüfung genauso.'),
          A.text('Muster, die immer wiederkommen', 'Viele Prüfungsaufgaben bestehen aus wenigen Grundmustern. Erkennst du sie, ist die halbe Arbeit getan:\n- **Summieren**: Eine Variable startet bei 0, in der Schleife kommt etwas dazu.\n- **Zählen**: Eine Variable startet bei 0 und wird um 1 erhöht, wenn eine Bedingung stimmt.\n- **Maximum oder Minimum suchen**: Der erste Wert wird gemerkt, jeder größere (kleinere) ersetzt ihn. **Genau hinsehen:** Wird am Ende der **Wert** selbst ausgegeben oder sein **Index** `pos = i`?\n- **Suchen**: Die Schleife läuft, bis etwas gefunden ist, oft mit einer Merkvariable wie `gefunden`.\n- **Tauschen**: Drei Zeilen mit einer Hilfsvariable.\n- **Methoden-Kette**: Ruft Methode A eine Methode B auf, springe im Schreibtischtest sofort in B hinein, führe B bis zum Ende aus und kehre erst dann zur nächsten Zeile von A zurück.'),
          A.warn('Die häufigsten Fallen: Der Index beginnt bei **0**, nicht bei 1. Die Schleife `i < laenge` hört beim letzten gültigen Index auf (laenge minus 1) und ist richtig, `i <= laenge` läuft einen Schritt zu weit. Ganzzahlige Division schneidet ab: In Java ist `7 / 2` gleich `3`.')
        ],
        quiz: [
          A.q('In einer Schleife steht `zaehler <- zaehler + 1`, aber nur, wenn eine Bedingung stimmt. Welches Muster ist das?', ['Zählen', 'Summieren', 'Tauschen', 'Suchen'], 0, 'Es wird nicht der Wert aufaddiert, sondern um 1 erhöht, wenn etwas zutrifft.'),
          A.q('Was ist bei „Beschreiben Sie die Aufgabe dieser Methode“ die beste Antwort?', ['Ein Satz zum Ergebnis, etwa „Sie gibt die Summe aller geraden Zahlen zurück“', 'Jede Zeile der Methode der Reihe nach in eigenen Worten nacherzählen', '„Sie enthält eine Schleife und eine Verzweigung und gibt etwas zurück“', 'Die Namen aller Variablen mit ihren Datentypen aufzählen'], 0, 'Gefragt ist der Zweck, nicht die Bauteile.'),
          A.q('Was ist ein Schreibtischtest?', ['Ein Programm von Hand durchspielen und die Werte in einer Tabelle mitschreiben', 'Ein automatischer Test, der nach jedem Speichern auf dem Server läuft', 'Ein Test, bei dem ein Kollege den Code am Bildschirm liest und bewertet', 'Ein Test, bei dem nur geprüft wird, ob der Compiler Fehler meldet'], 0, 'So findest du ohne Computer heraus, was ein Programm tut.'),
          A.q('Bei `zahlen[i] > max` setzt der Code `max = zahlen[i]; pos = i;` und gibt `pos` aus. Was erscheint?', ['Der Index (ab 0) des größten Elements im Array', 'Der Wert des größten Elements selbst im Array', 'Die Gesamtanzahl aller Elemente über dem Startwert', 'Immer die letzte gültige Position `zahlen.length - 1`'], 0, 'max merkt sich den Vergleichswert, aber ausgegeben wird pos – also der Index ab 0, an dem der Höchstwert stand.')
        ],
        tasks: [
          A.predict('Was gibt das Programm aus?', ['zahlen <- [5, 12, 8, 3]', 'groesste <- zahlen[0]', 'FÜR i VON 1 BIS LÄNGE(zahlen) - 1', '  WENN zahlen[i] > groesste DANN', '    groesste <- zahlen[i]', '  ENDE WENN', 'ENDE FÜR', 'AUSGABE groesste'], '12', 'Lege eine Tabelle mit i und groesste an. groesste startet mit 5.', 'Das Muster „Maximum suchen“: 5, dann 12 (größer, ersetzt), 8 nicht, 3 nicht. Ergebnis 12.'),
          A.predict('Was gibt das Programm aus?', ['anzahl <- 0', 'FÜR JEDES w IN ["Apfel", "Ei", "Banane", "Kiwi"]', '  WENN LÄNGE(w) > 3 DANN', '    anzahl <- anzahl + 1', '  ENDE WENN', 'ENDE FÜR', 'AUSGABE anzahl'], '3', 'Geh die Liste Wort für Wort durch und prüfe für jedes Wort die Bedingung.', 'Apfel (5), Banane (6) und Kiwi (4) haben mehr als 3 Buchstaben, Ei (2) nicht. Muster „Zählen“.'),
          PJava('Was gibt dieses Java-Programm aus? (Ganzzahlige Division beachten.)', ['int[] werte = {4, 9, 2, 7};', 'int summe = 0;', 'for (int i = 0; i < werte.length; i++) {', '    summe = summe + werte[i];', '}', 'System.out.println(summe / werte.length);'], '5', 'Erst die Summe bilden, dann durch die Anzahl teilen. Beide Werte sind int.', 'Die Summe ist 22, geteilt durch 4 ergibt 5,5. Weil beide Werte int sind, schneidet Java ab: 5. Für 5,5 müsste man mit double rechnen.'),
          PJava('Wert oder Position? Welcher Wert wird hier ausgegeben?', ['int[] umsatz = {120, 70, 450, 230, 90, 670, 340};', 'int groesster = umsatz[0];', 'int pos = 0;', 'for (int i = 1; i < umsatz.length; i++) {', '    if (umsatz[i] > groesster) {', '        groesster = umsatz[i];', '        pos = i;', '    }', '}', 'System.out.println(pos);'], '5', 'Achte auf die letzte Zeile: Wird `groesster` oder `pos` ausgegeben?', 'Der höchste Wert 670 steht an Index 5 (gezählt ab 0). Ausgegeben wird pos, also 5.'),
          PJava('Schleifengrenze und `continue` auf einem Zeichen-Array: Was wird ausgegeben?', ['char[] code = {\'R\', \'E\', \'T\', \'O\', \'U\', \'R\'};', 'for (int i = 0; i < 5; i++) {', '    if (i == 2) {', '        continue;', '    }', '    System.out.print(code[i]);', '}'], 'REOU', 'Das Array hat 6 Zeichen (Index 0 bis 5), die Schleife läuft aber nur solange `i < 5`. Was passiert bei `i == 2`?', 'Index 5 (\'R\') wird wegen i < 5 nie erreicht, und Index 2 (\'T\') wird durch continue übersprungen. Übrig bleiben R, E, O, U.'),
          A.fill('Beschreibe in einem Wort das Muster dieser Zeilen: `hilf <- a`, `a <- b`, `b <- hilf`.', '{{Tauschen|tauschen|Vertauschen|vertauschen}}', 'Spiel es mit a = 1 und b = 2 durch: Was steht danach in a und in b?')
        ]
      },
      /* ---------- 0b. Prüfungsaufgaben im Stil der Abschlussprüfung ---------- */
      {
        id: 'pruefung', stage: 4, title: 'Prüfungsaufgaben: Arrays, Schreibtischtest, Fehlersuche', goal: 'Du löst die typischen Programmieraufgaben der Prüfung: Fehler in einem Programmentwurf finden und begründen, einen Schreibtischtest als Tabelle ausfüllen, Ziffern mit Division und Modulo zerlegen und einen Entwurf nach Kommentaren vervollständigen.',
        parts: [
          A.text('So sind die Aufgaben gebaut', 'Die Programmieraufgaben der Prüfung folgen fast immer demselben Muster: Ein kurzer Fall aus einem Betrieb, ein **Programmentwurf mit Zeilennummern** in C#, Java oder Pseudocode, dann drei bis fünf Teilaufgaben mit Punkten. Die Verben sagen dir, was verlangt ist:\n- **Ermitteln** oder **Berechnen**: ein Ergebnis, eine Zeilennummer, eine Zahl. Rechenweg hinschreiben, er bringt Teilpunkte.\n- **Erläutern**: Ursache **und** Wirkung in ganzen Sätzen, bei Fehlern immer mit Korrekturvorschlag.\n- **Vervollständigen**: Code in die Lücken, orientiert an den Kommentaren daneben.\n\nDie Punktzahl verrät den Umfang: 3 Punkte sind ein Satz mit Begründung, 6 Punkte zwei Gedanken oder ein Gedanke mit Beispiel.'),
          A.text('Fall 1: Einfügen ins erste freie Feld', 'Im Array `Auftraege` stehen bis zu 50 Service-IDs, freie Felder haben den Wert 0. Eine neue ID soll in das erste freie Feld. Hat das Array keine freie Stelle, bricht das Programm ab mit **IndexOutOfRangeException: Index was outside the bounds of the array**. Gefragt: Welche Zeile ist schuld, warum, und wie korrigiert man sie?'),
          A.code('csharp', ['int anzahl = 50;§Das Array hat 50 Felder, gültig sind also die Indizes 0 bis 49.', 'int neueID = 5541234;', 'for (int i = 0; i <= anzahl; i++)§**Der Fehler (im Original Zeile 5).** Mit `<=` läuft die Schleife bis i = 50. Ist kein Feld frei, wird `Auftraege[50]` gelesen, und dieses Feld gibt es nicht.', '{', '    if (Auftraege[i] == 0)', '    {', '        Auftraege[i] = neueID;', '        i = 60;§Bricht die Schleife ab, indem i über die Grenze gesetzt wird. Funktioniert, ist aber schlechter Stil: Dafür gibt es `break`.', '    }', '}'], 'Der Programmentwurf aus der Aufgabe', { p: 'Korrektur: `for (int i = 0; i < anzahl; i++)` oder gleich `i < Auftraege.Length`. Dann endet die Schleife bei Index 49, und ohne freies Feld wird einfach nichts eingefügt. Für volle Punkte gehört noch dazu, dass man diesen Fall meldet, etwa mit einer Ausgabe „Kein freies Feld“.' }),
          A.text('Fall 2: Grenzen prüfen und Ziffern zerlegen', 'Eine Service-ID hat sieben Stellen: Stelle 1 und 2 sind die **Fehlerquelle**, Stelle 3 die **Priorität**, Stelle 4 bis 7 der **Fehlercode**. Bei 9123456 also Fehlerquelle 91, Priorität 2, Fehlercode 3456.\n\nDie Bereichsprüfung „liegt zwischen 1111111 und 9999999“ braucht **UND**, denn beide Bedingungen müssen gleichzeitig stimmen: `if (id >= 1111111 && id <= 9999999)`. Mit `||` wäre jede Zahl gültig, denn jede Zahl ist größer als die untere oder kleiner als die obere Grenze.\n\nZum Zerlegen brauchst du nur zwei Werkzeuge: **Ganzzahldivision** schneidet hinten Stellen ab, **Modulo** behält nur die hinteren Stellen.'),
          A.table(['Gesucht', 'Rechnung', 'Mit 9123456'], [['Fehlerquelle (vorne zwei Stellen)', '`id / 100000`', '91'], ['Priorität (dritte Stelle)', '`id / 10000 % 10`', '912 % 10 = 2'], ['Fehlercode (hinten vier Stellen)', '`id % 10000`', '3456']], 'Division schneidet hinten ab, Modulo behält hinten', 'Merkhilfe: Durch 10 hoch n teilen wirft die letzten n Stellen weg. Modulo 10 hoch n behält genau die letzten n Stellen.'),
          A.text('Fall 3: Schreibtischtest als Tabelle', 'Sieben Tasks haben die Prioritäten `{5, 7, 4, 8, 3, 7, 3}`, die höchste Priorität ist die **kleinste Zahl**. Der Algorithmus merkt sich in `maxPrioritaet` den kleinsten bisher gesehenen Wert (Start mit 10, größer als jede echte Priorität) und in `indexMaxPrio` dessen Index. Weil nur bei **echt kleiner** (`<`) ersetzt wird, gewinnt bei Gleichstand der kleinere Index.'),
          A.table(['Zeitpunkt', 'indexMaxPrio', 'maxPrioritaet'], [['Bei Schleifenstart', '0', '10'], ['Ende Schritt 1 (Wert 5)', '0', '5'], ['Ende Schritt 2 (Wert 7)', '0', '5'], ['Ende Schritt 3 (Wert 4)', '2', '4'], ['Ende Schritt 4 (Wert 8)', '2', '4'], ['Ende Schritt 5 (Wert 3)', '4', '3'], ['Ende Schritt 6 (Wert 7)', '4', '3'], ['Ende Schritt 7 (Wert 3)', '4', '3']], 'Die ausgefüllte Tabelle', 'Im Schritt 7 ist 3 nicht kleiner als 3, darum bleibt Index 4. Danach rechnet `taskNummer = indexMaxPrio + 1` den Index in die Task-Nummer um, weil der Index bei 0 beginnt, die Task-Nummern aber bei 1: Ergebnis **Task 5**.'),
          A.text('Fall 4: Der Fehler in MaxMax2', 'Gesucht sind der höchste (`max`) und der zweithöchste Wert (`max2`) der CPU-Auslastung `{12, 10, 40, 73, 33, 60}`. Richtig wäre max = 73 und max2 = 60. Der Entwurf liefert etwas anderes, und der Schreibtischtest zeigt, wo es kippt.'),
          A.code('csharp', ['for (int i = 0; i < CPULoad.Length; i++)', '{', '    if (CPULoad[i] > max)§Neuer Höchstwert: Der alte rutscht auf Platz zwei.', '    {', '        max2 = max;', '        max = CPULoad[i];', '    }', '    else if (CPULoad[i] > max2)§Kein neuer Höchstwert, aber größer als der zweite.', '        max = CPULoad[i];§**Der Fehler (im Original Zeile 17).** Hier muss `max2 = CPULoad[i];` stehen. So überschreibt ein kleinerer Wert den Höchstwert.', '}'], 'Die Schleife aus der Aufgabe'),
          A.table(['i', 'CPULoad[i]', 'max am Ende', 'max2 am Ende'], [['0', '12', '12', '0'], ['1', '10', '10', '0'], ['2', '40', '40', '10'], ['3', '73', '73', '40'], ['4', '33', '73', '40'], ['5', '60', '60', '40']], 'Schreibtischtest mit dem fehlerhaften Code', 'Schon bei i = 1 sieht man es: 10 ist kleiner als max (12), landet im else-Zweig und überschreibt **max** statt max2. Am Ende stehen max = 60 und max2 = 40.'),
          A.text('Fall 5: Datentypen begründen', 'Für Prozentwerte von 0 bis 100 reicht `byte` (0 bis 255, ein Byte) statt `int` (vier Byte, genau −2.147.483.648 bis 2.147.483.647). Begründung für die Prüfung: Der Wertebereich genügt, und bei großen Mengen von Messwerten spart das drei Viertel des Speichers. Gegenargument, falls gefragt: Mit `byte` muss man beim Rechnen öfter umwandeln, weil C# und Java Rechenergebnisse als `int` liefern.'),
          A.text('Fall 6: Entwurf nach Kommentaren vervollständigen', 'Bei diesem Typ ist das Gerüst vorgegeben, du füllst die Lücken. Beispiel aus der Aufgabe: Die stündliche RAM-Auslastung steht in einem Array mit 24 Werten. Ist der Mittelwert über 75 Prozent, soll eine Messagebox warnen. Wichtig ist, dass jede Zeile genau das tut, was ihr Kommentar sagt.'),
          A.code('csharp', ['string message = "Wenig freier Speicher";', 'string title = "Warnung";', 'int avgUsedRam = 0;', 'int sumTemp = 0;', 'int[] usedRAM = new int[24] {17, 17, 16, 18, 20, 25, 33, 44, 40, 52, 60, 56,§Array mit Testdaten: 24 Stundenwerte, Index 0 bis 23.', '                             33, 44, 40, 52, 60, 56, 33, 44, 34, 28, 23, 16};', 'for (int i = 0; i < usedRAM.Length; i++)§Schleifenkopf: alle 24 Felder, Index 0 bis 23.', '{', '    sumTemp = sumTemp + usedRAM[i];§Schleifenrumpf: Muster Summieren.', '}', 'avgUsedRam = sumTemp / usedRAM.Length;§Berechnung Mittelwert. Ganzzahldivision: 861 / 24 ergibt 35.', 'if (avgUsedRam > 75)§Ausgabe Warnmeldung nur über 75. Mit diesen Testdaten erscheint also keine Messagebox.', '{', '    MessageBox.Show(message, title);', '}'], 'Eine mögliche Lösung'),
          A.text('Fall 7: 2D-Arrays (verschachtelte Schleifen) und Rekursion', 'In der AP2 Teil 2 tauchen regelmäßig **zweidimensionale Arrays** auf – zum Beispiel Lagerbestände je Filiale (Zeile `z`) und Artikel (Spalte `s`). Du läufst mit einer **äußeren Schleife** über die Zeilen und einer **inneren Schleife** über die Spalten (`bestand[z][s]`). Ebenfalls beliebt: eine kurze **rekursive Funktion** per Schreibtischtest verfolgen – prüfe zuerst immer den **Basisfall** (Abbruchbedingung), sonst läuft die Rekursion endlos.'),
          A.code('java', [
            'int[][] bestand = { {12, 0, 5}, {4, 8, 0} };§2 Filialen (Zeilen 0..1), 3 Artikel (Spalten 0..2).',
            'int leer = 0;',
            'for (int z = 0; z < bestand.length; z++) {§Äußere Schleife: Filialen.',
            '    for (int s = 0; s < bestand[z].length; s++) {§Innere Schleife: Artikel in dieser Filiale.',
            '        if (bestand[z][s] == 0) leer++;§Zählt alle ausverkauften Positionen (hier: 2).',
            '    }',
            '}'
          ], '2D-Array in Java: Ausverkaufte Artikel zählen', { praxis: 'Tabellen, Sitzpläne, Schichtpläne und Lager-Matrizen funktionieren in Prüfungsaufgaben alle nach genau diesem Doppel-Schleifen-Muster.' }),
          A.text('Fall 8: Speicherbedarf für Dokumenten-Scans berechnen (MiB, GiB, TiB)', 'Ein Klassiker aus IHK-Prüfungen verbindet Rechenweg und Methode: Täglich werden Belege oder Rechnungen eingescannt (z. B. DIN A4 mit `29,7 cm × 21,0 cm` bei `300 dpi`, `24 Bit` Farbtiefe, auf `50 %` komprimiert).\n1. **Pixel je Seite**: Zentimeter durch `2,54` in Inch umrechnen und mit `dpi` multiplizieren (`Breite_px × Höhe_px`).\n2. **Rohgröße in Byte**: `Pixel × Farbtiefe_Bit / 8` (8 Bit = 1 Byte).\n3. **Komprimierung & Einheiten**: Mit dem Faktor multiplizieren (z. B. `× 0,5`). Für **Binärpräfixe** (`KiB`, `MiB`, `GiB`, `TiB`) wird pro Stufe durch **`1024`** geteilt, für Dezimalpräfixe (`KB`, `MB`, `GB`, `TB`) durch `1000`. Soll auf volle TiB aufgerundet werden, nutzt der Code `Math.ceil(...)`.'),
          A.text('Erläutern-Fragen, die immer wiederkommen', '- **Vorteile von Arrays**: schneller Zugriff über den Index, wenig Verwaltungsaufwand. **Nachteile**: feste Größe beim Anlegen, nur ein Datentyp, Einfügen in der Mitte heißt alles verschieben.\n- **Ursachen für eine Exception**: Zugriff außerhalb der Array-Grenzen, Division durch 0, Text, der sich nicht in eine Zahl umwandeln lässt, eine Datei, die es nicht gibt, ein Objekt, das `null` ist.\n- **Vorteile von Pseudocode**: unabhängig von einer Programmiersprache, auch für Nicht-Programmierer lesbar, man denkt über die Logik nach statt über Syntax.\n- **Hängendes Programm beenden**: im Task-Manager den Prozess beenden, unter Linux mit `kill` und der Prozess-ID, in der Konsole mit Strg+C.'),
          A.warn('Zwei Fallen, die in diesen Aufgaben fast immer stecken: **Grenzen** (`<=` statt `<` bei Arrays) und **Ganzzahldivision** (`19 / 20` ist 0, nicht 0,95). Wer beides bei jeder Schleife und jeder Division bewusst prüft, holt die meisten Punkte.')
        ],
        tips: [A.tip('Schreib beim Schreibtischtest **jede** Zeile der Tabelle aus, auch wenn sich nichts ändert. Leere Zeilen kosten in der Prüfung Punkte, und beim Ausschreiben fallen dir die Fehler im Code auf.')],
        quiz: [
          A.q('Ein Array hat 50 Felder. Welcher Schleifenkopf führt zu einer IndexOutOfRangeException?', ['for (int i = 0; i <= 50; i++)', 'for (int i = 0; i < 50; i++)', 'for (int i = 49; i >= 0; i--)', 'for (int i = 1; i < 50; i++)'], 0, 'Gültig sind die Indizes 0 bis 49. Mit `<= 50` wird zuletzt Index 50 angesprochen.'),
          A.q('Wie lautet die richtige Prüfung „id liegt zwischen 1111111 und 9999999“?', ['id >= 1111111 && id <= 9999999', 'id >= 1111111 || id <= 9999999', 'id > 1111111 && id < 9999999', 'id <= 1111111 && id >= 9999999'], 0, 'Beide Bedingungen müssen gelten, also UND. „Zwischen“ schließt die Grenzen hier ein, also `>=` und `<=`.'),
          A.q('Welche Anweisung liefert aus der Service-ID 9123456 die dritte Stelle (2)?', ['id / 10000 % 10', 'id % 10000 / 10', 'id / 100000', 'id % 1000 / 100'], 0, '9123456 / 10000 = 912, davon Modulo 10 ergibt 2.'),
          A.q('Was ergibt `1 + 25 / 20` in C# oder Java mit int-Werten?', ['2', '2,25', '1', '1,25'], 0, '25 / 20 ist als Ganzzahldivision 1, plus 1 ergibt 2.'),
          A.q('Warum kann `byte` für Prozentwerte der CPU-Auslastung sinnvoll sein?', ['Der Bereich 0 bis 255 reicht und braucht ein Viertel des Speichers von int', 'Rechnungen mit byte laufen ohne Umwandlung und sind genauer als mit int', 'byte erlaubt Nachkommastellen und passt deshalb besser zu Prozenten', 'byte verhindert, dass Werte über 100 gespeichert werden können'], 0, 'Prozente passen in 0 bis 255. Werte bis 255 wären aber erlaubt, byte prüft also nicht auf 100.'),
          A.q('Was ist **kein** typischer Grund für eine Exception?', ['Eine Schleife, die genau so oft läuft wie geplant', 'Ein Zugriff auf einen Index außerhalb des Arrays', 'Eine Division einer Ganzzahl durch 0', 'Text, der sich nicht in eine Zahl umwandeln lässt'], 0, 'Die anderen drei lösen zur Laufzeit eine Ausnahme aus.')
        ],
        tasks: [
          A.predict('Schreibtischtest wie in der Prüfung: Welche Task-Nummer gibt das Programm aus?', ['tasksPrio <- [5, 7, 4, 8, 3, 7, 3]', 'indexMaxPrio <- 0', 'maxPrioritaet <- 10', 'FÜR i VON 0 BIS 6', '  WENN tasksPrio[i] < maxPrioritaet DANN', '    maxPrioritaet <- tasksPrio[i]', '    indexMaxPrio <- i', '  ENDE WENN', 'ENDE FÜR', 'AUSGABE indexMaxPrio + 1'], '5', 'Kleinste Zahl gleich höchste Priorität. Bei Gleichstand bleibt der kleinere Index, weil nur bei < ersetzt wird.', 'Die 3 an Index 4 wird gemerkt, die zweite 3 an Index 6 ist nicht kleiner. Index 4 plus 1 ergibt Task 5.'),
          A.predict('Heizkörper berechnen: Was wird ausgegeben? (DIV ist die Ganzzahldivision)', ['raeume <- [19, 25, 9, 18, 42]', 'schlechtIsoliert <- [FALSCH, WAHR, FALSCH, FALSCH, WAHR]', 'gesamt <- 0', 'FÜR i VON 0 BIS LÄNGE(raeume) - 1', '  heizkoerper <- 1 + raeume[i] DIV 20', '  WENN schlechtIsoliert[i] DANN', '    heizkoerper <- heizkoerper + 1', '  ENDE WENN', '  gesamt <- gesamt + heizkoerper', 'ENDE FÜR', 'AUSGABE gesamt'], '10', 'Rechne jeden Raum einzeln in einer Tabelle. DIV schneidet den Rest ab, und schlecht isolierte Räume bekommen etwas dazu.', 'Raum 1: 1. Raum 2: 2 plus 1 wegen Dämmung, also 3. Raum 3: 1. Raum 4: 1. Raum 5: 3 plus 1, also 4. Zusammen 10. Werden nur vier Wahrheitswerte für fünf Räume übergeben, greift die Schleife bei i = 4 ins Leere: Programmabbruch mit Index außerhalb der Grenzen.'),
          A.predict('MaxMax2 mit dem Fehler aus der Aufgabe: Was wird ausgegeben?', ['last <- [12, 10, 40, 73, 33, 60]', 'max <- 0', 'max2 <- 0', 'FÜR JEDES w IN last', '  WENN w > max DANN', '    max2 <- max', '    max <- w', '  SONST WENN w > max2 DANN', '    max <- w', '  ENDE WENN', 'ENDE FÜR', 'AUSGABE max, max2'], '60 40', 'Der SONST-Zweig setzt max statt max2. Spiel jeden Wert einzeln durch.', 'Der falsche Zweig trifft bei 10 und bei 60 zu und überschreibt jeweils max. Richtig wäre im SONST-Zweig `max2 <- w`, dann käme 73 60 heraus.'),
          A.predict('Lagerbestand prüfen: Was wird ausgegeben?', ['namen <- ["Paracetamol", "ASS", "Pantoprazol", "Ibuprofen"]', 'mengen <- [50, 22, 25, 30]', 'limit <- 25', 'FÜR i VON 0 BIS 3', '  WENN mengen[i] < limit DANN', '    AUSGABE namen[i], "ist unter dem Limit"', '  ENDE WENN', 'ENDE FÜR'], 'ASS ist unter dem Limit', 'Achte auf < statt <=: Was genau auf dem Limit liegt, zählt nicht.', 'Nur ASS (22) liegt unter 25. Pantoprazol liegt mit 25 genau auf dem Limit und wird mit `<` nicht gemeldet.'),
          A.predict('Der Gesamtpreis aus der Aufgabe: Was gibt die Funktion zurück?', ['FUNKTION gesamtpreis(preise, mengen)', '  summe <- 0', '  FÜR i VON 0 BIS LÄNGE(preise) - 1', '    summe <- summe * (preise[i] * mengen[i])', '  ENDE FÜR', '  GIB ZURÜCK summe', 'ENDE FUNKTION', 'AUSGABE gesamtpreis([4, 10], [3, 2])'], '0', 'Schau genau hin, mit welchem Wert summe startet und wie sie in der Schleife verändert wird.', 'Die Summe startet bei 0, und 0 mal irgendwas bleibt 0. Die Zeile muss `summe <- summe + preise[i] * mengen[i]` heißen, dann kommt 32 heraus.'),
          A.fill('Korrigiere den Schleifenkopf aus Fall 1, damit das Programm bei vollem Array nicht abbricht.', 'for (int i = 0; i {{<}} anzahl; i++)', 'Gültig sind die Indizes 0 bis anzahl minus 1.'),
          A.fill('Ergänze die Anweisung, die die Priorität (dritte Stelle) einer siebenstelligen Service-ID ermittelt.', 'prioritaet = serviceID / {{10000}} % {{10}};', 'Erst die hinteren vier Stellen abschneiden, dann die letzte übrig gebliebene Stelle behalten.'),
          A.fill('Korrigiere Zeile 17 von MaxMax2.', '{{max2}} = CPULoad[i];', 'Im else-Zweig ist der Wert nicht der größte, aber größer als der zweitgrößte.'),
          A.fill('Versandkosten aus der Aufgabe: Paket 1 (3,2 kg, Express) kostet 6,98 + 12,95. Paket 2 (8 kg) kostet 6,98. Paket 3 (12 kg, Express) kostet 13,98 + 12,95. Ab 40 Euro gibt es den Faktor 0,875. Gib die Beträge mit Komma an.', 'Paket 1: {{19,93|19.93}} Euro, Paket 3: {{26,93|26.93}} Euro, Summe vor Rabatt: {{53,84|53.84}} Euro, Gesamtpreis: {{47,11|47.11}} Euro', 'Die Summe liegt über 40, also wird mit 0,875 multipliziert.'),
          PJava('2D-Array Filialbestand lesen: Welcher Wert wird ausgegeben?', ['int[][] filialen = {{12, 7}, {23, 9}, {67, 34}};', 'int summe = 0;', 'for (int z = 0, s = 0; z < filialen.length && s < filialen[z].length; z++, s++) {', '    if (z == 1 && s == 1) {', '        summe = filialen[z][s - 1] + filialen[z][s];', '    }', '}', 'System.out.println(summe);'], '32', 'z und s steigen gemeinsam (0/0, dann 1/1, dann bricht `s < 2` bei 2/2 ab). Welche beiden Felder addiert Zeile 5?', 'Bei z = 1 und s = 1 werden filialen[1][0] (23) und filialen[1][1] (9) addiert: 32.'),
          A.fill('IHK-Speicherrechnung Belegarchiv: Ein Scan hat `1024 × 1024` Pixel, `16 Bit` Farbtiefe und wird auf `50 %` seiner Größe komprimiert (`1 GiB = 1024 MiB`).', 'Rohgröße je Pixel: {{2}} Byte, komprimiert je Scan: {{1}} MiB, Bedarf für 512 Scans/Tag an 200 Arbeitstagen: {{100}} GiB', '16 Bit = 2 Byte. 1024 × 1024 × 2 Byte sind genau 2 MiB, davon 50 % sind 1 MiB. 512 × 200 = 102400 MiB, geteilt durch 1024 ergibt GiB.')
        ]
      },
      /* ---------- 1. Binäre Suche und Aufwand ---------- */
      {
        id: 'binaer', stage: 4, title: 'Binäre Suche und Aufwand', goal: 'Du kannst die binäre Suche erklären und ausführen und weißt, warum sie bei großen, sortierten Listen so viel schneller ist als die lineare Suche.',
        parts: [
          A.text('Das Telefonbuch-Prinzip', 'Du suchst „Müller“ in einem dicken Telefonbuch. Niemand fängt bei Seite 1 an. Du schlägst **in der Mitte** auf, siehst „K“ und weißt sofort: Müller steht **dahinter**. Die vordere Hälfte ist erledigt. Dann wieder die Mitte vom Rest, und so weiter. Mit jedem Schritt fällt **die Hälfte** weg. Genau das ist die **binäre Suche**.'),
          A.warn('Die binäre Suche funktioniert nur, wenn die Liste **sortiert** ist. In einem durcheinander gewürfelten Telefonbuch sagt dir die Mitte gar nichts.'),
          A.pseudo('liste <- [3, 8, 12, 17, 23, 31, 42, 56]\ngesucht <- 31\nlinks <- 0\nrechts <- LÄNGE(liste) - 1\nposition <- -1\nschritte <- 0\nSOLANGE links <= rechts UND position = -1\n  schritte <- schritte + 1\n  mitte <- (links + rechts) DIV 2\n  WENN liste[mitte] = gesucht DANN\n    position <- mitte\n  SONST WENN liste[mitte] < gesucht DANN\n    links <- mitte + 1\n  SONST\n    rechts <- mitte - 1\n  ENDE WENN\nENDE SOLANGE\nAUSGABE "Gefunden an Position", position, "nach", schritte, "Schritten"', 'Binäre Suche zum Mitverfolgen', 'Achte auf `links` und `rechts`: Sie sind die beiden Daumen, die den noch möglichen Bereich festhalten. Nach jedem Vergleich rückt einer der beiden Daumen zur Mitte. Findet sich nichts, bleibt `position` bei -1.'),
          A.table(['Listenlänge', 'Lineare Suche (schlimmster Fall)', 'Binäre Suche (schlimmster Fall)'], [['10', '10 Vergleiche', '4 Vergleiche'], ['1.000', '1.000 Vergleiche', '10 Vergleiche'], ['1.000.000', '1.000.000 Vergleiche', '20 Vergleiche']], 'Wie viel bringt das?', 'Bei der linearen Suche wächst der Aufwand **im gleichen Maß** wie die Liste. Bei der binären Suche kommt pro **Verdopplung** der Liste nur **ein** Vergleich dazu.'),
          A.text('Aufwand in der O-Schreibweise', 'Informatiker beschreiben den Aufwand mit der **O-Notation**. Sie sagt nicht, wie viele Sekunden etwas dauert, sondern **wie der Aufwand wächst**, wenn die Datenmenge wächst:\n- **O(1)**: immer gleich schnell, egal wie groß, zum Beispiel das Lesen von `liste[5]`\n- **O(log n)**: wächst sehr langsam, die binäre Suche\n- **O(n)**: wächst gleichmäßig mit, die lineare Suche\n- **O(n²)**: wächst im Quadrat, einfache Sortierverfahren wie Bubble Sort, zwei verschachtelte Schleifen\n- **O(2ⁿ)**: verdoppelt sich mit jedem weiteren Element, zum Beispiel alle Kombinationen durchprobieren\n\nFür die Prüfung reicht es, die ersten vier einem Verfahren zuordnen zu können und O(2ⁿ) als „explodiert“ zu erkennen.')
        ],
        tips: [A.tip('Zum Kopfrechnen: 2 hoch 10 ist ungefähr 1.000. Also braucht die binäre Suche bei 1.000 Einträgen etwa 10 Schritte, bei einer Million (1.000 mal 1.000) etwa 20.')],
        quiz: [
          A.q('Welche Voraussetzung braucht die binäre Suche?', ['Die Liste muss sortiert sein', 'Die Liste muss eine gerade Länge haben', 'Die Liste darf nur Zahlen enthalten', 'Die gesuchte Zahl muss in der Liste vorkommen'], 0, 'Nur in einer sortierten Liste sagt der Vergleich mit der Mitte, in welcher Hälfte weitergesucht wird.'),
          A.q('Etwa wie viele Vergleiche braucht die binäre Suche höchstens bei 1.000 sortierten Einträgen?', ['10', '100', '500', '1.000'], 0, 'Mit jedem Schritt halbiert sich der Bereich: 1.000, 500, 250 und so weiter. Nach etwa 10 Halbierungen bleibt ein Eintrag übrig.'),
          A.q('Welche Aufwandsklasse hat die lineare Suche?', ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], 0, 'Im schlimmsten Fall wird jedes der n Elemente einmal angesehen.')
        ],
        tasks: [
          A.fill('Die Liste hat die Positionen 0 bis 9. Welche Position prüft die binäre Suche **zuerst**? (Mitte = (links + rechts) DIV 2)', 'mitte = (0 + 9) DIV 2 = {{4}}', 'Die Mitte ist (links + rechts) DIV 2. DIV schneidet den Rest ab.'),
          A.js('Schreibe `binaereSuche(liste, ziel)`. Die Liste ist aufsteigend sortiert. Gib die Position von `ziel` zurück oder `-1`, wenn es nicht vorkommt. Benutze die binäre Suche, keine fertige Funktion wie indexOf.', 'function binaereSuche(liste, ziel) {\n  let links = 0;\n  let rechts = liste.length - 1;\n  // dein Code\n  return -1;\n}', [{ fn: 'binaereSuche', args: [[3, 8, 12, 17, 23, 31, 42, 56], 31], expect: 5 }, { fn: 'binaereSuche', args: [[3, 8, 12, 17, 23, 31, 42, 56], 3], expect: 0 }, { fn: 'binaereSuche', args: [[3, 8, 12, 17, 23, 31, 42, 56], 56], expect: 7 }, { fn: 'binaereSuche', args: [[3, 8, 12, 17, 23, 31, 42, 56], 20], expect: -1 }, { fn: 'binaereSuche', args: [[], 1], expect: -1 }], 'Merke dir zwei Grenzen links und rechts und prüfe immer das Element in der Mitte. Je nach Vergleich rückt eine Grenze hinter die Mitte. Treffen sich die Grenzen, ohne dass du fündig wirst, gibt es das Ziel nicht.', 'function binaereSuche(liste, ziel) {\n  let links = 0;\n  let rechts = liste.length - 1;\n  while (links <= rechts) {\n    const mitte = Math.floor((links + rechts) / 2);\n    if (liste[mitte] === ziel) return mitte;\n    if (liste[mitte] < ziel) links = mitte + 1;\n    else rechts = mitte - 1;\n  }\n  return -1;\n}')
        ]
      },

      /* ---------- 2. Sortierverfahren ---------- */
      {
        id: 'sortieren', stage: 4, title: 'Weitere Sortierverfahren', goal: 'Du kennst Auswahl-, Einfüge- und Bubble Sort, kannst einen Durchlauf von Hand ausführen und weißt, wofür „Teile und herrsche“ steht.',
        parts: [
          A.text('Sortieren durch Auswählen (Selection Sort)', 'Stell dir eine Reihe Kinder vor, die sich der Größe nach aufstellen sollen. Du suchst das **kleinste** Kind und stellst es ganz nach vorn. Dann suchst du unter den übrigen wieder das kleinste und stellst es auf Platz zwei. So wächst vorne ein **fertig sortierter Teil**, hinten schrumpft der unsortierte Rest.'),
          A.pseudo('zahlen <- [29, 10, 14, 37, 13]\nn <- LÄNGE(zahlen)\nFÜR i VON 0 BIS n - 2\n  kleinste <- i\n  FÜR j VON i + 1 BIS n - 1\n    WENN zahlen[j] < zahlen[kleinste] DANN\n      kleinste <- j\n    ENDE WENN\n  ENDE FÜR\n  tausch <- zahlen[i]\n  zahlen[i] <- zahlen[kleinste]\n  zahlen[kleinste] <- tausch\nENDE FÜR\nAUSGABE zahlen', 'Selection Sort zum Mitverfolgen', 'Die innere Schleife merkt sich nur die **Position** des kleinsten Werts. Getauscht wird erst danach, einmal pro Durchlauf. Für das Tauschen braucht es wieder die Hilfsvariable `tausch`, wie zwei Gläser, deren Inhalt man nur mit einem dritten Glas tauschen kann.'),
          A.text('Sortieren durch Einfügen (Insertion Sort)', 'So sortieren die meisten Menschen Spielkarten auf der Hand: Du nimmst eine Karte nach der anderen auf und **schiebst sie an die richtige Stelle** zwischen die Karten, die du schon hältst. Ist die Liste schon fast sortiert, geht das sehr schnell, weil kaum etwas verschoben werden muss.'),
          A.text('Teile und herrsche', 'Schnellere Verfahren wie **Quicksort** und **Mergesort** arbeiten nach dem Prinzip **Teile und herrsche**: Ein großer Stapel Klausuren wird auf zwei Leute verteilt, die ihre Hälfte sortieren und wieder aufteilen, bis jeder nur noch ein Blatt hat. Danach werden die sortierten Teile zusammengeführt. Das braucht ungefähr **O(n log n)** Schritte statt O(n²). Programmieren musst du diese Verfahren für die Prüfung meist nicht, erklären können solltest du das Prinzip.'),
          A.table(['Verfahren', 'Bild', 'Aufwand (meist)', 'Stabil?'], [['Bubble Sort', 'Große Blasen steigen nach oben', 'O(n²)', 'ja'], ['Selection Sort', 'Den Kleinsten nach vorn holen', 'O(n²)', 'nein'], ['Insertion Sort', 'Spielkarten auf der Hand einordnen', 'O(n²), fast sortiert sehr schnell', 'ja'], ['Quicksort', 'Teilen an einem Vergleichswert', 'O(n log n)', 'nein'], ['Mergesort', 'Sortierte Stapel zusammenmischen', 'O(n log n)', 'ja']], 'Überblick', '**Stabil** heißt: Gleich große Elemente behalten ihre ursprüngliche Reihenfolge. Sortierst du eine Kundenliste nach Stadt, bleiben die Kunden innerhalb einer Stadt dann in der alten Reihenfolge.')
        ],
        quiz: [
          A.q('Was macht Selection Sort in jedem Durchlauf?', ['Es sucht im unsortierten Rest das kleinste Element und stellt es an den Anfang dieses Rests', 'Es vergleicht nur benachbarte Elemente und tauscht sie', 'Es teilt die Liste in zwei Hälften', 'Es fügt ein Element in den sortierten Teil ein, indem es die anderen verschiebt'], 0, 'Auswählen des Kleinsten, dann ein einziger Tausch pro Durchlauf.'),
          A.q('Welches Verfahren arbeitet nach „Teile und herrsche“?', ['Mergesort', 'Bubble Sort', 'Selection Sort', 'Lineare Suche'], 0, 'Mergesort teilt die Liste immer weiter und mischt die sortierten Teile wieder zusammen.'),
          A.q('Was bedeutet „stabil“ bei einem Sortierverfahren?', ['Gleich große Elemente behalten ihre ursprüngliche Reihenfolge', 'Das Verfahren braucht bei jeder Eingabe gleich viele Schritte', 'Das Verfahren kommt ohne zusätzlichen Speicher aus', 'Das Verfahren stürzt auch bei leeren Listen nicht ab'], 0, 'Das ist wichtig, wenn man nacheinander nach mehreren Merkmalen sortiert.')
        ],
        tasks: [
          A.fill('Liste `[29, 10, 14, 37, 13]`. Wie sieht sie nach dem **ersten** Durchlauf von Selection Sort aus? (Zahlen mit Komma und Leerzeichen)', '[{{10, 29, 14, 37, 13}}]', 'Selection Sort sucht im ersten Durchlauf das kleinste Element und tauscht es mit dem Element an Position 0. Alle anderen bleiben, wo sie sind.'),
          A.js('Schreibe `auswahlSortieren(liste)`, das die Zahlen **aufsteigend** sortiert zurückgibt. Benutze Selection Sort, nicht die eingebaute Funktion sort.', 'function auswahlSortieren(liste) {\n  const a = liste.slice(); // Kopie, die Eingabe bleibt unverändert\n  // dein Code\n  return a;\n}', [{ fn: 'auswahlSortieren', args: [[29, 10, 14, 37, 13]], expect: [10, 13, 14, 29, 37] }, { fn: 'auswahlSortieren', args: [[5, 1, 5, 2]], expect: [1, 2, 5, 5] }, { fn: 'auswahlSortieren', args: [[]], expect: [] }, { fn: 'auswahlSortieren', args: [[3]], expect: [3] }], 'Zwei Schleifen: Die äußere geht Position für Position durch, die innere sucht ab dort das kleinste Element. Danach tauschen. Arbeite auf einer Kopie der Liste.', 'function auswahlSortieren(liste) {\n  const a = liste.slice();\n  for (let i = 0; i < a.length - 1; i++) {\n    let kleinste = i;\n    for (let j = i + 1; j < a.length; j++) {\n      if (a[j] < a[kleinste]) kleinste = j;\n    }\n    const tausch = a[i];\n    a[i] = a[kleinste];\n    a[kleinste] = tausch;\n  }\n  return a;\n}')
        ]
      },

      /* ---------- 3. Stapel und Warteschlange ---------- */
      {
        id: 'stapel', stage: 4, title: 'Stapel und Warteschlange', goal: 'Du kennst die Datenstrukturen Stapel (Stack) und Warteschlange (Queue), ihre Regeln LIFO und FIFO und typische Einsätze.',
        parts: [
          A.text('Der Tellerstapel (Stack)', 'In der Kantine liegt ein Stapel Teller. Neue Teller kommen **oben** drauf, genommen wird auch **von oben**. Der Teller, der zuletzt gelegt wurde, geht als Erster wieder weg. Diese Regel heißt **LIFO**: Last In, First Out. Die beiden Grundoperationen heißen **push** (drauflegen) und **pop** (oben wegnehmen), dazu oft **peek** (oben nachsehen, ohne zu nehmen).'),
          A.text('Die Schlange an der Kasse (Queue)', 'An der Supermarktkasse stellt man sich **hinten** an und wird **vorne** bedient. Wer zuerst kam, ist zuerst dran. Diese Regel heißt **FIFO**: First In, First Out. Die Operationen heißen **enqueue** (hinten anstellen) und **dequeue** (vorne herausnehmen).'),
          A.pseudo('stapel <- []\nANHÄNGEN(stapel, "Teller 1")\nANHÄNGEN(stapel, "Teller 2")\nANHÄNGEN(stapel, "Teller 3")\noben <- LETZTES_ENTFERNEN(stapel)\nAUSGABE "Vom Stapel genommen:", oben\nAUSGABE "Noch auf dem Stapel:", stapel\nschlange <- ["Anna", "Ben", "Cem"]\nANHÄNGEN(schlange, "Dana")\ndran <- ERSTES_ENTFERNEN(schlange)\nAUSGABE "An der Kasse ist:", dran\nAUSGABE "Es warten noch:", schlange', 'Beides zum Mitverfolgen', 'Beim Stapel kommt das **letzte** Element zurück (Teller 3), bei der Schlange das **erste** (Anna). Dana stellt sich hinten an und muss warten.'),
          A.table(['', 'Stapel (Stack)', 'Warteschlange (Queue)'], [['Regel', 'LIFO: zuletzt hinein, zuerst heraus', 'FIFO: zuerst hinein, zuerst heraus'], ['Hinein', 'push (oben drauf)', 'enqueue (hinten anstellen)'], ['Heraus', 'pop (von oben)', 'dequeue (von vorne)'], ['Beispiele', 'Rückgängig-Funktion, Zurück-Knopf im Browser, Aufrufstapel bei Funktionen, Klammern prüfen', 'Druckaufträge, Nachrichten zwischen Programmen, Kundenanfragen der Reihe nach']], 'Im Vergleich'),
          A.text('Wo du den Stapel schon kennst', 'Jedes Mal, wenn eine Funktion eine andere aufruft, legt der Computer einen Zettel auf den **Aufrufstapel**: „Hier geht es weiter, wenn die andere fertig ist.“ Bei einer Rekursion ohne Abbruch wird dieser Stapel immer höher, bis er umkippt. Diese Fehlermeldung heißt deshalb **Stack Overflow**.')
        ],
        quiz: [
          A.q('Nach welcher Regel arbeitet ein Stapel (Stack)?', ['LIFO: Das zuletzt hineingelegte Element kommt zuerst heraus', 'FIFO: Das zuerst hineingelegte Element kommt zuerst heraus', 'Das kleinste Element kommt zuerst heraus', 'Die Elemente kommen in zufälliger Reihenfolge heraus'], 0, 'Wie beim Tellerstapel: oben drauf, oben weg.'),
          A.q('Welche Datenstruktur passt zu Druckaufträgen, die der Reihe nach abgearbeitet werden?', ['Warteschlange (Queue)', 'Stapel (Stack)', 'Binärbaum', 'Zweidimensionales Array'], 0, 'Wer zuerst druckt, wird zuerst bedient: FIFO.'),
          A.q('Was bedeutet die Fehlermeldung „Stack Overflow“ meistens?', ['Zu viele verschachtelte Aufrufe, oft eine Rekursion ohne Abbruchbedingung', 'Ein Array wurde über sein letztes Element hinaus beschrieben', 'Der Heap ist voll, weil Objekte nie freigegeben wurden', 'Eine Zahl ist größer geworden, als ihr Datentyp fassen kann'], 0, 'Jeder Aufruf legt etwas auf den Aufrufstapel. Ohne Abbruch wächst er, bis kein Platz mehr da ist.')
        ],
        tasks: [
          A.fill('Auf einen leeren Stapel kommen nacheinander A, B, C. Dann wird **einmal pop** ausgeführt. Welches Element kommt heraus?', '{{C}}', 'Ein Stapel arbeitet nach LIFO: Last In, First Out.'),
          A.fill('In eine leere Warteschlange kommen nacheinander A, B, C. Dann wird **einmal dequeue** ausgeführt. Welches Element kommt heraus?', '{{A}}', 'Eine Warteschlange arbeitet nach FIFO: First In, First Out.'),
          A.js('Schreibe `klammernOk(text)`: Gib `true` zurück, wenn alle Klammern `()`, `[]` und `{}` richtig geschlossen sind, sonst `false`. Andere Zeichen ignorierst du. Benutze einen Stapel: öffnende Klammer drauf, bei einer schließenden muss oben die passende öffnende liegen.', 'function klammernOk(text) {\n  const stapel = [];\n  const paare = { ")": "(", "]": "[", "}": "{" };\n  // dein Code\n  return stapel.length === 0;\n}', [{ fn: 'klammernOk', args: ['(a[b]{c})'], expect: true }, { fn: 'klammernOk', args: ['{[()()]}'], expect: true }, { fn: 'klammernOk', args: ['(]'], expect: false }, { fn: 'klammernOk', args: ['(('], expect: false }, { fn: 'klammernOk', args: [')('], expect: false }, { fn: 'klammernOk', args: [''], expect: true }], 'Benutze ein Array als Stapel: Öffnende Klammern legst du drauf, bei jeder schließenden prüfst du, ob oben die passende öffnende liegt. Am Ende muss der Stapel leer sein.', 'function klammernOk(text) {\n  const stapel = [];\n  const paare = { ")": "(", "]": "[", "}": "{" };\n  for (const z of text) {\n    if (z === "(" || z === "[" || z === "{") stapel.push(z);\n    else if (paare[z]) {\n      if (stapel.pop() !== paare[z]) return false;\n    }\n  }\n  return stapel.length === 0;\n}')
        ]
      },

      /* ---------- 4. Struktogramm und PAP (AP2-Vertiefung) ---------- */
      {
        id: 'struktogramm', standalone: true, domain: 'shop', stage: 4,
        title: 'Struktogramm und PAP: Prüfungsvertiefung',
        goal: 'Du übersetzt prüfungstypische Struktogramme und PAPs sicher in Pseudocode, prüfst sie per Schreibtischtest und erkennst typische IHK-Fallen bei Schleifen und Verzweigungen.',
        terms: ['Struktogramm', ['Programmablaufplan (PAP)', 'PAP', 'Programmablaufplan'], 'Schreibtischtest', 'Kopfgesteuerte Schleife', 'Fußgesteuerte Schleife'],
        parts: [
          A.text('Grundlagen und Prüfungsfokus', 'Alle Symbole von PAP und Struktogramm (Sequenz, Verzweigung, Schleifen, Unterprogrammaufruf) lernst du Schritt für Schritt in [PSS: PAP und Struktogramm](/code-lernen/kurs/pss/pap/). Hier trainierst du gezielt, was die **AP2** verlangt: fremde Struktogramme lesen, **rückwärts in Pseudocode** übersetzen und Fehler im Ablaufplan aufdecken.'),
          A.nsd([
            'preise <- [1999, 4950, 999, 3490]',
            'summe <- 0',
            'i <- 0',
            { solange: 'solange i < LÄNGE(preise)', tue: [
              { wenn: 'preise[i] >= 2000 ?', ja: ['summe <- summe + preise[i]'], nein: ['// unter 20 Euro ignorieren'] },
              'i <- i + 1'
            ] },
            'Ausgabe: summe'
          ], 'Typische AP2-Aufgabe: Verzweigung in einer Schleife', 'Lies von außen nach innen: Die **kopfgesteuerte Schleife** läuft über alle Artikelpreise, die innere **Verzweigung** addiert nur Artikel ab 20 Euro (4950 + 3490 = 8440 Cent).'),
          A.code('pseudo', [
            'preise <- [1999, 4950, 999, 3490]',
            'summe <- 0',
            'i <- 0',
            'SOLANGE i < LÄNGE(preise)§Äußerer Kasten im Struktogramm.',
            '  WENN preise[i] >= 2000 DANN§Inneres Dreieck: nur Artikel ab 20 Euro zählen mit.',
            '    summe <- summe + preise[i]',
            '  ENDE WENN',
            '  i <- i + 1§Wichtig: steht hinter ENDE WENN, damit i in jedem Durchlauf wächst!',
            'ENDE SOLANGE',
            'AUSGABE summe'
          ], 'Übersetzung in Pseudocode (zum Mitverfolgen)', { praxis: 'In der AP2 ist oft genau ein solcher verschachtelter Kasten vorgegeben – und gefragt wird nach dem Endwert per Schreibtischtest oder nach dem passenden Pseudocode.' }),
          A.table(['Typische Prüfungsfalle', 'Woran du sie erkennst', 'Richtige Lösung'], [
            ['`i <- i + 1` steht im Ja-Zweig statt danach', 'Sobald die Bedingung falsch ist, wächst `i` nicht mehr → Endlosschleife', 'Zähler immer **hinter** der Verzweigung erhöhen'],
            ['Durchführungs- vs. Abbruchbedingung', 'Fußgesteuerte Schleife: Struktogramm schreibt `solange x <= 0`, Pseudocode `WIEDERHOLE … BIS`', 'Für `BIS` die Bedingung **umdrehen** (`BIS x > 0`)'],
            ['`summe` oder `min` falsch initialisiert', '`min <- 0` bei positiven Preisen bleibt für immer 0', '`summe <- 0`, aber `min <- preise[0]`'],
            ['Spaghetti-Pfeile im PAP', 'Rücksprünge quer über mehrere Rauten', 'Sauberes **Struktogramm** erlaubt keine freien Sprünge (strukturierte Programmierung)']
          ], 'Die vier häufigsten PAP-/Struktogramm-Fallen in der AP2'),
          A.table(['Grundlagen nachschlagen', 'Direktlink'], [
            ['Alle Symbole von PAP und Struktogramm', '[PSS: PAP und Struktogramm](/code-lernen/kurs/pss/pap/)'],
            ['Schreibtischtest Schritt für Schritt üben', '[Pseudocode: Schreibtischtest und Fehlersuche](/code-lernen/kurs/pseudo/schreibtisch/)']
          ], 'Verweise')
        ],
        tips: [
          A.tip('Zeichne dir bei verschachtelten Struktogrammen in der Prüfung sofort eine kleine **Schreibtischtest-Tabelle** (`i`, `preise[i]`, `summe`) an den Rand – so entgeht dir kein Grenzwertfehler.')
        ],
        quiz: [
          A.q('Warum zwingt ein Struktogramm stärker zu sauberem Code als ein PAP?', ['Es erlaubt nur geschachtelte Blöcke ohne beliebige Sprungpfeile', 'Es kann direkt ohne Übersetzung von der CPU ausgeführt werden', 'Es kennt keine Schleifen und verhindert dadurch Endlosschleifen', 'Es enthält automatisch alle Datentypen der Zielsprache'], 0, 'Im PAP kann man Pfeile beliebig kreuz und quer ziehen; das Struktogramm lässt nur strukturierte Blöcke zu.'),
          A.q('Im Struktogramm steht `i <- i + 1` versehentlich **im** Ja-Zweig einer Verzweigung statt dahinter. Was passiert beim ersten Nein-Fall?', ['Endlosschleife, weil i nicht weitergezählt wird', 'Die Schleife bricht sofort ohne Ergebnis ab', 'i wird automatisch am Ende des Blocks erhöht', 'Es entsteht ein Syntaxfehler beim Übersetzen'], 0, 'Bleibt i unverändert, wird dasselbe Element immer wieder geprüft: Endlosschleife.'),
          A.q('Wann wählst du in einer Prüfungsaufgabe eine **fußgesteuerte** statt einer kopfgesteuerten Schleife?', ['Wenn der Rumpf mindestens einmal laufen muss (z. B. Eingabeprüfung)', 'Wenn die Anzahl der Durchläufe vorab feststeht (z. B. 10-mal)', 'Wenn die Liste eventuell leer ist und nichts passieren darf', 'Wenn die Schleife eine Verzweigung im Inneren enthält'], 0, 'Fußgesteuert = erst ausführen, dann prüfen, also mindestens ein Durchlauf.')
        ],
        tasks: [
          A.desk('AP2-Schreibtischtest: Nur Artikel ab 2000 Cent werden addiert. Trage i und summe nach jedem Durchlauf ein.', 'pseudo', [
            'preise <- [1999, 4950, 999, 3490]',
            'summe <- 0',
            'i <- 0',
            'SOLANGE i < LÄNGE(preise)',
            '  WENN preise[i] >= 2000 DANN',
            '    summe <- summe + preise[i]',
            '  ENDE WENN',
            '  i <- i + 1',
            '  AUSGABE i, summe',
            'ENDE SOLANGE'
          ], { at: 8, cols: ['i', 'summe'] }, 'Prüfe bei jedem Durchlauf, ob preise[i] >= 2000 gilt.', '1999 nein (summe 0), 4950 ja (4950), 999 nein (4950), 3490 ja (8440).'),
          A.bug('Prüfungsfalle: Der Filter soll alle Artikel **ab** 2000 Cent zählen, aber bei genau 2000 Cent zählt er nicht mit.', 'pseudo', [
            'preise <- [1999, 2000, 3490, 4950]',
            'anzahl <- 0',
            'FÜR JEDES p IN preise',
            '  WENN p > 2000 DANN',
            '    anzahl <- anzahl + 1',
            '  ENDE WENN',
            'ENDE FÜR',
            'AUSGABE anzahl'
          ], { line: 3, kind: 'logik', fixes: [
            'WENN p >= 2000 DANN',
            'WENN p <= 2000 DANN',
            'WENN p = 2000 DANN',
            'WENN p < 2000 DANN'
          ], expect: '3' }, '„Ab 2000“ schließt 2000 ein. Welcher Vergleichsoperator passt?', '> lässt 2000 aus und liefert 2 statt 3. Richtig ist >= 2000.')
        ]
      },

      /* ---------- 5. Testen ---------- */
      {
        id: 'testen', stage: 4, title: 'Testen: Testfälle, Grenzwerte, Unit-Tests', goal: 'Du kannst Black-Box- und White-Box-Test unterscheiden, Äquivalenzklassen und Grenzwerte bilden und einen einfachen Unit-Test lesen.',
        parts: [
          A.text('Warum testen?', 'Ein Programm, das niemand geprüft hat, ist wie eine Brücke, über die noch kein Auto gefahren ist. Tests zeigen **Fehler**, bevor sie beim Kunden auftreten. Sie beweisen nicht, dass etwas fehlerfrei ist, aber jeder bestandene Test macht es wahrscheinlicher.'),
          A.table(['', 'Black-Box-Test', 'White-Box-Test'], [['Bild', 'Ein Automat mit Klappe: Du wirfst etwas hinein und schaust, was herauskommt', 'Du schraubst den Automaten auf und prüfst jedes Zahnrad'], ['Grundlage', 'Anforderungen, Spezifikation', 'der Quellcode'], ['Wer?', 'oft Tester oder Fachabteilung', 'meist die Entwickler'], ['Ziel', 'Tut es das, was es soll?', 'Wird jeder Zweig, jede Anweisung durchlaufen?']], 'Black-Box und White-Box'),
          A.text('Das Beispiel: Eintrittspreise', 'Ein Schwimmbad verlangt: unter 6 Jahren **0 Euro**, 6 bis 17 Jahre **5 Euro**, 18 bis 64 Jahre **12 Euro**, ab 65 Jahren **8 Euro**. Alle Alter von 0 bis 120 einzeln zu testen, wäre zu viel. Stattdessen bildet man **Äquivalenzklassen**: Gruppen von Werten, bei denen das Programm sich gleich verhalten soll. Aus jeder Klasse genügt **ein** Vertreter.'),
          A.table(['Äquivalenzklasse', 'Bereich', 'Vertreter', 'Erwartet'], [['ungültig', 'kleiner als 0', '-1', 'Fehlermeldung'], ['Kind', '0 bis 5', '3', '0 Euro'], ['Jugendlich', '6 bis 17', '12', '5 Euro'], ['Erwachsen', '18 bis 64', '40', '12 Euro'], ['Senior', 'ab 65', '70', '8 Euro']], 'Äquivalenzklassen bilden'),
          A.text('Grenzwerte: wo die Fehler wohnen', 'Fehler passieren am liebsten **an den Rändern**: Wer `<` schreibt, wo `<=` gemeint war, liegt genau an der Grenze daneben. Deshalb testet man zusätzlich die **Grenzwerte**, also den letzten Wert vor und den ersten Wert nach jeder Grenze: **5 und 6, 17 und 18, 64 und 65**. Das ist wie beim Türsteher, der „ab 18“ prüft: Spannend sind nicht 30-Jährige, sondern jemand, der heute 18 wird.'),
          A.pseudo('FUNKTION eintrittspreis(alter)\n  WENN alter < 6 DANN\n    GIB ZURÜCK 0\n  SONST WENN alter < 18 DANN\n    GIB ZURÜCK 5\n  SONST WENN alter < 65 DANN\n    GIB ZURÜCK 12\n  SONST\n    GIB ZURÜCK 8\n  ENDE WENN\nENDE FUNKTION\nFÜR JEDES a IN [5, 6, 17, 18, 64, 65]\n  AUSGABE a, eintrittspreis(a)\nENDE FÜR', 'Grenzwerte durchspielen', 'Verfolge, welcher Zweig bei 17 und welcher bei 18 greift. Genau dort würde ein falsches `<=` auffallen.'),
          A.code('java', ['@Test§Markiert eine Methode als Test (JUnit). Das Testwerkzeug findet und startet sie automatisch.', 'void jugendlicheZahlenFuenfEuro() {§Der Name sagt, was geprüft wird. So versteht man einen roten Test sofort.', '    int alter = 17;§Arrange: Ausgangslage vorbereiten.', '    int preis = Kasse.eintrittspreis(alter);§Act: die zu prüfende Methode aufrufen.', '    assertEquals(5, preis);§Assert: Erwartung prüfen. Erst der erwartete Wert, dann der tatsächliche.', '}§'], 'Ein Unit-Test in Java', 'Ein **Unit-Test** prüft eine kleine Einheit, meist eine einzelne Methode, automatisch. Das Muster heißt **Arrange, Act, Assert**: vorbereiten, ausführen, prüfen. Laufen alle Tests nach jeder Änderung, merkt man sofort, wenn etwas kaputtgeht (**Regressionstest**).'),
          A.table(['Teststufe', 'Was wird geprüft?'], [['Unit-Test (Modultest)', 'einzelne Methoden und Klassen'], ['Integrationstest', 'das Zusammenspiel mehrerer Teile, zum Beispiel Programm und Datenbank'], ['Systemtest', 'das ganze System gegen die Anforderungen'], ['Abnahmetest', 'der Kunde prüft, ob er das Ergebnis annimmt']], 'Die Teststufen'),
          A.table(['Maß', 'Name', 'Was muss mindestens einmal laufen?'], [
            ['**C0**', 'Anweisungsüberdeckung', 'Jede einzelne Codezeile (Anweisung) im Programm mindestens einmal.'],
            ['**C1**', 'Zweigüberdeckung', 'Jeder `if`- und `else`-Zweig (wahr **und** falsch) mindestens einmal – stärker als C0!'],
            ['**C2**', 'Pfadüberdeckung', 'Jede mögliche Kombination aus Zweigen (bei vielen Schleifen/Verzweigungen oft nicht mehr vollständig testbar).']
          ], 'White-Box-Überdeckungsmaße (C0, C1, C2)', 'In der AP2 häufig gefragt: **Test-Driven Development (TDD)** dreht die Reihenfolge um (**Red → Green → Refactor**): Erst scheiternden Test schreiben, dann minimalen Code bis er grün ist, dann aufräumen. Und wenn eine Methode z. B. eine Datenbank oder ein Zahlungsgateway braucht, ersetzt ein **Mock** (Attrappe) die echte Gegenstelle im Unit-Test.')
        ],
        quiz: [
          A.q('Was kennzeichnet einen Black-Box-Test?', ['Er prüft Ein- und Ausgaben anhand der Anforderungen, ohne in den Code zu schauen', 'Er prüft jeden Zweig im Quellcode, damit jede Zeile einmal ausgeführt wird', 'Er prüft, ob neue Änderungen alte, schon getestete Funktionen kaputt machen', 'Er wird vom Compiler beim Übersetzen automatisch ausgeführt'], 0, 'Der Code ist eine schwarze Kiste. Gefragt ist nur: Kommt bei dieser Eingabe das Richtige heraus?'),
          A.q('Gültig sind Werte von 18 bis 65. Welche Grenzwerte testest du?', ['17, 18, 65 und 66', '18, 19, 64 und 65', '0, 18, 65 und 100', '17 und 66'], 0, 'Jeweils der letzte ungültige und der erste gültige Wert an beiden Grenzen.'),
          A.q('Wofür steht „Arrange, Act, Assert“?', ['Vorbereiten, ausführen, prüfen: der Aufbau eines Unit-Tests', 'Planen, umsetzen, abnehmen: die Phasen eines Projekts', 'Anforderung, Analyse, Abnahme: die Schritte der Planung', 'Anlegen, ändern, auslesen: die Grundbefehle einer Datenbank'], 0, 'Jeder gute Unit-Test hat diese drei Teile.'),
          A.q('Was verlangt die **C1-Überdeckung** (Zweigüberdeckung) im White-Box-Test?', ['Jeder wahre und jeder falsche Zweig jeder Verzweigung läuft mindestens einmal', 'Jeder mögliche Pfad durch alle Schleifen wird vollständig durchlaufen', 'Es werden ausschließlich Grenzwerte aus dem Pflichtenheft geprüft', 'Nur die Hauptmethode ohne Fehlerzweige wird einmal ausgeführt'], 0, 'C0 = jede Anweisung, C1 = jeder Zweig (auch leere else-Zweige!), C2 = jeder Pfad.'),
          A.q('Wer führt üblicherweise den Abnahmetest durch?', ['Der Kunde bzw. Auftraggeber', 'Der Compiler', 'Nur der Entwickler der Methode', 'Das Betriebssystem'], 0, 'Bei der Abnahme entscheidet der Auftraggeber, ob das Ergebnis den Anforderungen entspricht.')
        ],
        tasks: [
          A.fill('Gültig sind Bestellmengen von 1 bis 99. Nenne die vier Grenzwerte (aufsteigend).', '{{0}}, {{1}}, {{99}}, {{100}}', 'Je der letzte ungültige und der erste gültige Wert an der unteren und an der oberen Grenze.'),
          A.js('Schreibe `eintrittspreis(alter)` nach der Preisliste: unter 6 Jahren 0, 6 bis 17 Jahre 5, 18 bis 64 Jahre 12, ab 65 Jahren 8. Die Tests prüfen gezielt die Grenzwerte.', 'function eintrittspreis(alter) {\n  // dein Code\n}', [{ fn: 'eintrittspreis', args: [5], expect: 0 }, { fn: 'eintrittspreis', args: [6], expect: 5 }, { fn: 'eintrittspreis', args: [17], expect: 5 }, { fn: 'eintrittspreis', args: [18], expect: 12 }, { fn: 'eintrittspreis', args: [64], expect: 12 }, { fn: 'eintrittspreis', args: [65], expect: 8 }], 'Prüfe die Altersgrenzen von unten nach oben und gib beim ersten Treffer zurück. Achte darauf, ob die Grenze selbst noch dazugehört.', 'function eintrittspreis(alter) {\n  if (alter < 6) return 0;\n  if (alter < 18) return 5;\n  if (alter < 65) return 12;\n  return 8;\n}')
        ]
      },

      /* ---------- 6. Entwurfsmuster ---------- */
      {
        id: 'muster', stage: 4, title: 'Entwurfsmuster: Singleton, Observer, MVC', goal: 'Du kannst die drei prüfungsrelevanten Entwurfsmuster erklären, im Code erkennen und sagen, welches Problem sie lösen.',
        parts: [
          A.text('Was ist ein Entwurfsmuster?', 'Ein **Entwurfsmuster** (Design Pattern) ist eine bewährte Lösung für ein Problem, das beim Programmieren immer wieder auftaucht. Es ist kein fertiger Code, sondern eher ein **Bauplan-Tipp**, so wie Architekten nicht jedes Treppenhaus neu erfinden. Für die Prüfung sind vor allem drei wichtig.'),
          A.text('Singleton: Es gibt nur einen', 'Manche Dinge darf es nur **einmal** geben: eine Verbindung zur Datenbank, die Einstellungen eines Programms, das Protokoll. Ein Schiff hat genau einen Kapitän. Das **Singleton** sorgt dafür: Der Konstruktor ist **privat**, niemand kann von außen `new` aufrufen. Stattdessen gibt eine **statische Methode** immer dasselbe Objekt heraus und erzeugt es nur beim ersten Mal.'),
          A.code('java', ['public class Konfiguration {§Die Klasse, von der es nur ein Objekt geben soll.', '    private static Konfiguration instanz;§Hier wird das eine Objekt aufbewahrt. static: gehört zur Klasse, nicht zu einem Objekt.', '    private Konfiguration() { }§Privater Konstruktor: Von außen ist new Konfiguration() verboten.', '    public static Konfiguration getInstanz() {§Der einzige Weg zum Objekt.', '        if (instanz == null) {§Gibt es noch keins?', '            instanz = new Konfiguration();§Dann wird es jetzt, beim ersten Aufruf, erzeugt.', '        }§', '        return instanz;§Jeder Aufruf bekommt dasselbe Objekt.', '    }§', '}§'], 'Singleton in Java'),
          A.uml('klasse Konfiguration\n  - instanz: Konfiguration\n  - Konfiguration()\n  + getInstanz(): Konfiguration', 'Singleton im Klassendiagramm', 'Typisch: privater Konstruktor (`-`) und eine öffentliche Methode, die das eine Objekt liefert. Statische Elemente werden in UML eigentlich unterstrichen.'),
          A.text('Observer: Abonnieren statt Nachfragen', 'Stell dir einen YouTube-Kanal vor. Die Zuschauer fragen nicht jede Minute nach, ob es ein neues Video gibt. Sie **abonnieren** den Kanal, und der Kanal **benachrichtigt** alle Abonnenten, sobald etwas passiert. Das ist das **Observer-Muster** (Beobachter): Ein **Subjekt** führt eine Liste von **Beobachtern** und ruft bei jeder Änderung deren Methode auf. Das Subjekt muss die Beobachter nicht im Einzelnen kennen, nur ihre gemeinsame Schnittstelle.'),
          A.uml('klasse Kanal\n  - abonnenten: List\n  + abonnieren(a: Abonnent): void\n  + veroeffentlichen(titel: String): void\nschnittstelle Abonnent\n  + benachrichtigen(titel: String): void\nklasse Zuschauer\n  + benachrichtigen(titel: String): void\nklasse Mailversand\n  + benachrichtigen(titel: String): void\nKanal "1" --> "*" Abonnent : informiert\nZuschauer ..|> Abonnent\nMailversand ..|> Abonnent', 'Observer im Klassendiagramm', 'Der `Kanal` kennt nur die Schnittstelle `Abonnent`. Ob ein Zuschauer oder ein Mailversand dahintersteckt, ist ihm egal. Neue Abonnenten-Arten kommen dazu, ohne den Kanal zu ändern.'),
          A.code('java', ['public void veroeffentlichen(String titel) {§Etwas Neues ist passiert.', '    for (Abonnent a : abonnenten) {§Alle, die sich angemeldet haben, der Reihe nach.', '        a.benachrichtigen(titel);§Jeder bekommt Bescheid und reagiert auf seine Art (Polymorphie).', '    }§', '}§'], 'Das Herz des Observers'),
          A.text('MVC: Model, View, Controller', 'Ein Restaurant hat drei Bereiche, die sich nicht in die Quere kommen: Die **Küche** hat die Zutaten und kocht (das **Model**, die Daten und Regeln). Der **Teller** zeigt, was gekocht wurde, schön angerichtet (die **View**, die Anzeige). Der **Kellner** nimmt Bestellungen an, gibt sie an die Küche weiter und bringt den Teller (der **Controller**, die Steuerung). Weil die Teile getrennt sind, kann man die Anzeige austauschen, zum Beispiel eine App statt einer Webseite, ohne die Küche umzubauen.'),
          A.seq(['Nutzer', 'Controller', 'Model', 'View'], [['Nutzer', 'Controller', 'klickt „Speichern“'], ['Controller', 'Model', 'speichereKunde(daten)'], ['Model', 'Controller', 'gespeichert', 'ret'], ['Controller', 'View', 'zeigeBestaetigung()'], ['View', 'Nutzer', 'Meldung „Gespeichert“', 'ret']], 'Ein Klick durch MVC'),
          A.table(['Muster / Architektur', 'Kategorie', 'Kurz erklärt am Onlineshop'], [
            ['**Factory** (Fabrikmethode)', 'Erzeugungsmuster', 'Eine zentrale Methode erzeugt das passende Objekt (`PayPal`, `Rechnung`, `Kreditkarte`), ohne dass der Aufrufer überall `new` schreiben muss.'],
            ['**Strategy** (Strategie)', 'Verhaltensmuster', 'Austauschbare Rechenregeln hinter einer Schnittstelle (z. B. `StandardRabatt`, `BlackFridayRabatt`, `StammkundenRabatt`) – zur Laufzeit wechselbar.'],
            ['**3-Schichten-Architektur**', 'Architekturmuster', 'Trennung in **Präsentation** (UI), **Fachlogik** (Geschäftsregeln) und **Datenhaltung** (Datenbank) – jede Schicht spricht nur mit der nächsten.']
          ], 'Weitere häufige AP2-Muster: Factory, Strategy und 3-Schichten')
        ],
        quiz: [
          A.q('Welches Problem löst das Singleton-Muster?', ['Es stellt sicher, dass es von einer Klasse höchstens ein Objekt gibt', 'Es benachrichtigt alle angemeldeten Objekte, sobald sich etwas ändert', 'Es trennt Daten, Anzeige und Steuerung in drei eigene Teile', 'Es erzeugt Objekte, ohne dass der Aufrufer die Klasse kennt'], 0, 'Ein Kapitän pro Schiff: privater Konstruktor, eine statische Methode liefert immer dasselbe Objekt.'),
          A.q('Woran erkennst du ein Singleton im Code?', ['Privater Konstruktor und eine statische Methode, die das Objekt liefert', 'Öffentlicher Konstruktor und eine Liste, in der sich Beobachter anmelden', 'Drei getrennte Pakete mit den Namen Model, View und Controller', 'Eine abstrakte Klasse, von der genau eine Unterklasse erbt'], 0, 'Ohne privaten Konstruktor könnte jeder mit new weitere Objekte erzeugen.'),
          A.q('Im MVC-Muster: Welcher Teil enthält die Daten und die Geschäftsregeln?', ['Model', 'View', 'Controller', 'Router'], 0, 'Die Küche im Restaurant-Bild.'),
          A.q('Ein Shop will Rabattregeln (Standard, Aktion, Stammkunde) zur Laufzeit austauschen, ohne den Warenkorb umzubauen. Welches Muster passt?', ['Strategy', 'Singleton', 'Observer', 'Bubble Sort'], 0, 'Strategy kapselt austauschbare Algorithmen hinter einer gemeinsamen Schnittstelle.'),
          A.q('Eine Wetterstation soll bei jeder neuen Messung mehrere Anzeigen aktualisieren. Welches Muster passt?', ['Observer', 'Singleton', 'MVC', 'Bubble Sort'], 0, 'Die Station ist das Subjekt, die Anzeigen sind die Beobachter.')
        ],
        tasks: [
          A.fill('Ergänze: Beim Singleton ist der Konstruktor ...', '{{private|privat}}', 'Nur so kann niemand von außen ein zweites Objekt mit new erzeugen.'),
          A.fill('Im MVC-Muster ist die Anzeige die ...', '{{View}}', 'Model sind die Daten, Controller die Steuerung. Fehlt noch der dritte Buchstabe.')
        ]
      },

      /* ---------- 7. Zustandsdiagramm & UML-Überblick (AP2-Vertiefung) ---------- */
      {
        id: 'uml2', standalone: true, domain: 'shop', stage: 4,
        title: 'Zustandsdiagramm und die fünf UML-Diagramme im Vergleich',
        goal: 'Du liest und entwirfst Zustandsdiagramme für Bestellungen und Tickets und entscheidest in Prüfungsaufgaben sicher, welches der fünf UML-Diagramme zu welcher Frage passt.',
        terms: ['Zustandsdiagramm', ['Anwendungsfalldiagramm (Use Case)', 'Anwendungsfalldiagramm', 'Use-Case'], 'Aktivitätsdiagramm', 'Klassendiagramm', 'Sequenzdiagramm'],
        parts: [
          A.text('Die fünf UML-Diagramme der AP2 auf einen Blick', 'Vier der fünf prüfungsrelevanten UML-Diagramme kennst du bereits mit vielen Beispielen aus den Grundlagenkursen:\n- **Anwendungsfalldiagramm** → [PSS: Use-Case](/code-lernen/kurs/pss/usecase/)\n- **Aktivitätsdiagramm** → [PSS: Aktivitätsdiagramm](/code-lernen/kurs/pss/aktivitaet/)\n- **Klassendiagramm** → [Modellieren: Beziehungen & Entwurf](/code-lernen/kurs/oop/entwurf/)\n- **Sequenzdiagramm** → [Modellieren: Sequenzdiagramme](/code-lernen/kurs/oop/sequenz/)\n\nHier kommt das fünfte dazu – das **Zustandsdiagramm** – plus die sichere Abgrenzung für Prüfungsfragen.'),
          A.table(['UML-Diagramm', 'Beantwortet die Frage', 'Art', 'Schlüssel-Elemente'], [
            ['**Anwendungsfalldiagramm** (Use-Case)', 'Wer kann was mit dem System tun?', 'Verhalten', 'Akteure außen, Ovale innen, `«include»`, `«extend»`'],
            ['**Aktivitätsdiagramm**', 'In welcher Reihenfolge läuft ein Vorgang ab?', 'Verhalten', 'Aktionen, Rauten `[Guard]`, Balken (parallel), Schwimmbahnen'],
            ['**Zustandsdiagramm**', 'Welche Zustände hat **ein** Objekt, und wodurch wechselt es?', 'Verhalten', 'Zustände, Übergänge `Ereignis [Bedingung] / Aktion`'],
            ['**Klassendiagramm**', 'Welche Klassen gibt es und wie hängen sie zusammen?', 'Struktur', '3 Fächer, `+ - # ~`, `--|>`, `..|>`, `*--`, `o--`, `-->`'],
            ['**Sequenzdiagramm**', 'Wer ruft wen in welcher zeitlichen Reihenfolge auf?', 'Verhalten', 'Lebenslinien, Aufrufe, Rückgaben, `loop`/`alt`/`opt`']
          ], 'Entscheidungshilfe für die AP2'),
          A.text('Das Zustandsdiagramm: Lebenslauf eines Objekts', 'Ein Objekt wie eine **Bestellung** im Onlineshop oder ein **Ticket** im Service-Desk befindet sich zu jedem Zeitpunkt in **genau einem Zustand** (z. B. `neu`, `bezahlt`, `versendet`, `zugestellt`, `storniert`). Ein **Ereignis** löst einen **Übergang** in den nächsten Zustand aus – oft mit einer **Bedingung** in eckigen Klammern (`[Guard]`) und einer optionalen **Aktion** hinter einem Schrägstrich (`/`).'),
          A.table(['Zustand vorher', 'Übergang: Ereignis [Bedingung] / Aktion', 'Zustand nachher'], [
            ['`neu`', '`bezahlen [Betrag gedeckt] / Rechnung erstellen`', '`bezahlt`'],
            ['`neu`', '`stornieren`', '`storniert`'],
            ['`bezahlt`', '`versenden / Tracking-Mail senden`', '`versendet`'],
            ['`bezahlt`', '`stornieren [noch nicht gepackt] / Betrag erstatten`', '`storniert`'],
            ['`versendet`', '`zustellen`', '`zugestellt`']
          ], 'Zustandstabelle einer Shop-Bestellung', 'Jede Zeile wird im Diagramm ein beschrifteter Pfeil zwischen zwei abgerundeten Kästen. Wichtig: Aus `versendet` gibt es **keinen** Pfeil mehr zu `storniert` – genau solche fachlichen Regeln macht das Zustandsdiagramm sofort sichtbar.'),
          A.code('pseudo', [
            'zustand <- "neu"§Startzustand der Bestellung.',
            'ereignis <- "bezahlen"',
            'WENN zustand = "neu" UND ereignis = "bezahlen" DANN§Übergang: nur aus „neu“ erlaubt.',
            '  zustand <- "bezahlt"',
            'ENDE WENN',
            'ereignis <- "versenden"',
            'WENN zustand = "bezahlt" UND ereignis = "versenden" DANN',
            '  zustand <- "versendet"',
            'ENDE WENN',
            'AUSGABE "Aktueller Zustand:", zustand'
          ], 'Zustandsübergänge im Code (Pseudocode)', { praxis: 'Genau so arbeiten Bestell- und Ticket-Workflows im Backend: Bevor eine Methode den Status ändert, prüft sie, ob der Übergang vom aktuellen Zustand aus erlaubt ist.' }),
          A.table(['Zustand vorher (Ticketsystem)', 'Ereignis', 'Zustand nachher'], [
            ['`offen`', '`zuweisen(techniker)`', '`in Arbeit`'],
            ['`in Arbeit`', '`loesen()`', '`erledigt`'],
            ['`erledigt`', '`wiedereroeffnen [Frist <= 14 Tage]`', '`offen`']
          ], 'Zweites Beispiel: Lebenslauf eines IT-Tickets')
        ],
        tips: [
          A.warn('Verwechsle in der Prüfung nicht **Aktivitätsdiagramm** (Ablauf von Arbeitsschritten, oft über mehrere Rollen) mit **Zustandsdiagramm** (Zustände **eines einzelnen** Objekts und Ereignisse dazwischen).'),
          A.tip('Die Beschriftung eines Übergangs im Zustandsdiagramm folgt dem festen Muster: `Ereignis [Bedingung] / Aktion`.')
        ],
        quiz: [
          A.q('Mit welchem UML-Diagramm modellierst du den Lebenslauf einer Bestellung (`neu`, `bezahlt`, `versendet`, `storniert`)?', ['Zustandsdiagramm', 'Anwendungsfalldiagramm', 'Klassendiagramm', 'Sequenzdiagramm'], 0, 'Zustände eines einzelnen Objekts und die Ereignisse zwischen ihnen gehören ins Zustandsdiagramm.'),
          A.q('Welches der fünf UML-Diagramme ist ein **Strukturdiagramm** (kein Verhaltensdiagramm)?', ['Klassendiagramm', 'Sequenzdiagramm', 'Aktivitätsdiagramm', 'Anwendungsfalldiagramm'], 0, 'Das Klassendiagramm zeigt den statischen Aufbau (Struktur); die anderen vier zeigen Verhalten.'),
          A.q('An einem Übergang im Zustandsdiagramm steht `stornieren [noch nicht gepackt] / Betrag erstatten`. Was ist `[noch nicht gepackt]`?', ['Die Bedingung (Guard), unter der der Übergang erlaubt ist', 'Der Name des nachfolgenden Zustands im Diagramm', 'Eine parallele Aktion, die gleichzeitig ausgeführt wird', 'Der Akteur, der die Stornierung ausgelöst hat'], 0, 'Ereignis [Bedingung] / Aktion: Eckige Klammern stehen immer für die Bedingung.'),
          A.q('Ein Projekt möchte festhalten, welche Funktionen Kunden und Lageristen im Shop nutzen können – ohne zeitliche Reihenfolge. Welches Diagramm passt?', ['Anwendungsfalldiagramm', 'Zustandsdiagramm', 'Sequenzdiagramm', 'Aktivitätsdiagramm'], 0, 'Wer kann was ohne Reihenfolge = Anwendungsfalldiagramm.')
        ],
        tasks: [
          A.fill('Vervollständige das Beschriftungsmuster für Übergänge im Zustandsdiagramm: `Ereignis [{{Bedingung}}] / Aktion`', '{{Bedingung|Guard}}', 'In eckigen Klammern steht die Voraussetzung für den Übergang.'),
          A.predict('Zustandsprüfung im Shop: Was gibt der Code aus, wenn eine bereits versendete Bestellung storniert werden soll?', [
            'zustand <- "versendet"',
            'WENN zustand = "neu" ODER zustand = "bezahlt" DANN',
            '  zustand <- "storniert"',
            'SONST',
            '  AUSGABE "Storno nicht mehr möglich"',
            'ENDE WENN',
            'AUSGABE zustand'
          ], 'Storno nicht mehr möglich\nversendet', 'Prüfe, ob die Bedingung bei zustand = "versendet" wahr ist.', 'Aus „versendet“ führt kein Übergang zu „storniert“. Der Zustand bleibt unverändert.')
        ]
      },

      /* ---------- 8. Datenbanken entwerfen ---------- */
      {
        id: 'erm', stage: 4, title: 'Datenbanken entwerfen: ERM und Normalisierung', goal: 'Du kannst ein einfaches ERM lesen, Kardinalitäten bestimmen, eine n:m-Beziehung auflösen und eine Tabelle bis zur 3. Normalform zerlegen.',
        parts: [
          A.text('Erst denken, dann Tabellen bauen', 'Bevor eine Datenbank entsteht, zeichnet man sie: Das **Entity-Relationship-Modell** (ERM) zeigt, welche Dinge gespeichert werden (**Entitäten**, als Rechtecke), welche Eigenschaften sie haben (**Attribute**) und wie sie zusammenhängen (**Beziehungen**, als Rauten). Wie bei einem Haus kommt erst der Grundriss, dann die Mauern.'),
          A.table(['Kardinalität', 'Bedeutung', 'Beispiel', 'Umsetzung in Tabellen'], [['1:1', 'Zu einem gehört genau einer', 'Person und Personalausweis', 'Fremdschlüssel in einer der beiden Tabellen'], ['1:n', 'Zu einem gehören viele', 'Ein Kunde hat viele Bestellungen', 'Fremdschlüssel auf der n-Seite (bei den Bestellungen)'], ['n:m', 'Viele gehören zu vielen', 'Kunden kaufen Produkte, Produkte werden von vielen Kunden gekauft', 'eigene Zwischentabelle mit zwei Fremdschlüsseln']], 'Kardinalitäten'),
          A.text('Die n:m-Beziehung braucht eine Brücke', 'Zwischen Kunden und Produkten herrscht n:m. Das lässt sich nicht mit einer einzelnen Spalte abbilden, denn ein Kunde kauft ja nicht nur ein Produkt. Die Lösung ist eine **Zwischentabelle**, wie eine Brücke zwischen zwei Ufern. In der Beispieldatenbank dieses Kurses ist das die Tabelle `bestellung`: Sie enthält `kunde_id` und `produkt_id`, dazu eigene Angaben wie `menge` und `datum`.'),
          A.code('sql', ['SELECT k.name, p.name AS produkt, b.menge§Was angezeigt werden soll: Kundenname, Produktname, Menge.', 'FROM bestellung b§Start bei der Zwischentabelle (Kurzname b).', 'JOIN kunde k ON b.kunde_id = k.id§Über die Brücke zum Kunden.', 'JOIN produkt p ON b.produkt_id = p.id;§Und über die Brücke zum Produkt.'], 'Über die Zwischentabelle abfragen'),
          A.text('Normalisierung: Ordnung im Werkzeugkasten', 'Ein Werkzeugkasten, in dem jede Schublade alles enthält, ist schnell befüllt, aber man findet nichts und hat vieles doppelt. **Normalisierung** sortiert die Daten so, dass jede Information **nur einmal** gespeichert wird. Sonst drohen **Anomalien**: Ändert sich die Adresse eines Kunden, muss sie in jeder seiner Bestellungen geändert werden (**Änderungsanomalie**). Ein neuer Kunde lässt sich erst speichern, wenn er etwas bestellt hat (**Einfügeanomalie**). Wird seine letzte Bestellung gelöscht, ist auch der Kunde weg (**Löschanomalie**).'),
          A.table(['BestNr', 'Datum', 'KundeNr', 'Kunde', 'PLZ', 'Ort', 'Artikel'], [['1', '03.11.', 'K7', 'Ada Meier', '48143', 'Münster', 'Maus, Tastatur'], ['2', '05.11.', 'K7', 'Ada Meier', '48143', 'Münster', 'Monitor']], 'Ausgangslage: alles in einer Tabelle', 'Hier stimmt einiges nicht: In „Artikel“ stehen **mehrere Werte** in einer Zelle, und Ada Meier mit Adresse steht **doppelt** da.'),
          A.table(['Normalform', 'Regel', 'Hier konkret'], [['1. NF', 'Jede Zelle enthält nur **einen** Wert (atomar), keine Listen.', 'Für jeden Artikel einer Bestellung eine eigene Zeile, zum Beispiel in einer Tabelle Bestellposition (BestNr, ArtikelNr, Menge).'], ['2. NF', '1. NF und jedes Nicht-Schlüssel-Attribut hängt vom **ganzen** Schlüssel ab, nicht nur von einem Teil.', 'In Bestellposition hängt der Artikelname nur von ArtikelNr ab, nicht von BestNr. Also eigene Tabelle Artikel (ArtikelNr, Name, Preis).'], ['3. NF', '2. NF und kein Nicht-Schlüssel-Attribut hängt von einem **anderen** Nicht-Schlüssel-Attribut ab.', 'Der Ort hängt an der PLZ, nicht direkt am Kunden. Also eigene Tabelle Ort (PLZ, Ort), im Kunden bleibt nur die PLZ.']], 'Die drei Normalformen', 'Ein Merksatz für die 3. NF: Jedes Attribut hängt **vom Schlüssel, vom ganzen Schlüssel und von nichts als dem Schlüssel** ab.'),
          A.text('Das Ergebnis', 'Nach der Zerlegung gibt es die Tabellen **Kunde** (KundeNr, Name, PLZ), **Ort** (PLZ, Ort), **Bestellung** (BestNr, Datum, KundeNr), **Bestellposition** (BestNr, ArtikelNr, Menge) und **Artikel** (ArtikelNr, Name, Preis). Jede Information steht genau einmal, verbunden über Fremdschlüssel. Ändert Ada ihre Adresse, ist das eine einzige Änderung.'),
          A.table(['Buchstabe', 'Eigenschaft', 'Bedeutung am Onlineshop'], [
            ['**A**', 'Atomicity (Atomarität)', 'Alles oder nichts: Bricht eine Bestellung beim Abbuchen ab, wird per `ROLLBACK` auch die Lagerbuchung zurückgerollt.'],
            ['**C**', 'Consistency (Konsistenz)', 'Die Datenbank bleibt gültig (keine negativen Bestände, keine Fremdschlüssel ins Leere – **referenzielle Integrität**).'],
            ['**I**', 'Isolation', 'Zwei gleichzeitige Bestellungen des letzten Monitors stören einander nicht.'],
            ['**D**', 'Durability (Dauerhaftigkeit)', 'Nach einem `COMMIT` bleibt die Bestellung dauerhaft gespeichert, selbst bei Stromausfall.']
          ], 'Transaktionen nach dem ACID-Prinzip', 'Bei Fremdschlüsseln fragt die IHK auch nach `ON DELETE RESTRICT` (Kunde darf nicht gelöscht werden, solange Bestellungen existieren) vs. `ON DELETE CASCADE` (zugehörige Positionen werden mitgelöscht).')
        ],
        tips: [A.tip('In der Prüfung reicht es meist, die Verletzung zu **benennen** („Ort ist transitiv abhängig von der PLZ, also Verstoß gegen die 3. NF“) und die neue Tabellenaufteilung anzugeben. Schreibe die Schlüssel dazu, unterstrichen oder mit PK und FK markiert.')],
        quiz: [
          A.q('Wie wird eine n:m-Beziehung in Tabellen umgesetzt?', ['Mit einer eigenen Zwischentabelle, die beide Fremdschlüssel enthält', 'Mit je einem Fremdschlüssel in beiden Tabellen, der auf die andere zeigt', 'Indem man beide Tabellen zu einer zusammenlegt', 'Mit einer Liste von IDs in einer Spalte'], 0, 'Die Brücke zwischen den Ufern: zum Beispiel bestellung mit kunde_id und produkt_id.'),
          A.q('Eine Zelle enthält „Maus, Tastatur“. Gegen welche Normalform verstößt das?', ['1. Normalform', '2. Normalform', '3. Normalform', 'gegen keine'], 0, 'Die 1. NF verlangt atomare Werte, also einen Wert pro Zelle.'),
          A.q('In der Tabelle Kunde (KundeNr, Name, PLZ, Ort) hängt Ort an der PLZ. Welche Normalform ist verletzt?', ['3. Normalform', '1. Normalform', '2. Normalform', 'keine'], 0, 'Ort hängt über die PLZ nur indirekt (transitiv) vom Schlüssel ab.'),
          A.q('Wofür steht das **A** (Atomicity) im ACID-Prinzip für Datenbanktransaktionen?', ['Eine Transaktion wird entweder vollständig ausgeführt oder komplett zurückgerollt', 'Jede einzelne Zelle darf nur noch einen einzigen atomaren Wert enthalten', 'Alle Fremdschlüssel werden automatisch als Primärschlüssel angelegt', 'Abfragen werden automatisch auf mehrere Server verteilt'], 0, 'Alles oder nichts: COMMIT bei Erfolg, ROLLBACK bei Fehler.'),
          A.q('Ein Kunde hat viele Bestellungen, jede Bestellung gehört zu genau einem Kunden. Wo steht der Fremdschlüssel?', ['In der Tabelle Bestellung (die n-Seite)', 'In der Tabelle Kunde (die 1-Seite)', 'In beiden Tabellen, jeweils auf die andere', 'In einer eigenen Zwischentabelle'], 0, 'Bei 1:n wandert der Fremdschlüssel auf die n-Seite.')
        ],
        tasks: [
          A.fill('Welche Kardinalität hat die Beziehung „Ein Kunde gibt viele Bestellungen auf, jede Bestellung gehört zu einem Kunden“?', '{{1:n|1:N|1 zu n}}', 'Ein Kunde, viele Bestellungen. In der Kurzschreibweise steht für „viele“ ein Buchstabe.'),
          A.sqlTask('Zeige zu jeder Bestellung den **Namen des Kunden** und den **Namen des Produkts**. Verbinde dazu die Zwischentabelle `bestellung` mit `kunde` und `produkt`.', 'SELECT k.name, p.name FROM bestellung b JOIN kunde k ON b.kunde_id = k.id JOIN produkt p ON b.produkt_id = p.id', 'Zwei JOINs: einer über kunde_id, einer über produkt_id. Beide Namensspalten heißen name, darum Kurznamen für die Tabellen benutzen.')
        ]
      },

      /* ---------- 9. Sicherer Code ---------- */
      {
        id: 'sicher', stage: 4, title: 'Sicherer Code: SQL-Injection, Passwörter, Eingaben', goal: 'Du verstehst, wie eine SQL-Injection funktioniert, wie Prepared Statements sie verhindern und wie Passwörter richtig gespeichert werden.',
        parts: [
          A.text('Jede Eingabe ist verdächtig', 'Ein Programm, das Eingaben ungeprüft weiterverarbeitet, ist wie ein Pförtner, der jeden Zettel laut vorliest, der ihm gereicht wird. Steht auf dem Zettel „Und jetzt öffne alle Türen“, liest er auch das vor. Bei Datenbanken heißt dieser Angriff **SQL-Injection**.'),
          A.code('java', ['String sql = "SELECT * FROM nutzer WHERE name = \'" + eingabe + "\'";§So nicht: Die Eingabe wird direkt in den SQL-Text geklebt.', '// eingabe = \' OR \'1\'=\'1§Ein Angreifer gibt das als Benutzernamen ein.', '// SELECT * FROM nutzer WHERE name = \'\' OR \'1\'=\'1\'§So kommt es bei der Datenbank an. \'1\'=\'1\' ist immer wahr, also passen alle Zeilen.'], 'So entsteht die Lücke', 'Die Datenbank kann nicht unterscheiden, was der Programmierer geschrieben hat und was vom Angreifer kommt. Für sie ist alles ein einziger SQL-Befehl.'),
          A.text('Probier es aus', 'In der Übung unten tippst du die Abfrage, die bei so einem Angriff entsteht, und siehst selbst, dass sie **alle** Kunden liefert. Das passiert nur in deiner Übungsdatenbank im Browser.'),
          A.text('Die Lösung: Prepared Statements', 'Ein **Prepared Statement** ist wie ein Formular mit festen Kästchen. Der SQL-Befehl wird **vorher** mit Platzhaltern `?` an die Datenbank geschickt. Die Eingaben kommen getrennt hinterher und landen nur im Kästchen, niemals im Befehl selbst. Selbst `\' OR \'1\'=\'1` ist dann nur ein seltsamer Name, nach dem gesucht wird.'),
          A.code('java', ['String sql = "SELECT * FROM nutzer WHERE name = ?";§Der Befehl mit Platzhalter. Kein Nutzertext darin.', 'PreparedStatement ps = verbindung.prepareStatement(sql);§Die Datenbank bekommt den Befehl vorab und kennt seine Form.', 'ps.setString(1, eingabe);§Die Eingabe füllt Platzhalter Nummer 1, sie ist nur noch ein Wert.', 'ResultSet rs = ps.executeQuery();§Erst jetzt wird ausgeführt.'], 'Prepared Statement in Java'),
          A.code('python', ['cursor.execute(§Auch in Python gibt es Platzhalter.', '    "SELECT * FROM nutzer WHERE name = ?",§Der Befehl mit Platzhalter.', '    (eingabe,))§Die Werte separat als Tupel. Nie mit + oder f-Strings zusammenbauen.'], 'Dasselbe in Python'),
          A.text('Passwörter: nie im Klartext', 'Passwörter werden **nicht** gespeichert, sondern nur ihr **Hashwert**. Eine Hashfunktion ist wie ein Fleischwolf: Aus dem Steak wird Hackfleisch, aber aus dem Hackfleisch nie wieder das Steak. Beim Anmelden wird das eingegebene Passwort ebenfalls gehasht und mit dem gespeicherten Wert verglichen. Dazu kommt ein **Salt**, eine zufällige Zeichenkette pro Nutzer, die vor dem Hashen angehängt wird. So haben zwei Nutzer mit demselben Passwort trotzdem verschiedene Hashwerte, und vorberechnete Tabellen (**Rainbow Tables**) helfen Angreifern nicht. Verwendet werden langsame, dafür gebaute Verfahren wie **bcrypt** oder **Argon2**, nicht schnelle Prüfsummen wie MD5.'),
          A.table(['Regel', 'Warum'], [['Eingaben prüfen: erlaubte Werte festlegen (Whitelist), Länge begrenzen', 'Was nicht erlaubt ist, kommt gar nicht erst hinein'], ['Prepared Statements statt zusammengeklebtem SQL', 'Verhindert SQL-Injection'], ['Ausgaben maskieren, bevor sie in einer Webseite erscheinen', 'Verhindert, dass eingeschleuster Code im Browser anderer Nutzer läuft (Cross-Site-Scripting, XSS)'], ['Passwörter mit Salt und langsamem Hashverfahren speichern', 'Gestohlene Datenbanken verraten keine Passwörter'], ['Fehlermeldungen für Nutzer allgemein halten', 'Details wie Tabellennamen helfen nur Angreifern']], 'Fünf Regeln, die immer gelten')
        ],
        tips: [A.warn('„Ich filtere einfach das Hochkomma heraus“ reicht nicht. Es gibt zu viele Umwege. Der sichere Weg sind Prepared Statements.')],
        quiz: [
          A.q('Was verhindert SQL-Injection zuverlässig?', ['Prepared Statements mit Platzhaltern', 'Lange Tabellennamen', 'Eingaben in Großbuchstaben umwandeln', 'Die Datenbank auf einem anderen Server betreiben'], 0, 'Befehl und Werte gehen getrennt zur Datenbank. Die Eingabe kann den Befehl nicht mehr verändern.'),
          A.q('Warum wird beim Speichern von Passwörtern ein Salt verwendet?', ['Gleiche Passwörter bekommen verschiedene Hashwerte, vorberechnete Tabellen helfen nicht', 'Mit dem Salt als Schlüssel lässt sich das Passwort bei Bedarf wieder entschlüsseln', 'Der Salt verkürzt lange Passwörter, damit sie in die Datenbankspalte passen', 'Der Salt beschleunigt die Anmeldung, weil der Hash nicht neu berechnet wird'], 0, 'Der Salt ist pro Nutzer zufällig und wird zusammen mit dem Hash gespeichert.'),
          A.q('Was ist eine Hashfunktion?', ['Eine Einwegfunktion: Aus dem Ergebnis lässt sich die Eingabe nicht zurückrechnen', 'Eine Verschlüsselung mit Schlüssel, die sich mit demselben Schlüssel umkehren lässt', 'Eine Funktion, die Daten verlustfrei verkleinert und wieder entpacken kann', 'Ein Datenbankindex, der Zeilen nach ihrem Schlüssel sortiert ablegt'], 0, 'Wie ein Fleischwolf: kein Weg zurück.'),
          A.q('Ein Angreifer gibt in ein Suchfeld `<script>` ein, und es läuft bei anderen Nutzern im Browser. Wie heißt der Angriff?', ['Cross-Site-Scripting (XSS)', 'SQL-Injection (SQLi)', 'Cross-Site Request Forgery', 'Denial of Service (DoS)'], 0, 'Dagegen hilft, Ausgaben zu maskieren.')
        ],
        tasks: [
          A.fill('Ergänze den Platzhalter für ein Prepared Statement.', 'SELECT * FROM nutzer WHERE name = {{?}}', 'In Java und Python steht an der Stelle des Werts ein einzelnes Satzzeichen.'),
          A.sqlTask('Ein unsicheres Programm baut `SELECT name FROM kunde WHERE name = \'EINGABE\'` zusammen. Ein Angreifer gibt `\' OR \'1\'=\'1` ein. Schreibe die Abfrage, die dabei entsteht, und führe sie aus. Du siehst: Statt keinem Kunden kommen **alle** heraus.', 'SELECT name FROM kunde WHERE name = \'\' OR \'1\'=\'1\'', 'Setze die Eingabe genau an die Stelle von EINGABE, mitsamt ihren Hochkommas.')
        ]
      },

      /* ---------- 10. REST-APIs, HTTP und JSON ---------- */
      {
        id: 'rest', standalone: true, domain: 'shop', stage: 4,
        title: 'REST-APIs, HTTP und JSON',
        goal: 'Du ordnest HTTP-Methoden (GET, POST, PUT, PATCH, DELETE) und Statuscodes sicher zu, liest und entwirfst JSON-Antworten und kennst den Unterschied zwischen REST und SOAP.',
        parts: [
          A.text('Wie Web-Apps mit dem Server sprechen', 'In fast jeder modernen Anwendung trennt man Oberfläche (Browser/App) und Server. Beide sprechen über eine **REST-API** per **HTTP/HTTPS** und tauschen Daten im Format **JSON** aus. Jede Ressource hat eine klare Adresse (Endpoint), zum Beispiel `/api/artikel/42` – und die **HTTP-Methode** sagt, was damit passiert.'),
          A.table(['Methode', 'Aufgabe (CRUD)', 'Idempotent?', 'Beispiel im Onlineshop'], [
            ['`GET`', 'Lesen (Read)', 'ja', '`GET /api/artikel/42` – Artikeldaten abrufen (ändert nichts)'],
            ['`POST`', 'Neu anlegen (Create)', 'nein', '`POST /api/bestellungen` – neue Bestellung anlegen (zweimal = zwei Bestellungen!)'],
            ['`PUT`', 'Vollständig ersetzen (Update)', 'ja', '`PUT /api/artikel/42` – gesamten Artikel mit neuem Stand überschreiben'],
            ['`PATCH`', 'Teilweise ändern (Update)', 'meist ja', '`PATCH /api/artikel/42` – nur `preisInCent` ändern'],
            ['`DELETE`', 'Löschen (Delete)', 'ja', '`DELETE /api/warenkorb/42` – Artikel aus dem Warenkorb entfernen']
          ], 'Die fünf HTTP-Methoden in der AP2', '**Idempotent** bedeutet: Mehrfaches Ausführen derselben Anfrage hat denselben Endzustand wie einmaliges Ausführen – ein beliebter IHK-Prüfungsbegriff!'),
          A.table(['Code', 'Bedeutung', 'Wann liefert der Shop-Server diesen Code?'], [
            ['`200 OK`', 'Erfolg', 'Artikel oder Liste erfolgreich geladen'],
            ['`201 Created`', 'Erfolgreich angelegt', 'Neue Bestellung per `POST` gespeichert'],
            ['`204 No Content`', 'Erfolg ohne Antwort-Body', 'Artikel per `DELETE` gelöscht'],
            ['`400 Bad Request`', 'Ungültige Eingabe', 'Pflichtfeld fehlt oder negative Bestellmenge'],
            ['`401 Unauthorized`', 'Nicht angemeldet', 'Kein oder abgelaufener Login-Token'],
            ['`403 Forbidden`', 'Keine Berechtigung', 'Eingeloggt, aber kein Admin für diese Aktion'],
            ['`404 Not Found`', 'Nicht gefunden', 'Artikel-ID 9999 existiert nicht'],
            ['`409 Conflict`', 'Konflikt mit aktuellem Zustand', 'Lagerbestand reicht nicht oder doppelte E-Mail'],
            ['`500 Internal Server Error`', 'Serverfehler', 'Unerwarteter Absturz im Backend']
          ], 'Die wichtigsten HTTP-Statuscodes', 'Merkhilfe: **2xx** = Erfolg, **4xx** = Fehler beim Client (Anfrage/Rechte), **5xx** = Fehler auf dem Server.'),
          A.code('javascript', [
            '{§Ein JSON-Objekt beginnt mit geschweiften Klammern.',
            '  "bestellNr": 10427,§Schlüssel stehen in JSON IMMER in doppelten Anführungszeichen!',
            '  "status": "bezahlt",',
            '  "positionen": [§Eckige Klammern = Array (Liste).',
            '    { "artikel": "Funkmaus", "menge": 2, "preisInCent": 1999 },',
            '    { "artikel": "USB-C-Kabel", "menge": 1, "preisInCent": 999 }',
            '  ]',
            '}§Kein nachgestelltes Komma nach dem letzten Element erlaubt!'
          ], 'Typische JSON-Antwort von GET /api/bestellungen/10427', { noRun: true, praxis: 'In der AP2 musst du oft fehlerhaftes JSON korrigieren (einfache Anführungszeichen, fehlende Kommas, Trailing Comma) oder eine passende REST-Route + Statuscode benennen.' }),
          A.text('REST vs. SOAP (Kurzvergleich für die Prüfung)', '**REST** ist zustandslos (stateless), nutzt HTTP direkt, meist mit kompaktem **JSON** – heute Standard für Web- und Mobile-APIs. **SOAP** ist ein strenges Protokoll auf Basis von **XML** mit formaler Beschreibung (**WSDL**), das noch in älteren Unternehmens- und Bankensystemen vorkommt.')
        ],
        tips: [
          A.warn('Verwechsle in der Prüfung nicht **401 Unauthorized** („Wer bist du? Nicht eingeloggt“) mit **403 Forbidden** („Ich weiß wer du bist, aber du darfst das nicht“).')
        ],
        quiz: [
          A.q('Welcher HTTP-Statuscode passt, wenn ein Nutzer eingeloggt ist, aber eine reine Admin-Funktion aufruft?', ['403 Forbidden', '401 Unauthorized', '404 Not Found', '500 Internal Server Error'], 0, '401 = nicht authentifiziert (Login fehlt), 403 = authentifiziert, aber fehlende Berechtigung.'),
          A.q('Welche HTTP-Methode ist standardmäßig **nicht** idempotent?', ['POST', 'GET', 'PUT', 'DELETE'], 0, 'Zweimal POST /api/bestellungen legt zwei Bestellungen an; GET/PUT/DELETE erzeugen denselben Endzustand.'),
          A.q('Welcher Fehler macht ein JSON-Dokument ungültig?', ['Einfache Anführungszeichen oder ein Komma am Ende', 'Verschachtelte Objekte innerhalb eines Arrays', 'Zahlenwerte ohne Anführungszeichen wie 1999', 'Wahrheitswerte true und false in Kleinbuchstaben'], 0, 'JSON erlaubt nur doppelte Anführungszeichen für Schlüssel und Strings und keine nachgestellten Kommas.'),
          A.q('Welcher Statuscode passt direkt nach dem erfolgreichen Anlegen einer neuen Bestellung per POST?', ['201 Created', '200 OK nur bei Fehlern', '400 Bad Request', '301 Moved Permanently'], 0, '201 Created meldet, dass eine neue Ressource erzeugt wurde.')
        ],
        tasks: [
          A.fill('Ergänze HTTP-Methode und passenden Statuscode für das vollständige Löschen einer Ressource ohne Antworttext.', '{{DELETE}} /api/warenkorb/42 → Status {{204}}', 'Löschen = DELETE, Erfolg ohne Body = 204 No Content.'),
          A.js('Schreibe `gesamtInCent(bestellung)`: Du bekommst ein geparstes JSON-Objekt mit `positionen` (jedes Element hat `menge` und `preisInCent`). Gib die Gesamtsumme in Cent zurück.', 'function gesamtInCent(bestellung) {\n  // dein Code\n}', [{ fn: 'gesamtInCent', args: [{ bestellNr: 10427, positionen: [{ artikel: 'Maus', menge: 2, preisInCent: 1999 }, { artikel: 'Kabel', menge: 1, preisInCent: 999 }] }], expect: 4997 }, { fn: 'gesamtInCent', args: [{ bestellNr: 10428, positionen: [] }], expect: 0 }], 'Summiere für jede Position menge * preisInCent über bestellung.positionen.', 'function gesamtInCent(bestellung) {\n  let summe = 0;\n  for (const p of bestellung.positionen) summe += p.menge * p.preisInCent;\n  return summe;\n}')
        ]
      },

      /* ---------- 11. Software-Ergonomie (ISO 9241-110) ---------- */
      {
        id: 'ergonomie', standalone: true, domain: 'shop', stage: 4,
        title: 'Software-Ergonomie (ISO 9241-110) und Qualität',
        goal: 'Du kennst die sieben Grundsätze der Dialoggestaltung nach ISO 9241-110 und wendest sie sicher auf Mockups und Oberflächen in AP2-Aufgaben an.',
        parts: [
          A.text('Warum die IHK Oberflächen prüft', 'In der AP2 Teil 1 liegt oft ein Bildschirm-Entwurf (Mockup) bei – etwa ein Bestellformular oder ein Ticket-Dialog – mit der Frage: *„Bewerten Sie die Maske nach ISO 9241-110 und nennen Sie konkrete Verbesserungen.“* Wer die sieben Grundsätze kennt, holt hier fast garantierte Punkte.'),
          A.table(['Grundsatz (ISO 9241-110)', 'Kurz erklärt', 'Konkretes Beispiel im Onlineshop'], [
            ['**Aufgabenangemessenheit**', 'Nur nötige Felder, keine unnötigen Schritte', 'Pflichtfelder klar markieren, PLZ füllt Ort automatisch vor'],
            ['**Selbstbeschreibungsfähigkeit**', 'Nutzer weiß jederzeit, wo er ist und was erwartet wird', 'Klare Beschriftungen, Hinweise wie „Passwort mind. 8 Zeichen“, Schrittanzeige 1/3'],
            ['**Erwartungskonformität**', 'Verhält sich wie gewohnt und überall einheitlich', 'Speichern immer rechts/grün, Warenkorb oben rechts, Standard-Tastenkürzel'],
            ['**Lernförderlichkeit**', 'Einarbeitung wird unterstützt', 'Kurze Tooltips, verständliche Beispiele im Eingabefeld (Placeholder)'],
            ['**Steuerbarkeit**', 'Nutzer bestimmt Tempo und Weg', 'Zurück-Button im Checkout, Abbrechen jederzeit möglich'],
            ['**Fehlertoleranz**', 'Fehler leicht erkennbar und ohne Datenverlust korrigierbar', 'Eingaben bleiben bei Tippfehler erhalten, konkrete Meldung „Bitte gültige PLZ“'],
            ['**Individualisierbarkeit**', 'Anpassbar an Vorlieben und Bedürfnisse', 'Schriftgröße A+/A-, Hoher Kontrast, Dark Mode, Sprachwahl']
          ], 'Die sieben Grundsätze der Dialoggestaltung (ISO 9241-110)'),
          A.text('Qualitätsmerkmale nach ISO 25010 (Überblick)', 'Für nicht-funktionale Anforderungen fragt die IHK gerne nach **ISO 25010**: Funktionalität, Zuverlässigkeit, Benutzbarkeit (Usability), Effizienz (Performance), Änderbarkeit (Wartbarkeit), Übertragbarkeit (Portabilität) und **Sicherheit** (Security).')
        ],
        tips: [
          A.tip('Nenne in der Prüfung immer **Grundsatz + konkreten Mangel im Mockup + konkreten Verbesserungsvorschlag** – das gibt volle Punktzahl.')
        ],
        quiz: [
          A.q('Nach einem Tippfehler im Bestellformular werden alle anderen Felder geleert. Welcher Grundsatz der ISO 9241-110 ist verletzt?', ['Fehlertoleranz', 'Individualisierbarkeit', 'Übertragbarkeit', 'Normalisierung'], 0, 'Fehlertoleranz verlangt, dass Fehler mit minimalem Aufwand und ohne Datenverlust korrigiert werden können.'),
          A.q('Ein Nutzer kann Schriftgröße und Kontrastmodus an seine Sehstärke anpassen. Welcher Grundsatz ist erfüllt?', ['Individualisierbarkeit', 'Erwartungskonformität', 'Atomarität', 'Steuerbarkeit'], 0, 'Anpassung an persönliche Bedürfnisse = Individualisierbarkeit.'),
          A.q('Ein Button ist nur mit „OK“ beschriftet, obwohl er eine kostenpflichtige Bestellung auslöst. Welcher Grundsatz ist vor allem verletzt?', ['Selbstbeschreibungsfähigkeit', 'Erwartungskonformität', 'Individualisierbarkeit', 'Lernförderlichkeit'], 0, 'Die Beschriftung muss sofort klar machen, was der Klick bewirkt („Jetzt zahlungspflichtig bestellen“).')
        ],
        tasks: [
          A.fill('Welcher Grundsatz der ISO 9241-110 besagt, dass eine Oberfläche sich konsistent und wie gewohnt verhält?', '{{Erwartungskonformität}}', 'Die Oberfläche entspricht den Erwartungen der Nutzer.')
        ]
      }
    ]
  });
})();
