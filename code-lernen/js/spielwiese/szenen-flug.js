/* Szenen der Welt „Küstenflug“ (docs/spielwiese.md). Java und Python prüft tools/code-lernen/spielwiese-check.js. */
(function (g) {
  'use strict';
  const SW = g.Spielwiese;
  const MAX = 2000, al = (m) => Math.max(0, Math.min(1, m / MAX));
  const erster = (all, n, sonst) => { for (const e of all) { const v = e.scopes[0].vars; if (n in v) return v[n]; } return sonst; };
  // Eingabewert des Falls (Aufgaben lesen Startwerte mit EINGABE ein)
  const ein = (x, n, sonst) => { const e = x && x.fall && x.fall.eingaben; return e && e[n] !== undefined ? +e[n] : sonst; };
  // Nase nach oben oder unten, je nachdem, ob sich die Höhe im letzten Schritt geändert hat
  const neigung = (v, all, i, hoch, runter) => { const vor = SW.vorher(all, i, 'hoehe'); if (vor === undefined || v.hoehe === undefined) return 0; return v.hoehe > vor ? hoch : v.hoehe < vor ? runter : 0; };
  // Am Ende einer eigenen Lösung: Stimmt die Ausgabe mit dem Fall überein?
   const kurz = (t) => { const s = String(t).split('\n')[0].toUpperCase(); return s.length > 24 ? s.slice(0, 23) + '…' : s; };
  const endkontrolle = (z, ev, x, gut) => {
    if (ev && ev.error && !(x && x.endlos)) { z.ok = ''; z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return; }
    if (!ev || !ev.end || !x || !x.fall || x.fall.aus === undefined) return;
    const ist = (ev.out || '').trim();
     if (ist === x.fall.aus) { z.warn = ''; z.ok = gut || 'RICHTIG: ' + kurz(ist); }
     else { z.ok = ''; z.warn = 'SOLL „' + kurz(x.fall.aus) + '“, IST „' + kurz(ist || '–') + '“'; }
  };
  // Bild der Entscheidungsaufgaben: steigen (A1) oder dem Sturm ausweichen (A2)
  function entscheidBild(v, ev, i, all, x) {
    const hoehe = v.hoehe !== undefined ? v.hoehe : ein(x, 0, 900);
    const roh = v.aktion !== undefined ? v.aktion : v.warnung, wahl = roh === undefined || roh === null ? '' : roh === true ? 'WAHR' : roh === false ? 'FALSCH' : String(roh), vorWahl = SW.vorher(all, i, v.aktion !== undefined ? 'aktion' : 'warnung');
    const hoch = wahl === 'steigen' || wahl === 'ausweichen';
    const su = v.sturm_unten !== undefined ? v.sturm_unten : 500, so = v.sturm_oben !== undefined ? v.sturm_oben : 1150;
    const z = {
      phase: 'flug', x: 0.27 + 0.2 * (i + 1) / Math.max(1, all.length), alt: al(hoch ? 1300 : hoehe), gear: 0,
      pitch: hoch && wahl !== vorWahl ? 11 : 0, schub: hoch ? 1 : 0.6, skala: { max: MAX, einheit: 'm' }, wind: { dir: 200, kt: 28 },
      hindernisse: [{ id: 'sturm', x: 0.42, von: al(su), bis: al(so), typ: 'sturm', aktiv: true }],
      korridore: v.korridor_unten !== undefined ? [{ id: 'k', von: al(v.korridor_unten), bis: al(1500), frei: true, label: 'FREI AB ' + v.korridor_unten + ' M' }] : [],
      label: wahl ? wahl.toUpperCase() : '', warn: !wahl && hoehe >= su && hoehe <= so ? 'STURM AUF ' + hoehe + ' M' : '', ok: ''
    };
    endkontrolle(z, ev, x);
    return z;
  }

  /* ---------- Entscheidungen mit WENN: dem Sturm ausweichen ---------- */
  SW.szene({
    welt: 'plane', thema: 'pseudo-cond',
    titel: 'Ausweichen mit WENN',
    kurz: 'Vor der Küste hängt ein Sturm zwischen 500 und 1150 m. Frei ist nur der Korridor von 1200 bis 1500 m. Der Bordcomputer entscheidet: steigen, sinken oder halten.',
    pseudo: [
      'hoehe <- 900',
      'korridor_unten <- 1200',
      'korridor_oben <- 1500',
      'WENN hoehe < korridor_unten DANN',
      '  aktion <- "steigen"',
      '  hoehe <- korridor_unten + 100',
      'SONST WENN hoehe > korridor_oben DANN',
      '  aktion <- "sinken"',
      '  hoehe <- korridor_oben - 100',
      'SONST',
      '  aktion <- "halten"',
      'ENDE WENN',
      'AUSGABE "Flughöhe:", hoehe, "m, Aktion:", aktion'
    ].join('\n'),
    faelle: [
      { name: 'Zu tief: 900 m' },
      { name: 'Im Korridor: 1350 m', ersetze: [['hoehe <- 900', 'hoehe <- 1350'], ['hoehe = 900', 'hoehe = 1350']] },
      { name: 'Zu hoch: 1700 m', ersetze: [['hoehe <- 900', 'hoehe <- 1700'], ['hoehe = 900', 'hoehe = 1700']] },
      { name: 'Grenzwert: genau 1200 m', ersetze: [['hoehe <- 900', 'hoehe <- 1200'], ['hoehe = 900', 'hoehe = 1200']] }
    ],
    languages: {
      java: [
        'public class Ausweichen {',
        '    public static void main(String[] args) {',
        '        int hoehe = 900;  @1',
        '        int korridorUnten = 1200;  @2',
        '        int korridorOben = 1500;  @3',
        '        String aktion;',
        '        if (hoehe < korridorUnten) {  @4',
        '            aktion = "steigen";  @5',
        '            hoehe = korridorUnten + 100;  @6',
        '        } else if (hoehe > korridorOben) {  @7',
        '            aktion = "sinken";  @8',
        '            hoehe = korridorOben - 100;  @9',
        '        } else {  @10',
        '            aktion = "halten";  @11',
        '        }  @12',
        '        System.out.println("Flughöhe: " + hoehe + " m, Aktion: " + aktion);  @13',
        '    }',
        '}'
      ],
      python: [
        'hoehe = 900  @1',
        'korridor_unten = 1200  @2',
        'korridor_oben = 1500  @3',
        'if hoehe < korridor_unten:  @4',
        '    aktion = "steigen"  @5',
        '    hoehe = korridor_unten + 100  @6',
        'elif hoehe > korridor_oben:  @7',
        '    aktion = "sinken"  @8',
        '    hoehe = korridor_oben - 100  @9',
        'else:  @10',
        '    aktion = "halten"  @11',
        'print("Flughöhe:", hoehe, "m, Aktion:", aktion)  @13'
      ]
    },
    bild(v, ev, i, all, x) {
       const start = erster(all, 'hoehe', ein(x, 0, 900)), hoehe = v.hoehe !== undefined ? v.hoehe : start;
      const imSturm = hoehe >= 500 && hoehe <= 1150;
      const z = {
         phase: 'flug', x: 0.27 + 0.2 * (i + 1) / Math.max(1, all.length), alt: al(hoehe), gear: 0, schub: neigung(v, all, i, 1, 0.6) || 0.6,
         pitch: neigung(v, all, i, 11, -9), skala: { max: MAX, einheit: 'm' }, wind: { dir: 200, kt: 28 },
        hindernisse: [{ id: 'sturm', x: 0.42, von: al(500), bis: al(1150), typ: 'sturm', aktiv: true }],
        korridore: v.korridor_unten !== undefined ? [{ id: 'k', von: al(v.korridor_unten), bis: al(v.korridor_oben !== undefined ? v.korridor_oben : v.korridor_unten), frei: true, label: 'FREI ' + v.korridor_unten + (v.korridor_oben !== undefined ? '–' + v.korridor_oben : '') + ' m' }] : [],
         label: v.aktion ? String(v.aktion).toUpperCase() : '',
        warn: !v.aktion && imSturm ? 'STURM VORAUS AUF ' + hoehe + ' M' : '',
        ok: ''
      };
      if (ev && ev.end) {
        const drin = hoehe >= 1200 && hoehe <= 1500;
        if (drin) z.ok = 'IM KORRIDOR: ' + hoehe + ' M'; else z.warn = 'AUSSERHALB DES KORRIDORS: ' + hoehe + ' M';
      }
      return z;
    },
    hud(v) { return [['Höhe', (v.hoehe !== undefined ? v.hoehe : '–') + ' m'], ['Korridor', v.korridor_unten !== undefined ? v.korridor_unten + '–' + (v.korridor_oben !== undefined ? v.korridor_oben : '?') + ' m' : '–'], ['Aktion', v.aktion || '–']]; },
    metapher: 'Das Flugzeug ist das Programm, der **Höhenmesser** eine Variable. An der Weggabelung vor dem Sturm wählt der Bordcomputer genau **einen** Weg: steigen, sinken oder halten.',
    beruf: 'Eine **Verzweigung** (`WENN … DANN … SONST`) wählt anhand einer Bedingung, welcher Block läuft. Im Alltag: Versandkosten ab einem Bestellwert, Login-Sperre nach Fehlversuchen, Rabattstufen.',
    notizen: {
      1: { bild: 'Der Höhenmesser zeigt den **Startwert**. Bevor entschieden wird, muss klar sein, wo das Flugzeug steht.', beruf: 'Variablen werden vor der Entscheidung gesetzt (**initialisiert**). Im Schreibtischtest schreibst du die Startwerte als erste Zeile in die Tabelle.' },
      2: { bild: 'Der Tower meldet den freien Korridor: Untergrenze …', beruf: 'Grenzwerte als eigene Variablen statt Zahlen mitten in der Bedingung: Ändert sich die Grenze, änderst du eine Zeile. Zahlen ohne Namen heißen **Magic Numbers**.' },
      3: { bild: '… und Obergrenze. Alles dazwischen ist sicher.' },
      4: { bild: 'Erste Frage des Bordcomputers: Bin ich **unter** dem Korridor? Nur wenn ja, wird gestiegen.', beruf: 'Die Bedingung ist WAHR oder FALSCH. Ist sie WAHR, läuft der eingerückte Block, alle anderen Zweige werden übersprungen.' },
      5: { bild: 'Entscheidung: steigen.' },
      6: { bild: 'Schub voll, Nase hoch: 100 m über die Untergrenze, mit Abstand zum Sturm.', beruf: 'Im Zweig darf alles stehen, auch Rechnungen und Zuweisungen. Am Ende eines Zweigs geht es hinter `ENDE WENN` weiter.' },
      7: { bild: 'Die zweite Frage kommt nur, wenn die erste FALSCH war: Bin ich **über** dem Korridor?', beruf: '`SONST WENN` heißt in Java `else if`, in Python `elif`. Es wird nur geprüft, wenn alle Bedingungen davor FALSCH waren.' },
      9: { bild: 'Nase runter: 100 m unter die Obergrenze.' },
      10: { bild: 'Weder zu tief noch zu hoch: Höhe halten.', beruf: '`SONST` hat keine eigene Bedingung. Es fängt alle Fälle ab, die keine Bedingung davor erfüllt haben.' },
      11: { bild: 'Weder zu tief noch zu hoch: Höhe halten.', beruf: '`SONST` hat keine eigene Bedingung. Es fängt alle Fälle ab, die keine Bedingung davor erfüllt haben.' },
      13: { bild: 'Funkspruch an den Tower.', beruf: '`AUSGABE` ist in Java `System.out.println`, in Python `print`. Python setzt zwischen die Teile automatisch ein Leerzeichen, in Java baust du es mit `+ " "` selbst ein.' }
    },
    aufgaben: [
      {
        titel: 'Steigen oder halten',
        text: 'Der Korridor ist wie eine **Autobahnspur am Himmel**: Ab 1200 m bist du drin. Der Bordcomputer liest die aktuelle Höhe ein und stellt **eine** Frage: Bin ich **unter** der Spur? Dann gibt er `steigen` aus, sonst `halten`. Ersetze jedes `...` im Gerüst. Geprüft wird mit 900 m, 1199 m, genau 1200 m und 1400 m.',
        geruest: 'EINGABE hoehe\nkorridor_unten <- 1200\nWENN ... DANN\n  aktion <- ...\nSONST\n  aktion <- ...\nENDE WENN\nAUSGABE aktion',
        vorschlaege: [
          ['hoehe < korridor_unten', 'hoehe <= korridor_unten', 'hoehe > korridor_unten'],
          ['"steigen"', '"halten"'],
          ['"steigen"', '"halten"']
        ],
        faelle: [
          { name: '900 m', eingaben: ['900'], aus: 'steigen' },
          { name: '1199 m', eingaben: ['1199'], aus: 'steigen' },
          { name: 'genau 1200 m', eingaben: ['1200'], aus: 'halten' },
          { name: '1400 m', eingaben: ['1400'], aus: 'halten' }
        ],
        muss: [[/^\s*WENN\b/m, 'Die Entscheidung gehört in ein `WENN … DANN … SONST`.']],
        loesung: 'EINGABE hoehe\nkorridor_unten <- 1200\nWENN hoehe < korridor_unten DANN\n  aktion <- "steigen"\nSONST\n  aktion <- "halten"\nENDE WENN\nAUSGABE aktion',
        java: [
          'import java.util.Scanner;',
          '',
          'public class SteigenOderHalten {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int hoehe = sc.nextInt();',
          '        int korridorUnten = 1200;',
          '        String aktion;',
          '        if (hoehe < korridorUnten) {',
          '            aktion = "steigen";',
          '        } else {',
          '            aktion = "halten";',
          '        }',
          '        System.out.println(aktion);',
          '    }',
          '}'
        ],
        python: [
          'hoehe = int(input())',
          'korridor_unten = 1200',
          'if hoehe < korridor_unten:',
          '    aktion = "steigen"',
          'else:',
          '    aktion = "halten"',
          'print(aktion)'
        ],
        bild: entscheidBild,
        hud(v) { return [['Höhe', (v.hoehe !== undefined ? v.hoehe : '–') + ' m'], ['Korridor ab', (v.korridor_unten !== undefined ? v.korridor_unten : '–') + ' m'], ['Aktion', v.aktion || '–']]; },
        tipp: 'Wer genau auf 1200 m fliegt, ist schon auf der Spur. Welcher Vergleich ist bei 1200 gegen 1200 FALSCH? Und was steht im `DANN`-Zweig, was im `SONST`-Zweig?',
        erklaerung: 'Die **Bedingung** ist eine Ja/Nein-Frage, ihr Ergebnis ist WAHR oder FALSCH. `hoehe < korridor_unten` ist nur unterhalb von 1200 WAHR. Mit `<=` würde der Bordcomputer bei genau 1200 m unnötig steigen: ein klassischer **Grenzwertfehler**. `SONST` fängt alle übrigen Höhen ab, eine zweite Frage braucht es nicht. Es läuft immer **genau ein** Zweig, nie beide.'
      },
      {
        titel: 'Sturmwarnung mit UND',
        text: 'Die Sturmfront ist ein **Sandwich**: Sie hat eine Unterkante bei 500 m und eine Oberkante bei 1150 m, **beide Kanten gehören dazu**. Liegt die eingelesene Höhe dazwischen, gibt der Bordcomputer `ausweichen` aus, sonst `frei`. Dafür müssen **zwei** Vergleiche gleichzeitig stimmen. Geprüft wird mit 400, 500, 1150 und 1200 m.',
        geruest: 'EINGABE hoehe\nsturm_unten <- 500\nsturm_oben <- 1150\nWENN ... DANN\n  warnung <- ...\nSONST\n  warnung <- ...\nENDE WENN\nAUSGABE warnung',
        vorschlaege: [
          ['hoehe >= sturm_unten UND hoehe <= sturm_oben', 'hoehe >= sturm_unten ODER hoehe <= sturm_oben', 'hoehe > sturm_unten UND hoehe < sturm_oben'],
          ['"ausweichen"', '"frei"'],
          ['"ausweichen"', '"frei"']
        ],
        faelle: [
          { name: '400 m (darunter)', eingaben: ['400'], aus: 'frei' },
          { name: 'genau 500 m', eingaben: ['500'], aus: 'ausweichen' },
          { name: 'genau 1150 m', eingaben: ['1150'], aus: 'ausweichen' },
          { name: '1200 m (darüber)', eingaben: ['1200'], aus: 'frei' }
        ],
        muss: [[/^\s*WENN\b/m, 'Die Entscheidung gehört in ein `WENN … DANN … SONST`.']],
        loesung: 'EINGABE hoehe\nsturm_unten <- 500\nsturm_oben <- 1150\nWENN hoehe >= sturm_unten UND hoehe <= sturm_oben DANN\n  warnung <- "ausweichen"\nSONST\n  warnung <- "frei"\nENDE WENN\nAUSGABE warnung',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Sturmwarnung {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int hoehe = sc.nextInt();',
          '        int sturmUnten = 500;',
          '        int sturmOben = 1150;',
          '        String warnung;',
          '        if (hoehe >= sturmUnten && hoehe <= sturmOben) {',
          '            warnung = "ausweichen";',
          '        } else {',
          '            warnung = "frei";',
          '        }',
          '        System.out.println(warnung);',
          '    }',
          '}'
        ],
        python: [
          'hoehe = int(input())',
          'sturm_unten = 500',
          'sturm_oben = 1150',
          'if hoehe >= sturm_unten and hoehe <= sturm_oben:',
          '    warnung = "ausweichen"',
          'else:',
          '    warnung = "frei"',
          'print(warnung)'
        ],
        bild: entscheidBild,
        hud(v) { return [['Höhe', (v.hoehe !== undefined ? v.hoehe : '–') + ' m'], ['Sturm', (v.sturm_unten !== undefined ? v.sturm_unten : '–') + '–' + (v.sturm_oben !== undefined ? v.sturm_oben : '–') + ' m'], ['Warnung', v.warnung || '–']]; },
        tipp: '„Im Sturm“ heißt: nicht darunter **und** nicht darüber. Mit ODER reicht schon eine Hälfte, und jede Höhe ist entweder über 500 oder unter 1150. Die Frage wäre also immer WAHR.',
        erklaerung: '`UND` ist nur WAHR, wenn **beide** Seiten WAHR sind, `ODER` schon, wenn **eine** Seite WAHR ist. Ein Bereich mit eingeschlossenen Grenzen ist darum `x >= unten UND x <= oben`, in Java `&&`, in Python `and` (dort geht auch `500 <= hoehe <= 1150`). Das Gegenstück „außerhalb“ ist `x < unten ODER x > oben`. Mit `>` und `<` würdest du die Kanten selbst als frei melden, und genau dort sitzt der Sturm.'
      }
    ],
    falle: 'Grenzwerte. Bei genau 1200 m ist `hoehe < 1200` FALSCH, `hoehe <= 1200` dagegen WAHR. Prüfungsaufgaben fragen gern nach genau diesem Wert. Spiel den Fall „Grenzwert“ durch.',
    challenge: {
      typ: 'luecke',
      frage: 'Ein Kollege hat den Bordcomputer umgebaut, jetzt weicht er falsch aus. Setze die Vergleiche so ein, dass er bei 1700, 900, 1350, 1200 und 1500 m richtig entscheidet. Der Korridor 1200 bis 1500 m schließt beide Grenzen ein.',
      vorlage: 'hoehe <- 1700\nkorridor_unten <- 1200\nkorridor_oben <- 1500\nWENN hoehe {{a}} korridor_unten DANN\n  aktion <- "steigen"\n  hoehe <- korridor_unten + 100\nSONST WENN hoehe {{b}} korridor_oben DANN\n  aktion <- "sinken"\n  hoehe <- korridor_oben - 100\nSONST\n  aktion <- "halten"\nENDE WENN\nAUSGABE "Flughöhe:", hoehe, "m, Aktion:", aktion',
      luecken: { a: ['<', '<=', '>', '='], b: ['>', '>=', '<', '='] },
      loesung: { a: '<', b: '>' },
      faelle: [
        { name: '1700 m', erwartet: 'sinken' },
        { name: '900 m', erwartet: 'steigen', ersetze: [['hoehe <- 1700', 'hoehe <- 900']] },
        { name: '1350 m', erwartet: 'halten', ersetze: [['hoehe <- 1700', 'hoehe <- 1350']] },
        { name: 'genau 1200 m', erwartet: 'halten', ersetze: [['hoehe <- 1700', 'hoehe <- 1200']] },
        { name: 'genau 1500 m', erwartet: 'halten', ersetze: [['hoehe <- 1700', 'hoehe <- 1500']] }
      ],
      ziel(res, f) {
        if (res.error) return 'Der Ablauf bricht ab: ' + res.error.msg;
        return res.vars.aktion === f.erwartet ? true : 'Richtig wäre „' + f.erwartet + '“, der Bordcomputer meldet „' + res.vars.aktion + '“.';
      },
      tipp: 'Wer genau auf 1200 m fliegt, ist schon im Korridor und muss nicht steigen. Welcher Vergleich ist bei 1200 < 1200 FALSCH?',
      erklaerung: 'Mit `<` und `>` gehören beide Grenzen zum Korridor. Mit `<=` würde der Bordcomputer bei genau 1200 m unnötig steigen, mit `>=` bei 1500 m unnötig sinken.'
    }
  });

  /* ---------- Schleifen: Landeanflug Stufe für Stufe ---------- */
  SW.szene({
    welt: 'plane', thema: 'pseudo-loops',
    titel: 'Landeanflug mit SOLANGE',
    kurz: 'Das Flugzeug sinkt in Stufen von 300 m auf die Landebahn. Vor jeder Stufe prüft der Pilot: noch über 0 m? Eine falsche Bedingung schickt es in die Warteschleife, für immer.',
    pseudo: [
      'hoehe <- 1200',
      'sinkrate <- 300',
      'schritte <- 0',
      'SOLANGE hoehe > 0',
      '  hoehe <- hoehe - sinkrate',
      '  schritte <- schritte + 1',
      'ENDE SOLANGE',
      'AUSGABE "Aufgesetzt nach", schritte, "Sinkschritten"'
    ].join('\n'),
    faelle: [
      { name: 'Anflug aus 1200 m' },
      { name: 'Anflug aus 1000 m', ersetze: [['hoehe <- 1200', 'hoehe <- 1000'], ['hoehe = 1200', 'hoehe = 1000']] },
      { name: 'Schon am Boden: 0 m', ersetze: [['hoehe <- 1200', 'hoehe <- 0'], ['hoehe = 1200', 'hoehe = 0']] }
    ],
    languages: {
      java: [
        'public class Landeanflug {',
        '    public static void main(String[] args) {',
        '        int hoehe = 1200;  @1',
        '        int sinkrate = 300;  @2',
        '        int schritte = 0;  @3',
        '        while (hoehe > 0) {  @4',
        '            hoehe = hoehe - sinkrate;  @5',
        '            schritte = schritte + 1;  @6',
        '        }  @7',
        '        System.out.println("Aufgesetzt nach " + schritte + " Sinkschritten");  @8',
        '    }',
        '}'
      ],
      python: [
        'hoehe = 1200  @1',
        'sinkrate = 300  @2',
        'schritte = 0  @3',
        'while hoehe > 0:  @4',
        '    hoehe = hoehe - sinkrate  @5',
        '    schritte = schritte + 1  @6',
        'print("Aufgesetzt nach", schritte, "Sinkschritten")  @8'
      ]
    },
    bild(v, ev, i, all, x) {
       const start = erster(all, 'hoehe', ein(x, 0, 1200)), rate = v.sinkrate || erster(all, 'sinkrate', 300);
      const hoehe = v.hoehe !== undefined ? v.hoehe : start;
      const stufen = Math.max(1, Math.ceil(start / rate)), s = v.schritte || 0;
      const unten = hoehe <= 0;
      const z = {
        phase: unten ? 'landung' : 'flug', skala: { max: MAX, einheit: 'm' }, wind: { dir: 175, kt: 9 },
        x: start <= 0 ? 0.8 : 0.55 + 0.2 * Math.min(1, s / stufen), alt: al(hoehe), gear: hoehe <= 600 ? 1 : 0,
         pitch: neigung(v, all, i, 0, -7), schub: unten ? 0.15 : 0.45,
        wegpunkte: [], label: '', warn: '', ok: ''
      };
      if (ev && ev.end && unten) { z.x = start <= 0 ? 0.8 : 0.86; z.ok = s === 0 ? 'SCHON AM BODEN: SCHLEIFE LIEF 0-MAL' : 'GELANDET NACH ' + s + ' STUFEN'; }
      if (x.versuch && x.endlos) {
        if (hoehe > 0) { z.kreisen = 1; z.alt = Math.min(1, al(hoehe)); z.x = 0.6; z.gear = 0; z.warn = 'WARTESCHLEIFE: HOEHE WIRD NIE 0'; }
        else { z.absturz = 1; z.alt = 0; z.x = 0.74; z.warn = 'ENDLOS: ' + hoehe + ' M, DIE BEDINGUNG BLEIBT WAHR'; }
      } else if (x.versuch && ev && ev.end) {
        if (hoehe <= -rate) { z.absturz = 1; z.ok = ''; z.warn = 'EINE STUFE ZU VIEL: ' + hoehe + ' M'; }
        else if (hoehe > 0) { z.ok = ''; z.warn = 'SCHLEIFE BEENDET, ABER NOCH IN ' + hoehe + ' M'; }
      }
      return z;
    },
    hud(v) { return [['Höhe', (v.hoehe !== undefined ? v.hoehe : '–') + ' m'], ['Sinkrate', (v.sinkrate !== undefined ? v.sinkrate : '–') + ' m/Stufe'], ['Stufen', v.schritte !== undefined ? String(v.schritte) : '–']]; },
    metapher: 'Der Anflug ist eine **Schleife**: Höhenmesser ablesen, eine Stufe sinken, wieder ablesen. Erst wenn der Höhenmesser 0 zeigt, ist die Landung fertig. Eine Warteschleife ohne Ende ist eine **Endlosschleife**.',
    beruf: 'Eine Schleife wiederholt einen Block, solange eine Bedingung gilt. Im Alltag: Artikel im Warenkorb summieren, Login-Versuche zählen, Tickets abarbeiten. Prüfungsrelevant: kopf- und fußgesteuert, Zählvariable, Abbruchbedingung.',
    notizen: {
      1: { bild: 'Anflug beginnt. Der Höhenmesser zeigt den Startwert.' },
      2: { bild: 'Pro Stufe sinkt das Flugzeug um diesen Wert.' },
      3: { bild: 'Der Copilot setzt seinen Zähler auf 0.', beruf: 'Eine **Zählvariable** wird vor der Schleife auf 0 gesetzt und im Rumpf um 1 erhöht.' },
      4: { bild: 'Vor **jeder** Stufe der Blick auf den Höhenmesser: Noch über 0? Dann noch eine Stufe.', beruf: '`SOLANGE` (Java und Python `while`) ist **kopfgesteuert**: Die Bedingung wird vor jedem Durchlauf geprüft. Ist sie gleich am Anfang FALSCH, läuft der Rumpf kein einziges Mal (Fall „Schon am Boden“).' },
      5: { bild: 'Eine Stufe tiefer. Genau diese Zeile sorgt dafür, dass die Bedingung irgendwann FALSCH wird.', beruf: 'Ändert der Rumpf die Variable der Bedingung nicht (oder in die falsche Richtung), entsteht eine **Endlosschleife**. Im Schreibtischtest erkennst du sie daran, dass sich die Werte wiederholen oder immer weiter wachsen.' },
      6: { bild: 'Der Copilot zählt die Stufe mit.' },
      7: { bild: 'Zurück zum Höhenmesser: Die Bedingung wird neu geprüft.', beruf: '`ENDE SOLANGE` springt zurück zur Bedingung, nicht zur nächsten Zeile. Dafür steht im Player der Pfeil nach oben.' },
      8: { bild: 'Aufgesetzt. Funkspruch an den Tower.', beruf: 'Nach der Schleife gilt die Bedingung nicht mehr: hier ist `hoehe` 0 oder kleiner. Beim Anflug aus 1000 m landet der Wert bei -200, die Piste fängt das ab.' }
    },
    aufgaben: [
      {
        titel: 'Sinkflug mit 250 m pro Stufe',
        text: 'Der Landeanflug ist eine **Treppe nach unten**: Pro Stufe verliert das Flugzeug 250 m, die Starthöhe wird eingelesen. Die `SOLANGE`-Schleife fragt **vor** jeder Stufe, ob noch Luft unter den Rädern ist. Ergänze Bedingung und Rechnung, sodass am Ende die Zahl der Stufen ausgegeben wird. Aus 1000 m und aus 900 m sind es 4 Stufen, am Boden (0 m) keine einzige.',
        geruest: 'EINGABE hoehe\nsinkrate <- 250\nschritte <- 0\nSOLANGE ...\n  hoehe <- ...\n  schritte <- schritte + 1\nENDE SOLANGE\nAUSGABE "Stufen:", schritte',
        vorschlaege: [
          ['hoehe > 0', 'hoehe != 0', 'hoehe >= 0'],
          ['hoehe - sinkrate', 'hoehe + sinkrate']
        ],
        faelle: [
          { name: 'aus 1000 m', eingaben: ['1000'], aus: 'Stufen: 4' },
          { name: 'aus 900 m', eingaben: ['900'], aus: 'Stufen: 4' },
          { name: 'am Boden: 0 m', eingaben: ['0'], aus: 'Stufen: 0' }
        ],
        muss: [[/^\s*SOLANGE\b/m, 'Die Aufgabe verlangt eine `SOLANGE`-Schleife.']],
        loesung: 'EINGABE hoehe\nsinkrate <- 250\nschritte <- 0\nSOLANGE hoehe > 0\n  hoehe <- hoehe - sinkrate\n  schritte <- schritte + 1\nENDE SOLANGE\nAUSGABE "Stufen:", schritte',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Sinkflug {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int hoehe = sc.nextInt();',
          '        int sinkrate = 250;',
          '        int schritte = 0;',
          '        while (hoehe > 0) {',
          '            hoehe = hoehe - sinkrate;',
          '            schritte = schritte + 1;',
          '        }',
          '        System.out.println("Stufen: " + schritte);',
          '    }',
          '}'
        ],
        python: [
          'hoehe = int(input())',
          'sinkrate = 250',
          'schritte = 0',
          'while hoehe > 0:',
          '    hoehe = hoehe - sinkrate',
          '    schritte = schritte + 1',
          'print("Stufen:", schritte)'
        ],
        tipp: 'Spiel die Treppe aus 900 m im Kopf durch: 650, 400, 150, -100. Welche Bedingung hört dort auf, und welche wartet ewig auf eine glatte 0, die nie kommt?',
        erklaerung: 'Hinter `SOLANGE` steht die **Laufbedingung**: Solange sie WAHR ist, dreht die Schleife eine weitere Runde. `hoehe > 0` beendet sie auch dann, wenn die 0 übersprungen wird. `!= 0` klappt zufällig aus 1000 m, aus 900 m läuft es **endlos**. `>= 0` sinkt bei genau 0 m noch eine Stufe in den Boden. Weil die Prüfung **vorn** steht (kopfgesteuert), läuft die Schleife am Boden kein einziges Mal.'
      },
      {
        titel: 'Warteschleife mit WIEDERHOLE … BIS',
        text: 'Die Piste ist belegt, das Flugzeug muss **Runden drehen wie ein Auto auf Parkplatzsuche**. Eine Runde dauert 4 Minuten, die Wartezeit wird eingelesen. Wer schon kreist, fliegt **mindestens eine** Runde zu Ende und schaut erst **danach** auf die Uhr. Sobald die Minuten die Wartezeit erreicht haben, ist Schluss. Ausgegeben wird die Zahl der Runden: Bei 10 und 12 Minuten sind es 3, bei 0 Minuten trotzdem 1.',
        geruest: 'EINGABE wartezeit\nminuten <- 0\nrunden <- 0\nWIEDERHOLE\n  minuten <- ...\n  runden <- runden + 1\nBIS ...\nAUSGABE "Runden:", runden',
        vorschlaege: [
          ['minuten + 4', 'minuten - 4'],
          ['minuten >= wartezeit', 'minuten > wartezeit', 'minuten < wartezeit']
        ],
        faelle: [
          { name: '10 Minuten', eingaben: ['10'], aus: 'Runden: 3' },
          { name: 'genau 12 Minuten', eingaben: ['12'], aus: 'Runden: 3' },
          { name: '0 Minuten', eingaben: ['0'], aus: 'Runden: 1' }
        ],
        muss: [[/^\s*WIEDERHOLE\s*$/m, 'Die Aufgabe verlangt eine fußgesteuerte Schleife mit `WIEDERHOLE … BIS`.']],
        loesung: 'EINGABE wartezeit\nminuten <- 0\nrunden <- 0\nWIEDERHOLE\n  minuten <- minuten + 4\n  runden <- runden + 1\nBIS minuten >= wartezeit\nAUSGABE "Runden:", runden',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Warteschleife {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int wartezeit = sc.nextInt();',
          '        int minuten = 0;',
          '        int runden = 0;',
          '        do {',
          '            minuten = minuten + 4;',
          '            runden = runden + 1;',
          '        } while (minuten < wartezeit); // BIS umgedreht: weiter, solange noch nicht erreicht',
          '        System.out.println("Runden: " + runden);',
          '    }',
          '}'
        ],
        python: [
          'wartezeit = int(input())',
          'minuten = 0',
          'runden = 0',
          'while True:  # Python hat keine fußgesteuerte Schleife',
          '    minuten = minuten + 4',
          '    runden = runden + 1',
          '    if minuten >= wartezeit:',
          '        break',
          'print("Runden:", runden)'
        ],
        bild(v, ev, i, all, x) {
          const r = v.runden || 0, m = v.minuten || 0, fertig = !!(ev && ev.end && !x.endlos);
          const z = {
            phase: 'flug', skala: { max: MAX, einheit: 'm' }, wind: { dir: 175, kt: 9 },
            x: fertig ? 0.74 : 0.58, alt: al(fertig ? 500 : 900), gear: fertig ? 1 : 0, pitch: fertig ? -5 : 0, schub: 0.45,
            kreisen: !fertig && r > 0 ? 1 : 0, label: r ? 'RUNDE ' + r + ' · ' + m + ' MIN' : '', warn: '', ok: ''
          };
          if (x.endlos) { z.kreisen = 1; z.warn = 'WARTESCHLEIFE OHNE ENDE'; }
          endkontrolle(z, ev, x, 'FREIGABE NACH ' + r + ' RUNDEN');
          return z;
        },
        hud(v) { return [['Wartezeit', (v.wartezeit !== undefined ? v.wartezeit : '–') + ' min'], ['Minuten', v.minuten !== undefined ? String(v.minuten) : '–'], ['Runden', v.runden !== undefined ? String(v.runden) : '–']]; },
        tipp: 'Hinter `BIS` steht, wann **Schluss** ist, nicht, wann es weitergeht. Bei genau 12 Minuten ist die Wartezeit erreicht. Welcher Vergleich ist da schon WAHR?',
        erklaerung: '`BIS` nennt die **Abbruchbedingung**: Die Schleife hört auf, sobald sie WAHR ist. Das ist das Gegenstück zu `SOLANGE` mit seiner **Laufbedingung**. **Fußgesteuert** heißt: erst der Rumpf, dann die Prüfung, darum mindestens eine Runde, auch bei 0 Minuten. Java hat dafür `do … while`, aber wieder mit Laufbedingung: `BIS minuten >= wartezeit` wird zu `while (minuten < wartezeit)`. Python hat keine fußgesteuerte Schleife und baut sie mit `while True` und `break` nach.'
      }
    ],
    falle: '`!= 0` statt `> 0`. Aus 1000 m mit 300 m pro Stufe wird 0 nie genau getroffen (100 → -200), die Schleife läuft endlos weiter. Abbruchbedingungen mit `>` oder `<` sind robuster als mit `!=`.',
    challenge: {
      typ: 'luecke',
      frage: 'Der Autopilot schickt das Flugzeug in die Warteschleife. Repariere Bedingung und Rechnung so, dass es aus 1200 m und aus 1000 m nach 4 Stufen aufsetzt und am Boden gar nicht erst sinkt.',
      vorlage: 'hoehe <- 1200\nsinkrate <- 300\nschritte <- 0\nSOLANGE hoehe {{a}} 0\n  hoehe <- hoehe {{b}} sinkrate\n  schritte <- schritte + 1\nENDE SOLANGE\nAUSGABE "Aufgesetzt nach", schritte, "Sinkschritten"',
      luecken: { a: ['>', '>=', '!=', '<'], b: ['-', '+'] },
      loesung: { a: '>', b: '-' },
      faelle: [
        { name: 'Anflug aus 1200 m', erwartet: 4 },
        { name: 'Anflug aus 1000 m', erwartet: 4, ersetze: [['hoehe <- 1200', 'hoehe <- 1000']] },
        { name: 'Schon am Boden', erwartet: 0, ersetze: [['hoehe <- 1200', 'hoehe <- 0']] }
      ],
      ziel(res, f) {
        if (res.endlos) return 'Endlosschleife: Die Bedingung wird nie FALSCH.';
        if (res.error) return 'Der Ablauf bricht ab: ' + res.error.msg;
        if (res.vars.schritte === f.erwartet) return true;
        return 'Erwartet ' + f.erwartet + ' Stufen, gezählt ' + res.vars.schritte + (res.vars.schritte > f.erwartet ? ': eine Stufe zu viel, das Flugzeug sinkt unter die Piste.' : ': die Schleife hört zu früh auf oder läuft gar nicht.');
      },
      tipp: 'Die Schleife soll laufen, solange das Flugzeug noch in der Luft ist. Und jede Stufe muss die Höhe kleiner machen.',
      erklaerung: '`SOLANGE hoehe > 0` mit `hoehe - sinkrate` endet sicher, auch wenn 0 übersprungen wird. Bei 0 m ist die Bedingung sofort FALSCH, der Rumpf läuft kein Mal.'
    }
  });

  /* ---------- Schreibtischtest: UFOs ausweichen, der Flugschreiber als Tabelle ---------- */
  const UFO_X = (k) => 0.34 + k * 0.11;
  // nur UFOs, die links vom Höhenband auf dem Bildschirm liegen (Kamera wie in welt-flug.js)
  const ufoSichtbar = (ux, px) => { const len = (SW.welten.plane && SW.welten.plane.LEN) || 2600, cam = Math.max(0, Math.min(len - SW.W, px * len - 380)), sx = ux * len - cam; return sx > 30 && sx < 850; };
  const wertM = (w) => (w === undefined ? '–' : w + ' m');
  const zeilenAus = (ev) => (ev && ev.out ? ev.out.replace(/\n$/, '').split('\n') : []);
  function ufoBild(v, ev, i, all, x) {
    const ufos = Array.isArray(v.ufos) ? v.ufos.slice(0, 5) : [], aus = zeilenAus(ev), p = aus.length;
    let k = typeof v.i === 'number' ? v.i : -1;
    if (k < 0) for (let j = Math.min(i, all.length - 1); j >= 0; j--) { const m = /\(Element (\d+) von/.exec(all[j].msg || ''); if (m) { k = +m[1] - 1; break; } }
    const hoehe = typeof v.hoehe === 'number' ? v.hoehe : 1000, vor = SW.vorher(all, i, 'hoehe');
    const pos = k < 0 ? UFO_X(0) - 0.14 : p > k ? UFO_X(Math.min(k, 4)) + 0.05 : UFO_X(Math.min(k, 4)) - 0.07;
    const z = {
      phase: 'flug', x: pos, alt: al(hoehe), gear: 0, schub: 0.8, skala: { max: MAX, einheit: 'm' }, wind: { dir: 30, kt: 14 },
      pitch: typeof vor === 'number' && hoehe > vor ? 11 : 0,
      hindernisse: ufos.map((u, n) => ({ id: 'ufo' + n, x: UFO_X(n), von: al(u - 60), bis: al(u + 60), typ: 'ufo', label: u + ' M' })).filter((h) => ufoSichtbar(h.x, pos)),
      warn: '', ok: '', label: ''
    };
    // gestreift: Beim Passieren (Ausgabe des Sektors) liegt das Flugzeug genau auf UFO-Höhe
    const vorbei = Math.min(p, ufos.length), hoehen = aus.map((l) => { const m = /(\d+) m$/.exec(l) || /(\d+)$/.exec(l); return m ? +m[1] : null; });
    for (let n = 0; n < vorbei; n++) {
      const h = /fliegen auf/.test(aus[n] || '') ? hoehen[n] : typeof v.hoehe === 'number' ? null : 1000;
      if (h !== null && h === ufos[n]) { z.warn = 'UFO GESTREIFT IN SEKTOR ' + n; z.absturz = 0.3; z.x = UFO_X(n) - 0.01; break; } // Berührung zeigen: Flugzeug am UFO
    }
    if (z.warn) return z;
    if (ev && ev.error) { z.warn = /Index|gibt es nicht/.test(ev.error.msg || '') ? 'ABBRUCH: SEKTOR ' + (typeof v.i === 'number' ? v.i : '?') + ' GIBT ES NICHT' : 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
    endkontrolle(z, ev, x);
    if (!z.warn && !z.ok && ev && ev.end && !(x && x.fall && x.fall.aus !== undefined)) z.ok = 'ALLE UFOS PASSIERT, KEIN KONTAKT';
    return z;
  }
  // Vorschau der Challenge: Der Bordcomputer mit „>“ statt „=“ steigt in Sektor 0 genau auf die Höhe des UFOs
  function ufoFehlerBild() {
    return {
      phase: 'flug', x: UFO_X(0) - 0.01, alt: al(1200), gear: 0, schub: 0.8, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 30, kt: 14 }, absturz: 0.3,
      hindernisse: [1200, 900, 1500, 1200].map((u, n) => ({ id: 'ufo' + n, x: UFO_X(n), von: al(u - 60), bis: al(u + 60), typ: 'ufo', label: u + ' M' })).filter((h) => ufoSichtbar(h.x, UFO_X(0) - 0.01)),
      warn: 'LÄUFT OHNE MELDUNG, STEIGT ABER IN DAS UFO', ok: '', label: ''
    };
  }
  SW.szene({
    welt: 'plane', thema: 'pseudo-schreibtisch',
    titel: 'UFOs ausweichen, Zeile für Zeile',
    kurz: 'Über der Küste schweben UFOs, jedes in einem eigenen Sektor. Der Bordcomputer weicht 300 m nach oben aus, wenn ein UFO genau auf seiner Höhe steht. Ob das klappt, zeigt der **Schreibtischtest**: Du spielst den Computer und schreibst nach jedem Schritt auf, was in den Variablen steht.',
    pseudo: [
      'ALGORITHMUS UfoAusweichen',
      'hoehe <- 900',
      'ufos <- [1200, 900, 1500, 1200]',
      'FÜR JEDES ufo IN ufos',
      '  WENN ufo = hoehe DANN',
      '    hoehe <- hoehe + 300',
      '  ENDE WENN',
      '  AUSGABE "UFO auf", ufo, "m, wir fliegen auf", hoehe, "m"',
      'ENDE FÜR',
      'ENDE'
    ].join('\n'),
    faelle: [
      { name: 'vier UFOs' },
      { name: 'UFO-Kette', ersetze: [['1200, 900, 1500, 1200', '900, 1200, 1500']] }
    ],
    languages: {
      java: [
        'public class UfoAusweichen {  @1',
        '    public static void main(String[] args) {',
        '        int hoehe = 900;  @2',
        '        int[] ufos = {1200, 900, 1500, 1200};  @3',
        '        for (int ufo : ufos) {  @4',
        '            if (ufo == hoehe) {  @5',
        '                hoehe = hoehe + 300;  @6',
        '            }  @7',
        '            System.out.println("UFO auf " + ufo + " m, wir fliegen auf " + hoehe + " m");  @8',
        '        }  @9',
        '    }',
        '}  @10'
      ],
      python: [
        'hoehe = 900  @2',
        'ufos = [1200, 900, 1500, 1200]  @3',
        'for ufo in ufos:  @4',
        '    if ufo == hoehe:  @5',
        '        hoehe = hoehe + 300  @6',
        '    print("UFO auf", ufo, "m, wir fliegen auf", hoehe, "m")  @8'
      ]
    },
    bild(v, ev, i, all, x) { return x && x.wahl !== undefined ? ufoFehlerBild() : ufoBild(v, ev, i, all, x); },
    hud(v) { return [['ufo', v.ufo !== undefined ? v.ufo + ' m' : '–'], ['hoehe', v.hoehe !== undefined ? v.hoehe + ' m' : '–']]; },
    metapher: 'Der **Flugschreiber** notiert nach jedem Sektor Höhe und Lage. Genau das ist ein **Schreibtischtest**: eine Tabelle mit einer Spalte je Variable und einer Zeile je Schritt. Wer sie von Hand führt, sieht den Zusammenstoß, bevor das Flugzeug überhaupt startet.',
    beruf: 'Der Schreibtischtest ist Pflichtstoff der Prüfung: Ablauf gegeben, Tabelle ausfüllen, Ausgabe angeben. Im Beruf findest du so Fehler in fremdem Code, bevor du ihn änderst. Und du musst Fehler einordnen: **Syntax** (startet nicht), **Laufzeit** (bricht ab) oder **Logik** (läuft und liefert Falsches).',
    notizen: {
      1: { bild: 'Der Bordcomputer lädt das Ausweichprogramm.' },
      2: { bild: 'Reiseflughöhe 900 m. Erste Zeile der Tabelle: hoehe = 900.', beruf: 'Im Schreibtischtest bekommt jede Variable eine Spalte. Startwerte stehen in der ersten Zeile.' },
      3: { bild: 'Vier UFOs, eins je Sektor, mit ihrer Höhe.' },
      4: { bild: 'Das Flugzeug nähert sich dem nächsten Sektor, `ufo` ist dessen Höhe.', beruf: 'Bei Schleifen notierst du eine Tabellenzeile pro Durchlauf, immer an derselben Stelle.' },
      5: { bild: 'Steht das UFO genau auf unserer Höhe?', beruf: 'Prüfe mit dem **aktuellen** Wert von `hoehe`, nicht mit dem Startwert. Genau hier verrechnet man sich im Kopf am leichtesten.' },
      6: { bild: 'Ausweichen: 300 m steigen.', beruf: 'Die neue Höhe gilt ab sofort, auch für alle folgenden Sektoren. Darum steht im vierten Sektor wieder ein UFO auf unserer Höhe.' },
      7: { bild: 'Ende der Entscheidung.' },
      8: { bild: 'Der Flugschreiber notiert: UFO-Höhe und eigene Höhe. Das Flugzeug passiert den Sektor.' },
      9: { bild: 'Nächster Sektor, bis alle UFOs passiert sind.' },
      10: { bild: 'Alle Sektoren durch, kein Kontakt.' }
    },
    aufgaben: [
      {
        titel: 'Der Flugschreiber verrät den Code',
        text: 'Nach einem Testflug liegt nur die Tabelle des Flugschreibers vor, eine Zeile je Sektor:\n\n`ufo  600 | hoehe  900`\n`ufo  900 | hoehe 1100`\n`ufo  900 | hoehe 1100`\n\nRekonstruiere aus der Tabelle die **Starthöhe** und den **Ausweichschritt**. Die Ausgabe muss genau diese Tabelle ergeben, geprüft wird auch ein Flug mit nur einem UFO auf 900 m.',
        geruest: 'ufos <- [600, 900, 900]\n...\nFÜR JEDES ufo IN ufos\n  WENN ufo = hoehe DANN\n    hoehe <- ...\n  ENDE WENN\n  AUSGABE ufo, hoehe\nENDE FÜR',
        vorschlaege: [
          ['hoehe <- 900', 'hoehe <- 600', 'hoehe <- 1100'],
          ['hoehe + 200', 'hoehe + 300', 'ufo']
        ],
        faelle: [
          { name: 'Testflug', aus: '600 900\n900 1100\n900 1100' },
          { name: 'ein UFO auf 900 m', ersetze: [['600, 900, 900', '900']], aus: '900 1100' }
        ],
        loesung: 'ufos <- [600, 900, 900]\nhoehe <- 900\nFÜR JEDES ufo IN ufos\n  WENN ufo = hoehe DANN\n    hoehe <- hoehe + 200\n  ENDE WENN\n  AUSGABE ufo, hoehe\nENDE FÜR',
        java: [
          'public class Flugschreiber {',
          '    public static void main(String[] args) {',
          '        int[] ufos = {600, 900, 900};',
          '        int hoehe = 900;',
          '        for (int ufo : ufos) {',
          '            if (ufo == hoehe) {',
          '                hoehe = hoehe + 200;',
          '            }',
          '            System.out.println(ufo + " " + hoehe);',
          '        }',
          '    }',
          '}'
        ],
        python: [
          'ufos = [600, 900, 900]',
          'hoehe = 900',
          'for ufo in ufos:',
          '    if ufo == hoehe:',
          '        hoehe = hoehe + 200',
          '    print(ufo, hoehe)'
        ],
        bild: ufoBild,
        hud(v) { return [['ufo', wertM(v.ufo)], ['hoehe', wertM(v.hoehe)]]; },
        tipp: 'Lies die Tabelle zeilenweise. Beim ersten UFO (600) hat sich die Höhe nicht geändert: Wie hoch flog das Flugzeug also schon vorher? Und um wie viel ist sie beim zweiten UFO gestiegen?',
        erklaerung: 'Die erste Zeile zeigt 900 bei einem UFO auf 600: kein Treffer, also war 900 schon der Startwert. Beim zweiten UFO springt die Höhe auf 1100, also weicht der Computer um 200 m aus. Danach steht das dritte UFO auf 900, das Flugzeug aber auf 1100: kein Treffer mehr. Genau so liest man einen **Schreibtischtest** rückwärts.'
      },
      {
        titel: 'Ein Sektor zu weit',
        text: 'Der Bordcomputer meldet jeden Sektor über einen Index. Dabei darf er nicht über das Ende der Liste hinauslesen: Die Liste hat Plätze 0 bis LÄNGE − 1. Ergänze Bedingung und Zählschritt. Geprüft wird mit drei UFOs, mit einem und mit einer leeren Liste.',
        geruest: 'ufos <- [1200, 900, 1500]\ni <- 0\nSOLANGE i ... LÄNGE(ufos)\n  AUSGABE "Sektor", i, "UFO auf", ufos[i], "m"\n  i <- ...\nENDE SOLANGE',
        vorschlaege: [
          ['<', '<=', '>'],
          ['i + 1', 'i', '1']
        ],
        faelle: [
          { name: 'drei UFOs', aus: 'Sektor 0 UFO auf 1200 m\nSektor 1 UFO auf 900 m\nSektor 2 UFO auf 1500 m' },
          { name: 'ein UFO', ersetze: [['1200, 900, 1500', '700']], aus: 'Sektor 0 UFO auf 700 m' },
          { name: 'keine UFOs', ersetze: [['1200, 900, 1500', '']], aus: '' }
        ],
        loesung: 'ufos <- [1200, 900, 1500]\ni <- 0\nSOLANGE i < LÄNGE(ufos)\n  AUSGABE "Sektor", i, "UFO auf", ufos[i], "m"\n  i <- i + 1\nENDE SOLANGE',
        java: [
          'public class Sektoren {',
          '    public static void main(String[] args) {',
          '        int[] ufos = {1200, 900, 1500};',
          '        int i = 0;',
          '        while (i < ufos.length) {',
          '            System.out.println("Sektor " + i + " UFO auf " + ufos[i] + " m");',
          '            i = i + 1;',
          '        }',
          '    }',
          '}'
        ],
        python: [
          'ufos = [1200, 900, 1500]',
          'i = 0',
          'while i < len(ufos):',
          '    print("Sektor", i, "UFO auf", ufos[i], "m")',
          '    i = i + 1'
        ],
        bild: ufoBild,
        hud(v) { return [['i', v.i !== undefined ? String(v.i) : '–'], ['LÄNGE(ufos)', Array.isArray(v.ufos) ? String(v.ufos.length) : '–']]; },
        tipp: 'Drei UFOs haben die Plätze 0, 1 und 2. Bei welchem Wert von `i` muss die Schleife aufhören? Und ohne Zählschritt, der `i` wirklich weiterbewegt, fliegt das Flugzeug ewig im selben Sektor.',
        erklaerung: '`SOLANGE i < LÄNGE(ufos)` hört bei `i = 3` auf, bevor ein Platz gelesen wird, den es nicht gibt. Mit `<=` liest die Schleife `ufos[3]` und bricht ab: ein **Laufzeitfehler**, dessen Ursache im Schleifenkopf liegt, nicht in der Zeile, in der es knallt. `i <- i` oder `i <- 1` ergeben eine **Endlosschleife**.'
      }
    ],
    falle: 'Im Schreibtischtest rechnet man gern mit dem Startwert weiter, obwohl eine Variable längst geändert wurde. Im Beispiel trifft das vierte UFO nur, weil das Flugzeug vorher ausgewichen ist. Wer nur die Startwerte im Kopf hat, sagt hier „kein Treffer“.',
    challenge: {
      typ: 'wahl',
      frage: 'Ein Kollege ändert im Bordcomputer `WENN ufo = hoehe DANN` zu `WENN ufo > hoehe DANN`. Welche Fehlerart entsteht, und was passiert? Beim Auswählen zeigt die Bühne, wie der Flug mit diesem Code tatsächlich verläuft.',
      optionen: [
        { t: 'Logikfehler: Der Ablauf läuft durch, steigt aber in Sektor 0 genau auf die Höhe des UFOs', ok: true, warum: 'Das UFO auf 1200 m ist höher als 900 m, also steigt der Computer um 300 m, genau auf 1200 m. Nichts bricht ab, das Ergebnis ist trotzdem falsch: Logikfehler.' },
        { t: 'Syntaxfehler: `>` ist in einer WENN-Bedingung nicht erlaubt', warum: '`>` ist ein ganz normaler Vergleich. Der Ablauf startet ohne Meldung.' },
        { t: 'Laufzeitfehler: Der Ablauf bricht beim zweiten UFO ab', warum: 'Es wird kein Platz außerhalb der Liste gelesen und keine Variable ohne Wert benutzt. Nichts bricht ab.' },
        { t: 'Kein Fehler: Höher ausweichen ist immer sicherer', warum: 'Ausgewichen wird hier vor dem falschen UFO, und zwar genau auf dessen Höhe. Der Schreibtischtest zeigt es schon in der ersten Zeile.' }
      ],
      erklaerung: 'Logikfehler meldet niemand. Sie fallen nur auf, wenn man das Ergebnis prüft, am sichersten mit einem Schreibtischtest.'
    }
  });

  /* ---------- Was ist ein Algorithmus? Die Startcheckliste ---------- */
  const START_X = [0.05, 0.07, 0.15, 0.27, 0.34, 0.44], START_TEXT = ['', 'KLAPPEN', 'VOLLSCHUB', 'ABHEBEN', 'FAHRWERK EIN', 'STEIGEN'];
  function startBild(v, ev, i, all, x) {
    const n = Math.min(5, zeilenAus(ev).length), reise = typeof v.reisehoehe === 'number' ? v.reisehoehe : null;
    const altM = [0, 0, 0, 120, 450, reise || 1200][n];
    const z = {
      phase: n >= 3 ? 'flug' : 'start', x: START_X[n], alt: al(altM), gear: n >= 4 ? 0 : 1, schub: n >= 2 ? 1 : 0.3, pitch: n === 3 || n === 4 ? 10 : n === 5 ? 4 : 0,
      skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 10 }, label: START_TEXT[n], warn: '', ok: '',
      soll: reise !== null ? al(reise) : null, sollText: reise !== null ? 'REISEHÖHE ' + reise + ' M' : '',
      // Wegpunkte der Checkliste, je einer kurz vor der Stelle, an der der Schritt ausgeführt wird
      wegpunkte: [1, 2, 3, 4, 5].map((k) => ({ id: 'w' + k, x: START_X[k] + 0.03, alt: al([0, 0, 0, 120, 450, reise || 1200][k]) + 0.02, ok: n >= k, name: String(k) }))
    };
    if (ev && ev.error) { z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
    if (ev && ev.end && n >= 5) { z.ok = 'GESTARTET: FÜNF SCHRITTE IN FESTER REIHENFOLGE'; z.label = ''; } // Banner statt Schild, sonst decken sie sich in großer Höhe
    return z;
  }
  // Aufgabe 1: Flugzeit aus Strecke und Tempo
  function flugzeitBild(v, ev, i, all, x) {
    const fertig = typeof v.minuten === 'number';
    const z = {
      phase: 'flug', x: fertig ? 0.5 : 0.36, alt: al(1100), gear: 0, schub: 0.7, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 12 },
      wegpunkte: [{ id: 'ziel', x: 0.62, alt: al(1100), ok: fertig, name: typeof v.strecke === 'number' ? 'ZIEL ' + v.strecke + ' KM' : 'ZIEL' }],
      label: fertig ? 'FLUGZEIT ' + v.minuten + ' MIN' : typeof v.tempo === 'number' ? 'TEMPO ' + v.tempo + ' KM/H' : typeof v.strecke === 'number' ? 'STRECKE ' + v.strecke + ' KM' : '', warn: '', ok: ''
    };
    endkontrolle(z, ev, x, 'EINGABE → VERARBEITUNG → AUSGABE');
    return z;
  }
  // Aufgabe 2: Landung in der richtigen Reihenfolge
  function landeBild(v, ev, i, all, x) {
    const aus = zeilenAus(ev);
    const z = { phase: 'flug', x: 0.55, alt: al(900), gear: 0, schub: 0.5, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 200, kt: 8 }, label: '', warn: '', ok: '' };
    let fahrwerk = false, unten = false;
    for (const l of aus) {
      if (l === 'Sinkflug einleiten') { Object.assign(z, { phase: 'landung', x: 0.64, alt: al(400), pitch: -6, schub: 0.3 }); }
      else if (l === 'Fahrwerk ausfahren') { fahrwerk = true; z.gear = 1; if (unten && !z.warn) z.warn = 'FAHRWERK KOMMT ZU SPÄT'; }
      else if (l === 'Aufsetzen') { unten = true; Object.assign(z, { phase: 'landung', x: 0.76, alt: 0, pitch: 0, schub: 0.2 }); if (!fahrwerk && !z.warn) { z.warn = 'BAUCHLANDUNG: FAHRWERK FEHLT'; z.absturz = 0.3; } }
      else if (l === 'Bremsen') { Object.assign(z, { x: unten ? 0.88 : z.x, schub: 0 }); if (!unten && !z.warn) z.warn = 'BREMSEN IN DER LUFT'; }
      else if (l === 'Vollschub') { z.schub = 1; if (!z.warn) z.warn = 'VOLLSCHUB IM LANDEANFLUG'; }
      z.label = l.toUpperCase();
    }
    if (!z.warn) endkontrolle(z, ev, x, 'GELANDET: RICHTIGE REIHENFOLGE');
    return z;
  }
  // Vorschau der Challenge: Was die gewählte Eigenschaft für die Warteschleife bedeuten würde
  function schleifenVorschau(k) {
    const z = { phase: 'flug', x: 0.5, alt: al(1000), gear: 0, schub: 0.6, pitch: 0, kreisen: 1, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 12 }, label: 'RUNDE ∞', warn: '', ok: '' };
    if (k === 0) z.warn = 'KEIN ENDE: hoehe < 0 WIRD NIE WAHR';
    else z.ok = ['', 'EINDEUTIG: EINE RUNDE, DANN PRÜFEN', 'AUSFÜHRBAR: KREISEN KANN JEDES FLUGZEUG', 'ALLGEMEIN: GILT FÜR JEDEN ANFLUG'][k];
    return z;
  }
  SW.szene({
    welt: 'plane', thema: 'pseudo-algo',
    titel: 'Die Startcheckliste',
    kurz: 'Vor jedem Start arbeitet die Crew eine Checkliste ab: fünf eindeutige Schritte in fester Reihenfolge, danach ist das Flugzeug in der Luft. Die Reiseflughöhe kommt vom Tower. Genau das ist ein **Algorithmus**: Eingabe, klare Schritte, ein Ende.',
    pseudo: [
      'ALGORITHMUS Startablauf',
      '// Eingabe: Reiseflughöhe vom Tower',
      'EINGABE reisehoehe',
      'AUSGABE "1. Klappen auf Startstellung"',
      'AUSGABE "2. Vollschub"',
      'AUSGABE "3. Abheben bei 260 km/h"',
      'AUSGABE "4. Fahrwerk einfahren"',
      'AUSGABE "5. Steigen auf", reisehoehe, "m"',
      'ENDE'
    ].join('\n'),
    faelle: [{ name: 'Reiseflughöhe 1200 m', eingaben: ['1200'] }, { name: 'Reiseflughöhe 1800 m', eingaben: ['1800'] }],
    languages: {
      java: [
        'import java.util.Scanner;',
        '',
        'public class Startablauf {  @1',
        '    public static void main(String[] args) {',
        '        // Eingabe: Reiseflughöhe vom Tower  @2',
        '        Scanner sc = new Scanner(System.in);',
        '        int reisehoehe = sc.nextInt();  @3',
        '        System.out.println("1. Klappen auf Startstellung");  @4',
        '        System.out.println("2. Vollschub");  @5',
        '        System.out.println("3. Abheben bei 260 km/h");  @6',
        '        System.out.println("4. Fahrwerk einfahren");  @7',
        '        System.out.println("5. Steigen auf " + reisehoehe + " m");  @8',
        '    }',
        '}  @9'
      ],
      python: [
        '# Eingabe: Reiseflughöhe vom Tower  @2',
        'reisehoehe = int(input())  @3',
        'print("1. Klappen auf Startstellung")  @4',
        'print("2. Vollschub")  @5',
        'print("3. Abheben bei 260 km/h")  @6',
        'print("4. Fahrwerk einfahren")  @7',
        'print("5. Steigen auf", reisehoehe, "m")  @8'
      ]
    },
    bild(v, ev, i, all, x) { return x && x.wahl !== undefined ? schleifenVorschau(x.wahl) : startBild(v, ev, i, all, x); },
    hud(v, ev) { const n = zeilenAus(ev).length; return [['reisehoehe', v.reisehoehe !== undefined ? v.reisehoehe + ' m' : '–'], ['Schritt', n ? n + ' von 5' : '–']]; },
    metapher: 'Die **Checkliste** im Cockpit ist ein Algorithmus: Jede Crew arbeitet sie gleich ab, Punkt für Punkt, und am Ende ist das Flugzeug in der Luft. Niemand improvisiert, niemand überspringt etwas.',
    beruf: 'Ein Algorithmus ist die Logik hinter jedem Programm. In der Prüfung werden seine Eigenschaften abgefragt (eindeutig, endlich, ausführbar, allgemein), und Abläufe werden als Pseudocode, PAP oder Struktogramm verlangt.',
    notizen: {
      1: { bild: 'Die Checkliste bekommt einen Namen.', beruf: '`ALGORITHMUS Name` … `ENDE` ist der Rahmen. In Java steckt der Ablauf in `main` einer Klasse, Python braucht keine Hülle.' },
      2: { bild: 'Eine Notiz für die Crew, der Bordcomputer überliest sie.', beruf: 'Ein **Kommentar** (`//`, in Python `#`) erklärt den Code und ändert nichts am Ablauf.' },
      3: { bild: 'Der Tower meldet die Reiseflughöhe. Die magentafarbene Linie zeigt sie an.', beruf: '**EVA**: **E**ingabe, **V**erarbeitung, **A**usgabe. Die Eingabe macht denselben Ablauf für jeden Flug brauchbar.' },
      4: { bild: 'Schritt 1: Klappen in Startstellung.', beruf: 'Anweisungen laufen von oben nach unten, jede genau einmal: **Sequenz**.' },
      5: { bild: 'Schritt 2: Vollschub, das Flugzeug rollt an.', beruf: 'Jeder Schritt ist **eindeutig**: Es steht immer fest, was als Nächstes kommt. Gleiche Eingabe, gleiches Ergebnis heißt **Determinismus**.' },
      6: { bild: 'Schritt 3: Abheben.', beruf: 'Jeder Schritt muss sich wirklich ausführen lassen (**Effektivität**). „Abheben, wenn es sich richtig anfühlt“ wäre keiner.' },
      7: { bild: 'Schritt 4: Fahrwerk einfahren.' },
      8: { bild: 'Schritt 5: Steigen auf die Höhe aus der Eingabe.', beruf: 'Dieselbe Liste bringt das Flugzeug auf 1200 oder 1800 m. Ein Algorithmus löst eine ganze **Klasse** von Aufgaben: **Generalität**.' },
      9: { bild: 'Fertig. Fünf Schritte, dann ist Schluss.', beruf: 'Nach endlich vielen Schritten ist der Ablauf zu Ende: **Terminierung**.' }
    },
    aufgaben: [
      {
        titel: 'Eingabe, Verarbeitung, Ausgabe',
        text: 'Der Bordcomputer berechnet die Flugzeit in Minuten aus Strecke (km) und Tempo (km/h). Beides gibt die Crew ein, dann rechnet er, dann zeigt er das Ergebnis. Ergänze die zweite Eingabe und die Rechnung. Geprüft wird mit 600 km bei 400 km/h und 300 km bei 600 km/h.',
        geruest: 'EINGABE strecke\n...\nminuten <- ...\nAUSGABE "Flugzeit:", minuten, "min"',
        vorschlaege: [
          ['EINGABE tempo', 'tempo <- 0', 'AUSGABE tempo'],
          ['strecke * 60 DIV tempo', 'strecke DIV tempo', 'tempo * 60 DIV strecke']
        ],
        faelle: [
          { name: '600 km bei 400 km/h', eingaben: ['600', '400'], aus: 'Flugzeit: 90 min' },
          { name: '300 km bei 600 km/h', eingaben: ['300', '600'], aus: 'Flugzeit: 30 min' }
        ],
        loesung: 'EINGABE strecke\nEINGABE tempo\nminuten <- strecke * 60 DIV tempo\nAUSGABE "Flugzeit:", minuten, "min"',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Flugzeit {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int strecke = sc.nextInt();                 // Eingabe',
          '        int tempo = sc.nextInt();',
          '        int minuten = strecke * 60 / tempo;         // Verarbeitung',
          '        System.out.println("Flugzeit: " + minuten + " min");  // Ausgabe',
          '    }',
          '}'
        ],
        python: [
          'strecke = int(input())             # Eingabe',
          'tempo = int(input())',
          'minuten = strecke * 60 // tempo    # Verarbeitung',
          'print("Flugzeit:", minuten, "min") # Ausgabe'
        ],
        bild: flugzeitBild,
        hud(v) { return [['strecke', v.strecke !== undefined ? v.strecke + ' km' : '–'], ['tempo', v.tempo !== undefined ? v.tempo + ' km/h' : '–'], ['minuten', v.minuten !== undefined ? String(v.minuten) : '–']]; },
        tipp: 'Das Tempo muss die Crew genauso eingeben wie die Strecke, eine feste Zahl passt nur auf einen Flug. Und Zeit ist Strecke durch Tempo, in Minuten mal 60.',
        erklaerung: '`EINGABE tempo` holt den zweiten Wert, `strecke * 60 DIV tempo` rechnet Stunden in Minuten um: 600 km bei 400 km/h sind 1,5 Stunden, also 90 Minuten. Erst mal 60, dann teilen, sonst geht der Rest verloren: `600 DIV 400` ist 1. Mit `tempo <- 0` teilt der Computer durch null und bricht ab.'
      },
      {
        titel: 'Die Reihenfolge ist Pflicht',
        text: 'Auch die Landung ist ein Algorithmus mit fester Reihenfolge: erst sinken, dann das Fahrwerk, dann aufsetzen, dann bremsen. Setz die beiden fehlenden Schritte ein. Die Bühne zeigt, was passiert, wenn die Reihenfolge nicht stimmt.',
        geruest: 'AUSGABE "Sinkflug einleiten"\n...\n...\nAUSGABE "Bremsen"',
        vorschlaege: [
          ['AUSGABE "Fahrwerk ausfahren"', 'AUSGABE "Aufsetzen"', 'AUSGABE "Vollschub"'],
          ['AUSGABE "Aufsetzen"', 'AUSGABE "Fahrwerk ausfahren"', 'AUSGABE "Vollschub"']
        ],
        faelle: [{ name: null, aus: 'Sinkflug einleiten\nFahrwerk ausfahren\nAufsetzen\nBremsen' }],
        loesung: 'AUSGABE "Sinkflug einleiten"\nAUSGABE "Fahrwerk ausfahren"\nAUSGABE "Aufsetzen"\nAUSGABE "Bremsen"',
        java: [
          'public class Landung {',
          '    public static void main(String[] args) {',
          '        System.out.println("Sinkflug einleiten");',
          '        System.out.println("Fahrwerk ausfahren");',
          '        System.out.println("Aufsetzen");',
          '        System.out.println("Bremsen");',
          '    }',
          '}'
        ],
        python: [
          'print("Sinkflug einleiten")',
          'print("Fahrwerk ausfahren")',
          'print("Aufsetzen")',
          'print("Bremsen")'
        ],
        bild: landeBild,
        hud(v, ev) { const l = zeilenAus(ev); return [['Schritte', String(l.length)], ['Zuletzt', l.length ? l[l.length - 1] : '–']]; },
        tipp: 'Frag dich bei jedem Schritt: Was muss schon erledigt sein, damit er klappt? Aufsetzen braucht ein Fahrwerk.',
        erklaerung: 'In einer **Sequenz** laufen Anweisungen von oben nach unten, jede genau einmal. Vertauscht man Fahrwerk und Aufsetzen, landet das Flugzeug auf dem Bauch. Darum gehört zu einem Algorithmus eine **feste Reihenfolge**.'
      }
    ],
    falle: 'Ein Ablauf, der nie fertig wird, ist kein Algorithmus, auch wenn jeder einzelne Schritt klar ist. Und ein Schritt wie „steigen, bis es passt“ ist nicht eindeutig: Zwei Crews würden Verschiedenes tun.',
    challenge: {
      typ: 'wahl',
      frage: 'Der Tower schickt dem Bordcomputer diesen Ablauf:\n\n`WIEDERHOLE`\n`  eine Runde über der Küste fliegen`\n`BIS hoehe < 0`\n\nBeim Kreisen hält das Flugzeug seine Höhe. Welche Eigenschaft eines Algorithmus fehlt? Beim Auswählen zeigt die Bühne, was die Eigenschaft für die Warteschleife bedeutet.',
      optionen: [
        { t: 'Endlichkeit: Die Bedingung wird nie wahr, der Ablauf endet nie', ok: true, warum: 'Die Höhe bleibt beim Kreisen gleich und wird nie negativ. `BIS hoehe < 0` tritt nie ein: Der Ablauf terminiert nicht.' },
        { t: 'Eindeutigkeit: Es ist unklar, was als Nächstes kommt', warum: 'Jeder Schritt ist klar: eine Runde, dann prüfen. Das Problem ist, dass die Prüfung nie WAHR wird.' },
        { t: 'Ausführbarkeit: Ein Flugzeug kann keine Runden fliegen', warum: 'Eine Runde fliegen kann jedes Flugzeug. Ausführbar ist jeder Schritt, nur hört es nie auf.' },
        { t: 'Allgemeinheit: Der Ablauf gilt nur für ein Flugzeug', warum: 'Der Ablauf passt auf jedes Flugzeug. Ihm fehlt etwas anderes: ein erreichbares Ende.' }
      ],
      erklaerung: 'Ein Algorithmus muss nach endlich vielen Schritten fertig sein (**Terminierung**). Eine Bedingung, die nie eintritt, macht daraus eine Endlosschleife.'
    }
  });

  /* ---------- Variablen und Eingabe: das Bordbuch ---------- */
  const zahlText = (w) => (w === undefined ? '–' : typeof w === 'string' ? '"' + w + '"' : String(w));
  const geaendertIn = (all, i) => { const v = SW.varsVon(all[i]), vor = i > 0 ? SW.varsVon(all[i - 1]) : {}; return Object.keys(v).filter((k) => JSON.stringify(v[k]) !== JSON.stringify(vor[k])); };
  // Das Flugzeug fliegt auf dem Wert von hoehe; die gestrichelte Linie zeigt den Wert, den die Zuweisung gerade überschrieben hat
  function bordbuchBild(v, ev, i, all, x) {
    const neu = ev ? geaendertIn(all, i) : [], vor = SW.vorher(all, i, 'hoehe');
    const z = { phase: 'flug', x: 0.33 + 0.022 * i, alt: al(typeof v.hoehe === 'number' ? v.hoehe : 0), gear: 0, schub: 0.7, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 12 }, label: '', warn: '', ok: '' };
    if (typeof v.hoehe !== 'number') Object.assign(z, { phase: 'start', x: 0.22, gear: 1, schub: 0.3 });
    if (neu.includes('hoehe') && typeof vor === 'number') Object.assign(z, { soll: al(vor), sollText: 'VORHER ' + vor + ' M, ÜBERSCHRIEBEN', pitch: v.hoehe > vor ? 9 : -6 });
    if (neu.length) z.label = neu.map((n) => n + ' = ' + zahlText(v[n])).join('  ');
    if (ev && ev.error) { z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
    endkontrolle(z, ev, x);
    if (!z.ok && !z.warn && ev && ev.end && !(x && x.fall && x.fall.aus !== undefined)) { z.ok = 'BORDBUCH: ' + v.hoehe + ' M, ' + v.treibstoff + ' KG'; z.label = ''; }
    return z;
  }
  const mhz = (w) => (typeof w === 'number' ? (w / 1000).toFixed(3) : '–');
  function funkBild(v, ev, i, all, x) {
    const z = { phase: 'flug', x: 0.4, alt: al(1100), gear: 0, schub: 0.6, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 12 }, warn: '', ok: '',
      label: 'AKTIV ' + mhz(v.aktiv) + '   STBY ' + mhz(v.standby) + (typeof v.hilf === 'number' ? '   HILF ' + mhz(v.hilf) : '') };
    // Warnung erst, wenn auch hilf den alten Wert nicht mehr hält
    if (typeof v.aktiv === 'number' && v.aktiv === v.standby && (typeof v.hilf !== 'number' || v.hilf === v.aktiv || v.hilf === 0) && !(ev && ev.error)) z.warn = 'BEIDE AUF ' + mhz(v.aktiv) + ': EINE FREQUENZ VERLOREN';
    if (!z.warn) endkontrolle(z, ev, x, 'FREQUENZEN GETAUSCHT');
    return z;
  }
  function tankBild(v, ev, i, all, x) {
    const z = { phase: 'start', x: 0.12, alt: 0, gear: 1, schub: 0.2, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 8 }, warn: '', ok: '',
      label: typeof v.bedarf === 'number' ? 'TANKEN ' + v.bedarf + ' KG' : typeof v.flugzeit === 'number' ? 'FLUGZEIT ' + v.flugzeit + ' MIN' : '' };
    endkontrolle(z, ev, x, 'RICHTIG BETANKT');
    return z;
  }
  // Vorschau der Challenge: Flugzeug auf hoehe, Linie auf der behaupteten sollHoehe
  function kopieVorschau(k) {
    const w = [900, 1200, null, null][k];
    const z = { phase: 'flug', x: 0.42, alt: al(1200), gear: 0, schub: 0.7, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 12 }, label: 'hoehe = 1200', warn: '', ok: '' };
    if (w !== null) Object.assign(z, { soll: al(w), sollText: 'sollHoehe = ' + w });
    else z.sollText = '';
    return z;
  }
  SW.szene({
    welt: 'plane', thema: 'pseudo-vars',
    titel: 'Das Bordbuch',
    kurz: 'Im Bordbuch steht, was das Flugzeug gerade ist: Kennung, Höhe, Treibstoff. Jede Angabe ist eine **Variable** mit Namen und Wert. Die Starthöhe meldet der Tower per Eingabe, die Steigrate steht fest. Bei jeder Zuweisung wird der alte Wert überschrieben, die gestrichelte Linie zeigt, welcher.',
    pseudo: [
      'ALGORITHMUS Bordbuch',
      'kennung <- "D-NEON"',
      'STEIGRATE <- 300',
      'EINGABE hoehe',
      'treibstoff <- 2400',
      'hoehe <- hoehe + STEIGRATE',
      'treibstoff <- treibstoff - 150',
      'hoehe <- hoehe + STEIGRATE',
      'treibstoff <- treibstoff - 150',
      'AUSGABE kennung, "auf", hoehe, "m, Treibstoff:", treibstoff, "kg"',
      'ENDE'
    ].join('\n'),
    faelle: [{ name: 'Start auf 600 m', eingaben: ['600'] }, { name: 'Start auf 900 m', eingaben: ['900'] }],
    languages: {
      java: [
        'import java.util.Scanner;',
        '',
        'public class Bordbuch {  @1',
        '    public static void main(String[] args) {',
        '        String kennung = "D-NEON";  @2',
        '        final int STEIGRATE = 300;  @3',
        '        Scanner sc = new Scanner(System.in);',
        '        int hoehe = sc.nextInt();  @4',
        '        int treibstoff = 2400;  @5',
        '        hoehe = hoehe + STEIGRATE;  @6',
        '        treibstoff = treibstoff - 150;  @7',
        '        hoehe = hoehe + STEIGRATE;  @8',
        '        treibstoff = treibstoff - 150;  @9',
        '        System.out.println(kennung + " auf " + hoehe + " m, Treibstoff: " + treibstoff + " kg");  @10',
        '    }',
        '}  @11'
      ],
      python: [
        'kennung = "D-NEON"  @2',
        'STEIGRATE = 300  @3',
        'hoehe = int(input())  @4',
        'treibstoff = 2400  @5',
        'hoehe = hoehe + STEIGRATE  @6',
        'treibstoff = treibstoff - 150  @7',
        'hoehe = hoehe + STEIGRATE  @8',
        'treibstoff = treibstoff - 150  @9',
        'print(kennung, "auf", hoehe, "m, Treibstoff:", treibstoff, "kg")  @10'
      ]
    },
    bild(v, ev, i, all, x) { return x && x.wahl !== undefined ? kopieVorschau(x.wahl) : bordbuchBild(v, ev, i, all, x); },
    hud(v) { return [['kennung', zahlText(v.kennung)], ['hoehe', v.hoehe !== undefined ? v.hoehe + ' m' : '–'], ['treibstoff', v.treibstoff !== undefined ? v.treibstoff + ' kg' : '–']]; },
    metapher: 'Eine Variable ist eine **Zeile im Bordbuch**: links der Name, rechts der aktuelle Wert. Wer einen neuen Wert einträgt, streicht den alten durch. Nachlesen kann man ihn danach nicht mehr.',
    beruf: 'Variablen, Datentypen und Zuweisung sind die Grundlage jeder Prüfungsaufgabe. Du musst sagen können, welcher Wert nach einer Folge von Zuweisungen in einer Variable steht, und welchen Typ sie in Java hätte (`String`, `int`, `double`, `boolean`).',
    notizen: {
      1: { bild: 'Das Bordbuch wird aufgeschlagen.' },
      2: { bild: 'Die Kennung des Flugzeugs: ein Text.', beruf: 'Texte stehen in Anführungszeichen. In Java heißt der Typ `String`.' },
      3: { bild: 'Die Steigrate steht fest: 300 m pro Stufe.', beruf: 'Eine **Konstante** ändert sich nie. Großbuchstaben zeigen das an, Java sichert es mit `final` ab. Python kennt keine echte Konstante, nur die Schreibweise.' },
      4: { bild: 'Der Tower meldet die Starthöhe, das Flugzeug fliegt auf ihr.', beruf: '`EINGABE` liest einen Wert von außen. In Java mit `Scanner`, in Python mit `input()`, dort ist es erst Text und wird mit `int()` zur Zahl.' },
      5: { bild: 'Volle Tanks: 2400 kg.' },
      6: { bild: 'Steigen. Die Linie zeigt den alten Wert, der jetzt überschrieben ist.', beruf: 'Bei einer **Zuweisung** wird erst rechts gerechnet, mit dem alten Wert, dann landet das Ergebnis links. Darum ist `hoehe <- hoehe + STEIGRATE` kein Widerspruch.' },
      7: { bild: 'Der Steigflug kostet Treibstoff.' },
      8: { bild: 'Noch eine Stufe, wieder vom aktuellen Wert aus.' },
      9: { bild: 'Und wieder 150 kg weniger.' },
      10: { bild: 'Eintrag ins Bordbuch: Kennung, Höhe, Treibstoff.', beruf: 'In der Ausgabe stehen Variablen **ohne** Anführungszeichen. `"hoehe"` würde das Wort drucken, nicht den Wert.' },
      11: { bild: 'Fertig.' }
    },
    aufgaben: [
      {
        titel: 'Funkfrequenzen tauschen',
        text: 'Im Cockpit gibt es eine aktive und eine Standby-Frequenz. Ein Knopfdruck tauscht beide. Der Bordcomputer braucht dafür eine **Hilfsvariable**, sonst geht eine Frequenz verloren. Frequenzen stehen hier in kHz: 118500 ist 118,500 MHz. Ergänze die beiden Zuweisungen.',
        geruest: 'aktiv <- 118500\nstandby <- 121500\nhilf <- ...\naktiv <- ...\nstandby <- hilf\nAUSGABE "aktiv:", aktiv, "standby:", standby',
        vorschlaege: [
          ['aktiv', 'standby', '0'],
          ['standby', 'hilf', 'aktiv']
        ],
        faelle: [
          { name: 'Tower und Notfrequenz', aus: 'aktiv: 121500 standby: 118500' },
          { name: 'Anflug und Rollkontrolle', ersetze: [['118500', '119100']], aus: 'aktiv: 121500 standby: 119100' }
        ],
        loesung: 'aktiv <- 118500\nstandby <- 121500\nhilf <- aktiv\naktiv <- standby\nstandby <- hilf\nAUSGABE "aktiv:", aktiv, "standby:", standby',
        java: [
          'public class Funk {',
          '    public static void main(String[] args) {',
          '        int aktiv = 118500;',
          '        int standby = 121500;',
          '        int hilf = aktiv;',
          '        aktiv = standby;',
          '        standby = hilf;',
          '        System.out.println("aktiv: " + aktiv + " standby: " + standby);',
          '    }',
          '}'
        ],
        python: [
          'aktiv = 118500',
          'standby = 121500',
          'hilf = aktiv',
          'aktiv = standby',
          'standby = hilf',
          'print("aktiv:", aktiv, "standby:", standby)   # kurz: aktiv, standby = standby, aktiv'
        ],
        bild: funkBild,
        hud(v) { return [['aktiv', mhz(v.aktiv)], ['standby', mhz(v.standby)], ['hilf', mhz(v.hilf)]]; },
        tipp: 'Sichere zuerst den Wert, den du gleich überschreibst. Erst dann darf `aktiv` den neuen Wert bekommen.',
        erklaerung: '`hilf <- aktiv` rettet die alte aktive Frequenz, `aktiv <- standby` überschreibt sie, `standby <- hilf` holt sie zurück. Ohne Hilfsvariable stehen am Ende beide auf demselben Wert. Python kann es in einer Zeile: `aktiv, standby = standby, aktiv`.'
      },
      {
        titel: 'Tanken nach Plan',
        text: 'Wie viel Treibstoff braucht ein Flug? Pro Minute 40 kg, dazu eine feste Reserve von 600 kg. Die Flugzeit kommt per Eingabe. Ergänze die Rechnung und die Ausgabe. Achtung: Punkt vor Strich gilt auch hier. Geprüft wird mit 90 und mit 30 Minuten.',
        geruest: 'EINGABE flugzeit\nVERBRAUCH_PRO_MIN <- 40\nRESERVE <- 600\nbedarf <- ...\n...',
        vorschlaege: [
          ['flugzeit * VERBRAUCH_PRO_MIN + RESERVE', 'flugzeit + VERBRAUCH_PRO_MIN * RESERVE', '(flugzeit + RESERVE) * VERBRAUCH_PRO_MIN'],
          ['AUSGABE "Tanken:", bedarf, "kg"', 'AUSGABE "Tanken:", "bedarf", "kg"', 'AUSGABE "Tanken: bedarf kg"']
        ],
        faelle: [
          { name: '90 Minuten', eingaben: ['90'], aus: 'Tanken: 4200 kg' },
          { name: '30 Minuten', eingaben: ['30'], aus: 'Tanken: 1800 kg' }
        ],
        loesung: 'EINGABE flugzeit\nVERBRAUCH_PRO_MIN <- 40\nRESERVE <- 600\nbedarf <- flugzeit * VERBRAUCH_PRO_MIN + RESERVE\nAUSGABE "Tanken:", bedarf, "kg"',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Tanken {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int flugzeit = sc.nextInt();',
          '        final int VERBRAUCH_PRO_MIN = 40;',
          '        final int RESERVE = 600;',
          '        int bedarf = flugzeit * VERBRAUCH_PRO_MIN + RESERVE;',
          '        System.out.println("Tanken: " + bedarf + " kg");',
          '    }',
          '}'
        ],
        python: [
          'flugzeit = int(input())',
          'VERBRAUCH_PRO_MIN = 40',
          'RESERVE = 600',
          'bedarf = flugzeit * VERBRAUCH_PRO_MIN + RESERVE',
          'print("Tanken:", bedarf, "kg")'
        ],
        bild: tankBild,
        hud(v) { return [['flugzeit', v.flugzeit !== undefined ? v.flugzeit + ' min' : '–'], ['bedarf', v.bedarf !== undefined ? v.bedarf + ' kg' : '–']]; },
        tipp: 'Erst wird der Verbrauch für die Flugzeit gerechnet, dann kommt die Reserve dazu. `*` bindet stärker als `+`. Und eine Variable in Anführungszeichen ist nur noch ein Wort.',
        erklaerung: '`flugzeit * VERBRAUCH_PRO_MIN + RESERVE` rechnet zuerst 90 · 40 = 3600, dann + 600. Die Klammer-Variante addiert die Reserve zu den Minuten, das ergibt Unsinn. In der Ausgabe muss `bedarf` ohne Anführungszeichen stehen, sonst steht dort das Wort „bedarf“.'
      }
    ],
    falle: 'Eine Zuweisung kopiert den **Wert**, keine Verbindung. Wer `b <- a` schreibt und danach `a` ändert, ändert `b` nicht mit.',
    challenge: {
      typ: 'wahl',
      frage: 'Das Flugzeug fliegt auf 900 m. Der Bordcomputer führt aus:\n\n`hoehe <- 900`\n`sollHoehe <- hoehe`\n`hoehe <- hoehe + 300`\n`AUSGABE sollHoehe`\n\nWas wird ausgegeben? Beim Auswählen zeigt die Bühne die Sollhöhe so, wie die Antwort es behauptet.',
      optionen: [
        { t: '900', ok: true, warum: '`sollHoehe <- hoehe` kopiert den Wert, der in diesem Moment in `hoehe` steht: 900. Was danach mit `hoehe` passiert, ändert `sollHoehe` nicht.' },
        { t: '1200', warum: 'So wäre es, wenn `sollHoehe` an `hoehe` gekoppelt wäre. Eine Zuweisung kopiert aber nur den Wert.' },
        { t: 'hoehe', warum: 'Ausgegeben wird der Wert der Variable, nicht ihr Name. Und in `sollHoehe` steht eine Zahl.' },
        { t: 'Ein Fehler, weil sollHoehe vorher keinen Wert hatte', warum: '`sollHoehe` bekommt in Zeile 2 ihren ersten Wert. Eine Zuweisung legt die Variable an.' }
      ],
      erklaerung: 'Zuweisung heißt: Wert rechts ausrechnen, in das Fach links kopieren. Bei Zahlen und Texten entsteht keine Verbindung zwischen den Variablen.'
    }
  });

  /* ---------- Texte: der Funkspruch ---------- */
  // Jedes Zeichen der Kennung steht als Leuchtfeuer mit Platznummer rechts vor dem Flugzeug
  // Flugzeug bei x 0.3: Bildschirm 380 px, die Feuer stehen von 146 px an in 99-px-Abständen über der ganzen Bühne
  const FEUER_X = 0.21, FEUER_DX = 0.038, FEUER_ALT = 1650;
  function feuer(text, gruen, extra) {
    const w = [];
    if (typeof text !== 'string') return w;
    for (let k = 0; k < text.length; k++) w.push({ id: 'c' + k, x: FEUER_X + k * FEUER_DX, alt: al(FEUER_ALT), ok: gruen.includes(k), linie: false, name: '[' + k + '] ' + text[k] });
    if (extra) w.push(extra);
    return w;
  }
  function funkspruchBild(v, ev, i, all, x) {
    const neu = ev ? geaendertIn(all, i) : [], n = typeof v.kennung === 'string' ? v.kennung.length : 0;
    const z = { phase: 'flug', x: 0.3, alt: al(1100), gear: 0, schub: 0.7, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 12 }, warn: '', ok: '',
      wegpunkte: feuer(v.kennung, typeof v.kurz === 'string' ? [0, n - 2, n - 1] : []), label: neu.length ? neu.map((k) => k + ' = ' + zahlText(v[k])).join('  ') : '' };
    if (ev && ev.error) { z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
    if (ev && ev.end) { z.ok = 'FUNKSPRUCH: ' + v.spruch.toUpperCase(); z.label = ''; }
    return z;
  }
  function kennungBild(v, ev, i, all, x) {
    const aus = zeilenAus(ev), z = { phase: 'flug', x: 0.3, alt: al(1100), gear: 0, schub: 0.7, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 12 }, warn: '', ok: '',
      wegpunkte: feuer(v.kennung, []), label: aus.length ? aus[aus.length - 1].toUpperCase().replace(' IST ', ': ') : typeof v.kennung === 'string' ? 'LÄNGE ' + v.kennung.length : '' };
    endkontrolle(z, ev, x, 'KENNUNG RICHTIG GEPRÜFT');
    if (z.ok) z.label = '';
    return z;
  }
  function pisteBild(v, ev, i, all, x) {
    const z = { phase: 'landung', x: 0.45, alt: al(800), gear: 1, schub: 0.4, pitch: -4, skala: { max: MAX, einheit: 'm' }, wind: { dir: 190, kt: 14 }, warn: '', ok: '', // Gegenwind: In der Seitenansicht zeigt der Pfeil gegen die Flugrichtung
      label: typeof v.schild === 'string' ? 'PISTE ' + v.schild : typeof v.nummer === 'number' ? 'nummer = ' + v.nummer : typeof v.wind === 'number' ? 'WIND AUS ' + v.wind + '°' : '' };
    endkontrolle(z, ev, x, 'PISTE RICHTIG ANGESAGT');
    return z;
  }
  // Vorschau der Challenge: Welchen Platz die gewählte Antwort lesen würde
  function indexVorschau(k) {
    const z = { phase: 'flug', x: 0.3, alt: al(1100), gear: 0, schub: 0.7, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 12 }, warn: '', ok: '',
      wegpunkte: feuer('D-NEON', [[], [5], [0], []][k], k === 0 ? { id: 'c6', x: FEUER_X + 6 * FEUER_DX, alt: al(FEUER_ALT), ok: false, linie: false, name: '[6] ?' } : null),
      label: ['kennung[6] = ?', 'letzter = "N"', 'letzter = "D"', ''][k] };
    return z;
  }
  SW.szene({
    welt: 'plane', thema: 'pseudo-texte',
    titel: 'Der Funkspruch',
    kurz: 'Im Funk nennt der Tower nicht die ganze Kennung, sondern ein Kurzrufzeichen: erster Buchstabe und die letzten zwei. Aus `D-NEON` wird `D-ON`. Jedes Zeichen der Kennung steht als Leuchtfeuer am Himmel, mit seiner Platznummer davor. Der Bordcomputer greift über diese Nummer, den **Index**, auf einzelne Zeichen zu.',
    pseudo: [
      'ALGORITHMUS Funkspruch',
      'kennung <- "D-NEON"',
      'hoehe <- 1200',
      'n <- LÄNGE(kennung)',
      'kurz <- kennung[0] + "-" + kennung[n - 2] + kennung[n - 1]',
      'spruch <- kurz + ", steigen auf " + TEXT(hoehe) + " m"',
      'AUSGABE spruch',
      'AUSGABE LÄNGE(spruch), "Zeichen"',
      'ENDE'
    ].join('\n'),
    faelle: [{ name: 'D-NEON auf 1200 m' }, { name: 'D-ELUX auf 900 m', ersetze: [['"D-NEON"', '"D-ELUX"'], ['1200', '900']] }],
    languages: {
      java: [
        'public class Funkspruch {  @1',
        '    public static void main(String[] args) {',
        '        String kennung = "D-NEON";  @2',
        '        int hoehe = 1200;  @3',
        '        int n = kennung.length();  @4',
        '        String kurz = kennung.charAt(0) + "-" + kennung.charAt(n - 2) + kennung.charAt(n - 1);  @5',
        '        String spruch = kurz + ", steigen auf " + hoehe + " m";  @6',
        '        System.out.println(spruch);  @7',
        '        System.out.println(spruch.length() + " Zeichen");  @8',
        '    }',
        '}  @9'
      ],
      python: [
        'kennung = "D-NEON"  @2',
        'hoehe = 1200  @3',
        'n = len(kennung)  @4',
        'kurz = kennung[0] + "-" + kennung[n - 2] + kennung[n - 1]  @5',
        'spruch = kurz + ", steigen auf " + str(hoehe) + " m"  @6',
        'print(spruch)  @7',
        'print(len(spruch), "Zeichen")  @8'
      ]
    },
    bild(v, ev, i, all, x) { return x && x.wahl !== undefined ? indexVorschau(x.wahl) : funkspruchBild(v, ev, i, all, x); },
    hud(v) { return [['kennung', zahlText(v.kennung)], ['n', zahlText(v.n)], ['kurz', zahlText(v.kurz)]]; },
    metapher: 'Ein Text ist eine **Reihe von Leuchtfeuern**: Jedes trägt ein Zeichen und eine Platznummer. Gezählt wird ab 0. Das letzte Feuer hat darum die Nummer Länge minus eins.',
    beruf: 'Index, Länge und das Verketten von Texten kommen in fast jeder Programmieraufgabe vor: Kürzel bilden, Eingaben prüfen, Ausgaben zusammensetzen. Wichtig ist der Rand: Der letzte gültige Index ist immer `LÄNGE - 1`.',
    notizen: {
      1: { bild: 'Der Funkcomputer startet.' },
      2: { bild: 'Die Kennung erscheint als Reihe von Leuchtfeuern, jedes mit Platznummer.', beruf: 'Ein Text (**String**) ist eine Folge von Zeichen. Das erste Zeichen hat den Index 0.' },
      3: { bild: 'Die freigegebene Höhe ist eine Zahl, kein Text.' },
      4: { bild: 'Sechs Feuer, also sechs Zeichen.', beruf: '`LÄNGE` zählt die Zeichen. Java: `length()`, Python: `len()`. Die Plätze gehen von 0 bis 5.' },
      5: { bild: 'Erstes Feuer und die letzten zwei leuchten grün: Sie bilden das Kurzrufzeichen.', beruf: 'Die letzten Zeichen holt man über die Länge: `n - 1` ist der letzte Platz, `n - 2` der vorletzte. So passt es für jede Kennung. Python kann auch `kennung[-1]`. In Java liefert `charAt` ein einzelnes Zeichen (`char`); hier klappt das `+`, weil `"-"` ein Text ist.' },
      6: { bild: 'Der Funkspruch entsteht aus Texten und der umgewandelten Höhe.', beruf: '`TEXT(hoehe)` macht aus der Zahl 1200 den Text „1200“. Java wandelt beim `+` mit einem Text von selbst um, Python verlangt `str()`, sonst gibt es einen Fehler.' },
      7: { bild: 'Der Spruch geht raus.' },
      8: { bild: 'Wie lang ist der Funkspruch?', beruf: 'Auch Leerzeichen und Satzzeichen sind Zeichen und zählen mit.' },
      9: { bild: 'Fertig.' }
    },
    aufgaben: [
      {
        titel: 'Ist die Kennung deutsch?',
        text: 'Deutsche Flugzeuge tragen Kennungen wie `D-NEON`: vorn ein `D`, an zweiter Stelle ein Bindestrich, insgesamt sechs Zeichen. Jede Teilprüfung landet als WAHR oder FALSCH in einer eigenen Variable. Ergänze den Platz des Bindestrichs und die Längenprüfung. Geprüft wird auch mit `DX-NEO` und `D-NEONS`.',
        geruest: 'kennung <- "D-NEON"\nstrich <- kennung[...] = "-"\nsechs <- LÄNGE(kennung) ...\nWENN kennung[0] = "D" UND strich UND sechs DANN\n  AUSGABE kennung, "ist eine deutsche Kennung"\nSONST\n  AUSGABE kennung, "ist keine deutsche Kennung"\nENDE WENN',
        vorschlaege: [
          ['1', '2', '0'],
          ['= 6', '= 5', '> 6']
        ],
        faelle: [
          { name: 'D-NEON', aus: 'D-NEON ist eine deutsche Kennung' },
          { name: 'DX-NEO', ersetze: [['"D-NEON"', '"DX-NEO"']], aus: 'DX-NEO ist keine deutsche Kennung' },
          { name: 'D-NEONS', ersetze: [['"D-NEON"', '"D-NEONS"']], aus: 'D-NEONS ist keine deutsche Kennung' }
        ],
        loesung: 'kennung <- "D-NEON"\nstrich <- kennung[1] = "-"\nsechs <- LÄNGE(kennung) = 6\nWENN kennung[0] = "D" UND strich UND sechs DANN\n  AUSGABE kennung, "ist eine deutsche Kennung"\nSONST\n  AUSGABE kennung, "ist keine deutsche Kennung"\nENDE WENN',
        java: [
          'public class Kennung {',
          '    public static void main(String[] args) {',
          '        String kennung = "D-NEON";',
          '        boolean strich = kennung.charAt(1) == \'-\';',
          '        boolean sechs = kennung.length() == 6;',
          '        if (kennung.charAt(0) == \'D\' && strich && sechs) {',
          '            System.out.println(kennung + " ist eine deutsche Kennung");',
          '        } else {',
          '            System.out.println(kennung + " ist keine deutsche Kennung");',
          '        }',
          '    }',
          '}'
        ],
        python: [
          'kennung = "D-NEON"',
          'strich = kennung[1] == "-"',
          'sechs = len(kennung) == 6',
          'if kennung[0] == "D" and strich and sechs:',
          '    print(kennung, "ist eine deutsche Kennung")',
          'else:',
          '    print(kennung, "ist keine deutsche Kennung")'
        ],
        bild: kennungBild,
        hud(v) { return [['kennung', zahlText(v.kennung)], ['strich', v.strich === undefined ? '–' : v.strich ? 'WAHR' : 'FALSCH'], ['sechs', v.sechs === undefined ? '–' : v.sechs ? 'WAHR' : 'FALSCH']]; },
        tipp: 'Zähl die Leuchtfeuer ab 0: Auf welchem Platz steht der Bindestrich? Und `D-NEON` hat genau so viele Zeichen, wie die Regel verlangt.',
        erklaerung: 'Der Bindestrich steht an zweiter Stelle, also auf Index 1. `LÄNGE(kennung) = 6` lässt genau sechs Zeichen durch. Ein Vergleich liefert WAHR oder FALSCH, das kann man speichern und später in der Bedingung verwenden. `DX-NEO` scheitert am Bindestrich, `D-NEONS` an der Länge. In Java werden einzelne Zeichen mit `\'-\'` in einfachen Anführungszeichen verglichen.'
      },
      {
        titel: 'Das Pistenschild',
        text: 'Gelandet wird gegen den Wind. Die Piste heißt nach ihrer Richtung in Zehnergrad: Wind aus 270° heißt Piste `27`. Unter 10 bekommt die Nummer eine führende Null: Wind aus 90° heißt Piste `09`. Ergänze die Bedingung und den Text mit der Null. Geprüft wird mit 90°, 270° und 100°.',
        geruest: 'EINGABE wind\nnummer <- wind DIV 10\nWENN ... DANN\n  schild <- ...\nSONST\n  schild <- TEXT(nummer)\nENDE WENN\nAUSGABE "Landung auf Piste", schild',
        vorschlaege: [
          ['nummer < 10', 'nummer <= 10', 'nummer > 10'],
          ['"0" + TEXT(nummer)', 'TEXT(nummer) + "0"', 'TEXT(0 + nummer)']
        ],
        faelle: [
          { name: 'Wind aus 90°', eingaben: ['90'], aus: 'Landung auf Piste 09' },
          { name: 'Wind aus 270°', eingaben: ['270'], aus: 'Landung auf Piste 27' },
          { name: 'Wind aus 100°', eingaben: ['100'], aus: 'Landung auf Piste 10' }
        ],
        loesung: 'EINGABE wind\nnummer <- wind DIV 10\nWENN nummer < 10 DANN\n  schild <- "0" + TEXT(nummer)\nSONST\n  schild <- TEXT(nummer)\nENDE WENN\nAUSGABE "Landung auf Piste", schild',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Piste {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int wind = sc.nextInt();',
          '        int nummer = wind / 10;',
          '        String schild;',
          '        if (nummer < 10) {',
          '            schild = "0" + nummer;',
          '        } else {',
          '            schild = String.valueOf(nummer);',
          '        }',
          '        System.out.println("Landung auf Piste " + schild);   // kurz: String.format("%02d", nummer)',
          '    }',
          '}'
        ],
        python: [
          'wind = int(input())',
          'nummer = wind // 10',
          'if nummer < 10:',
          '    schild = "0" + str(nummer)',
          'else:',
          '    schild = str(nummer)',
          'print("Landung auf Piste", schild)   # kurz: str(nummer).zfill(2)'
        ],
        bild: pisteBild,
        hud(v) { return [['wind', v.wind !== undefined ? v.wind + '°' : '–'], ['nummer', zahlText(v.nummer)], ['schild', zahlText(v.schild)]]; },
        tipp: 'Welche Nummern sind einstellig? Und die Null gehört **vor** die Ziffer. Die Zahl muss erst Text werden, damit `+` aneinanderhängt statt rechnet.',
        erklaerung: '`nummer < 10` trifft genau die einstelligen Nummern 1 bis 9. Mit `<= 10` bekäme Piste 10 ein „010“. `"0" + TEXT(nummer)` hängt die Null vorn an. `TEXT(nummer) + "0"` macht aus 9 eine 90, und `TEXT(0 + nummer)` rechnet erst 0 + 9 = 9, die Null ist weg. Das Schild ist ein Text, keine Zahl: Als Zahl gäbe es keine führende Null.'
      }
    ],
    falle: 'Der letzte Platz eines Textes hat den Index `LÄNGE - 1`, nicht `LÄNGE`. Und in Java ist `\'D\' + \'-\'` kein Text, sondern die Summe zweier Zeichencodes: 68 + 45 = 113.',
    challenge: {
      typ: 'wahl',
      frage: 'Ein Kollege will den letzten Buchstaben der Kennung `D-NEON` und schreibt:\n\n`letzter <- kennung[LÄNGE(kennung)]`\n\nWas passiert? Beim Auswählen zeigt die Bühne, welches Leuchtfeuer die Antwort meint.',
      optionen: [
        { t: 'Laufzeitfehler: Index 6 gibt es nicht, die Plätze gehen von 0 bis 5', ok: true, warum: '`LÄNGE(kennung)` ist 6. Weil ab 0 gezählt wird, ist 5 der letzte Platz. Der Zugriff auf Platz 6 bricht beim Ausführen ab.' },
        { t: '"N", der letzte Buchstabe', warum: 'Das wäre `kennung[LÄNGE(kennung) - 1]`. Ohne `- 1` zeigt der Index ein Feuer hinter das Ende.' },
        { t: '"D", die Zählung fängt hinten wieder vorne an', warum: 'Texte sind kein Ring. Ein Index hinter dem Ende springt nicht zurück, er ist ungültig.' },
        { t: 'Syntaxfehler: In eckigen Klammern darf keine Funktion stehen', warum: 'Im Index darf jeder Ausdruck stehen, der eine ganze Zahl ergibt. Die Zeile ist korrekt geschrieben, der Fehler zeigt sich erst beim Ausführen.' }
      ],
      erklaerung: 'Bei n Zeichen gehen die Plätze von 0 bis n - 1. Ein Index von n ist der klassische Off-by-one-Fehler: Er fällt nicht beim Schreiben auf, sondern erst, wenn der Ablauf an dieser Stelle ankommt.'
    }
  });

  /* ---------- Standardalgorithmen: Suchen ---------- */
  // Eine Liste als Reihe schwebender Marken über der Bühne; zustand(k) liefert { ok, aus }
  function reihe(werte, zustand, dx) {
    if (!Array.isArray(werte)) return [];
    return werte.map((w, k) => Object.assign({ id: 'r' + k, x: FEUER_X + k * dx, alt: al(FEUER_ALT), linie: false, name: '[' + k + '] ' + w }, zustand(k)));
  }
  const imBereich = (v, k) => typeof v.links === 'number' && typeof v.rechts === 'number' ? k >= v.links && k <= v.rechts : true;
  // Beispiel: Die sortierten Flughöhen liegen als Bänder übereinander; grau ist ausgeschlossen, die Linie zeigt die Mitte
  function hoehenSucheBild(v, ev, i, all, x) {
    const h = Array.isArray(v.hoehen) ? v.hoehen : [], fund = typeof v.gefunden === 'number' && v.gefunden >= 0, ende = ev && ev.end;
    const z = { phase: 'start', x: 0.2, alt: 0, gear: 1, schub: 0.3, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 200, kt: 8 }, warn: '', ok: '',
      korridore: h.map((m, k) => ({ id: 'h' + k, von: al(m - 40), bis: al(m + 40), frei: true, aus: !(fund && k === v.gefunden) && !imBereich(v, k), label: '[' + k + '] ' + m + ' M' + (k === v.mitte && !ende ? '  ◄ mitte' : '') })),
      label: typeof v.gesucht === 'number' ? 'GESUCHT ' + v.gesucht + ' M' : '' };
    if (typeof v.mitte === 'number' && !ende && h[v.mitte] !== undefined) Object.assign(z, { soll: al(h[v.mitte]), sollText: '' }); // die Mitte steht an der Bandbeschriftung, eine zweite Plakette würde sich mit den Nachbarn drängen
    if (ev && ev.error) { z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
    if (ende && fund) Object.assign(z, { phase: 'flug', x: 0.34, alt: al(v.gesucht), gear: 0, schub: 1, pitch: 8, label: '', ok: 'FREIGABE: ' + v.gesucht + ' M IST PLATZ ' + v.gefunden });
    else if (ende) Object.assign(z, { label: '', ok: 'SUCHE ENDET: ' + v.gesucht + ' M STEHT NICHT IN DER LISTE' });
    return z;
  }
  // Aufgabe 1: Rufzeichen im Luftraum, der Reihe nach verglichen
  function rufSucheBild(v, ev, i, all, x) {
    const n = typeof v.i === 'number' ? v.i : -1;
    const z = { phase: 'flug', x: 0.3, alt: al(1100), gear: 0, schub: 0.7, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 12 }, warn: '', ok: '',
      wegpunkte: reihe(v.flieger, (k) => ({ ok: k === v.platz, aus: k < n && k !== v.platz }), 0.06),
      // Nach dem Treffer kündigt das Schild keinen weiteren Vergleich an: Die Schleife bricht ab, bevor der nächste Platz drankommt
      label: typeof v.platz === 'number' && v.platz >= 0 ? 'GEFUNDEN AUF PLATZ ' + v.platz : Array.isArray(v.flieger) && n >= 0 && n < v.flieger.length && !(ev && ev.end) ? 'VERGLEICH ' + (n + 1) + ': ' + v.flieger[n] : typeof v.gesucht === 'string' ? 'GESUCHT ' + v.gesucht : '' };
    endkontrolle(z, ev, x, 'GEFUNDEN UND RECHTZEITIG AUFGEHÖRT');
    if (z.ok) z.label = '';
    return z;
  }
  // Aufgabe 2: Kilometermarken der Route, binär gesucht
  function markenSucheBild(v, ev, i, all, x) {
    const fund = typeof v.gefunden === 'number' && v.gefunden >= 0, m = v.wegmarken;
    const z = { phase: 'flug', x: 0.3, alt: al(1100), gear: 0, schub: 0.7, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 12 }, warn: '', ok: '',
      wegpunkte: reihe(m, (k) => ({ ok: fund && k === v.gefunden, aus: !(fund && k === v.gefunden) && !imBereich(v, k) }), FEUER_DX),
      label: typeof v.mitte === 'number' && Array.isArray(m) && !(ev && ev.end) ? 'mitte = ' + v.mitte + ': ' + m[v.mitte] + ' KM' : typeof v.gesucht === 'number' ? 'GESUCHT KM ' + v.gesucht : '' };
    endkontrolle(z, ev, x, 'BINÄR GESUCHT, BEIDE RÄNDER STIMMEN');
    if (z.ok) z.label = '';
    return z;
  }
  // Vorschau der Challenge: Bänder, die nach so vielen Halbierungen übrig wären
  function halbierVorschau(k) {
    const z = { phase: 'flug', x: 0.3, alt: al(1100), gear: 0, schub: 0.7, pitch: 0, skala: { max: MAX, einheit: 'm' }, wind: { dir: 20, kt: 12 }, warn: '', ok: '',
      label: ['BIS ZU 10 VERGLEICHE', 'BIS ZU 500 VERGLEICHE', 'BIS ZU 1000 VERGLEICHE', 'BIS ZU 100 VERGLEICHE'][k] };
    return z;
  }
  SW.szene({
    welt: 'plane', thema: 'pseudo-algos',
    titel: 'Die freie Flughöhe',
    kurz: 'Der Tower vergibt heute nur bestimmte Flughöhen, sortiert von unten nach oben. Der Pilot meldet seine Wunschhöhe. Statt jede Höhe einzeln zu prüfen, schaut der Bordcomputer in die **Mitte** des Suchbereichs und streicht die Hälfte, in der die Höhe nicht liegen kann. Das ist die **binäre Suche**.',
    pseudo: [
      'ALGORITHMUS FlughoeheSuchen',
      'hoehen <- [400, 700, 1000, 1300, 1600, 1900]',
      'EINGABE gesucht',
      'links <- 0',
      'rechts <- LÄNGE(hoehen) - 1',
      'gefunden <- -1',
      'SOLANGE links <= rechts UND gefunden = -1',
      '  mitte <- (links + rechts) DIV 2',
      '  WENN hoehen[mitte] = gesucht DANN',
      '    gefunden <- mitte',
      '  SONST WENN hoehen[mitte] < gesucht DANN',
      '    links <- mitte + 1',
      '  SONST',
      '    rechts <- mitte - 1',
      '  ENDE WENN',
      'ENDE SOLANGE',
      'WENN gefunden = -1 DANN',
      '  AUSGABE gesucht, "m wird heute nicht vergeben"',
      'SONST',
      '  AUSGABE gesucht, "m ist Platz", gefunden, "der Liste"',
      'ENDE WENN',
      'ENDE'
    ].join('\n'),
    faelle: [{ name: 'Wunsch 1600 m', eingaben: ['1600'] }, { name: 'Wunsch 1100 m', eingaben: ['1100'] }],
    languages: {
      java: [
        'import java.util.Scanner;',
        '',
        'public class FlughoeheSuchen {  @1',
        '    public static void main(String[] args) {',
        '        int[] hoehen = {400, 700, 1000, 1300, 1600, 1900};  @2',
        '        Scanner sc = new Scanner(System.in);',
        '        int gesucht = sc.nextInt();  @3',
        '        int links = 0;  @4',
        '        int rechts = hoehen.length - 1;  @5',
        '        int gefunden = -1;  @6',
        '        while (links <= rechts && gefunden == -1) {  @7',
        '            int mitte = (links + rechts) / 2;  @8',
        '            if (hoehen[mitte] == gesucht) {  @9',
        '                gefunden = mitte;  @10',
        '            } else if (hoehen[mitte] < gesucht) {  @11',
        '                links = mitte + 1;  @12',
        '            } else {  @13',
        '                rechts = mitte - 1;  @14',
        '            }  @15',
        '        }  @16',
        '        if (gefunden == -1) {  @17',
        '            System.out.println(gesucht + " m wird heute nicht vergeben");  @18',
        '        } else {  @19',
        '            System.out.println(gesucht + " m ist Platz " + gefunden + " der Liste");  @20',
        '        }  @21',
        '    }',
        '}  @22'
      ],
      python: [
        'hoehen = [400, 700, 1000, 1300, 1600, 1900]  @2',
        'gesucht = int(input())  @3',
        'links = 0  @4',
        'rechts = len(hoehen) - 1  @5',
        'gefunden = -1  @6',
        'while links <= rechts and gefunden == -1:  @7',
        '    mitte = (links + rechts) // 2  @8',
        '    if hoehen[mitte] == gesucht:  @9',
        '        gefunden = mitte  @10',
        '    elif hoehen[mitte] < gesucht:  @11',
        '        links = mitte + 1  @12',
        '    else:  @13',
        '        rechts = mitte - 1  @14',
        'if gefunden == -1:  @17',
        '    print(gesucht, "m wird heute nicht vergeben")  @18',
        'else:  @19',
        '    print(gesucht, "m ist Platz", gefunden, "der Liste")  @20'
      ]
    },
    bild(v, ev, i, all, x) { return x && x.wahl !== undefined ? halbierVorschau(x.wahl) : hoehenSucheBild(v, ev, i, all, x); },
    hud(v) { return [['links', zahlText(v.links)], ['rechts', zahlText(v.rechts)], ['mitte', zahlText(v.mitte)]]; },
    metapher: 'Wie beim Suchen im Telefonbuch: Man schlägt in der Mitte auf, sieht, ob der Name davor oder dahinter kommt, und vergisst die andere Hälfte. Das klappt nur, weil das Buch **sortiert** ist.',
    beruf: 'Lineare und binäre Suche gehören zu den Standardalgorithmen, die du in der Prüfung lesen, ergänzen und vergleichen können musst. Die binäre Suche braucht eine sortierte Liste und halbiert den Suchbereich mit jedem Vergleich.',
    notizen: {
      1: { bild: 'Das Flugzeug wartet auf der Startbahn auf seine Freigabe.' },
      2: { bild: 'Sechs vergebene Höhen, als Bänder von unten nach oben.', beruf: 'Die Liste ist **aufsteigend sortiert**. Ohne Sortierung funktioniert die binäre Suche nicht.' },
      3: { bild: 'Der Pilot meldet seine Wunschhöhe.' },
      4: { bild: 'Der Suchbereich beginnt ganz unten …' },
      5: { bild: '… und endet ganz oben. Alle Bänder sind noch im Rennen.', beruf: 'Der letzte gültige Index ist `LÄNGE - 1`.' },
      6: { bild: 'Noch nichts gefunden.', beruf: '`-1` ist ein Platz, den es nicht gibt. Er bedeutet „nicht gefunden“, ein übliches Signal.' },
      7: { bild: 'Gibt es noch Bänder im Bereich, und ist die Höhe noch nicht gefunden?', beruf: 'Zwei Abbruchgründe: gefunden, oder der Bereich ist leer, weil `links` an `rechts` vorbeigezogen ist.' },
      8: { bild: 'Die magentafarbene Linie zeigt das Band in der Mitte.', beruf: '`DIV` teilt ganzzahlig, damit `mitte` ein gültiger Index ist. Java rechnet mit `/` bei zwei `int` von selbst ganzzahlig, Python braucht `//`.' },
      9: { bild: 'Ist es genau die gesuchte Höhe?' },
      10: { bild: 'Treffer: Der Platz wird gemerkt.' },
      11: { bild: 'Liegt die Mitte unter der Wunschhöhe?' },
      12: { bild: 'Dann kann die Höhe nur darüber liegen: Die untere Hälfte wird grau.', beruf: '`mitte + 1`, nicht `mitte`: Die Mitte ist schon geprüft. Ohne `+ 1` kann die Suche auf der Stelle treten.' },
      13: { bild: 'Sonst liegt die Mitte darüber:' },
      14: { bild: 'Die obere Hälfte wird grau.' },
      15: { bild: 'Ende der Entscheidung.' },
      16: { bild: 'Nächste Runde mit dem halben Bereich.' },
      17: { bild: 'Ist der Platz noch -1?' },
      18: { bild: 'Die Höhe steht nicht in der Liste.' },
      19: { bild: 'Sonst:' },
      20: { bild: 'Freigabe, das Flugzeug startet auf die gefundene Höhe.' },
      21: { bild: 'Ende der Auswertung.' },
      22: { bild: 'Fertig.' }
    },
    aufgaben: [
      {
        titel: 'Wer ist im Luftraum?',
        text: 'Die Liste der Flugzeuge im Luftraum ist **nicht** sortiert, also wird der Reihe nach verglichen: die **lineare Suche**. Sobald das Rufzeichen gefunden ist, soll die Suche aufhören. Ergänze die Laufbedingung und den Wert, der gemerkt wird. Geprüft wird mit `D-NEON`, `D-ZULU` (nicht da) und `D-ELUX`.',
        geruest: 'flieger <- ["D-ELUX", "D-ABBA", "D-NEON", "D-KILO"]\nEINGABE gesucht\nplatz <- -1\ni <- 0\nSOLANGE i < LÄNGE(flieger) UND ...\n  WENN flieger[i] = gesucht DANN\n    platz <- ...\n  ENDE WENN\n  i <- i + 1\nENDE SOLANGE\nAUSGABE gesucht, "auf Platz", platz, "nach", i, "Vergleichen"',
        vorschlaege: [
          ['platz = -1', 'platz != -1', 'i = platz'],
          ['i', 'i + 1', 'gesucht']
        ],
        faelle: [
          { name: 'D-NEON', eingaben: ['D-NEON'], aus: 'D-NEON auf Platz 2 nach 3 Vergleichen' },
          { name: 'D-ZULU', eingaben: ['D-ZULU'], aus: 'D-ZULU auf Platz -1 nach 4 Vergleichen' },
          { name: 'D-ELUX', eingaben: ['D-ELUX'], aus: 'D-ELUX auf Platz 0 nach 1 Vergleichen' }
        ],
        loesung: 'flieger <- ["D-ELUX", "D-ABBA", "D-NEON", "D-KILO"]\nEINGABE gesucht\nplatz <- -1\ni <- 0\nSOLANGE i < LÄNGE(flieger) UND platz = -1\n  WENN flieger[i] = gesucht DANN\n    platz <- i\n  ENDE WENN\n  i <- i + 1\nENDE SOLANGE\nAUSGABE gesucht, "auf Platz", platz, "nach", i, "Vergleichen"',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Luftraum {',
          '    public static void main(String[] args) {',
          '        String[] flieger = {"D-ELUX", "D-ABBA", "D-NEON", "D-KILO"};',
          '        Scanner sc = new Scanner(System.in);',
          '        String gesucht = sc.next();',
          '        int platz = -1;',
          '        int i = 0;',
          '        while (i < flieger.length && platz == -1) {',
          '            if (flieger[i].equals(gesucht)) {',
          '                platz = i;',
          '            }',
          '            i = i + 1;',
          '        }',
          '        System.out.println(gesucht + " auf Platz " + platz + " nach " + i + " Vergleichen");',
          '    }',
          '}'
        ],
        python: [
          'flieger = ["D-ELUX", "D-ABBA", "D-NEON", "D-KILO"]',
          'gesucht = input()',
          'platz = -1',
          'i = 0',
          'while i < len(flieger) and platz == -1:',
          '    if flieger[i] == gesucht:',
          '        platz = i',
          '    i = i + 1',
          'print(gesucht, "auf Platz", platz, "nach", i, "Vergleichen")'
        ],
        bild: rufSucheBild,
        hud(v) { return [['i', zahlText(v.i)], ['platz', zahlText(v.platz)], ['gesucht', zahlText(v.gesucht)]]; },
        tipp: 'Die Schleife soll weiterlaufen, solange noch **nichts** gefunden ist. Und gemerkt wird der Platz, an dem das Rufzeichen steht, nicht das Rufzeichen selbst.',
        erklaerung: '`platz = -1` heißt „noch nicht gefunden“. Sobald `platz <- i` greift, ist die Bedingung FALSCH und die Suche hört auf: Bei `D-NEON` nach 3 statt 4 Vergleichen. `i + 1` wäre schon der nächste Platz. Java vergleicht Texte mit `equals`, nicht mit `==`. Bei einer unsortierten Liste bleibt nur die lineare Suche: im schlimmsten Fall ein Vergleich pro Eintrag.'
      },
      {
        titel: 'Die Kilometermarke',
        text: 'Entlang der Route stehen Funkfeuer an sortierten Kilometermarken. Gesucht wird die Marke bei einem bestimmten Kilometer, binär. Ergänze, wie sich die Grenzen verschieben. Geprüft wird mit Kilometer 700, mit 600 (keine Marke) und mit beiden Rändern, 120 und 950.',
        geruest: 'wegmarken <- [120, 260, 410, 530, 700, 880, 950]\nEINGABE gesucht\nlinks <- 0\nrechts <- LÄNGE(wegmarken) - 1\ngefunden <- -1\nSOLANGE links <= rechts UND gefunden = -1\n  mitte <- (links + rechts) DIV 2\n  WENN wegmarken[mitte] = gesucht DANN\n    gefunden <- mitte\n  SONST WENN wegmarken[mitte] < gesucht DANN\n    links <- ...\n  SONST\n    rechts <- ...\n  ENDE WENN\nENDE SOLANGE\nAUSGABE "Kilometer", gesucht, "Platz", gefunden',
        vorschlaege: [
          ['mitte + 1', 'mitte', 'mitte - 1'],
          ['mitte - 1', 'mitte', 'mitte + 1']
        ],
        faelle: [
          { name: 'Kilometer 700', eingaben: ['700'], aus: 'Kilometer 700 Platz 4' },
          { name: 'Kilometer 600', eingaben: ['600'], aus: 'Kilometer 600 Platz -1' },
          { name: 'Rand unten: 120', eingaben: ['120'], aus: 'Kilometer 120 Platz 0' },
          { name: 'Rand oben: 950', eingaben: ['950'], aus: 'Kilometer 950 Platz 6' }
        ],
        loesung: 'wegmarken <- [120, 260, 410, 530, 700, 880, 950]\nEINGABE gesucht\nlinks <- 0\nrechts <- LÄNGE(wegmarken) - 1\ngefunden <- -1\nSOLANGE links <= rechts UND gefunden = -1\n  mitte <- (links + rechts) DIV 2\n  WENN wegmarken[mitte] = gesucht DANN\n    gefunden <- mitte\n  SONST WENN wegmarken[mitte] < gesucht DANN\n    links <- mitte + 1\n  SONST\n    rechts <- mitte - 1\n  ENDE WENN\nENDE SOLANGE\nAUSGABE "Kilometer", gesucht, "Platz", gefunden',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Wegmarke {',
          '    public static void main(String[] args) {',
          '        int[] wegmarken = {120, 260, 410, 530, 700, 880, 950};',
          '        Scanner sc = new Scanner(System.in);',
          '        int gesucht = sc.nextInt();',
          '        int links = 0;',
          '        int rechts = wegmarken.length - 1;',
          '        int gefunden = -1;',
          '        while (links <= rechts && gefunden == -1) {',
          '            int mitte = (links + rechts) / 2;',
          '            if (wegmarken[mitte] == gesucht) {',
          '                gefunden = mitte;',
          '            } else if (wegmarken[mitte] < gesucht) {',
          '                links = mitte + 1;',
          '            } else {',
          '                rechts = mitte - 1;',
          '            }',
          '        }',
          '        System.out.println("Kilometer " + gesucht + " Platz " + gefunden);',
          '    }',
          '}'
        ],
        python: [
          'wegmarken = [120, 260, 410, 530, 700, 880, 950]',
          'gesucht = int(input())',
          'links = 0',
          'rechts = len(wegmarken) - 1',
          'gefunden = -1',
          'while links <= rechts and gefunden == -1:',
          '    mitte = (links + rechts) // 2',
          '    if wegmarken[mitte] == gesucht:',
          '        gefunden = mitte',
          '    elif wegmarken[mitte] < gesucht:',
          '        links = mitte + 1',
          '    else:',
          '        rechts = mitte - 1',
          'print("Kilometer", gesucht, "Platz", gefunden)'
        ],
        bild: markenSucheBild,
        hud(v) { return [['links', zahlText(v.links)], ['rechts', zahlText(v.rechts)], ['mitte', zahlText(v.mitte)]]; },
        tipp: 'Die Mitte ist schon verglichen und war es nicht. Sie gehört also nicht mehr in den Suchbereich, auf keiner Seite.',
        erklaerung: '`links <- mitte + 1` und `rechts <- mitte - 1` schließen die geprüfte Mitte aus. Wer nur `mitte` setzt, bleibt am Rand hängen: Bei Kilometer 950 stehen `links` und `rechts` irgendwann auf 5 und 6, die Mitte bleibt 5, und die Schleife läuft endlos. Darum prüft man binäre Suchen immer auch an beiden Rändern.'
      }
    ],
    falle: 'Binäre Suche auf einer unsortierten Liste liefert keine Fehlermeldung, sondern stillschweigend falsche Ergebnisse: Sie streicht die Hälfte, in der der Wert in Wahrheit steht.',
    challenge: {
      typ: 'wahl',
      frage: 'Der Tower hat 1000 sortierte Flughöhen in seiner Liste. Wie viele Vergleiche braucht die binäre Suche **höchstens**, bis sie weiß, ob eine Höhe dabei ist? Beim Auswählen zeigt die Bühne die behauptete Zahl.',
      optionen: [
        { t: '10', ok: true, warum: 'Jeder Vergleich halbiert den Bereich. Vor den Vergleichen sind höchstens 1000, 500, 250, 125, 62, 31, 15, 7, 3 und 1 Einträge übrig: Der zehnte Vergleich prüft den letzten. Kurz: 2 hoch 10 ist 1024, das reicht für 1000.' },
        { t: '500', warum: 'Die Hälfte der Liste wäre der Durchschnitt der **linearen** Suche. Die binäre halbiert bei jedem Vergleich.' },
        { t: '1000', warum: 'So viele braucht die **lineare** Suche im schlimmsten Fall, einen pro Eintrag.' },
        { t: '100', warum: 'Ein Zehntel der Liste hat mit dem Halbieren nichts zu tun. Zähl mit: 1000, 500, 250 … wie oft kann man halbieren, bis 1 übrig ist?' }
      ],
      erklaerung: 'Die lineare Suche wächst mit der Länge der Liste, die binäre nur mit dem Logarithmus. Bei einer Million Einträgen sind es rund 20 statt einer Million Vergleiche. Der Preis: Die Liste muss sortiert sein.'
    }
  });

  /* ---------- Von Pseudocode zu Java und Python: Anflugansagen abwärts gezählt ---------- */
  // Höhen, die die Schleife bisher angesagt hat, in der Reihenfolge ihres Auftretens (auch bei falschen Grenzen: steigt dann statt zu sinken)
  function schleifenWerte(all, name) { const w = []; for (const e of all) { const v = SW.varsVon(e)[name]; if (typeof v === 'number' && w[w.length - 1] !== v) w.push(v); } return w; }
  const SPR_X = (k, n) => 0.5 + 0.3 * (n > 1 ? k / (n - 1) : 0);
  function ansageBild(v, ev, i, all, x, opt) {
    const o = opt || {}, werte = o.werte || schleifenWerte(all, 'hoehe'), n = Math.max(werte.length, 2);
    const bis = o.werte ? werte.length - 1 : Math.max(-1, werte.indexOf(v.hoehe));
    const hoehe = bis >= 0 ? werte[bis] : werte.length ? werte[0] : 1000;
    const aus = o.werte ? [] : zeilenAus(ev), letzte = aus.length ? aus[aus.length - 1] : '';
    const vor = bis > 0 ? werte[bis - 1] : undefined, fw = o.werte ? hoehe <= 500 : !!v.fahrwerk;
    const z = {
      phase: hoehe <= 0 ? 'landung' : hoehe <= 500 ? 'landung' : 'flug', skala: { max: MAX, einheit: 'm' }, wind: { dir: 175, kt: 8 },
      x: bis >= 0 ? SPR_X(bis, n) : 0.46, alt: al(Math.max(0, hoehe)), gear: fw ? 1 : 0,
      pitch: vor === undefined ? 0 : hoehe < vor ? -6 : hoehe > vor ? 9 : 0, schub: hoehe <= 0 ? 0.15 : 0.45,
      wegpunkte: werte.map((h, k) => ({ id: 'h' + k, x: SPR_X(k, n), alt: al(Math.max(0, h)), name: k === bis ? '' : h + ' M', ok: k <= bis, linie: true })), // die aktuelle Höhe steht schon im Schild über dem Flugzeug,
      label: o.label !== undefined ? o.label : letzte ? kurz(letzte) : '', warn: '', ok: ''
    };
    if (!o.werte && ev && ev.end && !x.versuch && hoehe <= 0) z.ok = 'GELANDET: ' + aus.length + ' ANSAGEN';
    if (!o.werte) endkontrolle(z, ev, x);
    return z;
  }
  // Vorschau der Challenge: welche Höhen die gewählte range-Zeile ansagen würde
  const RANGE = [[1000, 750, 500, 250, 0], [1000, 750, 500, 250], [0, 250, 500, 750], []];
  SW.szene({
    welt: 'plane', thema: 'pseudo-sprachen',
    titel: 'Anflugansagen in drei Sprachen',
    kurz: 'Im Landeanflug sagt der Copilot alle 250 m die Höhe an. Der Ablauf zählt **abwärts**, entscheidet mit **SONST WENN** und prüft mit **NICHT**, ob das Fahrwerk schon draußen ist. Rechts stehen dieselben Zeilen in Java und Python, und genau dort lauern die Übersetzungsfallen.',
    pseudo: [
      'ALGORITHMUS Anflugansagen',
      'fahrwerk <- FALSCH',
      'FÜR hoehe VON 1000 BIS 0 SCHRITT -250',
      '  WENN hoehe <= 500 UND NICHT fahrwerk DANN',
      '    fahrwerk <- WAHR',
      '    AUSGABE "Fahrwerk ausgefahren"',
      '  ENDE WENN',
      '  WENN hoehe > 500 DANN',
      '    AUSGABE hoehe, "m Anflug"',
      '  SONST WENN hoehe > 0 DANN',
      '    AUSGABE hoehe, "m Endanflug"',
      '  SONST',
      '    AUSGABE "Aufgesetzt"',
      '  ENDE WENN',
      'ENDE FÜR',
      'ENDE'
    ].join('\n'),
    faelle: [
      { name: 'in Stufen von 250 m' },
      { name: 'in Stufen von 500 m', ersetze: [['250', '500']] }
    ],
    languages: {
      java: [
        'public class Anflugansagen {  @1',
        '    public static void main(String[] args) {',
        '        boolean fahrwerk = false;  @2',
        '        for (int hoehe = 1000; hoehe >= 0; hoehe -= 250) {  @3,15',
        '            if (hoehe <= 500 && !fahrwerk) {  @4',
        '                fahrwerk = true;  @5',
        '                System.out.println("Fahrwerk ausgefahren");  @6',
        '            }  @7',
        '            if (hoehe > 500) {  @8',
        '                System.out.println(hoehe + " m Anflug");  @9',
        '            } else if (hoehe > 0) {  @10',
        '                System.out.println(hoehe + " m Endanflug");  @11',
        '            } else {  @12',
        '                System.out.println("Aufgesetzt");  @13',
        '            }  @14',
        '        }  @15',
        '    }',
        '}  @16'
      ],
      python: [
        'fahrwerk = False  @2',
        'for hoehe in range(1000, -1, -250):  @3,15',
        '    if hoehe <= 500 and not fahrwerk:  @4',
        '        fahrwerk = True  @5',
        '        print("Fahrwerk ausgefahren")  @6',
        '    if hoehe > 500:  @8',
        '        print(hoehe, "m Anflug")  @9',
        '    elif hoehe > 0:  @10',
        '        print(hoehe, "m Endanflug")  @11',
        '    else:  @12',
        '        print("Aufgesetzt")  @13'
      ]
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) {
        const w = RANGE[x.wahl];
        return w.length ? ansageBild(v, ev, i, all, x, { werte: w, label: 'LETZTE ANSAGE: ' + w[w.length - 1] + ' M' }) : ansageBild(v, ev, i, all, x, { werte: [1000], label: 'KEINE EINZIGE ANSAGE' });
      }
      return ansageBild(v, ev, i, all, x);
    },
    hud(v, ev, x) {
      if (x && x.wahl !== undefined) { const w = RANGE[x.wahl]; return [['Ansagen', String(w.length)], ['Höhen', w.length ? w.join(', ') : 'keine']]; }
      return [['Höhe', v.hoehe !== undefined ? v.hoehe + ' m' : '–'], ['Fahrwerk', v.fahrwerk === undefined ? '–' : v.fahrwerk ? 'draußen' : 'eingefahren'], ['Java', v.fahrwerk === undefined ? '–' : 'fahrwerk = ' + v.fahrwerk], ['Python', v.fahrwerk === undefined ? '–' : 'fahrwerk = ' + (v.fahrwerk ? 'True' : 'False')]];
    },
    metapher: 'Der Pseudocode ist die **Checkliste im Cockpit**: Jeder Pilot versteht sie, egal welche Maschine er fliegt. Java und Python sind zwei Flugzeugtypen. Die Handgriffe sind dieselben, nur die Schalter heißen anders und sitzen an anderer Stelle.',
    beruf: 'In der Prüfung übersetzt du einzelne Zeilen in beide Richtungen. Hier stehen die Stellen, an denen man sich am häufigsten verschreibt: abwärts zählen (`SCHRITT -250`, Java `hoehe -= 250`, Python `range(1000, -1, -250)`), `SONST WENN` (Java `else if`, Python `elif`) und `NICHT` (Java `!`, Python `not`).',
    notizen: {
      1: { bild: 'Die Checkliste für den Anflug wird aufgeschlagen.', beruf: 'Java braucht eine Klasse mit `main`, Python beginnt direkt mit der ersten Anweisung. `ALGORITHMUS` und `ENDE` haben in Python kein Gegenstück.' },
      2: { bild: 'Das Fahrwerk ist noch eingefahren.', beruf: '`FALSCH` heißt in Java `false`, in Python `False` mit großem F. Java will den Typ dazu: `boolean fahrwerk = false;`.' },
      3: { bild: 'Die Höhenansage zählt **abwärts**: 1000, 750, 500 … bis zum Boden.', beruf: 'Abwärts zählen braucht einen negativen Schritt. Java: `for (int hoehe = 1000; hoehe >= 0; hoehe -= 250)`, die Grenze 0 ist **eingeschlossen** (`>=`). Python: `range(1000, -1, -250)`. Das Ende von `range` ist **ausgeschlossen**, darum `-1`, damit die 0 noch drankommt.' },
      4: { bild: 'Unter 500 m und Fahrwerk noch drin? Dann jetzt ausfahren.', beruf: '`UND` wird `&&` bzw. `and`, `NICHT` wird `!` bzw. `not`. `!fahrwerk` ist WAHR, solange das Fahrwerk **nicht** draußen ist.' },
      5: { bild: 'Fahrwerk raus. Ab jetzt ist die Bedingung FALSCH, es wird nicht zweimal ausgefahren.' },
      6: { bild: 'Ansage an den Tower.' },
      7: { bild: 'Ende der ersten Entscheidung. Java schließt mit `}`, Python mit dem Ende der Einrückung.' },
      8: { bild: 'Über 500 m: noch im Anflug.', beruf: 'Eine Kette aus Entscheidungen: Es läuft **genau ein** Zweig, der erste, dessen Bedingung WAHR ist.' },
      9: { bild: 'Ansage: Höhe und Phase.', beruf: 'Java verbindet Zahl und Text mit `+` und braucht das Leerzeichen selbst (`" m Anflug"`). Python trennt die Werte von `print` mit Komma und setzt das Leerzeichen allein.' },
      10: { bild: 'Unter 500 m, aber noch in der Luft: Endanflug.', beruf: '`SONST WENN` heißt in Java `else if`, in Python `elif`. Ein zweites `if` an dieser Stelle wäre eine **neue** Entscheidung und würde unter Umständen zusätzlich laufen.' },
      11: { bild: 'Ansage im Endanflug.' },
      12: { bild: 'Weder über 500 m noch über 0 m: Die Räder sind auf der Piste.', beruf: '`SONST` fängt alles ab, was keine Bedingung davor erfüllt hat. In Python steht `else:` mit Doppelpunkt.' },
      13: { bild: 'Aufgesetzt.' },
      15: { bild: 'Nächste Ansage, 250 m tiefer.', beruf: 'Am Schleifenende rechnet Java `hoehe -= 250` und prüft dann `hoehe >= 0`. Python holt einfach den nächsten Wert aus `range`.' },
      16: { bild: 'Checkliste abgearbeitet. Pseudocode, Java und Python haben dieselben Ansagen gemacht.' }
    },
    aufgaben: [
      {
        titel: 'Python lesen: Steigflug mit range',
        text: 'Nach dem Start steigt die Maschine in Stufen von 300 m auf Reiseflughöhe, bei jeder Stufe kommt eine Ansage. Der Code dafür liegt in Python vor (siehe oben). Übertrage den Schleifenkopf und die Kette aus Entscheidungen in Pseudocode. Geprüft wird mit 1200 m und mit 600 m Reiseflughöhe.',
        material: { lang: 'python', titel: 'So steht es in Python', code: [
          'reise = 1200',
          'for hoehe in range(0, reise + 1, 300):',
          '    if hoehe == 0:',
          '        print("Abheben")',
          '    elif hoehe < reise:',
          '        print(hoehe, "m steigen")',
          '    else:',
          '        print(hoehe, "m Reiseflughöhe")'
        ] },
        geruest: 'reise <- 1200\n...\n  WENN hoehe = 0 DANN\n    AUSGABE "Abheben"\n  ... hoehe < reise DANN\n    AUSGABE hoehe, "m steigen"\n  SONST\n    AUSGABE hoehe, "m Reiseflughöhe"\n  ENDE WENN\nENDE FÜR',
        vorschlaege: [
          ['FÜR hoehe VON 0 BIS reise SCHRITT 300', 'FÜR hoehe VON 0 BIS reise - 300 SCHRITT 300', 'FÜR hoehe VON 300 BIS reise SCHRITT 300'],
          ['SONST WENN', 'WENN', 'SONST']
        ],
        faelle: [
          { name: 'Reiseflughöhe 1200 m', aus: 'Abheben\n300 m steigen\n600 m steigen\n900 m steigen\n1200 m Reiseflughöhe' },
          { name: 'Reiseflughöhe 600 m', ersetze: [['1200', '600']], aus: 'Abheben\n300 m steigen\n600 m Reiseflughöhe' }
        ],
        nicht: [
          [/==/, 'Syntaxfehler: `==` ist Python und Java. In Pseudocode vergleicht ein einfaches `=`, die Zuweisung heißt dort `<-`.'],
          [/\belif\b|\belse if\b/, 'Syntaxfehler: `elif` ist Python, `else if` ist Java. In Pseudocode heißt es `SONST WENN`.']
        ],
        muss: [[/^\s*F(Ü|UE)R\b/m, 'Die Aufgabe verlangt eine Zählschleife mit `FÜR`.']],
        loesung: 'reise <- 1200\nFÜR hoehe VON 0 BIS reise SCHRITT 300\n  WENN hoehe = 0 DANN\n    AUSGABE "Abheben"\n  SONST WENN hoehe < reise DANN\n    AUSGABE hoehe, "m steigen"\n  SONST\n    AUSGABE hoehe, "m Reiseflughöhe"\n  ENDE WENN\nENDE FÜR',
        java: [
          'public class Steigflug {',
          '    public static void main(String[] args) {',
          '        int reise = 1200;',
          '        for (int hoehe = 0; hoehe <= reise; hoehe += 300) {',
          '            if (hoehe == 0) {',
          '                System.out.println("Abheben");',
          '            } else if (hoehe < reise) {',
          '                System.out.println(hoehe + " m steigen");',
          '            } else {',
          '                System.out.println(hoehe + " m Reiseflughöhe");',
          '            }',
          '        }',
          '    }',
          '}'
        ],
        python: [
          'reise = 1200',
          'for hoehe in range(0, reise + 1, 300):',
          '    if hoehe == 0:',
          '        print("Abheben")',
          '    elif hoehe < reise:',
          '        print(hoehe, "m steigen")',
          '    else:',
          '        print(hoehe, "m Reiseflughöhe")'
        ],
        bild(v, ev, i, all, x) {
          const werte = schleifenWerte(all, 'hoehe'), n = Math.max(werte.length, 2), bis = Math.max(-1, werte.indexOf(v.hoehe));
          const hoehe = bis >= 0 ? werte[bis] : 0, vor = bis > 0 ? werte[bis - 1] : undefined, aus = zeilenAus(ev);
          const reise = typeof v.reise === 'number' ? v.reise : 1200;
          const z = {
            phase: hoehe <= 0 ? 'start' : 'flug', skala: { max: MAX, einheit: 'm' }, wind: { dir: 200, kt: 10 },
            x: bis >= 0 ? 0.18 + 0.28 * (bis / (n - 1)) : 0.12, alt: al(hoehe), gear: hoehe <= 0 ? 1 : 0,
            pitch: vor !== undefined && hoehe > vor ? 10 : 0, schub: hoehe <= 0 && bis < 0 ? 0.3 : 0.9,
            soll: al(reise), // Reiseflughöhe als Marke am Höhenband
            wegpunkte: werte.map((h, k) => ({ id: 'h' + k, x: 0.18 + 0.28 * (k / (n - 1)), alt: al(h), name: k === bis ? '' : h + ' M', ok: k <= bis })),
            label: aus.length ? kurz(aus[aus.length - 1]) : '', warn: '', ok: ''
          };
          endkontrolle(z, ev, x, 'AUF REISEFLUGHÖHE');
          return z;
        },
        hud(v) { return [['reise', zahlText(v.reise)], ['hoehe', zahlText(v.hoehe)]]; },
        tipp: '`range(0, reise + 1, 300)` hört **vor** `reise + 1` auf, also bei `reise`. Pseudocode schließt die Grenze hinter `BIS` ein. Und zwischen `if` und `else` steht in Python `elif`.',
        erklaerung: '`FÜR hoehe VON 0 BIS reise SCHRITT 300`: Das `+ 1` in Python gibt es nur, weil `range` das Ende ausschließt. Pseudocode und Java (`hoehe <= reise`) schließen es ein. Wer `reise - 300` schreibt, kommt nie auf Reiseflughöhe, wer bei 300 beginnt, hebt nie ab. `elif` wird zu `SONST WENN`: Ein bloßes `WENN` öffnet eine neue Entscheidung ohne eigenes `ENDE WENN`, ein `SONST` darf keine Bedingung tragen.'
      },
      {
        titel: 'Java lesen: Landen oder durchstarten?',
        text: 'Kurz vor der Landung entscheidet die Crew: Bei starkem Wind oder belegter Piste wird **durchgestartet**, bei schlechter Sicht nach Instrumenten gelandet, sonst nach Sicht. Der Code liegt in Java vor (siehe oben). Übertrage die beiden markierten Stellen in Pseudocode: Java-Zeichen wie `==`, `||` und `!` gibt es dort nicht. Geprüft wird mit vier Wetterlagen.',
        material: { lang: 'java', titel: 'So steht es in Java', code: [
          'int wind = sc.nextInt();',
          'int sicht = sc.nextInt();',
          'int fahrzeuge = sc.nextInt();',
          'boolean pisteFrei = fahrzeuge == 0;',
          'if (wind > 30 || !pisteFrei) {',
          '    System.out.println("Durchstarten");',
          '} else if (sicht < 800) {',
          '    System.out.println("Instrumentenanflug");',
          '} else {',
          '    System.out.println("Sichtanflug");',
          '}'
        ] },
        geruest: 'EINGABE wind\nEINGABE sicht\nEINGABE fahrzeuge\npiste_frei <- ...\nWENN ... DANN\n  AUSGABE "Durchstarten"\nSONST WENN sicht < 800 DANN\n  AUSGABE "Instrumentenanflug"\nSONST\n  AUSGABE "Sichtanflug"\nENDE WENN',
        vorschlaege: [
          ['fahrzeuge = 0', 'fahrzeuge == 0', 'fahrzeuge <- 0'],
          ['wind > 30 ODER NICHT piste_frei', 'wind > 30 || !piste_frei', 'wind > 30 UND NICHT piste_frei', 'wind > 30 ODER piste_frei']
        ],
        faelle: [
          { name: 'ruhiger Abend', eingaben: ['12', '5000', '0'], aus: 'Sichtanflug' },
          { name: 'Sturmböen 35 kt', eingaben: ['35', '5000', '0'], aus: 'Durchstarten' },
          { name: 'Dunst, 600 m Sicht', eingaben: ['12', '600', '0'], aus: 'Instrumentenanflug' },
          { name: 'Fahrzeug auf der Piste', eingaben: ['12', '5000', '1'], aus: 'Durchstarten' }
        ],
        nicht: [
          [/==/, 'Syntaxfehler: `==` ist Java. In Pseudocode vergleicht ein einfaches `=`, weil die Zuweisung `<-` heißt.'],
          [/\|\|/, 'Syntaxfehler: `||` ist Java. In Pseudocode heißt es `ODER`.'],
          [/!(?!=)/, 'Syntaxfehler: `!` vor einer Bedingung ist Java. In Pseudocode heißt es `NICHT`. (Nur `!=` für „ungleich“ gibt es auch in Pseudocode.)']
        ],
        loesung: 'EINGABE wind\nEINGABE sicht\nEINGABE fahrzeuge\npiste_frei <- fahrzeuge = 0\nWENN wind > 30 ODER NICHT piste_frei DANN\n  AUSGABE "Durchstarten"\nSONST WENN sicht < 800 DANN\n  AUSGABE "Instrumentenanflug"\nSONST\n  AUSGABE "Sichtanflug"\nENDE WENN',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Landefreigabe {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int wind = sc.nextInt();',
          '        int sicht = sc.nextInt();',
          '        int fahrzeuge = sc.nextInt();',
          '        boolean pisteFrei = fahrzeuge == 0;',
          '        if (wind > 30 || !pisteFrei) {',
          '            System.out.println("Durchstarten");',
          '        } else if (sicht < 800) {',
          '            System.out.println("Instrumentenanflug");',
          '        } else {',
          '            System.out.println("Sichtanflug");',
          '        }',
          '    }',
          '}'
        ],
        python: [
          'wind = int(input())',
          'sicht = int(input())',
          'fahrzeuge = int(input())',
          'piste_frei = fahrzeuge == 0',
          'if wind > 30 or not piste_frei:',
          '    print("Durchstarten")',
          'elif sicht < 800:',
          '    print("Instrumentenanflug")',
          'else:',
          '    print("Sichtanflug")'
        ],
        bild(v, ev, i, all, x) {
          const aus = zeilenAus(ev), ent = aus.length ? aus[aus.length - 1] : '', e = x && x.fall && x.fall.eingaben ? x.fall.eingaben.map(Number) : [12, 5000, 0];
          const wind = typeof v.wind === 'number' ? v.wind : e[0], sicht = typeof v.sicht === 'number' ? v.sicht : e[1], fz = typeof v.fahrzeuge === 'number' ? v.fahrzeuge : e[2];
          const durch = ent === 'Durchstarten', gelandet = ent === 'Sichtanflug' || ent === 'Instrumentenanflug';
          const z = {
            phase: durch ? 'flug' : 'landung', skala: { max: MAX, einheit: 'm' }, wind: { dir: 180, kt: wind },
            x: durch ? 0.72 : gelandet ? 0.74 : 0.62, alt: al(durch ? 700 : gelandet ? 90 : 450), gear: durch ? 0 : 1,
            pitch: durch ? 12 : -5, schub: durch ? 1 : 0.4,
            korridore: sicht < 800 ? [{ id: 'dunst', von: al(0), bis: al(500), frei: false, label: 'SICHT ' + sicht + ' M' }] : [],
            wegpunkte: fz > 0 ? [{ id: 'fz', x: 0.7, alt: 0, name: 'FAHRZEUG AUF PISTE' }] : [],
            label: ent ? kurz(ent) : 'WIND ' + wind + ' KT · SICHT ' + sicht + ' M', warn: '', ok: ''
          };
          endkontrolle(z, ev, x);
          return z;
        },
        hud(v) { return [['wind', v.wind !== undefined ? v.wind + ' kt' : '–'], ['sicht', v.sicht !== undefined ? v.sicht + ' m' : '–'], ['piste_frei', v.piste_frei === undefined ? '–' : v.piste_frei ? 'WAHR' : 'FALSCH']]; },
        tipp: 'Lies die Java-Zeile laut: „Wind über 30 **oder nicht** Piste frei“. `||` heißt `ODER`, `!` heißt `NICHT`, und `==` ist in Pseudocode ein einfaches `=`.',
        erklaerung: '`piste_frei <- fahrzeuge = 0` speichert das Ergebnis eines Vergleichs, also WAHR oder FALSCH. `WENN wind > 30 ODER NICHT piste_frei DANN` ist die wörtliche Übersetzung von `wind > 30 || !pisteFrei`. Mit `UND` würde die Crew bei Sturm auf freier Piste landen, ohne `NICHT` würde sie ausgerechnet bei freier Piste durchstarten.'
      }
    ],
    falle: 'Grenzen beim Abwärtszählen: `FÜR hoehe VON 1000 BIS 0 SCHRITT -250` schließt die 0 ein. In Python braucht es dafür `range(1000, -1, -250)`, denn `range` hört **vor** dem zweiten Wert auf. Ohne negativen Schritt läuft `range(1000, -250)` kein einziges Mal.',
    challenge: {
      typ: 'wahl',
      frage: 'Welche Python-Zeile macht dasselbe wie `FÜR hoehe VON 1000 BIS 0 SCHRITT -250`? Beim Auswählen zeigt die Bühne die Höhen, die diese Zeile ansagen würde.',
      optionen: [
        { t: '`for hoehe in range(1000, -1, -250):`', ok: true, warum: '`range` hört vor `-1` auf, die letzte Höhe ist also 0: 1000, 750, 500, 250, 0. Genau wie `BIS 0` in Pseudocode.' },
        { t: '`for hoehe in range(1000, 0, -250):`', warum: '`range` schließt das Ende aus: Die 0 kommt nicht mehr dran, die Ansage „Aufgesetzt“ fehlt. Pseudocode `BIS 0` schließt sie ein.' },
        { t: '`for hoehe in range(0, 1000, 250):`', warum: 'Das zählt aufwärts von 0 bis 750: ein Steigflug, kein Anflug. Und die 1000 fehlt.' },
        { t: '`for hoehe in range(1000, -250):`', warum: 'Ohne dritten Wert zählt `range` in Schritten von +1. Von 1000 aufwärts kommt man nie bei -250 an, die Schleife läuft kein einziges Mal.' }
      ],
      erklaerung: 'Merke für Python: `range(start, stop, schritt)` nimmt `start` mit und hört **vor** `stop` auf. Abwärts braucht es einen negativen Schritt und als `stop` einen Wert hinter der letzten Zahl, hier `-1`.'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
