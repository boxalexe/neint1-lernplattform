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
    '  GIB ZURÜCK hoehe DIV 300',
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
      5: { bild: 'Parallelogramm: Eingabe. Fußgesteuert: Erst kommt die Eingabe, geprüft wird danach.' },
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
          ['hoehe DIV 300', 'hoehe * 300', 'minuten DIV 300'],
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
        erklaerung: '`hoehe > 0 UND hoehe <= 1800` verlangt beides zugleich. Mit `ODER` reicht eine Hälfte, und jede Zahl kommt durch, auch 2400. `hoehe > 1800` nimmt nur die verbotenen Höhen. Im Unterprogramm teilt `hoehe DIV 300` die Höhe ganzzahlig durch die Steigrate, `hoehe * 300` multipliziert falsch herum, und `minuten` kennt das Unterprogramm nicht.'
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
      5: { bild: 'Zusammenführung und Anflug Nummer versuch: Hier kommt jeder neue Anflug an.' },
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

  /* =====================================================================================================
   * IT-Fabrik · Wie ein Computer arbeitet: Der Steuerrechner am Leitstand führt den Code Befehl für Befehl aus.
   * Die Tafel zeigt RAM (Programmzeile und Datenzellen mit Bits), CPU (Steuerwerk mit vereinfachtem Assembler, ALU,
   * Register), Ausgabe und SSD. Der Assembler wird aus der Zeile abgeleitet, die gerade wirklich läuft.
   * ===================================================================================================== */
  const RE_PSEUDO = [
    'preis <- 1999',
    'menge <- 2',
    'summe <- preis * menge',
    'WENN summe < 5000 DANN',
    '  summe <- summe + 495',
    'ENDE WENN',
    'AUSGABE "Endbetrag:", summe, "Cent"'
  ];
  const RE_JAVA = (name) => [
    'public class ' + name + ' {',
    '    public static void main(String[] args) {',
    '        int preis = 1999;  @1',
    '        int menge = 2;  @2',
    '        int summe = preis * menge;  @3',
    '        if (summe < 5000) {  @4',
    '            summe = summe + 495;  @5',
    '        }  @6',
    '        System.out.println("Endbetrag: " + summe + " Cent");  @7',
    '    }',
    '}'
  ];
  const RE_PY = [
    'preis = 1999  @1',
    'menge = 2  @2',
    'summe = preis * menge  @3',
    'if summe < 5000:  @4',
    '    summe = summe + 495  @5',
    'print("Endbetrag:", summe, "Cent")  @7'
  ];
  const BIT_PSEUDO = [
    'bits <- [0, 0, 1, 0, 0, 0, 1, 1]',
    'wert <- 0',
    'FÜR JEDES b IN bits',
    '  wert <- wert * 2 + b',
    'ENDE FÜR',
    'AUSGABE "Menge:", wert'
  ];
  const BIT_JAVA = [
    'public class Bits {',
    '    public static void main(String[] args) {',
    '        int[] bits = {0, 0, 1, 0, 0, 0, 1, 1};',
    '        int wert = 0;',
    '        for (int b : bits) {',
    '            wert = wert * 2 + b;',
    '        }',
    '        System.out.println("Menge: " + wert);',
    '    }',
    '}'
  ];
  const BIT_PY = [
    'bits = [0, 0, 1, 0, 0, 0, 1, 1]',
    'wert = 0',
    'for b in bits:',
    '    wert = wert * 2 + b',
    'print("Menge:", wert)'
  ];
  const BIN_PSEUDO = [
    'menge <- 35',
    'bits <- ""',
    'SOLANGE menge > 0',
    '  bits <- TEXT(menge MOD 2) + bits',
    '  menge <- menge DIV 2',
    'ENDE SOLANGE',
    'AUSGABE "Binär:", bits'
  ];
  const BIN_JAVA = [
    'public class Binaer {',
    '    public static void main(String[] args) {',
    '        int menge = 35;',
    '        String bits = "";',
    '        while (menge > 0) {',
    '            bits = (menge % 2) + bits;',
    '            menge = menge / 2;',
    '        }',
    '        System.out.println("Binär: " + bits);',
    '    }',
    '}'
  ];
  const BIN_PY = [
    'menge = 35',
    'bits = ""',
    'while menge > 0:',
    '    bits = str(menge % 2) + bits',
    '    menge = menge // 2',
    'print("Binär:", bits)'
  ];
  const RE_OPC = { '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV', DIV: 'IDIV', MOD: 'MOD' };
  const RE_JINV = { '<': 'JGE', '<=': 'JG', '>': 'JLE', '>=': 'JL', '=': 'JNE', '<>': 'JE', '≠': 'JE' };
  const reOpd = (t) => (/^[A-Za-z_]\w*$/.test(t) ? '[' + t + ']' : t);
  // Vereinfachter Assembler zur Zeile, die gerade läuft: einfache Rechnungen Befehl für Befehl, alles andere als ein Block
  function reAsm(code, quelle, elem) {
    const c = code.trim(); let m;
    if ((m = /^(\w+)\s*<-\s*(.+)$/.exec(c))) {
      const ziel = m[1], ex = m[2].trim();
      if (/^(-?\d+(\.\d+)?|"[^"]*"|\[.*\])$/.test(ex)) return ['MOV [' + ziel + '], ' + ex];
      const tk = ex.split(/\s*(\+|-|\*|\/|\bDIV\b|\bMOD\b)\s*/);
      const einfach = tk.length >= 3 && tk.every((t, k) => (k % 2 ? RE_OPC[t] : /^(\w+|\d+(\.\d+)?)$/.test(t)));
      let strich = false, ok = einfach;
      for (let k = 1; ok && k < tk.length; k += 2) { if (tk[k] === '+' || tk[k] === '-') strich = true; else if (strich) ok = false; }
      if (!ok) return ['CALC R1, ' + ex, 'STORE [' + ziel + '], R1'];
      const zl = ['LOAD R1, ' + reOpd(tk[0])];
      for (let k = 1; k < tk.length; k += 2) zl.push(RE_OPC[tk[k]] + ' R1, ' + reOpd(tk[k + 1]));
      return zl.concat(['STORE [' + ziel + '], R1']);
    }
    const sprung = (bed, ziel) => {
      const v = /^(\w+)\s*(<=|>=|<>|≠|<|>|=)\s*(\w+)$/.exec(bed.trim());
      return v ? ['CMP ' + reOpd(v[1]) + ', ' + reOpd(v[3]), RE_JINV[v[2]] + ' ' + ziel] : ['TEST ' + bed, 'JZ ' + ziel];
    };
    if ((m = /^WENN\s+(.+)\s+DANN$/.exec(c))) return sprung(m[1], (quelle || []).some((l) => l.trim() === 'SONST') ? 'sonst' : 'ende_wenn');
    if ((m = /^SOLANGE\s+(.+)$/.exec(c))) return sprung(m[1], 'ende_solange');
    if ((m = /^FÜR JEDES\s+(\w+)\s+IN\s+(\w+)$/.exec(c))) return elem ? ['LOAD [' + m[1] + '], [' + m[2] + ' + ' + (elem - 1) + ']'] : ['JMP ende_für'];
    if (c === 'ENDE SOLANGE') return ['JMP solange'];
    if (c === 'ENDE FÜR') return ['JMP für'];
    if ((m = /^AUSGABE\s+(.+)$/.exec(c))) return ['OUT ' + m[1]];
    return [c];
  }
  const reVars = (e) => Object.assign({}, ...((e && e.scopes) || []).map((s) => s.vars || {}));
  const reBin = (w) => {
    if (typeof w === 'number' && Number.isInteger(w) && w >= 0 && w < 65536) {
      const b = w.toString(2).padStart(w < 256 ? 8 : 16, '0');
      return b.length > 8 ? b.slice(0, 8) + ' ' + b.slice(8) : b;
    }
    if (Array.isArray(w)) return w.length + ' Zellen, je eine Zahl';
    if (typeof w === 'string') return 'Text, ' + w.length + ' Zeichen';
    return '';
  };
  const reEinsetzen = (ex, werte) => ex.replace(/"[^"]*"|\b[A-Za-z_]\w*\b/g, (t) => (t[0] !== '"' && Object.prototype.hasOwnProperty.call(werte, t) ? fmt(werte[t]) : t));
  function reBasis() {
    const knoten = [
      { id: 'ram', art: 'system', x: 0, y: 0, w: 290, h: 228, gr: 12, text: 'RAM · Arbeitsspeicher' },
      { id: 'prog', art: 'box', x: 10, y: 26, w: 270, h: 38, gr: 11, text: 'Programm' },
      { id: 'cpu', art: 'system', x: 310, y: 0, w: 370, h: 228, gr: 12, text: 'CPU · Prozessor' },
      { id: 'stw', art: 'box', x: 320, y: 26, w: 350, h: 84, gr: 11, text: 'Steuerwerk' },
      { id: 'alu', art: 'box', x: 320, y: 116, w: 170, h: 62, gr: 11, text: 'ALU' },
      { id: 'reg', art: 'box', x: 500, y: 116, w: 170, h: 62, gr: 11, text: 'Register' },
      { id: 'takt', art: 'text', x: 320, y: 184, w: 350, h: 40, gr: 11, farbe: 'leise', text: 'Befehlszyklus: 1 Holen (aus dem RAM)\n2 Dekodieren (Steuerwerk)  3 Ausführen (ALU)' },
      { id: 'ausg', art: 'io', x: 700, y: 4, w: 196, h: 38, gr: 12, text: 'Ausgabe · Bildschirm' },
      { id: 'ssd', art: 'system', x: 700, y: 124, w: 196, h: 104, gr: 12, text: 'SSD · Massenspeicher' },
      { id: 'kat', art: 'box', x: 712, y: 152, w: 172, h: 40, gr: 11, text: 'Artikelkatalog\nBestellungen' },
      { id: 'dauer', art: 'text', x: 712, y: 196, w: 172, h: 28, gr: 11, farbe: 'leise', text: 'bleibt ohne Strom' }
    ];
    const kanten = [
      { id: 'kh', von: 'prog', nach: 'stw', art: 'pfeil', punkte: [[300, 45], [300, 58]] },
      { id: 'ko', von: 'stw', nach: 'ausg', art: 'pfeil', punkte: [[688, 40], [688, 23]] }
    ];
    return { id: 'tafel', x: 16, y: 30, w: 928, h: 258, titel: 'LEITSTAND · STEUERRECHNER', knoten, kanten };
  }
  function reBild(v, ev, i, all, x, gut, code, teileVon) {
    const t = reBasis(), k = (id) => t.knoten.find((n) => n.id === id);
    const n = ev ? ev.line + 1 : 0, src = ev && !ev.end ? zeile(x, n, (code[n - 1] || '').trim()) : '';
    const quelle = (x && x.quelle) || code, prev = i > 0 && all ? reVars(all[i - 1]) : {};
    const em = ev && /Element (\d+) von (\d+)/.exec(ev.msg || ''), elem = em ? Number(em[1]) : 0;
    const vars = v || {}, namen = Object.keys(vars).slice(0, 3);
    namen.forEach((name, j) => t.knoten.push({ id: 'c_' + name, art: 'box', x: 10, y: 72 + j * 42, w: 270, h: 38, gr: 11,
      text: name + ' = ' + fmt(vars[name]) + (reBin(vars[name]) ? '\n' + reBin(vars[name]) : '') }));
    if (src) {
      const asm = reAsm(src, quelle, elem), wahr = /Ergebnis: (WAHR|FALSCH)/.exec(ev.msg || '');
      k('prog').text = 'Programm · Zeile ' + n + '\n' + src; k('prog').hl = 1; t.kanten[0].hl = 1;
      k('stw').text = 'Steuerwerk · Befehl (vereinfacht)\n' + asm.slice(0, 4).join('\n'); k('stw').hl = 1;
      const zuw = /^(\w+)\s*<-\s*(.+)$/.exec(src), bed = /^(?:WENN|SOLANGE)\s+(.+?)(?:\s+DANN)?$/.exec(src);
      if (zuw && !ev.error) {
        const lit = /^(-?\d+(\.\d+)?|"[^"]*"|\[.*\])$/.test(zuw[2].trim());
        k('alu').text = 'ALU\n' + (lit ? 'nichts zu rechnen' : reEinsetzen(zuw[2].trim(), prev) + '\n= ' + fmt(vars[zuw[1]]));
        if (!lit) { k('alu').hl = 1; k('reg').text = 'Register R1\n' + fmt(vars[zuw[1]]); k('reg').hl = 1; }
      } else if (bed && wahr) {
        k('alu').text = 'ALU · Vergleich\n' + reEinsetzen(bed[1], prev) + '\n→ ' + wahr[1]; k('alu').hl = 1;
        k('reg').text = 'Register\nErgebnis ' + wahr[1]; k('reg').hl = 1;
      } else if (em) {
        k('alu').text = 'ALU\nElement ' + em[1] + ' von ' + em[2];
      } else if (/^FÜR JEDES/.test(src)) k('alu').text = 'ALU\nkein Element mehr';
      if (/^AUSGABE\b/.test(src)) { k('ausg').hl = 1; t.kanten[1].hl = 1; }
      namen.forEach((name) => { if (new RegExp('\\b' + name + '\\b').test(src)) k('c_' + name).hl = 1; });
    } else if (ev && ev.end) k('prog').text = 'Programm\nzu Ende';
    t.knoten.push(Object.assign(ausNotiz(ev, { x: 700, y: 52, w: 196, h: 62 }, 3), { gr: 11 }));
    const z = { teile: teileVon(vars, ev, n, all, i), stationen: [], ablagen: [], laeuft: 0, bannerY: 470, warn: '', ok: '', tafel: t };
    if (x && x.versuch) ende(z, ev, x, gut);
    return z;
  }
  const reTeileShop = (v, ev) => {
    const m = typeof v.menge === 'number' ? Math.max(0, Math.min(5, v.menge)) : 0;
    return Array.from({ length: m }, (_, k) => ({ id: 'w' + k, typ: 'gpu', x: 360 + k * 160, label: euro(v.preis), status: typeof v.summe === 'number' ? 'ok' : undefined }));
  };
  // Bits auf dem Band: verarbeitete grün, das gerade geholte im Lichtvorhang
  const reTeileBits = (v, ev, n, all, i) => {
    const l = Array.isArray(v.bits) ? v.bits.slice(0, 8) : [];
    let e = 0;
    for (let k = 0; all && k <= i && k < all.length; k++) { const m = /Element (\d+) von/.exec(all[k].msg || ''); if (m) e = Number(m[1]); }
    const cur = ev && !ev.end && /Element (\d+) von/.test(ev.msg || ''), fertig = cur ? e - 1 : e;
    return l.map((b, k) => ({ id: 'b' + k, typ: 'ram', x: 150 + k * 92, label: String(b), status: cur && k === e - 1 ? 'scan' : k < fertig ? 'ok' : undefined }));
  };
  const reTeileBin = (v, ev, n) => {
    const s = typeof v.bits === 'string' ? v.bits.slice(-8) : '';
    return s.split('').map((c, k) => ({ id: 'q' + (s.length - 1 - k), typ: 'ram', x: 790 - (s.length - 1 - k) * 92, label: c, status: k === 0 && n === 4 ? 'scan' : 'ok' }));
  };
  // Challenge: was die Antwort über RAM und SSD nach einem Stromausfall behauptet
  function reVorschau(w) {
    const t = reBasis(), k = (id) => t.knoten.find((n) => n.id === id);
    const [ram, ssd] = [['leer', 'erhalten'], ['erhalten', 'leer'], ['erhalten', 'erhalten'], ['leer', 'leer']][w];
    k('ram').hl = 0.35; k('ssd').hl = 0.35; k('takt').text = '';
    k('prog').text = 'Laut Antwort nach Stromausfall:\nWarenkorb ' + ram; k('prog').hl = 1;
    k('kat').text = 'Laut Antwort:\nKatalog ' + ssd; k('kat').hl = 1; k('dauer').text = '';
    return { teile: [], stationen: [], ablagen: [], laeuft: 0, bannerY: 470, warn: '', ok: '', tafel: t };
  }
  SW.szene({
    welt: 'factory', thema: 'pss-rechner',
    titel: 'Der Steuerrechner am Leitstand',
    kurz: 'Am Leitstand hängt der Plan des **Steuerrechners**. Die CPU arbeitet jede Zeile im **Befehlszyklus** ab: **holen** aus dem RAM, im Steuerwerk **dekodieren**, in der ALU **ausführen**. Die Tafel zeigt zu jeder Zeile die einfachen Maschinenbefehle (Assembler) und die Bits in den Speicherzellen. Auf dem Band liegt die Bestellung.',
    pseudo: RE_PSEUDO.join('\n'),
    faelle: [
      { name: 'Zwei Grafikkarten zu 19,99 €' },
      { name: 'Genau 50 €', ersetze: [['1999', '2500']] },
      { name: 'Zwei zu 9,99 €', ersetze: [['1999', '999']] }
    ],
    languages: { java: RE_JAVA('Steuerrechner'), python: RE_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return reVorschau(x.wahl);
      return reBild(v, ev, i, all, x, null, RE_PSEUDO, reTeileShop);
    },
    hud(v) { return [['preis', fmt(v && v.preis)], ['menge', fmt(v && v.menge)], ['summe', fmt(v && v.summe)]]; },
    metapher: 'Die CPU ist der **Schichtleiter am Leitstand**: Er holt den nächsten Auftragszettel aus dem Ablagefach (RAM), liest, was zu tun ist (Steuerwerk), und lässt die Rechenmaschine rechnen (ALU). Das Ergebnis hält er kurz in der Hand (Register), dann legt er es zurück ins Fach. Was Feierabend überdauern soll, kommt in den Archivschrank: die SSD.',
    beruf: 'Für die Prüfung zählen drei Dinge: die Reihenfolge **Holen, Dekodieren, Ausführen**, dass der RAM **flüchtig** ist und die SSD nicht, und dass eine Zeile Hochsprache zu mehreren Maschinenbefehlen wird. Den Assembler musst du nicht schreiben können, aber erkennen, dass `summe <- preis * menge` drei Befehle sind: laden, rechnen, speichern.',
    notizen: {
      1: { bild: '1999 Cent liegen im RAM als Bits: 00000111 11001111.', beruf: 'Der Datentyp sagt, wie die Bits gelesen werden. Als ganze Zahl sind diese 16 Bit 1999.' },
      2: { bild: 'Die Menge 2 passt in ein Byte: 00000010.' },
      3: { bild: 'Eine Zeile, drei Maschinenbefehle: laden, multiplizieren, speichern.', beruf: 'Ein Compiler übersetzt so eine Zeile vorher in Maschinencode, ein Interpreter beim Ausführen.' },
      4: { bild: 'Vergleichen und springen: Ist die Bedingung falsch, springt die CPU hinter ENDE WENN.' },
      5: { bild: '4,95 € Versand unter 50 €.' },
      7: { bild: 'OUT schickt den Wert an die Ausgabe, hier den Bildschirm.' }
    },
    aufgaben: [
      {
        titel: 'Bits zu einer Zahl',
        text: 'Im RAM steht der Lagerbestand als ein Byte: acht Bits, das höchste zuerst. Lies die Bits von links nach rechts wie die CPU: Mit jedem Bit verdoppelt sich der bisherige Wert, dann kommt das Bit dazu.',
        geruest: ['bits <- [0, 0, 1, 0, 0, 0, 1, 1]', 'wert <- ...', 'FÜR JEDES b IN bits', '  wert <- ...', 'ENDE FÜR', 'AUSGABE "Menge:", wert'].join('\n'),
        vorschlaege: [
          ['0', '1', 'b'],
          ['wert * 2 + b', 'wert + b', 'wert * 2']
        ],
        faelle: [
          { name: '00100011', aus: 'Menge: 35' },
          { name: '00000101', ersetze: [['0, 0, 1, 0, 0, 0, 1, 1', '0, 0, 0, 0, 0, 1, 0, 1']], aus: 'Menge: 5' },
          { name: '11111111', ersetze: [['0, 0, 1, 0, 0, 0, 1, 1', '1, 1, 1, 1, 1, 1, 1, 1']], aus: 'Menge: 255' }
        ],
        loesung: BIT_PSEUDO.join('\n'),
        java: BIT_JAVA, python: BIT_PY,
        bild(v, ev, i, all, x) { return reBild(v, ev, i, all, x, 'BYTE RICHTIG GELESEN', BIT_PSEUDO, reTeileBits); },
        hud(v) { return [['b', fmt(v && v.b)], ['wert', fmt(v && v.wert)]]; },
        tipp: 'Vor dem ersten Bit ist noch nichts gezählt. Jede Stelle weiter links ist doppelt so viel wert wie die rechts daneben.',
        erklaerung: '`wert <- 0` startet ohne gezählte Bits. Mit `1` steckt eine Eins zu viel vorn, die sich achtmal verdoppelt (256 zu viel). `b` gibt es vor der Schleife noch nicht. `wert * 2 + b` schiebt den bisherigen Wert eine Stelle nach links und hängt das Bit an. `wert + b` zählt nur die Einsen, `wert * 2` vergisst die Bits ganz.'
      },
      {
        titel: 'Eine Zahl zu Bits',
        text: 'Umgekehrt: Der Lagerbestand 35 soll als Bits gespeichert werden. Der Rest beim Teilen durch 2 ist das letzte Bit, dann wird die Zahl halbiert. Das neue Bit kommt jeweils vor die bisherigen.',
        geruest: ['menge <- 35', 'bits <- ""', 'SOLANGE menge > 0', '  bits <- ...', '  menge <- ...', 'ENDE SOLANGE', 'AUSGABE "Binär:", bits'].join('\n'),
        vorschlaege: [
          ['TEXT(menge MOD 2) + bits', 'bits + TEXT(menge MOD 2)', 'TEXT(menge DIV 2) + bits'],
          ['menge DIV 2', 'menge / 2', 'menge - 2']
        ],
        faelle: [
          { name: '35', aus: 'Binär: 100011' },
          { name: '5', ersetze: [['35', '5']], aus: 'Binär: 101' },
          { name: '255', ersetze: [['35', '255']], aus: 'Binär: 11111111' }
        ],
        loesung: BIN_PSEUDO.join('\n'),
        java: BIN_JAVA, python: BIN_PY,
        bild(v, ev, i, all, x) { return reBild(v, ev, i, all, x, 'ZAHL ALS BITS GESPEICHERT', BIN_PSEUDO, reTeileBin); },
        hud(v) { return [['menge', fmt(v && v.menge)], ['bits', fmt(v && v.bits)]]; },
        tipp: '`MOD` liefert den Rest, `DIV` teilt ganzzahlig. Das zuerst berechnete Bit ist das ganz rechts.',
        erklaerung: '`TEXT(menge MOD 2) + bits` setzt den Rest vor die bisherigen Bits. Hinten angehängt stehen die Bits verkehrt herum (35 wird zu 110001), und `menge DIV 2` als Bit ergibt keine Nullen und Einsen. `menge DIV 2` halbiert ganzzahlig, bis 0 erreicht ist. `menge / 2` liefert Kommazahlen, die nie genau 0 werden, und `menge - 2` zieht nur ab, statt zu halbieren.'
      }
    ],
    falle: 'Der RAM ist schnell, aber **flüchtig**: Nach dem Ausschalten ist er leer. Was bleiben soll (Katalog, Bestellungen), muss auf die SSD. Und: Eine Zeile Hochsprache ist für die CPU fast nie ein einzelner Befehl.',
    challenge: {
      typ: 'wahl',
      frage: 'Mitten in einer Bestellung fällt in der Fabrik der Strom aus. Was ist nach dem Neustart noch da? Beim Auswählen zeigt die Tafel, was die Antwort behauptet.',
      optionen: [
        { t: 'Der Artikelkatalog auf der SSD, der Warenkorb im RAM ist weg', ok: true, warum: 'Der RAM ist flüchtig und verliert ohne Strom alles. Die SSD speichert dauerhaft.' },
        { t: 'Der Warenkorb im RAM, die SSD wird beim Ausschalten geleert', warum: 'Genau umgekehrt: Die SSD behält ihre Daten, der RAM nicht.' },
        { t: 'Beides, RAM und SSD behalten ihre Daten', warum: 'Der RAM braucht Strom, um seine Bits zu halten. Ohne Strom ist er leer.' },
        { t: 'Nichts, auch die SSD verliert ohne Strom alles', warum: 'Dafür gibt es Massenspeicher: Sie halten die Daten auch ohne Strom.' }
      ],
      erklaerung: 'RAM: schnell, flüchtig, für das laufende Programm. SSD: langsamer, dauerhaft, für Katalog und Bestellungen. Darum speichert ein Shop eine Bestellung sofort in der Datenbank auf dem Massenspeicher.'
    }
  });

  /* =====================================================================================================
   * Küstenflug · Vom Quelltext zum laufenden Programm: Fehlerarten (Syntax, Laufzeit, Logik) und Interpreter gegen
   * Compiler. Das Klemmbrett zeigt, welche Zeilen der Interpreter schon ausgeführt hat und welche Fehlerart vorliegt.
   * ===================================================================================================== */
  const FZ_PSEUDO = [
    'tanks <- [3000, 2400]',
    'verbrauch <- 1200',
    'reserve <- 600',
    'tank <- tanks[0] + tanks[1]',
    'stunden <- (tank - reserve) / verbrauch',
    'WENN stunden >= 4 DANN',
    '  AUSGABE "Flugzeit:", stunden, "h, Start frei"',
    'SONST',
    '  AUSGABE "Flugzeit:", stunden, "h, erst tanken"',
    'ENDE WENN'
  ];
  const FZ_JAVA = (name) => [
    'public class ' + name + ' {',
    '    public static void main(String[] args) {',
    '        int[] tanks = {3000, 2400};  @1',
    '        int verbrauch = 1200;  @2',
    '        int reserve = 600;  @3',
    '        int tank = tanks[0] + tanks[1];  @4',
    '        int stunden = (tank - reserve) / verbrauch;  @5',
    '        if (stunden >= 4) {  @6',
    '            System.out.println("Flugzeit: " + stunden + " h, Start frei");  @7',
    '        } else {  @8',
    '            System.out.println("Flugzeit: " + stunden + " h, erst tanken");  @9',
    '        }  @10',
    '    }',
    '}'
  ];
  const FZ_PY = [
    'tanks = [3000, 2400]  @1',
    'verbrauch = 1200  @2',
    'reserve = 600  @3',
    'tank = tanks[0] + tanks[1]  @4',
    'stunden = (tank - reserve) // verbrauch  @5',
    'if stunden >= 4:  @6',
    '    print("Flugzeit:", stunden, "h, Start frei")  @7',
    'else:  @8',
    '    print("Flugzeit:", stunden, "h, erst tanken")  @9'
  ];
  const FZ_FAELLE = (mitAus) => [
    Object.assign({ name: 'Verbrauch 1200 kg/h' }, mitAus ? { aus: 'Flugzeit: 4 h, Start frei' } : {}),
    Object.assign({ name: 'Verbrauch 1600 kg/h', ersetze: [['1200', '1600']] }, mitAus ? { aus: 'Flugzeit: 3 h, erst tanken' } : {}),
    Object.assign({ name: 'Verbrauch 960 kg/h', ersetze: [['1200', '960']] }, mitAus ? { aus: 'Flugzeit: 5 h, Start frei' } : {})
  ];
  function fzBasis() {
    const knoten = [
      { id: 'kopf', art: 'text', x: 0, y: 0, w: 204, h: 20, gr: 11, text: 'Interpreter: Zeile für Zeile' },
      { id: 'syn', art: 'box', x: 220, y: 0, w: 284, h: 54, gr: 11, text: 'Syntaxfehler\nfällt vor dem Start auf,\nkeine Zeile läuft' },
      { id: 'lauf', art: 'box', x: 220, y: 62, w: 284, h: 54, gr: 11, text: 'Laufzeitfehler\nbricht mitten im Lauf ab,\nZeilen davor sind gelaufen' },
      { id: 'logik', art: 'box', x: 220, y: 124, w: 284, h: 54, gr: 11, text: 'Logischer Fehler\nläuft durch,\naber das Ergebnis ist falsch' },
      { id: 'comp', art: 'notiz', x: 220, y: 188, w: 284, h: 56, gr: 11, text: 'Compiler (Java): übersetzt vorher\nalles in Bytecode, den die JVM an\nBord ausführt' }
    ];
    return { id: 'tafel', x: 436, y: 90, w: 504, h: 336, titel: 'KLEMMBRETT · VORFLUGKONTROLLE', knoten, kanten: [] };
  }
  function fzBild(v, ev, i, all, x, gut) {
    const t = fzBasis(), k = (id) => t.knoten.find((n) => n.id === id);
    const quelle = x && x.quelle ? x.quelle : FZ_PSEUDO, anz = Math.min(10, quelle.length);
    const gelaufen = new Set();
    for (let j = 0; all && j <= i && j < all.length; j++) if (!all[j].end && !all[j].error) gelaufen.add(all[j].line + 1);
    const fehler = ev && ev.error ? ev.line + 1 : 0, jetzt = ev && !ev.end && !ev.error ? ev.line + 1 : 0;
    for (let n = 1; n <= anz; n++) {
      const st = n === fehler ? (ev.vorStart ? 'Syntaxfehler' : 'Fehler') : n === jetzt ? 'läuft' : gelaufen.has(n) ? 'gelaufen' : /^ENDE\b/.test((quelle[n - 1] || '').trim()) ? 'Blockende' : '–';
      t.knoten.push({ id: 'z' + n, art: 'box', x: 0, y: 22 + (n - 1) * 28, w: 204, h: 24, gr: 11, text: 'Zeile ' + n + ': ' + st, hl: n === jetzt || n === fehler ? 1 : 0 });
    }
    const aus = (ev && ev.out) || '', fall = x && x.fall;
    let art = '';
    if (ev && ev.error && !(x && x.endlos)) art = ev.vorStart ? 'syn' : 'lauf';
    else if (x && x.versuch && ev && ev.end && fall && fall.aus !== undefined && aus.trim() !== fall.aus) art = 'logik';
    if (art) k(art).hl = 1;
    t.knoten.push(Object.assign(ausNotiz(ev, { x: 220, y: 254, w: 284, h: 52 }, 2), { gr: 11 }));
    // Das Flugzeug: am Gate, solange gerechnet wird; Start erst mit freigegebener Flugzeit
    const p = { phase: 'start', x: 0.05, alt: 0, gear: 1, schub: 0.2, pitch: 0, skala: { max: 2000, einheit: 'm' }, label: '', warn: '', ok: '', tafel: t };
    const n = ev ? ev.line + 1 : 0;
    if (ev && ev.vorStart) p.label = 'AM GATE';
    else if (ev && ev.error) Object.assign(p, { x: 0.05 + 0.02 * n, label: 'ABBRUCH' });
    else if (/Start frei/.test(aus)) Object.assign(p, { phase: 'flug', x: 0.3, alt: 0.4, gear: 0, schub: 0.9, pitch: 8, label: 'FLUGZEIT ' + (v && v.stunden !== undefined ? v.stunden : '?') + ' h' });
    else if (/erst tanken/.test(aus)) Object.assign(p, { x: 0.08, label: 'ERST TANKEN' });
    else if (n >= 5 && v && typeof v.stunden === 'number') Object.assign(p, { x: 0.12, schub: 0.5, label: 'FLUGZEIT ' + v.stunden + ' h?' });
    else if (n >= 4) Object.assign(p, { x: 0.08, label: 'TANKS PRÜFEN' });
    if (x && x.versuch) ende(p, ev, x, gut, true);
    return p;
  }
  // Challenge: der Weg vom Java-Quelltext an Bord, wie ihn die Antwort beschreibt
  function fzVorschau(w) {
    const t = { id: 'tafel', x: 436, y: 90, w: 504, h: 336, titel: 'KLEMMBRETT · VOM QUELLTEXT AN BORD', knoten: [], kanten: [] };
    const kette = [
      ['Flugzeit.java\nQuelltext', 'javac (Compiler)\nübersetzt alles vorher', 'Flugzeit.class\nBytecode', 'JVM an Bord\nführt den Bytecode aus'],
      ['Flugzeit.java\nQuelltext', 'JVM an Bord\nliest den Quelltext Zeile\nfür Zeile, ohne Übersetzung'],
      ['Flugzeit.java\nQuelltext', 'javac (Compiler)\nübersetzt alles vorher', 'Maschinencode\nnur für diesen Prozessor'],
      ['Flugzeit.java\nQuelltext', 'Linker\nübersetzt den Quelltext', 'Compiler\nverbindet die Teile']
    ][w];
    kette.forEach((txt, j) => {
      t.knoten.push({ id: 'k' + j, art: 'box', x: 102, y: 6 + j * 76, w: 300, h: 52, gr: 12, text: txt, hl: 1 });
      if (j) t.kanten.push({ id: 'e' + j, von: 'k' + (j - 1), nach: 'k' + j, art: 'pfeil', hl: 1 });
    });
    t.knoten.push({ id: 'claim', art: 'text', x: 102, y: 6 + kette.length * 76, w: 300, h: 20, gr: 11, farbe: 'leise', text: 'So beschreibt es die Antwort.' });
    return { phase: 'start', x: 0.05, alt: 0, gear: 1, schub: 0.2, warn: '', ok: '', tafel: t };
  }
  SW.szene({
    welt: 'plane', thema: 'pss-rechner',
    titel: 'Vorflugkontrolle: Fehlerarten',
    kurz: 'Vor dem Start rechnet der Bordcomputer die **Flugzeit** aus den Tanks aus. Das Klemmbrett zeigt, wie ein **Interpreter** arbeitet: Zeile für Zeile, jede gelaufene Zeile ist abgehakt. Rechts stehen die drei **Fehlerarten**. Ein Syntaxfehler hält das Flugzeug am Gate, ein Laufzeitfehler bricht mitten im Rollen ab, ein logischer Fehler startet mit einer falschen Flugzeit.',
    pseudo: FZ_PSEUDO.join('\n'),
    faelle: FZ_FAELLE(false),
    languages: { java: FZ_JAVA('Flugzeit'), python: FZ_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return fzVorschau(x.wahl);
      return fzBild(v, ev, i, all, x);
    },
    hud(v) { return [['Tank', v && v.tank !== undefined ? v.tank + ' kg' : '–'], ['Flugzeit', v && v.stunden !== undefined ? v.stunden + ' h' : '–']]; },
    metapher: 'Die drei Fehlerarten sind drei Arten, nicht anzukommen. **Syntaxfehler**: Der Flugplan ist unleserlich, der Tower gibt den Start gar nicht erst frei. **Laufzeitfehler**: Beim Rollen fehlt plötzlich etwas, das es nicht gibt (ein dritter Tank), es wird abgebrochen. **Logischer Fehler**: Alles läuft glatt, aber die Rechnung stimmt nicht, und das Flugzeug startet mit zu wenig Sprit.',
    beruf: 'Prüfungsklassiker: Fehlerart zuordnen. Syntaxfehler findet der Compiler beim Übersetzen, Python und dieser Pseudocode **vor** dem Lauf (fehlende Klammer, fehlendes Komma). Laufzeitfehler treten **während** des Laufs auf (Index außerhalb, Division durch null, Text statt Zahl). Logische Fehler findet nur ein **Test**, der das Ergebnis mit dem erwarteten vergleicht.',
    notizen: {
      1: { bild: 'Zwei Tanks: Stelle 0 und Stelle 1. Eine Stelle 2 gibt es nicht.' },
      4: { bild: 'Beide Tanks zusammen.', beruf: '`tanks[2]` wäre ein Laufzeitfehler: Der Code ist korrekt geschrieben, scheitert aber beim Ausführen.' },
      5: { bild: 'Erst die Reserve abziehen, dann durch den Verbrauch teilen.', beruf: 'Ohne Klammer rechnet `/` vor `-`. Das Programm läuft trotzdem: ein logischer Fehler.' },
      6: { bild: 'Mindestens 4 Stunden, dann ist der Start frei.' },
      9: { bild: 'Zu wenig: erst tanken.' }
    },
    aufgaben: [
      {
        titel: 'Tank und Flugzeit',
        text: 'Ergänze die Rechnung: Der Tank ist die Summe beider Tanks. Die Flugzeit ist das, was nach Abzug der Reserve bleibt, geteilt durch den Verbrauch. Jede falsche Wahl zeigt eine andere Fehlerart.',
        geruest: FZ_PSEUDO.slice(0, 3).concat(['tank <- ...', 'stunden <- ...'], FZ_PSEUDO.slice(5)).join('\n'),
        vorschlaege: [
          ['tanks[0] + tanks[1]', 'tanks[1] + tanks[2]', 'tanks[0] * 2'],
          ['(tank - reserve) / verbrauch', '(tank - reserve / verbrauch', 'tank - reserve / verbrauch']
        ],
        faelle: FZ_FAELLE(true),
        loesung: FZ_PSEUDO.join('\n'),
        java: ohneMarken(FZ_JAVA('Tankrechnung')), python: ohneMarken(FZ_PY),
        bild(v, ev, i, all, x) { return fzBild(v, ev, i, all, x, 'FLUGZEIT RICHTIG BERECHNET'); },
        hud(v) { return [['tank', fmt(v && v.tank)], ['stunden', fmt(v && v.stunden)]]; },
        tipp: 'Die Zählung der Tanks beginnt bei 0. Und Punkt- vor Strichrechnung gilt auch im Bordcomputer.',
        erklaerung: '`tanks[0] + tanks[1]` addiert beide Tanks. `tanks[1] + tanks[2]` ist ein **Laufzeitfehler**: Die Zeilen davor laufen, dann bricht der Lauf an Stelle 2 ab. `tanks[0] * 2` ist ein **logischer Fehler**: Es läuft durch, aber der zweite Tank ist nicht so voll wie der erste. `(tank - reserve / verbrauch` ist ein **Syntaxfehler**, die Klammer schließt nie, keine Zeile läuft. `tank - reserve / verbrauch` ist wieder **logisch** falsch: Ohne Klammer wird nur die Reserve geteilt.'
      },
      {
        titel: 'Start frei ab 4 Stunden',
        text: 'Ergänze die Startfreigabe: Ab 4 Stunden Flugzeit ist der Start frei, darunter muss getankt werden. Achte auf die Schreibweise, sonst startet gar nichts.',
        geruest: FZ_PSEUDO.slice(0, 5).concat(['WENN ... DANN'], FZ_PSEUDO.slice(6, 8), ['  ...'], FZ_PSEUDO.slice(9)).join('\n'),
        vorschlaege: [
          ['stunden >= 4', 'stunden > 4', 'stunden => 4'],
          ['AUSGABE "Flugzeit:", stunden, "h, erst tanken"', 'AUSGABE "Flugzeit:", stunden, "h, Start frei"', 'AUSGABE "Flugzeit:" stunden, "h, erst tanken"']
        ],
        faelle: FZ_FAELLE(true),
        loesung: FZ_PSEUDO.join('\n'),
        java: ohneMarken(FZ_JAVA('Startfreigabe')), python: ohneMarken(FZ_PY),
        bild(v, ev, i, all, x) { return fzBild(v, ev, i, all, x, 'START RICHTIG FREIGEGEBEN'); },
        hud(v) { return [['stunden', fmt(v && v.stunden)]]; },
        tipp: '„Ab 4 Stunden“ schließt genau 4 ein. Das Zeichen dafür ist `>=`, nicht umgekehrt. Und zwischen den Teilen einer Ausgabe steht immer ein Komma.',
        erklaerung: '`stunden >= 4` gibt bei genau 4 Stunden frei, `stunden > 4` nicht: ein **logischer Fehler**. `stunden => 4` ist kein Vergleich, das ist ein **Syntaxfehler**. Im Nein-Zweig gehört „erst tanken“ hin, „Start frei“ wäre **logisch** falsch. Fehlt das Komma nach `"Flugzeit:"`, ist das ein **Syntaxfehler**, und der fällt sogar dann auf, wenn diese Zeile gar nicht laufen würde: Der Interpreter prüft das ganze Programm vor dem Start.'
      }
    ],
    falle: 'Auch **Python** und der Interpreter dieses Pseudocodes prüfen die Schreibweise des ganzen Programms, bevor sie die erste Zeile ausführen. Ein Syntaxfehler in Zeile 9 verhindert darum auch Zeile 1. Ein Laufzeitfehler dagegen kommt erst, wenn die Zeile dran ist, und alles davor ist schon gelaufen. Nur ein streng zeilenweiser Interpreter, etwa eine Shell, stolpert über den Syntaxfehler erst in seiner Zeile.',
    challenge: {
      typ: 'wahl',
      frage: 'Der Bordcomputer bekommt die Java-Fassung der Flugzeit-Rechnung. Wie kommt sie zum Laufen? Beim Auswählen zeigt das Klemmbrett den Weg, den die Antwort beschreibt.',
      optionen: [
        { t: 'javac übersetzt den Quelltext vorher in Bytecode, die JVM an Bord führt den Bytecode aus', ok: true, warum: 'Genau: Compiler und virtuelle Maschine. Derselbe Bytecode läuft auf jedem Gerät mit einer JVM.' },
        { t: 'Die JVM liest den Java-Quelltext Zeile für Zeile, ohne dass vorher etwas übersetzt wird', warum: 'Die JVM führt Bytecode aus, keinen Quelltext. Vorher übersetzt javac das ganze Programm.' },
        { t: 'javac übersetzt direkt in Maschinencode, der nur auf genau diesem Prozessor läuft', warum: 'So arbeitet ein C-Compiler. javac erzeugt Bytecode, der überall läuft, wo es eine JVM gibt.' },
        { t: 'Der Linker übersetzt den Quelltext, danach verbindet der Compiler die Teile', warum: 'Die Rollen sind vertauscht: Der Compiler übersetzt, der Linker verbindet übersetzte Teile (bei C und C++).' }
      ],
      erklaerung: 'Java: Quelltext → javac → Bytecode (.class) → JVM. Python und dieser Pseudocode: Der Interpreter prüft die Schreibweise und führt dann Zeile für Zeile aus. C: Compiler → Maschinencode → Linker → fertige Datei für genau eine Plattform.'
    }
  });

  /* =====================================================================================================
   * IT-Fabrik · Warum man plant: dieselbe Versandregel als Kopien (Code-and-Fix) gegen eine Funktion mit Aufrufen (modular).
   * ===================================================================================================== */
  const PL_PSEUDO = (grenze, liste) => [
    'FUNKTION versandInCent(warenwert)',
    '  WENN warenwert >= ' + grenze + ' DANN',
    '    GIB ZURÜCK 0',
    '  ENDE WENN',
    '  GIB ZURÜCK 495',
    'ENDE FUNKTION',
    'bestellungen <- [' + liste + ']',
    'FÜR JEDES wert IN bestellungen',
    '  AUSGABE wert, "+", versandInCent(wert), "Cent Versand"',
    'ENDE FÜR'
  ];
  const PL_JAVA = (name, grenze, liste) => [
    'public class ' + name + ' {',
    '    static int versandInCent(int warenwert) {  @1',
    '        if (warenwert >= ' + grenze + ') {  @2',
    '            return 0;  @3',
    '        }  @4',
    '        return 495;  @5',
    '    }  @6',
    '',
    '    public static void main(String[] args) {',
    '        int[] bestellungen = {' + liste + '};  @7',
    '        for (int wert : bestellungen) {  @8',
    '            System.out.println(wert + " + " + versandInCent(wert) + " Cent Versand");  @9',
    '        }  @10',
    '    }',
    '}'
  ];
  const PL_PY = (grenze, liste) => [
    'def versand_in_cent(warenwert):  @1',
    '    if warenwert >= ' + grenze + ':  @2',
    '        return 0  @3',
    '    return 495  @5',
    '',
    '',
    'bestellungen = [' + liste + ']  @7',
    'for wert in bestellungen:  @8',
    '    print(wert, "+", versand_in_cent(wert), "Cent Versand")  @9'
  ];
  function plBasis(x, code) {
    const z = (n) => zeile(x, n, code[n - 1].trim());
    const knoten = [
      { id: 'spag', art: 'system', x: 0, y: 0, w: 396, h: 236, gr: 12, text: 'Code-and-Fix: dieselbe Regel dreimal kopiert' },
      { id: 's1', art: 'box', x: 12, y: 28, w: 372, h: 50, gr: 11, text: 'Kasse:\nWENN wert >= 5000 DANN versand <- 0' },
      { id: 's2', art: 'box', x: 12, y: 86, w: 372, h: 50, gr: 11, text: 'Rechnung:\nWENN wert >= 5000 DANN versand <- 0' },
      { id: 's3', art: 'box', x: 12, y: 144, w: 372, h: 50, gr: 11, text: 'Lieferschein:\nWENN wert > 5000 DANN versand <- 0' },
      { id: 'shin', art: 'text', x: 12, y: 200, w: 372, h: 32, gr: 11, farbe: 'leise', text: 'Eine Kopie weicht schon ab. Bei 50,00 € widersprechen\nsich Kasse und Lieferschein.' },
      { id: 'mod', art: 'system', x: 412, y: 0, w: 516, h: 236, gr: 12, text: 'Modular: eine Funktion, viele Aufrufe' },
      { id: 'fn', art: 'box', x: 650, y: 40, w: 266, h: 84, gr: 11, text: z(1).replace(/^FUNKTION\s+/, '') + '\n' + z(2).replace(/\s+DANN$/, '') + ' → ' + z(3).replace(/^GIB ZURÜCK\s+/, '') + '\nsonst → ' + z(5).replace(/^GIB ZURÜCK\s+/, '') }
    ];
    return { id: 'tafel', x: 16, y: 30, w: 928, h: 262, titel: 'LEITSTAND · VERSANDREGEL', knoten, kanten: [] };
  }
  function plBild(v, ev, i, all, x, gut, code) {
    const t = plBasis(x, code), k = (id) => t.knoten.find((n) => n.id === id);
    const liste = v && Array.isArray(v.bestellungen) ? v.bestellungen.slice(0, 3) : [];
    let e = 0;
    for (let j = 0; all && j <= i && j < all.length; j++) { const m = /Element (\d+) von/.exec(all[j].msg || ''); if (m) e = Number(m[1]); }
    const sc = ev ? ev.scopes[ev.scopes.length - 1] : null, imFn = !!(sc && sc.name && /^versandInCent\(/.test(sc.name));
    if (ev && (ev.end || /Alle Elemente sind durch/.test(ev.msg || ''))) e = liste.length + 1; // Schleife fertig: kein Aufruf mehr aktiv
    liste.forEach((w, j) => {
      t.knoten.push({ id: 'c' + j, art: 'box', x: 422, y: 30 + j * 56, w: 200, h: 40, gr: 11, text: 'Aufruf ' + (j + 1) + '\nversandInCent(' + fmt(w) + ')', hl: ev && !ev.end && j === e - 1 ? 1 : 0 });
      t.kanten.push({ id: 'e' + j, von: 'c' + j, nach: 'fn', art: 'pfeil', hl: imFn && j === e - 1 ? 1 : 0 });
    });
    if (imFn) k('fn').hl = 1;
    // Rückgabe: was die Funktion beim letzten Aufruf geliefert hat (steht in der Ausgabezeile)
    t.knoten.push(Object.assign(ausNotiz(ev, { x: 650, y: 140, w: 266, h: 84 }, 4), { gr: 11 }));
    const teile = liste.map((w, j) => ({ id: 'k' + j, typ: 'karton', x: 330 + j * 200, label: euro(w), status: j < e - 1 || (ev && ev.end) || (j === e - 1 && /Ausgabe/.test(ev.msg || '')) ? 'ok' : j === e - 1 ? 'scan' : undefined }));
    const z = { teile, stationen: [], ablagen: [], laeuft: 0, bannerY: 470, warn: '', ok: '', tafel: t };
    if (x && x.versuch) ende(z, ev, x, gut);
    return z;
  }
  // Challenge: wo die Antwort die neue Grenze von 60 € einträgt
  function plVorschau(w) {
    const code = PL_PSEUDO(5000, '3998, 6200, 5000'), t = plBasis(null, code), k = (id) => t.knoten.find((n) => n.id === id);
    const neu = (id, alt) => { k(id).text = k(id).text.replace(alt, alt.replace('5000', '6000')); k(id).hl = 1; };
    if (w === 0) { k('fn').text = k('fn').text.replace('5000', '6000'); k('fn').hl = 1; }
    if (w === 2) neu('s1', 'wert >= 5000');
    if (w === 3) { k('fn').text = k('fn').text.replace('5000', '6000'); k('fn').hl = 1; neu('s1', 'wert >= 5000'); neu('s2', 'wert >= 5000'); neu('s3', 'wert > 5000'); }
    ['3998', '6200', '5000'].forEach((wert, j) => {
      t.knoten.push({ id: 'c' + j, art: 'box', x: 422, y: 30 + j * 56, w: 200, h: 40, gr: 11, text: 'Aufruf ' + (j + 1) + '\nversandInCent(' + wert + (w === 1 ? ', 6000' : '') + ')', hl: w === 1 ? 1 : 0 });
      t.kanten.push({ id: 'e' + j, von: 'c' + j, nach: 'fn', art: 'pfeil' });
    });
    t.knoten.push({ id: 'claim', art: 'notiz', x: 650, y: 140, w: 266, h: 52, gr: 11, text: 'Laut Antwort geändert:\nleuchtende Stellen jetzt 6000' });
    return { teile: [], stationen: [], ablagen: [], laeuft: 0, bannerY: 470, warn: '', ok: '', tafel: t };
  }
  const PL_MAIN = PL_PSEUDO(5000, '3998, 6200, 5000'), PL_NEU = PL_PSEUDO(6000, '3998, 6200, 6000');
  SW.szene({
    welt: 'factory', thema: 'pss-planen',
    titel: 'Eine Regel, eine Stelle',
    kurz: 'Am Leitstand hängen zwei Pläne für dieselbe Versandregel. Links **Code-and-Fix**: Die Regel wurde in Kasse, Rechnung und Lieferschein kopiert, und eine Kopie weicht schon ab. Rechts **modular**: Die Regel steht genau einmal in der Funktion `versandInCent`, und jede Bestellung auf dem Band ruft sie auf. Ändert sich die Grenze, ändert man eine Zeile.',
    pseudo: PL_MAIN.join('\n'),
    faelle: [
      { name: 'Drei Bestellungen' },
      { name: 'Knapp darunter', ersetze: [['3998, 6200, 5000', '4999, 5000']] },
      { name: 'Eine kleine', ersetze: [['3998, 6200, 5000', '1000']] }
    ],
    languages: { java: PL_JAVA('Versandregel', 5000, '3998, 6200, 5000'), python: PL_PY(5000, '3998, 6200, 5000') },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return plVorschau(x.wahl);
      return plBild(v, ev, i, all, x, null, PL_MAIN);
    },
    hud(v) { return [['wert', fmt(v && v.wert)], ['warenwert', fmt(v && v.warenwert)]]; },
    metapher: 'Kopierte Regeln sind wie **drei Aushänge** mit der Versandgrenze an drei Stationen der Halle. Ändert sich die Grenze, muss jemand alle drei finden und gleich ändern, und irgendwann hängt ein alter. Die Funktion ist **ein Aushang am Leitstand**: Jede Station fragt dort nach, und eine Änderung gilt sofort überall.',
    beruf: '**Modularität** heißt: kleine Bausteine mit genau einer Aufgabe. Kopierter Code ist der Anfang von **Spaghetti-Code** und **technischen Schulden**: Der schnelle Start spart heute Minuten und kostet später Tage, weil jede Änderung an mehreren Stellen nötig ist. Je später ein Fehler auffällt, desto teurer wird er.',
    notizen: {
      1: { bild: 'Die Regel steht genau einmal, als Funktion.', beruf: 'Ein Baustein, eine Aufgabe: Die Funktion rechnet nur den Versand, sie gibt nichts aus.' },
      2: { bild: 'Ab 50 € (5000 Cent) ist der Versand frei.' },
      3: { bild: 'Rückgabe statt Ausgabe: Der Aufrufer entscheidet, was er damit macht.' },
      7: { bild: 'Die Bestellungen auf dem Band.' },
      9: { bild: 'Jede Bestellung ruft dieselbe Funktion auf.' }
    },
    aufgaben: [
      {
        titel: 'Der Baustein liefert',
        text: 'Ergänze die Funktion: Sie soll den Versand nur berechnen und zurückgeben, ausgegeben wird beim Aufrufer. Ab 50 € ist er frei, sonst kostet er 4,95 €, alles in Cent.',
        geruest: PL_MAIN.slice(0, 2).concat(['    ...', PL_MAIN[3], '  ...'], PL_MAIN.slice(5)).join('\n'),
        vorschlaege: [
          ['GIB ZURÜCK 0', 'AUSGABE 0', 'GIB ZURÜCK warenwert'],
          ['GIB ZURÜCK 495', 'GIB ZURÜCK 4.95', 'GIB ZURÜCK warenwert + 495']
        ],
        faelle: [
          { name: 'Drei Bestellungen', aus: '3998 + 495 Cent Versand\n6200 + 0 Cent Versand\n5000 + 0 Cent Versand' },
          { name: 'Knapp darunter', ersetze: [['3998, 6200, 5000', '4999, 5000']], aus: '4999 + 495 Cent Versand\n5000 + 0 Cent Versand' },
          { name: 'Eine kleine', ersetze: [['3998, 6200, 5000', '1000']], aus: '1000 + 495 Cent Versand' }
        ],
        loesung: PL_MAIN.join('\n'),
        java: ohneMarken(PL_JAVA('Baustein', 5000, '3998, 6200, 5000')), python: ohneMarken(PL_PY(5000, '3998, 6200, 5000')),
        bild(v, ev, i, all, x) { return plBild(v, ev, i, all, x, 'EIN BAUSTEIN, RICHTIGER VERSAND', PL_MAIN); },
        hud(v) { return [['wert', fmt(v && v.wert)]]; },
        tipp: 'Die Funktion soll den Versand liefern, nicht den Warenwert und nicht selbst etwas ausgeben. Gerechnet wird in Cent.',
        erklaerung: '`GIB ZURÜCK 0` und `GIB ZURÜCK 495` liefern genau den Versand. `AUSGABE 0` druckt selbst eine Zeile und gibt nichts zurück, also fällt der Ablauf in die zweite Rückgabe. `GIB ZURÜCK warenwert` und `warenwert + 495` liefern den Betrag statt des Versands, und `4.95` mischt Euro in eine Rechnung in Cent.'
      },
      {
        titel: 'Neue Grenze, eine Zeile',
        text: 'Ab sofort ist der Versand erst ab 60 € frei. Ändere die Regel, an genau einer Stelle, und lass jede Bestellung die Funktion mit ihrem eigenen Wert aufrufen.',
        geruest: PL_NEU.slice(0, 1).concat(['  WENN ... DANN'], PL_NEU.slice(2, 8), ['  AUSGABE wert, "+", ..., "Cent Versand"'], PL_NEU.slice(9)).join('\n'),
        vorschlaege: [
          ['warenwert >= 6000', 'warenwert >= 60', 'warenwert > 6000'],
          ['versandInCent(wert)', 'versandInCent(bestellungen)', 'versandInCent(3998)']
        ],
        faelle: [
          { name: 'Drei Bestellungen', aus: '3998 + 495 Cent Versand\n6200 + 0 Cent Versand\n6000 + 0 Cent Versand' },
          { name: 'Knapp darunter', ersetze: [['3998, 6200, 6000', '5999, 6000']], aus: '5999 + 495 Cent Versand\n6000 + 0 Cent Versand' },
          { name: 'Eine große', ersetze: [['3998, 6200, 6000', '7000']], aus: '7000 + 0 Cent Versand' }
        ],
        loesung: PL_NEU.join('\n'),
        java: ohneMarken(PL_JAVA('NeueGrenze', 6000, '3998, 6200, 6000')), python: ohneMarken(PL_PY(6000, '3998, 6200, 6000')),
        bild(v, ev, i, all, x) { return plBild(v, ev, i, all, x, 'GRENZE AN EINER STELLE GEÄNDERT', PL_NEU); },
        hud(v) { return [['wert', fmt(v && v.wert)]]; },
        tipp: '„Ab 60 €“ schließt genau 60 € ein, und die Kasse rechnet in Cent. Jeder Aufruf bekommt den Wert seiner Bestellung.',
        erklaerung: '`warenwert >= 6000` ist 60 € in Cent, genau 60 € eingeschlossen. `>= 60` wären 60 Cent, `> 6000` verlangt bei genau 60 € Versand. `versandInCent(wert)` fragt für jede Bestellung mit ihrem Wert. Mit `bestellungen` bekommt die Funktion die ganze Liste und kann sie nicht mit einer Zahl vergleichen, mit `3998` rechnet jede Bestellung so, als wäre sie die erste.'
      }
    ],
    falle: 'Kopieren fühlt sich schneller an als eine Funktion. Das ist der Kredit hinter den **technischen Schulden**: Die Zinsen zahlt, wer später an drei Stellen dieselbe Änderung machen muss und eine vergisst.',
    challenge: {
      typ: 'wahl',
      frage: 'Die Grenze für freien Versand steigt auf 60 €. Welche Änderung ist im Sinne des modularen Plans richtig? Beim Auswählen leuchtet, was die Antwort ändert.',
      optionen: [
        { t: 'Eine Zeile in der Funktion versandInCent, alle Aufrufe rechnen sofort mit 60 €', ok: true, warum: 'Die Regel steht genau einmal. Jeder Aufruf fragt dort nach.' },
        { t: 'Jeder Aufruf schickt die neue Grenze als zusätzliche Zahl mit', warum: 'Dann steht die Grenze wieder an jeder Aufrufstelle, nur verteilt statt kopiert. Eine vergessene Stelle rechnet weiter mit 50 €.' },
        { t: 'Die Regel an der Kasse ändern, Rechnung und Lieferschein ziehen von selbst nach', warum: 'Kopien ziehen nie nach. Genau so entstehen Widersprüche zwischen Kasse und Lieferschein.' },
        { t: 'Die Funktion und zur Sicherheit auch alle alten Kopien', warum: 'Wer die Kopien behält, pflegt dieselbe Regel weiter an vier Stellen. Im modularen Plan gibt es sie nicht mehr.' }
      ],
      erklaerung: 'Eine Regel, eine Stelle: Das ist der Kern von Modularität und KISS. Wer die Regel ändern muss, findet sie sofort, und kein Teil des Shops rechnet mit einer alten Grenze.'
    }
  });

  /* =====================================================================================================
   * Neon-Villa · 3-Schicht-Architektur: Die Agentur ist ein Haus mit drei Etagen. Oben die Präsentation (Angebot zeigen),
   * in der Mitte die Geschäftslogik (Preis und Rabatt), unten die Datenhaltung (Preis pro Nacht). Jede Etage ruft nur
   * die darunter auf, Werte wandern nach oben zurück. Der Bauplan zeigt, welche Etage gerade arbeitet.
   * ===================================================================================================== */
  const DS_PSEUDO = [
    'FUNKTION ladeVilla(name)',
    '  WENN name = "Palmhaus" DANN',
    '    GIB ZURÜCK 42000',
    '  ENDE WENN',
    '  GIB ZURÜCK 35000',
    'ENDE FUNKTION',
    'FUNKTION preisMitRabatt(name, naechte)',
    '  preis <- ladeVilla(name) * naechte',
    '  WENN naechte >= 7 DANN',
    '    preis <- preis - preis DIV 10',
    '  ENDE WENN',
    '  GIB ZURÜCK preis',
    'ENDE FUNKTION',
    'FUNKTION zeigeAngebot(name, naechte)',
    '  AUSGABE name, naechte, "Nächte:", preisMitRabatt(name, naechte) DIV 100, "€"',
    'ENDE FUNKTION',
    'zeigeAngebot("Palmhaus", 7)',
    'zeigeAngebot("Strandvilla", 3)'
  ];
  const DS_JAVA = (name) => [
    'public class ' + name + ' {',
    '    // Etage 1: Datenhaltung',
    '    static int ladeVilla(String name) {  @1',
    '        if (name.equals("Palmhaus")) {  @2',
    '            return 42000;  @3',
    '        }  @4',
    '        return 35000;  @5',
    '    }  @6',
    '',
    '    // Etage 2: Geschäftslogik',
    '    static int preisMitRabatt(String name, int naechte) {  @7',
    '        int preis = ladeVilla(name) * naechte;  @8',
    '        if (naechte >= 7) {  @9',
    '            preis = preis - preis / 10;  @10',
    '        }  @11',
    '        return preis;  @12',
    '    }  @13',
    '',
    '    // Etage 3: Präsentation',
    '    static void zeigeAngebot(String name, int naechte) {  @14',
    '        System.out.println(name + " " + naechte + " Nächte: " + preisMitRabatt(name, naechte) / 100 + " €");  @15',
    '    }  @16',
    '',
    '    public static void main(String[] args) {',
    '        zeigeAngebot("Palmhaus", 7);  @17',
    '        zeigeAngebot("Strandvilla", 3);  @18',
    '    }',
    '}'
  ];
  const DS_PY = [
    '# Etage 1: Datenhaltung',
    'def lade_villa(name):  @1',
    '    if name == "Palmhaus":  @2',
    '        return 42000  @3',
    '    return 35000  @5',
    '',
    '',
    '# Etage 2: Geschäftslogik',
    'def preis_mit_rabatt(name, naechte):  @7',
    '    preis = lade_villa(name) * naechte  @8',
    '    if naechte >= 7:  @9',
    '        preis = preis - preis // 10  @10',
    '    return preis  @12',
    '',
    '',
    '# Etage 3: Präsentation',
    'def zeige_angebot(name, naechte):  @14',
    '    print(name, naechte, "Nächte:", preis_mit_rabatt(name, naechte) // 100, "€")  @15',
    '',
    '',
    'zeige_angebot("Palmhaus", 7)  @17',
    'zeige_angebot("Strandvilla", 3)  @18'
  ];
  const DS_ETAGE = { zeigeAngebot: 'p', preisMitRabatt: 'l', ladeVilla: 'd' };
  const DS_FAELLE = (mitAus) => [
    Object.assign({ name: '7 und 3 Nächte' }, mitAus ? { aus: 'Palmhaus 7 Nächte: 2646 €\nStrandvilla 3 Nächte: 1050 €' } : {}),
    Object.assign({ name: 'Strandvilla 14 Nächte', ersetze: [['"Strandvilla", 3', '"Strandvilla", 14']] }, mitAus ? { aus: 'Palmhaus 7 Nächte: 2646 €\nStrandvilla 14 Nächte: 4410 €' } : {}),
    Object.assign({ name: 'Palmhaus 6 Nächte', ersetze: [['"Palmhaus", 7', '"Palmhaus", 6']] }, mitAus ? { aus: 'Palmhaus 6 Nächte: 2520 €\nStrandvilla 3 Nächte: 1050 €' } : {})
  ];
  function dsBasis() {
    const etage = (id, y, titel, fn, was) => [
      { id, art: 'system', x: 0, y, w: 600, h: 94, gr: 12, text: titel },
      { id: 'f' + id, art: 'box', x: 12, y: y + 26, w: 300, h: 58, gr: 11, text: fn + '\n' + was }
    ];
    const knoten = [].concat(
      etage('p', 0, 'Etage 3 · Präsentation (Oberfläche)', 'zeigeAngebot(name, naechte)', 'zeigt das Angebot, rechnet nichts'),
      etage('l', 104, 'Etage 2 · Geschäftslogik', 'preisMitRabatt(name, naechte)', 'Preis × Nächte, ab 7 Nächten −10 %'),
      etage('d', 208, 'Etage 1 · Datenhaltung', 'ladeVilla(name)', 'liefert den Preis pro Nacht (Cent)')
    );
    const kanten = [
      { id: 'pl', von: 'fp', nach: 'fl', art: 'pfeil', punkte: [[250, 84], [250, 130]] },
      { id: 'lp', von: 'fl', nach: 'fp', art: 'gestrichelt', punkte: [[290, 130], [290, 84]] },
      { id: 'ld', von: 'fl', nach: 'fd', art: 'pfeil', punkte: [[250, 188], [250, 234]] },
      { id: 'dl', von: 'fd', nach: 'fl', art: 'gestrichelt', punkte: [[290, 234], [290, 188]] }
    ];
    return { id: 'tafel', x: 24, y: 54, w: 600, h: 330, titel: 'BAUPLAN · DIE AGENTUR IN DREI ETAGEN', knoten, kanten };
  }
  const dsFn = (sc) => { const m = sc && sc.name && /^(\w+)\(/.exec(sc.name); return m ? m[1] : null; };
  function dsBild(v, ev, i, all, x, gut) {
    const t = dsBasis(), k = (id) => t.knoten.find((n) => n.id === id), e = (id) => t.kanten.find((n) => n.id === id);
    const stapel = ev ? ev.scopes.slice(1) : [], innen = dsFn(stapel[stapel.length - 1]), et = DS_ETAGE[innen];
    // Etagen im Aufrufstapel: lokale Variablen als Zettel daneben
    ['p', 'l', 'd'].forEach((id) => {
      const sc = stapel.find((s) => DS_ETAGE[dsFn(s)] === id);
      const vars = sc ? Object.keys(sc.vars || {}).map((n) => n + ' = ' + fmt(sc.vars[n])).join('\n') : '';
      t.knoten.push({ id: 'v' + id, art: 'notiz', x: 330, y: k(id).y + 26, w: 258, h: 58, gr: 11, text: vars || 'gerade nicht im Einsatz' });
    });
    if (et && ev && !ev.end) {
      k(et).hl = 0.35; k('f' + et).hl = 1;
      const zl = (zeile(x, ev.line + 1, DS_PSEUDO[ev.line] || '') || '').trim();
      const oben = { l: 'p', d: 'l' }[et];
      if (/^GIB ZURÜCK/.test(zl) && oben) e(et + oben).hl = 1; // Wert wandert eine Etage nach oben
      else if (/^Aufruf:/.test(ev.msg || '') && oben) e(oben + et).hl = 1; // Aufruf kommt von oben
    }
    // Die Villa des laufenden Angebots, ihr Schild zeigt die fertige Ausgabe
    const zeilen = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n').filter((l) => l) : [];
    const aktName = (stapel[0] && stapel[0].vars && stapel[0].vars.name) || (zeilen.length ? zeilen[zeilen.length - 1].split(' ')[0] : null);
    const villen = [];
    if (aktName) {
      const fertig = zeilen.filter((l) => l.split(' ')[0] === aktName).pop();
      villen.push({ id: 'v-' + aktName, x: 790, s: 1, name: aktName, typ: aktName === 'Palmhaus' ? 'villa' : 'strandhaus', farbe: aktName === 'Palmhaus' ? '#ff3df0' : '#3df0ff',
        schild: fertig ? [fertig.replace(aktName + ' ', '')] : ['Angebot wird berechnet'], hl: et === 'p' ? 1 : 0, zimmer: 4 });
    }
    const z = { tafel: t, villen, warn: '', ok: '' };
    if (x && x.versuch) ende(z, ev, x, gut);
    return z;
  }
  // Challenge: wohin die Antwort die neue Kurtaxe baut
  function dsVorschau(w) {
    const t = dsBasis();
    const neu = (et, j) => t.knoten.push({ id: 'k' + et + j, art: 'box', x: 330, y: t.knoten.find((n) => n.id === et).y + 26, w: 258, h: 58, gr: 11, text: 'kurtaxe(naechte)\n300 Cent pro Nacht', hl: 1 });
    [['l'], ['p'], ['d'], ['p', 'l', 'd']][w].forEach(neu);
    return { tafel: t, villen: [], warn: '', ok: '' };
  }
  SW.szene({
    welt: 'villa', thema: 'pss-planen',
    titel: 'Die Agentur in drei Etagen',
    kurz: 'Der Bauplan zeigt die Villenagentur als Haus mit **drei Etagen**: oben die **Präsentation**, die das Angebot zeigt, in der Mitte die **Geschäftslogik** mit Preis und Rabatt, unten die **Datenhaltung**, die nur den Preis pro Nacht kennt. Jede Etage ruft nur die darunter auf, die Werte wandern nach oben zurück. Rechts steht die Villa, deren Angebot gerade gerechnet wird.',
    pseudo: DS_PSEUDO.join('\n'),
    faelle: DS_FAELLE(false),
    languages: { java: DS_JAVA('Agentur'), python: DS_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return dsVorschau(x.wahl);
      return dsBild(v, ev, i, all, x);
    },
    hud(v, ev) {
      const sc = ev ? ev.scopes[ev.scopes.length - 1] : null, et = DS_ETAGE[dsFn(sc)];
      return [['Etage', et ? { p: '3 · Präsentation', l: '2 · Logik', d: '1 · Daten' }[et] : 'Hauptprogramm']];
    },
    metapher: 'Die Agentur ist ein **Haus mit Etagen und Treppe**. Oben am Empfang spricht man mit dem Gast, rechnet aber nichts. In der Mitte sitzt die Buchhaltung mit den Regeln. Unten im Archiv liegen die Preislisten. Wer oben etwas braucht, geht eine Treppe runter und fragt, niemand springt am Archiv vorbei an den Empfang.',
    beruf: 'Die **3-Schicht-Architektur** trennt Präsentation, Geschäftslogik und Datenhaltung (Separation of Concerns). Ein neues Design betrifft nur die oberste Schicht, eine neue Datenbank nur die unterste, und alle Regeln stehen an einer Stelle in der Mitte, wo man sie testen kann. Prüfungsfrage: Versandkosten, Rabatte und Sperren gehören in die **Logikschicht**.',
    notizen: {
      1: { bild: 'Etage 1: Daten. Liefert den Preis pro Nacht in Cent, sonst nichts.' },
      7: { bild: 'Etage 2: Logik. Hier stehen die Regeln.' },
      8: { bild: 'Die Logik fragt eine Etage tiefer nach dem Preis.' },
      10: { bild: 'Ab 7 Nächten 10 % Rabatt.' },
      14: { bild: 'Etage 3: Präsentation. Zeigt nur an.', beruf: 'Die Oberfläche rechnet nichts selbst. Sie fragt die Logik und formatiert das Ergebnis (Cent in Euro).' },
      17: { bild: 'Ein Gast fragt nach dem Palmhaus für 7 Nächte.' }
    },
    aufgaben: [
      {
        titel: 'Immer eine Treppe runter',
        text: 'Verbinde die Etagen: Die Logik holt den Preis pro Nacht aus der Datenhaltung, die Präsentation holt den fertigen Preis aus der Logik und zeigt ihn in Euro. Keine Etage wird übersprungen.',
        geruest: DS_PSEUDO.slice(0, 7).concat(['  preis <- ... * naechte'], DS_PSEUDO.slice(8, 14), ['  AUSGABE name, naechte, "Nächte:", ..., "€"'], DS_PSEUDO.slice(15)).join('\n'),
        vorschlaege: [
          ['ladeVilla(name)', 'zeigeAngebot(name, naechte)', 'ladeVilla(naechte)'],
          ['preisMitRabatt(name, naechte) DIV 100', 'ladeVilla(name) DIV 100', 'preisMitRabatt(name, naechte)']
        ],
        faelle: DS_FAELLE(true),
        loesung: DS_PSEUDO.join('\n'),
        java: ohneMarken(DS_JAVA('Etagen')), python: ohneMarken(DS_PY),
        bild(v, ev, i, all, x) { return dsBild(v, ev, i, all, x, 'JEDE ETAGE FRAGT DIE DARUNTER'); },
        hud(v, ev) { const sc = ev ? ev.scopes[ev.scopes.length - 1] : null; return [['läuft gerade', dsFn(sc) || 'Hauptprogramm']]; },
        tipp: 'Nach unten wird gefragt, nach oben wird geliefert. Und die Datenhaltung kennt die Villen nur beim Namen.',
        erklaerung: '`ladeVilla(name)` fragt eine Etage tiefer nach dem Preis pro Nacht. `zeigeAngebot` würde nach **oben** rufen, das ruft wieder die Logik auf, und so weiter ohne Ende. `ladeVilla(naechte)` schickt die Zahl der Nächte, wo ein Name erwartet wird: Das Archiv erkennt das Palmhaus nicht und liefert den falschen Preis. Oben liefert `preisMitRabatt(name, naechte) DIV 100` den fertigen Preis ganzzahlig in Euro. `ladeVilla(name) DIV 100` springt an der Logik vorbei und zeigt einen Nachtpreis ohne Nächte und Rabatt, ohne `DIV 100` stehen Cent auf dem Angebot.'
      },
      {
        titel: 'Das Archiv liefert Zahlen',
        text: 'Ergänze die Datenhaltung: Das Palmhaus kostet 420 € pro Nacht, jede andere Villa 350 €. Das Archiv liefert rohe Zahlen in Cent, gerechnet und formatiert wird weiter oben.',
        geruest: DS_PSEUDO.slice(0, 1).concat(['  WENN ... DANN'], DS_PSEUDO.slice(2, 4), ['  GIB ZURÜCK ...'], DS_PSEUDO.slice(5)).join('\n'),
        vorschlaege: [
          ['name = "Palmhaus"', 'name = Palmhaus', 'name = "Strandvilla"'],
          ['35000', '"35000 Cent"', '350']
        ],
        faelle: DS_FAELLE(true),
        loesung: DS_PSEUDO.join('\n'),
        java: ohneMarken(DS_JAVA('Archiv')), python: ohneMarken(DS_PY),
        bild(v, ev, i, all, x) { return dsBild(v, ev, i, all, x, 'DAS ARCHIV LIEFERT CENT'); },
        hud(v, ev) { const sc = ev ? ev.scopes[ev.scopes.length - 1] : null; return [['läuft gerade', dsFn(sc) || 'Hauptprogramm']]; },
        tipp: 'Ein Name ist ein Text und steht in Anführungszeichen. Die Etagen darüber rechnen mit dem Preis, also muss er eine Zahl in Cent sein.',
        erklaerung: '`name = "Palmhaus"` vergleicht mit dem Text. Ohne Anführungszeichen sucht der Computer eine Variable `Palmhaus`, die es nicht gibt. `"Strandvilla"` vertauscht die Preise. `35000` sind 350 € in Cent. `"35000 Cent"` ist ein fertiger Text, mit dem die Logik nicht rechnen kann, und `350` sind 3,50 €.'
      }
    ],
    falle: 'Eine Abkürzung von oben direkt ins Archiv (Präsentation ruft Datenhaltung) spart heute eine Zeile und umgeht morgen jede Regel der Logik: Rabatte fehlen, und niemand merkt es, bis ein Gast falsch bezahlt.',
    challenge: {
      typ: 'wahl',
      frage: 'Neu: 3 € Kurtaxe pro Nacht kommen auf jedes Angebot. In welche Etage gehört die Berechnung? Beim Auswählen zeigt der Bauplan, wo die Antwort sie einbaut.',
      optionen: [
        { t: 'Etage 2, Geschäftslogik', ok: true, warum: 'Die Kurtaxe ist eine Regel, wie der Rabatt. Regeln stehen an einer Stelle in der Logik und lassen sich dort testen.' },
        { t: 'Etage 3, Präsentation', warum: 'Dann rechnet die Oberfläche. Eine zweite Oberfläche (App) müsste die Regel kopieren.' },
        { t: 'Etage 1, Datenhaltung', warum: 'Die Datenhaltung speichert und liefert Daten. Eine Rechenregel mit Nächten gehört nicht ins Archiv.' },
        { t: 'In alle drei Etagen, damit jede Bescheid weiß', warum: 'Drei Kopien derselben Regel laufen irgendwann auseinander. Eine Regel, eine Stelle.' }
      ],
      erklaerung: 'Präsentation zeigt, Logik entscheidet und rechnet, Datenhaltung speichert. Neue Regeln wie Kurtaxe, Rabatt oder Versand landen in der Logikschicht.'
    }
  });

  /* =====================================================================================================
   * Küstenflug · KISS und benannte Konstanten: Die Tankrechnung mit Namen statt magischer Zahlen. Das Klemmbrett zeigt die
   * Konstanten, die Formel mit Namen und Werten, daneben dieselbe Formel ohne Namen, und die Tankanzeige.
   * ===================================================================================================== */
  const KS_PSEUDO = (verbrauch, tank) => [
    'RESERVE_MIN <- 45',
    'VERBRAUCH_PRO_MIN <- ' + verbrauch,
    'TANK_MAX <- ' + tank,
    'flugzeit <- 110',
    'kerosin <- (flugzeit + RESERVE_MIN) * VERBRAUCH_PRO_MIN',
    'WENN kerosin <= TANK_MAX DANN',
    '  AUSGABE "Tanken:", kerosin, "kg, nonstop"',
    'SONST',
    '  AUSGABE "Bedarf:", kerosin, "kg, Zwischenlandung"',
    'ENDE WENN'
  ];
  const KS_JAVA = (name, verbrauch, tank) => [
    'public class ' + name + ' {',
    '    static final int RESERVE_MIN = 45;  @1',
    '    static final int VERBRAUCH_PRO_MIN = ' + verbrauch + ';  @2',
    '    static final int TANK_MAX = ' + tank + ';  @3',
    '',
    '    public static void main(String[] args) {',
    '        int flugzeit = 110;  @4',
    '        int kerosin = (flugzeit + RESERVE_MIN) * VERBRAUCH_PRO_MIN;  @5',
    '        if (kerosin <= TANK_MAX) {  @6',
    '            System.out.println("Tanken: " + kerosin + " kg, nonstop");  @7',
    '        } else {  @8',
    '            System.out.println("Bedarf: " + kerosin + " kg, Zwischenlandung");  @9',
    '        }  @10',
    '    }',
    '}'
  ];
  const KS_PY = (verbrauch, tank) => [
    'RESERVE_MIN = 45  @1',
    'VERBRAUCH_PRO_MIN = ' + verbrauch + '  @2',
    'TANK_MAX = ' + tank + '  @3',
    'flugzeit = 110  @4',
    'kerosin = (flugzeit + RESERVE_MIN) * VERBRAUCH_PRO_MIN  @5',
    'if kerosin <= TANK_MAX:  @6',
    '    print("Tanken:", kerosin, "kg, nonstop")  @7',
    'else:  @8',
    '    print("Bedarf:", kerosin, "kg, Zwischenlandung")  @9'
  ];
  const KS_KONST = [['RESERVE_MIN', 'Minuten Reserve'], ['VERBRAUCH_PRO_MIN', 'kg Kerosin pro Minute'], ['TANK_MAX', 'kg passen in den Tank']];
  const ksKonst = (t, v) => t.replace(/\b[A-Z][A-Z_]{2,}\b/g, (n) => (v && typeof v[n] === 'number' ? String(v[n]) : n));
  function ksBasis(v, src) {
    const knoten = [{ id: 'konst', art: 'system', x: 0, y: 0, w: 504, h: 96, gr: 12, text: 'Konstanten: Name statt Zahl, an einer Stelle' }];
    KS_KONST.forEach(([n, was], j) => knoten.push({ id: 'k' + j, art: 'box', x: 10 + j * 164, y: 26, w: 156, h: 62, gr: 10,
      text: n + '\n= ' + (v && v[n] !== undefined ? fmt(v[n]) : '–') + '\n' + was, hl: src && new RegExp('\\b' + n + '\\b').test(src) ? 1 : 0 }));
    return { id: 'tafel', x: 436, y: 90, w: 504, h: 336, titel: 'KLEMMBRETT · TANKRECHNUNG', knoten, kanten: [] };
  }
  function ksBild(v, ev, i, all, x, gut, code) {
    const n = ev ? ev.line + 1 : 0, src = ev && !ev.end ? (zeile(x, n, (code[n - 1] || '').trim()) || '') : '';
    const t = ksBasis(v, src), q = (k) => zeile(x, k, code[k - 1].trim());
    const formel = q(5), bed = q(6).replace(/^WENN\s+/, '').replace(/\s+DANN$/, '');
    const rechnung = formel.replace(/^\w+\s*<-\s*/, '');
    const hatK = v && typeof v.kerosin === 'number';
    t.knoten.push({ id: 'formel', art: 'box', x: 0, y: 106, w: 504, h: 56, gr: 11, hl: n === 5 ? 1 : 0,
      text: formel + (hatK ? '\n= ' + ksKonst(rechnung.replace(/\bflugzeit\b/g, fmt(v.flugzeit)), v) + ' = ' + v.kerosin + ' kg' : '') });
    t.knoten.push({ id: 'magisch', art: 'notiz', x: 0, y: 172, w: 504, h: 60, gr: 11,
      text: 'Ohne Namen stünde dort:\n' + ksKonst(rechnung, v) + '   und   ' + ksKonst(bed, v) + '\nWas ist welche Zahl? Und wo steht sie noch?' });
    const max = v && typeof v.TANK_MAX === 'number' && v.TANK_MAX > 0 ? v.TANK_MAX : 0;
    t.knoten.push({ id: 'tank', art: 'box', x: 0, y: 242, w: 504, h: 30, gr: 11, hl: n === 6 ? 1 : 0,
      text: hatK && max ? 'Tank: ' + v.kerosin + ' von ' + max + ' kg' + (v.kerosin > max ? ', passt nicht' : '') : 'Tank: noch nicht berechnet' });
    if (hatK && max) t.knoten.push({ id: 'balken', art: 'balken', x: 0, y: 280, w: Math.max(6, Math.round(504 * Math.min(1, v.kerosin / max))), h: 10 });
    const aus = (ev && ev.out) || '';
    const p = { phase: 'start', x: 0.05, alt: 0, gear: 1, schub: 0.2, pitch: 0, skala: { max: 2000, einheit: 'm' }, label: '', warn: '', ok: '', tafel: t };
    if (/nonstop/.test(aus)) Object.assign(p, { phase: 'flug', x: 0.3, alt: 0.55, gear: 0, schub: 0.9, pitch: 8, label: 'NONSTOP' });
    else if (/Zwischenlandung/.test(aus)) Object.assign(p, { phase: 'flug', x: 0.3, alt: 0.3, gear: 0, schub: 0.8, pitch: 6, label: 'ZWISCHENSTOPP' });
    else if (hatK) p.label = 'BETANKUNG';
    if (x && x.versuch) ende(p, ev, x, gut);
    return p;
  }
  // Challenge: die Fassung der Formel, die die Antwort für KISS hält
  function ksVorschau(w) {
    const t = ksBasis(null, '');
    const fassung = [
      'kerosin <- (flugzeit + RESERVE_MIN) * VERBRAUCH_PRO_MIN',
      'WENN flugzeit < 60 DANN kerosin <- 4200\nSONST WENN flugzeit < 120 DANN kerosin <- 6600\nSONST WENN ... usw., ein Zweig je Flugzeitband',
      'kerosin <- (flugzeit + 45) * 40',
      'kerosin <- flugzeit * VERBRAUCH_PRO_MIN + RESERVE_MIN\n  * VERBRAUCH_PRO_MIN + 0 * TANK_MAX'
    ][w];
    t.knoten.push({ id: 'formel', art: 'box', x: 0, y: 106, w: 504, h: 76, gr: 11, hl: 1, text: 'Fassung laut Antwort:\n' + fassung });
    return { phase: 'start', x: 0.05, alt: 0, gear: 1, schub: 0.2, warn: '', ok: '', tafel: t };
  }
  const KS_MAIN = KS_PSEUDO(40, 9000), KS_NEU = KS_PSEUDO(50, 12000);
  const KS_F = (aus) => [
    { name: '110 Minuten', aus: aus[0] },
    { name: '180 Minuten', ersetze: [['110', '180']], aus: aus[1] },
    { name: '200 Minuten', ersetze: [['110', '200']], aus: aus[2] }
  ];
  SW.szene({
    welt: 'plane', thema: 'pss-planen',
    titel: 'Tankrechnung nach KISS',
    kurz: 'Wie viel Kerosin braucht der Flug? Der Bordcomputer rechnet mit **benannten Konstanten**: `RESERVE_MIN`, `VERBRAUCH_PRO_MIN` und `TANK_MAX` stehen einmal oben, die Formel nutzt nur ihre Namen. Das Klemmbrett zeigt daneben, wie dieselbe Rechnung mit **magischen Zahlen** aussähe. **KISS** heißt: die einfachste klare Lösung, eine Formel statt einer Tabelle von Sonderfällen.',
    pseudo: KS_MAIN.join('\n'),
    faelle: KS_F([]).map((f) => ({ name: f.name, ersetze: f.ersetze })),
    languages: { java: KS_JAVA('Tankrechnung', 40, 9000), python: KS_PY(40, 9000) },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return ksVorschau(x.wahl);
      return ksBild(v, ev, i, all, x, null, KS_MAIN);
    },
    hud(v) { return [['Flugzeit', v && v.flugzeit !== undefined ? v.flugzeit + ' min' : '–'], ['Kerosin', v && v.kerosin !== undefined ? v.kerosin + ' kg' : '–']]; },
    metapher: 'Eine magische Zahl ist ein **Zettel ohne Beschriftung** im Cockpit: „45“. Reserve? Grad? Knoten? Eine benannte Konstante ist das **beschriftete Instrument**. Und wenn die Vorschrift die Reserve ändert, wird genau ein Instrument neu eingestellt, nicht jeder Zettel gesucht.',
    beruf: '**Benannte Konstanten** schreibt man per Konvention GROSS (Java: `static final`, Python: GROSS als Absprache). Sie machen Code lesbar und änderbar an einer Stelle. **KISS** (Keep it simple, stupid) heißt nicht „möglichst kurz“: Eine kurze Formel mit nackten Zahlen ist kurz, aber nicht klar. Dazu gehören **Coding Conventions**: Ein Begriff hat überall denselben Namen.',
    notizen: {
      1: { bild: 'Die Reserve steht genau einmal im Programm.', beruf: 'GROSS geschrieben heißt: Dieser Wert ändert sich während des Laufs nicht.' },
      3: { bild: 'Mehr passt nicht in den Tank.' },
      5: { bild: 'Eine Formel mit Namen: Flugzeit plus Reserve, mal Verbrauch.' },
      6: { bild: 'Passt das Kerosin in den Tank?' },
      9: { bild: 'Zu viel für einen Tank: unterwegs nachtanken.' }
    },
    aufgaben: [
      {
        titel: 'Die neue Reserve',
        text: 'Die Vorschrift hat die Reserve von 30 auf 45 Minuten erhöht, geändert in Zeile 1. Ergänze Formel und Prüfung so, dass jede Änderung oben sofort überall gilt. Ein voller Tank zählt noch als passend.',
        geruest: KS_MAIN.slice(0, 4).concat(['kerosin <- ...', 'WENN ... DANN'], KS_MAIN.slice(6)).join('\n'),
        vorschlaege: [
          ['(flugzeit + RESERVE_MIN) * VERBRAUCH_PRO_MIN', 'flugzeit + RESERVE_MIN * VERBRAUCH_PRO_MIN', '(flugzeit + 30) * VERBRAUCH_PRO_MIN'],
          ['kerosin <= TANK_MAX', 'kerosin < TANK_MAX', 'kerosin >= TANK_MAX']
        ],
        faelle: KS_F(['Tanken: 6200 kg, nonstop', 'Tanken: 9000 kg, nonstop', 'Bedarf: 9800 kg, Zwischenlandung']),
        loesung: KS_MAIN.join('\n'),
        java: ohneMarken(KS_JAVA('Reserve', 40, 9000)), python: ohneMarken(KS_PY(40, 9000)),
        bild(v, ev, i, all, x) { return ksBild(v, ev, i, all, x, 'NEUE RESERVE ÜBERALL', KS_MAIN); },
        hud(v) { return [['kerosin', fmt(v && v.kerosin)]]; },
        tipp: 'In der Formel steht keine einzige nackte Zahl. Punkt vor Strich gilt auch hier. Und „passt noch“ schließt den vollen Tank ein.',
        erklaerung: '`(flugzeit + RESERVE_MIN) * VERBRAUCH_PRO_MIN` nutzt nur Namen und rechnet die Reserve mit. `flugzeit + RESERVE_MIN * VERBRAUCH_PRO_MIN` multipliziert nur die Reserve. `(flugzeit + 30)` ist die **magische Zahl**, die beim Ändern vergessen wurde: Oben steht 45, gerechnet wird mit 30. `kerosin <= TANK_MAX` lässt einen genau vollen Tank zu, `<` nicht, und `>=` dreht die Entscheidung um.'
      },
      {
        titel: 'Neue Maschine, zwei Zeilen',
        text: 'Die Airline stellt auf eine größere Maschine um: 50 kg Kerosin pro Minute, 12 Tonnen (12000 kg) Tank. Ändere nur die Konstanten, die Formel bleibt, wie sie ist.',
        geruest: KS_NEU.slice(0, 1).concat(['VERBRAUCH_PRO_MIN <- ...', 'TANK_MAX <- ...'], KS_NEU.slice(3)).join('\n'),
        vorschlaege: [
          ['50', '40', '50 * 60'],
          ['12000', '9000', '12']
        ],
        faelle: [
          { name: '110 Minuten', aus: 'Tanken: 7750 kg, nonstop' },
          { name: '195 Minuten', ersetze: [['110', '195']], aus: 'Tanken: 12000 kg, nonstop' },
          { name: '200 Minuten', ersetze: [['110', '200']], aus: 'Bedarf: 12250 kg, Zwischenlandung' }
        ],
        loesung: KS_NEU.join('\n'),
        java: ohneMarken(KS_JAVA('NeueMaschine', 50, 12000)), python: ohneMarken(KS_PY(50, 12000)),
        bild(v, ev, i, all, x) { return ksBild(v, ev, i, all, x, 'ZWEI ZEILEN, NEUE MASCHINE', KS_NEU); },
        hud(v) { return [['kerosin', fmt(v && v.kerosin)]]; },
        tipp: 'Der Verbrauch gilt pro Minute, der Tank wird in Kilogramm gerechnet.',
        erklaerung: '`50` ist der neue Verbrauch pro Minute, `40` der alte. `50 * 60` wäre der Verbrauch pro Stunde. `12000` sind die 12 Tonnen in Kilogramm, `9000` der alte Tank, `12` die Tonnen ohne Umrechnung. Weil die Formel nur Namen benutzt, reichen genau zwei geänderte Zeilen.'
      }
    ],
    falle: 'KISS heißt nicht „so kurz wie möglich“. `(flugzeit + 45) * 40` ist kürzer als die Fassung mit Namen, aber niemand sieht, was 45 und 40 bedeuten, und bei der nächsten Änderung bleibt eine Kopie stehen.',
    challenge: {
      typ: 'wahl',
      frage: 'Welche Fassung der Kerosinformel folgt KISS und den Coding Conventions? Beim Auswählen steht die Fassung auf dem Klemmbrett.',
      optionen: [
        { t: 'Eine Formel mit benannten Konstanten', ok: true, warum: 'Einfach, lesbar, an einer Stelle änderbar.' },
        { t: 'Eine Kette von WENN-Zweigen mit festen Werten je Flugzeitband', warum: 'Viele Sonderfälle statt einer Regel. Jede neue Flugzeit braucht einen neuen Zweig.' },
        { t: 'Die kürzeste Formel mit den Zahlen direkt im Code', warum: 'Kurz ist nicht klar: Magische Zahlen verraten nicht, was sie bedeuten, und werden beim Ändern vergessen.' },
        { t: 'Eine Formel, die zur Sicherheit alle Konstanten verwendet, auch wenn sie nichts beitragen', warum: 'Unnötige Teile machen Code schwerer zu lesen. KISS lässt weg, was nichts tut.' }
      ],
      erklaerung: 'KISS: die einfachste klare Lösung. Benannte Konstanten machen sie lesbar und an einer Stelle änderbar. Sonderfall-Ketten, nackte Zahlen und Ballast sind das Gegenteil.'
    }
  });

  /* =====================================================================================================
   * IT-Fabrik · Anwendungsfalldiagramm: Jeder Anwendungsfall ist eine Funktion. «include» wird immer aufgerufen,
   * «extend» nur unter seiner Bedingung. Das Oval des Falls, der gerade läuft, leuchtet, dazu der Akteur, der ihn auslöst.
   * ===================================================================================================== */
  const UC_KOPF = [
    'FUNKTION artikelSuchen(begriff)',
    '  AUSGABE "Suche:", begriff',
    'ENDE FUNKTION',
    'FUNKTION anmeldestatusPruefen(kunde)',
    '  AUSGABE "Status geprüft:", kunde',
    'ENDE FUNKTION',
    'FUNKTION rabattcodeEinloesen(code)',
    '  AUSGABE "Rabattcode", code, "eingelöst"',
    'ENDE FUNKTION'
  ];
  const UC_PSEUDO = UC_KOPF.concat([
    'FUNKTION bestellungAufgeben(kunde, code)',
    '  anmeldestatusPruefen(kunde)',
    '  WENN LÄNGE(code) > 0 DANN',
    '    rabattcodeEinloesen(code)',
    '  ENDE WENN',
    '  AUSGABE "Bestellung von", kunde, "aufgegeben"',
    'ENDE FUNKTION',
    'artikelSuchen("Maus")',
    'bestellungAufgeben("Kim", "NEON10")',
    'bestellungAufgeben("Ali", "")'
  ]);
  const UC_G_PSEUDO = UC_KOPF.concat([
    'FUNKTION geschenkVerpacken(kunde)',
    '  AUSGABE "Geschenkverpackung für", kunde',
    'ENDE FUNKTION',
    'FUNKTION bestellungAufgeben(kunde, code, geschenk)',
    '  anmeldestatusPruefen(kunde)',
    '  WENN LÄNGE(code) > 0 DANN',
    '    rabattcodeEinloesen(code)',
    '  ENDE WENN',
    '  WENN geschenk = "ja" DANN',
    '    geschenkVerpacken(kunde)',
    '  ENDE WENN',
    '  AUSGABE "Bestellung von", kunde, "aufgegeben"',
    'ENDE FUNKTION',
    'artikelSuchen("Maus")',
    'bestellungAufgeben("Kim", "NEON10", "nein")',
    'bestellungAufgeben("Ali", "", "ja")'
  ]);
  const UC_JAVA_KOPF = (name) => [
    'public class ' + name + ' {',
    '    static void artikelSuchen(String begriff) {  @1',
    '        System.out.println("Suche: " + begriff);  @2',
    '    }  @3',
    '',
    '    static void anmeldestatusPruefen(String kunde) {  @4',
    '        System.out.println("Status geprüft: " + kunde);  @5',
    '    }  @6',
    '',
    '    static void rabattcodeEinloesen(String code) {  @7',
    '        System.out.println("Rabattcode " + code + " eingelöst");  @8',
    '    }  @9',
    ''
  ];
  const UC_JAVA = (name) => UC_JAVA_KOPF(name).concat([
    '    static void bestellungAufgeben(String kunde, String code) {  @10',
    '        anmeldestatusPruefen(kunde);  @11',
    '        if (code.length() > 0) {  @12',
    '            rabattcodeEinloesen(code);  @13',
    '        }  @14',
    '        System.out.println("Bestellung von " + kunde + " aufgegeben");  @15',
    '    }  @16',
    '',
    '    public static void main(String[] args) {',
    '        artikelSuchen("Maus");  @17',
    '        bestellungAufgeben("Kim", "NEON10");  @18',
    '        bestellungAufgeben("Ali", "");  @19',
    '    }',
    '}'
  ]);
  const UC_G_JAVA = (name) => ohneMarken(UC_JAVA_KOPF(name)).concat([
    '    static void geschenkVerpacken(String kunde) {',
    '        System.out.println("Geschenkverpackung für " + kunde);',
    '    }',
    '',
    '    static void bestellungAufgeben(String kunde, String code, String geschenk) {',
    '        anmeldestatusPruefen(kunde);',
    '        if (code.length() > 0) {',
    '            rabattcodeEinloesen(code);',
    '        }',
    '        if (geschenk.equals("ja")) {',
    '            geschenkVerpacken(kunde);',
    '        }',
    '        System.out.println("Bestellung von " + kunde + " aufgegeben");',
    '    }',
    '',
    '    public static void main(String[] args) {',
    '        artikelSuchen("Maus");',
    '        bestellungAufgeben("Kim", "NEON10", "nein");',
    '        bestellungAufgeben("Ali", "", "ja");',
    '    }',
    '}'
  ]);
  const UC_PY_KOPF = [
    'def artikel_suchen(begriff):  @1',
    '    print("Suche:", begriff)  @2',
    '',
    '',
    'def anmeldestatus_pruefen(kunde):  @4',
    '    print("Status geprüft:", kunde)  @5',
    '',
    '',
    'def rabattcode_einloesen(code):  @7',
    '    print("Rabattcode", code, "eingelöst")  @8',
    '',
    ''
  ];
  const UC_PY = UC_PY_KOPF.concat([
    'def bestellung_aufgeben(kunde, code):  @10',
    '    anmeldestatus_pruefen(kunde)  @11',
    '    if len(code) > 0:  @12',
    '        rabattcode_einloesen(code)  @13',
    '    print("Bestellung von", kunde, "aufgegeben")  @15',
    '',
    '',
    'artikel_suchen("Maus")  @17',
    'bestellung_aufgeben("Kim", "NEON10")  @18',
    'bestellung_aufgeben("Ali", "")  @19'
  ]);
  const UC_G_PY = ohneMarken(UC_PY_KOPF).concat([
    'def geschenk_verpacken(kunde):',
    '    print("Geschenkverpackung für", kunde)',
    '',
    '',
    'def bestellung_aufgeben(kunde, code, geschenk):',
    '    anmeldestatus_pruefen(kunde)',
    '    if len(code) > 0:',
    '        rabattcode_einloesen(code)',
    '    if geschenk == "ja":',
    '        geschenk_verpacken(kunde)',
    '    print("Bestellung von", kunde, "aufgegeben")',
    '',
    '',
    'artikel_suchen("Maus")',
    'bestellung_aufgeben("Kim", "NEON10", "nein")',
    'bestellung_aufgeben("Ali", "", "ja")'
  ]);
  const UC_FALL = { artikelSuchen: 'suchen', bestellungAufgeben: 'bestellen', anmeldestatusPruefen: 'status', rabattcodeEinloesen: 'rabatt', geschenkVerpacken: 'geschenk' };
  function ucBasis(mitGeschenk) {
    const knoten = [
      { id: 'sys', art: 'system', x: 140, y: 4, w: 560, h: 268, gr: 12, text: 'Onlineshop' },
      { id: 'gast', art: 'akteur', x: 30, y: 14, w: 50, h: 84, gr: 12, text: 'Gast' },
      { id: 'kunde', art: 'akteur', x: 30, y: 150, w: 50, h: 84, gr: 12, text: 'Kunde' },
      { id: 'suchen', art: 'oval', x: 180, y: 28, w: 210, h: 44, gr: 12, text: 'Artikel suchen' },
      { id: 'bestellen', art: 'oval', x: 180, y: 128, w: 210, h: 44, gr: 12, text: 'Bestellung aufgeben' },
      { id: 'status', art: 'oval', x: 460, y: 28, w: 220, h: 44, gr: 12, text: 'Anmeldestatus prüfen' },
      { id: 'rabatt', art: 'oval', x: 180, y: 220, w: 210, h: 44, gr: 12, text: 'Rabattcode einlösen' },
      { id: 'bed', art: 'notiz', x: 460, y: 112, w: 220, h: mitGeschenk ? 62 : 46, gr: 11, text: 'Bedingung «extend»:\nRabatt: Code vorhanden' + (mitGeschenk ? '\nGeschenk: gewünscht' : '') }
    ];
    const kanten = [
      { id: 'gen', von: 'kunde', nach: 'gast', art: 'erbt' },
      { id: 'a1', von: 'gast', nach: 'suchen', art: 'linie' },
      { id: 'a2', von: 'kunde', nach: 'bestellen', art: 'linie' },
      { id: 'inc', von: 'bestellen', nach: 'status', art: 'gestrichelt', text: '«include»', gr: 11, dy: -8 },
      { id: 'ext', von: 'rabatt', nach: 'bestellen', art: 'gestrichelt', text: '«extend»', gr: 11, dx: 44 }
    ];
    if (mitGeschenk) {
      knoten.push({ id: 'geschenk', art: 'oval', x: 460, y: 220, w: 220, h: 44, gr: 12, text: 'Geschenk verpacken' });
      kanten.push({ id: 'ext2', von: 'geschenk', nach: 'bestellen', art: 'gestrichelt', text: '«extend»', gr: 11, dy: 10 });
    }
    return { id: 'tafel', x: 16, y: 34, w: 928, h: 302, titel: 'LEITSTAND · ANWENDUNGSFÄLLE ONLINESHOP', knoten, kanten };
  }
  const ucFn = (sc) => { const m = sc && sc.name && /^(\w+)\(/.exec(sc.name); return m ? m[1] : null; };
  function ucBild(v, ev, i, all, x, gut, mitGeschenk) {
    const t = ucBasis(mitGeschenk), k = (id) => t.knoten.find((n) => n.id === id), e = (id) => t.kanten.find((n) => n.id === id);
    const stapel = ev && !ev.end ? ev.scopes.slice(1).map(ucFn) : [], innen = stapel[stapel.length - 1];
    const fall = UC_FALL[innen];
    if (fall) k(fall).hl = 1;
    if (stapel[0] === 'artikelSuchen') { k('gast').hl = 1; e('a1').hl = 1; }
    if (stapel[0] === 'bestellungAufgeben') { k('kunde').hl = 1; e('a2').hl = 1; }
    if (innen === 'anmeldestatusPruefen') e('inc').hl = 1;
    if (innen === 'rabattcodeEinloesen') { e('ext').hl = 1; k('bed').hl = 1; }
    if (innen === 'geschenkVerpacken') { e('ext2').hl = 1; k('bed').hl = 1; }
    // Die Prüfung der Bedingung selbst: im Basisfall, an der WENN-Zeile
    if (innen === 'bestellungAufgeben' && /Ergebnis: (WAHR|FALSCH)/.test(ev.msg || '')) k('bed').hl = 1;
    t.knoten.push(Object.assign(ausNotiz(ev, { x: 716, y: 8, w: 204, h: 262 }, 12), { gr: 10 }));
    const z = { teile: [], stationen: [], ablagen: [], laeuft: 0, bannerY: 346, warn: '', ok: '', tafel: t };
    if (x && x.versuch) ende(z, ev, x, gut);
    return z;
  }
  // Challenge: die Pfeilrichtungen von «include» und «extend», wie die Antwort sie zeichnet
  function ucVorschau(w) {
    const t = ucBasis(false), e = (id) => t.kanten.find((n) => n.id === id);
    const [inc, ext] = [[['bestellen', 'status'], ['rabatt', 'bestellen']], [['bestellen', 'status'], ['bestellen', 'rabatt']],
      [['status', 'bestellen'], ['rabatt', 'bestellen']], [['status', 'bestellen'], ['bestellen', 'rabatt']]][w];
    Object.assign(e('inc'), { von: inc[0], nach: inc[1], hl: 1 });
    Object.assign(e('ext'), { von: ext[0], nach: ext[1], hl: 1 });
    t.knoten.push({ id: 'claim', art: 'text', x: 716, y: 8, w: 204, h: 60, gr: 11, farbe: 'leise', text: 'Pfeile so, wie die\nAntwort sie zeichnet.' });
    return { teile: [], stationen: [], ablagen: [], laeuft: 0, bannerY: 346, warn: '', ok: '', tafel: t };
  }
  const UC_A = (zl) => zl.join('\n');
  SW.szene({
    welt: 'factory', thema: 'pss-usecase',
    titel: 'Anwendungsfälle am Leitstand',
    kurz: 'Am Leitstand hängt das **Anwendungsfalldiagramm** des Onlineshops: Akteure außen, Anwendungsfälle als Ovale in der **Systemgrenze**. Der Kunde ist ein Gast mit Extras (**Generalisierung**). **«include»** läuft immer mit, **«extend»** nur unter seiner Bedingung. Im Code ist jeder Anwendungsfall eine Funktion, und die Tafel zeigt, welcher gerade läuft.',
    pseudo: UC_A(UC_PSEUDO),
    faelle: [
      { name: 'Kim mit Code, Ali ohne' },
      { name: 'Ali auch mit Code', ersetze: [['"Ali", ""', '"Ali", "SOMMER5"']] },
      { name: 'Beide ohne Code', ersetze: [['"Kim", "NEON10"', '"Kim", ""']] }
    ],
    languages: { java: UC_JAVA('Onlineshop'), python: UC_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return ucVorschau(x.wahl);
      return ucBild(v, ev, i, all, x, null, false);
    },
    hud(v, ev) { const sc = ev ? ev.scopes[ev.scopes.length - 1] : null; return [['Anwendungsfall', ucFn(sc) || '–']]; },
    metapher: 'Das Diagramm ist die **Speisekarte** des Shops: Sie zeigt, was man bestellen kann und wer bestellen darf, aber nicht, in welcher Reihenfolge in der Küche gekocht wird. «include» ist die Beilage, die immer dabei ist. «extend» ist das Extra, das nur kommt, wenn man es ausdrücklich will.',
    beruf: 'Prüfungsregeln: Akteure stehen **außerhalb** der Systemgrenze, Anwendungsfälle heißen **Substantiv + Verb**. «include» zeigt **vom Basisfall zum Pflichtfall**, «extend» **vom Zusatz zurück zum Basisfall**, die Bedingung steht in einer Notiz. Und das Diagramm zeigt **keine Reihenfolge**: Abläufe gehören ins Aktivitätsdiagramm.',
    notizen: {
      1: { bild: 'Anwendungsfall „Artikel suchen“: Das darf schon der Gast.' },
      4: { bild: 'Pflichtfall: läuft bei jeder Bestellung mit («include»).' },
      7: { bild: 'Zusatzfall: nur, wenn ein Code da ist («extend»).' },
      10: { bild: 'Basisfall „Bestellung aufgeben“: nur für Kunden.' },
      11: { bild: '«include»: ohne Bedingung, immer.' },
      12: { bild: 'Die Bedingung aus der Notiz am «extend».' },
      18: { bild: 'Der Kunde Kim bestellt mit Rabattcode.' }
    },
    aufgaben: [
      {
        titel: 'Immer oder nur mit Code',
        text: 'Setze die beiden Beziehungen des Basisfalls um: Die Statusprüfung gehört als «include» zu jeder Bestellung, den Rabattcode gibt es als «extend» nur, wenn einer angegeben wurde.',
        geruest: UC_A(UC_PSEUDO.slice(0, 10).concat(['  ...', '  WENN ... DANN'], UC_PSEUDO.slice(12))),
        vorschlaege: [
          ['anmeldestatusPruefen(kunde)', 'rabattcodeEinloesen(code)', 'anmeldestatusPruefen(code)'],
          ['LÄNGE(code) > 0', 'LÄNGE(code) = 0', 'LÄNGE(kunde) > 0']
        ],
        faelle: [
          { name: 'Kim mit Code, Ali ohne', aus: 'Suche: Maus\nStatus geprüft: Kim\nRabattcode NEON10 eingelöst\nBestellung von Kim aufgegeben\nStatus geprüft: Ali\nBestellung von Ali aufgegeben' },
          { name: 'Ali auch mit Code', ersetze: [['"Ali", ""', '"Ali", "SOMMER5"']], aus: 'Suche: Maus\nStatus geprüft: Kim\nRabattcode NEON10 eingelöst\nBestellung von Kim aufgegeben\nStatus geprüft: Ali\nRabattcode SOMMER5 eingelöst\nBestellung von Ali aufgegeben' },
          { name: 'Beide ohne Code', ersetze: [['"Kim", "NEON10"', '"Kim", ""']], aus: 'Suche: Maus\nStatus geprüft: Kim\nBestellung von Kim aufgegeben\nStatus geprüft: Ali\nBestellung von Ali aufgegeben' }
        ],
        loesung: UC_A(UC_PSEUDO),
        java: ohneMarken(UC_JAVA('IncludeExtend')), python: ohneMarken(UC_PY),
        bild(v, ev, i, all, x) { return ucBild(v, ev, i, all, x, 'INCLUDE IMMER, EXTEND MIT CODE', false); },
        hud(v, ev) { const sc = ev ? ev.scopes[ev.scopes.length - 1] : null; return [['Anwendungsfall', ucFn(sc) || '–']]; },
        tipp: 'Der Pflichtfall bekommt den Kunden, ohne jede Bedingung. Das Extra hängt nur am Code.',
        erklaerung: '`anmeldestatusPruefen(kunde)` ist das «include»: Es läuft bei jeder Bestellung, ohne Bedingung. `rabattcodeEinloesen(code)` an dieser Stelle macht das Extra zur Pflicht, `anmeldestatusPruefen(code)` prüft den Code statt des Kunden. `LÄNGE(code) > 0` ist die Bedingung des «extend». `= 0` löst den Code genau dann ein, wenn keiner da ist, und `LÄNGE(kunde) > 0` ist immer wahr, damit wäre das Extra wieder Pflicht.'
      },
      {
        titel: 'Ein zweites Extra',
        text: 'Neuer Zusatzfall: „Geschenk verpacken“ erweitert die Bestellung, aber nur, wenn der Kunde es wünscht („ja“). Ergänze Bedingung und Aufruf, der Rabattcode bleibt, wie er ist.',
        geruest: UC_A(UC_G_PSEUDO.slice(0, 17).concat(['  WENN ... DANN', '    ...'], UC_G_PSEUDO.slice(19))),
        vorschlaege: [
          ['geschenk = "ja"', 'LÄNGE(geschenk) > 0', 'LÄNGE(code) = 0'],
          ['geschenkVerpacken(kunde)', 'geschenkVerpacken(code)', 'rabattcodeEinloesen(code)']
        ],
        faelle: [
          { name: 'Ali will Geschenk', aus: 'Suche: Maus\nStatus geprüft: Kim\nRabattcode NEON10 eingelöst\nBestellung von Kim aufgegeben\nStatus geprüft: Ali\nGeschenkverpackung für Ali\nBestellung von Ali aufgegeben' },
          { name: 'Kim auch', ersetze: [['"NEON10", "nein"', '"NEON10", "ja"']], aus: 'Suche: Maus\nStatus geprüft: Kim\nRabattcode NEON10 eingelöst\nGeschenkverpackung für Kim\nBestellung von Kim aufgegeben\nStatus geprüft: Ali\nGeschenkverpackung für Ali\nBestellung von Ali aufgegeben' },
          { name: 'Keiner', ersetze: [['"Ali", "", "ja"', '"Ali", "", "nein"']], aus: 'Suche: Maus\nStatus geprüft: Kim\nRabattcode NEON10 eingelöst\nBestellung von Kim aufgegeben\nStatus geprüft: Ali\nBestellung von Ali aufgegeben' }
        ],
        loesung: UC_A(UC_G_PSEUDO),
        java: UC_G_JAVA('Geschenk'), python: UC_G_PY,
        bild(v, ev, i, all, x) { return ucBild(v, ev, i, all, x, 'ZWEITES EXTRA ANGEDOCKT', true); },
        hud(v, ev) { const sc = ev ? ev.scopes[ev.scopes.length - 1] : null; return [['Anwendungsfall', ucFn(sc) || '–']]; },
        tipp: 'Jedes «extend» hat seine eigene Bedingung. Und verpackt wird für den Kunden, nicht für seinen Code.',
        erklaerung: '`geschenk = "ja"` ist die Bedingung des neuen «extend». `LÄNGE(geschenk) > 0` ist auch bei „nein“ wahr, dann wird immer verpackt. `LÄNGE(code) = 0` hängt das Geschenk an den Rabattcode, zwei Extras vermischt. `geschenkVerpacken(kunde)` verpackt für den Kunden, mit `code` stünde der Rabattcode auf dem Paket, und `rabattcodeEinloesen` ruft das falsche Extra auf.'
      }
    ],
    falle: 'Ein Use-Case-Diagramm ist **kein Ablaufplan**. Pfeile von „Artikel suchen“ nach „Bestellung aufgeben“, um eine Reihenfolge zu zeigen, sind falsch. Pfeile gibt es nur für «include», «extend» und die Generalisierung.',
    challenge: {
      typ: 'wahl',
      frage: 'In welche Richtung zeigen die gestrichelten Pfeile von «include» und «extend»? Beim Auswählen zeichnet die Tafel die Pfeile so, wie die Antwort es sagt.',
      optionen: [
        { t: '«include» vom Basisfall zum Pflichtfall, «extend» vom Zusatzfall zum Basisfall', ok: true, warum: 'Bestellen schließt die Statusprüfung ein. Der Rabattcode dockt an der Bestellung an.' },
        { t: 'Beide vom Basisfall weg zum anderen Fall', warum: 'Beim «extend» zeigt der Pfeil zurück: Der Zusatz kennt den Basisfall, nicht umgekehrt.' },
        { t: 'Beide zum Basisfall hin', warum: 'Beim «include» zeigt der Pfeil vom Basisfall zum Pflichtfall, den er einschließt.' },
        { t: '«include» zum Basisfall hin, «extend» vom Basisfall weg', warum: 'Genau verkehrt herum. Merksatz: Bestellen schließt ein, Rabatt dockt an.' }
      ],
      erklaerung: '«include»: Basisfall → Pflichtfall, läuft immer mit. «extend»: Zusatzfall → Basisfall, nur unter der Bedingung aus der Notiz.'
    }
  });

  /* =====================================================================================================
   * IT-Fabrik · Anforderungen: Aus „Der Shop soll schnell laden“ wird eine messbare nicht-funktionale Anforderung.
   * Der Leitstand prüft echte Messwerte gegen die Grenze, als Balken mit Grenzlinie.
   * ===================================================================================================== */
  const AF_PSEUDO = [
    'ladezeiten <- [1200, 1900, 2400, 800, 1500]',
    'GRENZE_MS <- 2000',
    'schnell <- 0',
    'FÜR JEDES ms IN ladezeiten',
    '  WENN ms <= GRENZE_MS DANN',
    '    schnell <- schnell + 1',
    '  ENDE WENN',
    'ENDE FÜR',
    'anteil <- schnell * 100 DIV LÄNGE(ladezeiten)',
    'AUSGABE "Schnell genug:", anteil, "%"',
    'WENN anteil >= 80 DANN',
    '  AUSGABE "Anforderung erfüllt"',
    'SONST',
    '  AUSGABE "Anforderung verfehlt"',
    'ENDE WENN'
  ];
  const AF_JAVA = (name) => [
    'public class ' + name + ' {',
    '    public static void main(String[] args) {',
    '        int[] ladezeiten = {1200, 1900, 2400, 800, 1500};  @1',
    '        final int GRENZE_MS = 2000;  @2',
    '        int schnell = 0;  @3',
    '        for (int ms : ladezeiten) {  @4',
    '            if (ms <= GRENZE_MS) {  @5',
    '                schnell = schnell + 1;  @6',
    '            }  @7',
    '        }  @8',
    '        int anteil = schnell * 100 / ladezeiten.length;  @9',
    '        System.out.println("Schnell genug: " + anteil + " %");  @10',
    '        if (anteil >= 80) {  @11',
    '            System.out.println("Anforderung erfüllt");  @12',
    '        } else {  @13',
    '            System.out.println("Anforderung verfehlt");  @14',
    '        }  @15',
    '    }',
    '}'
  ];
  const AF_PY = [
    'ladezeiten = [1200, 1900, 2400, 800, 1500]  @1',
    'GRENZE_MS = 2000  @2',
    'schnell = 0  @3',
    'for ms in ladezeiten:  @4',
    '    if ms <= GRENZE_MS:  @5',
    '        schnell = schnell + 1  @6',
    'anteil = schnell * 100 // len(ladezeiten)  @9',
    'print("Schnell genug:", anteil, "%")  @10',
    'if anteil >= 80:  @11',
    '    print("Anforderung erfüllt")  @12',
    'else:  @13',
    '    print("Anforderung verfehlt")  @14'
  ];
  const AF_ANKER = '1200, 1900, 2400, 800, 1500';
  const AF_FAELLE = (mitAus) => [
    Object.assign({ name: 'Eine Messung zu langsam' }, mitAus ? { aus: 'Schnell genug: 80 %\nAnforderung erfüllt' } : {}),
    Object.assign({ name: 'Zwei zu langsam', ersetze: [[AF_ANKER, '1200, 2100, 2400, 800, 1500']] }, mitAus ? { aus: 'Schnell genug: 60 %\nAnforderung verfehlt' } : {}),
    Object.assign({ name: 'Genau an der Grenze', ersetze: [[AF_ANKER, '2000, 1900, 1999, 800, 1500']] }, mitAus ? { aus: 'Schnell genug: 100 %\nAnforderung erfüllt' } : {})
  ];
  const AF_MAX = 3000, AF_FUSS = 236, AF_HOCH = 170;
  const afY = (ms) => AF_FUSS - Math.round(Math.min(1, ms / AF_MAX) * AF_HOCH);
  function afBasis(x, v) {
    const grenze = v && typeof v.GRENZE_MS === 'number' ? v.GRENZE_MS : null;
    const q = (zeile(x, 11, AF_PSEUDO[10]) || '').match(/(>=?)\s*(\d+)/);
    const knoten = [
      { id: 'anf', art: 'system', x: 0, y: 0, w: 300, h: 276, gr: 12, text: 'Anforderung' },
      { id: 'vage', art: 'box', x: 10, y: 26, w: 280, h: 50, gr: 11, text: 'Schwammig, nicht prüfbar:\n„Der Shop soll schnell laden.“' },
      { id: 'mess', art: 'box', x: 10, y: 86, w: 280, h: 76, gr: 11,
        text: 'Messbar (nicht-funktional):\n' + (q ? (q[1] === '>' ? 'mehr als ' : 'mind. ') + q[2] : 'mind. ?') + ' % der Ladevorgänge\nin höchstens ' + (grenze !== null ? grenze : '?') + ' ms' },
      { id: 'mw', art: 'system', x: 316, y: 0, w: 612, h: 276, gr: 12, text: 'Messwerte Produktseite in ms' }
    ];
    if (grenze !== null) {
      knoten.push({ id: 'grenze', art: 'balken', x: 330, y: afY(grenze) - 1, w: 586, h: 3 });
      knoten.push({ id: 'gtext', art: 'text', x: 780, y: afY(grenze) - 22, w: 140, h: 18, gr: 11, text: 'Grenze ' + grenze + ' ms' });
    }
    return { id: 'tafel', x: 16, y: 34, w: 928, h: 302, titel: 'LEITSTAND · ANFORDERUNG LADEZEIT', knoten, kanten: [] };
  }
  function afBild(v, ev, i, all, x, gut) {
    const t = afBasis(x, v), k = (id) => t.knoten.find((n) => n.id === id);
    const liste = v && Array.isArray(v.ladezeiten) ? v.ladezeiten.slice(0, 5) : [];
    let e = 0;
    for (let j = 0; all && j <= i && j < all.length; j++) { const m = /Element (\d+) von/.exec(all[j].msg || ''); if (m) e = Number(m[1]); }
    const fertig = ev && (ev.end || /Alle Elemente sind durch/.test(ev.msg || '') || (ev.line + 1) >= 9);
    const geprueft = fertig ? liste.length : Math.max(0, e - 1) + ((ev && (ev.line + 1) >= 5 && e) ? 1 : 0);
    const g = v && typeof v.GRENZE_MS === 'number' ? v.GRENZE_MS : null;
    liste.forEach((ms, j) => {
      const y = afY(ms);
      t.knoten.push({ id: 'b' + j, art: 'box', x: 350 + j * 112, y, w: 72, h: AF_FUSS - y, gr: 11, text: String(ms), hl: !fertig && j === e - 1 ? 1 : 0 });
      if (j < geprueft && g !== null) t.knoten.push({ id: 'l' + j, art: 'text', x: 336 + j * 112, y: AF_FUSS + 6, w: 100, h: 18, gr: 11, farbe: ms <= g ? '' : 'leise', text: ms <= g ? 'schnell genug' : 'zu langsam' });
    });
    const zl = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n').filter((l) => l) : [];
    t.knoten.push({ id: 'erg', art: 'notiz', x: 10, y: 172, w: 280, h: 96, gr: 11,
      text: 'Prüfung am Leitstand:\nschnell = ' + fmt(v && v.schnell) + ' von ' + liste.length + (zl.length ? '\n' + zl.slice(-2).join('\n') : '') });
    if (/Anforderung/.test(zl.join(' '))) k('mess').hl = 1;
    const z = { teile: [], stationen: [], ablagen: [], laeuft: 0, bannerY: 346, warn: '', ok: '', tafel: t };
    if (x && x.versuch) ende(z, ev, x, gut);
    return z;
  }
  // Challenge: die Anforderung, die laut Antwort prüfbar ist, im Feld „Messbar“
  function afVorschau(w) {
    const t = afBasis(null, null), k = (id) => t.knoten.find((n) => n.id === id);
    k('mess').text = 'Laut Antwort prüfbar:\n' + ['mind. 80 % der Ladevorgänge\nin höchstens 2000 ms', 'Die Seite soll sich schnell\nund modern anfühlen', 'Der Shop soll möglichst\nimmer erreichbar sein', 'Die Suche soll bei vielen\nArtikeln angenehm schnell sein'][w];
    k('mess').h = 86; k('mess').hl = 1;
    t.knoten.push({ id: 'frage', art: 'notiz', x: 330, y: 40, w: 586, h: 60, gr: 12, text: 'Testerfrage: Kann ich das mit einer Messung\nmit Ja oder Nein abhaken?' });
    return { teile: [], stationen: [], ablagen: [], laeuft: 0, bannerY: 346, warn: '', ok: '', tafel: t };
  }
  SW.szene({
    welt: 'factory', thema: 'pss-anforderungen',
    titel: 'Die Ladezeit am Leitstand',
    kurz: 'Der Shop-Betreiber wünscht sich: „Der Shop soll schnell laden.“ Prüfen lässt sich das nicht. Am Leitstand steht deshalb eine **messbare, nicht-funktionale Anforderung**: mindestens 80 % der Ladevorgänge in höchstens 2000 ms. Der Code zählt die Messungen unter der Grenze, rechnet den Anteil aus und hakt die Anforderung mit Ja oder Nein ab.',
    pseudo: AF_PSEUDO.join('\n'),
    faelle: AF_FAELLE(false),
    languages: { java: AF_JAVA('Ladezeit'), python: AF_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return afVorschau(x.wahl);
      return afBild(v, ev, i, all, x);
    },
    hud(v) { return [['ms', fmt(v && v.ms)], ['schnell', fmt(v && v.schnell)], ['anteil', v && v.anteil !== undefined ? v.anteil + ' %' : '–']]; },
    metapher: 'Eine schwammige Anforderung ist wie die Anweisung „Zieh die Schraube fest an“. Eine messbare ist das **Drehmoment auf dem Datenblatt**: 25 Nm, und der Drehmomentschlüssel sagt klickt oder klickt nicht. Erst mit Zahl und Grenze kann der Tester abhaken.',
    beruf: '**Funktional** beschreibt, *was* der Shop tut (Artikel in den Warenkorb legen, ab 50 € versandfrei). **Nicht-funktional** beschreibt, *wie gut* (Ladezeit, Verfügbarkeit 99,5 %, Verschlüsselung). Prüfungsaufgabe: eine schwammige Anforderung messbar umschreiben, mit **Messgröße, Grenzwert und Bedingung**.',
    notizen: {
      1: { bild: 'Fünf gemessene Ladezeiten der Produktseite.' },
      2: { bild: 'Die Grenze aus der Anforderung: 2000 ms.' },
      5: { bild: 'Höchstens 2000 ms: Die Grenze selbst zählt noch als schnell.' },
      9: { bild: 'Anteil in Prozent.' },
      11: { bild: 'Mindestens 80 %: Die Anforderung wird mit Ja oder Nein abgehakt.', beruf: 'Genau das macht sie prüfbar: Ein Tester kann ohne Diskussion entscheiden.' }
    },
    aufgaben: [
      {
        titel: 'Höchstens 2000 ms',
        text: 'Zähle die Messungen, die die Anforderung erfüllen: „in höchstens 2000 ms“. Jede schnelle Messung zählt genau einmal.',
        geruest: AF_PSEUDO.slice(0, 4).concat(['  WENN ... DANN', '    schnell <- ...'], AF_PSEUDO.slice(6)).join('\n'),
        vorschlaege: [
          ['ms <= GRENZE_MS', 'ms < GRENZE_MS', 'ms >= GRENZE_MS'],
          ['schnell + 1', 'schnell + ms', '1']
        ],
        faelle: AF_FAELLE(true),
        loesung: AF_PSEUDO.join('\n'),
        java: ohneMarken(AF_JAVA('Zaehlen')), python: ohneMarken(AF_PY),
        bild(v, ev, i, all, x) { return afBild(v, ev, i, all, x, 'MESSUNGEN RICHTIG GEZÄHLT'); },
        hud(v) { return [['ms', fmt(v && v.ms)], ['schnell', fmt(v && v.schnell)]]; },
        tipp: '„Höchstens“ schließt die Grenze ein. Gezählt werden Messungen, nicht Millisekunden.',
        erklaerung: '`ms <= GRENZE_MS` lässt genau 2000 ms noch zu, `<` würde eine Messung an der Grenze als zu langsam werten, `>=` zählt die langsamen. `schnell + 1` zählt jede schnelle Messung einmal. `schnell + ms` addiert Millisekunden, und `1` setzt den Zähler bei jeder Messung wieder auf eins.'
      },
      {
        titel: 'Ja oder Nein',
        text: 'Rechne den Anteil der schnellen Messungen in Prozent aus und hake die Anforderung ab: erfüllt bei mindestens 80 %.',
        geruest: AF_PSEUDO.slice(0, 8).concat(['anteil <- ...', AF_PSEUDO[9], 'WENN ... DANN'], AF_PSEUDO.slice(11)).join('\n'),
        vorschlaege: [
          ['schnell * 100 DIV LÄNGE(ladezeiten)', 'schnell DIV LÄNGE(ladezeiten)', 'schnell * 100 DIV 4'],
          ['anteil >= 80', 'anteil > 80', 'schnell >= 80']
        ],
        faelle: AF_FAELLE(true),
        loesung: AF_PSEUDO.join('\n'),
        java: ohneMarken(AF_JAVA('Abhaken')), python: ohneMarken(AF_PY),
        bild(v, ev, i, all, x) { return afBild(v, ev, i, all, x, 'ANFORDERUNG ABGEHAKT'); },
        hud(v) { return [['anteil', fmt(v && v.anteil)]]; },
        tipp: 'Prozent heißt: von hundert. Die Zahl der Messungen steht in der Liste, nicht im Code. Und „mindestens“ schließt 80 ein.',
        erklaerung: '`schnell * 100 DIV LÄNGE(ladezeiten)` ist der Anteil ganzzahlig in Prozent, für jede Länge der Liste. Ohne `* 100` kommt ganzzahlig 0 heraus, mit `DIV 4` eine Zahl, die nur bei vier Messungen stimmt. `anteil >= 80` schließt genau 80 % ein, `> 80` nicht, und `schnell >= 80` vergleicht die Anzahl schneller Messungen mit einem Prozentwert.'
      }
    ],
    falle: '„Schnell“, „sicher“, „modern“ und „immer erreichbar“ sind Wünsche, keine Anforderungen. Prüfbar wird eine Anforderung erst mit **Messgröße, Grenzwert und Bedingung**: „mindestens 99,5 % Verfügbarkeit im Jahresmittel“.',
    challenge: {
      typ: 'wahl',
      frage: 'Welche Anforderung kann ein Tester mit Ja oder Nein abhaken? Beim Auswählen steht sie am Leitstand im Feld „Messbar“.',
      optionen: [
        { t: 'Die Produktseite lädt in mindestens 80 % der Messungen in höchstens 2000 ms', ok: true, warum: 'Messgröße, Grenzwert und Bedingung sind da. Eine Messreihe entscheidet.' },
        { t: 'Die Produktseite soll sich schnell und modern anfühlen', warum: '„Anfühlen“ und „modern“ sind Geschmack. Es gibt keine Zahl, an der man misst.' },
        { t: 'Der Shop soll möglichst immer erreichbar sein', warum: '„Möglichst immer“ hat keinen Grenzwert. Prüfbar wäre: mindestens 99,5 % Verfügbarkeit im Jahresmittel.' },
        { t: 'Die Suche soll auch bei vielen Artikeln angenehm schnell sein', warum: 'Wie viele Artikel, wie schnell? Prüfbar wäre: bei 10 000 Artikeln in unter 0,5 Sekunden.' }
      ],
      erklaerung: 'Testerfrage: Kann ich es messen und mit Ja oder Nein abhaken? Fehlt eine Zahl, eine Grenze oder eine klare Bedingung, ist die Anforderung noch zu schwammig.'
    }
  });

  /* =====================================================================================================
   * Neon-Villa · Anforderungen: Die Vermieterin schreibt ihre Wünsche als User Story (Rolle, Ziel, Nutzen).
   * Neue Wünsche landen nur im Sprint, wenn sie freigegeben sind und in die freie Zeit passen, sonst im Backlog:
   * das Gegenmittel gegen Scope Creep. Der Bauplan ist das Sprint-Board, die Villa zeigt, was gebaut wird.
   * ===================================================================================================== */
  const VA_PSEUDO = [
    'FUNKTION story(rolle, ziel, nutzen)',
    '  GIB ZURÜCK "Als " + rolle + " möchte ich " + ziel + ", damit " + nutzen',
    'ENDE FUNKTION',
    'AUSGABE story("Gast", "die Poolheizung mitbuchen", "das Wasser warm ist")',
    'wuensche <- ["Poolheizung", "Live-Chat", "Bonusprogramm"]',
    'stunden <- [8, 12, 30]',
    'freigabe <- ["ja", "nein", "ja"]',
    'frei <- 36',
    'i <- 0',
    'FÜR JEDES w IN wuensche',
    '  WENN freigabe[i] = "ja" UND stunden[i] <= frei DANN',
    '    frei <- frei - stunden[i]',
    '    AUSGABE "Sprint:", w',
    '  SONST',
    '    AUSGABE "Backlog:", w',
    '  ENDE WENN',
    '  i <- i + 1',
    'ENDE FÜR',
    'AUSGABE "Rest:", frei, "Stunden"'
  ];
  const VA_JAVA = (name) => [
    'public class ' + name + ' {',
    '    static String story(String rolle, String ziel, String nutzen) {  @1',
    '        return "Als " + rolle + " möchte ich " + ziel + ", damit " + nutzen;  @2',
    '    }  @3',
    '',
    '    public static void main(String[] args) {',
    '        System.out.println(story("Gast", "die Poolheizung mitbuchen", "das Wasser warm ist"));  @4',
    '        String[] wuensche = {"Poolheizung", "Live-Chat", "Bonusprogramm"};  @5',
    '        int[] stunden = {8, 12, 30};  @6',
    '        String[] freigabe = {"ja", "nein", "ja"};  @7',
    '        int frei = 36;  @8',
    '        int i = 0;  @9',
    '        for (String w : wuensche) {  @10',
    '            if (freigabe[i].equals("ja") && stunden[i] <= frei) {  @11',
    '                frei = frei - stunden[i];  @12',
    '                System.out.println("Sprint: " + w);  @13',
    '            } else {  @14',
    '                System.out.println("Backlog: " + w);  @15',
    '            }  @16',
    '            i = i + 1;  @17',
    '        }  @18',
    '        System.out.println("Rest: " + frei + " Stunden");  @19',
    '    }',
    '}'
  ];
  const VA_PY = [
    'def story(rolle, ziel, nutzen):  @1',
    '    return "Als " + rolle + " möchte ich " + ziel + ", damit " + nutzen  @2',
    '',
    'print(story("Gast", "die Poolheizung mitbuchen", "das Wasser warm ist"))  @4',
    'wuensche = ["Poolheizung", "Live-Chat", "Bonusprogramm"]  @5',
    'stunden = [8, 12, 30]  @6',
    'freigabe = ["ja", "nein", "ja"]  @7',
    'frei = 36  @8',
    'i = 0  @9',
    'for w in wuensche:  @10',
    '    if freigabe[i] == "ja" and stunden[i] <= frei:  @11',
    '        frei = frei - stunden[i]  @12',
    '        print("Sprint:", w)  @13',
    '    else:  @14',
    '        print("Backlog:", w)  @15',
    '    i = i + 1  @17',
    'print("Rest:", frei, "Stunden")  @19'
  ];
  const VA_STORY = 'Als Gast möchte ich die Poolheizung mitbuchen, damit das Wasser warm ist';
  const VA_FAELLE = (mitAus) => [
    Object.assign({ name: 'Sprint mit 36 Stunden' }, mitAus ? { aus: [VA_STORY, 'Sprint: Poolheizung', 'Backlog: Live-Chat', 'Backlog: Bonusprogramm', 'Rest: 28 Stunden'].join('\n') } : {}),
    Object.assign({ name: 'Sprint mit 40 Stunden', ersetze: [['36', '40']] }, mitAus ? { aus: [VA_STORY, 'Sprint: Poolheizung', 'Backlog: Live-Chat', 'Sprint: Bonusprogramm', 'Rest: 2 Stunden'].join('\n') } : {}),
    Object.assign({ name: 'Live-Chat freigegeben', ersetze: [['"ja", "nein", "ja"', '"ja", "ja", "ja"']] }, mitAus ? { aus: [VA_STORY, 'Sprint: Poolheizung', 'Sprint: Live-Chat', 'Backlog: Bonusprogramm', 'Rest: 16 Stunden'].join('\n') } : {})
  ];
  const VA_SP = { neu: 0, sprint: 205, backlog: 410 };
  function vaBasis(frei) {
    const knoten = [
      { id: 'story', art: 'box', x: 0, y: 0, w: 600, h: 78, gr: 11, text: 'User Story: Rolle, Ziel, Nutzen\n(noch nicht geschrieben)' },
      { id: 'neu', art: 'system', x: VA_SP.neu, y: 88, w: 190, h: 216, gr: 12, text: 'Neue Wünsche' },
      { id: 'sprint', art: 'system', x: VA_SP.sprint, y: 88, w: 190, h: 216, gr: 12, text: 'Sprint · frei ' + (typeof frei === 'number' ? frei + ' h' : '–') },
      { id: 'backlog', art: 'system', x: VA_SP.backlog, y: 88, w: 190, h: 216, gr: 12, text: 'Backlog · wartet' }
    ];
    return { id: 'tafel', x: 24, y: 54, w: 600, h: 330, titel: 'BAUPLAN · SPRINT-BOARD DER VILLA AZUR', knoten, kanten: [] };
  }
  const vaKarte = (t, spalte, k, id, text, hl) => t.knoten.push({ id: 'k-' + id, art: 'box', x: VA_SP[spalte] + 10, y: 114 + k * 62, w: 170, h: 54, gr: 11, text, hl: hl ? 1 : 0 });
  // Die Story so, wie der Code sie ausgegeben hat, nach Rolle, Ziel und Nutzen zerlegt
  function vaStory(zl) {
    const m = /^Als (.*?) möchte ich (.*?)(?:, damit (.*))?$/.exec(zl || '');
    if (!m) return 'User Story, wie ausgegeben:\n' + (zl || '–');
    return 'Rolle: ' + m[1] + '\nZiel: ' + m[2] + '\nNutzen: ' + (m[3] !== undefined ? m[3] : 'fehlt, kein „damit“');
  }
  function vaVilla(sprint, frei, hl) {
    const s = sprint.length ? sprint.map((n) => 'baut: ' + n) : ['Sprint noch leer'];
    return [{ id: 'azur', x: 790, s: 1, name: 'Villa Azur', typ: 'villa', farbe: '#3df0ff', schild: s.concat(typeof frei === 'number' ? ['frei: ' + frei + ' h'] : []), hl: hl ? 1 : 0, zimmer: 4 }];
  }
  function vaBild(v, ev, i, all, x, gut) {
    const sc = (ev && ev.scopes) || [], g0 = (sc[0] && sc[0].vars) || v || {}, fn = sc.length > 1 ? sc[sc.length - 1] : null;
    const t = vaBasis(g0.frei), k = (id) => t.knoten.find((n) => n.id === id);
    const zl = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n').filter((l) => l) : [];
    if (zl.length) k('story').text = vaStory(zl[0]);
    if (fn) {
      const fv = fn.vars || {};
      k('story').text = 'story(rolle, ziel, nutzen) läuft:\nrolle = ' + fmt(fv.rolle) + '\nziel = ' + fmt(fv.ziel) + '\nnutzen = ' + fmt(fv.nutzen);
      k('story').hl = 1;
    } else if (ev && !ev.end && ev.line === 3) k('story').hl = 1;
    const liste = Array.isArray(g0.wuensche) ? g0.wuensche.slice(0, 3) : [];
    const wohin = {};
    zl.forEach((l) => { const m = /^(Sprint|Backlog): (.*)$/.exec(l); if (m) wohin[m[2]] = m[1].toLowerCase(); });
    const zaehl = { neu: 0, sprint: 0, backlog: 0 }, sprint = [];
    const imLauf = ev && !ev.end && ev.line >= 9 && ev.line <= 16;
    liste.forEach((n, j) => {
      const sp = wohin[n] || 'neu';
      if (sp === 'sprint') sprint.push(n);
      const h = Array.isArray(g0.stunden) ? g0.stunden[j] : undefined, f = Array.isArray(g0.freigabe) ? g0.freigabe[j] : undefined;
      vaKarte(t, sp, zaehl[sp]++, j, n + '\n' + fmt(h) + ' h · Freigabe: ' + (f === undefined ? '–' : f), imLauf && g0.w === n);
    });
    if (imLauf && ev.line === 10) k('sprint').hl = 0.35;
    const zuletzt = zl[zl.length - 1] || '';
    const z = { tafel: t, villen: vaVilla(sprint, g0.frei, imLauf && /^Sprint:/.test(zuletzt) && ev.line === 12), warn: '', ok: '' };
    if (x && x.versuch) ende(z, ev, x, gut);
    return z;
  }
  // Challenge: wo der neue Wunsch mitten im Sprint laut Antwort landet
  function vaVorschau(w) {
    const t = vaBasis(28);
    t.knoten[0].text = vaStory(VA_STORY);
    vaKarte(t, 'sprint', 0, 0, 'Poolheizung\n8 h · Freigabe: ja');
    vaKarte(t, 'backlog', 0, 1, 'Live-Chat\n12 h · Freigabe: nein');
    vaKarte(t, 'backlog', 1, 2, 'Bonusprogramm\n30 h · Freigabe: ja');
    const neu = [['backlog', 2, 'Whirlpool\n14 h geschätzt · wartet'], ['sprint', 1, 'Whirlpool\nsofort, ungeschätzt'],
      ['neu', 0, 'Whirlpool\nabgelehnt, nicht notiert'], ['sprint', 1, 'Whirlpool\neingebaut, ohne Tests']][w];
    vaKarte(t, neu[0], neu[1], 'neu', neu[2], true);
    return { tafel: t, villen: vaVilla(['Poolheizung'], 28, false), warn: '', ok: '' };
  }
  SW.szene({
    welt: 'villa', thema: 'pss-anforderungen',
    titel: 'Wünsche für die Villa Azur',
    kurz: 'Die Vermieterin der Villa Azur hat Wünsche. Zuerst schreibt der Code einen davon als **User Story**: *Als* Rolle *möchte ich* Ziel, *damit* Nutzen. Dann prüft er die neuen Wünsche: In den laufenden Sprint kommt nur, was **freigegeben** ist und in die **freie Zeit** passt. Alles andere wartet im Backlog. So bleibt der Sprint planbar, statt durch Scope Creep immer weiter zu wachsen.',
    pseudo: VA_PSEUDO.join('\n'),
    faelle: VA_FAELLE(false),
    languages: { java: VA_JAVA('Wuensche'), python: VA_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return vaVorschau(x.wahl);
      return vaBild(v, ev, i, all, x);
    },
    hud(v) { return [['w', fmt(v && v.w)], ['i', fmt(v && v.i)], ['frei', v && typeof v.frei === 'number' ? v.frei + ' h' : '–']]; },
    metapher: 'Der Sprint ist wie ein **Koffer für eine Woche Urlaub**: Er hat ein festes Volumen. Wer kurz vor der Abfahrt noch den Sonnenschirm hineinstopft, muss etwas anderes herausnehmen oder einen größeren Koffer kaufen. Einfach immer weiter stopfen geht nicht, dann platzt er.',
    beruf: 'Eine **User Story** beschreibt eine funktionale Anforderung aus Sicht der Nutzer: **Rolle, Ziel, Nutzen**. **Scope Creep** ist die schleichende Ausweitung des Umfangs, wenn neue Wünsche ohne Anpassung von Zeit und Budget übernommen werden. Das Gegenmittel steht im Code: jeder neue Wunsch wird **dokumentiert, geschätzt und erst nach Freigabe eingeplant**.',
    notizen: {
      2: { bild: 'Die Story setzt Rolle, Ziel und Nutzen in das feste Muster.' },
      4: { bild: 'Die Story steht oben auf dem Board, zerlegt in ihre drei Teile.' },
      8: { bild: 'Die freie Zeit des Sprints in Stunden.' },
      11: { bild: 'Beide Bedingungen müssen gelten: freigegeben und passt noch hinein.', beruf: 'Ohne die Freigabe wäre das Scope Creep: Der Wunsch passt zwar, aber niemand hat ihn eingeplant.' },
      12: { bild: 'Was in den Sprint kommt, verbraucht seine geschätzten Stunden.' },
      15: { bild: 'Nicht freigegeben oder zu groß: Der Wunsch wartet im Backlog, er geht nicht verloren.' }
    },
    aufgaben: [
      {
        titel: 'Rolle, Ziel, Nutzen',
        text: 'Schreib die User Story im festen Muster: „Als Gast möchte ich die Poolheizung mitbuchen, damit das Wasser warm ist“. Ergänze den Rest des Satzes und rufe die Funktion richtig auf.',
        geruest: ['FUNKTION story(rolle, ziel, nutzen)', '  GIB ZURÜCK "Als " + rolle + " möchte ich " + ...', 'ENDE FUNKTION', 'AUSGABE ...'].concat(VA_PSEUDO.slice(4)).join('\n'),
        vorschlaege: [
          ['ziel + ", damit " + nutzen', 'nutzen + ", damit " + ziel', 'ziel + nutzen'],
          ['story("Gast", "die Poolheizung mitbuchen", "das Wasser warm ist")', 'story("die Poolheizung mitbuchen", "Gast", "das Wasser warm ist")', 'story("Gast", "die Poolheizung mitbuchen")']
        ],
        faelle: VA_FAELLE(true),
        loesung: VA_PSEUDO.join('\n'),
        java: ohneMarken(VA_JAVA('Story')), python: ohneMarken(VA_PY),
        bild(v, ev, i, all, x) { return vaBild(v, ev, i, all, x, 'USER STORY STEHT'); },
        hud(v) { return [['w', fmt(v && v.w)], ['frei', v && typeof v.frei === 'number' ? v.frei + ' h' : '–']]; },
        tipp: 'Nach „möchte ich“ kommt das Ziel, nach „damit“ der Nutzen. Die Argumente stehen in derselben Reihenfolge wie die Parameter.',
        erklaerung: '`ziel + ", damit " + nutzen` vervollständigt das Muster Rolle, Ziel, Nutzen. Mit `nutzen + ", damit " + ziel` sind Ziel und Nutzen vertauscht, und `ziel + nutzen` klebt beides ohne „damit“ zusammen. Beim Aufruf landen die Argumente der Reihe nach in `rolle`, `ziel` und `nutzen`. Vertauscht wird die Poolheizung zur Rolle, und mit nur zwei Argumenten fehlt der Nutzen.'
      },
      {
        titel: 'Kein Scope Creep',
        text: 'In den Sprint kommt ein Wunsch nur, wenn er freigegeben ist und in die freie Zeit passt. Dann verbraucht er seine geschätzten Stunden.',
        geruest: VA_PSEUDO.slice(0, 10).concat(['  WENN ... DANN', '    frei <- ...'], VA_PSEUDO.slice(12)).join('\n'),
        vorschlaege: [
          ['freigabe[i] = "ja" UND stunden[i] <= frei', 'stunden[i] <= frei', 'freigabe[i] = "ja"'],
          ['frei - stunden[i]', 'frei - 1', 'stunden[i]']
        ],
        faelle: VA_FAELLE(true),
        loesung: VA_PSEUDO.join('\n'),
        java: ohneMarken(VA_JAVA('Sprint')), python: ohneMarken(VA_PY),
        bild(v, ev, i, all, x) { return vaBild(v, ev, i, all, x, 'SPRINT BLEIBT PLANBAR'); },
        hud(v) { return [['w', fmt(v && v.w)], ['i', fmt(v && v.i)], ['frei', v && typeof v.frei === 'number' ? v.frei + ' h' : '–']]; },
        tipp: 'Zwei Fragen an jeden Wunsch: Hat die Vermieterin ihn freigegeben? Passt er noch in die freie Zeit? Und was in den Sprint kommt, kostet seine Stunden.',
        erklaerung: '`freigabe[i] = "ja" UND stunden[i] <= frei` verlangt beides. Nur mit `stunden[i] <= frei` rutscht der nicht freigegebene Live-Chat in den Sprint, das ist Scope Creep. Nur mit der Freigabe passt das Bonusprogramm nicht mehr hinein, und die freie Zeit wird negativ. `frei - stunden[i]` zieht die geschätzten Stunden ab. `frei - 1` zählt nur Wünsche, und `stunden[i]` ersetzt die freie Zeit durch die Größe des Wunsches.'
      }
    ],
    falle: 'Ein neuer Wunsch ist nicht schlecht, und Scope Creep heißt nicht „Wünsche ablehnen“. Gefährlich ist, ihn **ohne Schätzung und Freigabe** in den laufenden Sprint zu nehmen. Er wird aufgeschrieben, geschätzt und wartet im Backlog, bis er eingeplant ist.',
    challenge: {
      typ: 'wahl',
      frage: 'Mitten im Sprint ruft die Vermieterin an: Sie will noch schnell eine Whirlpool-Steuerung. Was macht das Team? Beim Auswählen zeigt das Board, wo der Wunsch laut Antwort landet.',
      optionen: [
        { t: 'Aufschreiben, schätzen und im Backlog lassen, bis er freigegeben und eingeplant ist', ok: true, warum: 'Der Wunsch geht nicht verloren, und der laufende Sprint bleibt planbar.' },
        { t: 'Sofort in den laufenden Sprint nehmen, sie ist schließlich die Kundin', warum: 'Ohne Schätzung und ohne mehr Zeit wächst der Sprint unkontrolliert: genau das ist Scope Creep.' },
        { t: 'Ablehnen und nicht notieren, der Plan steht fest', warum: 'Neue Wünsche sind erlaubt. Sie werden dokumentiert und später eingeplant, nicht weggeworfen.' },
        { t: 'Einbauen und dafür die Tests weglassen, dann passt die Zeit wieder', warum: 'Die Zeit passt nur auf dem Papier. Ungetesteter Code kommt später als Fehler zurück.' }
      ],
      erklaerung: 'Gegen Scope Creep hilft ein fester Weg für jeden neuen Wunsch: dokumentieren, schätzen, freigeben lassen, dann erst einplanen.'
    }
  });

  /* =====================================================================================================
   * IT-Fabrik · SDLC: In Phase 4 prüft ein Unit-Test eine einzelne Funktion für sich. pruefe() ruft den Prüfling mit
   * einer Eingabe auf und vergleicht das Ergebnis mit dem erwarteten Wert, auch genau an der Grenze. Der Leitstand
   * zeigt Prüfling, Testtabelle und die vier Teststufen.
   * ===================================================================================================== */
  const UT_PSEUDO = [
    'FUNKTION rabattInCent(betrag)',
    '  WENN betrag >= 10000 DANN',
    '    GIB ZURÜCK betrag DIV 10',
    '  ENDE WENN',
    '  GIB ZURÜCK 0',
    'ENDE FUNKTION',
    'FUNKTION pruefe(eingabe, erwartet)',
    '  ist <- rabattInCent(eingabe)',
    '  WENN ist = erwartet DANN',
    '    AUSGABE "OK", eingabe, "->", ist',
    '    GIB ZURÜCK 1',
    '  ENDE WENN',
    '  AUSGABE "FEHLER", eingabe, "->", ist, "statt", erwartet',
    '  GIB ZURÜCK 0',
    'ENDE FUNKTION',
    'ok <- 0',
    'ok <- ok + pruefe(9999, 0)',
    'ok <- ok + pruefe(10000, 1000)',
    'ok <- ok + pruefe(25000, 2500)',
    'AUSGABE ok, "von 3 Unit-Tests bestanden"'
  ];
  const UT_JAVA = (name) => [
    'public class ' + name + ' {',
    '    static int rabattInCent(int betrag) {  @1',
    '        if (betrag >= 10000) {  @2',
    '            return betrag / 10;  @3',
    '        }  @4',
    '        return 0;  @5',
    '    }  @6',
    '',
    '    static int pruefe(int eingabe, int erwartet) {  @7',
    '        int ist = rabattInCent(eingabe);  @8',
    '        if (ist == erwartet) {  @9',
    '            System.out.println("OK " + eingabe + " -> " + ist);  @10',
    '            return 1;  @11',
    '        }  @12',
    '        System.out.println("FEHLER " + eingabe + " -> " + ist + " statt " + erwartet);  @13',
    '        return 0;  @14',
    '    }  @15',
    '',
    '    public static void main(String[] args) {',
    '        int ok = 0;  @16',
    '        ok = ok + pruefe(9999, 0);  @17',
    '        ok = ok + pruefe(10000, 1000);  @18',
    '        ok = ok + pruefe(25000, 2500);  @19',
    '        System.out.println(ok + " von 3 Unit-Tests bestanden");  @20',
    '    }',
    '}'
  ];
  const UT_PY = [
    'def rabatt_in_cent(betrag):  @1',
    '    if betrag >= 10000:  @2',
    '        return betrag // 10  @3',
    '    return 0  @5',
    '',
    'def pruefe(eingabe, erwartet):  @7',
    '    ist = rabatt_in_cent(eingabe)  @8',
    '    if ist == erwartet:  @9',
    '        print("OK", eingabe, "->", ist)  @10',
    '        return 1  @11',
    '    print("FEHLER", eingabe, "->", ist, "statt", erwartet)  @13',
    '    return 0  @14',
    '',
    'ok = 0  @16',
    'ok = ok + pruefe(9999, 0)  @17',
    'ok = ok + pruefe(10000, 1000)  @18',
    'ok = ok + pruefe(25000, 2500)  @19',
    'print(ok, "von 3 Unit-Tests bestanden")  @20'
  ];
  const UT_FAELLE = (mitAus) => [
    Object.assign({ name: 'Rabatt richtig gebaut' }, mitAus ? { aus: 'OK 9999 -> 0\nOK 10000 -> 1000\nOK 25000 -> 2500\n3 von 3 Unit-Tests bestanden' } : {}),
    Object.assign({ name: 'Fehler im Prüfling: > statt >=', ersetze: [['betrag >= 10000', 'betrag > 10000']] }, mitAus ? { aus: 'OK 9999 -> 0\nFEHLER 10000 -> 0 statt 1000\nOK 25000 -> 2500\n2 von 3 Unit-Tests bestanden' } : {}),
    Object.assign({ name: 'Erwartung falsch notiert', ersetze: [['25000, 2500', '25000, 2000']] }, mitAus ? { aus: 'OK 9999 -> 0\nOK 10000 -> 1000\nFEHLER 25000 -> 2500 statt 2000\n2 von 3 Unit-Tests bestanden' } : {})
  ];
  const UT_STUFEN = [['unit', 'Unit-Test', 'eine Funktion, Entwickler'], ['integ', 'Integrationstest', 'Teile zusammen'], ['system', 'Systemtest', 'ganzer Shop, Testteam'], ['abnahme', 'Abnahmetest', 'Auftraggeber']];
  function utBasis(x) {
    const knoten = [
      { id: 'pruefling', art: 'system', x: 0, y: 0, w: 260, h: 150, gr: 12, text: 'Prüfling' },
      { id: 'code', art: 'box', x: 10, y: 26, w: 240, h: 114, gr: 11,
        text: 'rabattInCent(betrag)\n' + zeile(x, 2, UT_PSEUDO[1]).trim().replace(/^WENN /, 'wenn ').replace(/ DANN$/, ':') + '\n  ' + zeile(x, 3, UT_PSEUDO[2]).trim().replace(/^GIB ZURÜCK /, '') + '\nsonst ' + zeile(x, 5, UT_PSEUDO[4]).trim().replace(/^GIB ZURÜCK /, '') },
      { id: 'tests', art: 'system', x: 276, y: 0, w: 400, h: 276, gr: 12, text: 'Unit-Tests: pruefe(eingabe, erwartet)' },
      { id: 'stufen', art: 'system', x: 692, y: 0, w: 236, h: 276, gr: 12, text: 'Teststufen (Phase 4)' }
    ];
    UT_STUFEN.forEach(([id, name, wer], j) => knoten.push({ id, art: 'box', x: 702, y: 28 + j * 62, w: 216, h: 52, gr: 11, text: name + '\n' + wer }));
    return { id: 'tafel', x: 16, y: 34, w: 928, h: 302, titel: 'LEITSTAND · TESTEN IM SOFTWARE-LEBENSZYKLUS', knoten, kanten: [] };
  }
  const utFn = (sc) => { const m = sc && sc.name && /^(\w+)\(/.exec(sc.name); return m ? m[1] : null; };
  function utBild(v, ev, i, all, x, gut) {
    const t = utBasis(x), k = (id) => t.knoten.find((n) => n.id === id);
    k('unit').hl = 1;
    const sc = (ev && !ev.end && ev.scopes) || [], fns = sc.slice(1).map(utFn), g0 = (sc[0] && sc[0].vars) || v || {};
    const zl = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n').filter((l) => l) : [];
    const erg = zl.filter((l) => /^(OK|FEHLER) /.test(l));
    // Testfälle so, wie sie im Code stehen
    const tests = [17, 18, 19].map((n) => { const m = /pruefe\((-?\d+),\s*(-?\d+)\)/.exec(zeile(x, n, UT_PSEUDO[n - 1]) || ''); return m ? [m[1], m[2]] : null; });
    let aufrufe = 0;
    for (let j = 0; all && j <= i && j < all.length; j++) if (/^Aufruf: pruefe\(/.test(all[j].msg || '')) aufrufe++;
    const pf = sc.find((s) => utFn(s) === 'pruefe'), lauf = pf ? aufrufe - 1 : -1;
    tests.forEach((tf, j) => {
      let text = tf ? 'pruefe(' + tf[0] + ', ' + tf[1] + ')' : 'Test ' + (j + 1);
      if (j < erg.length) text += '\n' + (/^OK/.test(erg[j]) ? 'bestanden: ' : 'durchgefallen: ') + erg[j].replace(/^(OK|FEHLER) /, '');
      else if (j === lauf) text += '\nist = ' + fmt(pf.vars && pf.vars.ist) + ', erwartet ' + fmt(pf.vars && pf.vars.erwartet);
      else text += '\nnoch nicht gelaufen';
      t.knoten.push({ id: 't' + j, art: 'box', x: 290, y: 30 + j * 64, w: 372, h: 54, gr: 11, text, hl: j === lauf ? 1 : 0 });
    });
    if (fns.includes('rabattInCent')) k('code').hl = 1;
    const fertig = zl.find((l) => /Unit-Tests bestanden$/.test(l));
    t.knoten.push({ id: 'stand', art: 'notiz', x: 290, y: 226, w: 372, h: 42, gr: 11,
      text: fertig ? 'Ergebnis: ' + fertig : 'ok = ' + fmt(g0.ok) + (erg.length ? ', ' + erg.length + ' von 3 Tests gelaufen' : '') });
    t.knoten.push({ id: 'merk', art: 'notiz', x: 10, y: 162, w: 240, h: 106, gr: 11,
      text: 'Ein Unit-Test prüft eine\nFunktion für sich:\nEingabe rein, Ergebnis\nmit dem erwarteten\nWert vergleichen.' });
    const z = { teile: [], stationen: [], ablagen: [], laeuft: 0, bannerY: 346, warn: '', ok: '', tafel: t };
    if (x && x.versuch) ende(z, ev, x, gut);
    return z;
  }
  // Challenge: welche Teststufe die Antwort für die Abnahme durch den Betreiber nennt
  function utVorschau(w) {
    const t = utBasis(null), k = (id) => t.knoten.find((n) => n.id === id);
    k(['abnahme', 'unit', 'integ', 'system'][w]).hl = 1;
    t.knoten.push({ id: 'szene', art: 'notiz', x: 290, y: 30, w: 372, h: 100, gr: 11,
      text: 'Vor der Übergabe klickt der Shop-Betreiber\nden fertigen Shop selbst durch und\nunterschreibt, dass er den Vertrag erfüllt.\nDie Antwort ordnet das der markierten\nTeststufe zu.' });
    return { teile: [], stationen: [], ablagen: [], laeuft: 0, bannerY: 346, warn: '', ok: '', tafel: t };
  }
  SW.szene({
    welt: 'factory', thema: 'pss-sdlc',
    titel: 'Unit-Tests am Leitstand',
    kurz: 'Im Software-Lebenszyklus kommt nach der Implementierung der **Test**. Die kleinste Stufe ist der **Unit-Test**: Er prüft eine einzelne Funktion für sich. `pruefe` ruft den Prüfling `rabattInCent` mit einer Eingabe auf und vergleicht das Ergebnis mit dem erwarteten Wert. Getestet wird knapp unter der Grenze, genau an der Grenze und weit darüber. Ab 10000 Cent gibt es 10 % Rabatt.',
    pseudo: UT_PSEUDO.join('\n'),
    faelle: UT_FAELLE(false),
    languages: { java: UT_JAVA('RabattTest'), python: UT_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return utVorschau(x.wahl);
      return utBild(v, ev, i, all, x);
    },
    hud(v) { return [['eingabe', fmt(v && v.eingabe)], ['ist', fmt(v && v.ist)], ['erwartet', fmt(v && v.erwartet)], ['ok', fmt(v && v.ok)]]; },
    metapher: 'Ein Unit-Test ist wie die **Prüfung eines einzelnen Relais auf dem Prüfstand**, bevor es ins Auto kommt: Spannung anlegen und nachsehen, ob es schaltet. Klappt das, kommt der Kabelbaum dran (Integrationstest), dann das ganze Auto (Systemtest), und am Ende die Probefahrt mit dem Kunden (Abnahme).',
    beruf: 'Die sechs Phasen des SDLC: **Anforderungsanalyse, Entwurf, Implementierung, Test, Deployment, Wartung**. In der Testphase gibt es vier Stufen: **Unit-Test** (eine Methode, Entwickler, automatisch), **Integrationstest** (Zusammenspiel, z. B. Warenkorb und Datenbank), **Systemtest** (ganzer Shop gegen das Pflichtenheft) und **Abnahmetest** (der Auftraggeber). Grenzwerte gehören in jeden Unit-Test: knapp darunter und genau auf der Grenze.',
    notizen: {
      2: { bild: 'Der Prüfling: ab 10000 Cent gibt es Rabatt.' },
      8: { bild: 'Der Test ruft den Prüfling mit seiner Eingabe auf.' },
      9: { bild: 'Vergleich: Kommt heraus, was erwartet war?' },
      13: { bild: 'Abweichung: Der Test nennt Eingabe, Ergebnis und Erwartung.', beruf: 'Ein guter Testbericht sagt genau, was schiefging, nicht nur „kaputt“.' },
      18: { bild: 'Genau auf der Grenze: Hier fällt ein `>` statt `>=` auf.' },
      20: { bild: 'Zusammenfassung des Testlaufs.' }
    },
    aufgaben: [
      {
        titel: 'Der Vergleich im Test',
        text: 'Bau den Test: Ruf den Prüfling mit der Eingabe auf und vergleiche, was herauskommt, mit dem erwarteten Wert. Der Test muss auch einen Fehler im Prüfling finden.',
        geruest: UT_PSEUDO.slice(0, 7).concat(['  ist <- ...', '  WENN ... DANN'], UT_PSEUDO.slice(9)).join('\n'),
        vorschlaege: [
          ['rabattInCent(eingabe)', 'rabattInCent(erwartet)', 'erwartet'],
          ['ist = erwartet', 'ist = eingabe', 'erwartet = erwartet']
        ],
        faelle: UT_FAELLE(true),
        loesung: UT_PSEUDO.join('\n'),
        java: ohneMarken(UT_JAVA('Vergleich')), python: ohneMarken(UT_PY),
        bild(v, ev, i, all, x) { return utBild(v, ev, i, all, x, 'TEST FINDET FEHLER'); },
        hud(v) { return [['eingabe', fmt(v && v.eingabe)], ['ist', fmt(v && v.ist)], ['erwartet', fmt(v && v.erwartet)]]; },
        tipp: 'Ein Test, der immer bestanden ist, prüft nichts. Schau dir den Fall mit dem Fehler im Prüfling an: Der Test muss dort durchfallen.',
        erklaerung: '`ist <- rabattInCent(eingabe)` lässt den Prüfling wirklich rechnen. Mit `rabattInCent(erwartet)` bekommt er die falsche Eingabe, und mit `ist <- erwartet` rechnet er gar nicht mehr. `ist = erwartet` ist der eigentliche Vergleich. `ist = eingabe` vergleicht den Rabatt mit dem Betrag, und `erwartet = erwartet` ist immer wahr: Der Test besteht dann auch mit dem Fehler im Prüfling.'
      },
      {
        titel: 'Genau an der Grenze',
        text: 'Ab 10000 Cent gibt es 10 % Rabatt. Teste knapp unter der Grenze (9999 Cent, kein Rabatt) und genau auf der Grenze (10000 Cent).',
        geruest: UT_PSEUDO.slice(0, 16).concat(['ok <- ok + ...', 'ok <- ok + ...'], UT_PSEUDO.slice(18)).join('\n'),
        vorschlaege: [
          ['pruefe(9999, 0)', 'pruefe(9999, 999)', 'pruefe(5000, 0)'],
          ['pruefe(10000, 1000)', 'pruefe(10000, 0)', 'pruefe(1000, 100)']
        ],
        faelle: UT_FAELLE(true),
        loesung: UT_PSEUDO.join('\n'),
        java: ohneMarken(UT_JAVA('Grenzwerte')), python: ohneMarken(UT_PY),
        bild(v, ev, i, all, x) { return utBild(v, ev, i, all, x, 'GRENZWERTE GETESTET'); },
        hud(v) { return [['eingabe', fmt(v && v.eingabe)], ['ist', fmt(v && v.ist)], ['erwartet', fmt(v && v.erwartet)], ['ok', fmt(v && v.ok)]]; },
        tipp: 'Der erste Wert ist die Eingabe in Cent, der zweite der Rabatt, den du erwartest. Unter 10000 gibt es keinen Rabatt, ab 10000 ein Zehntel.',
        erklaerung: '`pruefe(9999, 0)` prüft knapp unter der Grenze: kein Rabatt. `pruefe(9999, 999)` erwartet einen Rabatt, den es dort nicht gibt, und `pruefe(5000, 0)` liegt weit weg von der Grenze. `pruefe(10000, 1000)` prüft genau auf der Grenze und findet so ein `>` statt `>=`. `pruefe(10000, 0)` erwartet dort fälschlich keinen Rabatt, und `pruefe(1000, 100)` erwartet Rabatt für 10 €.'
      }
    ],
    falle: 'Ein Test mit falscher Erwartung fällt durch, obwohl der Prüfling stimmt (Fall „Erwartung falsch notiert“). Wenn ein Test rot ist, wird **zuerst geprüft, ob die Erwartung stimmt**, und nicht die Funktion so lange verbogen, bis der Test grün wird.',
    challenge: {
      typ: 'wahl',
      frage: 'Vor der Übergabe klickt der Shop-Betreiber den fertigen Shop selbst durch und bestätigt mit seiner Unterschrift, dass der Vertrag erfüllt ist. Welche Teststufe ist das? Beim Auswählen leuchtet sie am Leitstand.',
      optionen: [
        { t: 'Abnahmetest', ok: true, warum: 'Der Auftraggeber prüft, ob der fertige Shop den Vertrag erfüllt.' },
        { t: 'Unit-Test', warum: 'Ein Unit-Test prüft eine einzelne Funktion und läuft beim Entwickler automatisch.' },
        { t: 'Integrationstest', warum: 'Der prüft das Zusammenspiel von Teilen, z. B. Warenkorb und Datenbank, und wird vom Entwicklerteam gemacht.' },
        { t: 'Systemtest', warum: 'Den macht das Testteam mit dem ganzen Shop gegen das Pflichtenheft, aber nicht der Auftraggeber.' }
      ],
      erklaerung: 'Von klein nach groß: Unit-Test, Integrationstest, Systemtest, Abnahmetest. Nur beim Abnahmetest testet der Auftraggeber selbst.'
    }
  });

  /* =====================================================================================================
   * Neon-Villa · SDLC: Dieselben Bauaufgaben einmal in Scrum-Sprints (jeder Sprint hat feste Stunden und endet mit
   * einem Review) und einmal im Wasserfall (alles nacheinander, eine Abnahme am Ende). Der Bauplan zeigt beide Wege.
   * ===================================================================================================== */
  const VS_PSEUDO = [
    'aufgaben <- ["Zimmer", "Küche", "Pool", "Garten"]',
    'stunden <- [48, 32, 64, 16]',
    'SPRINT_STUNDEN <- 80',
    'sprint <- 1',
    'rest <- SPRINT_STUNDEN',
    'summe <- 0',
    'i <- 0',
    'FÜR JEDES a IN aufgaben',
    '  WENN stunden[i] > rest DANN',
    '    sprint <- sprint + 1',
    '    rest <- SPRINT_STUNDEN',
    '  ENDE WENN',
    '  rest <- rest - stunden[i]',
    '  summe <- summe + stunden[i]',
    '  AUSGABE "Sprint " + TEXT(sprint) + ": " + a',
    '  i <- i + 1',
    'ENDE FÜR',
    'AUSGABE "Scrum:", sprint, "Reviews, das erste nach", SPRINT_STUNDEN, "Stunden"',
    'AUSGABE "Wasserfall: eine Abnahme nach", summe, "Stunden"'
  ];
  const VS_JAVA = (name) => [
    'public class ' + name + ' {',
    '    public static void main(String[] args) {',
    '        String[] aufgaben = {"Zimmer", "Küche", "Pool", "Garten"};  @1',
    '        int[] stunden = {48, 32, 64, 16};  @2',
    '        final int SPRINT_STUNDEN = 80;  @3',
    '        int sprint = 1;  @4',
    '        int rest = SPRINT_STUNDEN;  @5',
    '        int summe = 0;  @6',
    '        int i = 0;  @7',
    '        for (String a : aufgaben) {  @8',
    '            if (stunden[i] > rest) {  @9',
    '                sprint = sprint + 1;  @10',
    '                rest = SPRINT_STUNDEN;  @11',
    '            }  @12',
    '            rest = rest - stunden[i];  @13',
    '            summe = summe + stunden[i];  @14',
    '            System.out.println("Sprint " + sprint + ": " + a);  @15',
    '            i = i + 1;  @16',
    '        }  @17',
    '        System.out.println("Scrum: " + sprint + " Reviews, das erste nach " + SPRINT_STUNDEN + " Stunden");  @18',
    '        System.out.println("Wasserfall: eine Abnahme nach " + summe + " Stunden");  @19',
    '    }',
    '}'
  ];
  const VS_PY = [
    'aufgaben = ["Zimmer", "Küche", "Pool", "Garten"]  @1',
    'stunden = [48, 32, 64, 16]  @2',
    'SPRINT_STUNDEN = 80  @3',
    'sprint = 1  @4',
    'rest = SPRINT_STUNDEN  @5',
    'summe = 0  @6',
    'i = 0  @7',
    'for a in aufgaben:  @8',
    '    if stunden[i] > rest:  @9',
    '        sprint = sprint + 1  @10',
    '        rest = SPRINT_STUNDEN  @11',
    '    rest = rest - stunden[i]  @13',
    '    summe = summe + stunden[i]  @14',
    '    print("Sprint " + str(sprint) + ": " + a)  @15',
    '    i = i + 1  @16',
    'print("Scrum:", sprint, "Reviews, das erste nach", SPRINT_STUNDEN, "Stunden")  @18',
    'print("Wasserfall: eine Abnahme nach", summe, "Stunden")  @19'
  ];
  const VS_FAELLE = (mitAus) => [
    Object.assign({ name: 'Sprints mit 80 Stunden' }, mitAus ? { aus: 'Sprint 1: Zimmer\nSprint 1: Küche\nSprint 2: Pool\nSprint 2: Garten\nScrum: 2 Reviews, das erste nach 80 Stunden\nWasserfall: eine Abnahme nach 160 Stunden' } : {}),
    Object.assign({ name: 'Sprints mit 64 Stunden', ersetze: [['80', '64']] }, mitAus ? { aus: 'Sprint 1: Zimmer\nSprint 2: Küche\nSprint 3: Pool\nSprint 4: Garten\nScrum: 4 Reviews, das erste nach 64 Stunden\nWasserfall: eine Abnahme nach 160 Stunden' } : {}),
    Object.assign({ name: 'Neuer Wunsch: Sauna', ersetze: [['"Pool", "Garten"', '"Pool", "Garten", "Sauna"'], ['64, 16', '64, 16, 24']] }, mitAus ? { aus: 'Sprint 1: Zimmer\nSprint 1: Küche\nSprint 2: Pool\nSprint 2: Garten\nSprint 3: Sauna\nScrum: 3 Reviews, das erste nach 80 Stunden\nWasserfall: eine Abnahme nach 184 Stunden' } : {})
  ];
  const VS_PX = 3; // Pixel pro Stunde in der Wasserfall-Zeile
  function vsBasis() {
    const knoten = [
      { id: 'scrum', art: 'system', x: 0, y: 0, w: 600, h: 196, gr: 12, text: 'Scrum: jeder Sprint liefert ein fertiges Stück' },
      { id: 'wf', art: 'system', x: 0, y: 206, w: 600, h: 98, gr: 12, text: 'Wasserfall: am Stück, eine Abnahme' }
    ];
    return { id: 'tafel', x: 24, y: 54, w: 600, h: 330, titel: 'BAUPLAN · VILLA KOBALT IN SPRINTS ODER AM STÜCK', knoten, kanten: [] };
  }
  function vsSprint(t, s, titel, hl) {
    t.knoten.push({ id: 's' + s, art: 'system', x: 10 + (s - 1) * 147, y: 26, w: 137, h: 162, gr: 10, text: titel, hl: hl ? 0.35 : 0 });
  }
  function vsBild(v, ev, i, all, x, gut) {
    const t = vsBasis(), k = (id) => t.knoten.find((n) => n.id === id);
    const zl = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n').filter((l) => l) : [];
    const liste = v && Array.isArray(v.aufgaben) ? v.aufgaben.slice(0, 6) : [], std = v && Array.isArray(v.stunden) ? v.stunden : [];
    const imSprint = {};
    zl.forEach((l) => { const m = /^Sprint (\d+): (.*)$/.exec(l); if (m) (imSprint[m[1]] = imSprint[m[1]] || []).push(m[2]); });
    const aktiv = v && typeof v.sprint === 'number' ? v.sprint : 0;
    const zeilenNr = ev && !ev.end ? ev.line + 1 : 0, imLauf = zeilenNr >= 8 && zeilenNr <= 16;
    const n = Math.min(4, Math.max(aktiv, ...Object.keys(imSprint).map(Number), 0));
    for (let s = 1; s <= n; s++) {
      const frei = s !== aktiv ? ' · Review' : v && typeof v.rest === 'number' ? ' · frei ' + v.rest + ' h' : '';
      vsSprint(t, s, 'Sprint ' + s + frei, imLauf && s === aktiv && (zeilenNr === 10 || zeilenNr === 11));
      (imSprint[s] || []).slice(0, 3).forEach((name, j) => {
        const idx = liste.indexOf(name);
        t.knoten.push({ id: 'c' + s + '-' + j, art: 'box', x: 18 + (s - 1) * 147, y: 52 + j * 44, w: 121, h: 38, gr: 11,
          text: name + '\n' + fmt(std[idx]) + ' h', hl: imLauf && v.a === name && zeilenNr >= 15 ? 1 : 0 });
      });
    }
    // Aufgabe, die gerade geprüft wird und noch keinen Sprint hat
    if (imLauf && v.a !== undefined && !zl.some((l) => l.endsWith(': ' + v.a)) && n) {
      t.knoten.push({ id: 'pruef', art: 'notiz', x: 330, y: 208, w: 260, h: 20, gr: 11, text: 'prüft: ' + v.a + ' (' + fmt(std[v.i]) + ' h)' });
    }
    // Wasserfall: so viele Aufgaben am Stück, wie summe schon Stunden hat
    const summe = v && typeof v.summe === 'number' ? v.summe : 0;
    let lauf = 0;
    liste.forEach((name, j) => {
      const h = std[j];
      if (typeof h !== 'number' || lauf + h > summe) return;
      t.knoten.push({ id: 'w' + j, art: 'box', x: 10 + lauf * VS_PX, y: 234, w: h * VS_PX - 4, h: 32, gr: 10, text: name });
      lauf += h;
    });
    t.knoten.push({ id: 'abn', art: 'text', x: 10, y: 272, w: 580, h: 22, gr: 11, farbe: 'leise',
      text: 'summe = ' + fmt(v && v.summe) + ' h' + (zl.some((l) => /^Wasserfall/.test(l)) ? ', erst dann sieht die Vermieterin die Villa' : '') });
    if (zl.some((l) => /^Scrum:/.test(l)) && !zl.some((l) => /^Wasserfall/.test(l))) k('scrum').hl = 0.35;
    if (zl.some((l) => /^Wasserfall/.test(l))) k('wf').hl = 0.35;
    const fertig = Object.values(imSprint).reduce((s, a) => s + a.length, 0);
    const villen = [{ id: 'kobalt', x: 790, s: 1, name: 'Villa Kobalt', typ: 'villa', farbe: '#ff3df0', zimmer: Math.min(6, fertig),
      schild: ['fertig: ' + fertig + ' von ' + liste.length].concat(aktiv ? ['Sprint ' + aktiv] : []), hl: imLauf && zeilenNr === 15 ? 1 : 0 }];
    const z = { tafel: t, villen, warn: '', ok: '' };
    if (x && x.versuch) ende(z, ev, x, gut);
    return z;
  }
  // Challenge: welches Vorgehen die Antwort für den Bau mit festen Vorgaben wählt
  function vsVorschau(w) {
    const t = vsBasis(), k = (id) => t.knoten.find((n) => n.id === id);
    vsSprint(t, 1, 'Sprint 1 · Review'); vsSprint(t, 2, 'Sprint 2 · Review');
    [['Zimmer', 1, 0], ['Küche', 1, 1], ['Pool', 2, 0], ['Garten', 2, 1]].forEach(([n, s, j]) => t.knoten.push({ id: 'c' + n, art: 'box', x: 18 + (s - 1) * 147, y: 52 + j * 44, w: 121, h: 38, gr: 11, text: n }));
    let lauf = 0;
    [['Zimmer', 48], ['Küche', 32], ['Pool', 64], ['Garten', 16]].forEach(([n, h]) => { t.knoten.push({ id: 'w' + n, art: 'box', x: 10 + lauf * VS_PX, y: 234, w: h * VS_PX - 4, h: 32, gr: 10, text: n }); lauf += h; });
    if (w === 0) k('wf').hl = 0.35;
    else if (w === 1) k('scrum').hl = 0.35;
    else t.knoten.push({ id: 'claim', art: 'notiz', x: 310, y: 40, w: 280, h: 60, gr: 11, hl: 0.35,
      text: w === 2 ? 'Laut Antwort: kein Plan, einfach\nlosbauen und Fehler flicken' : 'Laut Antwort: erst bauen, die\nVorgaben danach aufschreiben' });
    return { tafel: t, villen: [], warn: '', ok: '' };
  }
  SW.szene({
    welt: 'villa', thema: 'pss-sdlc',
    titel: 'Villa Kobalt: Sprints oder am Stück',
    kurz: 'Vier Bauaufgaben für die Villa Kobalt, jede mit geschätzten Stunden. Mit **Scrum** kommen sie in **Sprints** zu je 80 Stunden. Passt eine Aufgabe nicht mehr hinein, beginnt der nächste Sprint, und nach jedem Sprint sieht die Vermieterin beim **Review**, was fertig ist. Im **Wasserfall** läuft alles nacheinander, und die Vermieterin sieht die Villa erst bei der **Abnahme** am Ende.',
    pseudo: VS_PSEUDO.join('\n'),
    faelle: VS_FAELLE(false),
    languages: { java: VS_JAVA('Sprints'), python: VS_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return vsVorschau(x.wahl);
      return vsBild(v, ev, i, all, x);
    },
    hud(v) { return [['a', fmt(v && v.a)], ['sprint', fmt(v && v.sprint)], ['rest', v && typeof v.rest === 'number' ? v.rest + ' h' : '–'], ['summe', v && typeof v.summe === 'number' ? v.summe + ' h' : '–']]; },
    metapher: 'Der Wasserfall ist wie ein **Hausbau mit Schlüsselübergabe**: Die Vermieterin bekommt die Villa erst, wenn alles fertig ist. Scrum ist wie ein **Umbau Raum für Raum**: Nach jeder Etappe geht sie durch, und wenn ihr noch eine Sauna einfällt, kommt die einfach in eine spätere Etappe.',
    beruf: 'Der **SDLC** hat sechs Phasen: Anforderungsanalyse, Entwurf, Implementierung, Test, Deployment und Wartung. Im **Wasserfallmodell** laufen sie streng nacheinander, Änderungen sind teuer. Das passt, wenn die Anforderungen von Anfang an feststehen. In **Scrum** liefert jeder Sprint (1 bis 4 Wochen) ein lauffähiges Stück, der Kunde ist bei jedem Review dabei, und neue Wünsche kommen ins Backlog.',
    notizen: {
      3: { bild: 'Jeder Sprint hat dieselbe feste Zeit.' },
      9: { bild: 'Passt die Aufgabe nicht mehr in die freie Zeit, beginnt ein neuer Sprint.', beruf: 'Ein Sprint wird nicht verlängert, die Aufgabe wartet auf den nächsten.' },
      13: { bild: 'Die Aufgabe verbraucht Zeit im laufenden Sprint.' },
      14: { bild: 'Im Wasserfall zählen nur die Stunden bis zur einen Abnahme.' },
      18: { bild: 'Mit Scrum sieht die Vermieterin schon nach dem ersten Sprint etwas Fertiges.' }
    },
    aufgaben: [
      {
        titel: 'Der nächste Sprint',
        text: 'Passt eine Aufgabe nicht mehr in die freie Zeit des laufenden Sprints, beginnt der nächste Sprint mit voller Zeit. Was genau hineinpasst, bleibt im laufenden Sprint.',
        geruest: VS_PSEUDO.slice(0, 8).concat(['  WENN ... DANN', VS_PSEUDO[9], '    rest <- ...'], VS_PSEUDO.slice(11)).join('\n'),
        vorschlaege: [
          ['stunden[i] > rest', 'stunden[i] >= rest', 'rest > 0'],
          ['SPRINT_STUNDEN', '0', 'rest + SPRINT_STUNDEN']
        ],
        faelle: VS_FAELLE(true),
        loesung: VS_PSEUDO.join('\n'),
        java: ohneMarken(VS_JAVA('NeuerSprint')), python: ohneMarken(VS_PY),
        bild(v, ev, i, all, x) { return vsBild(v, ev, i, all, x, 'SPRINTS RICHTIG GEPLANT'); },
        hud(v) { return [['a', fmt(v && v.a)], ['sprint', fmt(v && v.sprint)], ['rest', v && typeof v.rest === 'number' ? v.rest + ' h' : '–']]; },
        tipp: 'Die Küche braucht 32 Stunden, und im ersten Sprint sind nach dem Zimmer genau 32 frei. Sie passt also noch hinein. Ein neuer Sprint startet mit seiner vollen Zeit, nicht mit dem Rest des alten.',
        erklaerung: '`stunden[i] > rest` startet einen neuen Sprint nur, wenn die Aufgabe wirklich nicht mehr passt. Mit `>=` fliegt die Küche raus, obwohl sie genau passt, und `rest > 0` startet gleich beim ersten Zimmer einen neuen Sprint. `rest <- SPRINT_STUNDEN` gibt dem neuen Sprint seine volle Zeit. Mit `0` ist er sofort überbucht, und `rest + SPRINT_STUNDEN` schiebt die Reststunden des alten Sprints in den neuen.'
      },
      {
        titel: 'Review oder Abnahme',
        text: 'Zähle für den Wasserfall die Stunden aller Aufgaben zusammen, bis zur einen Abnahme. Gib für Scrum aus, nach wie vielen Stunden die Vermieterin das erste Review sieht.',
        geruest: VS_PSEUDO.slice(0, 13).concat(['  summe <- ...'], VS_PSEUDO.slice(14, 17), ['AUSGABE "Scrum:", sprint, "Reviews, das erste nach", ..., "Stunden"', VS_PSEUDO[18]]).join('\n'),
        vorschlaege: [
          ['summe + stunden[i]', 'summe + 1', 'stunden[i]'],
          ['SPRINT_STUNDEN', 'summe', 'rest']
        ],
        faelle: VS_FAELLE(true),
        loesung: VS_PSEUDO.join('\n'),
        java: ohneMarken(VS_JAVA('Review')), python: ohneMarken(VS_PY),
        bild(v, ev, i, all, x) { return vsBild(v, ev, i, all, x, 'BEIDE WEGE GERECHNET'); },
        hud(v) { return [['a', fmt(v && v.a)], ['summe', v && typeof v.summe === 'number' ? v.summe + ' h' : '–']]; },
        tipp: 'Der Wasserfall braucht die Summe aller Stunden. Das erste Review kommt am Ende des ersten Sprints, und der dauert immer gleich lang.',
        erklaerung: '`summe + stunden[i]` zählt alle Stunden bis zur Abnahme. `summe + 1` zählt nur Aufgaben, und `stunden[i]` behält nur die letzte. Das erste Review kommt nach einem vollen Sprint, also nach `SPRINT_STUNDEN`. Mit `summe` stünde dort die Zeit bis zum Ende des ganzen Baus, und `rest` ist die freie Zeit, die im letzten Sprint übrig bleibt.'
      }
    ],
    falle: 'Scrum ist nicht „ohne Plan“. Jeder Sprint hat eine **feste Länge** und einen geplanten Inhalt, und der Sprint wird nicht verlängert, wenn etwas nicht passt. Agil heißt: Neue Wünsche (die Sauna) kommen ins Backlog und in einen späteren Sprint, nicht mitten in den laufenden.',
    challenge: {
      typ: 'wahl',
      frage: 'Eine Villa wird nach Bauauflagen der Gemeinde gebaut: Alle Vorgaben stehen vorher fest und ändern sich nicht. Welches Vorgehen passt am besten? Beim Auswählen leuchtet auf dem Bauplan, was die Antwort wählt.',
      optionen: [
        { t: 'Wasserfall: Phasen nacheinander, jede wird abgenommen, Abnahme am Ende', ok: true, warum: 'Feste Anforderungen lassen sich sauber in Phasen planen und abnehmen.' },
        { t: 'Scrum mit Sprints, weil agil immer die bessere Wahl ist', warum: 'Scrum lohnt sich, wenn sich Anforderungen weiterentwickeln. Hier ändert sich nichts, was ein Review umplanen müsste.' },
        { t: 'Ohne Plan losbauen und Fehler flicken, wenn sie auftauchen', warum: 'Das ist Code-and-Fix: kein Vorgehensmodell, sondern das, wovor beide Modelle schützen.' },
        { t: 'Erst bauen und die Vorgaben danach aufschreiben', warum: 'Die Anforderungsanalyse ist Phase 1. Wer danach erst aufschreibt, prüft gegen nichts.' }
      ],
      erklaerung: 'Wasserfall, wenn die Anforderungen von Anfang an feststehen (z. B. behördliche Vorgaben). Scrum, wenn sie sich mit dem Projekt weiterentwickeln (z. B. ein neuer Onlineshop).'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
