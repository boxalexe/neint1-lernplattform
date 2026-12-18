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
   * Knoten ohne Zeilen dazwischen (Zusammenführung). opt.ende: Endknoten, der am Programmende leuchtet. */
  function fluss(basis, ev, i, all, opt) {
    const o = opt || {}, zuK = {};
    basis.knoten.forEach((k) => (k.zeilen || []).forEach((z) => { zuK[z] = k.id; }));
    const seq = [];
    for (let k = 0; k <= i && k < (all || []).length; k++) {
      const e = all[k]; if (e.end) continue;
      const id = zuK[e.line + 1]; if (id && seq[seq.length - 1] !== id) seq.push(id);
    }
    if (ev && ev.end && o.ende && seq[seq.length - 1] !== o.ende) seq.push(o.ende);
    const cur = seq[seq.length - 1] || null, prev = seq.length > 1 ? seq[seq.length - 2] : o.start || null;
    const ohne = new Set(basis.knoten.filter((k) => !(k.zeilen || []).length && k.id !== o.ende && k.id !== o.start).map((k) => k.id));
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
})(typeof window !== 'undefined' ? window : globalThis);
