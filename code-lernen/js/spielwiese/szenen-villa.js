/* Szenen der Welt „Neon-Villa“ (docs/spielwiese.md). Vorgegebene Abläufe (schritte), Java und Python prüft tools/code-lernen/spielwiese-check.js. */
(function (g) {
  'use strict';
  const SW = g.Spielwiese, ref = SW.ref, roh = SW.roh;

  /* ---------- Klasse, Objekt, UML-Kasten: vom Bauplan zur Villa ---------- */
  const PLAN = { name: 'Villa', attribute: ['- adresse: String', '- zimmer: int'], methoden: ['+ Villa(adresse, zimmer)', '+ beschreibung(): String'] };
  const HL = { 2: 0, 3: 1, 4: 2, 5: 3, 7: 2, 8: 2, 9: 3, 10: 3 };
  SW.szene({
    welt: 'villa', thema: 'oop-warum',
    titel: 'Vom Bauplan zur Villa',
    kurz: 'Ein Bauplan, zwei Villen: Die Klasse legt fest, was jede Villa hat und kann. Gebaut wird erst mit NEU, und jede Villa bekommt ihre eigenen Werte.',
    pseudo: [
      'KLASSE Villa',
      '  - adresse: Text',
      '  - zimmer: Ganzzahl',
      '  + Villa(adresse: Text, zimmer: Ganzzahl)',
      '  + beschreibung(): Text',
      'ENDE KLASSE',
      'a <- NEU Villa("Ocean Drive 1", 8)',
      'b <- NEU Villa("Palm Avenue 12", 5)',
      'AUSGABE a.beschreibung()',
      'AUSGABE b.beschreibung()'
    ].join('\n'),
    schritte: [
      { z: 1, msg: 'Die Klasse Villa wird beschrieben: ein Bauplan. Gebaut ist noch nichts.' },
      { z: 2, msg: 'Attribut adresse: Jede Villa wird eine eigene Adresse haben.' },
      { z: 3, msg: 'Attribut zimmer: Jede Villa wird eine eigene Zimmerzahl haben.' },
      { z: 4, msg: 'Der Konstruktor: Er trägt beim Bauen die Startwerte ein.' },
      { z: 5, msg: 'Die Methode beschreibung(): Jede Villa kann sich selbst beschreiben.' },
      { z: 7, msg: 'NEU Villa(…): Nach dem Plan entsteht das erste Objekt. a zeigt darauf.', vars: { a: ref('Villa „Ocean Drive 1“') } },
      { z: 8, msg: 'Zweites Objekt, gleicher Plan, eigene Werte. b zeigt darauf.', vars: { b: ref('Villa „Palm Avenue 12“') } },
      { z: 9, msg: 'a.beschreibung() liest die Werte von Villa a.', aus: 'Ocean Drive 1 mit 8 Zimmern' },
      { z: 10, msg: 'b.beschreibung() liest die Werte von Villa b.', aus: 'Palm Avenue 12 mit 5 Zimmern' }
    ],
    languages: {
      java: [
        'class Villa {  @1',
        '    private String adresse;  @2',
        '    private int zimmer;  @3',
        '',
        '    Villa(String adresse, int zimmer) {  @4,7,8',
        '        this.adresse = adresse;  @4,7,8',
        '        this.zimmer = zimmer;  @4,7,8',
        '    }',
        '',
        '    String beschreibung() {  @5,9,10',
        '        return adresse + " mit " + zimmer + " Zimmern";  @5,9,10',
        '    }',
        '}  @6',
        '',
        'public class Anwesen {',
        '    public static void main(String[] args) {',
        '        Villa a = new Villa("Ocean Drive 1", 8);  @7',
        '        Villa b = new Villa("Palm Avenue 12", 5);  @8',
        '        System.out.println(a.beschreibung());  @9',
        '        System.out.println(b.beschreibung());  @10',
        '    }',
        '}'
      ],
      python: [
        'class Villa:  @1',
        '    def __init__(self, adresse, zimmer):  @4,7,8',
        '        self._adresse = adresse  @2,4,7,8',
        '        self._zimmer = zimmer  @3,4,7,8',
        '',
        '    def beschreibung(self):  @5,9,10',
        '        return f"{self._adresse} mit {self._zimmer} Zimmern"  @5,9,10',
        '',
        '',
        'a = Villa("Ocean Drive 1", 8)  @7',
        'b = Villa("Palm Avenue 12", 5)  @8',
        'print(a.beschreibung())  @9',
        'print(b.beschreibung())  @10'
      ]
    },
    bild(v, ev, i, all, x) {
      const line = ev ? ev.line + 1 : 0, vorschau = x.wahl !== undefined;
      const hatA = vorschau || !!v.a, hatB = vorschau || !!v.b, drei = vorschau && x.wahl === 0;
      const pos = drei ? [405, 600, 800] : [440, 720];
      const villen = [];
      if (hatA) villen.push({ id: 'a', x: pos[0], s: 0.8, name: 'a : Villa', schild: ['adresse = "Ocean Drive 1"', 'zimmer = 8'], zimmer: 8, farbe: '#ff3df0', zeiger: vorschau && x.wahl === 3 ? ['a', 'c'] : ['a'], blase: line === 9 ? 'Ocean Drive 1 mit 8 Zimmern' : '', hl: line === 7 || line === 9 ? 1 : 0 });
      if (hatB) villen.push({ id: 'b', x: pos[1], s: 0.8, name: 'b : Villa', schild: ['adresse = "Palm Avenue 12"', 'zimmer = 5'], zimmer: 5, farbe: '#3df0ff', zeiger: ['b'], blase: line === 10 ? 'Palm Avenue 12 mit 5 Zimmern' : '', hl: line === 8 || line === 10 ? 1 : 0 });
      if (drei) villen.push({ id: 'c', x: pos[2], s: 0.8, name: 'c : Villa', schild: ['adresse = "Bayshore 3"', 'zimmer = 6'], zimmer: 6, farbe: '#ffe66b', zeiger: ['c'], hl: 1 });
      const z = { bauplan: i >= 0 || vorschau ? Object.assign({ sichtbar: 1, hl: vorschau ? -1 : HL[line] !== undefined ? HL[line] : -1 }, PLAN) : null, villen, warn: '', ok: '' };
      if (vorschau) {
        if (x.wahl === 0) z.ok = 'DRITTE VILLA GEBAUT';
        if (x.wahl === 1) z.warn = 'FEHLER: KEINE KLASSE NAMENS c';
        if (x.wahl === 2) z.warn = 'c IST DER BAUPLAN, KEINE VILLA';
        if (x.wahl === 3) z.warn = 'KEINE NEUE VILLA: c ZEIGT AUF a';
      }
      return z;
    },
    hud(v, ev, x) { const n = x && x.wahl === 0 ? 3 : (v.a ? 1 : 0) + (v.b ? 1 : 0); return [['Klassen', '1 (Villa)'], ['Objekte', String(n)]]; },
    metapher: 'Die **Klasse** ist der Bauplan auf dem Tisch, die **Objekte** sind die Villen, die danach gebaut werden. Ein Plan, beliebig viele Villen, jede mit eigener Adresse und eigener Zimmerzahl.',
    beruf: 'Klassen bündeln Daten (Attribute) und Verhalten (Methoden). Im Beruf modellierst du so Kunden, Bestellungen oder Tickets, in der Prüfung zeichnest und liest du sie als UML-Klassendiagramm.',
    notizen: {
      1: { bild: 'Der Bauplan liegt auf dem Tisch. Gebaut ist noch nichts.', beruf: 'Eine **Klasse** legt fest, welche Attribute und Methoden jedes Objekt hat. Im UML ist sie ein Kasten mit drei Teilen: Name, Attribute, Methoden.' },
      2: { bild: 'Jede Villa wird eine eigene Adresse haben. Im Plan steht nur, dass es eine gibt, noch nicht welche.', beruf: '`- adresse: String`: Das Minus heißt **private**. Von außen kommt niemand direkt an das Attribut, nur über Methoden der Klasse.' },
      4: { bild: 'Die Bauanleitung: Sie sagt, welche Startwerte beim Bauen eingetragen werden.', beruf: 'Der **Konstruktor** heißt wie die Klasse und läuft genau einmal, wenn ein Objekt entsteht. Er setzt die Attribute auf ihre Startwerte.' },
      5: { bild: 'Jede Villa kann sich selbst beschreiben.', beruf: 'Eine **Methode** arbeitet mit den Attributen ihres eigenen Objekts. Das Plus heißt **public**: von außen aufrufbar.' },
      7: { bild: 'Gebaut nach Plan: die erste Villa. Die Variable `a` ist der Zettel mit ihrer Adresse.', beruf: '`NEU` (Java `new`, in Python einfach `Villa(…)`) erzeugt ein **Objekt** und ruft den Konstruktor auf. `a` speichert eine **Referenz** auf das Objekt, nicht das Objekt selbst.' },
      8: { bild: 'Zweite Villa: gleicher Plan, eigene Werte.', beruf: 'Beliebig viele Objekte pro Klasse. Jedes hat seine eigenen Attributwerte, `a` und `b` teilen sich nur den Bauplan.' },
      9: { bild: 'Villa `a` beschreibt sich selbst …', beruf: 'Methodenaufruf mit Punkt: `a.beschreibung()`. Die Methode liest die Attribute **dieses** Objekts, in Java über `this`, in Python über `self`.' },
      10: { bild: '… und Villa `b` mit ihren eigenen Werten.' }
    },
    falle: 'Klasse und Objekt verwechseln. „Villa“ ist der Plan, `a` und `b` sind gebaute Villen. Im Objektdiagramm schreibt man deshalb `a : Villa`. Und `c <- a` baut keine neue Villa: Beide Variablen zeigen dann auf dieselbe.',
    challenge: {
      typ: 'wahl',
      frage: 'Am Bayshore 3 soll eine dritte Villa mit 6 Zimmern entstehen. Welche Zeile baut sie? Beim Auswählen zeigt die Bühne, was die Zeile anrichten würde.',
      optionen: [
        { t: '`c <- NEU Villa("Bayshore 3", 6)`', ok: true, warum: '`NEU` ruft den Konstruktor auf: ein drittes Objekt nach demselben Bauplan, mit eigenen Werten.' },
        { t: '`Villa <- NEU c("Bayshore 3", 6)`', warum: 'Vertauscht. Links steht die Variable, rechts hinter `NEU` der Name der Klasse.' },
        { t: '`c <- Villa`', warum: 'Das ist der Bauplan selbst, kein Objekt. `c` hätte weder Adresse noch Zimmer.' },
        { t: '`c <- a`', warum: '`c` zeigt dann auf dieselbe Villa wie `a`. Es entsteht kein drittes Objekt, und wer über `c` etwas ändert, ändert Villa `a`.' }
      ],
      erklaerung: 'Merksatz für die Prüfung: Klasse = Bauplan, Objekt = gebaute Villa, Variable = Zettel mit der Adresse.'
    }
  });

  /* ---------- Beziehungen und Multiplizitäten: Abriss zeigt den Unterschied ---------- */
  const UML_OK = 'klasse Villa\n  - adresse: String\nklasse Zimmer\nklasse Besitzer\nVilla "1" *-- "0..*" Zimmer\nVilla "0..*" --> "0..1" Besitzer : gehört';
  const OPTIONEN = [
    { t: 'Villa ◆── Zimmer (Komposition) und Villa ──> Besitzer (Assoziation)', ok: true, uml: UML_OK, warum: 'Die Villa erzeugt ihre Zimmer selbst und gibt sie nicht her: Komposition. Kim existiert unabhängig und wird nur gekannt: Assoziation.' },
    { t: 'Villa ◇── Zimmer (Aggregation) und Villa ──> Besitzer (Assoziation)', uml: UML_OK.replace('*--', 'o--'), lose: true, warn: 'ZIMMER OHNE VILLA?', warum: 'Aggregation hieße: Die Zimmer können ohne die Villa weiterleben. Nach dem Abriss stünden sie in der Luft.' },
    { t: 'Villa ◆── Zimmer und Villa ◆── Besitzer (beides Komposition)', uml: UML_OK.replace('Villa "0..*" --> "0..1" Besitzer : gehört', 'Villa "1" *-- "0..1" Besitzer'), kimWeg: true, warn: 'KIM WIRD MIT ABGERISSEN?', warum: 'Dann wäre Kim ein Teil der Villa und verschwände mit ihr. Ein Besitzer existiert für sich, er wird nur gekannt: Assoziation.' },
    { t: 'Villa ──> Zimmer und Villa ──> Besitzer (nur Assoziationen)', uml: UML_OK.replace('Villa "1" *-- "0..*" Zimmer', 'Villa "1" --> "0..*" Zimmer'), lose: true, warn: 'WEM GEHÖREN DIE ZIMMER?', warum: 'Zu schwach. Dass die Zimmer der Villa allein gehören und mit ihr verschwinden, drückt erst die Komposition aus. Genau danach fragt die Prüfung.' }
  ];
  SW.szene({
    welt: 'villa', thema: 'oop-beziehungen',
    titel: 'Abriss: Komposition oder Assoziation?',
    kurz: 'Eine Villa mit zwei Zimmern gehört Kim. Dann wird abgerissen. Was verschwindet mit, was bleibt stehen? Genau das unterscheidet Komposition von Assoziation.',
    pseudo: [
      'v <- NEU Villa("Ocean Drive 1")',
      'v.zimmerBauen("Salon")',
      'v.zimmerBauen("Pool-Lounge")',
      'kim <- NEU Besitzer("Kim")',
      'v.setzeBesitzer(kim)',
      'AUSGABE v.beschreibung()',
      'v <- NICHTS',
      'AUSGABE kim.name(), "existiert weiter"'
    ].join('\n'),
    schritte: [
      { z: 1, msg: 'Die Villa entsteht, noch ohne Zimmer.', vars: { v: ref('Villa „Ocean Drive 1“') } },
      { z: 2, msg: 'zimmerBauen("Salon"): Die Villa erzeugt das Zimmer selbst. Es gehört ihr allein.', raeume: ['Salon'] },
      { z: 3, msg: 'Zweites Zimmer, ebenfalls von der Villa selbst erzeugt.', raeume: ['Salon', 'Pool-Lounge'] },
      { z: 4, msg: 'Kim entsteht unabhängig von jeder Villa.', vars: { kim: ref('Besitzer „Kim“') } },
      { z: 5, msg: 'setzeBesitzer(kim): Die Villa merkt sich Kim. Beide bleiben eigenständig.', besitzer: true },
      { z: 6, msg: 'Die Villa beschreibt sich mit Zimmern und Besitzerin.', aus: 'Ocean Drive 1: 2 Zimmer, Besitzerin Kim' },
      { z: 7, msg: 'v <- NICHTS: Keine Variable zeigt mehr auf die Villa. Sie verschwindet, ihre Zimmer mit ihr.', vars: { v: roh('NICHTS') } },
      { z: 8, msg: 'Kim gibt es weiterhin, sie hing nie von der Villa ab.', aus: 'Kim existiert weiter' }
    ],
    languages: {
      java: [
        'import java.util.ArrayList;',
        'import java.util.List;',
        '',
        'class Zimmer {',
        '    private final String name;',
        '    Zimmer(String name) { this.name = name; }  @2,3',
        '}',
        '',
        'class Besitzer {',
        '    private final String name;',
        '    Besitzer(String name) { this.name = name; }  @4',
        '    String name() { return name; }  @6,8',
        '}',
        '',
        'class Villa {',
        '    private final String adresse;',
        '    private final List<Zimmer> zimmer = new ArrayList<>(); // Komposition  @1',
        '    private Besitzer besitzer;                             // Assoziation, 0..1  @1',
        '',
        '    Villa(String adresse) { this.adresse = adresse; }  @1',
        '    void zimmerBauen(String name) { zimmer.add(new Zimmer(name)); }  @2,3',
        '    void setzeBesitzer(Besitzer b) { besitzer = b; }  @5',
        '    String beschreibung() {  @6',
        '        return adresse + ": " + zimmer.size() + " Zimmer, Besitzerin " + besitzer.name();  @6',
        '    }',
        '}',
        '',
        'public class Abriss {',
        '    public static void main(String[] args) {',
        '        Villa v = new Villa("Ocean Drive 1");  @1',
        '        v.zimmerBauen("Salon");  @2',
        '        v.zimmerBauen("Pool-Lounge");  @3',
        '        Besitzer kim = new Besitzer("Kim");  @4',
        '        v.setzeBesitzer(kim);  @5',
        '        System.out.println(v.beschreibung());  @6',
        '        v = null;  @7',
        '        System.out.println(kim.name() + " existiert weiter");  @8',
        '    }',
        '}'
      ],
      python: [
        'class Zimmer:',
        '    def __init__(self, name):  @2,3',
        '        self._name = name  @2,3',
        '',
        '',
        'class Besitzer:',
        '    def __init__(self, name):  @4',
        '        self._name = name  @4',
        '',
        '    def name(self):  @6,8',
        '        return self._name  @6,8',
        '',
        '',
        'class Villa:',
        '    def __init__(self, adresse):  @1',
        '        self._adresse = adresse  @1',
        '        self._zimmer = []        # Komposition  @1',
        '        self._besitzer = None    # Assoziation, 0..1  @1',
        '',
        '    def zimmer_bauen(self, name):  @2,3',
        '        self._zimmer.append(Zimmer(name))  @2,3',
        '',
        '    def setze_besitzer(self, b):  @5',
        '        self._besitzer = b  @5',
        '',
        '    def beschreibung(self):  @6',
        '        return f"{self._adresse}: {len(self._zimmer)} Zimmer, Besitzerin {self._besitzer.name()}"  @6',
        '',
        '',
        'v = Villa("Ocean Drive 1")  @1',
        'v.zimmer_bauen("Salon")  @2',
        'v.zimmer_bauen("Pool-Lounge")  @3',
        'kim = Besitzer("Kim")  @4',
        'v.setze_besitzer(kim)  @5',
        'print(v.beschreibung())  @6',
        'v = None  @7',
        'print(kim.name(), "existiert weiter")  @8'
      ]
    },
    bild(v, ev, i, all, x) {
      const line = ev ? ev.line + 1 : 0, o = x.wahl !== undefined ? OPTIONEN[x.wahl] : null;
      const raeume = o ? ['Salon', 'Pool-Lounge'] : SW.stand(all, i, 'raeume', []);
      const da = o ? false : !!v.v && !v.v.roh, abriss = o ? 1 : v.v && v.v.roh ? 1 : 0;
      const z = { villen: [], besitzer: [], linien: [], lose: [], warn: '', ok: '' };
      if (o || v.v) {
        z.villen.push({ id: 'villa', x: 330, s: 0.85, name: 'v : Villa', schild: ['adresse = "Ocean Drive 1"'], zimmer: raeume.length * 3, farbe: '#ff3df0', abriss, blase: line === 6 ? 'Ocean Drive 1: 2 Zimmer, Besitzerin Kim' : '', hl: line === 1 ? 1 : 0,
          raeume: abriss && !(o && o.lose) ? [] : raeume.map((n) => ({ id: 'r-' + n, name: n })) });
      }
      // Bei Aggregation oder bloßer Assoziation blieben die Zimmer nach dem Abriss als lose Teile stehen
      if (o && o.lose) { z.villen[0].raeume = []; z.lose = raeume.map((n, k) => ({ id: 'l-' + n, x: 330 + 92 * 0.85 + 8, y: 438 - 150 * 0.85 + k * 30, name: n })); }
      if (o || v.kim) z.besitzer.push({ id: 'kim', x: 760, name: 'kim : Besitzer', weg: o && o.kimWeg ? 1 : 0, hl: line === 4 || line === 8 ? 1 : 0 });
      if (da) {
        raeume.forEach((n) => z.linien.push({ id: 'k-' + n, von: 'villa', nach: 'r-' + n, art: 'kompo' }));
        if (SW.stand(all, i, 'besitzer', false)) z.linien.push({ id: 'b', von: 'villa', nach: 'kim', art: 'assoz', text: 'gehört', mvon: '0..*', mnach: '0..1' });
      }
      if (line === 7 || line === 8) z.ok = 'ABRISS: ZIMMER WEG, KIM BLEIBT';
      if (o) { if (o.ok) z.ok = 'ABRISS: ZIMMER WEG, KIM BLEIBT'; else z.warn = o.warn; z.overlay = { uml: o.uml }; }
      else z.overlay = { uml: UML_OK };
      return z;
    },
    hud(v, ev, x) { return [['Objekte', x && x.wahl !== undefined ? 'Vorschau Abriss' : String((v.v && !v.v.roh ? 1 : 0) + (v.kim ? 1 : 0)) + ' mit Variable']]; },
    metapher: 'Die **Zimmer** sind Teile der Villa: Sie entstehen mit ihr und verschwinden beim Abriss. **Kim** besitzt die Villa nur: Sie war vorher da und ist nachher noch da.',
    beruf: 'Beziehungen im Klassendiagramm: **Assoziation** (kennt), **Aggregation** (hat, Teile leben weiter), **Komposition** (besteht aus, Teile sterben mit). Dazu Multiplizitäten wie `1`, `0..1`, `0..*`, `1..*` an beiden Enden.',
    notizen: {
      1: { bild: 'Die Villa entsteht, noch ohne Zimmer.', beruf: '**Assoziation**: Objekte kennen sich. **Aggregation** (leere Raute) und **Komposition** (gefüllte Raute) sind Sonderformen für „Ganzes und Teil“.' },
      2: { bild: 'Die Villa baut ihr Zimmer selbst. Es gehört nur ihr.', beruf: 'Das Ganze erzeugt das Teil im eigenen Code (`new Zimmer(…)` in der Villa) und gibt es nicht heraus: **Komposition**, im UML die gefüllte Raute am Ganzen.' },
      4: { bild: 'Kim gibt es schon vor jeder Villa.', beruf: 'Kim wird außerhalb erzeugt und der Villa nur übergeben. Sie kann ohne die Villa existieren: **Assoziation**, keine Komposition.' },
      5: { bild: 'Die Villa merkt sich ihre Besitzerin, wie ein Eintrag im Grundbuch.', beruf: 'Multiplizitäten lesen: Eine Villa gehört **0..1** Besitzern (vor dem Verkauf keinem), eine Person kann **0..*** Villen besitzen. Im Code: ein einzelnes Attribut auf der einen Seite, eine Liste auf der anderen.' },
      6: { bild: 'Kurzer Rundgang durch das Anwesen.' },
      7: { bild: 'Abriss. Mit der Villa verschwinden ihre Zimmer, Kim bleibt.', beruf: 'Java und Python löschen Objekte nicht von Hand. Zeigt keine Referenz mehr auf ein Objekt, räumt der **Garbage Collector** es weg, samt der Teile, die nur es kannte. Genau das bildet die Komposition ab.' },
      8: { bild: 'Kim steht noch da.', beruf: 'Typische Prüfungsfrage: „Was passiert mit den Teilen, wenn das Ganze gelöscht wird?“ Bei Komposition verschwinden sie mit, bei Aggregation bleiben sie.' }
    },
    falle: 'Raute am falschen Ende. Die Raute sitzt immer am **Ganzen** (Villa), nie am Teil (Zimmer). Gefüllt heißt Komposition (Teil stirbt mit), leer heißt Aggregation (Teil lebt weiter).',
    challenge: {
      typ: 'wahl',
      frage: 'Welches Klassendiagramm passt zum Code? Beim Auswählen spielt die Bühne den Abriss so, wie das Diagramm es behaupten würde.',
      optionen: OPTIONEN.map((o) => ({ t: o.t, ok: o.ok, warum: o.warum })),
      erklaerung: 'Prüfe Beziehungen immer mit der Abriss-Frage: Kann das Teil ohne das Ganze existieren?'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
