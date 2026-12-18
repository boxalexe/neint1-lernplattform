/* Szenen der Welt „IT-Fabrik“ (docs/spielwiese.md). Java und Python prüft tools/code-lernen/spielwiese-check.js. */
(function (g) {
  'use strict';
  const SW = g.Spielwiese;
  const euro = (c) => (typeof c === 'number' ? (c / 100).toFixed(2).replace('.', ',') + ' €' : '–');
  const TYP = { GPU: 'gpu', RAM: 'ram', SSD: 'ssd', CPU: 'cpu' };
  const TYPEN = ['gpu', 'ram', 'ssd', 'cpu', 'board'];
  // Am Ende einer eigenen Lösung: Stimmt die Ausgabe mit dem Fall überein? Fehler zeigt die Bühne immer an.
  const endkontrolle = (z, ev, x, gut) => {
    if (ev && ev.error) { z.ok = ''; z.warn = x && x.endlos ? 'ENDLOSSCHLEIFE' : 'FEHLER IN ZEILE ' + (ev.line + 1); return; }
    if (!ev || !ev.end || !x || !x.fall || x.fall.aus === undefined) return;
    if ((ev.out || '').trim() === x.fall.aus) { z.warn = ''; z.ok = gut || 'AUSGABE STIMMT'; } else { z.ok = ''; z.warn = 'AUSGABE WEICHT AB'; }
  };
  SW.fabrik = { euro, endkontrolle, TYP, TYPEN }; // gemeinsam mit szenen-fabrik-pseudo.js

  /* ---------- Sequenzdiagramm aus dem echten Ablauf: Aufrufe (ruf) und Rückgaben (rueck) des Interpreters ----------
   * Fragmente kommen aus dem Code: Ein Aufruf in einem FÜR/SOLANGE-Block liegt im loop, in einem WENN-Block im opt. */
  const ICON = { Shop: 'shop', Lager: 'lager', Zahlung: 'zahlung', Versand: 'versand' };
  const MAX_PFEILE = 12;
  function bloecke(quelle) {
    const ind = (l) => l.match(/^\s*/)[0].length, res = quelle.map(() => null);
    quelle.forEach((l, k) => {
      const t = l.trim(); let m, art = null, text = '';
      if ((m = /^FÜR\s+JEDES\s+(.+?)\s+IN\s+(.+)$/i.exec(t))) { art = 'loop'; text = '[für jedes ' + m[1] + ' in ' + m[2] + ']'; }
      else if ((m = /^FÜR\s+(\S+)\s+VON\s+(.+?)\s+(?:ABWÄRTS\s+)?BIS\s+(.+?)(?:\s+SCHRITT.*)?$/i.exec(t))) { art = 'loop'; text = '[' + m[1] + ' = ' + m[2] + ' … ' + m[3] + ']'; }
      else if ((m = /^SOLANGE\s+(.+)$/i.exec(t))) { art = 'loop'; text = '[' + m[1] + ']'; }
      else if (/^WIEDERHOLE$/i.test(t)) art = 'loop';
      else if ((m = /^WENN\s+(.+?)\s+DANN$/i.exec(t))) { art = 'opt'; text = '[' + m[1] + ']'; }
      if (!art) return;
      const i0 = ind(l);
      for (let j = k + 1; j < quelle.length; j++) { if (!quelle[j].trim()) continue; if (ind(quelle[j]) <= i0) break; res[j] = { kopf: k, art, text }; }
    });
    return res;
  }
  const argText = (w) => (Array.isArray(w) ? (w.length > 3 ? '[…' + w.length + ']' : '[' + w.map(argText).join(', ') + ']') : typeof w === 'string' ? '"' + w + '"' : w === true ? 'WAHR' : w === false ? 'FALSCH' : w === null || w === undefined ? 'NICHTS' : typeof w === 'object' && 'obj' in w ? w.obj + '#' + w.id : String(w));
  function seqBild(v, ev, i, all, x, teilnehmer) {
    const tn = (r) => (r ? r.obj + '#' + r.id : 'kunde');
    const teil = (teilnehmer || [{ id: 'kunde', name: 'Kunde', icon: 'person' }]).map((p) => Object.assign({}, p));
    const klasse = {}; // Lebenslinie je Objekt; vorgegebene Teilnehmer werden über den Klassennamen zugeordnet
    const linie = (r) => {
      if (!r) return 'kunde';
      const key = tn(r);
      if (klasse[key]) return klasse[key];
      const frei = teil.find((p) => p.klasse === r.obj && !p.belegt);
      if (frei) { frei.belegt = true; klasse[key] = frei.id; return frei.id; }
      if (teil.length < 6) teil.push({ id: key, name: ':' + r.obj, icon: ICON[r.obj] || 'versand', belegt: true });
      klasse[key] = teil.length < 6 ? key : teil[teil.length - 1].id;
      return klasse[key];
    };
    const bl = bloecke(x.quelle || []);
    let msgs = [];
    for (let k = 0; k <= i && k < all.length; k++) {
      const e = all[k];
      if (e.ruf && !e.ruf.ctor) msgs.push({ id: 'm' + k, von: linie(e.ruf.von), an: linie(e.ruf.an), text: e.ruf.methode + '(' + e.ruf.args.map(argText).join(', ') + ')', zeile: e.ruf.zeile });
      if (e.rueck && !e.rueck.ctor && e.rueck.wert !== null && e.rueck.wert !== undefined) msgs.push({ id: 'm' + k, von: linie(e.rueck.von), an: linie(e.rueck.an), text: argText(e.rueck.wert), antwort: true, zeile: e.line });
    }
    // bei langen Abläufen nur die letzten Pfeile, damit nichts übereinander liegt
    if (msgs.length > MAX_PFEILE) msgs = msgs.slice(msgs.length - MAX_PFEILE);
    const fragmente = [];
    msgs.forEach((m, k) => {
      const b = m.zeile !== undefined ? bl[m.zeile] : null, last = fragmente[fragmente.length - 1];
      if (!b) return;
      if (last && last.kopf === b.kopf && last.bis === k - 1) last.bis = k;
      else fragmente.push({ id: 'f' + b.kopf + '-' + k, kopf: b.kopf, art: b.art, text: b.text, von: k, bis: k });
    });
    const aktiv = ev && (ev.ruf || ev.rueck) ? 'm' + i : null;
    const z = { ansicht: 'sequenz', seq: { teilnehmer: teil, nachrichten: msgs, fragmente, aktiv, banner: true }, warn: '', ok: '' };
    endkontrolle(z, ev, x, 'BESTELLUNG RICHTIG ABGEWICKELT');
    return z;
  }
  const seqHud = (v, ev) => (ev && ev.ruf && !ev.ruf.ctor ? [['Aufruf', ev.ruf.methode + '(' + ev.ruf.args.map(argText).join(', ') + ')']] : ev && ev.rueck && !ev.rueck.ctor ? [['Antwort', ev.rueck.wert === null ? '–' : argText(ev.rueck.wert)]] : [['betrag', v.betrag !== undefined ? v.betrag + ' ct' : '–']]);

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
    aufgaben: [
      {
        titel: 'Das teuerste Teil finden',
        text: 'Die Kasse sucht den höchsten Preis im Auftrag, so wie beim **Hochsprung** die Bestmarke: Der erste Preis legt die Latte. Jeder weitere wird mit der **bisherigen** Bestmarke verglichen, und nur wer drüber kommt, wird die neue. Ergänze Vergleich und Übernahme. Geprüft wird mit vier Listen, auch mit nur einem einzigen Teil.',
        geruest: 'preise <- [54900, 8990, 6490, 29900]\nhoechster <- preise[0]\nFÜR i VON 1 BIS LÄNGE(preise) - 1\n  WENN ... DANN\n    hoechster <- ...\n  ENDE WENN\nENDE FÜR\nAUSGABE "Teuerstes Teil:", hoechster, "Cent"',
        vorschlaege: [
          ['preise[i] > hoechster', 'preise[i] < hoechster', 'preise[i] > preise[0]'],
          ['preise[i]', 'i']
        ],
        faelle: [
          { name: 'Auftrag wie oben', aus: 'Teuerstes Teil: 54900 Cent' },
          { name: 'Teuerstes ganz hinten', ersetze: [['54900, 8990, 6490, 29900', '8990, 6490, 29900, 54900']], aus: 'Teuerstes Teil: 54900 Cent' },
          { name: 'Teuerstes in der Mitte', ersetze: [['54900, 8990, 6490, 29900', '6490, 29900, 8990']], aus: 'Teuerstes Teil: 29900 Cent' },
          { name: 'nur ein Teil', ersetze: [['54900, 8990, 6490, 29900', '6490']], aus: 'Teuerstes Teil: 6490 Cent' }
        ],
        muss: [[/^\s*WENN\b/m, 'Der Vergleich gehört in ein `WENN` innerhalb der Schleife.']],
        loesung: 'preise <- [54900, 8990, 6490, 29900]\nhoechster <- preise[0]\nFÜR i VON 1 BIS LÄNGE(preise) - 1\n  WENN preise[i] > hoechster DANN\n    hoechster <- preise[i]\n  ENDE WENN\nENDE FÜR\nAUSGABE "Teuerstes Teil:", hoechster, "Cent"',
        java: [
          'public class Hoechstpreis {',
          '    public static void main(String[] args) {',
          '        int[] preise = {54900, 8990, 6490, 29900};',
          '        int hoechster = preise[0];',
          '        for (int i = 1; i <= preise.length - 1; i++) {',
          '            if (preise[i] > hoechster) {',
          '                hoechster = preise[i];',
          '            }',
          '        }',
          '        System.out.println("Teuerstes Teil: " + hoechster + " Cent");',
          '    }',
          '}'
        ],
        python: [
          'preise = [54900, 8990, 6490, 29900]',
          'hoechster = preise[0]',
          'for i in range(1, len(preise)):',
          '    if preise[i] > hoechster:',
          '        hoechster = preise[i]',
          'print("Teuerstes Teil:", hoechster, "Cent")'
        ],
        bild(v, ev, i, all, x) {
          const preise = Array.isArray(v.preise) ? v.preise : [], fertig = !!(ev && ev.end);
          const schleife = typeof v.i === 'number' && !fertig && v.i < preise.length;
          const z = {
            laeuft: schleife ? 1 : 0.2, teile: [], warn: '', ok: '',
            stationen: [{ id: 'kasse', x: 480, name: 'VERGLEICH', anzeige: typeof v.hoechster === 'number' ? 'MAX ' + euro(v.hoechster) : '–', led: ev && ev.error ? 'rot' : schleife ? 'gelb' : v.hoechster !== undefined ? 'gruen' : 'aus', scan: schleife ? 1 : 0 }],
            ablagen: [{ id: 'auftrag', x: 110, name: 'AUFTRAG', anzahl: preise.length + ' Teile' }]
          };
          preise.forEach((p, k) => z.teile.push({
            id: 'p' + k, typ: TYPEN[k % TYPEN.length], x: schleife ? 480 + (k - v.i) * 150 : 180 + k * 150, index: k,
            label: (p === v.hoechster ? 'MAX ' : '') + euro(p), status: schleife && k === v.i ? 'scan' : 'ok'
          }));
          endkontrolle(z, ev, x, 'HÖCHSTPREIS GEFUNDEN');
          return z;
        },
        hud(v) { return [['i', v.i !== undefined ? String(v.i) : '–'], ['preise[i]', Array.isArray(v.preise) && typeof v.i === 'number' && v.preise[v.i] !== undefined ? v.preise[v.i] + ' ct' : '–'], ['hoechster', v.hoechster !== undefined ? v.hoechster + ' ct' : '–']]; },
        tipp: 'Verglichen wird mit der **aktuellen** Bestmarke, nicht mit dem ersten Sprung. Und auf die Anzeigetafel kommt die Höhe, nicht die Startnummer: `preise[i]` ist der Preis, `i` nur das Fach, in dem er liegt.',
        erklaerung: 'Das ist der Standardalgorithmus **Maximum**: mit dem ersten Element starten, ab Index 1 vergleichen, bei `>` übernehmen. Das Gegenstück **Minimum** ändert nur den Vergleich auf `<`. Wer mit `preise[0]` statt mit `hoechster` vergleicht, übernimmt am Ende einfach den letzten Preis, der über dem ersten liegt, auch wenn vorher schon ein höherer kam. Bei nur einem Teil läuft die Schleife kein einziges Mal, und der erste Preis ist schon das Ergebnis.'
      },
      {
        titel: 'Warteschlange am Band (FIFO)',
        text: 'Das Band ist eine **Schlange an der Supermarktkasse**: Wer neu kommt, stellt sich hinten an, bedient wird immer, wer vorne steht. Das heißt **First In, First Out** (FIFO). Häng die SSD hinten an und lass die Kasse das vorderste Teil vom Band nehmen.',
        geruest: 'band <- ["GPU", "RAM"]\n...\nkasse <- ...\nAUSGABE "Gescannt:", kasse\nAUSGABE "Als Nächstes:", band[0], "| noch", LÄNGE(band), "Teile"',
        vorschlaege: [
          ['ANHÄNGEN(band, "SSD")', 'band <- ["SSD"]'],
          ['ERSTES_ENTFERNEN(band)', 'LETZTES_ENTFERNEN(band)', 'band[0]']
        ],
        faelle: [
          { name: 'GPU und RAM auf dem Band', aus: 'Gescannt: GPU\nAls Nächstes: RAM | noch 2 Teile' },
          { name: 'nur eine CPU auf dem Band', ersetze: [['"GPU", "RAM"', '"CPU"']], aus: 'Gescannt: CPU\nAls Nächstes: SSD | noch 1 Teile' }
        ],
        loesung: 'band <- ["GPU", "RAM"]\nANHÄNGEN(band, "SSD")\nkasse <- ERSTES_ENTFERNEN(band)\nAUSGABE "Gescannt:", kasse\nAUSGABE "Als Nächstes:", band[0], "| noch", LÄNGE(band), "Teile"',
        java: [
          'import java.util.ArrayList;',
          'import java.util.List;',
          '',
          'public class Warteschlange {',
          '    public static void main(String[] args) {',
          '        List<String> band = new ArrayList<>(List.of("GPU", "RAM"));',
          '        band.add("SSD");                 // hinten anstellen',
          '        String kasse = band.remove(0);   // vorne herausnehmen',
          '        System.out.println("Gescannt: " + kasse);',
          '        System.out.println("Als Nächstes: " + band.get(0) + " | noch " + band.size() + " Teile");',
          '    }',
          '}'
        ],
        python: [
          'band = ["GPU", "RAM"]',
          'band.append("SSD")   # hinten anstellen',
          'kasse = band.pop(0)  # vorne herausnehmen',
          'print("Gescannt:", kasse)',
          'print("Als Nächstes:", band[0], "| noch", len(band), "Teile")'
        ],
        bild(v, ev, i, all, x) {
          // vorne (Index 0) liegt rechts, direkt vor der Kasse; hinten angehängt wird links
          const band = Array.isArray(v.band) ? v.band : [], vorne = 620;
          const z = {
            laeuft: 0.4, teile: [], warn: '', ok: '',
            stationen: [{ id: 'kasse', x: 800, name: 'KASSE', anzeige: typeof v.kasse === 'string' ? v.kasse : '–', led: ev && ev.error ? 'rot' : v.kasse !== undefined ? 'gruen' : 'aus', scan: v.kasse !== undefined && !(ev && ev.end) ? 1 : 0 }],
            ablagen: [{ id: 'band', x: 110, name: 'BAND', anzahl: band.length + ' Teile' }]
          };
          band.forEach((n, k) => z.teile.push({ id: 't-' + n, typ: TYP[n] || 'board', x: vorne - k * 150, index: k, label: k === 0 ? 'vorne' : k === band.length - 1 ? 'hinten' : '' }));
          if (typeof v.kasse === 'string') z.teile.push({ id: 't-' + v.kasse, typ: TYP[v.kasse] || 'board', x: 800, hoch: 0, label: 'gescannt', status: 'scan', index: null });
          endkontrolle(z, ev, x, 'FIFO: WER ZUERST KAM, WIRD ZUERST GESCANNT');
          return z;
        },
        hud(v) { return [['band', Array.isArray(v.band) ? '[' + v.band.join(', ') + ']' : '–'], ['kasse', v.kasse !== undefined ? String(v.kasse) : '–']]; },
        tipp: '`band <- ["SSD"]` schickt die ganze Schlange nach Hause. Und die Kasse soll das Teil **vom Band nehmen**, nicht nur anschauen: `band[0]` liest nur, das Teil bliebe liegen.',
        erklaerung: '`ANHÄNGEN` plus `ERSTES_ENTFERNEN` ist eine **Warteschlange** (Queue, FIFO), in Java `add` und `remove(0)` bzw. `Queue` mit `offer`/`poll`, in Python `append` und `pop(0)`. Das Gegenstück `LETZTES_ENTFERNEN` macht daraus einen **Stapel** (Stack, LIFO), wie ein Tellerstapel: Der zuletzt draufgelegte Teller kommt zuerst wieder runter.'
      }
    ],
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

  // Code der Sequenz-Aufgaben: oben der Kunde (Hauptprogramm), dann der Shop, unten die vorgegebenen Stationen
  const SHOP_MAIN = ['EINGABE betrag', 'shop <- NEU Shop()', 'nr <- shop.bestellen(["GPU", "RAM"], betrag)', 'AUSGABE "Sendung:", nr', ''];
  const SHOP_KLASSE = (mitte) => [
    'KLASSE Shop',
    '  - lager: Lager <- NEU Lager()',
    '  - zahlung: Zahlung <- NEU Zahlung()',
    '  - versand: Versand <- NEU Versand()',
    '  + METHODE bestellen(teile, betrag)',
    '    FÜR JEDES t IN teile'
  ].concat(mitte, ['    ENDE WENN', '    GIB ZURÜCK "abgelehnt"', '  ENDE METHODE', 'ENDE KLASSE', '']);
  const STATIONEN = [
    '// Ab hier vorgegeben: die anderen Stationen',
    'METHODE Lager.reservieren(teil)',
    '  AUSGABE "Lager:", teil, "reserviert"',
    '  GIB ZURÜCK WAHR',
    'ENDE METHODE',
    'METHODE Zahlung.abbuchen(cent)',
    '  ok <- cent <= 100000',
    '  WENN ok DANN',
    '    AUSGABE "Zahlung:", cent, "Cent abgebucht"',
    '  SONST',
    '    AUSGABE "Zahlung:", cent, "Cent abgelehnt"',
    '  ENDE WENN',
    '  GIB ZURÜCK ok',
    'ENDE METHODE',
    'METHODE Versand.verpacken(teile)',
    '  AUSGABE "Versand:", LÄNGE(teile), "Teile verpackt"',
    '  GIB ZURÜCK "SN-4711"',
    'ENDE METHODE'
  ];
  const SHOP_LOESUNG = SHOP_MAIN.concat(SHOP_KLASSE(['      lager.reservieren(t)', '    ENDE FÜR', '    ok <- zahlung.abbuchen(betrag)', '    WENN ok DANN', '      GIB ZURÜCK versand.verpacken(teile)']), STATIONEN).join('\n');
  const SEQ_TEIL = [
    { id: 'kunde', name: 'Kunde', icon: 'person' }, { id: 'shop', name: ':Shop', icon: 'shop', klasse: 'Shop' }, { id: 'lager', name: ':Lager', icon: 'lager', klasse: 'Lager' },
    { id: 'zahlung', name: ':Zahlung', icon: 'zahlung', klasse: 'Zahlung' }, { id: 'versand', name: ':Versand', icon: 'versand', klasse: 'Versand' }
  ];
  const SHOP_JAVA = [
    'import java.util.List;',
    'import java.util.Scanner;',
    '',
    'class Lager {',
    '    boolean reservieren(String teil) {',
    '        System.out.println("Lager: " + teil + " reserviert");',
    '        return true;',
    '    }',
    '}',
    '',
    'class Zahlung {',
    '    boolean abbuchen(int cent) {',
    '        boolean ok = cent <= 100000;',
    '        System.out.println("Zahlung: " + cent + " Cent " + (ok ? "abgebucht" : "abgelehnt"));',
    '        return ok;',
    '    }',
    '}',
    '',
    'class Versand {',
    '    String verpacken(List<String> teile) {',
    '        System.out.println("Versand: " + teile.size() + " Teile verpackt");',
    '        return "SN-4711";',
    '    }',
    '}',
    '',
    'class Shop {',
    '    private final Lager lager = new Lager();',
    '    private final Zahlung zahlung = new Zahlung();',
    '    private final Versand versand = new Versand();',
    '',
    '    String bestellen(List<String> teile, int betrag) {',
    '        for (String t : teile) {',
    '            lager.reservieren(t);',
    '        }',
    '        boolean ok = zahlung.abbuchen(betrag);',
    '        if (ok) {',
    '            return versand.verpacken(teile);',
    '        }',
    '        return "abgelehnt";',
    '    }',
    '}',
    '',
    'public class Bestellen {',
    '    public static void main(String[] args) {',
    '        int betrag = new Scanner(System.in).nextInt();',
    '        Shop shop = new Shop();',
    '        String nr = shop.bestellen(List.of("GPU", "RAM"), betrag);',
    '        System.out.println("Sendung: " + nr);',
    '    }',
    '}'
  ];
  const SHOP_PY = [
    'class Lager:',
    '    def reservieren(self, teil):',
    '        print("Lager:", teil, "reserviert")',
    '        return True',
    '',
    '',
    'class Zahlung:',
    '    def abbuchen(self, cent):',
    '        ok = cent <= 100000',
    '        print("Zahlung:", cent, "Cent", "abgebucht" if ok else "abgelehnt")',
    '        return ok',
    '',
    '',
    'class Versand:',
    '    def verpacken(self, teile):',
    '        print("Versand:", len(teile), "Teile verpackt")',
    '        return "SN-4711"',
    '',
    '',
    'class Shop:',
    '    def __init__(self):',
    '        self._lager = Lager()',
    '        self._zahlung = Zahlung()',
    '        self._versand = Versand()',
    '',
    '    def bestellen(self, teile, betrag):',
    '        for t in teile:',
    '            self._lager.reservieren(t)',
    '        ok = self._zahlung.abbuchen(betrag)',
    '        if ok:',
    '            return self._versand.verpacken(teile)',
    '        return "abgelehnt"',
    '',
    '',
    'betrag = int(input())',
    'shop = Shop()',
    'nr = shop.bestellen(["GPU", "RAM"], betrag)',
    'print("Sendung:", nr)'
  ];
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
    aufgaben: [
      {
        titel: 'Die Aufrufe schreiben',
        text: 'Ein Sequenzdiagramm ist wie ein **Funkprotokoll**: Wer ruft wen, in welcher Reihenfolge, und was kommt zurück. Oben bestellt der Kunde, darunter steht der Shop mit der Methode `bestellen`. Ergänze die beiden Aufrufe: Für jedes Teil soll der Shop beim **Lager** reservieren, danach bei der **Zahlung** abbuchen lassen. Die Bühne zeichnet aus deinem Code das Diagramm. Geprüft wird mit 63890 und 163890 Cent.',
        geruest: SHOP_MAIN.concat(SHOP_KLASSE(['      ...', '    ENDE FÜR', '    ok <- ...', '    WENN ok DANN', '      GIB ZURÜCK versand.verpacken(teile)']), STATIONEN).join('\n'),
        vorschlaege: [
          ['lager.reservieren(t)', 'lager.reservieren(teile)'],
          ['zahlung.abbuchen(betrag)', 'abbuchen(betrag)', 'Zahlung.abbuchen(betrag)']
        ],
        faelle: [
          { name: 'Zahlung klappt (63890 Cent)', eingaben: ['63890'], aus: 'Lager: GPU reserviert\nLager: RAM reserviert\nZahlung: 63890 Cent abgebucht\nVersand: 2 Teile verpackt\nSendung: SN-4711' },
          { name: 'Zahlung abgelehnt (163890 Cent)', eingaben: ['163890'], aus: 'Lager: GPU reserviert\nLager: RAM reserviert\nZahlung: 163890 Cent abgelehnt\nSendung: abgelehnt' }
        ],
        loesung: SHOP_LOESUNG,
        java: SHOP_JAVA, python: SHOP_PY,
        bild(v, ev, i, all, x) { return seqBild(v, ev, i, all, x, SEQ_TEIL); },
        hud: seqHud,
        tipp: 'Ein Funkspruch geht immer an einen **bestimmten** Empfänger: Der Shop kennt sein Lager als `lager` und seine Zahlung als `zahlung` (kleingeschrieben, das sind Objekte). `Zahlung` mit großem Z ist nur der Bauplan. Reserviert wird je Teil `t`, nicht die ganze Liste auf einmal.',
        erklaerung: 'Jeder Aufruf `objekt.methode(…)` wird ein **durchgezogener Pfeil** vom Aufrufer zur **Lebenslinie** dieses Objekts, die Rückgabe ein **gestrichelter Pfeil** zurück. Der Aufruf in der Schleife landet im **loop**-Fragment und erscheint zweimal, weil zwei Teile bestellt sind. `abbuchen(betrag)` ohne Objekt davor wäre ein Funkspruch ohne Empfänger.'
      },
      {
        titel: 'Nur bei Erfolg verpacken',
        text: 'Kein Paket ohne Bezahlung, das ist die Regel an jeder Ladentheke. Nach der Zahlung fehlt die Entscheidung: Nur wenn die Abbuchung geklappt hat, geht die Bestellung an den Versand, und dessen Sendungsnummer geht an den Kunden zurück. Im Diagramm entsteht daraus ein **opt**-Fragment, ein Kasten für „passiert nur, wenn …“.',
        geruest: SHOP_MAIN.concat(SHOP_KLASSE(['      lager.reservieren(t)', '    ENDE FÜR', '    ok <- zahlung.abbuchen(betrag)', '    WENN ... DANN', '      GIB ZURÜCK ...']), STATIONEN).join('\n'),
        vorschlaege: [
          ['ok', 'NICHT ok', 'betrag > 0'],
          ['versand.verpacken(teile)', '"SN-4711"']
        ],
        faelle: [
          { name: 'Zahlung klappt (63890 Cent)', eingaben: ['63890'], aus: 'Lager: GPU reserviert\nLager: RAM reserviert\nZahlung: 63890 Cent abgebucht\nVersand: 2 Teile verpackt\nSendung: SN-4711' },
          { name: 'Zahlung abgelehnt (163890 Cent)', eingaben: ['163890'], aus: 'Lager: GPU reserviert\nLager: RAM reserviert\nZahlung: 163890 Cent abgelehnt\nSendung: abgelehnt' }
        ],
        loesung: SHOP_LOESUNG,
        java: SHOP_JAVA, python: SHOP_PY,
        bild(v, ev, i, all, x) { return seqBild(v, ev, i, all, x, SEQ_TEIL); },
        hud: seqHud,
        tipp: '`ok` ist schon WAHR oder FALSCH, das reicht als Bedingung, ein `= WAHR` dahinter braucht es nicht. Und die Sendungsnummer vergibt der Versand, nicht der Shop: Ein fest eingetippter Text würde jedem Kunden dieselbe Nummer geben.',
        erklaerung: 'Ein Bereich, der nur unter einer Bedingung läuft, ist im Sequenzdiagramm ein **opt**-Fragment mit der Bedingung in eckigen Klammern, hier `[ok]`. Bei abgelehnter Zahlung fehlt der Pfeil zum Versand ganz. `betrag > 0` fragt das Falsche: Auch eine Bestellung über dem Kartenlimit hat einen Betrag über 0 und würde trotzdem verschickt. Gibt es für „abgelehnt“ einen eigenen Weg, wird daraus ein **alt**-Fragment mit zwei Bereichen, das Gegenstück zu `WENN … SONST`.'
      }
    ],
    falle: 'Pfeilarten verwechseln: Aufruf durchgezogen mit gefüllter Spitze, Antwort gestrichelt mit offener Spitze. Und: Ein Pfeil zeigt auf das Objekt, dessen Methode läuft. `reservieren()` gehört also in die Klasse Lager, nicht in den Shop.',
    challenge: {
      typ: 'reihe',
      frage: 'Die Zahlung wird abgelehnt (163890 Cent). Welche Pfeile stehen im Sequenzdiagramm, von oben nach unten? Nicht jeder Baustein gehört hinein. Die Bühne zeichnet mit.',
      teile: REIHE.map((r) => ({ t: r.t, warum: r.warum })),
      loesung: [0, 1, 2, 3, 5],
      erklaerung: 'Bei `ok = FALSCH` wird der Bereich [ok] übersprungen. Nach der Zahlung kommt direkt die Rückgabe "abgelehnt".'
    }
  });

  /* ---------- Polymorphie und Schnittstelle: ein Prüfstecker für alle Teile ----------
   * Die Teile einer Liste warten links auf dem Band, fahren einzeln in den Prüfstand und stehen danach rechts, grün oder rot.
   * Der Prüfstand kennt nur die Schnittstelle; was gemessen wird, entscheidet die Klasse des Teils. Darunter das UML mit ..|>. */
  const PRUEF_TYP = { Grafikkarte: 'gpu', Ram: 'ram', Ssd: 'ssd', Kuehler: 'kuehler' };
  const KURZ_PRUEF = { Grafikkarte: 'GPU', Ram: 'RAM', Ssd: 'SSD', Kuehler: 'KÜHLER' };
  const PRUEF_X = 480, WARTEN_X = 60, FERTIG_X = 600, ABSTAND = 100;
  const PRUEF_METHODEN = ['pruefen', 'inordnung'];
  const istTeil = (w) => !!w && typeof w === 'object' && 'obj' in w && 'id' in w && PRUEF_TYP[w.obj];
  // alle Prüfteile in der Reihenfolge, in der sie im Ablauf zum ersten Mal auftauchen
  function pruefTeile(all) {
    const r = [], gesehen = {};
    const lauf = (w) => { if (Array.isArray(w)) w.forEach(lauf); else if (istTeil(w) && !gesehen[w.id]) { gesehen[w.id] = 1; r.push(w); } };
    for (const e of all) for (const sc of e.scopes) for (const n in sc.vars) lauf(sc.vars[n]);
    return r;
  }
  const istPruefung = (m) => PRUEF_METHODEN.includes(String(m || '').toLowerCase());
  const pruefText = (w) => (w === true ? 'IN ORDNUNG' : w === false ? 'AUSSCHUSS' : typeof w === 'string' ? w.toUpperCase() : '');
  const pruefGut = (w) => w === true || (typeof w === 'string' && / ok$/.test(w));
  function pruefBild(v, ev, i, all, x, opt) {
    const o = opt || {}, teile = pruefTeile(all), ergebnis = {};
    for (let k = 0; k <= i; k++) { const e = all[k]; if (e && e.rueck && istPruefung(e.rueck.methode) && e.rueck.von) ergebnis[e.rueck.von.id] = e.rueck.wert; }
    const da = {}; if (ev) for (const sc of ev.scopes) for (const n in sc.vars) { const w = sc.vars[n]; (Array.isArray(w) ? w : [w]).forEach((t) => { if (istTeil(t)) da[t.id] = 1; }); }
    // im Prüfstand: das Teil, dessen Prüfmethode gerade läuft, sonst das Teil in t, solange es noch nicht geprüft ist
    const laeuft = ev ? ev.scopes.slice(1).reverse().find((sc) => sc.self && istTeil(sc.self) && /\.(pruefen|inOrdnung)\(/i.test(sc.name || '')) : null;
    const tVar = ev ? ev.scopes.map((sc) => sc.vars.t).reverse().find(istTeil) : null;
    const jetzt = laeuft ? laeuft.self : tVar && !(tVar.id in ergebnis) ? tVar : null;
    const frisch = ev && ev.rueck && istPruefung(ev.rueck.methode) ? ev.rueck : null;
    const z = { laeuft: 0.3, teile: [], ablagen: [], bannerY: 44, warn: '', ok: '', overlay: { uml: o.uml } };
    teile.forEach((t, k) => {
      if (!da[t.id] && !(t.id in ergebnis)) return;
      const f = (t.f || {}), fertig = t.id in ergebnis && !(jetzt && jetzt.id === t.id && !frisch);
      const xPos = fertig ? FERTIG_X + k * ABSTAND : jetzt && jetzt.id === t.id ? PRUEF_X : WARTEN_X + k * ABSTAND;
      z.teile.push({ id: 'p' + t.id, typ: PRUEF_TYP[t.obj], x: frisch && frisch.von.id === t.id ? PRUEF_X : xPos, label: o.label ? o.label(t.obj, f) : t.obj, einfahren: true,
        status: jetzt && jetzt.id === t.id && !frisch ? 'scan' : t.id in ergebnis ? (pruefGut(ergebnis[t.id]) ? 'ok' : 'defekt') : undefined });
    });
    const st = { id: 'stand', x: PRUEF_X, name: 'PRÜFSTAND', anzeige: 'BEREIT', led: 'aus', scan: 0 };
    if (frisch) { st.anzeige = pruefText(frisch.wert); st.led = pruefGut(frisch.wert) ? 'gruen' : 'rot'; }
    else if (laeuft) { st.anzeige = 'PRÜFE ' + KURZ_PRUEF[laeuft.self.obj]; st.led = 'gelb'; st.scan = 1; }
    else if (jetzt) { st.anzeige = KURZ_PRUEF[jetzt.obj] + ' STECKT'; st.led = 'gelb'; }
    z.stationen = [st];
    const zl = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n').filter((l) => l) : [];
    if (zl.length || o.protokoll) z.zettel = { x: 610, y: 128, w: 300, titel: 'PRÜFPROTOKOLL', zeilen: zl, neu: ev && /^Ausgabe/.test(ev.msg || '') ? zl.length - 1 : -1 };
    endkontrolle(z, ev, x, o.gut);
    return z;
  }
  const pruefHud = (v, ev) => {
    const t = ev ? ev.scopes.map((sc) => sc.vars.t).reverse().find(istTeil) : null;
    const l = ev ? ev.scopes.slice(1).map((s) => s.name || '').filter((s) => /\.(pruefen|inOrdnung)\(/i.test(s)).pop() : null;
    return [['t ist ein(e)', t ? t.obj : '–'], ['Prüfung von', l ? l.split('.')[0].replace(/#\d+$/, '') : '–']];
  };
  const LABEL_PRUEF = (k, f) => (k === 'Grafikkarte' ? f.temperatur + ' °C' : k === 'Ram' ? f.fehler + ' Fehler' : k === 'Ssd' ? f.lesenMBs + ' MB/s' : k === 'Kuehler' ? f.drehzahl + ' U/min' : k);
  const UML_PRUEF = (pfeil) => 'schnittstelle Pruefbar\n  + pruefen(): String\nklasse Grafikkarte\n  - temperatur: int\n  + pruefen(): String\nklasse Ram\n  - fehler: int\n  + pruefen(): String\nklasse Ssd\n  - lesenMBs: int\n  + pruefen(): String\n' +
    ['Grafikkarte', 'Ram', 'Ssd'].map((k) => k + ' ' + (pfeil || '..|>') + ' Pruefbar').join('\n');
  // Vorschau der Challenge: Band nach dem Lauf, das UML mit dem Pfeil, den die Antwort nennt
  const PFEILE = ['..|>', '--|>', '..>', '*--'];
  function pfeilVorschau(w) {
    const teile = [['gpu', '72 °C', 'ok'], ['ram', '0 Fehler', 'ok'], ['ssd', '2100 MB/s', 'defekt']].map(([typ, label, status], k) => ({ id: 'v' + k, typ, x: FERTIG_X + k * ABSTAND, label, status }));
    return { laeuft: 0.1, teile, ablagen: [], bannerY: 44, warn: '', ok: '', stationen: [{ id: 'stand', x: PRUEF_X, name: 'PRÜFSTAND', anzeige: 'BEREIT', led: 'aus', scan: 0 }],
      overlay: { uml: UML_PRUEF(PFEILE[w] || PFEILE[0]) } };
  }
  const KLASSE_PRUEF = (name, attr, bedingung, gut, schlecht) => [
    'KLASSE ' + name + ' IMPLEMENTIERT Pruefbar',
    '  - ' + attr + ': int',
    '  + METHODE pruefen(): String',
    '    WENN ' + bedingung + ' DANN',
    '      GIB ZURÜCK "' + gut + '"',
    '    ENDE WENN',
    '    GIB ZURÜCK "' + schlecht + '"',
    '  ENDE METHODE',
    'ENDE KLASSE'
  ];
  const JAVA_PRUEF = (name, attr, bedingung, gut, schlecht) => [
    'class ' + name + ' implements Pruefbar {',
    '    private int ' + attr + ';',
    '    ' + name + '(int ' + attr + ') { this.' + attr + ' = ' + attr + '; }',
    '    public String pruefen() {',
    '        if (' + bedingung + ') {',
    '            return "' + gut + '";',
    '        }',
    '        return "' + schlecht + '";',
    '    }',
    '}'
  ];
  const PY_PRUEF = (name, attr, py, bedingung, gut, schlecht) => [
    'class ' + name + '(Pruefbar):',
    '    def __init__(self, ' + py + '):',
    '        self._' + py + ' = ' + py,
    '',
    '    def pruefen(self):',
    '        if self._' + bedingung + ':',
    '            return "' + gut + '"',
    '        return "' + schlecht + '"'
  ];
  SW.szene({
    welt: 'factory', thema: 'oop-poly',
    titel: 'Ein Prüfstecker für alle Teile',
    kurz: 'Am Prüfstand hängt **ein** genormter Prüfstecker. Grafikkarte, RAM und SSD passen alle hinein, weil sie dieselbe **Schnittstelle** erfüllen: `pruefen()`. Was dabei gemessen wird, weiß nur das Teil selbst. Der Prüfstand fragt jedes Teil gleich, ohne WENN-Kette nach der Teileart.',
    pseudo: [
      'SCHNITTSTELLE Pruefbar',
      '  + pruefen(): String',
      'ENDE SCHNITTSTELLE'
    ].concat(KLASSE_PRUEF('Grafikkarte', 'temperatur', 'temperatur < 85', 'GPU ok', 'GPU zu heiß'),
      KLASSE_PRUEF('Ram', 'fehler', 'fehler = 0', 'RAM ok', 'RAM defekt'),
      KLASSE_PRUEF('Ssd', 'lesenMBs', 'lesenMBs >= 3000', 'SSD ok', 'SSD zu langsam'), [
      'band <- [NEU Grafikkarte(72), NEU Ram(0), NEU Ssd(2100)]',
      'FÜR JEDES t IN band',
      '  AUSGABE t.pruefen()',
      'ENDE FÜR'
    ]).join('\n'),
    faelle: [
      { name: 'SSD zu langsam' },
      { name: 'GPU zu heiß, SSD schnell', ersetze: [['Grafikkarte(72)', 'Grafikkarte(91)'], ['Ssd(2100)', 'Ssd(3500)']] }
    ],
    languages: {
      java: [
        'interface Pruefbar {  @1',
        '    String pruefen(); // nur der Kopf: der Vertrag  @2',
        '}  @3',
        ''
      ].concat(JAVA_PRUEF('Grafikkarte', 'temperatur', 'temperatur < 85', 'GPU ok', 'GPU zu heiß').map((l, k) => l + ['  @4', '  @5', '', '  @6', '  @7', '  @8', '  @9', '  @10', '  @11', '  @12'][k]), [''],
        JAVA_PRUEF('Ram', 'fehler', 'fehler == 0', 'RAM ok', 'RAM defekt').map((l, k) => l + ['  @13', '  @14', '', '  @15', '  @16', '  @17', '  @18', '  @19', '  @20', '  @21'][k]), [''],
        JAVA_PRUEF('Ssd', 'lesenMBs', 'lesenMBs >= 3000', 'SSD ok', 'SSD zu langsam').map((l, k) => l + ['  @22', '  @23', '', '  @24', '  @25', '  @26', '  @27', '  @28', '  @29', '  @30'][k]), [
        '',
        'public class Pruefstand {',
        '    public static void main(String[] args) {',
        '        Pruefbar[] band = { new Grafikkarte(72), new Ram(0), new Ssd(2100) };  @31',
        '        for (Pruefbar t : band) {  @32',
        '            System.out.println(t.pruefen());  @33',
        '        }  @34',
        '    }',
        '}'
      ]),
      python: [
        'from abc import ABC, abstractmethod',
        '',
        '',
        'class Pruefbar(ABC):  # Python hat kein interface: abstrakte Basisklasse  @1',
        '    @abstractmethod',
        '    def pruefen(self):  @2',
        '        pass',
        '',
        ''
      ].concat(PY_PRUEF('Grafikkarte', 'temperatur', 'temperatur', 'temperatur < 85', 'GPU ok', 'GPU zu heiß').map((l, k) => l + ['  @4', '', '  @5', '', '  @6', '  @7', '  @8', '  @10'][k]), ['', ''],
        PY_PRUEF('Ram', 'fehler', 'fehler', 'fehler == 0', 'RAM ok', 'RAM defekt').map((l, k) => l + ['  @13', '', '  @14', '', '  @15', '  @16', '  @17', '  @19'][k]), ['', ''],
        PY_PRUEF('Ssd', 'lesenMBs', 'lesen_mbs', 'lesen_mbs >= 3000', 'SSD ok', 'SSD zu langsam').map((l, k) => l + ['  @22', '', '  @23', '', '  @24', '  @25', '  @26', '  @28'][k]), ['', '',
        'band = [Grafikkarte(72), Ram(0), Ssd(2100)]  @31',
        'for t in band:  @32',
        '    print(t.pruefen())  @33'
      ])
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return pfeilVorschau(x.wahl);
      return pruefBild(v, ev, i, all, x, { uml: UML_PRUEF(), label: LABEL_PRUEF, protokoll: true });
    },
    hud(v, ev, x) {
      if (x && x.wahl !== undefined) return [['Pfeil im UML', PFEILE[x.wahl] || '–']];
      return pruefHud(v, ev);
    },
    metapher: 'Die **Schnittstelle** ist die **Steckernorm** am Prüfstand. Sie legt fest, dass jedes Teil `pruefen()` anbietet, aber nicht, wie. Die Grafikkarte misst ihre Temperatur, der RAM zählt Fehler, die SSD stoppt ihr Lesetempo. Kommt morgen ein neues Teil, bekommt es den genormten Stecker, und am Prüfstand ändert niemand eine Schraube.',
    beruf: 'Eine **Schnittstelle** (Interface, UML `«interface»`) ist ein reiner Vertrag: nur Methodenköpfe, keine Attribute, kein Rumpf. Klassen **realisieren** sie (Java `implements`, UML gestrichelte Linie mit hohlem Dreieck `..|>`). Eine Klasse kann mehrere Schnittstellen erfüllen, aber nur von einer Klasse erben. Wer nur die Schnittstelle kennt, hängt nicht an den einzelnen Klassen: **Polymorphie**.',
    notizen: {
      1: { bild: 'Die Steckernorm des Prüfstands.', beruf: '`SCHNITTSTELLE` ist Java `interface`. Im UML steht `«interface»` über dem Namen.' },
      2: { bild: 'Die Norm verlangt nur einen Anschluss: pruefen().', beruf: 'In einer Schnittstelle steht nur der Kopf. In Java ist jede solche Methode automatisch `public` und `abstract`.' },
      4: { bild: 'Die Grafikkarte erfüllt die Norm.', beruf: '`IMPLEMENTIERT` ist Java `implements`, im UML die gestrichelte Linie mit hohlem Dreieck zur Schnittstelle.' },
      6: { bild: 'Ihr eigener Test: die Temperatur.', beruf: 'Die Klasse **muss** jede Methode der Schnittstelle mit Rumpf ausfüllen, sonst meldet der Compiler einen Fehler.' },
      15: { bild: 'Der RAM testet anders: Er zählt Fehler.' },
      24: { bild: 'Die SSD misst ihr Lesetempo.' },
      31: { bild: 'Drei verschiedene Teile auf einem Band.', beruf: 'Die Liste hat den Typ der Schnittstelle (Java `Pruefbar[]`). Objekte entstehen trotzdem nur aus Klassen, nie aus der Schnittstelle selbst.' },
      32: { bild: 'Ein Teil nach dem anderen fährt in den Prüfstand.' },
      33: { bild: 'Der Prüfstand steckt den Stecker an und fragt pruefen(). Die Antwort kommt aus der Klasse des Teils.', beruf: 'Polymorphie: Welche Methode läuft, entscheidet das Objekt zur Laufzeit. Der Prüfstand braucht keine WENN-Kette nach der Teileart.' }
    },
    aufgaben: [
      {
        titel: 'Der Kühler bekommt den Stecker',
        text: 'Ab heute laufen auch **Kühler** über den Prüfstand. Ein Kühler ist in Ordnung, wenn sein Lüfter dreht (Drehzahl über 0). Die Schleife bleibt, wie sie ist. Ergänze die Kopfzeile der Klasse und den Kopf der Methode.',
        geruest: ['SCHNITTSTELLE Pruefbar', '  + pruefen(): String', 'ENDE SCHNITTSTELLE'].concat(KLASSE_PRUEF('Grafikkarte', 'temperatur', 'temperatur < 85', 'GPU ok', 'GPU zu heiß'), [
          '...', '  - drehzahl: int', '  ...', '    WENN drehzahl > 0 DANN', '      GIB ZURÜCK "Kühler ok"', '    ENDE WENN', '    GIB ZURÜCK "Kühler steht"', '  ENDE METHODE', 'ENDE KLASSE',
          'band <- [NEU Grafikkarte(72), NEU Kuehler(1800)]', 'FÜR JEDES t IN band', '  AUSGABE t.pruefen()', 'ENDE FÜR']).join('\n'),
        vorschlaege: [
          ['KLASSE Kuehler IMPLEMENTIERT Pruefbar', 'KLASSE Kuehler ERBT VON Pruefbar', 'SCHNITTSTELLE Kuehler'],
          ['+ METHODE pruefen(): String', '+ METHODE testen(): String', '+ pruefen(): String']
        ],
        faelle: [
          { name: 'Lüfter dreht', aus: 'GPU ok\nKühler ok' },
          { name: 'Lüfter steht', ersetze: [['Kuehler(1800)', 'Kuehler(0)']], aus: 'GPU ok\nKühler steht' }
        ],
        loesung: ['SCHNITTSTELLE Pruefbar', '  + pruefen(): String', 'ENDE SCHNITTSTELLE'].concat(KLASSE_PRUEF('Grafikkarte', 'temperatur', 'temperatur < 85', 'GPU ok', 'GPU zu heiß'),
          KLASSE_PRUEF('Kuehler', 'drehzahl', 'drehzahl > 0', 'Kühler ok', 'Kühler steht'), ['band <- [NEU Grafikkarte(72), NEU Kuehler(1800)]', 'FÜR JEDES t IN band', '  AUSGABE t.pruefen()', 'ENDE FÜR']).join('\n'),
        java: ['interface Pruefbar {', '    String pruefen();', '}', ''].concat(JAVA_PRUEF('Grafikkarte', 'temperatur', 'temperatur < 85', 'GPU ok', 'GPU zu heiß'), [''],
          JAVA_PRUEF('Kuehler', 'drehzahl', 'drehzahl > 0', 'Kühler ok', 'Kühler steht'), ['', 'public class NeuesTeil {', '    public static void main(String[] args) {',
            '        Pruefbar[] band = { new Grafikkarte(72), new Kuehler(1800) };', '        for (Pruefbar t : band) {', '            System.out.println(t.pruefen());', '        }', '    }', '}']),
        python: ['from abc import ABC, abstractmethod', '', '', 'class Pruefbar(ABC):', '    @abstractmethod', '    def pruefen(self):', '        pass', '', ''].concat(
          PY_PRUEF('Grafikkarte', 'temperatur', 'temperatur', 'temperatur < 85', 'GPU ok', 'GPU zu heiß'), ['', ''],
          PY_PRUEF('Kuehler', 'drehzahl', 'drehzahl', 'drehzahl > 0', 'Kühler ok', 'Kühler steht'), ['', '', 'band = [Grafikkarte(72), Kuehler(1800)]', 'for t in band:', '    print(t.pruefen())']),
        bild(v, ev, i, all, x) {
          return pruefBild(v, ev, i, all, x, { uml: 'schnittstelle Pruefbar\n  + pruefen(): String\nklasse Grafikkarte\n  - temperatur: int\n  + pruefen(): String\nklasse Kuehler\n  - drehzahl: int\n  + pruefen(): String\nGrafikkarte ..|> Pruefbar\nKuehler ..|> Pruefbar', label: LABEL_PRUEF, protokoll: true, gut: 'KÜHLER STECKT, PRÜFSTAND UNVERÄNDERT' });
        },
        hud(v, ev) { return pruefHud(v, ev); },
        tipp: 'Von einer Schnittstelle erbt man nicht, man **erfüllt** sie. Und die Methode muss genau so heißen wie in der Norm, und sie braucht einen Rumpf.',
        erklaerung: '`KLASSE Kuehler IMPLEMENTIERT Pruefbar` verspricht, die Norm zu erfüllen. `ERBT VON` gilt nur für Klassen, bei einer Schnittstelle meldet der Interpreter (wie Java bei `extends`) einen Fehler. Als `SCHNITTSTELLE` dürfte der Kühler weder ein Attribut noch einen Rumpf haben. `+ METHODE pruefen(): String` erfüllt das Versprechen. `testen()` heißt anders, dann fehlt `pruefen()`, und `+ pruefen(): String` ohne `METHODE` ist nur ein Kopf wie in der Schnittstelle: Der Rumpf darunter gehört zu keiner Methode.'
      },
      {
        titel: 'Der Prüfstand zählt Ausschuss',
        text: 'Der Prüfstand bekommt eine eigene Klasse. Sie kennt **nur die Schnittstelle** und zählt, wie viele Teile einer Charge durchfallen. Die Norm heißt hier `inOrdnung()` und liefert WAHR oder FALSCH. Ergänze die Bedingung für ein Ausschussteil und den Aufruf am Ende.',
        geruest: 'SCHNITTSTELLE Pruefbar\n  + inOrdnung(): boolean\nENDE SCHNITTSTELLE\nKLASSE Grafikkarte IMPLEMENTIERT Pruefbar\n  - temperatur: int\n  + METHODE inOrdnung(): boolean\n    GIB ZURÜCK temperatur < 85\n  ENDE METHODE\nENDE KLASSE\nKLASSE Ssd IMPLEMENTIERT Pruefbar\n  - lesenMBs: int\n  + METHODE inOrdnung(): boolean\n    GIB ZURÜCK lesenMBs >= 3000\n  ENDE METHODE\nENDE KLASSE\nKLASSE Pruefstand\n  + METHODE ausschuss(teile: Pruefbar[]): int\n    anzahl <- 0\n    FÜR JEDES t IN teile\n      WENN ... DANN\n        anzahl <- anzahl + 1\n      ENDE WENN\n    ENDE FÜR\n    GIB ZURÜCK anzahl\n  ENDE METHODE\nENDE KLASSE\nstand <- NEU Pruefstand()\ncharge <- [NEU Grafikkarte(72), NEU Ssd(2100), NEU Grafikkarte(91), NEU Ssd(1800)]\nAUSGABE "Ausschuss:", ...',
        vorschlaege: [
          ['NICHT t.inOrdnung()', 't.inOrdnung()', 'NICHT Pruefbar.inOrdnung()'],
          ['stand.ausschuss(charge)', 'Pruefstand.ausschuss(charge)', 'stand.ausschuss(t)']
        ],
        faelle: [
          { name: 'drei fallen durch', aus: 'Ausschuss: 3' },
          { name: 'zwei fallen durch', ersetze: [['Grafikkarte(91)', 'Grafikkarte(80)']], aus: 'Ausschuss: 2' }
        ],
        loesung: 'SCHNITTSTELLE Pruefbar\n  + inOrdnung(): boolean\nENDE SCHNITTSTELLE\nKLASSE Grafikkarte IMPLEMENTIERT Pruefbar\n  - temperatur: int\n  + METHODE inOrdnung(): boolean\n    GIB ZURÜCK temperatur < 85\n  ENDE METHODE\nENDE KLASSE\nKLASSE Ssd IMPLEMENTIERT Pruefbar\n  - lesenMBs: int\n  + METHODE inOrdnung(): boolean\n    GIB ZURÜCK lesenMBs >= 3000\n  ENDE METHODE\nENDE KLASSE\nKLASSE Pruefstand\n  + METHODE ausschuss(teile: Pruefbar[]): int\n    anzahl <- 0\n    FÜR JEDES t IN teile\n      WENN NICHT t.inOrdnung() DANN\n        anzahl <- anzahl + 1\n      ENDE WENN\n    ENDE FÜR\n    GIB ZURÜCK anzahl\n  ENDE METHODE\nENDE KLASSE\nstand <- NEU Pruefstand()\ncharge <- [NEU Grafikkarte(72), NEU Ssd(2100), NEU Grafikkarte(91), NEU Ssd(1800)]\nAUSGABE "Ausschuss:", stand.ausschuss(charge)',
        java: [
          'interface Pruefbar {',
          '    boolean inOrdnung();',
          '}',
          '',
          'class Grafikkarte implements Pruefbar {',
          '    private int temperatur;',
          '    Grafikkarte(int temperatur) { this.temperatur = temperatur; }',
          '    public boolean inOrdnung() { return temperatur < 85; }',
          '}',
          '',
          'class Ssd implements Pruefbar {',
          '    private int lesenMBs;',
          '    Ssd(int lesenMBs) { this.lesenMBs = lesenMBs; }',
          '    public boolean inOrdnung() { return lesenMBs >= 3000; }',
          '}',
          '',
          'class Pruefstand { // kennt nur die Schnittstelle',
          '    int ausschuss(Pruefbar[] teile) {',
          '        int anzahl = 0;',
          '        for (Pruefbar t : teile) {',
          '            if (!t.inOrdnung()) {',
          '                anzahl = anzahl + 1;',
          '            }',
          '        }',
          '        return anzahl;',
          '    }',
          '}',
          '',
          'public class Ausschuss {',
          '    public static void main(String[] args) {',
          '        Pruefstand stand = new Pruefstand();',
          '        Pruefbar[] charge = { new Grafikkarte(72), new Ssd(2100), new Grafikkarte(91), new Ssd(1800) };',
          '        System.out.println("Ausschuss: " + stand.ausschuss(charge));',
          '    }',
          '}'
        ],
        python: [
          'from abc import ABC, abstractmethod',
          '',
          '',
          'class Pruefbar(ABC):',
          '    @abstractmethod',
          '    def in_ordnung(self):',
          '        pass',
          '',
          '',
          'class Grafikkarte(Pruefbar):',
          '    def __init__(self, temperatur):',
          '        self._temperatur = temperatur',
          '',
          '    def in_ordnung(self):',
          '        return self._temperatur < 85',
          '',
          '',
          'class Ssd(Pruefbar):',
          '    def __init__(self, lesen_mbs):',
          '        self._lesen_mbs = lesen_mbs',
          '',
          '    def in_ordnung(self):',
          '        return self._lesen_mbs >= 3000',
          '',
          '',
          'class Pruefstand:  # kennt nur die Schnittstelle',
          '    def ausschuss(self, teile):',
          '        anzahl = 0',
          '        for t in teile:',
          '            if not t.in_ordnung():',
          '                anzahl = anzahl + 1',
          '        return anzahl',
          '',
          '',
          'stand = Pruefstand()',
          'charge = [Grafikkarte(72), Ssd(2100), Grafikkarte(91), Ssd(1800)]',
          'print("Ausschuss:", stand.ausschuss(charge))'
        ],
        bild(v, ev, i, all, x) {
          return pruefBild(v, ev, i, all, x, { uml: 'schnittstelle Pruefbar\n  + inOrdnung(): boolean\nklasse Grafikkarte\n  + inOrdnung(): boolean\nklasse Ssd\n  + inOrdnung(): boolean\nklasse Pruefstand\n  + ausschuss(teile: Pruefbar[]): int\nGrafikkarte ..|> Pruefbar\nSsd ..|> Pruefbar\nPruefstand ..> Pruefbar', label: LABEL_PRUEF, gut: 'AUSSCHUSS RICHTIG GEZÄHLT' });
        },
        hud(v, ev) {
          const lok = ev && ev.scopes.length > 1 ? ev.scopes.find((sc) => sc.name && /ausschuss\(/.test(sc.name)) : null;
          return pruefHud(v, ev).slice(0, 1).concat([['anzahl', lok && lok.vars.anzahl !== undefined ? String(lok.vars.anzahl) : '–']]);
        },
        tipp: 'Gezählt werden die Teile, die **nicht** in Ordnung sind. Und die Methode `ausschuss` gehört einem Objekt, dem Prüfstand, und braucht die ganze Charge.',
        erklaerung: '`NICHT t.inOrdnung()` ist WAHR für jedes Teil, das durchfällt. Ohne `NICHT` zählst du die guten Teile, und `Pruefbar.inOrdnung()` fragt die Norm statt eines Teils. `stand.ausschuss(charge)` ruft die Methode am Prüfstand mit der ganzen Liste auf. `Pruefstand.ausschuss(…)` fragt die Klasse statt des Objekts, und `t` gibt es außerhalb der Methode gar nicht. Der Prüfstand hängt nur an `Pruefbar`: Im UML ist das die gestrichelte **Abhängigkeit** `..>`.'
      }
    ],
    falle: 'Eine Schnittstelle hat keinen Bauplan: `NEU Pruefbar()` ist ein Fehler, genau wie bei einer abstrakten Klasse. Und Klassen **erben** nicht von einer Schnittstelle, sie **implementieren** sie. Im UML ist der Unterschied nur die Linie: durchgezogen heißt erben (`--|>`), gestrichelt heißt realisieren (`..|>`).',
    challenge: {
      typ: 'wahl',
      frage: 'Wie zeichnest du im Klassendiagramm, dass `Ssd` die Schnittstelle `Pruefbar` erfüllt? Beim Auswählen zeichnet der Kasten unter der Bühne die Linie, die die Antwort nennt.',
      optionen: [
        { t: 'Gestrichelte Linie mit hohlem Dreieck zur Schnittstelle (`..|>`)', ok: true, warum: 'Das ist die **Realisierung**: Die Klasse erfüllt den Vertrag. Java `implements`.' },
        { t: 'Durchgezogene Linie mit hohlem Dreieck (`--|>`)', warum: 'Das ist **Vererbung** zwischen Klassen (`extends`). Von einer Schnittstelle erbt man nicht.' },
        { t: 'Gestrichelter offener Pfeil (`..>`)', warum: 'Das ist eine **Abhängigkeit**: „benutzt“, wie der Prüfstand, der die Schnittstelle nur als Parameter kennt. Die SSD erfüllt sie aber.' },
        { t: 'Durchgezogene Linie mit gefüllter Raute (`*--`)', warum: 'Das ist eine **Komposition**, ein Ganzes mit seinen Teilen. Eine SSD besteht nicht aus einer Prüfnorm.' }
      ],
      erklaerung: 'Gestrichelt plus hohles Dreieck: realisiert eine Schnittstelle. Durchgezogen plus hohles Dreieck: erbt von einer Klasse. Gestrichelt plus offene Spitze: hängt ab von.'
    }
  });

  /* ---------- Warum Objekte? Lagerkisten statt loser Listen ----------
   * Jedes Bauteil-Objekt steht als Teil auf dem Band (Nummer, Name, Bestand). Die Variablen sind Regalfächer oben:
   * Sie enthalten nicht das Teil, sondern nur den Zettel mit seiner Nummer (Referenz). Zwei Fächer können zum selben Teil führen. */
  const BT_TYP = { GPU: 'gpu', RAM: 'ram', SSD: 'ssd', CPU: 'cpu' };
  const istBauteil = (w) => !!w && typeof w === 'object' && w.obj === 'Bauteil' && 'id' in w;
  function bauteileIn(all) {
    const r = [], gesehen = {};
    const lauf = (w) => { if (Array.isArray(w)) w.forEach(lauf); else if (istBauteil(w) && !gesehen[w.id]) { gesehen[w.id] = 1; r.push(w.id); } };
    for (const e of all) { for (const sc of e.scopes) { for (const n in sc.vars) lauf(sc.vars[n]); if (sc.self) lauf(sc.self); } }
    return r;
  }
  const zettelVon = (w) => (istBauteil(w) ? '→ #' + w.id : Array.isArray(w) ? '[' + w.map((x) => (istBauteil(x) ? '#' + x.id : String(x))).join(', ') + ']' : typeof w === 'string' ? '"' + w + '"' : w === undefined ? '–' : String(w));
  function lagerBild(v, ev, i, all, x, opt) {
    const o = opt || {}, ids = bauteileIn(all), aktuell = {};
    const z = { laeuft: 0.15, teile: [], ablagen: [], stationen: [], bannerY: 44, warn: '', ok: '', overlay: { uml: o.uml } };
    // letzter bekannter Stand je Kiste: eine gerade gebaute Kiste bleibt sichtbar, auch bevor sie in einer Variablen steht
    if (ev) for (let j = 0; j <= i; j++) { const e = all[j] || (j === i ? ev : null); if (e) for (const sc of e.scopes) { for (const n in sc.vars) (Array.isArray(sc.vars[n]) ? sc.vars[n] : [sc.vars[n]]).forEach((w) => { if (istBauteil(w)) aktuell[w.id] = w; }); if (istBauteil(sc.self)) aktuell[sc.self.id] = sc.self; } }
    const selbst = ev && ev.scopes.length > 1 ? ev.scopes[ev.scopes.length - 1].self : null;
    ids.forEach((id, k) => {
      const w = aktuell[id]; if (!w) return;
      const f = w.f || {};
      z.teile.push({ id: 'b' + id, typ: BT_TYP[f.name] || 'karton', x: (o.teilX || 420) + k * (o.teilAbstand || 160), einfahren: true,
        label: '#' + id + ' ' + (f.name === null ? '?' : f.name) + ' · ' + (f.lager === null ? '?' : f.lager), status: selbst && selbst.id === id ? 'scan' : undefined });
    });
    // Fächer: die Variablen des Hauptprogramms (Referenzen), das gerade geschriebene leuchtet
    const vorher = i > 0 && all[i - 1] ? all[i - 1].scopes[0].vars : {};
    const haupt = ev ? ev.scopes[0].vars : {};
    Object.keys(haupt).forEach((n, k) => z.ablagen.push({ id: 'v-' + n, x: 80 + k * 125, name: n, anzahl: zettelVon(haupt[n]), akt: JSON.stringify(haupt[n]) !== JSON.stringify(vorher[n]) }));
    const zl = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n').filter((l) => l) : [];
    if (zl.length) z.zettel = { x: 600, y: 150, w: 300, titel: o.titel || 'LIEFERSCHEIN', zeilen: zl, neu: ev && /^Ausgabe/.test(ev.msg || '') ? zl.length - 1 : -1 };
    endkontrolle(z, ev, x, o.gut);
    return z;
  }
  const UML_BAUTEIL = 'klasse Bauteil\n  - name: String\n  - lager: int\n  + Bauteil(name: String, lager: int)\n  + entnehmen(n: int)\n  + etikett(): String';
  const KLASSE_BAUTEIL = [
    'KLASSE Bauteil',
    '  - name: String',
    '  - lager: int',
    '  KONSTRUKTOR Bauteil(name: String, lager: int)',
    '    DIESES.name <- name',
    '    DIESES.lager <- lager',
    '  ENDE KONSTRUKTOR',
    '  + METHODE entnehmen(n: int)',
    '    lager <- lager - n',
    '  ENDE METHODE',
    '  + METHODE etikett(): String',
    '    GIB ZURÜCK name + ": " + lager + " Stück"',
    '  ENDE METHODE',
    'ENDE KLASSE'
  ];
  const JAVA_BAUTEIL = [
    'class Bauteil {',
    '    private String name;',
    '    private int lager;',
    '',
    '    Bauteil(String name, int lager) {',
    '        this.name = name;',
    '        this.lager = lager;',
    '    }',
    '',
    '    void entnehmen(int n) {',
    '        lager = lager - n;',
    '    }',
    '',
    '    String etikett() {',
    '        return name + ": " + lager + " Stück";',
    '    }',
    '}'
  ];
  const PY_BAUTEIL = [
    'class Bauteil:',
    '    def __init__(self, name, lager):',
    '        self._name = name',
    '        self._lager = lager',
    '',
    '    def entnehmen(self, n):',
    '        self._lager = self._lager - n',
    '',
    '    def etikett(self):',
    '        return f"{self._name}: {self._lager} Stück"'
  ];
  // Vorschau der Challenge: drei lose Listen, nur lager wurde sortiert; die Fächer zeigen, was die Antwort behauptet
  const LOSE_NAMEN = ['GPU', 'RAM', 'SSD'];
  function listenVorschau(w) {
    const lager = w === 0 ? [3, 8, 12] : w === 1 ? [8, 3, 12] : w === 3 ? [12, 3, 8] : null;
    const z = { laeuft: 0.1, teile: [], stationen: [], bannerY: 44, warn: '', ok: '', overlay: { uml: UML_BAUTEIL },
      ablagen: [{ id: 'n', x: 150, name: 'namen', anzahl: '["GPU", "RAM", "SSD"]' }, { id: 'l', x: 420, name: 'lager', anzahl: lager ? '[' + lager.join(', ') + ']' : 'sortieren?' }] };
    LOSE_NAMEN.forEach((n, k) => z.teile.push({ id: 'l' + k, typ: BT_TYP[n], x: 560 + k * 140, label: n + ' · ' + (lager ? lager[k] : '?'), status: w === 2 ? 'defekt' : undefined }));
    return z;
  }
  SW.szene({
    welt: 'factory', thema: 'oop-warum',
    titel: 'Lagerkisten statt loser Listen',
    kurz: 'Ein Bauteil hat einen Namen und einen Bestand, und beides gehört zusammen. Die Klasse `Bauteil` packt es in **ein** Objekt. Eine Variable enthält dabei nie das Teil selbst, sondern nur einen **Zettel mit seiner Nummer**: eine Referenz. Wer den Zettel kopiert, hat kein zweites Teil, sondern zwei Wege zum selben.',
    pseudo: KLASSE_BAUTEIL.concat([
      'gpu <- NEU Bauteil("GPU", 3)',
      'ram <- NEU Bauteil("RAM", 8)',
      'montage <- gpu',
      'montage.entnehmen(1)',
      'AUSGABE gpu.etikett()',
      'AUSGABE ram.etikett()'
    ]).join('\n'),
    faelle: [
      { name: 'Montage nimmt 1' },
      { name: 'Montage nimmt 3', ersetze: [['entnehmen(1)', 'entnehmen(3)']] }
    ],
    languages: {
      java: JAVA_BAUTEIL.map((l, k) => l + (['  @1', '  @2', '  @3', '', '  @4', '  @5', '  @6', '  @7', '', '  @8', '  @9', '  @10', '', '  @11', '  @12', '  @13', '  @14'][k] || '')).concat([
        '',
        'public class Lager {',
        '    public static void main(String[] args) {',
        '        Bauteil gpu = new Bauteil("GPU", 3);  @15',
        '        Bauteil ram = new Bauteil("RAM", 8);  @16',
        '        Bauteil montage = gpu; // kopiert nur die Referenz  @17',
        '        montage.entnehmen(1);  @18',
        '        System.out.println(gpu.etikett());  @19',
        '        System.out.println(ram.etikett());  @20',
        '    }',
        '}'
      ]),
      python: PY_BAUTEIL.map((l, k) => l + (['  @1', '  @4', '  @2,5', '  @3,6', '', '  @8', '  @9', '', '  @11', '  @12'][k] || '')).concat([
        '',
        '',
        'gpu = Bauteil("GPU", 3)  @15',
        'ram = Bauteil("RAM", 8)  @16',
        'montage = gpu  # kopiert nur die Referenz  @17',
        'montage.entnehmen(1)  @18',
        'print(gpu.etikett())  @19',
        'print(ram.etikett())  @20'
      ])
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return listenVorschau(x.wahl);
      return lagerBild(v, ev, i, all, x, { uml: UML_BAUTEIL });
    },
    hud(v, ev, x) {
      if (x && x.wahl !== undefined) return [['lager nach dem Sortieren', ['[3, 8, 12]', '[8, 3, 12]', 'Fehler', '[12, 3, 8]'][x.wahl] || '–']];
      const n = bauteileIn(ev ? [ev] : []).length;
      return [['Objekte', String(n)], ['Variablen', String(ev ? Object.keys(ev.scopes[0].vars).length : 0)]];
    },
    metapher: 'Ohne Objekte führt das Lager **lose Listen**: eine mit Namen, eine mit Beständen, und nur die Position verbindet sie. Sortiert jemand eine davon, passt nichts mehr. Mit Objekten liegt jedes Teil in einer **Kiste mit Nummer**, Name und Bestand stehen auf derselben Kiste. Die Variablen im Regal sind nur **Zettel mit der Kistennummer**.',
    beruf: 'Eine **Klasse** ist der Bauplan (Attribute und Methoden), ein **Objekt** ein Exemplar mit eigenen Werten. Im UML-Kasten stehen oben der Name, in der Mitte die Attribute (`- lager: int`), unten Konstruktor und Methoden. `-` heißt privat, `+` öffentlich. Variablen vom Typ einer Klasse speichern eine **Referenz**: `b = a` kopiert die Adresse, nicht das Objekt.',
    notizen: {
      1: { bild: 'Der Bauplan für jede Lagerkiste.' },
      2: { bild: 'Name und Bestand gehören in dieselbe Kiste.', beruf: '`- name: String`: Sichtbarkeit, Name, Doppelpunkt, Datentyp. So steht es im UML-Kasten und in der Prüfung.' },
      4: { bild: 'Der Konstruktor richtet eine neue Kiste ein.', beruf: 'Der **Konstruktor** heißt wie die Klasse und hat keinen Rückgabetyp. Er läuft für jedes neue Objekt genau einmal.' },
      8: { bild: 'Die Kiste gibt Teile heraus und zählt selbst mit.' },
      11: { bild: 'Das Etikett liest Name und Bestand derselben Kiste.' },
      15: { bild: 'Kiste #1 mit drei Grafikkarten, im Fach gpu liegt ihr Zettel.', beruf: '`NEU` baut das Objekt, die Variable bekommt die **Referenz** darauf.' },
      16: { bild: 'Kiste #2 mit acht RAM-Riegeln.' },
      17: { bild: 'Das Fach montage bekommt eine Kopie des Zettels: Er führt zu Kiste #1.', beruf: 'Hier entsteht **kein** neues Objekt. Beide Variablen zeigen auf dieselbe Kiste. Ein zweites Objekt gäbe es nur mit `NEU`.' },
      18: { bild: 'Die Montage nimmt eine Grafikkarte aus Kiste #1.' },
      19: { bild: 'Über gpu sieht man dieselbe Kiste: Auch hier fehlt die Karte.', beruf: 'Prüfungsklassiker: Nach `b <- a` wirkt jede Änderung über `b` auch über `a`, denn es ist dasselbe Objekt.' },
      20: { bild: 'Die RAM-Kiste ist ein eigenes Objekt und bleibt unberührt.' }
    },
    aufgaben: [
      {
        titel: 'Nur über die Schnittstelle',
        text: 'Der Lieferschein soll alle Bauteile aufführen, die vorrätig sind. Name und Bestand sind privat. Ergänze die Bedingung und die Ausgabe so, dass von außen nur die öffentlichen Methoden benutzt werden. Geprüft wird mit leerem und gefülltem RAM-Lager.',
        geruest: KLASSE_BAUTEIL.slice(0, 7).concat([
          '  + METHODE istVorraetig(): boolean',
          '    GIB ZURÜCK lager > 0',
          '  ENDE METHODE'
        ], KLASSE_BAUTEIL.slice(10), [
          'regal <- [NEU Bauteil("GPU", 3), NEU Bauteil("RAM", 0), NEU Bauteil("SSD", 12)]',
          'FÜR JEDES b IN regal',
          '  WENN ... DANN',
          '    AUSGABE ...',
          '  ENDE WENN',
          'ENDE FÜR'
        ]).join('\n'),
        vorschlaege: [
          ['b.istVorraetig()', 'b.lager > 0', 'Bauteil.istVorraetig()'],
          ['b.etikett()', 'b.name', 'Bauteil.etikett()']
        ],
        faelle: [
          { name: 'RAM leer', aus: 'GPU: 3 Stück\nSSD: 12 Stück' },
          { name: 'RAM gefüllt', ersetze: [['"RAM", 0', '"RAM", 4']], aus: 'GPU: 3 Stück\nRAM: 4 Stück\nSSD: 12 Stück' }
        ],
        loesung: KLASSE_BAUTEIL.slice(0, 7).concat([
          '  + METHODE istVorraetig(): boolean',
          '    GIB ZURÜCK lager > 0',
          '  ENDE METHODE'
        ], KLASSE_BAUTEIL.slice(10), [
          'regal <- [NEU Bauteil("GPU", 3), NEU Bauteil("RAM", 0), NEU Bauteil("SSD", 12)]',
          'FÜR JEDES b IN regal',
          '  WENN b.istVorraetig() DANN',
          '    AUSGABE b.etikett()',
          '  ENDE WENN',
          'ENDE FÜR'
        ]).join('\n'),
        java: JAVA_BAUTEIL.slice(0, 9).concat([
          '    boolean istVorraetig() {',
          '        return lager > 0;',
          '    }'
        ], JAVA_BAUTEIL.slice(12), [
          '',
          'public class Lieferschein {',
          '    public static void main(String[] args) {',
          '        Bauteil[] regal = { new Bauteil("GPU", 3), new Bauteil("RAM", 0), new Bauteil("SSD", 12) };',
          '        for (Bauteil b : regal) {',
          '            if (b.istVorraetig()) {',
          '                System.out.println(b.etikett());',
          '            }',
          '        }',
          '    }',
          '}'
        ]),
        python: PY_BAUTEIL.slice(0, 5).concat([
          '    def ist_vorraetig(self):',
          '        return self._lager > 0'
        ], PY_BAUTEIL.slice(7), [
          '',
          '',
          'regal = [Bauteil("GPU", 3), Bauteil("RAM", 0), Bauteil("SSD", 12)]',
          'for b in regal:',
          '    if b.ist_vorraetig():',
          '        print(b.etikett())'
        ]),
        bild(v, ev, i, all, x) { return lagerBild(v, ev, i, all, x, { uml: 'klasse Bauteil\n  - name: String\n  - lager: int\n  + Bauteil(name: String, lager: int)\n  + istVorraetig(): boolean\n  + etikett(): String', teilX: 380, teilAbstand: 190, gut: 'LIEFERSCHEIN NUR ÜBER METHODEN' }); },
        hud(v) { return [['b zeigt auf', v.b && v.b.obj ? 'Kiste #' + v.b.id : '–']]; },
        tipp: 'Das Minus vor `name` und `lager` heißt: Von außen kommt niemand direkt heran. Frag die Kiste, auf die `b` gerade zeigt, mit ihren öffentlichen Methoden.',
        erklaerung: '`b.istVorraetig()` und `b.etikett()` fragen das Objekt, auf das `b` gerade zeigt, über seine öffentliche Schnittstelle. `b.lager > 0` und `b.name` greifen von außen auf private Attribute zu: Das verbietet die Kapselung, Java schon beim Übersetzen. `Bauteil.istVorraetig()` und `Bauteil.etikett()` fragen den Bauplan statt einer Kiste, der hat aber keinen Bestand.'
      },
      {
        titel: 'Zwei Zettel, eine Kiste',
        text: 'Die Montage bekommt einen eigenen Zettel `b` für die SSD-Kiste `a` und entnimmt vier SSDs. Danach soll das Etikett von `a` den neuen Bestand zeigen, denn es ist dieselbe Kiste. Ergänze die Zuweisung und die Entnahme.',
        geruest: KLASSE_BAUTEIL.concat([
          'a <- NEU Bauteil("SSD", 10)',
          'b <- ...',
          '...',
          'AUSGABE a.etikett()'
        ]).join('\n'),
        vorschlaege: [
          ['a', 'NEU Bauteil("SSD", 10)', 'a.etikett()'],
          ['b.entnehmen(4)', 'b.lager <- 6', 'entnehmen(b, 4)']
        ],
        faelle: [{ name: null, aus: 'SSD: 6 Stück' }],
        loesung: KLASSE_BAUTEIL.concat([
          'a <- NEU Bauteil("SSD", 10)',
          'b <- a',
          'b.entnehmen(4)',
          'AUSGABE a.etikett()'
        ]).join('\n'),
        java: JAVA_BAUTEIL.concat([
          '',
          'public class ZweiZettel {',
          '    public static void main(String[] args) {',
          '        Bauteil a = new Bauteil("SSD", 10);',
          '        Bauteil b = a;',
          '        b.entnehmen(4);',
          '        System.out.println(a.etikett());',
          '    }',
          '}'
        ]),
        python: PY_BAUTEIL.concat([
          '',
          '',
          'a = Bauteil("SSD", 10)',
          'b = a',
          'b.entnehmen(4)',
          'print(a.etikett())'
        ]),
        bild(v, ev, i, all, x) { return lagerBild(v, ev, i, all, x, { uml: UML_BAUTEIL, teilX: 500, gut: 'EINE KISTE, ZWEI ZETTEL' }); },
        hud(v) { return [['a zeigt auf', v.a && v.a.obj ? 'Kiste #' + v.a.id : '–'], ['b zeigt auf', v.b && v.b.obj ? 'Kiste #' + v.b.id : v.b !== undefined ? 'keine Kiste' : '–']]; },
        tipp: '`b` soll dieselbe Kiste meinen wie `a`, also bekommt `b` den Zettel von `a`. Eine neue Kiste entsteht nur mit `NEU`. Und geändert wird der Bestand nur über eine Methode der Kiste.',
        erklaerung: '`b <- a` kopiert die Referenz: zwei Zettel, eine Kiste. `b.entnehmen(4)` ändert diese Kiste, also zeigt `a.etikett()` 6 Stück. Mit `NEU Bauteil("SSD", 10)` bekäme `b` eine zweite Kiste, `a` hätte weiter 10. `a.etikett()` legt nur den Etikett-Text in `b`, ein Text hat keine Methode `entnehmen`. `b.lager <- 6` greift von außen auf ein privates Attribut zu, und `entnehmen(b, 4)` ruft eine Methode wie eine Funktion auf.'
      }
    ],
    falle: '`b <- a` baut **kein** zweites Objekt. Wer eine echte Kopie braucht, muss sie mit `NEU` (bzw. einem Kopierkonstruktor) bauen. Und Vergleiche: `a = b` fragt bei Objekten in Java (`==`), ob es **dieselbe** Kiste ist, nicht ob zwei Kisten gleich aussehen.',
    challenge: {
      typ: 'wahl',
      frage: 'Ohne Objekte führte das Lager zwei lose Listen: `namen <- ["GPU", "RAM", "SSD"]` und `lager <- [8, 3, 12]`. Jemand sortiert nur die Liste `lager` aufsteigend. Welchen Bestand zeigt danach die GPU (Position 0)? Beim Auswählen zeigt die Bühne die Listen so, wie die Antwort es behauptet.',
      optionen: [
        { t: 'Die GPU zeigt 3, den Bestand des RAM: Die Listen passen nicht mehr zusammen', ok: true, warum: 'Sortiert wurde nur `lager` zu `[3, 8, 12]`. `namen` blieb, also steht an Position 0 jetzt GPU neben der 3 des RAM. Mit Objekten bliebe der Bestand in der Kiste der GPU.' },
        { t: 'Die GPU zeigt weiter 8, denn beide Listen werden gemeinsam sortiert', warum: 'Zwei Listen wissen nichts voneinander. Nur ein Objekt hält Name und Bestand fest zusammen.' },
        { t: 'Das Sortieren bricht mit einem Fehler ab', warum: 'Eine Zahlenliste lässt sich problemlos sortieren. Gerade das ist das Tückische: Es gibt keinen Fehler, nur falsche Daten.' },
        { t: 'Die GPU zeigt 12, die größte Zahl kommt nach vorn', warum: 'Aufsteigend heißt: kleinste zuerst. Und selbst dann passte der Bestand nicht zum Namen.' }
      ],
      erklaerung: 'Parallele Listen hängen nur über die Position zusammen. Ein Objekt bündelt, was zusammengehört, darum sortiert man Objekte als Ganzes, etwa nach `lager`, und nichts reißt auseinander.'
    }
  });
  /* ---------- Kapselung: Lötstation mit Sperre ----------
   * Die Station ist das Objekt: Ihr Zählwerk (privat) sieht man nur auf dem Display. Die Platinen kommen aus den
   * pruefe()-Aufrufen des ganzen Laufs: wartend links, in der Station, fertig rechts (verbaut grün, Ausschuss rot).
   * Abgewiesene Platinen (gesperrt) bleiben vor der Station liegen, das Band steht. */
  const istStation = (w) => !!w && typeof w === 'object' && w.obj === 'Loetstation' && 'id' in w;
  const LOET_X = 480, LOET_WARTEN = 330, LOET_FERTIG = 630, LOET_ABSTAND = 100;
  function loetBild(v, ev, i, all, x, opt) {
    const o = opt || {};
    const z = { laeuft: 0.3, teile: [], ablagen: [], stationen: [], bannerY: 44, warn: '', ok: '', overlay: { uml: o.uml } };
    // letzter bekannter Stand jeder Station (auch während ihr Konstruktor noch läuft)
    const st = {}, reihe = [];
    const merke = (w) => { if (istStation(w)) { if (!st[w.id]) reihe.push(w.id); st[w.id] = w; } };
    for (let j = 0; j <= i && j < all.length; j++) { const e = all[j]; if (e) for (const sc of e.scopes) { for (const n in sc.vars) merke(sc.vars[n]); merke(sc.self); } }
    const ctorVon = ev ? ev.scopes.slice(1).reverse().find((sc) => /^KONSTRUKTOR/.test(sc.name || '') && istStation(sc.self)) : null;
    const zl = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n').filter((l) => l) : [];
    if (o.typenschild) {
      // A2: jede Station zeigt ihre Nummer auf dem Display
      reihe.forEach((id, k) => {
        const f = st[id].f || {}, bau = ctorVon && ctorVon.self.id === id;
        z.stationen.push({ id: 's' + id, x: 380 + k * 320, name: 'LÖTSTATION', anzeige: bau ? 'EINRICHTEN' : f.nummer === null || f.nummer === undefined ? 'OHNE NUMMER' : 'NR. ' + f.nummer,
          led: bau ? 'gelb' : f.nummer === null || f.nummer === undefined ? 'rot' : 'gruen', scan: bau ? 1 : 0 });
      });
      z.laeuft = 0;
      if (zl.length) z.zettel = { x: 40, y: 128, w: 250, titel: 'TYPENSCHILDER', zeilen: zl, neu: ev && /^Ausgabe/.test(ev.msg || '') ? zl.length - 1 : -1 };
      endkontrolle(z, ev, x, o.gut);
      return z;
    }
    // alle Prüfungen des ganzen Laufs: Platine, Beginn, Ende, Ergebnis
    const rufe = [];
    all.forEach((e, j) => {
      if (!e) return;
      if (e.ruf && e.ruf.methode === 'pruefe') rufe.push({ p: e.ruf.args[0], von: j, bis: Infinity, w: null });
      if (e.rueck && e.rueck.methode === 'pruefe') for (let k = rufe.length - 1; k >= 0; k--) if (rufe[k].bis === Infinity) { rufe[k].bis = j; rufe[k].w = e.rueck.wert; break; }
    });
    const statusVon = (w) => (w === 'verbaut' ? 'ok' : /^Ausschuss/.test(String(w)) ? 'defekt' : undefined);
    const warten = [], fertig = [];
    let jetzt = null, frisch = null;
    rufe.forEach((r, k) => {
      if (r.von > i) warten.push(k);
      else if (r.bis > i) jetzt = k;
      else if (r.bis === i) frisch = k;
      else if (r.w === 'gesperrt') warten.unshift(k);
      else fertig.push(k);
    });
    // abgewiesene zuerst (sie liegen schon vor der Station), dann die noch kommenden
    const abgewiesen = warten.filter((k) => rufe[k].bis < i), kommend = warten.filter((k) => !(rufe[k].bis < i));
    const da = reihe.length > 0;
    abgewiesen.concat(kommend).forEach((k, n) => { if (da && n < 3) z.teile.push({ id: 'p' + k, typ: 'board', x: LOET_WARTEN - n * LOET_ABSTAND, label: String(rufe[k].p), einfahren: true }); });
    fertig.forEach((k, n) => { const pos = fertig.length - 1 - n; if (pos < 3) z.teile.push({ id: 'p' + k, typ: 'board', x: LOET_FERTIG + pos * LOET_ABSTAND, label: String(rufe[k].p), status: statusVon(rufe[k].w), einfahren: true }); });
    if (jetzt !== null) z.teile.push({ id: 'p' + jetzt, typ: 'board', x: LOET_X, label: String(rufe[jetzt].p), status: 'scan', einfahren: true });
    if (frisch !== null) z.teile.push({ id: 'p' + frisch, typ: 'board', x: LOET_X, label: String(rufe[frisch].p), status: statusVon(rufe[frisch].w), einfahren: true });
    // Display: das private Zählwerk zeigt sich nur hier
    const s = da ? st[reihe[0]] : null, n = s && s.f && typeof s.f.fehlerInFolge === 'number' ? s.f.fehlerInFolge : 0;
    const MAX = ev && ev.statik && ev.statik.Loetstation && typeof ev.statik.Loetstation.MAX_IN_FOLGE === 'number' ? ev.statik.Loetstation.MAX_IN_FOLGE : 3;
    const station = { id: 'loet', x: LOET_X, name: 'LÖTSTATION', anzeige: da ? 'BEREIT' : '', led: da ? 'gruen' : 'aus', scan: 0 };
    if (frisch !== null) { const w = rufe[frisch].w; station.anzeige = String(w).toUpperCase(); station.led = w === 'verbaut' ? 'gruen' : 'rot'; }
    else if (da && n >= MAX) { station.anzeige = 'GESPERRT'; station.led = 'rot'; }
    else if (jetzt !== null) { station.anzeige = 'PRÜFE'; station.led = 'gelb'; station.scan = 1; }
    else if (n > 0) { station.anzeige = 'FEHLER ' + n + '/' + MAX; station.led = 'gelb'; }
    z.stationen = [station];
    if (da && n >= MAX) z.laeuft = 0;
    if (zl.length) z.zettel = { x: 610, y: 112, w: 300, titel: 'PRÜFPROTOKOLL', zeilen: zl, neu: ev && /^Ausgabe/.test(ev.msg || '') ? zl.length - 1 : -1 };
    endkontrolle(z, ev, x, o.gut);
    return z;
  }
  const loetHud = (v, ev) => {
    const s = ev ? ev.scopes.map((sc) => (istStation(sc.self) ? sc.self : sc.vars.s)).filter(istStation).pop() : null;
    const MAX = ev && ev.statik && ev.statik.Loetstation ? ev.statik.Loetstation.MAX_IN_FOLGE : 3;
    const n = s && s.f ? s.f.fehlerInFolge : null;
    return [['Platine', v && typeof v.p === 'string' ? v.p : '–'], ['Station', n === null || n === undefined ? '–' : n >= MAX ? 'gesperrt' : 'frei']];
  };
  const LOET_ATTR = ['+ MAX_IN_FOLGE: int {final} = 3', '- fehlerInFolge: int'];
  const UML_LOET = (extra) => 'klasse Loetstation\n  ' + LOET_ATTR.concat(['+ pruefe(platine: String): String', '+ istGesperrt(): boolean'], extra || []).join('\n  ');
  const KLASSE_LOET = [
    'KLASSE Loetstation',
    '  + STATISCH MAX_IN_FOLGE: int {final} <- 3',
    '  - fehlerInFolge: int <- 0',
    '  + METHODE pruefe(platine: String): String',
    '    WENN istGesperrt() DANN',
    '      GIB ZURÜCK "gesperrt"',
    '    ENDE WENN',
    '    WENN platine = "ok" DANN',
    '      fehlerInFolge <- 0',
    '      GIB ZURÜCK "verbaut"',
    '    ENDE WENN',
    '    fehlerInFolge <- fehlerInFolge + 1',
    '    GIB ZURÜCK "Ausschuss " + fehlerInFolge + "/" + MAX_IN_FOLGE',
    '  ENDE METHODE',
    '  + METHODE istGesperrt(): boolean',
    '    GIB ZURÜCK fehlerInFolge >= MAX_IN_FOLGE',
    '  ENDE METHODE',
    'ENDE KLASSE'
  ];
  const JAVA_LOET = [
    'class Loetstation {',
    '    public static final int MAX_IN_FOLGE = 3; // Konstante',
    '    private int fehlerInFolge = 0;',
    '',
    '    public String pruefe(String platine) {',
    '        if (istGesperrt()) {',
    '            return "gesperrt";',
    '        }',
    '        if (platine.equals("ok")) {',
    '            fehlerInFolge = 0;',
    '            return "verbaut";',
    '        }',
    '        fehlerInFolge = fehlerInFolge + 1;',
    '        return "Ausschuss " + fehlerInFolge + "/" + MAX_IN_FOLGE;',
    '    }',
    '',
    '    public boolean istGesperrt() {',
    '        return fehlerInFolge >= MAX_IN_FOLGE;',
    '    }',
    '}'
  ];
  const PY_LOET = [
    'class Loetstation:',
    '    MAX_IN_FOLGE = 3  # Konstante: GROSS geschrieben, Python erzwingt es nicht',
    '',
    '    def __init__(self):',
    '        self._fehler_in_folge = 0',
    '',
    '    def pruefe(self, platine):',
    '        if self.ist_gesperrt():',
    '            return "gesperrt"',
    '        if platine == "ok":',
    '            self._fehler_in_folge = 0',
    '            return "verbaut"',
    '        self._fehler_in_folge = self._fehler_in_folge + 1',
    '        return f"Ausschuss {self._fehler_in_folge}/{Loetstation.MAX_IN_FOLGE}"',
    '',
    '    def ist_gesperrt(self):',
    '        return self._fehler_in_folge >= Loetstation.MAX_IN_FOLGE'
  ];
  // Vorschau der Challenge: gesperrte Station nach drei kalten Lötstellen, der UML-Kasten mit der Zeile aus der Antwort
  const LOET_EXTRA = ['+ setFehlerInFolge(n: int)', '+ getFehlerInFolge(): int', '- letzterFehler: String', '- anzahlStationen: int {static}'];
  function loetVorschau(w) {
    const teile = [{ id: 'w', typ: 'board', x: LOET_WARTEN, label: 'ok' }].concat([0, 1, 2].map((k) => ({ id: 'f' + k, typ: 'board', x: LOET_FERTIG + k * LOET_ABSTAND, label: 'kalt', status: 'defekt' })));
    return { laeuft: 0, teile, ablagen: [], bannerY: 44, warn: '', ok: '', stationen: [{ id: 'loet', x: LOET_X, name: 'LÖTSTATION', anzeige: 'GESPERRT', led: 'rot', scan: 0 }],
      overlay: { uml: UML_LOET([LOET_EXTRA[w] || LOET_EXTRA[0]]) } };
  }
  SW.szene({
    welt: 'factory', thema: 'oop-kapselung',
    titel: 'Lötstation mit Sperre',
    kurz: 'Die Lötstation zählt kalte Lötstellen **in Folge**. Ab drei steht sie still. Das Zählwerk ist **privat** (`-`): Kein Programmteil kann es heimlich auf 0 drehen. Die Grenze 3 ist eine **Konstante** (`{final}`): Sie steht fest und lässt sich zur Laufzeit nicht hochsetzen.',
    pseudo: KLASSE_LOET.concat([
      's <- NEU Loetstation()',
      'platinen <- ["kalt", "ok", "kalt", "kalt", "kalt", "ok"]',
      'FÜR JEDES p IN platinen',
      '  AUSGABE p, "->", s.pruefe(p)',
      'ENDE FÜR'
    ]).join('\n'),
    faelle: [
      { name: 'Drei kalte in Folge' },
      { name: 'Gute dazwischen', ersetze: [['"kalt", "kalt", "kalt", "ok"', '"kalt", "ok", "kalt", "ok"']] }
    ],
    languages: {
      java: JAVA_LOET.map((l, k) => l + (['  @1', '  @2', '  @3', '', '  @4', '  @5', '  @6', '  @7', '  @8', '  @9', '  @10', '  @11', '  @12', '  @13', '  @14', '', '  @15', '  @16', '  @17', '  @18'][k] || '')).concat([
        '',
        'public class Loetlinie {',
        '    public static void main(String[] args) {',
        '        Loetstation s = new Loetstation();  @19',
        '        String[] platinen = {"kalt", "ok", "kalt", "kalt", "kalt", "ok"};  @20',
        '        for (String p : platinen) {  @21',
        '            System.out.println(p + " -> " + s.pruefe(p));  @22',
        '        }  @23',
        '    }',
        '}'
      ]),
      python: PY_LOET.map((l, k) => l + (['  @1', '  @2', '', '', '  @3', '', '  @4', '  @5', '  @6', '  @8', '  @9', '  @10', '  @12', '  @13', '', '  @15', '  @16'][k] || '')).concat([
        '',
        '',
        's = Loetstation()  @19',
        'platinen = ["kalt", "ok", "kalt", "kalt", "kalt", "ok"]  @20',
        'for p in platinen:  @21',
        '    print(p, "->", s.pruefe(p))  @22'
      ])
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return loetVorschau(x.wahl);
      return loetBild(v, ev, i, all, x, { uml: UML_LOET() });
    },
    hud(v, ev, x) {
      if (x && x.wahl !== undefined) return [['zusätzliche Zeile', LOET_EXTRA[x.wahl] || '–']];
      return loetHud(v, ev);
    },
    metapher: 'Die Station ist ein **verplombtes Gerät**. Das Zählwerk sitzt im Gehäuse, von außen gibt es nur den Einschub für die Platine (`pruefe`) und die Kontrolllampe (`istGesperrt`). Die Grenze 3 ist ins Typenschild **eingeprägt**: Niemand kann sie umschreiben, auch nicht der Schichtleiter, der gerade Stückzahl braucht.',
    beruf: '**Kapselung** (Geheimnisprinzip): Veränderliche Attribute sind privat (`-`), von außen geht es nur über öffentliche Methoden (`+`). Eine fachliche Methode wie `pruefe()` hält bei jeder Änderung die Regeln ein, ein offener Setter würde sie umgehen. `{final}` im UML ist eine **Konstante**, in Java `static final`, in Python per Absprache GROSS geschrieben. `istGesperrt()` ist ein **berechnetes Attribut**: Der Wert wird jedes Mal aus `fehlerInFolge` ermittelt statt doppelt gespeichert.',
    notizen: {
      1: { bild: 'Der Bauplan der Lötstation.' },
      2: { bild: 'Die Grenze 3 ist ins Typenschild eingeprägt.', beruf: '`{final}`: Konstante. Im UML `+ MAX_IN_FOLGE: int {final} = 3`, in Java `public static final int MAX_IN_FOLGE = 3`. Öffentlich ist hier unbedenklich, denn ändern kann sie niemand.' },
      3: { bild: 'Das Zählwerk sitzt im Gehäuse, von außen sieht man nur das Display.', beruf: '`-` heißt privat: Nur Methoden der eigenen Klasse dürfen es lesen und schreiben.' },
      4: { bild: 'Eine Platine fährt in die Station.', beruf: 'Fachliche Methode statt Setter: Sie ändert den Zähler nur nach den Regeln der Station.' },
      5: { bild: 'Zuerst die Sperre: Ist die Station gesperrt, wird gar nichts geprüft.' },
      8: { bild: 'Gute Lötstelle: Die Platine wird verbaut.' },
      9: { bild: 'Das Zählwerk springt auf 0, denn es zählt nur Fehler in Folge.' },
      12: { bild: 'Kalte Lötstelle: Ausschuss, das Zählwerk zählt eins weiter.' },
      15: { bild: 'Die Kontrolllampe fragt das Zählwerk.', beruf: '**Berechnetes Attribut**: `istGesperrt()` speichert nichts, sondern rechnet jedes Mal aus `fehlerInFolge`.' },
      19: { bild: 'Die Station wird aufgestellt, das Zählwerk steht auf 0.' },
      20: { bild: 'Sechs Platinen warten auf dem Band.' },
      22: { bild: 'Jede Platine geht durch die Station, das Ergebnis kommt ins Prüfprotokoll.', beruf: 'Das Hauptprogramm kennt die Sperrregel gar nicht. Es ruft nur `pruefe()` auf und bekommt die Antwort.' }
    },
    aufgaben: [
      {
        titel: 'Wartung statt Hintertür',
        text: 'Nach drei kalten Lötstellen steht die Station. Der Meister tauscht die Lötspitze und soll sie danach wieder freigeben, ohne die Kapselung zu umgehen. Ergänze die Methode `wartung()` und ihren Aufruf im Hauptprogramm. Geprüft wird mit drei und mit vier kalten Platinen.',
        geruest: KLASSE_LOET.slice(0, 17).concat([
          '  + METHODE wartung()',
          '    ...',
          '  ENDE METHODE',
          'ENDE KLASSE',
          's <- NEU Loetstation()',
          'FÜR JEDES p IN ["kalt", "kalt", "kalt"]',
          '  AUSGABE s.pruefe(p)',
          'ENDE FÜR',
          '...',
          'AUSGABE s.pruefe("ok")'
        ]).join('\n'),
        vorschlaege: [
          ['fehlerInFolge <- 0', 'MAX_IN_FOLGE <- 99', 'GIB ZURÜCK 0'],
          ['s.wartung()', 's.fehlerInFolge <- 0', 'Loetstation.MAX_IN_FOLGE <- 4', 'wartung()']
        ],
        faelle: [
          { name: 'Drei kalte', aus: 'Ausschuss 1/3\nAusschuss 2/3\nAusschuss 3/3\nverbaut' },
          { name: 'Vier kalte', ersetze: [['"kalt", "kalt", "kalt"', '"kalt", "kalt", "kalt", "kalt"']], aus: 'Ausschuss 1/3\nAusschuss 2/3\nAusschuss 3/3\ngesperrt\nverbaut' }
        ],
        loesung: KLASSE_LOET.slice(0, 17).concat([
          '  + METHODE wartung()',
          '    fehlerInFolge <- 0',
          '  ENDE METHODE',
          'ENDE KLASSE',
          's <- NEU Loetstation()',
          'FÜR JEDES p IN ["kalt", "kalt", "kalt"]',
          '  AUSGABE s.pruefe(p)',
          'ENDE FÜR',
          's.wartung()',
          'AUSGABE s.pruefe("ok")'
        ]).join('\n'),
        java: JAVA_LOET.slice(0, 19).concat([
          '',
          '    public void wartung() {',
          '        fehlerInFolge = 0;',
          '    }',
          '}',
          '',
          'public class Wartung {',
          '    public static void main(String[] args) {',
          '        Loetstation s = new Loetstation();',
          '        String[] platinen = {"kalt", "kalt", "kalt"};',
          '        for (String p : platinen) {',
          '            System.out.println(s.pruefe(p));',
          '        }',
          '        s.wartung();',
          '        System.out.println(s.pruefe("ok"));',
          '    }',
          '}'
        ]),
        python: PY_LOET.concat([
          '',
          '    def wartung(self):',
          '        self._fehler_in_folge = 0',
          '',
          '',
          's = Loetstation()',
          'for p in ["kalt", "kalt", "kalt"]:',
          '    print(s.pruefe(p))',
          's.wartung()',
          'print(s.pruefe("ok"))'
        ]),
        bild(v, ev, i, all, x) { return loetBild(v, ev, i, all, x, { uml: UML_LOET(['+ wartung()']), gut: 'FREIGABE NUR ÜBER WARTUNG' }); },
        hud(v, ev) { return loetHud(v, ev); },
        tipp: 'Innerhalb der Klasse darf die Station ihr eigenes Zählwerk zurückstellen. Von außen geht es nur über eine öffentliche Methode, und zwar an der Station `s`.',
        erklaerung: '`wartung()` stellt das private Zählwerk auf 0, und das darf nur die Klasse selbst. Das Hauptprogramm ruft `s.wartung()` auf, danach wird die gute Platine verbaut. `MAX_IN_FOLGE <- 99` will eine Konstante ändern, das verbieten `{final}` und Java schon beim Übersetzen. `GIB ZURÜCK 0` beendet die Methode, ohne etwas zurückzustellen, die Station bleibt gesperrt. `s.fehlerInFolge <- 0` greift von außen auf ein privates Attribut zu, `Loetstation.MAX_IN_FOLGE <- 4` will wieder die Konstante ändern, und `wartung()` ohne `s.` ruft eine Methode wie eine Funktion auf.'
      },
      {
        titel: 'Die Nummer bleibt',
        text: 'Die Linie bekommt zwei Lötstationen. Jede erhält beim Aufstellen ihre Nummer, und die bleibt für immer (`{final}`). Ergänze den Konstruktor und die Ausgabe der beiden Nummern.',
        geruest: [
          'KLASSE Loetstation',
          '  + STATISCH MAX_IN_FOLGE: int {final} <- 3',
          '  - nummer: String {final}',
          '  - fehlerInFolge: int <- 0',
          '  KONSTRUKTOR Loetstation(nummer: String)',
          '    ...',
          '  ENDE KONSTRUKTOR',
          '  + METHODE getNummer(): String',
          '    GIB ZURÜCK nummer',
          '  ENDE METHODE',
          'ENDE KLASSE',
          'a <- NEU Loetstation("L1")',
          'b <- NEU Loetstation("L2")',
          '...'
        ].join('\n'),
        vorschlaege: [
          ['DIESES.nummer <- nummer', 'nummer <- nummer', 'MAX_IN_FOLGE <- 3'],
          ['AUSGABE a.getNummer(), b.getNummer()', 'AUSGABE a.nummer, b.nummer', 'AUSGABE Loetstation.getNummer()']
        ],
        faelle: [
          { name: 'L1 und L2', aus: 'L1 L2' },
          { name: 'L1 und L9', ersetze: [['"L2"', '"L9"']], aus: 'L1 L9' }
        ],
        loesung: [
          'KLASSE Loetstation',
          '  + STATISCH MAX_IN_FOLGE: int {final} <- 3',
          '  - nummer: String {final}',
          '  - fehlerInFolge: int <- 0',
          '  KONSTRUKTOR Loetstation(nummer: String)',
          '    DIESES.nummer <- nummer',
          '  ENDE KONSTRUKTOR',
          '  + METHODE getNummer(): String',
          '    GIB ZURÜCK nummer',
          '  ENDE METHODE',
          'ENDE KLASSE',
          'a <- NEU Loetstation("L1")',
          'b <- NEU Loetstation("L2")',
          'AUSGABE a.getNummer(), b.getNummer()'
        ].join('\n'),
        java: [
          'class Loetstation {',
          '    public static final int MAX_IN_FOLGE = 3;',
          '    private final String nummer;',
          '    private int fehlerInFolge = 0;',
          '',
          '    public Loetstation(String nummer) {',
          '        this.nummer = nummer;',
          '    }',
          '',
          '    public String getNummer() {',
          '        return nummer;',
          '    }',
          '}',
          '',
          'public class Typenschild {',
          '    public static void main(String[] args) {',
          '        Loetstation a = new Loetstation("L1");',
          '        Loetstation b = new Loetstation("L2");',
          '        System.out.println(a.getNummer() + " " + b.getNummer());',
          '    }',
          '}'
        ],
        python: [
          'class Loetstation:',
          '    MAX_IN_FOLGE = 3',
          '',
          '    def __init__(self, nummer):',
          '        self._nummer = nummer',
          '        self._fehler_in_folge = 0',
          '',
          '    def get_nummer(self):',
          '        return self._nummer',
          '',
          '',
          'a = Loetstation("L1")',
          'b = Loetstation("L2")',
          'print(a.get_nummer(), b.get_nummer())'
        ],
        bild(v, ev, i, all, x) { return loetBild(v, ev, i, all, x, { typenschild: true, uml: 'klasse Loetstation\n  + MAX_IN_FOLGE: int {final} = 3\n  - nummer: String {final}\n  - fehlerInFolge: int\n  + Loetstation(nummer: String)\n  + getNummer(): String', gut: 'JEDE STATION IHRE NUMMER' }); },
        hud(v) { const nr = (w) => (w && w.f ? (w.f.nummer === null || w.f.nummer === undefined ? 'keine' : w.f.nummer) : '–'); return [['Nummer von a', nr(v.a)], ['Nummer von b', nr(v.b)]]; },
        tipp: 'Im Konstruktor heißen Parameter und Attribut beide `nummer`. Mit `DIESES` ist das Attribut der neuen Station gemeint. Von außen liest man ein privates Attribut nur über eine öffentliche Methode einer bestimmten Station.',
        erklaerung: '`DIESES.nummer <- nummer` schreibt den Parameter in das Attribut der neuen Station, genau einmal, wie es `{final}` verlangt. `nummer <- nummer` weist dem Parameter seinen eigenen Wert zu, das Attribut bleibt leer (Java meldet sogar, dass die Konstante nie gesetzt wird). `MAX_IN_FOLGE <- 3` setzt eine Konstante neu, und das ist auch mit demselben Wert verboten. `a.getNummer()` liest über den Getter, `a.nummer` greift von außen auf ein privates Attribut zu, und `Loetstation.getNummer()` fragt den Bauplan statt einer Station.'
      }
    ],
    falle: 'Kapselung heißt **nicht**, zu jedem Attribut einen Getter und einen Setter zu schreiben. Ein `setFehlerInFolge(0)` wäre eine offene Hintertür: Die Sperre stünde im Code, aber jeder könnte sie zurückdrehen. Und `final` ist nicht dasselbe wie `private`: Eine Konstante darf öffentlich sein, ein veränderlicher Zähler nicht.',
    challenge: {
      typ: 'wahl',
      frage: 'Die Sperre soll halten: Nach drei kalten Lötstellen in Folge darf kein Programmteil die Station einfach weiterlaufen lassen. Welche zusätzliche Zeile im UML-Kasten würde die Sperre wirkungslos machen? Beim Auswählen zeigt der UML-Kasten die Klasse mit dieser Zeile.',
      optionen: [
        { t: '`+ setFehlerInFolge(n: int)`', ok: true, warum: 'Ein öffentlicher Setter erlaubt jedem Programmteil `s.setFehlerInFolge(0)`. Die Station zählt zwar weiter, aber jeder kann den Zähler ohne Wartung zurückdrehen.' },
        { t: '`+ getFehlerInFolge(): int`', warum: 'Ein Getter liest den Zähler nur. Ändern kann man damit nichts, die Sperre bleibt.' },
        { t: '`- letzterFehler: String`', warum: 'Ein weiteres privates Attribut. Von außen kommt niemand heran, an der Sperre ändert es nichts.' },
        { t: '`- anzahlStationen: int {static}`', warum: 'Ein privates Klassenattribut zählt die Stationen. Mit dem Zählwerk einer einzelnen Station hat es nichts zu tun.' }
      ],
      erklaerung: 'Gefährlich ist ein öffentlicher Weg, den Zustand **beliebig** zu setzen. Getter, private Attribute und Klassenattribute lassen das Zählwerk in Ruhe. Darum gibt es für `fehlerInFolge` keinen Setter, sondern nur fachliche Methoden wie `pruefe()` und `wartung()`.'
    }
  });
  /* ---------- Entwurf: vom Auftragstext zur Stückliste (Substantiv-Verb-Verfahren) ----------
   * Am Leitstand hängt ein Whiteboard: links der Auftragstext, in dem die Wörter nach Wortart markiert werden,
   * rechts wächst das Klassendiagramm. Jeder Schritt zeigt, was aus einem Wort im Entwurf wird. */
  const STK_SAETZE = [
    [['Jedes '], ['PC-Modell', 'a', 'wModell'], [' hat eine '], ['Stückliste', 'k', 'wStk'], ['.']],
    [['Die Stückliste enthält '], ['beliebig viele', 'n', 'wViele'], [' '], ['Positionen', 'k', 'wPos'], ['.']],
    [['Ohne Stückliste gibt es keine Position.', 'n', 'wOhne']],
    [['Jede Position nennt '], ['genau ein', 'n', 'wEin'], [' '], ['Bauteil', 'k', 'wBt']],
    [['und die benötigte '], ['Menge', 'a', 'wMenge'], ['.']],
    [['Ein Bauteil hat '], ['Bezeichnung', 'a', 'wBez'], [' und '], ['Gewicht', 'a', 'wGew'], ['.']],
    [['Man '], ['fügt', 'v', 'wFuegt'], [' der Stückliste Bauteile '], ['hinzu', 'v', 'wHinzu'], ['.']],
    [['Die Position '], ['berechnet ihr Gewicht', 'v', 'wGewicht'], [',']],
    [['die Stückliste das '], ['Gesamtgewicht', 'v', 'wGesamt'], ['.']]
  ];
  const STK_KLASSEN = {
    Stueckliste: { x: 395, y: 10, w: 290, attr: [['modell', '- modell: String'], ['positionen', '- positionen: List<Position>']], meth: [['hinzufuegen', '+ hinzufuegen(b: Bauteil, menge: int)'], ['gesamtgewicht', '+ gesamtgewicht(): int']] },
    Position: { x: 450, y: 175, w: 180, attr: [['bauteil', '- bauteil: Bauteil'], ['menge', '- menge: int']], meth: [['gewicht', '+ gewicht(): int']] },
    Bauteil: { x: 715, y: 175, w: 195, attr: [['bezeichnung', '- bezeichnung: String'], ['gewichtInGramm', '- gewichtInGramm: int']], meth: [['getGewicht', '+ getGewicht(): int']] }
  };
  const klasseH = (nA, nM) => 26 + Math.max(1, nA) * 17 + 8 + Math.max(1, nM) * 17 + 8;
  const ALLES_STK = new Set(['wModell', 'wStk', 'wViele', 'wPos', 'wOhne', 'wEin', 'wBt', 'wMenge', 'wBez', 'wGew', 'wFuegt', 'wHinzu', 'wGewicht', 'wGesamt', 'kompo', 'assoz']
    .concat(...Object.entries(STK_KLASSEN).map(([n, k]) => [n].concat(k.attr.map(([a]) => n + '.' + a), k.meth.map(([m]) => n + '.' + m)))));
  // opt: { saetze (statt des Auftrags), klassen (Änderungen je Klasse: y, attr, meth), extra: weitere Knoten und Kanten, aus: Ausgabe }
  function stkTafel(sicht, hl, opt) {
    const o = opt || {}, knoten = [], kanten = [];
    (o.saetze || STK_SAETZE).forEach((satz, n) => knoten.push({ id: 's' + n, art: 'satz', x: 10, y: 8 + n * 22, w: 360, h: 18, gr: 12,
      segs: satz.map(([t, m, id]) => ({ t, m, an: id && sicht.has(id) ? 1 : 0, hl: !!(id && hl.has(id)) })) }));
    knoten.push({ id: 'legende', art: 'satz', x: 10, y: 214, w: 360, h: 18, gr: 11,
      segs: [{ t: 'Klasse', m: 'k', an: 1 }, { t: '  ' }, { t: 'Attribut', m: 'a', an: 1 }, { t: '  ' }, { t: 'Methode', m: 'v', an: 1 }, { t: '  ' }, { t: 'Menge/Beziehung', m: 'n', an: 1 }] });
    for (const [name, k0] of Object.entries(STK_KLASSEN)) {
      if (!sicht.has(name)) continue;
      const k = Object.assign({}, k0, (o.klassen || {})[name] || {});
      const zeile = ([id, t]) => (sicht.has(name + '.' + id) ? { t, hl: hl.has(name + '.' + id) } : { t: '' });
      knoten.push({ id: 'k' + name, art: 'klasse', name, x: k.x, y: k.y, w: k.w, h: klasseH(k.attr.length, k.meth.length), gr: 12, nA: k.attr.length,
        hl: hl.has(name) ? 1 : 0, attribute: k.attr.map(zeile), methoden: k.meth.map(zeile) });
    }
    if (sicht.has('kompo')) kanten.push({ id: 'kompo', von: 'kStueckliste', nach: 'kPosition', art: 'kompo', mvon: '1', mnach: '*', text: o.ohneText ? '' : 'enthält', dx: 42, dy: -5, hl: hl.has('kompo') ? 1 : 0 });
    if (sicht.has('assoz')) kanten.push({ id: 'assoz', von: 'kPosition', nach: 'kBauteil', art: 'assoz', mvon: '*', mnach: '1', text: o.ohneText ? '' : 'nennt', hl: hl.has('assoz') ? 1 : 0 });
    (o.extra || []).forEach((e) => (e.von ? kanten : knoten).push(e));
    if (o.aus) knoten.push({ id: 'aus', art: 'notiz', x: 10, y: 240, w: 360, h: 30, gr: 12, text: o.aus });
    return { id: 'tafel', x: 16, y: 34, w: 928, h: 302, titel: o.titel || 'LEITSTAND · ENTWURF STÜCKLISTE', knoten, kanten };
  }
  const STK_SCHRITTE = [
    { z: 15, msg: 'Substantiv „Stückliste“: Sie hat eigene Daten und eine eigene Aufgabe. Das wird eine Klasse.', zeig: ['wStk', 'Stueckliste'] },
    { z: 8, msg: 'Substantiv „Positionen“: Jede Zeile der Stückliste hat eigene Werte. Auch das wird eine Klasse.', zeig: ['wPos', 'Position'] },
    { z: 1, msg: 'Substantiv „Bauteil“: steht im Katalog, mit eigenen Daten. Dritte Klasse.', zeig: ['wBt', 'Bauteil'] },
    { z: 16, msg: '„PC-Modell“ ist nur ein Name, ohne eigenes Verhalten: ein Attribut der Stückliste.', zeig: ['wModell', 'Stueckliste.modell'] },
    { z: 2, msg: '„Bezeichnung“ beschreibt das Bauteil mit einem einzelnen Wert: Attribut.', zeig: ['wBez', 'Bauteil.bezeichnung'] },
    { z: 3, msg: '„Gewicht“ ist ebenfalls ein Einzelwert des Bauteils: Attribut, mit Einheit im Namen.', zeig: ['wGew', 'Bauteil.gewichtInGramm'] },
    { z: 10, msg: '„Menge“: Das Bauteil im Katalog hat keine Menge, die Stückliste als Ganzes auch nicht. Die Menge gehört zur Position.', zeig: ['wMenge', 'Position.menge'] },
    { z: 9, msg: '„genau ein Bauteil“: Die Position kennt ihr Bauteil. Das Bauteil lebt im Katalog weiter, also eine Assoziation * → 1.', zeig: ['wEin', 'Position.bauteil', 'assoz'] },
    { z: 17, msg: '„beliebig viele“ und „ohne Stückliste keine Position“: Die Stückliste besteht aus ihren Positionen. Komposition 1 ◆ *.', zeig: ['wViele', 'wOhne', 'Stueckliste.positionen', 'kompo'] },
    { z: 21, msg: 'Verb „fügt … hinzu“: eine Methode der Stückliste, denn sie verwaltet die Liste.', zeig: ['wFuegt', 'wHinzu', 'Stueckliste.hinzufuegen'] },
    { z: 11, msg: 'Verb „berechnet ihr Gewicht“: Die Position hat die Menge und kennt das Bauteil. Die Methode gehört dorthin, wo die Daten sind.', zeig: ['wGewicht', 'Position.gewicht'] },
    { z: 4, msg: 'Dafür muss die Position das Gewicht des Bauteils lesen. Das Attribut bleibt privat, ein Getter gibt es heraus.', zeig: ['Bauteil.getGewicht'] },
    { z: 24, msg: '„Gesamtgewicht“: Nur die Stückliste kennt alle Positionen. Sie fragt jede nach ihrem Gewicht und summiert.', zeig: ['wGesamt', 'Stueckliste.gesamtgewicht'] },
    { z: 35, msg: 'Probe: 2 × RAM zu 30 g und 1 × SSD zu 60 g ergeben 120 g. Der Entwurf trägt.', zeig: ['aus'], aus: 'Gesamtgewicht: 120 g' }
  ];
  const stkStand = (i) => {
    const sicht = new Set(), hl = new Set();
    STK_SCHRITTE.forEach((st, k) => { if (k <= i) st.zeig.forEach((s) => sicht.add(s)); if (k === i) st.zeig.forEach((s) => hl.add(s)); });
    return { sicht, hl };
  };
  const KLASSE_STK = [
    'KLASSE Bauteil',
    '  - bezeichnung: String',
    '  - gewichtInGramm: int',
    '  + METHODE getGewicht(): int',
    '    GIB ZURÜCK gewichtInGramm',
    '  ENDE METHODE',
    'ENDE KLASSE',
    'KLASSE Position',
    '  - bauteil: Bauteil',
    '  - menge: int',
    '  + METHODE gewicht(): int',
    '    GIB ZURÜCK bauteil.getGewicht() * menge',
    '  ENDE METHODE',
    'ENDE KLASSE',
    'KLASSE Stueckliste',
    '  - modell: String',
    '  - positionen: Liste <- []',
    '  KONSTRUKTOR Stueckliste(modell: String)',
    '    DIESES.modell <- modell',
    '  ENDE KONSTRUKTOR',
    '  + METHODE hinzufuegen(b: Bauteil, menge: int)',
    '    ANHÄNGEN(positionen, NEU Position(b, menge))',
    '  ENDE METHODE',
    '  + METHODE gesamtgewicht(): int',
    '    summe <- 0',
    '    FÜR JEDES p IN positionen',
    '      summe <- summe + p.gewicht()',
    '    ENDE FÜR',
    '    GIB ZURÜCK summe',
    '  ENDE METHODE',
    'ENDE KLASSE'
  ];
  const HAUPT_STK = [
    's <- NEU Stueckliste("Office-PC")',
    's.hinzufuegen(NEU Bauteil("RAM", 30), 2)',
    's.hinzufuegen(NEU Bauteil("SSD", 60), 1)',
    'AUSGABE "Gesamtgewicht:", s.gesamtgewicht(), "g"'
  ];
  const JAVA_STK = [
    'import java.util.ArrayList;',
    'import java.util.List;',
    '',
    'class Bauteil {',
    '    private String bezeichnung;',
    '    private int gewichtInGramm;',
    '',
    '    Bauteil(String bezeichnung, int gewichtInGramm) {',
    '        this.bezeichnung = bezeichnung;',
    '        this.gewichtInGramm = gewichtInGramm;',
    '    }',
    '',
    '    int getGewicht() {',
    '        return gewichtInGramm;',
    '    }',
    '}',
    '',
    'class Position {',
    '    private Bauteil bauteil;',
    '    private int menge;',
    '',
    '    Position(Bauteil bauteil, int menge) {',
    '        this.bauteil = bauteil;',
    '        this.menge = menge;',
    '    }',
    '',
    '    int gewicht() {',
    '        return bauteil.getGewicht() * menge;',
    '    }',
    '}',
    '',
    'class Stueckliste {',
    '    private String modell;',
    '    private List<Position> positionen = new ArrayList<>();',
    '',
    '    Stueckliste(String modell) {',
    '        this.modell = modell;',
    '    }',
    '',
    '    void hinzufuegen(Bauteil b, int menge) {',
    '        positionen.add(new Position(b, menge));',
    '    }',
    '',
    '    int gesamtgewicht() {',
    '        int summe = 0;',
    '        for (Position p : positionen) {',
    '            summe = summe + p.gewicht();',
    '        }',
    '        return summe;',
    '    }',
    '}'
  ];
  const JAVA_STK_MAIN = (name) => [
    '',
    'public class ' + name + ' {',
    '    public static void main(String[] args) {',
    '        Stueckliste s = new Stueckliste("Office-PC");',
    '        s.hinzufuegen(new Bauteil("RAM", 30), 2);',
    '        s.hinzufuegen(new Bauteil("SSD", 60), 1);',
    '        System.out.println("Gesamtgewicht: " + s.gesamtgewicht() + " g");',
    '    }',
    '}'
  ];
  const PY_STK = [
    'class Bauteil:',
    '    def __init__(self, bezeichnung, gewicht_in_gramm):',
    '        self._bezeichnung = bezeichnung',
    '        self._gewicht_in_gramm = gewicht_in_gramm',
    '',
    '    def get_gewicht(self):',
    '        return self._gewicht_in_gramm',
    '',
    '',
    'class Position:',
    '    def __init__(self, bauteil, menge):',
    '        self._bauteil = bauteil',
    '        self._menge = menge',
    '',
    '    def gewicht(self):',
    '        return self._bauteil.get_gewicht() * self._menge',
    '',
    '',
    'class Stueckliste:',
    '    def __init__(self, modell):',
    '        self._modell = modell',
    '        self._positionen = []',
    '',
    '    def hinzufuegen(self, b, menge):',
    '        self._positionen.append(Position(b, menge))',
    '',
    '    def gesamtgewicht(self):',
    '        summe = 0',
    '        for p in self._positionen:',
    '            summe = summe + p.gewicht()',
    '        return summe'
  ];
  const PY_STK_MAIN = [
    '',
    '',
    's = Stueckliste("Office-PC")',
    's.hinzufuegen(Bauteil("RAM", 30), 2)',
    's.hinzufuegen(Bauteil("SSD", 60), 1)',
    'print("Gesamtgewicht:", s.gesamtgewicht(), "g")'
  ];
  // Aufgaben: das fertige Diagramm, die Klasse und Methode, die gerade läuft, leuchtet
  function stkLauf(v, ev, i, all, x, gut) {
    const hl = new Set();
    if (ev) for (const sc of ev.scopes.slice(1)) {
      const m = /^(\w+)#\d+\.(\w+)\(/.exec(sc.name || '') || /^KONSTRUKTOR (\w+)\(/.exec(sc.name || '');
      if (m) { hl.clear(); hl.add(m[1]); if (m[2]) hl.add(m[1] + '.' + m[2]); }
    }
    const zl = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n').filter((l) => l) : [];
    const z = { laeuft: 0.1, teile: [], stationen: [], ablagen: [], bannerY: 346, warn: '', ok: '', tafel: stkTafel(ALLES_STK, hl, { aus: zl.length ? zl[zl.length - 1] : '' }) };
    endkontrolle(z, ev, x, gut);
    return z;
  }
  const stkHud = (v, ev) => {
    const sc = ev ? ev.scopes.slice(1).reverse().find((s) => /\.\w+\(|^KONSTRUKTOR/.test(s.name || '')) : null;
    return [['läuft gerade', sc ? sc.name.replace(/#\d+/, '').replace(/\(.*$/, '()') : '–']];
  };
  // Challenge: der Lieferant, so modelliert, wie die Antwort es vorschlägt
  const LIEF_SATZ = [
    [['Neu im Auftrag:']],
    [['Jedes Bauteil hat einen Lieferanten']],
    [['mit Name und Telefonnummer.']],
    [['Ein Lieferant liefert viele Bauteile.']]
  ];
  const LIEF_KLASSE = { id: 'kLieferant', art: 'klasse', name: 'Lieferant', x: 715, y: 2, w: 195, h: klasseH(2, 0), gr: 12, nA: 2, attribute: ['- name: String', '- telefon: String'], methoden: [] };
  function liefVorschau(w) {
    const basis = { saetze: LIEF_SATZ, ohneText: true, titel: 'LEITSTAND · ENTWURF MIT LIEFERANT', klassen: { Stueckliste: { y: 2 }, Bauteil: { y: 140 } } };
    if (w === 0) basis.extra = [LIEF_KLASSE, { id: 'lief', von: 'kBauteil', nach: 'kLieferant', art: 'assoz', mvon: '*', mnach: '1' }];
    if (w === 1) basis.klassen.Bauteil = { y: 140, attr: STK_KLASSEN.Bauteil.attr.concat([['ln', '- lieferantName: String'], ['lt', '- lieferantTelefon: String']]) };
    if (w === 2) basis.extra = [LIEF_KLASSE, { id: 'lief', von: 'kBauteil', nach: 'kLieferant', art: 'kompo', mvon: '1', mnach: '1' }];
    if (w === 3) basis.klassen.Stueckliste = { y: 2, attr: STK_KLASSEN.Stueckliste.attr.concat([['lf', '- lieferant: String']]) };
    const sicht = new Set(ALLES_STK); ['Bauteil.ln', 'Bauteil.lt', 'Stueckliste.lf'].forEach((k) => sicht.add(k));
    return { laeuft: 0.1, teile: [], stationen: [], ablagen: [], bannerY: 346, warn: '', ok: '', tafel: stkTafel(sicht, new Set(), basis) };
  }
  SW.szene({
    welt: 'factory', thema: 'oop-entwurf',
    titel: 'Vom Auftragszettel zur Stückliste',
    kurz: 'Am Leitstand hängt ein Auftragstext. Daraus entsteht ein Klassendiagramm, Wort für Wort: **Substantive** werden Klassen oder Attribute, **Verben** werden Methoden, **Mengenwörter** werden Beziehungen und Multiplizitäten. Am Ende steht ein Entwurf, der sich direkt programmieren lässt.',
    pseudo: KLASSE_STK.concat(HAUPT_STK).join('\n'),
    schritte: STK_SCHRITTE.map((st) => ({ z: st.z, msg: st.msg, aus: st.aus })),
    languages: {
      java: JAVA_STK.map((l, k) => l + ({ 3: '  @1', 4: '  @2', 5: '  @3', 12: '  @4', 13: '  @5', 17: '  @8', 18: '  @9', 19: '  @10', 26: '  @11', 27: '  @12', 31: '  @15', 32: '  @16', 33: '  @17', 35: '  @18', 36: '  @19', 39: '  @21', 40: '  @22', 43: '  @24', 44: '  @25', 45: '  @26', 46: '  @27', 48: '  @29' }[k] || ''))
        .concat(JAVA_STK_MAIN('Leitstand').map((l, k) => l + ({ 3: '  @32', 4: '  @33', 5: '  @34', 6: '  @35' }[k] || ''))),
      python: PY_STK.map((l, k) => l + ({ 0: '  @1', 2: '  @2', 3: '  @3', 5: '  @4', 6: '  @5', 9: '  @8', 11: '  @9', 12: '  @10', 14: '  @11', 15: '  @12', 18: '  @15', 19: '  @18', 20: '  @16,19', 21: '  @17', 23: '  @21', 24: '  @22', 26: '  @24', 27: '  @25', 28: '  @26', 29: '  @27', 30: '  @29' }[k] || ''))
        .concat(PY_STK_MAIN.map((l, k) => l + ({ 2: '  @32', 3: '  @33', 4: '  @34', 5: '  @35' }[k] || '')))
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return liefVorschau(x.wahl);
      const n = Math.min(i, STK_SCHRITTE.length - 1), { sicht, hl } = stkStand(n), st = STK_SCHRITTE[n];
      return { laeuft: 0.1, teile: [], stationen: [], ablagen: [], bannerY: 346, warn: '', ok: '', tafel: stkTafel(sicht, hl, { aus: st && st.aus && i >= 0 ? st.aus : '' }) };
    },
    hud(v, ev, x) {
      if (x && x.wahl !== undefined) return [['Lieferant als', ['eigene Klasse', 'zwei Attribute', 'Teil des Bauteils', 'Text in der Stückliste'][x.wahl] || '–']];
      const i = ev ? STK_SCHRITTE.findIndex((s) => s.msg === ev.msg) : -1, { sicht } = stkStand(i);
      const zahl = (re) => Array.from(sicht).filter((k) => re.test(k)).length;
      return [['Klassen', String(zahl(/^(Stueckliste|Position|Bauteil)$/))], ['Attribute', String(zahl(/\.(modell|positionen|bauteil|menge|bezeichnung|gewichtInGramm)$/))], ['Methoden', String(zahl(/\.(hinzufuegen|gesamtgewicht|gewicht|getGewicht)$/))]];
    },
    metapher: 'Der Auftragstext ist ein **Rohteil**, das Klassendiagramm das fertige Werkstück. Der Textmarker ist das Werkzeug: Blau für Dinge mit eigenen Daten (Klassen), Grün für einzelne Werte (Attribute), Orange für Tätigkeiten (Methoden), Rot für Mengen und Zugehörigkeit (Beziehungen).',
    beruf: 'Das **Substantiv-Verb-Verfahren** ist der Standardweg, wenn die Prüfung „Entwerfen Sie ein Klassendiagramm“ verlangt: (1) Substantive markieren, (2) prüfen: eigene Daten und eigenes Verhalten → Klasse, nur ein Einzelwert → Attribut, (3) Verben → Methoden bei der Klasse, die die Daten hat (**Single Responsibility**), (4) Mengenwörter → Multiplizitäten, „besteht aus / ohne … kein …“ → Komposition.',
    notizen: {
      1: { bild: 'Bauteil: drittes Substantiv mit eigenen Daten.' },
      2: { bild: 'Bezeichnung ist ein Einzelwert: Attribut.' },
      3: { bild: 'Gewicht ist ein Einzelwert, die Einheit steht im Namen.' },
      4: { bild: 'Getter: Die Position darf das Gewicht lesen, ändern kann sie es nicht.' },
      8: { bild: 'Position: Zeile der Stückliste mit eigenen Werten.', beruf: 'Klassische Zwischenklasse: Sie verbindet ein Ganzes (Stückliste) mit einem Katalogeintrag (Bauteil) und trägt, was zur Verbindung gehört, hier die Menge.' },
      9: { bild: 'Die Position kennt genau ein Bauteil: Assoziation.', beruf: 'Multiplizität `* → 1`: Viele Positionen können dasselbe Bauteil nennen, jede nennt genau eins.' },
      10: { bild: 'Die Menge gehört zur Position.', beruf: 'Prüfungsfalle: `menge` beim Bauteil wäre falsch, denn im Katalog gibt es keine Bestellmenge.' },
      11: { bild: 'Die Position berechnet ihr Gewicht selbst.' },
      15: { bild: 'Stückliste: das Ganze.' },
      16: { bild: 'Das Modell ist nur ein Name: Attribut.' },
      17: { bild: 'Die Liste der Positionen: Komposition.', beruf: 'Komposition `1 ◆── *`: Die Positionen gehören nur dieser Stückliste und verschwinden mit ihr.' },
      21: { bild: 'Hinzufügen gehört zur Stückliste, sie verwaltet die Liste.' },
      24: { bild: 'Das Gesamtgewicht entsteht dort, wo alle Positionen bekannt sind.' },
      35: { bild: 'Probe am Beispiel: 120 g.' }
    },
    aufgaben: [
      {
        titel: 'Jede Methode dort, wo die Daten sind',
        text: 'Der Entwurf steht, jetzt wird gerechnet. Die Position soll ihr Gewicht aus Menge und Bauteil berechnen, die Stückliste summiert die Positionen. Ergänze beide Lücken so, dass jede Klasse nur ihre eigenen Daten anfasst. Geprüft wird mit 2 und mit 4 RAM-Riegeln.',
        geruest: KLASSE_STK.slice(0, 11).concat(['    GIB ZURÜCK ...'], KLASSE_STK.slice(12, 26), ['      summe <- summe + ...'], KLASSE_STK.slice(27), HAUPT_STK).join('\n'),
        vorschlaege: [
          ['bauteil.getGewicht() * menge', 'bauteil.gewichtInGramm * menge', 'bauteil.getGewicht()'],
          ['p.gewicht()', 'p.bauteil.getGewicht()', 'p.getGewicht()']
        ],
        faelle: [
          { name: '2 RAM', aus: 'Gesamtgewicht: 120 g' },
          { name: '4 RAM', ersetze: [['"RAM", 30), 2)', '"RAM", 30), 4)']], aus: 'Gesamtgewicht: 180 g' }
        ],
        loesung: KLASSE_STK.concat(HAUPT_STK).join('\n'),
        java: JAVA_STK.concat(JAVA_STK_MAIN('Gewicht')),
        python: PY_STK.concat(PY_STK_MAIN),
        bild(v, ev, i, all, x) { return stkLauf(v, ev, i, all, x, 'JEDE KLASSE RECHNET MIT IHREN DATEN'); },
        hud(v, ev) { return stkHud(v, ev); },
        tipp: 'Die Position hat `menge` und kennt ihr `bauteil`, dessen Gewicht aber privat ist. Die Stückliste kennt nur ihre Positionen und fragt sie über deren öffentliche Methode.',
        erklaerung: '`bauteil.getGewicht() * menge` nutzt den Getter und die eigene Menge. `p.gewicht()` lässt jede Position selbst rechnen. `bauteil.gewichtInGramm` greift von außen auf ein privates Attribut zu. `bauteil.getGewicht()` vergisst die Menge, dann wiegen zwei RAM-Riegel so viel wie einer. `p.bauteil.getGewicht()` greift aus der Stückliste in das private Attribut der Position, und `p.getGewicht()` gibt es bei der Position nicht, der Getter gehört zum Bauteil.'
      },
      {
        titel: 'Ohne Stückliste keine Position',
        text: 'Komposition heißt: Das Ganze baut und verwaltet seine Teile selbst. Ergänze `hinzufuegen()` so, dass die Stückliste eine neue Position anlegt, und lege im Hauptprogramm die SSD über die Stückliste an.',
        geruest: KLASSE_STK.slice(0, 21).concat(['    ANHÄNGEN(positionen, ...)'], KLASSE_STK.slice(22), HAUPT_STK.slice(0, 2), ['...'], HAUPT_STK.slice(3)).join('\n'),
        vorschlaege: [
          ['NEU Position(b, menge)', 'b', 'Position(b, menge)'],
          ['s.hinzufuegen(NEU Bauteil("SSD", 60), 1)', 's.positionen <- [NEU Position(NEU Bauteil("SSD", 60), 1)]', 'NEU Position(NEU Bauteil("SSD", 60), 1)']
        ],
        faelle: [
          { name: '2 RAM', aus: 'Gesamtgewicht: 120 g' },
          { name: '4 RAM', ersetze: [['"RAM", 30), 2)', '"RAM", 30), 4)']], aus: 'Gesamtgewicht: 180 g' }
        ],
        loesung: KLASSE_STK.concat(HAUPT_STK).join('\n'),
        java: JAVA_STK.concat(JAVA_STK_MAIN('Komposition')),
        python: PY_STK.concat(PY_STK_MAIN),
        bild(v, ev, i, all, x) { return stkLauf(v, ev, i, all, x, 'DIE STÜCKLISTE BAUT IHRE POSITIONEN'); },
        hud(v, ev) { return stkHud(v, ev); },
        tipp: 'In die Liste gehören Positionen, nicht Bauteile. Ein neues Objekt entsteht nur mit `NEU`. Und von außen kommt man an die Liste nur über die Methode der Stückliste.',
        erklaerung: '`NEU Position(b, menge)` legt die Position in der Stückliste an, genau das ist Komposition. `b` legt das Bauteil selbst in die Liste, dann fehlt die Menge, und `p.gewicht()` gibt es beim Bauteil nicht. `Position(b, menge)` ohne `NEU` ruft die Klasse wie eine Funktion auf. Im Hauptprogramm geht der Weg über `s.hinzufuegen(…)`. `s.positionen <- […]` greift von außen auf die private Liste zu und würde sie sogar ersetzen. `NEU Position(…)` allein baut eine Position, die zu keiner Stückliste gehört, und sie zählt nicht mit.'
      }
    ],
    falle: 'Nicht jedes Substantiv wird eine Klasse. „Gewicht“, „Bezeichnung“ und „Menge“ sind Einzelwerte, also Attribute. Und eine Methode gehört zu der Klasse, die die Daten dafür hat: Das Gesamtgewicht rechnet die Stückliste, nicht das Bauteil.',
    challenge: {
      typ: 'wahl',
      frage: 'Neu im Auftrag: „Jedes Bauteil hat einen Lieferanten mit Name und Telefonnummer. Ein Lieferant liefert viele Bauteile.“ Wie gehört der Lieferant in den Entwurf? Beim Auswählen zeigt die Tafel den Entwurf so, wie die Antwort ihn vorschlägt.',
      optionen: [
        { t: 'Eigene Klasse `Lieferant` mit `name` und `telefon`, dazu `Bauteil * ──> 1 Lieferant`', ok: true, warum: 'Der Lieferant hat eigene Daten und existiert für sich. Viele Bauteile nennen denselben Lieferanten, also `*` zu `1`.' },
        { t: 'Zwei Attribute `lieferantName` und `lieferantTelefon` im Bauteil', warum: 'Dann steht dieselbe Telefonnummer in jedem Bauteil dieses Lieferanten. Ändert sie sich, muss man alle anfassen.' },
        { t: 'Eigene Klasse `Lieferant`, aber als Komposition im Bauteil', warum: 'Komposition hieße: Der Lieferant verschwindet mit dem Bauteil. Er liefert aber viele Bauteile und lebt unabhängig weiter.' },
        { t: 'Ein Attribut `lieferant: String` in der Stückliste', warum: 'Der Lieferant gehört zum Bauteil, nicht zum PC-Modell. Und ein Text speichert die Telefonnummer gar nicht.' }
      ],
      erklaerung: 'Hat ein Substantiv eigene Daten (Name, Telefon) und kommt es bei vielen anderen Objekten vor, wird es eine eigene Klasse mit einer Assoziation. Komposition nur, wenn das Teil ohne das Ganze nicht existiert.'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
