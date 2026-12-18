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
})(typeof window !== 'undefined' ? window : globalThis);
