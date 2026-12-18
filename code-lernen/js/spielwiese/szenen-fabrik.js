/* Szenen der Welt „IT-Fabrik“ (docs/spielwiese.md). Java und Python prüft tools/code-lernen/spielwiese-check.js. */
(function (g) {
  'use strict';
  const SW = g.Spielwiese;
  const euro = (c) => (typeof c === 'number' ? (c / 100).toFixed(2).replace('.', ',') + ' €' : '–');
  const TYP = { GPU: 'gpu', RAM: 'ram', SSD: 'ssd', CPU: 'cpu' };

  /* ---------- Listen: Auftrag auf dem Band ---------- */
  SW.szene({
    welt: 'factory', thema: 'pseudo-coll',
    titel: 'Der Auftrag auf dem Band',
    kurz: 'Grafikkarte, RAM und SSD liegen als Liste auf dem Band, die Preise in einer zweiten Liste. Ein Teil kommt dazu, die Kasse summiert per Index, dann wird storniert.',
    pseudo: [
      'teile <- ["GPU", "RAM", "SSD"]',
      'preise <- [54900, 8990, 6490]',
      'ANHÄNGEN(teile, "CPU")',
      'ANHÄNGEN(preise, 29900)',
      'AUSGABE "Teile im Auftrag:", LÄNGE(teile)',
      'summe <- 0',
      'FÜR i VON 0 BIS LÄNGE(preise) - 1',
      '  summe <- summe + preise[i]',
      'ENDE FÜR',
      'AUSGABE "Summe in Cent:", summe',
      'storno <- LETZTES_ENTFERNEN(teile)',
      'betrag <- LETZTES_ENTFERNEN(preise)',
      'summe <- summe - betrag',
      'AUSGABE "Storniert:", storno, "| neue Summe:", summe'
    ].join('\n'),
    languages: {
      java: [
        'import java.util.ArrayList;',
        'import java.util.List;',
        '',
        'public class Auftrag {',
        '    public static void main(String[] args) {',
        '        List<String> teile = new ArrayList<>(List.of("GPU", "RAM", "SSD"));  @1',
        '        List<Integer> preise = new ArrayList<>(List.of(54900, 8990, 6490));  @2',
        '        teile.add("CPU");  @3',
        '        preise.add(29900);  @4',
        '        System.out.println("Teile im Auftrag: " + teile.size());  @5',
        '        int summe = 0;  @6',
        '        for (int i = 0; i < preise.size(); i++) {  @7,9',
        '            summe = summe + preise.get(i);  @8',
        '        }',
        '        System.out.println("Summe in Cent: " + summe);  @10',
        '        String storno = teile.remove(teile.size() - 1);  @11',
        '        int betrag = preise.remove(preise.size() - 1);  @12',
        '        summe = summe - betrag;  @13',
        '        System.out.println("Storniert: " + storno + " | neue Summe: " + summe);  @14',
        '    }',
        '}'
      ],
      python: [
        'teile = ["GPU", "RAM", "SSD"]  @1',
        'preise = [54900, 8990, 6490]  @2',
        'teile.append("CPU")  @3',
        'preise.append(29900)  @4',
        'print("Teile im Auftrag:", len(teile))  @5',
        'summe = 0  @6',
        'for i in range(len(preise)):  @7,9',
        '    summe = summe + preise[i]  @8',
        'print("Summe in Cent:", summe)  @10',
        'storno = teile.pop()  @11',
        'betrag = preise.pop()  @12',
        'summe = summe - betrag  @13',
        'print("Storniert:", storno, "| neue Summe:", summe)  @14'
      ]
    },
    bild(v, ev, i, all, x) {
      const zeile = x.zeile || '', preise = v.preise || [];
      const teile = v.teile || ['GPU', 'RAM', 'SSD', 'CPU'].slice(0, preise.length);
      const schleife = v.i !== undefined && /^(FÜR|summe <- summe \+ preise|ENDE FÜR)/.test(zeile) && !(ev && ev.end);
      const scan = /preise\[i\]/.test(zeile) && !(ev && ev.error);
      const z = { laeuft: schleife ? 1 : 0.2, teile: [], warn: '', ok: '',
        stationen: [{ id: 'kasse', x: 480, name: 'KASSE', anzeige: v.summe !== undefined ? 'Σ ' + euro(v.summe) : '–', led: ev && ev.error ? 'rot' : schleife ? 'gelb' : v.summe !== undefined ? 'gruen' : 'aus', scan: scan ? 1 : 0 }],
        ablagen: [{ id: 'auftrag', x: 110, name: 'AUFTRAG', anzahl: teile.length + ' Teile' }] };
      teile.forEach((n, k) => {
        const xpos = schleife ? 480 + (k - v.i) * 150 : 180 + k * 150;
        z.teile.push({ id: n + '#' + k, typ: TYP[n] || 'board', x: xpos, label: preise[k] !== undefined ? euro(preise[k]) : '–', index: k, status: scan && k === v.i ? 'scan' : 'ok' });
      });
      if (v.storno !== undefined) {
        z.ablagen.push({ id: 'storno', x: 850, name: 'STORNO', anzahl: '1 Teil' });
        z.teile.push({ id: v.storno + '#' + teile.length, typ: TYP[v.storno] || 'board', x: 850, hoch: 190, label: v.betrag !== undefined ? '−' + euro(v.betrag) : '', index: null });
      }
      if (ev && ev.error) z.warn = /Index/.test(ev.msg) ? 'INDEX ' + v.i + ' GIBT ES NICHT' : 'LAUFZEITFEHLER';
      else if (ev && ev.end && x.versuch) { if (v.summe === 100280) z.ok = 'ALLE 4 TEILE GESCANNT'; else z.warn = 'SUMME FALSCH: ' + euro(v.summe); }
      return z;
    },
    hud(v) { return [['LÄNGE(teile)', v.teile ? String(v.teile.length) : v.preise ? String(v.preise.length) : '–'], ['i', v.i !== undefined ? String(v.i) : '–'], ['summe', v.summe !== undefined ? v.summe + ' ct' : '–']]; },
    metapher: 'Das **Band** ist die Liste: Jedes Teil hat einen festen Platz mit Nummer, ab **[0]** gezählt. Die **Kasse** ist die Schleife: Sie holt sich jedes Teil über seine Nummer und addiert den Preis.',
    beruf: 'Listen speichern Warenkörbe, Lagerbestände und Ticketlisten. Prüfungsrelevant: Index ab 0, Länge, Anhängen und Entfernen, Summe per Schleife und der Laufzeitfehler bei einem Index außerhalb der Liste.',
    notizen: {
      1: { bild: 'Der Auftrag kommt rein: drei Bauteile aufs Band.', beruf: 'Eine **Liste** (Java `ArrayList`, Python `list`) speichert mehrere Werte in fester Reihenfolge. Jeder Platz hat einen **Index**, gezählt ab **0**.' },
      2: { bild: 'Daneben die Preise, in derselben Reihenfolge.', beruf: 'Geld in ganzen **Cent** speichern, nicht als Kommazahl: 0,1 + 0,2 ergibt im Rechner nicht genau 0,3. Zwei Listen, die über den Index zusammengehören, heißen **parallele Listen**. In der Praxis nimmt man dafür lieber Objekte.' },
      3: { bild: 'Ein viertes Teil wird hinten angehängt.', beruf: '`ANHÄNGEN` ist Java `add`, Python `append`. Das Gegenstück `LETZTES_ENTFERNEN` (Java `remove(size() - 1)`, Python `pop()`) kommt am Ende.' },
      5: { bild: 'Die Anzeige zählt die Teile.', beruf: '`LÄNGE` heißt bei Java-Listen `size()`, bei Java-Arrays `length`, in Python `len()`. Der letzte gültige Index ist immer LÄNGE - 1.' },
      6: { bild: 'Die Kasse wird genullt.' },
      7: { bild: 'Das Band fährt ein Teil nach dem anderen unter die Kasse.', beruf: '`FÜR i VON 0 BIS LÄNGE - 1` zählt beide Grenzen mit. Java schreibt dasselbe als `i < size()`, Python als `range(len(…))`: Dort ist die Obergrenze **ausgeschlossen**.' },
      8: { bild: 'Der Scanner piept, der Preis landet in der Summe.', beruf: 'Zugriff über den Index: `preise[i]`, in Java `preise.get(i)`. Ein Index außerhalb von 0 bis LÄNGE - 1 ist ein **Laufzeitfehler** (Java `IndexOutOfBoundsException`, Python `IndexError`).' },
      10: { bild: 'Die Kasse zeigt die Summe.' },
      11: { bild: 'Storno: Das letzte Teil fliegt vom Band in die Kiste.', beruf: '`LETZTES_ENTFERNEN` nimmt das Element heraus **und** gibt es zurück. Danach ist die Liste ein Element kürzer.' },
      13: { bild: 'Die Kasse zieht den Preis wieder ab.', beruf: 'Hin und zurück: angehängt und addiert, dann entfernt und abgezogen. Die Summe passt wieder zum Band.' }
    },
    falle: 'Off-by-one. Der letzte Index ist LÄNGE - 1. `FÜR i VON 0 BIS LÄNGE(preise)` greift einmal zu weit und bricht ab, `VON 1` vergisst das erste Teil. Java `i <= size()` ist derselbe Fehler wie `BIS LÄNGE`.',
    challenge: {
      typ: 'luecke',
      frage: 'Die Kasse rechnet falsch oder bricht ab. Stelle die Schleife so ein, dass alle vier Teile genau einmal gescannt werden (Summe 1002,80 €).',
      vorlage: 'preise <- [54900, 8990, 6490, 29900]\nsumme <- 0\nFÜR i VON {{a}} BIS {{b}}\n  summe <- summe + preise[i]\nENDE FÜR\nAUSGABE "Summe in Cent:", summe',
      luecken: { a: ['0', '1'], b: ['LÄNGE(preise)', 'LÄNGE(preise) - 1', 'LÄNGE(preise) - 2'] },
      loesung: { a: '0', b: 'LÄNGE(preise) - 1' },
      ziel(res) {
        if (res.error) return 'Laufzeitfehler: ' + res.error.msg + '. Die Kasse greift hinter das letzte Teil.';
        if (res.vars.summe === 100280) return true;
        return 'Summe ' + euro(res.vars.summe) + ' statt 1002,80 €: Mindestens ein Teil wurde nicht gescannt.';
      },
      tipp: 'Vier Teile haben die Indizes 0, 1, 2 und 3. LÄNGE(preise) ist 4.',
      erklaerung: 'Erster Index 0, letzter LÄNGE - 1. In Java wird daraus `for (int i = 0; i < preise.size(); i++)`, in Python `for i in range(len(preise))`.'
    }
  });

  /* ---------- Sequenzdiagramm: eine Bestellung quer durch die Stationen ---------- */
  const TEIL = [
    { id: 'kunde', name: 'Kunde', icon: 'person' }, { id: 'shop', name: ':Shop', icon: 'shop' }, { id: 'lager', name: ':Lager', icon: 'lager' },
    { id: 'zahlung', name: ':Zahlung', icon: 'zahlung' }, { id: 'versand', name: ':Versand', icon: 'versand' }
  ];
  const n = (id, von, an, text, antwort) => ({ id, von, an, text, antwort: !!antwort });
  const ANFANG = (betrag) => [
    { z: 1, msg: 'Der Kunde ruft bestellen() am Shop auf und wartet auf die Antwort.', vars: { teile: ['GPU', 'RAM'], betrag }, nachricht: n('m1', 'kunde', 'shop', 'bestellen(teile, ' + betrag + ')') },
    { z: 2, msg: 'Schleife über die Teile, erstes Teil: GPU.', vars: { t: 'GPU' } },
    { z: 3, msg: 'Der Shop ruft reservieren() am Lager auf.', nachricht: n('m2', 'shop', 'lager', 'reservieren("GPU")'), aus: 'Lager: GPU reserviert' },
    { z: 3, msg: 'Das Lager antwortet mit true: gestrichelter Pfeil zurück.', nachricht: n('m3', 'lager', 'shop', 'true', 1) },
    { z: 2, msg: 'Nächster Durchlauf: RAM.', vars: { t: 'RAM' } },
    { z: 3, msg: 'Zweiter Aufruf am Lager.', nachricht: n('m4', 'shop', 'lager', 'reservieren("RAM")'), aus: 'Lager: RAM reserviert' },
    { z: 3, msg: 'Wieder true.', nachricht: n('m5', 'lager', 'shop', 'true', 1) }
  ];
  const OK = ANFANG(63890).concat([
    { z: 5, msg: 'Der Shop lässt abbuchen.', nachricht: n('m6', 'shop', 'zahlung', 'abbuchen(63890)'), aus: 'Zahlung: 63890 Cent abgebucht' },
    { z: 5, msg: 'Zahlung klappt: true.', nachricht: n('m7', 'zahlung', 'shop', 'true', 1), vars: { ok: true } },
    { z: 6, msg: 'WENN ok: WAHR. Der Bereich [ok] läuft, im Diagramm ein opt-Fragment.' },
    { z: 7, msg: 'Der Versand packt die Teile.', nachricht: n('m8', 'shop', 'versand', 'verpacken(teile)'), aus: 'Versand: 2 Teile verpackt' },
    { z: 7, msg: 'Der Versand liefert die Sendungsnummer.', nachricht: n('m9', 'versand', 'shop', '"SN-4711"', 1) },
    { z: 7, msg: 'bestellen() kehrt mit der Sendungsnummer zum Kunden zurück.', nachricht: n('m10', 'shop', 'kunde', '"SN-4711"', 1), aus: 'Sendung: SN-4711' }
  ]);
  const NEIN = ANFANG(163890).concat([
    { z: 5, msg: 'Der Shop lässt abbuchen, der Betrag liegt über dem Limit.', nachricht: n('m6', 'shop', 'zahlung', 'abbuchen(163890)'), aus: 'Zahlung: 163890 Cent abgelehnt' },
    { z: 5, msg: 'Zahlung abgelehnt: false.', nachricht: n('m7', 'zahlung', 'shop', 'false', 1), vars: { ok: false } },
    { z: 6, msg: 'WENN ok: FALSCH. Der Bereich [ok] wird übersprungen, verpackt wird nichts.' },
    { z: 9, msg: 'bestellen() gibt "abgelehnt" an den Kunden zurück.', nachricht: n('m8', 'shop', 'kunde', '"abgelehnt"', 1), aus: 'Sendung: abgelehnt' }
  ]);
  const FRAG_OK = [{ id: 'loop', art: 'loop', text: '[für jedes t in teile]', von: 1, bis: 4 }, { id: 'opt', art: 'opt', text: '[ok]', von: 7, bis: 8 }];
  const FRAG_NEIN = [{ id: 'loop', art: 'loop', text: '[für jedes t in teile]', von: 1, bis: 4 }];
  const REIHE = [
    { t: 'bestellen(teile, 163890)', m: n('r0', 'kunde', 'shop', 'bestellen(teile, 163890)') },
    { t: 'reservieren("GPU")', m: n('r1', 'shop', 'lager', 'reservieren("GPU")') },
    { t: 'reservieren("RAM")', m: n('r2', 'shop', 'lager', 'reservieren("RAM")') },
    { t: 'abbuchen(163890)', m: n('r3', 'shop', 'zahlung', 'abbuchen(163890)') },
    { t: 'verpacken(teile)', m: n('r4', 'shop', 'versand', 'verpacken(teile)'), warum: '`verpacken()` steht im Bereich [ok]. Bei abgelehnter Zahlung läuft er nicht.' },
    { t: 'Rückgabe "abgelehnt" an den Kunden', m: n('r5', 'shop', 'kunde', '"abgelehnt"', 1) }
  ];
  SW.szene({
    welt: 'factory', thema: 'oop-sequenz',
    titel: 'Eine Bestellung quer durch die Fabrik',
    kurz: 'Der Kunde bestellt, der Shop reserviert im Lager, lässt abbuchen und gibt an den Versand. Jeder Methodenaufruf wird ein Pfeil im Sequenzdiagramm, jede Antwort ein gestrichelter Pfeil zurück.',
    pseudo: [
      'METHODE Shop.bestellen(teile, betrag)',
      '  FÜR JEDES t IN teile',
      '    lager.reservieren(t)',
      '  ENDE FÜR',
      '  ok <- zahlung.abbuchen(betrag)',
      '  WENN ok DANN',
      '    GIB ZURÜCK versand.verpacken(teile)',
      '  ENDE WENN',
      '  GIB ZURÜCK "abgelehnt"',
      'ENDE METHODE'
    ].join('\n'),
    schritte: OK,
    faelle: [
      { name: 'Zahlung klappt (63890 Cent)' },
      { name: 'Zahlung abgelehnt (163890 Cent)', ersetze: [['63890', '163890']], schritte: NEIN, fragmente: FRAG_NEIN }
    ],
    languages: {
      java: [
        'import java.util.List;',
        '',
        'class Lager {',
        '    boolean reservieren(String teil) {  @3',
        '        System.out.println("Lager: " + teil + " reserviert");  @3',
        '        return true;  @3',
        '    }',
        '}',
        '',
        'class Zahlung {',
        '    boolean abbuchen(int cent) {  @5',
        '        boolean ok = cent <= 100000;  @5',
        '        System.out.println("Zahlung: " + cent + " Cent " + (ok ? "abgebucht" : "abgelehnt"));  @5',
        '        return ok;  @5',
        '    }',
        '}',
        '',
        'class Versand {',
        '    String verpacken(List<String> teile) {  @7',
        '        System.out.println("Versand: " + teile.size() + " Teile verpackt");  @7',
        '        return "SN-4711";  @7',
        '    }',
        '}',
        '',
        'class Shop {',
        '    private final Lager lager = new Lager();',
        '    private final Zahlung zahlung = new Zahlung();',
        '    private final Versand versand = new Versand();',
        '',
        '    String bestellen(List<String> teile, int betrag) {  @1',
        '        for (String t : teile) {  @2',
        '            lager.reservieren(t);  @3',
        '        }  @4',
        '        boolean ok = zahlung.abbuchen(betrag);  @5',
        '        if (ok) {  @6',
        '            return versand.verpacken(teile);  @7',
        '        }  @8',
        '        return "abgelehnt";  @9',
        '    }',
        '}',
        '',
        'public class Bestellung {',
        '    public static void main(String[] args) {',
        '        Shop shop = new Shop();',
        '        String nr = shop.bestellen(List.of("GPU", "RAM"), 63890);  @1',
        '        System.out.println("Sendung: " + nr);  @7,9',
        '    }',
        '}'
      ],
      python: [
        'class Lager:',
        '    def reservieren(self, teil):  @3',
        '        print("Lager:", teil, "reserviert")  @3',
        '        return True  @3',
        '',
        '',
        'class Zahlung:',
        '    def abbuchen(self, cent):  @5',
        '        ok = cent <= 100000  @5',
        '        print("Zahlung:", cent, "Cent", "abgebucht" if ok else "abgelehnt")  @5',
        '        return ok  @5',
        '',
        '',
        'class Versand:',
        '    def verpacken(self, teile):  @7',
        '        print("Versand:", len(teile), "Teile verpackt")  @7',
        '        return "SN-4711"  @7',
        '',
        '',
        'class Shop:',
        '    def __init__(self):',
        '        self._lager = Lager()',
        '        self._zahlung = Zahlung()',
        '        self._versand = Versand()',
        '',
        '    def bestellen(self, teile, betrag):  @1',
        '        for t in teile:  @2',
        '            self._lager.reservieren(t)  @3',
        '        ok = self._zahlung.abbuchen(betrag)  @5',
        '        if ok:  @6',
        '            return self._versand.verpacken(teile)  @7',
        '        return "abgelehnt"  @9',
        '',
        '',
        'shop = Shop()',
        'nr = shop.bestellen(["GPU", "RAM"], 63890)  @1',
        'print("Sendung:", nr)  @7,9'
      ]
    },
    bild(v, ev, i, all, x) {
      let msgs = [], aktiv = null, frag = (x.fall && x.fall.fragmente) || FRAG_OK;
      if (x.reihe && x.reihe.length) { msgs = x.reihe.map((k) => REIHE[k].m); aktiv = msgs[msgs.length - 1].id; frag = []; }
      else {
        for (let k = 0; k <= i; k++) { const m = all[k].st.nachricht; if (m) msgs.push(m); }
        aktiv = ev && ev.st.nachricht ? ev.st.nachricht.id : null;
      }
      const fragmente = frag.filter((f) => msgs.length > f.von).map((f) => Object.assign({}, f, { bis: Math.min(f.bis, msgs.length - 1) }));
      return { ansicht: 'sequenz', seq: { teilnehmer: TEIL, nachrichten: msgs, fragmente, aktiv }, warn: '', ok: '' };
    },
    hud(v, ev) { const m = ev && ev.st.nachricht; return m ? [[m.antwort ? 'Antwort' : 'Aufruf', m.text]] : []; },
    metapher: 'Jede Station der Fabrik ist ein Objekt mit eigener **Lebenslinie**. Der Auftrag wandert als Pfeil von Station zu Station, und jede Station meldet ihr Ergebnis zurück.',
    beruf: 'Ein **Sequenzdiagramm** zeigt, welches Objekt wann welche Methode an welchem anderen Objekt aufruft. In der Prüfung liest du daraus Code oder zeichnest es aus Code, inklusive `loop`, `opt` und `alt`.',
    notizen: {
      1: { bild: 'Der Kunde gibt die Bestellung am Shop ab und wartet.', beruf: 'Oben stehen die beteiligten Objekte, die Zeit läuft nach unten. Ein **synchroner Aufruf** ist ein durchgezogener Pfeil mit gefüllter Spitze: Der Aufrufer wartet auf die Antwort.' },
      2: { bild: 'Für jedes Teil geht der Shop einmal zum Lager.', beruf: 'Wiederholungen rahmt ein **loop**-Fragment ein, die Bedingung steht in eckigen Klammern.' },
      3: { bild: 'Das Lager legt das Teil zurück und meldet sich.', beruf: 'Jeder Pfeil ist ein Methodenaufruf **am Zielobjekt**: `lager.reservieren(t)` wird zum Pfeil von :Shop zu :Lager. Die **Antwort** ist ein gestrichelter Pfeil zurück.' },
      5: { bild: 'Die Zahlungsstation bucht ab oder lehnt ab.', beruf: 'Der Rückgabewert landet beim Aufrufer in einer Variable (`ok`). Im Diagramm steht er am gestrichelten Pfeil.' },
      6: { bild: 'Nur wenn die Zahlung klappt, geht es zum Versand.', beruf: 'Einen Bereich, der nur unter einer Bedingung läuft, rahmt das **opt**-Fragment ein. Gibt es zwei Wege (ok und sonst), nimmt man **alt** mit einem Bereich je Bedingung.' },
      7: { bild: 'Der Versand packt und vergibt eine Sendungsnummer.', beruf: 'Die Reihenfolge der Pfeile von oben nach unten ist die Reihenfolge der Aufrufe im Code.' },
      9: { bild: 'Zahlung abgelehnt: Der Kunde bekommt eine Absage, verpackt wird nichts.' }
    },
    falle: 'Pfeilarten verwechseln: Aufruf durchgezogen mit gefüllter Spitze, Antwort gestrichelt mit offener Spitze. Und: Ein Pfeil zeigt auf das Objekt, dessen Methode läuft. `reservieren()` gehört also in die Klasse Lager, nicht in den Shop.',
    challenge: {
      typ: 'reihe',
      frage: 'Die Zahlung wird abgelehnt (163890 Cent). Welche Pfeile stehen im Sequenzdiagramm, von oben nach unten? Nicht jeder Baustein gehört hinein. Die Bühne zeichnet mit.',
      teile: REIHE.map((r) => ({ t: r.t, warum: r.warum })),
      loesung: [0, 1, 2, 3, 5],
      erklaerung: 'Bei `ok = FALSCH` wird der Bereich [ok] übersprungen. Nach der Zahlung kommt direkt die Rückgabe "abgelehnt".'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
