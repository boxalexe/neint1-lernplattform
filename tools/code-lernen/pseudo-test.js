// Prüft den Pseudocode-Interpreter:  node tools/code-lernen/pseudo-test.js
const P = require('../../code-lernen/js/pseudo.js');
let fail = 0;
function t(name, src, expectOut, opts) {
  const r = P.run(src, opts);
  const out = r.output.trim();
  const ok = (r.error ? 'FEHLER: ' + r.error.msg : out) === expectOut;
  if (!ok) { fail++; console.log('FAIL', name, '\n  erwartet:', JSON.stringify(expectOut), '\n  erhalten:', JSON.stringify(r.error ? 'FEHLER: ' + r.error.msg : out)); }
  else console.log('ok  ', name, '(' + r.events.length + ' Schritte)');
}
// Fehler erwartet: die Meldung muss den Teiltext enthalten
function tf(name, src, teil) {
  const r = P.run(src);
  if (r.error && r.error.msg.includes(teil)) console.log('ok  ', name);
  else { fail++; console.log('FAIL', name, '\n  erwartet Fehler mit:', teil, '\n  erhalten:', r.error ? r.error.msg : JSON.stringify(r.output)); }
}

t('Zuweisung + Ausgabe', 'a <- 5\nb ← 7\nSETZE c AUF a + b * 2\nAUSGABE "c ist", c', 'c ist 19');
t('Text verketten', 'name <- "Ada"\nAUSGABE "Hallo " + name + "!"', 'Hallo Ada!');
t('DIV MOD', 'AUSGABE 17 DIV 5, 17 MOD 5, 17 / 5', '3 2 3.4');
t('WENN', 'x <- 15\nWENN x < 10 DANN\n  AUSGABE "klein"\nSONST WENN x < 20 DANN\n  AUSGABE "mittel"\nSONST\n  AUSGABE "groß"\nENDE WENN', 'mittel');
t('UND ODER NICHT', 'a <- 5\nWENN a > 1 UND NICHT a > 10 DANN\n AUSGABE "ja"\nENDE WENN\nWENN a = 1 ODER a = 5 DANN\n AUSGABE "auch"\nENDE WENN', 'ja\nauch');
t('SOLANGE', 'n <- 1\nSOLANGE n < 100\n  n <- n * 2\nENDE SOLANGE\nAUSGABE n', '128');
t('WIEDERHOLE', 'n <- 0\nWIEDERHOLE\n  n <- n + 3\nBIS n >= 10\nAUSGABE n', '12');
// WIEDERHOLE … SOLANGE: Laufbedingung statt Abbruchbedingung (Schreibweise vieler Schulen und IHK-Aufgaben)
t('WIEDERHOLE SOLANGE', 'n <- 0\nWIEDERHOLE\n  n <- n + 3\nSOLANGE n < 10\nAUSGABE n', '12');
t('WIEDERHOLE SOLANGE mit Klammern', 'versuche <- 0\nWIEDERHOLE\n  versuche <- versuche + 1\nSOLANGE (versuche != 3)\nAUSGABE versuche', '3');
t('WIEDERHOLE SOLANGE läuft einmal', 'n <- 5\nWIEDERHOLE\n  AUSGABE n\nSOLANGE n < 3', '5');
t('BIS und SOLANGE gegensätzlich', 'a <- 0\nWIEDERHOLE\n  a <- a + 1\nBIS a < 3\nb <- 0\nWIEDERHOLE\n  b <- b + 1\nSOLANGE b < 3\nAUSGABE a, b', '1 3');
t('Innere Schleife tiefer eingerückt', 'i <- 0\nWIEDERHOLE\n  j <- 0\n  SOLANGE j < 2\n    j <- j + 1\n  ENDE SOLANGE\n  i <- i + j\nSOLANGE i < 6\nAUSGABE i', '6');
t('Innere Schleife mit WIEDERHOLE im Kopf', 'i <- 0\nWIEDERHOLE\nSOLANGE i < 2 WIEDERHOLE\ni <- i + 1\nENDE SOLANGE\ni <- i + 10\nSOLANGE i < 30\nAUSGABE i', '32');
t('WIEDERHOLE SOLANGE in Funktion', 'FUNKTION quersumme(z)\n  s <- 0\n  WIEDERHOLE\n    s <- s + z MOD 10\n    z <- z DIV 10\n  SOLANGE z > 0\n  GIB ZURÜCK s\nENDE FUNKTION\nAUSGABE quersumme(4711), quersumme(0)', '13 0');
t('Verschachteltes WIEDERHOLE', 'i <- 0\nk <- 0\nWIEDERHOLE\n  j <- 0\n  WIEDERHOLE\n    j <- j + 1\n    k <- k + 1\n  SOLANGE j < 2\n  i <- i + 1\nBIS i = 3\nAUSGABE i, k', '3 6');
t('Tabs als Einrückung', 'n <- 0\nWIEDERHOLE\n\tn <- n + 1\nSOLANGE n < 4\nAUSGABE n', '4');
t('FÜR', 's <- 0\nFÜR i VON 1 BIS 5\n  s <- s + i\nENDE FÜR\nAUSGABE s', '15');
t('FUER rückwärts', 'FUER i VON 3 BIS 1 SCHRITT -1\n AUSGABE i\nENDE FUER', '3\n2\n1');
t('FÜR läuft nicht, wenn VON über BIS liegt', 'n <- 0\nFÜR i VON 1 BIS 0\n  n <- n + 1\nENDE FÜR\nAUSGABE n', '0');
t('FÜR ABWÄRTS', 's <- ""\nFÜR i VON 3 ABWÄRTS BIS 1\n  s <- s + i\nENDE FÜR\nAUSGABE s', '321');
t('FÜR JEDES', 'zahlen <- [4, 8, 15]\nsumme <- 0\nFÜR JEDES z IN zahlen\n  summe <- summe + z\nENDE FÜR\nAUSGABE summe, LÄNGE(zahlen)', '27 3');
t('Liste ändern', 'l <- [1,2,3]\nl[1] <- 20\nANHÄNGEN(l, 4)\nAUSGABE l', '[1, 20, 3, 4]');
t('Funktion', 'FUNKTION quadrat(x)\n  GIB ZURÜCK x * x\nENDE FUNKTION\nAUSGABE quadrat(7)', '49');
t('Rekursion', 'FUNKTION fak(n)\n  WENN n <= 1 DANN\n    GIB ZURÜCK 1\n  ENDE WENN\n  GIB ZURÜCK n * fak(n - 1)\nENDE FUNKTION\nAUSGABE fak(5)', '120');
t('Funktion nach Nutzung definiert', 'AUSGABE zwei()\nFUNKTION zwei()\n GIB ZURÜCK 2\nENDE FUNKTION', '2');
t('Kommentare', 'x <- 3 // Kommentar\n# noch einer\nAUSGABE "a // b", x', 'a // b 3');
t('Eingabe', 'EINGABE a\nEINGABE b\nAUSGABE a + b', '12', { inputs: ['5', '7'] });
t('Maximum', 'liste <- [3, 9, 2, 7]\nmax <- liste[0]\nFÜR JEDES z IN liste\n  WENN z > max DANN\n    max <- z\n  ENDE WENN\nENDE FÜR\nAUSGABE max', '9');

// Fehlerfälle
t('Endlosschleife', 'n <- 1\nSOLANGE n > 0\n n <- n + 1\nENDE SOLANGE', 'FEHLER: Abbruch nach 3000 Schritten. Vermutlich ist das eine Endlosschleife, weil die Bedingung nie FALSCH wird');
t('Variable fehlt', 'AUSGABE y', 'FEHLER: Die Variable „y“ hat noch keinen Wert. Sie muss vorher mit ← gesetzt werden');
t('Index', 'l <- [1,2]\nAUSGABE l[2]', 'FEHLER: Index 2 gibt es nicht: gültig sind 0 bis 1 (die Zählung beginnt bei 0)');
t('Durch 0', 'AUSGABE 5 / 0', 'FEHLER: Durch 0 kann man nicht teilen');
t('Block offen', 'WENN 1 < 2 DANN\n AUSGABE 1', 'FEHLER: Der Block wird nicht abgeschlossen (es fehlt das passende Ende, zum Beispiel ENDE WENN, ENDE SOLANGE oder bei WIEDERHOLE das BIS bzw. SOLANGE)');
t('WIEDERHOLE ohne Fuß', 'n <- 0\nWIEDERHOLE\n  n <- n + 1', 'FEHLER: Der Block wird nicht abgeschlossen (es fehlt das passende Ende, zum Beispiel ENDE WENN, ENDE SOLANGE oder bei WIEDERHOLE das BIS bzw. SOLANGE)');
t('Streuner ENDE', 'AUSGABE 1\nENDE WENN', 'FEHLER: „ENDE WENN“ passt hier zu keinem Anfang (ein Block wurde nicht geöffnet oder schon geschlossen)');
t('Bedingung keine Bool', 'WENN 5 DANN\n AUSGABE 1\nENDE WENN', 'FEHLER: Hier muss eine Bedingung stehen (WAHR oder FALSCH), nicht 5');
t('Text minus', 'AUSGABE "a" - 1', 'FEHLER: „-“ rechnet nur mit Zahlen, hier steht aber "a"');
// Schreibweise der Layer 8 Academy (Kapitel OOP & UML) gilt gleichwertig
t('L8A Solange', 'START\nSETZE i = 1\nSOLANGE i <= 3 WIEDERHOLE\n  SCHREIBE i\n  SETZE i = i + 1\nENDE SOLANGE\nENDE', '1\n2\n3');
t('L8A Für', 'FÜR i VON 2 BIS 10 SCHRITT 2 WIEDERHOLE\n  SCHREIBE i\nENDE FÜR', '2\n4\n6\n8\n10');
t('L8A Methode', 'METHODE gehalt(grund, bonus)\n  WENN bonus >= 0 DANN\n    RÜCKGABE grund + bonus\n  SONST\n    RÜCKGABE grund\n  ENDE WENN\nENDE METHODE\nSCHREIBE gehalt(3000, 500)', '3500');
t('L8A Lies', 'LIES x\nSCHREIBE x * 2', '14', { inputs: ['7'] });

// Objekte: Klasse, NEU, Attribute, Methoden, Kapselung, Vererbung, statisch, NICHTS
const VILLA = 'KLASSE Villa\n  - adresse: Text\n  - zimmer: Ganzzahl\n  KONSTRUKTOR(a, z)\n    DIESES.adresse <- a\n    DIESES.zimmer <- z\n  ENDE KONSTRUKTOR\n  METHODE beschreibung()\n    GIB ZURÜCK adresse + ": " + zimmer + " Zimmer"\n  ENDE METHODE\n  METHODE anbauen()\n    zimmer <- zimmer + 1\n  ENDE METHODE\nENDE KLASSE\n';
t('Objekt mit Konstruktor', VILLA + 'v <- NEU Villa("Ocean Drive 1", 8)\nv.anbauen()\nAUSGABE v.beschreibung()', 'Ocean Drive 1: 9 Zimmer');
t('Zwei Objekte, eigene Werte', VILLA + 'a <- NEU Villa("A", 2)\nb <- NEU Villa("B", 5)\na.anbauen()\nAUSGABE a.beschreibung(), b.beschreibung()', 'A: 3 Zimmer B: 5 Zimmer');
t('Verweis statt Kopie', VILLA + 'a <- NEU Villa("A", 2)\nc <- a\nc.anbauen()\nAUSGABE a.beschreibung(), a = c', 'A: 3 Zimmer WAHR');
t('Gleiche Werte, anderes Objekt', VILLA + 'a <- NEU Villa("A", 2)\nb <- NEU Villa("A", 2)\nAUSGABE a = b', 'FALSCH');
t('Ohne Konstruktor der Reihe nach', 'KLASSE Punkt\n  x\n  y <- 0\nENDE KLASSE\np <- NEU Punkt(3, 4)\nq <- NEU Punkt()\nAUSGABE p.x + p.y, q.y, q.x', '7 0 NICHTS');
t('Öffentlich von außen', 'KLASSE Punkt\n  + x\nENDE KLASSE\np <- NEU Punkt(1)\np.x <- 5\nAUSGABE p.x', '5');
t('Privat von außen', VILLA + 'v <- NEU Villa("A", 2)\nAUSGABE v.zimmer', 'FEHLER: „zimmer“ ist in Villa privat (-). Von außen kommt man nur über eine Methode der Klasse heran (Kapselung; Java meldet das schon beim Übersetzen)');
t('NICHTS aufrufen', VILLA + 'v <- NEU Villa("A", 2)\nv <- NICHTS\nAUSGABE v.beschreibung()', 'FEHLER: v zeigt auf NICHTS, also gibt es kein Objekt für „beschreibung()“ (in Java eine NullPointerException)');
t('NICHTS vergleichen', VILLA + 'v <- NICHTS\nWENN v = NICHTS DANN\n  AUSGABE "leer"\nENDE WENN', 'leer');
t('Statisch zählt alle', 'KLASSE Villa\n  STATISCH anzahl <- 0\n  - name\n  KONSTRUKTOR(n)\n    name <- n\n    anzahl <- anzahl + 1\n  ENDE KONSTRUKTOR\nENDE KLASSE\na <- NEU Villa("A")\nb <- NEU Villa("B")\nAUSGABE Villa.anzahl', '2');
t('Vererbung und Überschreiben', 'KLASSE Haus\n  # name\n  KONSTRUKTOR(n)\n    name <- n\n  ENDE KONSTRUKTOR\n  METHODE miete()\n    GIB ZURÜCK 1000\n  ENDE METHODE\n  METHODE info()\n    GIB ZURÜCK name + " " + miete()\n  ENDE METHODE\nENDE KLASSE\nKLASSE Strandhaus ERBT VON Haus\n  KONSTRUKTOR(n)\n    OBERKLASSE(n)\n  ENDE KONSTRUKTOR\n  METHODE miete()\n    GIB ZURÜCK 2500\n  ENDE METHODE\nENDE KLASSE\nhaeuser <- [NEU Haus("H"), NEU Strandhaus("S")]\nFÜR JEDES h IN haeuser\n  AUSGABE h.info()\nENDE FÜR', 'H 1000\nS 2500');
const ABS = 'ABSTRAKTE KLASSE Unterkunft\n  # name: String\n  KONSTRUKTOR Unterkunft(n: String)\n    name <- n\n  ENDE KONSTRUKTOR\n  + ABSTRAKTE METHODE preis(naechte: int): int\n  + METHODE info(): String\n    GIB ZURÜCK name + " " + preis(2)\n  ENDE METHODE\nENDE KLASSE\n';
t('Abstrakte Klasse, Unterklasse füllt aus', ABS + 'KLASSE Villa ERBT VON Unterkunft\n  KONSTRUKTOR Villa(n: String)\n    OBERKLASSE(n)\n  ENDE KONSTRUKTOR\n  + METHODE preis(naechte: int): int\n    GIB ZURÜCK naechte * 900\n  ENDE METHODE\nENDE KLASSE\nu <- NEU Villa("Ocean")\nAUSGABE u.info()', 'Ocean 1800');
tf('Abstrakte Klasse: kein NEU', ABS + 'u <- NEU Unterkunft("X")', 'ABSTRAKTEN KLASSE Unterkunft');
tf('Abstrakte Methode nicht ausgefüllt', ABS + 'KLASSE Villa ERBT VON Unterkunft\nENDE KLASSE\nAUSGABE 1', 'muss die Methode preis() ausfüllen');
tf('Abstrakte Methode nur in abstrakter Klasse', 'KLASSE A\n  + ABSTRAKTE METHODE f()\nENDE KLASSE', 'nur in einer ABSTRAKTEN KLASSE');
const SCH = 'SCHNITTSTELLE Pruefbar\n  + pruefen(): String\nENDE SCHNITTSTELLE\n';
t('Schnittstelle implementieren, polymorph aufrufen', SCH + 'KLASSE Presse IMPLEMENTIERT Pruefbar\n  + METHODE pruefen(): String\n    GIB ZURÜCK "Druck ok"\n  ENDE METHODE\nENDE KLASSE\nKLASSE Ofen IMPLEMENTIERT Pruefbar\n  + METHODE pruefen(): String\n    GIB ZURÜCK "Hitze ok"\n  ENDE METHODE\nENDE KLASSE\nFÜR JEDES m IN [NEU Presse(), NEU Ofen()]\n  AUSGABE m.pruefen()\nENDE FÜR', 'Druck ok\nHitze ok');
tf('Schnittstelle: kein NEU', SCH + 'p <- NEU Pruefbar()', 'ist eine SCHNITTSTELLE');
tf('Schnittstelle: Methode fehlt', SCH + 'KLASSE Presse IMPLEMENTIERT Pruefbar\nENDE KLASSE\nAUSGABE 1', 'von der Schnittstelle Pruefbar versprochen');
tf('Schnittstelle: nicht erben', SCH + 'KLASSE Presse ERBT VON Pruefbar\n  + METHODE pruefen(): String\n    GIB ZURÜCK "x"\n  ENDE METHODE\nENDE KLASSE\nAUSGABE 1', 'man IMPLEMENTIERT sie');
const FIN = 'KLASSE Stand\n  + STATISCH MAX: int {final} <- 3\n  - nr: int {final}\n  - fehler: int <- 0\n  KONSTRUKTOR Stand(n: int)\n    nr <- n\n  ENDE KONSTRUKTOR\n  + METHODE melde(): String\n    fehler <- fehler + 1\n    GIB ZURÜCK nr + ":" + fehler + "/" + Stand.MAX\n  ENDE METHODE\nENDE KLASSE\n';
t('Konstante lesen, {final} im Konstruktor setzen', FIN + 's <- NEU Stand(7)\nAUSGABE s.melde()', '7:1/3');
tf('Konstante: Klasse.MAX nicht änderbar', FIN + 'Stand.MAX <- 9', 'Konstante ({final})');
tf('Konstante: {final}-Attribut nicht neu setzen', FIN + 'KLASSE Neu ERBT VON Stand\n  KONSTRUKTOR Neu(n: int)\n    OBERKLASSE(n)\n  ENDE KONSTRUKTOR\n  + METHODE um(): String\n    MAX <- 5\n    GIB ZURÜCK "x"\n  ENDE METHODE\nENDE KLASSE\nn <- NEU Neu(1)\nAUSGABE n.um()', 'Konstante ({final})');
t('UML-Signaturen nur Deklaration', 'KLASSE Villa\n  - adresse: Text\n  + Villa(adresse: Text)\n  + beschreibung(): Text\nENDE KLASSE\nv <- NEU Villa("Bay 3")\nAUSGABE v', 'Villa#1');
t('Methode außerhalb der Klasse', 'KLASSE Lager\n  bestand <- 2\nENDE KLASSE\nMETHODE Lager.nimm(n)\n  bestand <- bestand - n\n  GIB ZURÜCK bestand >= 0\nENDE METHODE\nl <- NEU Lager()\nAUSGABE l.nimm(1), l.nimm(5)', 'WAHR FALSCH');
t('Variable neu bleibt Variable', 'neu <- 3\nnichts <- neu + 1\nAUSGABE nichts', '4');
t('Klasse fehlt', 'v <- NEU Villa()', 'FEHLER: Die Klasse „Villa“ gibt es nicht. Sie muss vorher mit KLASSE Villa … ENDE KLASSE beschrieben werden');
t('Methode fehlt', VILLA + 'v <- NEU Villa("A", 2)\nv.abreissen()', 'FEHLER: Die Klasse Villa hat keine Methode „abreissen“');
{
  // Aufruf- und Rückkehr-Ereignisse tragen Absender und Empfänger (fürs Sequenzdiagramm)
  const r = P.run('KLASSE Lager\nENDE KLASSE\nMETHODE Lager.reservieren(t)\n  GIB ZURÜCK WAHR\nENDE METHODE\nKLASSE Shop\n  lager\nENDE KLASSE\nMETHODE Shop.bestellen(t)\n  GIB ZURÜCK lager.reservieren(t)\nENDE METHODE\ns <- NEU Shop(NEU Lager())\nAUSGABE s.bestellen("GPU")');
  const rufe = r.events.filter((e) => e.ruf).map((e) => (e.ruf.von ? e.ruf.von.obj : 'Hauptprogramm') + '->' + e.ruf.an.obj + '.' + e.ruf.methode);
  const zur = r.events.filter((e) => e.rueck).map((e) => e.rueck.von.obj + '->' + (e.rueck.an ? e.rueck.an.obj : 'Hauptprogramm') + ':' + JSON.stringify(e.rueck.wert));
  const soll = 'Hauptprogramm->Shop.bestellen,Shop->Lager.reservieren | Lager->Shop:true,Shop->Hauptprogramm:true';
  const ist = rufe.join(',') + ' | ' + zur.join(',');
  if (ist !== soll || r.error) { fail++; console.log('FAIL Sequenz-Ereignisse\n  erwartet:', soll, '\n  erhalten:', ist, r.error ? r.error.msg : ''); } else console.log('ok   Sequenz-Ereignisse');
}

const r = P.run('x <- 1\nWENN x = 1 DANN\n  x <- 2\nENDE WENN');
console.log('Ereignisse:', r.events.map((e) => e.line + ':' + e.msg).join(' | '));
console.log(fail ? fail + ' FEHLER' : 'alle bestanden');
process.exit(fail ? 1 : 0);
