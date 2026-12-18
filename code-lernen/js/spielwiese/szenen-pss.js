/* Szenen „Software planen“ (PSS) in allen drei Welten (docs/spielwiese.md). Das Diagramm hängt als Tafel in der Welt
 * (SW.tafel: Whiteboard am Leitstand, Klemmbrett im Cockpit, Bauplan am Bauzaun). Wo es um Abläufe geht, folgt die Tafel dem
 * echten Lauf des Pseudocodes: Jeder Knoten nennt seine Zeilen, der Knoten der gerade ausgeführten Zeile leuchtet.
 * Java und Python prüft tools/code-lernen/spielwiese-check.js. */
(function (g) {
  'use strict';
  const SW = g.Spielwiese;
  const euro = (c) => (typeof c === 'number' ? (c / 100).toFixed(2).replace('.', ',') + ' €' : '–');
  const fmt = (w) => (Array.isArray(w) ? '[' + w.map(fmt).join(', ') + ']' : typeof w === 'string' ? '"' + w + '"' : w === undefined || w === null ? '–' : String(w));
  const ohneMarken = (zeilen) => zeilen.map((l) => l.replace(/\s+@[\d,]+$/, ''));
  const markiert = (zeilen, marken) => zeilen.map((l, k) => (marken[k] ? l + '  @' + marken[k] : l));

  /* ---------- Tafel folgt dem Lauf ----------
   * basis: Tafel mit knoten (zeilen: [1-basierte Zeilennummern]) und kanten.
   * Aktiv ist der Knoten der aktuellen Zeile; die Kante vom zuletzt besuchten Knoten leuchtet mit, auch über einen
   * Knoten ohne Zeilen dazwischen (Zusammenführung). opt.ende: Endknoten, der am Programmende leuchtet; opt.start: Startknoten. */
  function fluss(basis, ev, i, all, opt) {
    const o = opt || {}, zuK = {};
    basis.knoten.forEach((k) => (k.zeilen || []).forEach((z) => { zuK[z] = k.id; }));
    const seq = [];
    for (let k = 0; k <= i && k < (all || []).length; k++) {
      const e = all[k]; if (e.end) continue;
      const id = (o.knotenVon && o.knotenVon(e)) || zuK[e.line + 1]; if (id && seq[seq.length - 1] !== id) seq.push(id);
    }
    // ende: Knoten-ID oder { letzterKnoten: endknoten, '*': sonst } (Pfadende hinter einem Zweig, Aktivitätsende sonst)
    const endId = o.ende && typeof o.ende === 'object' ? o.ende[seq[seq.length - 1]] || o.ende['*'] : o.ende;
    if (ev && ev.end && endId && !(ev.error) && seq[seq.length - 1] !== endId) seq.push(endId);
    // vor: { knoten: vorgänger } für Sprünge, die im Code früher kommen als im Bild (Aufruf eines Unterprogramms)
    const cur = seq[seq.length - 1] || null, prev = (o.vor && o.vor[cur]) || (seq.length > 1 ? seq[seq.length - 2] : o.start || null);
    const ohne = new Set(basis.knoten.filter((k) => !(k.zeilen || []).length && !k.endknoten && k.id !== o.start).map((k) => k.id));
    const knoten = basis.knoten.map((k) => Object.assign({}, k, { hl: k.id === cur ? 1 : 0 }));
    const kanten = (basis.kanten || []).map((e) => Object.assign({}, e, { hl: 0 }));
    if (prev && cur && prev !== cur) {
      const d = kanten.find((e) => e.von === prev && e.nach === cur);
      if (d) d.hl = 1;
      else for (const e1 of kanten) {
        if (e1.von !== prev || !ohne.has(e1.nach)) continue;
        const e2 = kanten.find((e) => e.von === e1.nach && e.nach === cur);
        if (e2) { e1.hl = 1; e2.hl = 1; break; }
      }
    }
    return Object.assign({}, basis, { knoten, kanten, aktiv: cur });
  }
  // Notizen auf der Tafel: Variablen (namen) und die letzten Zeilen der Ausgabe
  function varNotiz(v, namen, pos) {
    return Object.assign({ id: 'vars', art: 'notiz', gr: 12, text: namen.map((n) => n + ' = ' + fmt(v ? v[n] : undefined)).join('\n') }, pos);
  }
  function ausNotiz(ev, pos, n) {
    const zl = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n').filter((l) => l).slice(-(n || 2)) : [];
    return Object.assign({ id: 'aus', art: 'notiz', gr: 12, text: zl.length ? zl.join('\n') : 'Ausgabe: –' }, pos);
  }
  // Ergebnisbanner nach einem eigenen Lauf; fehlerArt unterscheidet Syntax-, Laufzeit- und logischen Fehler
  function ende(z, ev, x, gut, fehlerArt) {
    z.warn = ''; z.ok = '';
    if (ev && ev.error) {
      if (x && x.endlos) z.warn = 'ENDLOSSCHLEIFE';
      else if (fehlerArt) z.warn = ev.vorStart ? 'SYNTAXFEHLER: KEINE ZEILE IST GELAUFEN' : 'LAUFZEITFEHLER IN ZEILE ' + (ev.line + 1);
      else z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1);
      return z;
    }
    if (!ev || !ev.end || !x || !x.fall || x.fall.aus === undefined) return z;
    if ((ev.out || '').trim() === x.fall.aus) z.ok = gut || 'AUSGABE STIMMT';
    else z.warn = fehlerArt ? 'LOGISCHER FEHLER: AUSGABE WEICHT AB' : 'AUSGABE WEICHT AB';
    return z;
  }
  // Zeile aus dem laufenden Code (x.quelle), damit die Tafel genau den Code zeigt, der läuft
  const zeile = (x, n, sonst) => (x && x.quelle && x.quelle[n - 1] !== undefined ? x.quelle[n - 1].trim() : sonst);
  SW.pss = { fluss, varNotiz, ausNotiz, ende, fmt, euro, ohneMarken, markiert, zeile };

  /* =====================================================================================================
   * IT-Fabrik · PAP und Struktogramm: Der Warenkorb am Band, als Struktogramm (Nassi-Shneiderman) am Leitstand
   * ===================================================================================================== */
  const NS_PSEUDO = [
    'preise <- [1999, 999, 3490]',
    'summe <- 0',
    'i <- 0',
    'SOLANGE i < LÄNGE(preise)',
    '  summe <- summe + preise[i]',
    '  i <- i + 1',
    'ENDE SOLANGE',
    'WENN summe >= 5000 DANN',
    '  versand <- 0',
    'SONST',
    '  versand <- 495',
    'ENDE WENN',
    'AUSGABE "Gesamt:", summe + versand, "Cent"'
  ];
  const NS_JAVA = (name) => [
    'public class ' + name + ' {',
    '    public static void main(String[] args) {',
    '        int[] preise = {1999, 999, 3490};  @1',
    '        int summe = 0;  @2',
    '        int i = 0;  @3',
    '        while (i < preise.length) {  @4',
    '            summe = summe + preise[i];  @5',
    '            i = i + 1;  @6',
    '        }  @7',
    '        int versand;',
    '        if (summe >= 5000) {  @8',
    '            versand = 0;  @9',
    '        } else {  @10',
    '            versand = 495;  @11',
    '        }  @12',
    '        System.out.println("Gesamt: " + (summe + versand) + " Cent");  @13',
    '    }',
    '}'
  ];
  const NS_PY = [
    'preise = [1999, 999, 3490]  @1',
    'summe = 0  @2',
    'i = 0  @3',
    'while i < len(preise):  @4',
    '    summe = summe + preise[i]  @5',
    '    i = i + 1  @6',
    'if summe >= 5000:  @8',
    '    versand = 0  @9',
    'else:  @10',
    '    versand = 495  @11',
    'print("Gesamt:", summe + versand, "Cent")  @13'
  ];
  const NS_TYP = ['ssd', 'ram', 'cpu', 'gpu', 'ssd', 'ram'];
  // Struktogramm aus dem laufenden Code: Kästen untereinander, die Schleife umschließt ihren Rumpf, die Verzweigung teilt sich
  function nsBasis(x, art) {
    const X = 330, B = 580, R = 22, z = (n, s) => zeile(x, n, NS_PSEUDO[n - 1].trim());
    const bed = (t) => t.replace(/^SOLANGE\s+/, '').replace(/^WENN\s+/, '').replace(/\s+DANN$/, '');
    const knoten = [
      { id: 'n1', art: 'box', x: X, y: 0, w: B, h: R, gr: 12, text: z(1), zeilen: [1] },
      { id: 'n2', art: 'box', x: X, y: R, w: B, h: R, gr: 12, text: z(2), zeilen: [2] },
      { id: 'n3', art: 'box', x: X, y: 2 * R, w: B, h: R, gr: 12, text: z(3), zeilen: [3] },
      art === 'fuss'
        ? { id: 'n4', art: 'nsschleife', unten: true, x: X, y: 3 * R, w: B, h: 3 * R, teil: R, gr: 12, text: 'solange ' + bed(z(4)), zeilen: [4] }
        : { id: 'n4', art: 'nsschleife', x: X, y: 3 * R, w: B, h: 3 * R, teil: R, gr: 12, text: 'solange ' + bed(z(4)), zeilen: [4] },
      { id: 'n5', art: 'box', x: X + 22, y: (art === 'fuss' ? 3 : 4) * R, w: B - 22, h: R, gr: 12, text: z(5), zeilen: [5] },
      { id: 'n6', art: 'box', x: X + 22, y: (art === 'fuss' ? 4 : 5) * R, w: B - 22, h: R, gr: 12, text: z(6), zeilen: [6] },
      { id: 'n8', art: 'nswenn', x: X, y: 6 * R, w: B, h: 34, teil: 34, gr: 12, text: bed(z(8)) + ' ?', zeilen: [8] },
      { id: 'n9', art: 'box', x: X, y: 6 * R + 34, w: B / 2, h: R, gr: 12, text: z(9), zeilen: [9] },
      { id: 'n11', art: 'box', x: X + B / 2, y: 6 * R + 34, w: B / 2, h: R, gr: 12, text: z(11), zeilen: [11] },
      { id: 'n13', art: 'box', x: X, y: 7 * R + 34, w: B, h: R, gr: 12, text: 'Ausgabe: ' + z(13).replace(/^AUSGABE\s+/, ''), zeilen: [13] }
    ];
    return { id: 'tafel', x: 16, y: 30, w: 928, h: 262, titel: 'LEITSTAND · STRUKTOGRAMM WARENKORB', knoten, kanten: [] };
  }
  function nsBild(v, ev, i, all, x, gut) {
    const t = fluss(nsBasis(x), ev, i, all);
    t.knoten.push(varNotiz(v, ['preise', 'i', 'summe', 'versand'], { x: 10, y: 0, w: 300, h: 80 }));
    t.knoten.push(ausNotiz(ev, { x: 10, y: 196, w: 300, h: 30 }, 1));
    t.knoten.push({ id: 'hinweis', art: 'text', x: 10, y: 96, w: 300, h: 80, gr: 11, farbe: 'leise',
      text: 'Kopfgesteuert: Die Bedingung steht\noben und wird vor jedem Durchlauf\ngeprüft. Bei leerer Liste läuft der\nRumpf kein einziges Mal.' });
    const liste = v && Array.isArray(v.preise) ? v.preise : [];
    const imRumpf = ev && !ev.end && ev.line + 1 === 5;
    const teile = liste.slice(0, 6).map((c, k) => ({
      id: 'p' + k, typ: NS_TYP[k], x: 250 + k * 130, label: euro(c),
      status: imRumpf && v.i === k ? 'scan' : typeof v.i === 'number' && k < v.i ? 'ok' : undefined
    }));
    const z = { teile, stationen: [], ablagen: [], laeuft: 0.1, bannerY: 470, warn: '', ok: '', tafel: t };
    if (x && x.versuch) ende(z, ev, x, gut);
    return z;
  }
  SW.szene({
    welt: 'factory', thema: 'pss-pap',
    titel: 'Struktogramm am Leitstand',
    kurz: 'Am Leitstand hängt der Plan für die Kasse als **Struktogramm** (Nassi-Shneiderman): Kästen untereinander, ohne Pfeile. Jeder Kasten wird genau eine Zeile Pseudocode. Die **kopfgesteuerte Schleife** prüft ihre Bedingung oben, die **Verzweigung** teilt den Kasten in ja und nein. Unten auf dem Band liegen die Teile aus der Liste.',
    pseudo: NS_PSEUDO.join('\n'),
    faelle: [
      { name: 'Drei Teile' },
      { name: 'Zwei Teile', ersetze: [['1999, 999, 3490', '1999, 999']] },
      { name: 'Leerer Warenkorb', ersetze: [['1999, 999, 3490', '']] }
    ],
    languages: { java: NS_JAVA('Struktogramm'), python: NS_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) {
        const art = x.wahl === 1 ? 'fuss' : 'kopf', t = nsBasis(null, art);
        t.knoten.push({ id: 'claim', art: 'notiz', x: 10, y: 0, w: 300, h: 60, gr: 12,
          text: ['Kopfgesteuert (SOLANGE):', 'Fußgesteuert (WIEDERHOLE … BIS):', 'Beide Schleifenarten:', 'Beide Schleifenarten:'][x.wahl] + '\n' + ['Rumpf läuft bei [] 0-mal', 'Rumpf läuft bei [] 0-mal', 'Rumpf läuft mindestens 1-mal', 'Rumpf läuft bei [] 0-mal'][x.wahl] });
        return { teile: [], stationen: [], ablagen: [], laeuft: 0, bannerY: 470, warn: '', ok: '', tafel: t };
      }
      return nsBild(v, ev, i, all, x);
    },
    hud(v) { return [['i', fmt(v && v.i)], ['summe', fmt(v && v.summe)], ['versand', fmt(v && v.versand)]]; },
    metapher: 'Ein Struktogramm ist wie ein **Setzkasten**: Jeder Schritt hat sein eigenes Fach, und man liest von oben nach unten. Die Schleife ist ein Fach mit einem Rand links, alles darin wiederholt sich. Die Verzweigung ist ein Fach mit einem Dach, unter dem es links (ja) oder rechts (nein) weitergeht.',
    beruf: 'In der Prüfung wird oft verlangt, ein Struktogramm in Pseudocode zu übersetzen oder umgekehrt. Regel: **ein Kasten, eine Zeile**. Die Schleife wird zu `SOLANGE … ENDE SOLANGE`, die Verzweigung zu `WENN … DANN … SONST … ENDE WENN`.',
    notizen: {
      1: { bild: 'Erster Kasten: Die Preise der Teile auf dem Band, in Cent.' },
      4: { bild: 'Kopf der Schleife: Bedingung oben, wird vor jedem Durchlauf geprüft.', beruf: 'Kopfgesteuert heißt: Ist die Bedingung schon am Anfang falsch, läuft der Rumpf kein einziges Mal. Probier den Fall „Leerer Warenkorb“.' },
      5: { bild: 'Rumpf: Das Teil an Stelle i wird gezählt.' },
      6: { bild: 'Rumpf: weiter zum nächsten Teil.' },
      8: { bild: 'Verzweigung: Ab 50 € (5000 Cent) ist der Versand frei.' },
      9: { bild: 'Ja-Zweig links.' },
      11: { bild: 'Nein-Zweig rechts.' },
      13: { bild: 'Letzter Kasten: Ausgabe.' }
    },
    aufgaben: [
      {
        titel: 'Die Schleife aus dem Struktogramm',
        text: 'Übersetze die kopfgesteuerte Schleife aus dem Struktogramm: Sie soll jedes Teil genau einmal zählen, auch bei zwei Teilen und bei einem leeren Warenkorb.',
        geruest: NS_PSEUDO.slice(0, 3).concat(['SOLANGE ...', '  summe <- summe + preise[i]', '  ...'], NS_PSEUDO.slice(6)).join('\n'),
        vorschlaege: [
          ['i < LÄNGE(preise)', 'i <= LÄNGE(preise)', 'i < LÄNGE(preise) - 1'],
          ['i <- i + 1', 'i <- i + 2', 'i <- 1']
        ],
        faelle: [
          { name: 'Drei Teile', aus: 'Gesamt: 6488 Cent' },
          { name: 'Zwei Teile', ersetze: [['1999, 999, 3490', '1999, 999']], aus: 'Gesamt: 3493 Cent' },
          { name: 'Leer', ersetze: [['1999, 999, 3490', '']], aus: 'Gesamt: 495 Cent' }
        ],
        loesung: NS_PSEUDO.join('\n'),
        java: ohneMarken(NS_JAVA('Schleife')), python: ohneMarken(NS_PY),
        bild(v, ev, i, all, x) { return nsBild(v, ev, i, all, x, 'JEDES TEIL GENAU EINMAL GEZÄHLT'); },
        hud(v) { return [['i', fmt(v && v.i)], ['summe', fmt(v && v.summe)]]; },
        tipp: 'Die Stellen einer Liste laufen von 0 bis LÄNGE − 1. Und im Rumpf muss i jedes Mal um genau eins wachsen.',
        erklaerung: '`i < LÄNGE(preise)` lässt i von 0 bis zur letzten Stelle laufen. `i <= LÄNGE(preise)` greift am Ende auf eine Stelle zu, die es nicht gibt. `i < LÄNGE(preise) - 1` vergisst das letzte Teil. `i <- i + 2` überspringt jedes zweite Teil, `i <- 1` setzt i immer wieder auf 1, und die Schleife endet nie.'
      },
      {
        titel: 'Ja links, nein rechts',
        text: 'Übersetze die Verzweigung: Ab 50 € (5000 Cent) ist der Versand frei, sonst kostet er 4,95 €. Alle Beträge rechnet die Kasse in Cent.',
        geruest: NS_PSEUDO.slice(0, 7).concat(['WENN ... DANN', '  versand <- 0', 'SONST', '  ...'], NS_PSEUDO.slice(11)).join('\n'),
        vorschlaege: [
          ['summe >= 5000', 'summe > 5000', 'summe < 5000'],
          ['versand <- 495', 'versand <- versand + 495', 'versand <- 4.95']
        ],
        faelle: [
          { name: '64,88 €', aus: 'Gesamt: 6488 Cent' },
          { name: 'genau 50 €', ersetze: [['1999, 999, 3490', '2500, 2500']], aus: 'Gesamt: 5000 Cent' },
          { name: '29,98 €', ersetze: [['1999, 999, 3490', '1999, 999']], aus: 'Gesamt: 3493 Cent' }
        ],
        loesung: NS_PSEUDO.join('\n'),
        java: ohneMarken(NS_JAVA('Versand')), python: ohneMarken(NS_PY),
        bild(v, ev, i, all, x) { return nsBild(v, ev, i, all, x, 'JA LINKS, NEIN RECHTS'); },
        hud(v) { return [['summe', fmt(v && v.summe)], ['versand', fmt(v && v.versand)]]; },
        tipp: '„Ab 50 €“ schließt genau 50 € ein. Im Nein-Zweig bekommt versand seinen ersten Wert, und gerechnet wird in Cent.',
        erklaerung: '`summe >= 5000` schließt genau 5000 ein, `summe > 5000` verlangt bei genau 50 € Versand. `summe < 5000` dreht die Zweige um. Im Nein-Zweig setzt `versand <- 495` den Wert, `versand <- versand + 495` rechnet mit einem versand, den es noch nicht gibt, und `versand <- 4.95` mischt Euro in eine Rechnung in Cent.'
      }
    ],
    falle: 'Im Struktogramm steht die Bedingung der Verzweigung oben im Dreieck, **ja ist links, nein rechts**. Bei der Schleife entscheidet die Lage der Bedingung: oben heißt kopfgesteuert (vielleicht nie), unten heißt fußgesteuert (mindestens einmal).',
    challenge: {
      typ: 'wahl',
      frage: 'Der Warenkorb ist leer. Welche Aussage über die beiden Schleifenarten stimmt? Beim Auswählen zeigt die Tafel, was die Antwort behauptet.',
      optionen: [
        { t: 'Die kopfgesteuerte Schleife (`SOLANGE`) lässt ihren Rumpf bei leerer Liste kein einziges Mal laufen', ok: true, warum: 'Sie prüft die Bedingung vor dem ersten Durchlauf. `0 < 0` ist falsch, also wird der Rumpf übersprungen.' },
        { t: 'Die fußgesteuerte Schleife (`WIEDERHOLE … BIS`) lässt ihren Rumpf bei leerer Liste kein einziges Mal laufen', warum: 'Sie prüft erst nach dem Rumpf. Der läuft also mindestens einmal und würde hier auf `preise[0]` zugreifen, das es nicht gibt.' },
        { t: 'Beide Schleifenarten lassen ihren Rumpf mindestens einmal laufen', warum: 'Das gilt nur für die fußgesteuerte Schleife. Die kopfgesteuerte prüft vorher.' },
        { t: 'Beide Schleifenarten lassen ihren Rumpf bei leerer Liste nie laufen', warum: 'Die fußgesteuerte Schleife prüft erst am Ende, ihr Rumpf läuft immer mindestens einmal.' }
      ],
      erklaerung: 'Kopfgesteuert: erst prüfen, dann laufen, vielleicht nie. Fußgesteuert: erst laufen, dann prüfen, mindestens einmal. Für eine Liste, die leer sein kann, ist die kopfgesteuerte Schleife die richtige.'
    }
  });

  /* =====================================================================================================
   * Küstenflug · PAP: Zielhöhe eingeben, bis sie gültig ist (fußgesteuert), dann die Steigzeit im Unterprogramm
   * ===================================================================================================== */
  const PAP_PSEUDO = [
    'FUNKTION steigzeit(hoehe)',
    '  GIB ZURÜCK hoehe / 300',
    'ENDE FUNKTION',
    'WIEDERHOLE',
    '  EINGABE hoehe',
    'BIS hoehe > 0',
    'minuten <- steigzeit(hoehe)',
    'AUSGABE "Steigen auf", hoehe, "m:", minuten, "min"'
  ];
  const PAP_JAVA = (name, bed) => [
    'import java.util.Scanner;',
    '',
    'public class ' + name + ' {',
    '    static int steigzeit(int hoehe) {  @1',
    '        return hoehe / 300;  @2',
    '    }  @3',
    '',
    '    public static void main(String[] args) {',
    '        Scanner sc = new Scanner(System.in);',
    '        int hoehe;',
    '        do {  @4',
    '            hoehe = sc.nextInt();  @5',
    '        } while (!(' + (bed || 'hoehe > 0') + '));  @6',
    '        int minuten = steigzeit(hoehe);  @7',
    '        System.out.println("Steigen auf " + hoehe + " m: " + minuten + " min");  @8',
    '    }',
    '}'
  ];
  const PAP_PY = (bed) => [
    'def steigzeit(hoehe):  @1',
    '    return hoehe // 300  @2',
    '',
    '',
    'while True:  @4',
    '    hoehe = int(input())  @5',
    '    if ' + (bed || 'hoehe > 0') + ':  @6',
    '        break',
    'minuten = steigzeit(hoehe)  @7',
    'print("Steigen auf", hoehe, "m:", minuten, "min")  @8'
  ];
  // Programmablaufplan aus dem laufenden Code: Hauptprogramm links, Unterprogramm rechts
  function papBasis(x, raute) {
    const z = (n) => zeile(x, n, PAP_PSEUDO[n - 1].trim());
    const bed = (raute || z(6).replace(/^BIS\s+/, '') + ' ?').replace(' UND ', ' UND\n').replace(' ODER ', ' ODER\n');
    const knoten = [
      { id: 'start', art: 'oval', x: 80, y: 4, w: 100, h: 24, gr: 12, text: 'Start' },
      { id: 'ein', art: 'io', x: 30, y: 46, w: 200, h: 30, gr: 12, text: 'Eingabe: hoehe', zeilen: [5] },
      { id: 'raute', art: 'raute', x: 30, y: 94, w: 200, h: 48, gr: 11, text: bed, zeilen: [6] },
      { id: 'up', art: 'upro', x: 15, y: 162, w: 230, h: 30, gr: 12, text: z(7), zeilen: [7] },
      { id: 'ausg', art: 'io', x: 15, y: 208, w: 230, h: 36, gr: 11, text: 'Ausgabe: ' + z(8).replace(/^AUSGABE\s+/, '').replace(', "m:"', ',\n"m:"'), zeilen: [8] },
      { id: 'ende', art: 'oval', x: 80, y: 258, w: 100, h: 24, gr: 12, text: 'Ende' },
      { id: 'sstart', art: 'oval', x: 290, y: 4, w: 190, h: 26, gr: 12, text: z(1).replace(/^FUNKTION\s+/, ''), zeilen: [1] },
      { id: 'sbox', art: 'box', x: 290, y: 50, w: 190, h: 30, gr: 12, text: z(2), zeilen: [2] },
      { id: 'send', art: 'oval', x: 335, y: 100, w: 100, h: 24, gr: 12, text: 'Rücksprung' }
    ];
    const kanten = [
      { id: 'k1', von: 'start', nach: 'ein', art: 'pfeil' },
      { id: 'k2', von: 'ein', nach: 'raute', art: 'pfeil' },
      { id: 'k3', von: 'raute', nach: 'up', art: 'pfeil', text: 'ja', dx: 16 },
      { id: 'k4', von: 'raute', nach: 'ein', art: 'pfeil', text: 'nein', punkte: [[250, 118], [250, 61]] },
      { id: 'k5', von: 'up', nach: 'ausg', art: 'pfeil' },
      { id: 'k6', von: 'ausg', nach: 'ende', art: 'pfeil' },
      { id: 'k7', von: 'up', nach: 'sstart', art: 'gestrichelt', punkte: [[272, 177], [272, 17]] },
      { id: 'k8', von: 'sstart', nach: 'sbox', art: 'pfeil' },
      { id: 'k9', von: 'sbox', nach: 'send', art: 'pfeil' }
    ];
    return { id: 'tafel', x: 436, y: 90, w: 504, h: 336, titel: 'KLEMMBRETT · PAP STEIGFLUG', knoten, kanten };
  }
  function papBild(v, ev, i, all, x, gut, raute) {
    const t = fluss(papBasis(x, raute), ev, i, all, { start: 'start', ende: 'ende', vor: { sstart: 'up' } });
    t.knoten.push(varNotiz(v, ['hoehe', 'minuten'], { x: 280, y: 146, w: 210, h: 46 }));
    t.knoten.push(ausNotiz(ev, { x: 280, y: 202, w: 210, h: 30 }, 1));
    const ein = x && x.fall && x.fall.eingaben ? x.fall.eingaben : [];
    if (ein.length) t.knoten.push({ id: 'eingaben', art: 'text', x: 280, y: 244, w: 210, h: 40, gr: 11, farbe: 'leise', text: 'Eingaben der Reihe nach:\n' + ein.join(', ') });
    const fertig = v && typeof v.minuten === 'number' && typeof v.hoehe === 'number' && v.hoehe > 0;
    const MAX = 2000, al = (h) => Math.max(0, Math.min(1, h / MAX));
    const z = {
      phase: fertig ? 'flug' : 'start', x: fertig ? 0.2 : 0.08, alt: fertig ? al(v.hoehe) : 0, gear: fertig ? 0 : 1, schub: fertig ? 0.9 : 0.3,
      pitch: fertig ? 10 : 0, skala: { max: MAX, einheit: 'm' }, soll: v && typeof v.hoehe === 'number' && v.hoehe > 0 ? al(v.hoehe) : null,
      sollText: v && typeof v.hoehe === 'number' && v.hoehe > 0 ? 'Ziel ' + v.hoehe + ' m' : '', warn: '', ok: '', tafel: t
    };
    if (x && x.versuch) ende(z, ev, x, gut);
    return z;
  }
  SW.szene({
    welt: 'plane', thema: 'pss-pap',
    titel: 'Programmablaufplan für den Steigflug',
    kurz: 'Auf dem Klemmbrett steht der **Programmablaufplan (PAP)**: Symbole mit Pfeilen. Der Bordcomputer fragt die Zielhöhe ab, **bis** sie gültig ist (fußgesteuert, also mindestens einmal), und ruft dann das **Unterprogramm** `steigzeit` auf: ein Rechteck mit doppelten Seitenlinien, das seinen eigenen kleinen Plan hat.',
    pseudo: PAP_PSEUDO.join('\n'),
    faelle: [
      { name: 'Zwei Fehleingaben', eingaben: ['-300', '0', '1500'] },
      { name: 'Gleich gültig', eingaben: ['2100'] }
    ],
    languages: { java: PAP_JAVA('Steigflug'), python: PAP_PY() },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) {
        const t = papBasis(null, 'hoehe <= 0 ?');
        t.kanten.find((e) => e.id === 'k3').text = 'nein'; t.kanten.find((e) => e.id === 'k4').text = 'ja';
        t.knoten.push({ id: 'claim', art: 'notiz', x: 280, y: 146, w: 210, h: 66, gr: 12, text: 'Pseudocode laut Antwort:\n' + (x.wahl === 3 ? 'SOLANGE hoehe > 0\n  EINGABE hoehe\nENDE SOLANGE' : 'WIEDERHOLE\n  EINGABE hoehe\n' + ['BIS hoehe > 0', 'BIS hoehe <= 0', 'BIS hoehe >= 0'][x.wahl]) });
        t.knoten[t.knoten.length - 1].h = 82;
        return { phase: 'start', x: 0.08, alt: 0, gear: 1, schub: 0.3, warn: '', ok: '', tafel: t };
      }
      return papBild(v, ev, i, all, x);
    },
    hud(v) { return [['Zielhöhe', v && v.hoehe !== undefined ? v.hoehe + ' m' : '–'], ['Steigzeit', v && v.minuten !== undefined ? v.minuten + ' min' : '–']]; },
    metapher: 'Der PAP ist die **Rollbahnkarte** des Programms: Ovale sind Start und Ende, Rechtecke sind Arbeitsschritte, Parallelogramme sind Ein- und Ausgaben, die Raute ist eine Weggabelung. Ein Pfeil, der nach oben zurückführt, ist eine Schleife. Das Rechteck mit doppelten Seitenlinien ist ein Abstecher in einen eigenen Plan, das Unterprogramm.',
    beruf: 'Prüfungsfalle: Im PAP steht an der Raute oft die Bedingung, unter der es **zurück** geht (Durchführungsbedingung), im Pseudocode bei `WIEDERHOLE … BIS` die Bedingung, unter der es **weiter** geht (Abbruchbedingung). Beide beschreiben dieselbe Schleife, nur umgedreht.',
    notizen: {
      1: { bild: 'Das Unterprogramm hat seinen eigenen kleinen Plan.', beruf: 'Im PAP steht der Aufruf als Rechteck mit doppelten Seitenlinien, im Struktogramm genauso.' },
      2: { bild: '300 m pro Minute: Die Steigzeit wird zurückgegeben.' },
      4: { bild: 'Fußgesteuert: Erst kommt die Eingabe, geprüft wird danach.' },
      5: { bild: 'Parallelogramm: Eingabe.' },
      6: { bild: 'Raute: Ist die Höhe gültig? Nein führt zurück zur Eingabe.', beruf: '`BIS` nennt die Abbruchbedingung: Die Schleife endet, sobald sie WAHR ist.' },
      7: { bild: 'Doppelte Seitenlinien: Aufruf des Unterprogramms.' },
      8: { bild: 'Parallelogramm: Ausgabe.' }
    },
    aufgaben: [
      {
        titel: 'Erst fragen, dann prüfen',
        text: 'Setze den Plan vom Klemmbrett um: Die Eingabe wiederholt sich, bis die Höhe positiv ist. Danach rechnet das Unterprogramm die Steigzeit für genau diese Höhe.',
        geruest: PAP_PSEUDO.slice(0, 5).concat(['BIS ...', 'minuten <- ...', PAP_PSEUDO[7]]).join('\n'),
        vorschlaege: [
          ['hoehe > 0', 'hoehe >= 0', 'hoehe < 0'],
          ['steigzeit(hoehe)', 'steigzeit(minuten)', 'steigzeit()']
        ],
        faelle: [
          { name: '-300, 0, 1500', eingaben: ['-300', '0', '1500'], aus: 'Steigen auf 1500 m: 5 min' },
          { name: '2100', eingaben: ['2100'], aus: 'Steigen auf 2100 m: 7 min' }
        ],
        loesung: PAP_PSEUDO.join('\n'),
        java: ohneMarken(PAP_JAVA('Eingabe')), python: ohneMarken(PAP_PY()),
        bild(v, ev, i, all, x) { return papBild(v, ev, i, all, x, 'HÖHE GÜLTIG, STEIGZEIT BERECHNET'); },
        hud(v) { return [['hoehe', fmt(v && v.hoehe)], ['minuten', fmt(v && v.minuten)]]; },
        tipp: 'Nach `BIS` steht, wann die Eingabe gut genug ist. Eine Höhe von 0 m ist kein Steigflug. Das Unterprogramm braucht die eingegebene Höhe als Parameter.',
        erklaerung: '`BIS hoehe > 0` beendet die Schleife erst bei einer positiven Höhe. `hoehe >= 0` lässt 0 m durch, `hoehe < 0` nimmt gerade die ungültigen Werte. `steigzeit(hoehe)` gibt dem Unterprogramm die Zielhöhe mit. `steigzeit(minuten)` übergibt eine Variable, die es noch nicht gibt, und `steigzeit()` lässt den Parameter ganz weg.'
      },
      {
        titel: 'Nur der freie Korridor',
        text: 'Der Luftraum ist bis 1800 m frei. Die Eingabe soll sich wiederholen, bis die Höhe größer als 0 **und** höchstens 1800 m ist. Ergänze außerdem die Rechnung im Unterprogramm: 300 m Steigen pro Minute.',
        geruest: ['FUNKTION steigzeit(hoehe)', '  GIB ZURÜCK ...'].concat(PAP_PSEUDO.slice(2, 5), ['BIS ...'], PAP_PSEUDO.slice(6)).join('\n'),
        vorschlaege: [
          ['hoehe / 300', 'hoehe * 300', 'minuten / 300'],
          ['hoehe > 0 UND hoehe <= 1800', 'hoehe > 0 ODER hoehe <= 1800', 'hoehe > 1800']
        ],
        faelle: [
          { name: '2400, dann 1500', eingaben: ['2400', '1500'], aus: 'Steigen auf 1500 m: 5 min' },
          { name: '-300, dann 600', eingaben: ['-300', '600'], aus: 'Steigen auf 600 m: 2 min' },
          { name: 'genau 1800', eingaben: ['1800'], aus: 'Steigen auf 1800 m: 6 min' }
        ],
        loesung: PAP_PSEUDO.slice(0, 5).concat(['BIS hoehe > 0 UND hoehe <= 1800'], PAP_PSEUDO.slice(6)).join('\n'),
        java: ohneMarken(PAP_JAVA('Korridor', 'hoehe > 0 && hoehe <= 1800')), python: ohneMarken(PAP_PY('hoehe > 0 and hoehe <= 1800')),
        bild(v, ev, i, all, x) { return papBild(v, ev, i, all, x, 'NUR GÜLTIGE HÖHEN IM KORRIDOR'); },
        hud(v) { return [['hoehe', fmt(v && v.hoehe)], ['minuten', fmt(v && v.minuten)]]; },
        tipp: 'Beide Bedingungen müssen gleichzeitig stimmen. Im Unterprogramm gibt es nur den Parameter hoehe.',
        erklaerung: '`hoehe > 0 UND hoehe <= 1800` verlangt beides zugleich. Mit `ODER` reicht eine Hälfte, und jede Zahl kommt durch, auch 2400. `hoehe > 1800` nimmt nur die verbotenen Höhen. Im Unterprogramm teilt `hoehe / 300` die Höhe durch die Steigrate, `hoehe * 300` multipliziert falsch herum, und `minuten` kennt das Unterprogramm nicht.'
      }
    ],
    falle: 'Ein Pfeil, der im PAP nach oben zurückführt, ist eine Schleife. Ob kopf- oder fußgesteuert, zeigt die Lage der Raute: vor dem Rumpf (kopfgesteuert) oder danach (fußgesteuert). Und welche Bedingung an der Raute steht, sagt die Beschriftung der Pfeile: Führt **ja** zurück, steht dort die Durchführungsbedingung.',
    challenge: {
      typ: 'wahl',
      frage: 'Ein anderer PAP fragt an der Raute „hoehe <= 0 ?“: **ja** führt zurück zur Eingabe, **nein** weiter. Welcher Pseudocode beschreibt genau diese Schleife? Beim Auswählen zeigt das Klemmbrett den Pseudocode der Antwort neben dem Plan.',
      optionen: [
        { t: '`WIEDERHOLE … BIS hoehe > 0`', ok: true, warum: 'An der Raute steht, wann es zurückgeht. `BIS` braucht das Gegenteil: wann es weitergeht. Das Gegenteil von `hoehe <= 0` ist `hoehe > 0`.' },
        { t: '`WIEDERHOLE … BIS hoehe <= 0`', warum: 'Das übernimmt die Bedingung der Raute wörtlich. Dann endet die Schleife gerade bei ungültigen Höhen.' },
        { t: '`WIEDERHOLE … BIS hoehe >= 0`', warum: 'Das lässt 0 m durch, im PAP führt 0 aber zurück zur Eingabe.' },
        { t: '`SOLANGE hoehe > 0 … ENDE SOLANGE`', warum: 'Das ist kopfgesteuert: Geprüft würde vor der ersten Eingabe, die es noch gar nicht gibt. Im PAP kommt die Eingabe zuerst.' }
      ],
      erklaerung: 'Durchführungsbedingung (Raute: „ja, nochmal“) und Abbruchbedingung (`BIS`: „fertig, wenn …“) sind Gegenteile. Aus `<=` wird `>`, aus `<` wird `>=`.'
    }
  });

  /* =====================================================================================================
   * IT-Fabrik · Aktivitätsdiagramm: Checkout mit Schwimmbahnen (Kunde, Onlineshop, Lager), Entscheidung,
   * Gabelung und Synchronisation. Jede Bahn ist eine Funktion: Welche Bahn leuchtet, entscheidet die Funktion, die läuft.
   * ===================================================================================================== */
  const AKT_PSEUDO = [
    'FUNKTION shop(aktion)',
    '  AUSGABE "Shop:", aktion',
    'ENDE FUNKTION',
    'FUNKTION lager(aktion)',
    '  AUSGABE "Lager:", aktion',
    'ENDE FUNKTION',
    'menge <- [2, 1]',
    'bestand <- [5, 3]',
    'fehlt <- 0',
    'i <- 0',
    'SOLANGE i < LÄNGE(menge)',
    '  WENN bestand[i] < menge[i] DANN',
    '    fehlt <- fehlt + 1',
    '  ENDE WENN',
    '  i <- i + 1',
    'ENDE SOLANGE',
    'WENN fehlt > 0 DANN',
    '  lager("Fehlbestand " + fehlt)',
    'SONST',
    '  shop("Zahlung gebucht")',
    '  lager("Paket gepackt")',
    '  shop("Rechnung gemailt")',
    '  shop("Bestellung abgeschlossen")',
    'ENDE WENN'
  ];
  const AKT_JAVA = (name) => [
    'public class ' + name + ' {',
    '    static void shop(String aktion) {  @1',
    '        System.out.println("Shop: " + aktion);  @2',
    '    }  @3',
    '',
    '    static void lager(String aktion) {  @4',
    '        System.out.println("Lager: " + aktion);  @5',
    '    }  @6',
    '',
    '    public static void main(String[] args) {',
    '        int[] menge = {2, 1};  @7',
    '        int[] bestand = {5, 3};  @8',
    '        int fehlt = 0;  @9',
    '        int i = 0;  @10',
    '        while (i < menge.length) {  @11',
    '            if (bestand[i] < menge[i]) {  @12',
    '                fehlt = fehlt + 1;  @13',
    '            }  @14',
    '            i = i + 1;  @15',
    '        }  @16',
    '        if (fehlt > 0) {  @17',
    '            lager("Fehlbestand " + fehlt);  @18',
    '        } else {  @19',
    '            shop("Zahlung gebucht");  @20',
    '            lager("Paket gepackt");  @21',
    '            shop("Rechnung gemailt");  @22',
    '            shop("Bestellung abgeschlossen");  @23',
    '        }  @24',
    '    }',
    '}'
  ];
  const AKT_PY = [
    'def shop(aktion):  @1',
    '    print("Shop:", aktion)  @2',
    '',
    '',
    'def lager(aktion):  @4',
    '    print("Lager:", aktion)  @5',
    '',
    '',
    'menge = [2, 1]  @7',
    'bestand = [5, 3]  @8',
    'fehlt = 0  @9',
    'i = 0  @10',
    'while i < len(menge):  @11',
    '    if bestand[i] < menge[i]:  @12',
    '        fehlt = fehlt + 1  @13',
    '    i = i + 1  @15',
    'if fehlt > 0:  @17',
    '    lager("Fehlbestand " + str(fehlt))  @18',
    'else:  @19',
    '    shop("Zahlung gebucht")  @20',
    '    lager("Paket gepackt")  @21',
    '    shop("Rechnung gemailt")  @22',
    '    shop("Bestellung abgeschlossen")  @23'
  ];
  const AKT_BAHN = { kunde: 'l1', shop: 'l2', lager: 'l3' };
  function aktBasis() {
    const knoten = [
      { id: 'l1', art: 'system', x: 0, y: 0, w: 928, h: 88, gr: 12, text: 'Kunde' },
      { id: 'l2', art: 'system', x: 0, y: 88, w: 928, h: 94, gr: 12, text: 'Onlineshop' },
      { id: 'l3', art: 'system', x: 0, y: 182, w: 928, h: 94, gr: 12, text: 'Lager' },
      { id: 'start', art: 'start', x: 30, y: 48, w: 20, h: 20 },
      { id: 'absenden', art: 'aktion', x: 70, y: 40, w: 170, h: 36, gr: 12, text: 'Bestellung absenden', zeilen: [7, 8], bahn: 'l1' },
      { id: 'pruefen', art: 'aktion', x: 100, y: 114, w: 160, h: 42, gr: 12, text: 'Bestand je Position\nprüfen', zeilen: [9, 10, 11, 12, 13, 15], bahn: 'l2' },
      { id: 'raute', art: 'raute', x: 290, y: 110, w: 90, h: 50, gr: 11, text: 'alles\nda?', zeilen: [17], bahn: 'l2' },
      { id: 'zahlung', art: 'aktion', x: 418, y: 115, w: 118, h: 40, gr: 12, text: 'Zahlung\nbuchen', zeilen: [20], arg: 'Zahlung gebucht', bahn: 'l2' },
      { id: 'fork', art: 'balken', x: 556, y: 100, w: 6, h: 166 },
      { id: 'rechnung', art: 'aktion', x: 584, y: 115, w: 136, h: 40, gr: 12, text: 'Rechnung\nmailen', zeilen: [22], arg: 'Rechnung gemailt', bahn: 'l2' },
      { id: 'packen', art: 'aktion', x: 584, y: 208, w: 136, h: 40, gr: 12, text: 'Paket\npacken', zeilen: [21], arg: 'Paket gepackt', bahn: 'l3' },
      { id: 'join', art: 'balken', x: 742, y: 100, w: 6, h: 166 },
      { id: 'abschl', art: 'aktion', x: 770, y: 115, w: 148, h: 40, gr: 12, text: 'Bestellung\nabschließen', zeilen: [23], arg: 'Bestellung abgeschlossen', bahn: 'l2' },
      { id: 'ende', art: 'ende', x: 833, y: 217, w: 24, h: 24, endknoten: true },
      { id: 'fehl', art: 'aktion', x: 270, y: 208, w: 130, h: 40, gr: 12, text: 'Fehlbestand\nmelden', zeilen: [18], arg: 'Fehlbestand', bahn: 'l3' },
      { id: 'pende', art: 'pende', x: 428, y: 218, w: 22, h: 22, endknoten: true }
    ];
    const kanten = [
      { id: 'k1', von: 'start', nach: 'absenden', art: 'pfeil' },
      { id: 'k2', von: 'absenden', nach: 'pruefen', art: 'pfeil' },
      { id: 'k3', von: 'pruefen', nach: 'raute', art: 'pfeil' },
      { id: 'k4', von: 'raute', nach: 'zahlung', art: 'pfeil', text: '[ja]', dy: -14, gr: 11 },
      { id: 'k5', von: 'raute', nach: 'fehl', art: 'pfeil', text: '[nein]', dx: 30, gr: 11 },
      { id: 'k6', von: 'fehl', nach: 'pende', art: 'pfeil' },
      { id: 'k7', von: 'zahlung', nach: 'fork', art: 'pfeil', punkte: [[556, 135]] },
      { id: 'k8', von: 'fork', nach: 'rechnung', art: 'pfeil', punkte: [[562, 135]] },
      { id: 'k9', von: 'fork', nach: 'packen', art: 'pfeil', punkte: [[562, 228]] },
      { id: 'k10', von: 'rechnung', nach: 'join', art: 'pfeil', punkte: [[742, 135]] },
      { id: 'k11', von: 'packen', nach: 'join', art: 'pfeil', punkte: [[742, 228]] },
      { id: 'k12', von: 'join', nach: 'abschl', art: 'pfeil', punkte: [[748, 135]] },
      { id: 'k13', von: 'abschl', nach: 'ende', art: 'pfeil' }
    ];
    return { id: 'tafel', x: 16, y: 34, w: 928, h: 302, titel: 'LEITSTAND · AKTIVITÄTSDIAGRAMM CHECKOUT', knoten, kanten };
  }
  const aktFunktion = (e) => { const sc = e && e.scopes[e.scopes.length - 1]; const m = sc && sc.name && /^(\w+)\("(.*)"\)$/.exec(sc.name); return m ? { fn: m[1], arg: m[2] } : null; };
  function aktBild(v, ev, i, all, x, gut) {
    const basis = aktBasis();
    const knotenVon = (e) => { const f = aktFunktion(e); if (!f) return null; const k = basis.knoten.find((n) => n.arg && f.arg.indexOf(n.arg) === 0); return k ? k.id : null; };
    const t = fluss(basis, ev, i, all, { start: 'start', ende: { fehl: 'pende', '*': 'ende' }, knotenVon });
    // Bahn: die Funktion, die gerade läuft; im Hauptprogramm die Bahn des aktiven Knotens
    const f = aktFunktion(ev), akt = t.knoten.find((k) => k.id === t.aktiv);
    const bahn = f && AKT_BAHN[f.fn] ? AKT_BAHN[f.fn] : akt && akt.bahn;
    t.knoten.forEach((k) => { if (k.art === 'system') k.hl = k.id === bahn ? 0.35 : 0; });
    t.knoten.push(varNotiz(v, ['menge', 'bestand', 'i', 'fehlt'], { x: 262, y: 6, w: 196, h: 76 }));
    t.knoten.push(Object.assign(ausNotiz(ev, { x: 470, y: 4, w: 250, h: 80 }, 4), { gr: 11 }));
    const z = { teile: [], stationen: [], ablagen: [], laeuft: 0, bannerY: 346, warn: '', ok: '', tafel: t };
    if (x && x.versuch) ende(z, ev, x, gut);
    return z;
  }
  // Challenge: was die Antwort über den Synchronisationsbalken behauptet, auf der Tafel nachgestellt
  function aktVorschau(w) {
    const t = aktBasis(), an = (ids, wert) => t.knoten.forEach((k) => { if (ids.includes(k.id)) k.hl = wert; });
    const hl = [['packen', 'rechnung', 'abschl'], ['packen', 'abschl'], ['fork', 'packen'], ['zahlung', 'abschl']][w];
    an(hl, 1);
    if (w === 1 || w === 2) t.knoten.find((k) => k.id === 'rechnung').aus = 1;
    if (w === 3) ['packen', 'rechnung'].forEach((id) => { t.knoten.find((k) => k.id === id).aus = 1; });
    t.knoten.push({ id: 'claim', art: 'notiz', x: 262, y: 6, w: 458, h: 46, gr: 12, text: 'Laut Antwort:\n' + [
      'Abschließen erst, wenn Paket UND Rechnung fertig sind',
      'Abschließen, sobald der schnellere Strang fertig ist',
      'Am Balken entscheidet sich, welcher Strang läuft',
      'Abschließen gleich nach der Zahlung, die Stränge danach'][w] });
    return { teile: [], stationen: [], ablagen: [], laeuft: 0, bannerY: 346, warn: '', ok: '', tafel: t };
  }
  SW.szene({
    welt: 'factory', thema: 'pss-aktivitaet',
    titel: 'Checkout im Aktivitätsdiagramm',
    kurz: 'Am Leitstand hängt der Ablauf einer Bestellung als **Aktivitätsdiagramm**. Die **Schwimmbahnen** zeigen, wer handelt: Kunde, Onlineshop oder Lager. Die **Raute** entscheidet (entweder oder), der **Balken** teilt den Ablauf in Stränge, die gleichzeitig laufen dürfen (sowohl als auch), und der zweite Balken wartet, bis beide fertig sind. Im Code ist jede Bahn eine Funktion, die Tafel zeigt, welche gerade läuft.',
    pseudo: AKT_PSEUDO.join('\n'),
    faelle: [
      { name: 'Alles auf Lager' },
      { name: 'Fehlbestand', ersetze: [['5, 3', '1, 0']] }
    ],
    languages: { java: AKT_JAVA('Checkout'), python: AKT_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return aktVorschau(x.wahl);
      return aktBild(v, ev, i, all, x);
    },
    hud(v, ev) { const f = aktFunktion(ev); return [['Bahn', f ? (f.fn === 'shop' ? 'Onlineshop' : 'Lager') : '–'], ['fehlt', fmt(v && v.fehlt)]]; },
    metapher: 'Das Aktivitätsdiagramm ist der **Laufzettel** einer Bestellung durch die Halle. Jede Bahn ist eine Abteilung. Die Raute ist eine Weiche: Das Teil fährt genau einen Weg. Der Balken ist ein Verteiler: Ab hier arbeiten Versand und Buchhaltung gleichzeitig, und am zweiten Balken wartet der Packtisch, bis beide Papiere da sind.',
    beruf: 'Merksatz für die Prüfung: **Raute = entweder oder** (genau ein Ausgang, Bedingungen in eckigen Klammern, sie schließen sich aus und decken alle Fälle ab). **Balken = sowohl als auch** (alle Ausgänge laufen). **Kreis mit Punkt** beendet die ganze Aktivität, **Kreis mit X** nur einen Pfad.',
    notizen: {
      1: { bild: 'Die Bahn „Onlineshop“ als Funktion.' },
      4: { bild: 'Die Bahn „Lager“ als Funktion.' },
      7: { bild: 'Der Kunde schickt die Bestellung: Mengen je Position.' },
      8: { bild: 'Der Bestand im Lager je Position.' },
      11: { bild: 'Die Aktion „Bestand je Position prüfen“ geht alle Positionen durch.' },
      17: { bild: 'Raute: [ja] alles da, [nein] Fehlbestand. Genau ein Weg.', beruf: 'Die Bedingungen an den Ausgängen schließen sich aus und decken alle Fälle ab: `fehlt > 0` gegen `fehlt = 0`.' },
      18: { bild: 'Fehlbestand: Dieser Pfad endet am Kreis mit X.' },
      20: { bild: 'Zahlung buchen, dann der Gabelungsbalken.' },
      21: { bild: 'Strang 1 nach der Gabelung: Das Lager packt.', beruf: 'Im Programm laufen die beiden Stränge nacheinander. Das Diagramm sagt: Die Reihenfolge ist egal, sie dürfen auch gleichzeitig laufen.' },
      22: { bild: 'Strang 2 nach der Gabelung: Der Shop mailt die Rechnung.' },
      23: { bild: 'Erst nach dem Synchronisationsbalken: Beide Stränge sind fertig.' }
    },
    aufgaben: [
      {
        titel: 'Entweder oder, aber vollständig',
        text: 'Ergänze die beiden Entscheidungen: Eine Position fehlt, wenn der Bestand kleiner ist als die bestellte Menge. Und der Fehlbestand-Pfad soll genommen werden, sobald mindestens eine Position fehlt.',
        geruest: AKT_PSEUDO.slice(0, 11).concat(['  WENN ... DANN'], AKT_PSEUDO.slice(12, 16), ['WENN ... DANN'], AKT_PSEUDO.slice(17)).join('\n'),
        vorschlaege: [
          ['bestand[i] < menge[i]', 'bestand[i] <= menge[i]', 'bestand[i] > menge[i]'],
          ['fehlt > 0', 'fehlt >= 0', 'fehlt = 1']
        ],
        faelle: [
          { name: 'Alles da', aus: 'Shop: Zahlung gebucht\nLager: Paket gepackt\nShop: Rechnung gemailt\nShop: Bestellung abgeschlossen' },
          { name: 'Bestand genau gleich', ersetze: [['5, 3', '2, 1']], aus: 'Shop: Zahlung gebucht\nLager: Paket gepackt\nShop: Rechnung gemailt\nShop: Bestellung abgeschlossen' },
          { name: 'Zwei fehlen', ersetze: [['5, 3', '1, 0']], aus: 'Lager: Fehlbestand 2' }
        ],
        loesung: AKT_PSEUDO.join('\n'),
        java: ohneMarken(AKT_JAVA('Entscheidung')), python: ohneMarken(AKT_PY),
        bild(v, ev, i, all, x) { return aktBild(v, ev, i, all, x, 'GENAU EIN WEG, FÜR JEDEN FALL'); },
        hud(v) { return [['i', fmt(v && v.i)], ['fehlt', fmt(v && v.fehlt)]]; },
        tipp: 'Liegen genau so viele Teile im Lager, wie bestellt sind, fehlt nichts. Und der Fehlbestand-Pfad gilt für eine fehlende Position genauso wie für zwei.',
        erklaerung: '`bestand[i] < menge[i]` meldet nur echte Lücken; `<=` hält schon einen genau passenden Bestand für zu klein, `>` dreht die Frage um. `fehlt > 0` nimmt den Fehlbestand-Pfad ab der ersten Lücke. `fehlt >= 0` ist immer wahr, dann würde nie verschickt. `fehlt = 1` übersieht zwei Lücken. An einer Raute müssen die Bedingungen alle Fälle abdecken und sich ausschließen.'
      },
      {
        titel: 'Jede Aktion in ihrer Bahn',
        text: 'Die Schwimmbahnen legen fest, wer handelt: Den Fehlbestand meldet das Lager, und das Paket packt auch das Lager. Ergänze die beiden Aufrufe so, dass jede Aktion in der richtigen Bahn landet.',
        geruest: AKT_PSEUDO.slice(0, 17).concat(['  ...'], AKT_PSEUDO.slice(18, 20), ['  ...'], AKT_PSEUDO.slice(21)).join('\n'),
        vorschlaege: [
          ['lager("Fehlbestand " + fehlt)', 'shop("Fehlbestand " + fehlt)', 'lager("Fehlbestand")'],
          ['lager("Paket gepackt")', 'shop("Paket gepackt")', 'lager("Rechnung gemailt")']
        ],
        faelle: [
          { name: 'Alles da', aus: 'Shop: Zahlung gebucht\nLager: Paket gepackt\nShop: Rechnung gemailt\nShop: Bestellung abgeschlossen' },
          { name: 'Zwei fehlen', ersetze: [['5, 3', '1, 0']], aus: 'Lager: Fehlbestand 2' }
        ],
        loesung: AKT_PSEUDO.join('\n'),
        java: ohneMarken(AKT_JAVA('Bahnen')), python: ohneMarken(AKT_PY),
        bild(v, ev, i, all, x) { return aktBild(v, ev, i, all, x, 'JEDE AKTION IN IHRER BAHN'); },
        hud(v, ev) { const f = aktFunktion(ev); return [['Bahn', f ? (f.fn === 'shop' ? 'Onlineshop' : 'Lager') : '–']]; },
        tipp: 'Die Funktion bestimmt die Bahn, der Text die Aktion. Beim Fehlbestand gehört die Zahl dazu.',
        erklaerung: '`lager("Fehlbestand " + fehlt)` meldet in der Lagerbahn, wie viele Positionen fehlen; `shop(…)` legt die Meldung in die falsche Bahn, `lager("Fehlbestand")` lässt die Zahl weg. `lager("Paket gepackt")` packt im Lager; `shop("Paket gepackt")` ließe den Shop packen, und `lager("Rechnung gemailt")` macht im Lager die Aufgabe des Shops, das Paket bleibt ungepackt.'
      }
    ],
    falle: 'Raute und Balken nicht verwechseln: Nach einer Raute läuft **ein** Weg, nach einem Balken laufen **alle**. Und „Bestellung abschließen“ darf erst hinter dem zweiten Balken stehen, sonst ist die Bestellung fertig, bevor Paket und Rechnung fertig sind.',
    challenge: {
      typ: 'wahl',
      frage: 'Paket packen und Rechnung mailen laufen nach der Gabelung parallel. Wann startet „Bestellung abschließen“ hinter dem Synchronisationsbalken? Beim Auswählen stellt die Tafel nach, was die Antwort behauptet.',
      optionen: [
        { t: 'Erst wenn sowohl das Paket gepackt als auch die Rechnung gemailt ist', ok: true, warum: 'Der Synchronisationsbalken wartet auf alle eingehenden Stränge.' },
        { t: 'Sobald der schnellere der beiden Stränge am Balken ankommt', warum: 'Dann wäre die Bestellung abgeschlossen, während die Rechnung noch fehlt. Der Balken wartet auf alle.' },
        { t: 'Der Balken entscheidet, welcher der beiden Stränge überhaupt läuft', warum: 'Das tut eine Raute. Nach einem Gabelungsbalken laufen alle Stränge.' },
        { t: 'Gleich nach der Zahlung; die beiden Stränge laufen danach weiter', warum: '„Abschließen“ steht hinter dem Synchronisationsbalken, also nach beiden Strängen.' }
      ],
      erklaerung: 'Gabelung: ein Eingang, mehrere Ausgänge, alle laufen. Synchronisation: mehrere Eingänge, ein Ausgang, weiter erst, wenn alle da sind.'
    }
  });

  /* =====================================================================================================
   * Küstenflug · Aktivitätsdiagramm: Landeanflug mit Durchstarten (Schleife aus Zusammenführung und Entscheidung),
   * Gabelung Fahrwerk ‖ Klappen und Ausweichflughafen. Das Flugzeug fliegt, was der Code ausgibt.
   * ===================================================================================================== */
  const ANF_PSEUDO = [
    'sicht <- [300, 450, 800]',
    'mindest <- 550',
    'versuch <- 0',
    'WIEDERHOLE',
    '  versuch <- versuch + 1',
    '  AUSGABE "Anflug", versuch, "Sicht", sicht[versuch - 1], "m"',
    'BIS sicht[versuch - 1] >= mindest ODER versuch = 3',
    'WENN sicht[versuch - 1] >= mindest DANN',
    '  AUSGABE "Fahrwerk ausgefahren"',
    '  AUSGABE "Klappen gesetzt"',
    '  AUSGABE "Aufgesetzt"',
    'SONST',
    '  AUSGABE "Ausweichflughafen"',
    'ENDE WENN'
  ];
  const ANF_JAVA = (name) => [
    'public class ' + name + ' {',
    '    public static void main(String[] args) {',
    '        int[] sicht = {300, 450, 800};  @1',
    '        int mindest = 550;  @2',
    '        int versuch = 0;  @3',
    '        do {  @4',
    '            versuch = versuch + 1;  @5',
    '            System.out.println("Anflug " + versuch + " Sicht " + sicht[versuch - 1] + " m");  @6',
    '        } while (!(sicht[versuch - 1] >= mindest || versuch == 3));  @7',
    '        if (sicht[versuch - 1] >= mindest) {  @8',
    '            System.out.println("Fahrwerk ausgefahren");  @9',
    '            System.out.println("Klappen gesetzt");  @10',
    '            System.out.println("Aufgesetzt");  @11',
    '        } else {  @12',
    '            System.out.println("Ausweichflughafen");  @13',
    '        }  @14',
    '    }',
    '}'
  ];
  const ANF_PY = [
    'sicht = [300, 450, 800]  @1',
    'mindest = 550  @2',
    'versuch = 0  @3',
    'while True:  @4',
    '    versuch = versuch + 1  @5',
    '    print("Anflug", versuch, "Sicht", sicht[versuch - 1], "m")  @6',
    '    if sicht[versuch - 1] >= mindest or versuch == 3:  @7',
    '        break',
    'if sicht[versuch - 1] >= mindest:  @8',
    '    print("Fahrwerk ausgefahren")  @9',
    '    print("Klappen gesetzt")  @10',
    '    print("Aufgesetzt")  @11',
    'else:  @12',
    '    print("Ausweichflughafen")  @13'
  ];
  function anfBasis() {
    const knoten = [
      { id: 'start', art: 'start', x: 91, y: 4, w: 18, h: 18 },
      { id: 'merge', art: 'raute', x: 75, y: 30, w: 50, h: 28 },
      { id: 'anflug', art: 'aktion', x: 25, y: 72, w: 150, h: 34, gr: 12, text: 'Anflug', zeilen: [5, 6] },
      { id: 'dec1', art: 'raute', x: 15, y: 120, w: 170, h: 62, gr: 10, text: 'Sicht < 550 m und\nVersuch < 3 ?', zeilen: [7] },
      { id: 'dec2', art: 'raute', x: 40, y: 204, w: 120, h: 50, gr: 11, text: 'Sicht ≥\n550 m ?', zeilen: [8] },
      { id: 'ausweich', art: 'aktion', x: 10, y: 272, w: 140, h: 34, gr: 11, text: 'Ausweich-\nflughafen', zeilen: [13] },
      { id: 'ende2', art: 'ende', x: 168, y: 279, w: 20, h: 20, endknoten: true },
      { id: 'fork', art: 'balken', x: 250, y: 42, w: 220, h: 6 },
      { id: 'fahrwerk', art: 'aktion', x: 232, y: 64, w: 118, h: 40, gr: 12, text: 'Fahrwerk\nausfahren', zeilen: [9] },
      { id: 'klappen', art: 'aktion', x: 364, y: 64, w: 118, h: 40, gr: 12, text: 'Klappen\nsetzen', zeilen: [10] },
      { id: 'join', art: 'balken', x: 250, y: 122, w: 220, h: 6 },
      { id: 'aufsetzen', art: 'aktion', x: 290, y: 144, w: 140, h: 32, gr: 12, text: 'Aufsetzen', zeilen: [11] },
      { id: 'ende', art: 'ende', x: 349, y: 192, w: 22, h: 22, endknoten: true }
    ];
    const kanten = [
      { id: 'k1', von: 'start', nach: 'merge', art: 'pfeil' },
      { id: 'k2', von: 'merge', nach: 'anflug', art: 'pfeil' },
      { id: 'k3', von: 'anflug', nach: 'dec1', art: 'pfeil' },
      { id: 'k4', von: 'dec1', nach: 'merge', art: 'pfeil', text: '[ja]', gr: 11, punkte: [[6, 151], [6, 44]], dx: 12, dy: 30 },
      { id: 'k5', von: 'dec1', nach: 'dec2', art: 'pfeil', text: '[nein]', gr: 11, dx: 28 },
      { id: 'k6', von: 'dec2', nach: 'fork', art: 'pfeil', text: '[ja]', gr: 11, punkte: [[205, 229], [205, 45]] },
      { id: 'k7', von: 'dec2', nach: 'ausweich', art: 'pfeil', text: '[nein]', gr: 11, dx: 28 },
      { id: 'k8', von: 'ausweich', nach: 'ende2', art: 'pfeil' },
      { id: 'k9', von: 'fork', nach: 'fahrwerk', art: 'pfeil', punkte: [[291, 48]] },
      { id: 'k10', von: 'fork', nach: 'klappen', art: 'pfeil', punkte: [[423, 48]] },
      { id: 'k11', von: 'fahrwerk', nach: 'join', art: 'pfeil', punkte: [[291, 122]] },
      { id: 'k12', von: 'klappen', nach: 'join', art: 'pfeil', punkte: [[423, 122]] },
      { id: 'k13', von: 'join', nach: 'aufsetzen', art: 'pfeil', punkte: [[360, 128]] },
      { id: 'k14', von: 'aufsetzen', nach: 'ende', art: 'pfeil' }
    ];
    return { id: 'tafel', x: 452, y: 88, w: 488, h: 340, titel: 'KLEMMBRETT · LANDEANFLUG', knoten, kanten };
  }
  function anfBild(v, ev, i, all, x, gut) {
    const t = fluss(anfBasis(), ev, i, all, { start: 'start', ende: { ausweich: 'ende2', '*': 'ende' } });
    t.knoten.push({ id: 'vars', art: 'notiz', x: 204, y: 0, w: 282, h: 30, gr: 11, text: 'versuch = ' + fmt(v && v.versuch) + '  sicht = ' + fmt(v && v.sicht) });
    t.knoten.push(Object.assign(ausNotiz(ev, { x: 220, y: 226, w: 262, h: 82 }, 4), { gr: 11 }));
    // Das Flugzeug folgt der echten Ausgabe und dem Ergebnis der Prüfung
    const out = (ev && ev.out) || '', z = Number(ev ? ev.line + 1 : 0), MAX = 1000;
    const p = { phase: 'landung', x: 0.62, alt: 0.4, gear: 0, schub: 0.5, pitch: -3, skala: { max: MAX, einheit: 'm' }, wind: { dir: 190, kt: 16 }, label: '', warn: '', ok: '', tafel: t };
    if (v && v.versuch) {
      Object.assign(p, { x: 0.7, alt: 0.12, pitch: -4, label: 'ANFLUG ' + v.versuch });
      if (z === 7 && /FALSCH/.test(ev.msg || '')) Object.assign(p, { x: 0.66, alt: 0.38, pitch: 12, schub: 1, label: 'DURCHSTARTEN' });
    }
    if (/Fahrwerk ausgefahren/.test(out)) Object.assign(p, { gear: 1, x: 0.72, alt: 0.08, label: 'FAHRWERK' });
    if (/Klappen gesetzt/.test(out)) p.label = 'KLAPPEN';
    if (/Aufgesetzt/.test(out)) Object.assign(p, { x: 0.76, alt: 0, pitch: 0, schub: 0.2, label: 'GELANDET' });
    if (/Ausweichflughafen/.test(out)) Object.assign(p, { phase: 'flug', x: 0.68, alt: 0.55, pitch: 10, schub: 1, label: 'AUSWEICHEN' });
    if (x && x.versuch) ende(p, ev, x, gut);
    return p;
  }
  // Challenge: die Elemente, die laut Antwort eine Schleife ausmachen, leuchten
  function anfVorschau(w) {
    const t = anfBasis(), an = [['merge', 'dec1', 'k4'], ['fork', 'join'], ['ende2', 'ende'], ['dec2', 'k6', 'k7']][w];
    t.knoten.forEach((k) => { k.hl = an.includes(k.id) ? 1 : 0; });
    t.kanten.forEach((e) => { e.hl = an.includes(e.id) ? 1 : 0; });
    return { phase: 'landung', x: 0.62, alt: 0.4, gear: 0, schub: 0.5, pitch: -3, skala: { max: 1000, einheit: 'm' }, warn: '', ok: '', tafel: t };
  }
  SW.szene({
    welt: 'plane', thema: 'pss-aktivitaet',
    titel: 'Landeanflug im Aktivitätsdiagramm',
    kurz: 'Auf dem Klemmbrett steht der Landeanflug als **Aktivitätsdiagramm**. Ist die Sicht zu schlecht, wird durchgestartet und neu angeflogen, höchstens dreimal: eine **Schleife** aus Zusammenführung (oben) und Entscheidung (unten). Für die Landung teilt ein **Gabelungsbalken** in zwei Stränge, Fahrwerk und Klappen, und der **Synchronisationsbalken** wartet auf beide. Das Flugzeug fliegt, was der Code wirklich tut.',
    pseudo: ANF_PSEUDO.join('\n'),
    faelle: [
      { name: 'Im dritten Anflug', },
      { name: 'Gleich beim ersten', ersetze: [['300, 450, 800', '600, 300, 300']] },
      { name: 'Nie genug Sicht', ersetze: [['300, 450, 800', '300, 300, 300']] }
    ],
    languages: { java: ANF_JAVA('Landeanflug'), python: ANF_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return anfVorschau(x.wahl);
      return anfBild(v, ev, i, all, x);
    },
    hud(v) { return [['Versuch', fmt(v && v.versuch)], ['Sicht', v && v.versuch ? fmt(v.sicht && v.sicht[v.versuch - 1]) + ' m' : '–'], ['Mindestsicht', v && v.mindest ? v.mindest + ' m' : '–']]; },
    metapher: 'Die Schleife im Aktivitätsdiagramm ist die **Platzrunde**: Oben führt die Zusammenführung alle Wege wieder auf den Anflug, unten fragt die Entscheidung, ob es noch eine Runde gibt. Der Gabelungsbalken ist das Kommando „Fahrwerk und Klappen“: Copilot und Pilot arbeiten gleichzeitig, aufgesetzt wird erst, wenn beide fertig gemeldet haben.',
    beruf: 'Eine Schleife besteht im Aktivitätsdiagramm aus **zwei Rauten**: der Zusammenführung oben (mehrere Eingänge, ein Ausgang) und der Entscheidung unten mit einem Rückweg. An den Ausgängen stehen Bedingungen in eckigen Klammern, die alle Fälle abdecken. Das Muster ist dasselbe wie bei der Login-Sperre nach drei Fehlversuchen.',
    notizen: {
      1: { bild: 'Sicht in Metern bei jedem möglichen Anflug.' },
      2: { bild: 'Landen nur ab 550 m Sicht.' },
      4: { bild: 'Zusammenführung: Hier kommt jeder neue Anflug an.' },
      5: { bild: 'Anflug Nummer versuch.' },
      7: { bild: 'Entscheidung: noch eine Runde, wenn die Sicht nicht reicht und noch Versuche übrig sind.', beruf: '`BIS` nennt, wann die Schleife endet: genug Sicht **oder** der dritte Versuch. Im Diagramm steht am Rückweg das Gegenteil: zu schlecht **und** weniger als drei.' },
      8: { bild: 'Zweite Entscheidung: Landen oder ausweichen?' },
      9: { bild: 'Strang 1 nach der Gabelung.', beruf: 'Im Programm laufen die Stränge nacheinander. Das Diagramm sagt nur: Reihenfolge egal, aufgesetzt wird erst nach beiden.' },
      10: { bild: 'Strang 2 nach der Gabelung.' },
      11: { bild: 'Nach dem Synchronisationsbalken: aufsetzen.' },
      13: { bild: 'Kein Anflug mit genug Sicht: Ausweichflughafen.' }
    },
    aufgaben: [
      {
        titel: 'Die Platzrunde',
        text: 'Setze die Schleife aus dem Diagramm um: Jeder Anflug zählt den Versuch hoch, und die Schleife endet, sobald die Sicht reicht oder der dritte Anflug geflogen ist.',
        geruest: ANF_PSEUDO.slice(0, 4).concat(['  ...'], ANF_PSEUDO.slice(5, 6), ['BIS ...'], ANF_PSEUDO.slice(7)).join('\n'),
        vorschlaege: [
          ['versuch <- versuch + 1', 'versuch <- 1', 'versuch <- versuch - 1'],
          ['sicht[versuch - 1] >= mindest ODER versuch = 3', 'sicht[versuch - 1] >= mindest UND versuch = 3', 'sicht[versuch - 1] >= mindest']
        ],
        faelle: [
          { name: 'Im dritten Anflug', aus: 'Anflug 1 Sicht 300 m\nAnflug 2 Sicht 450 m\nAnflug 3 Sicht 800 m\nFahrwerk ausgefahren\nKlappen gesetzt\nAufgesetzt' },
          { name: 'Gleich beim ersten', ersetze: [['300, 450, 800', '600, 300, 300']], aus: 'Anflug 1 Sicht 600 m\nFahrwerk ausgefahren\nKlappen gesetzt\nAufgesetzt' },
          { name: 'Nie genug Sicht', ersetze: [['300, 450, 800', '300, 300, 300']], aus: 'Anflug 1 Sicht 300 m\nAnflug 2 Sicht 300 m\nAnflug 3 Sicht 300 m\nAusweichflughafen' }
        ],
        loesung: ANF_PSEUDO.join('\n'),
        java: ohneMarken(ANF_JAVA('Platzrunde')), python: ohneMarken(ANF_PY),
        bild(v, ev, i, all, x) { return anfBild(v, ev, i, all, x, 'HÖCHSTENS DREI ANFLÜGE'); },
        hud(v) { return [['versuch', fmt(v && v.versuch)]]; },
        tipp: 'Jeder Anflug ist einer mehr als der vorige. Die Schleife endet, wenn **eine** der beiden Bedingungen erfüllt ist.',
        erklaerung: '`versuch <- versuch + 1` zählt jeden Anflug. `versuch <- 1` bleibt beim ersten Anflug hängen, `versuch - 1` zählt rückwärts und greift auf eine Stelle vor der Liste. `… ODER versuch = 3` endet bei genug Sicht oder nach dem dritten Anflug. Mit `UND` müsste beides zugleich gelten, dann wird auch bei guter Sicht weiter durchgestartet. Ohne die Grenze fliegt das Flugzeug nach drei schlechten Anflügen einen vierten, den es in der Liste nicht gibt.'
      },
      {
        titel: 'Landen oder ausweichen',
        text: 'Nach der Schleife entscheidet die zweite Raute: Reicht die Sicht im letzten Anflug, wird gelandet, sonst geht es zum Ausweichflughafen. Ergänze Bedingung und Nein-Zweig.',
        geruest: ANF_PSEUDO.slice(0, 7).concat(['WENN ... DANN'], ANF_PSEUDO.slice(8, 12), ['  ...'], ANF_PSEUDO.slice(13)).join('\n'),
        vorschlaege: [
          ['sicht[versuch - 1] >= mindest', 'versuch < 3', 'versuch = 3'],
          ['AUSGABE "Ausweichflughafen"', 'AUSGABE "Aufgesetzt"', 'AUSGABE "Ausweichflughafen", versuch']
        ],
        faelle: [
          { name: 'Im dritten Anflug', aus: 'Anflug 1 Sicht 300 m\nAnflug 2 Sicht 450 m\nAnflug 3 Sicht 800 m\nFahrwerk ausgefahren\nKlappen gesetzt\nAufgesetzt' },
          { name: 'Gleich beim ersten', ersetze: [['300, 450, 800', '600, 300, 300']], aus: 'Anflug 1 Sicht 600 m\nFahrwerk ausgefahren\nKlappen gesetzt\nAufgesetzt' },
          { name: 'Nie genug Sicht', ersetze: [['300, 450, 800', '300, 300, 300']], aus: 'Anflug 1 Sicht 300 m\nAnflug 2 Sicht 300 m\nAnflug 3 Sicht 300 m\nAusweichflughafen' }
        ],
        loesung: ANF_PSEUDO.join('\n'),
        java: ohneMarken(ANF_JAVA('Ausweichen')), python: ohneMarken(ANF_PY),
        bild(v, ev, i, all, x) { return anfBild(v, ev, i, all, x, 'SICHER GELANDET ODER AUSGEWICHEN'); },
        hud(v) { return [['versuch', fmt(v && v.versuch)]]; },
        tipp: 'Die Schleife kann aus zwei Gründen enden. Welcher es war, verrät nur die Sicht im letzten Anflug, nicht die Zahl der Versuche.',
        erklaerung: '`sicht[versuch - 1] >= mindest` fragt nach dem Grund, warum die Schleife endete. `versuch < 3` und `versuch = 3` raten aus der Zahl der Anflüge: Im dritten Anflug kann die Sicht reichen, und beim ersten kann sie gut genug sein. Im Nein-Zweig steht nur `"Ausweichflughafen"`; `"Aufgesetzt"` landet ohne Sicht, und mit `versuch` kommt eine Zahl in die Meldung, die dort nicht hingehört.'
      }
    ],
    falle: 'Am Rückweg der Schleife steht die Bedingung, unter der **noch einmal** angeflogen wird, bei `BIS` die, unter der **Schluss** ist. Aus „zu schlecht **und** weniger als 3“ wird „gut genug **oder** der dritte“: Beim Umdrehen werden auch `UND` und `ODER` getauscht.',
    challenge: {
      typ: 'wahl',
      frage: 'Woran erkennt man im Aktivitätsdiagramm eine Schleife? Beim Auswählen leuchten auf dem Klemmbrett die Elemente, die die Antwort nennt.',
      optionen: [
        { t: 'An einer Zusammenführungsraute oben und einer Entscheidungsraute darunter, von der ein Weg zurückführt', ok: true, warum: 'Genau so: Der Rückweg führt zur Zusammenführung, die Entscheidung bestimmt, ob es noch eine Runde gibt.' },
        { t: 'An einem Gabelungs- und einem Synchronisationsbalken', warum: 'Die Balken teilen in parallele Stränge und führen sie wieder zusammen. Sie wiederholen nichts.' },
        { t: 'An zwei Endknoten', warum: 'Mehrere Enden zeigen verschiedene Ausgänge der Aktivität, keine Wiederholung.' },
        { t: 'An einer Entscheidungsraute mit zwei Ausgängen nach unten', warum: 'Das ist eine einfache Verzweigung. Zur Schleife gehört ein Weg zurück nach oben.' }
      ],
      erklaerung: 'Schleife = Rückweg zu einer Zusammenführung. Ohne Pfeil zurück gibt es keine Wiederholung, egal wie viele Rauten oder Balken im Bild stehen.'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
