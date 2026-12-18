/* Pseudocode-Szenen der Welt „IT-Fabrik“ (docs/spielwiese.md): Algorithmus, Ausgabe, Variablen, Rechnen.
 * Java und Python prüft tools/code-lernen/spielwiese-check.js. Gemeinsame Helfer kommen aus szenen-fabrik.js (SW.fabrik). */
(function (g) {
  'use strict';
  const SW = g.Spielwiese, F = SW.fabrik, euro = F.euro, endkontrolle = F.endkontrolle;
  // Ausgabezeilen bis zu diesem Schritt
  const gedruckt = (ev) => (ev && ev.out ? ev.out.replace(/\n$/, '').split('\n') : []);
  const wert = (w) => (w === undefined ? '–' : typeof w === 'string' ? '"' + w + '"' : w === true ? 'WAHR' : w === false ? 'FALSCH' : String(w));
  // Welche Variable hat dieser Schritt geschrieben? (Fach leuchtet auf)
  const geaendert = (v, all, i) => {
    const vorher = i > 0 ? SW.varsVon(all[i - 1]) : {};
    return Object.keys(v).filter((k) => JSON.stringify(v[k]) !== JSON.stringify(vorher[k]));
  };

  /* ---------- Was ist ein Algorithmus? Montageplan für einen PC ---------- */
  const MONTAGE = [{ id: 'board', typ: 'board' }, { id: 'cpu', typ: 'cpu', label: 'CPU' }, { id: 'ram', typ: 'ram' }, { id: 'ssd', typ: 'ssd', label: 'SSD' }];
  // Das Mainboard fährt von links über das Band in die Station. Die übrigen Teile warten rechts der Station in der Zuführung;
  // der Greifarm hebt sie dort ab und setzt sie rechts ein. So kreuzt kein Teil die Station und keins ein anderes.
  const MONTAGE_X = 260, WARTE = [70, 420, 500, 580], VERBAUT = [MONTAGE_X, 650, 740, 830], PARK = { x: 895, hoch: 120, zu: 0, name: 'GREIFER' };
  function montageWahl(k) {
    const z = { laeuft: 0.2, teile: [], warn: '', ok: '', ablagen: [],
      stationen: [{ id: 'montage', x: MONTAGE_X, name: 'MONTAGE', anzeige: 'PLAN PRÜFEN', led: 'gelb', scan: 0 }] };
    if (k === 0) {
      ['0,3 Nm', '0,9 Nm', '0,5 Nm'].forEach((l, n) => z.teile.push({ id: 'pc' + n, typ: 'board', x: 440 + n * 190, label: l, status: n === 1 ? 'defekt' : 'ok' }));
      z.stationen[0].anzeige = 'NACH GEFÜHL?'; z.stationen[0].led = 'rot'; z.warn = 'NICHT EINDEUTIG: JEDER PC WIRD ANDERS';
    } else {
      const text = ['GEHÄUSE ZU', '32 GB: 2 RIEGEL', 'TEST 1 VON 3'][k - 1];
      MONTAGE.forEach((p, n) => z.teile.push({ id: p.id, typ: p.typ, x: VERBAUT[n], label: n ? p.label || '16 GB' : '' }));
      z.stationen[0].anzeige = text; z.stationen[0].led = 'gruen';
      z.ok = ['KLARER SCHRITT AN FESTER STELLE', 'EINDEUTIG: FÜR JEDE BESTELLUNG FESTGELEGT', 'ENDET NACH HÖCHSTENS DREI TESTS'][k - 1];
    }
    return z;
  }
  SW.szene({
    welt: 'factory', thema: 'pseudo-algo',
    titel: 'Ein PC nach Montageplan',
    kurz: 'Der Montageplan ist ein Algorithmus: Er nimmt eine Eingabe entgegen (wie viel RAM), arbeitet eindeutige Schritte in fester Reihenfolge ab und ist nach endlich vielen Schritten fertig. Die Ausgabe ist das Montageprotokoll.',
    pseudo: [
      'ALGORITHMUS PcMontage',
      '// Eingabe: Wie viel Arbeitsspeicher hat der Kunde bestellt?',
      'EINGABE ram_gb',
      'AUSGABE "1. Mainboard auf das Band"',
      'AUSGABE "2. CPU einsetzen"',
      'AUSGABE "3. RAM stecken:", ram_gb, "GB"',
      'AUSGABE "4. SSD montieren"',
      'AUSGABE "5. Funktionstest bestanden"',
      'ENDE'
    ].join('\n'),
    faelle: [{ name: '16 GB bestellt', eingaben: ['16'] }, { name: '32 GB bestellt', eingaben: ['32'] }],
    languages: {
      java: [
        'import java.util.Scanner;',
        '',
        'public class PcMontage {  @1',
        '    public static void main(String[] args) {',
        '        // Eingabe: Wie viel Arbeitsspeicher hat der Kunde bestellt?  @2',
        '        Scanner sc = new Scanner(System.in);',
        '        int ramGb = sc.nextInt();  @3',
        '        System.out.println("1. Mainboard auf das Band");  @4',
        '        System.out.println("2. CPU einsetzen");  @5',
        '        System.out.println("3. RAM stecken: " + ramGb + " GB");  @6',
        '        System.out.println("4. SSD montieren");  @7',
        '        System.out.println("5. Funktionstest bestanden");  @8',
        '    }',
        '}  @9'
      ],
      python: [
        '# Eingabe: Wie viel Arbeitsspeicher hat der Kunde bestellt?  @2',
        'ram_gb = int(input())  @3',
        'print("1. Mainboard auf das Band")  @4',
        'print("2. CPU einsetzen")  @5',
        'print("3. RAM stecken:", ram_gb, "GB")  @6',
        'print("4. SSD montieren")  @7',
        'print("5. Funktionstest bestanden")  @8'
      ]
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return montageWahl(x.wahl);
      const n = Math.min(4, gedruckt(ev).length), test = gedruckt(ev).length >= 5, fertig = !!(ev && ev.end && !ev.error);
      const z = {
        laeuft: n && !fertig ? 0.6 : 0.1, teile: [], warn: '', ok: '',
        stationen: [{ id: 'montage', x: MONTAGE_X, name: 'MONTAGE', anzeige: test ? 'TEST OK' : n ? 'SCHRITT ' + n + '/5' : 'BEREIT', led: ev && ev.error ? 'rot' : test ? 'gruen' : n ? 'gelb' : 'aus', scan: n && !test ? 1 : 0 }],
        ablagen: [{ id: 'auftrag', x: 110, name: 'AUFTRAG', anzahl: v.ram_gb !== undefined ? v.ram_gb + ' GB RAM' : '–', akt: v.ram_gb !== undefined && n === 0 }]
      };
      MONTAGE.forEach((p, k) => {
        const drin = n > k;
        z.teile.push({ id: p.id, typ: p.typ, x: drin ? VERBAUT[k] : WARTE[k], label: drin ? (p.id === 'ram' ? v.ram_gb + ' GB' : p.label || 'PC') : '', status: drin && k === n - 1 && !test ? 'scan' : 'ok', labelSeite: drin && k >= 1 && k === n - 1 && !test });
      });
      // Schritt 2 bis 4 setzt der Greifarm ein und hält das Teil noch fest (Etikett daneben, sonst läge es unter dem Greiferkopf)
      z.greifer = n >= 2 && !test ? { x: VERBAUT[n - 1], hoch: 0, zu: 1, name: 'SETZT ' + (MONTAGE[n - 1].label || 'RAM') } : PARK;
      if (fertig) z.ok = 'PC FERTIG: 5 SCHRITTE IN FESTER REIHENFOLGE';
      if (ev && ev.error) z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1);
      return z;
    },
    hud(v, ev) { const n = gedruckt(ev).length; return [['ram_gb', v.ram_gb !== undefined ? v.ram_gb + ' GB' : '–'], ['Schritt', n ? n + ' von 5' : '–']]; },
    metapher: 'Der **Montageplan** an der Station ist der Algorithmus: Wer ihn befolgt, baut immer denselben PC. Das **Band** ist der Ablauf, die **Station** führt einen Schritt nach dem anderen aus.',
    beruf: 'Ein Algorithmus ist die Logik hinter jedem Programm: Login, Navigation, Bestellabwicklung. In der Prüfung werden seine Eigenschaften abgefragt (eindeutig, endlich, ausführbar, allgemein), und Abläufe werden als Pseudocode, PAP oder Struktogramm verlangt.',
    notizen: {
      1: { bild: 'Der Plan bekommt einen Namen: PC-Montage.', beruf: '`ALGORITHMUS Name` … `ENDE` ist der Rahmen. In Java steckt der Ablauf in `main` einer Klasse, Python braucht keine Hülle.' },
      2: { bild: 'Eine Notiz für die Kollegen am Band. Die Maschine überliest sie.', beruf: 'Ein **Kommentar** (`//`, in Python `#`) erklärt den Code und ändert nichts am Ablauf.' },
      3: { bild: 'Der Auftrag kommt rein: So viel RAM wurde bestellt.', beruf: '**EVA**: **E**ingabe, **V**erarbeitung, **A**usgabe. Jeder Algorithmus nimmt etwas entgegen, verarbeitet es und liefert ein Ergebnis.' },
      4: { bild: 'Schritt 1: Das Mainboard fährt unter die Station.', beruf: 'Anweisungen laufen von oben nach unten, jede genau einmal: Das heißt **Sequenz**.' },
      5: { bild: 'Schritt 2: Die CPU sitzt im Sockel.', beruf: 'Jeder Schritt ist **eindeutig**: Es steht immer fest, was als Nächstes kommt. Gleiche Eingabe, gleiches Ergebnis heißt **Determinismus**.' },
      6: { bild: 'Schritt 3: RAM nach Bestellung.', beruf: 'Derselbe Plan baut 16 oder 32 GB. Ein Algorithmus löst eine ganze **Klasse** von Aufgaben, nicht nur einen Einzelfall: **Generalität**.' },
      7: { bild: 'Schritt 4: Die SSD kommt dazu.', beruf: 'Jeder Schritt muss sich wirklich ausführen lassen (**Effektivität**). „Daten auf die Cloud beamen“ wäre keiner.' },
      8: { bild: 'Schritt 5: Der Funktionstest leuchtet grün.', beruf: 'Nach endlich vielen Schritten ist Schluss: **Terminierung**. Ein Plan, der nie fertig wird, ist kein Algorithmus.' },
      9: { bild: 'Fertig. Der PC geht ins Versandlager.' }
    },
    aufgaben: [
      {
        titel: 'Eingabe, Verarbeitung, Ausgabe',
        text: 'Der Konfigurator berechnet den Preis eines PCs: Grundpreis 49900 Cent, jedes GB RAM kostet 300 Cent extra. Er arbeitet wie die Station am Band: **Eingabe** rein, **Verarbeitung**, **Ausgabe** raus. Ergänze die Eingabe am Anfang und die Ausgabe am Ende, und zwar so, dass der Konfigurator für **jede** Bestellung rechnet. Geprüft wird mit 16 und mit 32 GB.',
        geruest: '...\ngrundpreis <- 49900\npreis <- grundpreis + ram_gb * 300\n...',
        vorschlaege: [
          ['EINGABE ram_gb', 'ram_gb <- 16', 'AUSGABE ram_gb'],
          ['AUSGABE "Preis in Cent:", preis', 'AUSGABE "Preis in Cent:", "preis"', 'EINGABE preis']
        ],
        faelle: [
          { name: '16 GB', eingaben: ['16'], aus: 'Preis in Cent: 54700' },
          { name: '32 GB', eingaben: ['32'], aus: 'Preis in Cent: 59500' }
        ],
        loesung: 'EINGABE ram_gb\ngrundpreis <- 49900\npreis <- grundpreis + ram_gb * 300\nAUSGABE "Preis in Cent:", preis',
        java: [
          'import java.util.Scanner;',
          '',
          'public class PcPreis {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int ramGb = sc.nextInt();                       // Eingabe',
          '        int grundpreis = 49900;',
          '        int preis = grundpreis + ramGb * 300;           // Verarbeitung',
          '        System.out.println("Preis in Cent: " + preis);  // Ausgabe',
          '    }',
          '}'
        ],
        python: [
          'ram_gb = int(input())               # Eingabe',
          'grundpreis = 49900',
          'preis = grundpreis + ram_gb * 300   # Verarbeitung',
          'print("Preis in Cent:", preis)      # Ausgabe'
        ],
        bild(v, ev, i, all, x) {
          const aus = gedruckt(ev), phase = aus.length ? 2 : v.preis !== undefined ? 1 : v.ram_gb !== undefined ? 0 : -1;
          const z = {
            laeuft: 0.3, teile: [], warn: '', ok: '',
            stationen: [{ id: 'v', x: 480, name: 'VERARBEITUNG', anzeige: v.preis !== undefined ? euro(v.preis) : '–', led: ev && ev.error ? 'rot' : phase >= 1 ? 'gruen' : 'aus', scan: phase === 1 ? 1 : 0 }],
            ablagen: [{ id: 'e', x: 150, name: 'EINGABE', anzahl: v.ram_gb !== undefined ? v.ram_gb + ' GB' : '–', akt: phase === 0 }, { id: 'a', x: 810, name: 'AUSGABE', anzahl: aus.length ? aus[aus.length - 1].replace('Preis in Cent: ', '') + ' ct' : '–', akt: phase === 2 }]
          };
          if (phase >= 0) z.teile.push({ id: 'ram', typ: 'ram', x: [150, 480, 810][phase], label: v.ram_gb + ' GB', status: phase === 1 ? 'scan' : 'ok' });
          endkontrolle(z, ev, x, 'EINGABE → VERARBEITUNG → AUSGABE');
          return z;
        },
        hud(v) { return [['ram_gb', v.ram_gb !== undefined ? String(v.ram_gb) : '–'], ['preis', v.preis !== undefined ? v.preis + ' ct' : '–']]; },
        tipp: 'Ohne Eingabe weiß der Konfigurator nicht, was bestellt wurde. Eine feste `16` passt nur auf einen einzigen Kunden. Und `"preis"` in Anführungszeichen ist das Wort „preis“, nicht der Wert der Variable.',
        erklaerung: '**EVA**: `EINGABE` holt die Bestellung, die Rechnung verarbeitet sie, `AUSGABE` liefert das Ergebnis. Weil `ram_gb` eingelesen und nicht fest eingetragen wird, löst derselbe Algorithmus jede Bestellung: Das ist **Generalität**. In Java liest `Scanner.nextInt()` die Zahl, in Python `int(input())`.'
      },
      {
        titel: 'Die Reihenfolge ist Pflicht',
        text: 'Der Kühler sitzt **auf** der CPU, und getestet wird erst, wenn alles verbaut ist. Wie beim Backen: erst der Teig, dann der Ofen. Setz die beiden fehlenden Schritte an die richtige Stelle. Die Bühne zeigt, was passiert, wenn die Reihenfolge nicht stimmt.',
        geruest: 'AUSGABE "Mainboard auf das Band"\n...\nAUSGABE "Kühler aufsetzen"\nAUSGABE "RAM stecken"\n...',
        vorschlaege: [
          ['AUSGABE "CPU einsetzen"', 'AUSGABE "Funktionstest"'],
          ['AUSGABE "Funktionstest"', 'AUSGABE "CPU einsetzen"']
        ],
        faelle: [{ name: null, aus: 'Mainboard auf das Band\nCPU einsetzen\nKühler aufsetzen\nRAM stecken\nFunktionstest' }],
        loesung: 'AUSGABE "Mainboard auf das Band"\nAUSGABE "CPU einsetzen"\nAUSGABE "Kühler aufsetzen"\nAUSGABE "RAM stecken"\nAUSGABE "Funktionstest"',
        java: [
          'public class Reihenfolge {',
          '    public static void main(String[] args) {',
          '        System.out.println("Mainboard auf das Band");',
          '        System.out.println("CPU einsetzen");',
          '        System.out.println("Kühler aufsetzen");',
          '        System.out.println("RAM stecken");',
          '        System.out.println("Funktionstest");',
          '    }',
          '}'
        ],
        python: [
          'print("Mainboard auf das Band")',
          'print("CPU einsetzen")',
          'print("Kühler aufsetzen")',
          'print("RAM stecken")',
          'print("Funktionstest")'
        ],
        bild(v, ev, i, all, x) {
          const TEIL = { 'Mainboard auf das Band': 'board', 'CPU einsetzen': 'cpu', 'Kühler aufsetzen': 'kuehler', 'RAM stecken': 'ram' };
          const LISTE = ['board', 'cpu', 'kuehler', 'ram'], NAME = { board: 'Board', cpu: 'CPU', kuehler: 'Kühler', ram: 'RAM' };
          const reihe = [], z = { laeuft: 0.3, teile: [], warn: '', ok: '', ablagen: [], stationen: [{ id: 'm', x: MONTAGE_X, name: 'MONTAGE', anzeige: '–', led: 'aus', scan: 0 }], greifer: PARK };
          let fehler = '', getestet = false;
          for (const l of gedruckt(ev)) {
            if (l === 'Funktionstest') { getestet = true; if (reihe.length < 4 && !fehler) fehler = 'TEST AM HALBEN PC'; continue; }
            const t = TEIL[l]; if (!t) continue;
            if (reihe.includes(t)) { if (!fehler) fehler = NAME[t].toUpperCase() + ' DOPPELT'; continue; }
            if (t === 'kuehler' && !reihe.includes('cpu') && !fehler) fehler = 'KÜHLER OHNE CPU';
            reihe.push(t);
          }
          LISTE.forEach((t, k) => {
            const pos = reihe.indexOf(t);
            z.teile.push({ id: t, typ: t, x: pos >= 0 ? VERBAUT[pos] : WARTE[k], label: pos >= 0 ? NAME[t] : '', status: fehler && t === 'kuehler' && fehler === 'KÜHLER OHNE CPU' ? 'defekt' : 'ok' });
          });
          // Zuletzt eingesetztes Teil hält der Arm noch (das Mainboard bringt das Band)
          const zuletzt = gedruckt(ev).length ? TEIL[gedruckt(ev)[gedruckt(ev).length - 1]] : null, zpos = zuletzt ? reihe.indexOf(zuletzt) : -1;
          if (zpos >= 1 && !getestet) { z.greifer = { x: VERBAUT[zpos], hoch: 0, zu: 1, name: 'SETZT ' + NAME[zuletzt].toUpperCase() }; z.teile.find((p) => p.id === zuletzt).labelSeite = true; }
          const st = z.stationen[0];
          st.anzeige = getestet ? (fehler ? 'TEST ROT' : 'TEST OK') : reihe.length ? reihe.length + ' VERBAUT' : '–';
          st.led = ev && ev.error ? 'rot' : fehler ? 'rot' : getestet ? 'gruen' : reihe.length ? 'gelb' : 'aus';
          endkontrolle(z, ev, x, 'RICHTIGE REIHENFOLGE: PC LÄUFT');
          if (fehler) { z.warn = fehler; z.ok = ''; }
          return z;
        },
        hud(v, ev) { const l = gedruckt(ev); return [['Schritte', String(l.length)], ['Zuletzt', l.length ? l[l.length - 1] : '–']]; },
        tipp: 'Frag dich bei jedem Schritt: Was muss schon da sein, damit er klappt? Der Kühler braucht die CPU, der Test braucht alle Teile.',
        erklaerung: 'In einer **Sequenz** laufen Anweisungen von oben nach unten, jede genau einmal. Tauschst du zwei Zeilen, ändert sich das Ergebnis, hier sogar die Hardware. Darum gehört zu einem Algorithmus eine **feste Reihenfolge**: gleiche Eingabe, gleiche Schritte, gleiches Ergebnis (**Determinismus**).'
      }
    ],
    falle: '„Mach das irgendwie“ ist kein Algorithmusschritt. Fragen nach den Eigenschaften zielen meist auf **Determinismus** (eindeutig) und **Terminierung** (endet). Ein Ablauf ohne Ende ist kein Algorithmus, auch wenn jeder einzelne Schritt klar ist.',
    challenge: {
      typ: 'wahl',
      frage: 'Ein Kollege schlägt neue Schritte für den Montageplan vor. Welcher macht den Plan zu **keinem** Algorithmus mehr? Beim Auswählen zeigt die Bühne, was am Band passieren würde.',
      optionen: [
        { t: '„Schrauben nach Gefühl anziehen“', ok: true, warum: '„Nach Gefühl“ ist nicht **eindeutig**: Jeder Monteur zieht anders an, gleiche Eingabe, verschiedene Ergebnisse. Eindeutig wäre „mit 0,5 Nm anziehen“.' },
        { t: '„Nach dem Funktionstest das Gehäuse schließen“', warum: 'Ein klarer, ausführbarer Schritt an fester Stelle. Daran ist nichts auszusetzen.' },
        { t: '„Bei 32 GB zwei Riegel stecken, sonst einen“', warum: 'Eine Entscheidung mit klarer Bedingung bleibt eindeutig: Für jede Bestellung steht fest, was passiert. Genau dafür gibt es `WENN`.' },
        { t: '„Funktionstest wiederholen, bis er besteht, höchstens dreimal“', warum: '„Höchstens dreimal“ sorgt dafür, dass der Ablauf endet (**Terminierung**). Ohne diese Grenze könnte er ewig testen.' }
      ],
      erklaerung: 'Ein Algorithmus ist **eindeutig**, **endlich**, **ausführbar** und **allgemein**. Ein Schritt, den jeder anders ausführt, bricht die Eindeutigkeit.'
    }
  });

  /* ---------- Ausgabe und Ablauf: das Versandetikett ---------- */
  function etikett(v, ev, x, titel, karton) {
    const zl = gedruckt(ev), fertig = !!(ev && ev.end && !ev.error), druckt = /^\s*AUSGABE\b/.test((x && x.zeile) || '');
    const z = {
      laeuft: zl.length && !fertig ? 0.4 : 0.1, teile: [], warn: '', ok: '', ablagen: [],
      stationen: [{ id: 'drucker', x: 300, name: 'DRUCKER', anzeige: zl.length ? 'ZEILE ' + zl.length : 'BEREIT', led: ev && ev.error ? 'rot' : fertig ? 'gruen' : zl.length ? 'gelb' : 'aus', scan: druckt ? 1 : 0 }],
      zettel: { x: 560, y: 160, w: 370, titel, zeilen: zl, neu: druckt ? zl.length - 1 : -1 }
    };
    if (karton) z.teile.push({ id: 'karton', typ: 'karton', x: fertig ? 460 : zl.length ? 300 : 120, label: fertig ? 'Etikett drauf' : '' });
    return z;
  }
  const ETIKETT = ['IT-Fabrik Versand', 'Auftrag: 10427', 'Inhalt: Gaming-PC 1 Stück', 'Gewicht: 12 kg', 'Vorsicht, zerbrechlich!'];
  const REIHE_DRUCK = ['Von: IT-Fabrik, Halle 3', 'An: Kim Berger, Hafenstraße 8', 'Inhalt: Gaming-PC', 'Vorsicht, zerbrechlich!', 'FEHLER: Vorsicht ist unbekannt', 'Inhalt:, Gaming-PC'];
  SW.szene({
    welt: 'factory', thema: 'pseudo-hello',
    titel: 'Das Versandetikett',
    kurz: 'Am Ende des Bands druckt der Drucker das Etikett für den Karton: jede AUSGABE eine Zeile, von oben nach unten, genau einmal. Text steht in Anführungszeichen, das Komma setzt Teile mit Leerzeichen zusammen.',
    pseudo: [
      'ALGORITHMUS Versandetikett',
      '// Etikett für den Karton, Zeile für Zeile',
      'AUSGABE "IT-Fabrik Versand"',
      'AUSGABE "Auftrag:", 10427',
      'AUSGABE "Inhalt:", "Gaming-PC", "1 Stück"',
      'AUSGABE "Gewicht:", 12, "kg"',
      'AUSGABE "Vorsicht, zerbrechlich!"',
      'ENDE'
    ].join('\n'),
    languages: {
      java: [
        'public class Versandetikett {  @1',
        '    public static void main(String[] args) {',
        '        // Etikett für den Karton, Zeile für Zeile  @2',
        '        System.out.println("IT-Fabrik Versand");  @3',
        '        System.out.println("Auftrag: " + 10427);  @4',
        '        System.out.println("Inhalt: " + "Gaming-PC" + " " + "1 Stück");  @5',
        '        System.out.println("Gewicht: " + 12 + " kg");  @6',
        '        System.out.println("Vorsicht, zerbrechlich!");  @7',
        '    }',
        '}  @8'
      ],
      python: [
        '# Etikett für den Karton, Zeile für Zeile  @2',
        'print("IT-Fabrik Versand")  @3',
        'print("Auftrag:", 10427)  @4',
        'print("Inhalt:", "Gaming-PC", "1 Stück")  @5',
        'print("Gewicht:", 12, "kg")  @6',
        'print("Vorsicht, zerbrechlich!")  @7'
      ]
    },
    bild(v, ev, i, all, x) {
      if (x && x.reihe) {
        const z = etikett({}, null, {}, 'ETIKETT · DEINE REIHENFOLGE', false);
        z.zettel.zeilen = x.reihe.map((k) => REIHE_DRUCK[k]); z.zettel.neu = x.reihe.length - 1;
        z.stationen[0].anzeige = x.reihe.length ? 'ZEILE ' + x.reihe.length : 'BEREIT';
        if (x.reihe.includes(4)) { z.warn = 'ABBRUCH: TEXT OHNE ANFÜHRUNGSZEICHEN'; z.stationen[0].led = 'rot'; }
        z.teile.push({ id: 'karton', typ: 'karton', x: 300, label: '' });
        return z;
      }
      const z = etikett(v, ev, x, 'ETIKETT · AUSGABE', true);
      if (ev && ev.end && !ev.error) z.ok = 'ETIKETT GEDRUCKT: 5 ZEILEN, FESTE REIHENFOLGE';
      if (ev && ev.error) z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1);
      return z;
    },
    hud(v, ev) { const l = gedruckt(ev); return [['Gedruckt', l.length + ' von ' + ETIKETT.length + ' Zeilen']]; },
    metapher: 'Der **Etikettendrucker** ist die Ausgabe: Jede `AUSGABE` druckt genau eine Zeile, in der Reihenfolge, in der die Anweisungen stehen. Was in Anführungszeichen steht, druckt er wörtlich ab.',
    beruf: 'Ausgaben sind das, was Nutzer sehen: Bestellbestätigung, Lieferschein, Fehlermeldung, Logzeile. In der Prüfung musst du oft vorhersagen, was ein Ablauf ausgibt. Dafür zählt jedes Leerzeichen und jede Zeile.',
    notizen: {
      1: { bild: 'Der Druckauftrag bekommt einen Namen.', beruf: 'Der Rahmen `ALGORITHMUS … ENDE` sagt, wo der Ablauf beginnt und aufhört.' },
      2: { bild: 'Eine Notiz für die Kollegen, auf dem Etikett erscheint sie nicht.', beruf: 'Kommentare (`//`, Python `#`) sind für Menschen. Der Ablauf überspringt sie.' },
      3: { bild: 'Zeile 1 des Etiketts: der Absender.', beruf: 'Text steht in **Anführungszeichen**, gedruckt wird er ohne sie. Jede `AUSGABE` beginnt eine neue Zeile.' },
      4: { bild: 'Zeile 2: Text und Zahl, dazwischen ein Leerzeichen.', beruf: 'Das **Komma** trennt die Teile und wird beim Drucken zum Leerzeichen. Zahlen stehen ohne Anführungszeichen.' },
      5: { bild: 'Zeile 3: drei Teile, zwei Leerzeichen.', beruf: 'Java hat kein Komma in der Ausgabe: Dort klebt `+` die Teile zusammen, das Leerzeichen schreibst du selbst. Python setzt es bei `print(a, b)` automatisch.' },
      6: { bild: 'Zeile 4: das Gewicht.' },
      7: { bild: 'Zeile 5: Das Komma steht **im** Text, darum wird es mitgedruckt.', beruf: 'Ein Komma innerhalb der Anführungszeichen ist ein ganz normales Zeichen des Texts.' },
      8: { bild: 'Das Etikett klebt, der Karton fährt weiter.', beruf: 'Die Anweisungen liefen von oben nach unten, jede genau einmal: eine **Sequenz**.' }
    },
    aufgaben: [
      {
        titel: 'Kommentar und Komma',
        text: 'Der Lieferschein braucht oben eine Notiz für die Kollegen, die **nicht** mitgedruckt wird, und eine Zeile mit dem Inhalt. Gedruckt werden soll genau:\n\n`Auftrag: 10427`\n`Inhalt: 2 x RAM`\n\nDas Komma ist der Kleber zwischen den Teilen einer Zeile: Wo es **außerhalb** der Anführungszeichen steht, druckt der Drucker ein Leerzeichen.',
        geruest: 'ALGORITHMUS Lieferschein\n...\nAUSGABE "Auftrag:", 10427\nAUSGABE ...\nENDE',
        vorschlaege: [
          ['// Lieferschein für den Kunden', 'Lieferschein für den Kunden', 'AUSGABE "Lieferschein für den Kunden"'],
          ['"Inhalt:", 2, "x RAM"', '"Inhalt:, 2, x RAM"', 'Inhalt:, 2, "x RAM"']
        ],
        faelle: [{ name: null, aus: 'Auftrag: 10427\nInhalt: 2 x RAM' }],
        loesung: 'ALGORITHMUS Lieferschein\n// Lieferschein für den Kunden\nAUSGABE "Auftrag:", 10427\nAUSGABE "Inhalt:", 2, "x RAM"\nENDE',
        java: [
          'public class Lieferschein {',
          '    public static void main(String[] args) {',
          '        // Lieferschein für den Kunden',
          '        System.out.println("Auftrag: " + 10427);',
          '        System.out.println("Inhalt: " + 2 + " x RAM");',
          '    }',
          '}'
        ],
        python: [
          '# Lieferschein für den Kunden',
          'print("Auftrag:", 10427)',
          'print("Inhalt:", 2, "x RAM")'
        ],
        bild(v, ev, i, all, x) { const z = etikett(v, ev, x, 'LIEFERSCHEIN · AUSGABE', true); endkontrolle(z, ev, x, 'LIEFERSCHEIN STIMMT'); return z; },
        hud(v, ev) { return [['Gedruckt', gedruckt(ev).length + ' Zeilen']]; },
        tipp: 'Alles hinter `//` ist eine Notiz für Menschen. Ohne die Schrägstriche hält der Ablauf den Satz für eine Anweisung. Und Text gehört in Anführungszeichen, das Komma **zwischen** die Teile.',
        erklaerung: 'Ein **Kommentar** (`//`, in Python `#`) erklärt, ändert aber nichts am Ablauf. `AUSGABE "Inhalt:", 2, "x RAM"` setzt drei Teile mit je einem Leerzeichen zusammen. Steht das Komma **innerhalb** der Anführungszeichen, ist es Teil des Texts und wird mitgedruckt. Ohne Anführungszeichen sucht der Ablauf eine Variable namens `Inhalt`.'
      },
      {
        titel: 'Die Gewichtszeile',
        text: 'Auf dem Etikett fehlt das Gewicht. Gedruckt werden soll genau `Gewicht: 12 kg`, mit je einem Leerzeichen. Du kannst die Zeile auch selbst tippen, statt sie auszuwählen.',
        geruest: 'AUSGABE "IT-Fabrik Versand"\nAUSGABE "Auftrag:", 10427\n...\nAUSGABE "Vorsicht, zerbrechlich!"',
        vorschlaege: [['AUSGABE "Gewicht:", 12, "kg"', 'AUSGABE "Gewicht:" 12 "kg"', 'AUSGABE "Gewicht: 12kg"', 'AUSGABE Gewicht:, 12, kg']],
        faelle: [{ name: null, aus: 'IT-Fabrik Versand\nAuftrag: 10427\nGewicht: 12 kg\nVorsicht, zerbrechlich!' }],
        loesung: 'AUSGABE "IT-Fabrik Versand"\nAUSGABE "Auftrag:", 10427\nAUSGABE "Gewicht:", 12, "kg"\nAUSGABE "Vorsicht, zerbrechlich!"',
        java: [
          'public class Gewicht {',
          '    public static void main(String[] args) {',
          '        System.out.println("IT-Fabrik Versand");',
          '        System.out.println("Auftrag: " + 10427);',
          '        System.out.println("Gewicht: " + 12 + " kg");',
          '        System.out.println("Vorsicht, zerbrechlich!");',
          '    }',
          '}'
        ],
        python: [
          'print("IT-Fabrik Versand")',
          'print("Auftrag:", 10427)',
          'print("Gewicht:", 12, "kg")',
          'print("Vorsicht, zerbrechlich!")'
        ],
        bild(v, ev, i, all, x) { const z = etikett(v, ev, x, 'ETIKETT · AUSGABE', true); endkontrolle(z, ev, x, 'ETIKETT STIMMT'); return z; },
        hud(v, ev) { return [['Gedruckt', gedruckt(ev).length + ' Zeilen']]; },
        tipp: 'Zwischen zwei Teilen einer Ausgabe steht immer ein Komma, sonst weiß der Ablauf nicht, wo ein Teil endet. Und `"12kg"` in einem Stück druckt kein Leerzeichen.',
        erklaerung: 'Drei Teile, zwei Kommas: `"Gewicht:"`, `12`, `"kg"`. Das Komma wird zum Leerzeichen, die Anführungszeichen verschwinden beim Drucken. In Java schreibst du `"Gewicht: " + 12 + " kg"` und setzt die Leerzeichen selbst, in Python `print("Gewicht:", 12, "kg")`.'
      }
    ],
    falle: 'Wo steht das Komma? `AUSGABE "Menge:", 2` druckt `Menge: 2`. `AUSGABE "Menge:, 2"` druckt `Menge:, 2`, weil das Komma im Text steht. In Vorhersage-Aufgaben entscheidet genau dieses Zeichen.',
    challenge: {
      typ: 'reihe',
      frage: 'Der Drucker soll genau dieses Etikett drucken:\n\n`Von: IT-Fabrik, Halle 3`\n`An: Kim Berger, Hafenstraße 8`\n`Inhalt: Gaming-PC`\n`Vorsicht, zerbrechlich!`\n\nLeg die Anweisungen in die richtige Reihenfolge. Nicht jeder Baustein gehört hinein, die Bühne druckt mit.',
      teile: [
        { t: '`AUSGABE "Von: IT-Fabrik, Halle 3"`' },
        { t: '`AUSGABE "An: Kim Berger, Hafenstraße 8"`' },
        { t: '`AUSGABE "Inhalt:", "Gaming-PC"`' },
        { t: '`AUSGABE "Vorsicht, zerbrechlich!"`' },
        { t: '`AUSGABE Vorsicht, zerbrechlich!`', warum: 'Ohne Anführungszeichen sucht der Ablauf Variablen namens `Vorsicht` und `zerbrechlich` und bricht ab. Text gehört immer in Anführungszeichen.' },
        { t: '`AUSGABE "Inhalt:, Gaming-PC"`', warum: 'Das Komma steht im Text und wird mitgedruckt: `Inhalt:, Gaming-PC`.' }
      ],
      loesung: [0, 1, 2, 3],
      erklaerung: 'Eine **Sequenz** läuft von oben nach unten, jede Anweisung genau einmal. Darum druckt der Drucker genau in der Reihenfolge, in der die Zeilen stehen.'
    }
  });

  /* ---------- Variablen und Eingabe: Fächer im Lagerregal ---------- */
  const VAR_ORDNUNG = ['artikel', 'preisInCent', 'menge', 'VERSAND_IN_CENT', 'rabattInCent', 'gesamt'];
  function faecher(namen, xs, v, neu) {
    return namen.filter((n) => v[n] !== undefined).map((n) => ({ id: 'f-' + n, x: xs[namen.indexOf(n)], name: n, anzahl: wert(v[n]), akt: neu.includes(n) }));
  }
  const TEIL_VON = (w) => F.TYP[w] || (typeof w === 'string' && /SSD/.test(w) ? 'ssd' : 'board');
  SW.szene({
    welt: 'factory', thema: 'pseudo-vars',
    titel: 'Fächer im Lagerregal',
    kurz: 'Jede Variable ist ein beschriftetes Fach im Regal: Das Etikett ist ihr Name, der Inhalt ihr Wert. Der Shop merkt sich Artikel, Preis und Menge, zählt eins dazu, liest den Rabatt ein und rechnet den Gesamtpreis.',
    pseudo: [
      'artikel <- "SSD 1 TB"',
      'preisInCent <- 6490',
      'menge <- 2',
      'menge <- menge + 1',
      'VERSAND_IN_CENT <- 495',
      'EINGABE rabattInCent',
      'gesamt <- preisInCent * menge + VERSAND_IN_CENT - rabattInCent',
      'AUSGABE artikel, "x", menge, "=", gesamt, "Cent"'
    ].join('\n'),
    faelle: [{ name: '500 Cent Rabatt', eingaben: ['500'] }, { name: 'ohne Rabatt', eingaben: ['0'] }],
    languages: {
      java: [
        'import java.util.Scanner;',
        '',
        'public class Lagerregal {',
        '    public static void main(String[] args) {',
        '        String artikel = "SSD 1 TB";  @1',
        '        int preisInCent = 6490;  @2',
        '        int menge = 2;  @3',
        '        menge = menge + 1;  @4',
        '        final int VERSAND_IN_CENT = 495;  @5',
        '        Scanner sc = new Scanner(System.in);',
        '        int rabattInCent = sc.nextInt();  @6',
        '        int gesamt = preisInCent * menge + VERSAND_IN_CENT - rabattInCent;  @7',
        '        System.out.println(artikel + " x " + menge + " = " + gesamt + " Cent");  @8',
        '    }',
        '}'
      ],
      python: [
        'artikel = "SSD 1 TB"  @1',
        'preis_in_cent = 6490  @2',
        'menge = 2  @3',
        'menge = menge + 1  @4',
        'VERSAND_IN_CENT = 495  @5',
        'rabatt_in_cent = int(input())  @6',
        'gesamt = preis_in_cent * menge + VERSAND_IN_CENT - rabatt_in_cent  @7',
        'print(artikel, "x", menge, "=", gesamt, "Cent")  @8'
      ]
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) {
        const paare = [[999, 1999], [999, 999], [1999, 999], [999, undefined]][x.wahl];
        const z = { laeuft: 0, bannerY: 228, teile: [], warn: '', ok: '', stationen: [], ablagen: [{ id: 'f-a', x: 330, name: 'a', anzahl: wert(paare[0]) }, { id: 'f-b', x: 630, name: 'b', anzahl: paare[1] === undefined ? '(leer)' : wert(paare[1]) }] };
        if (x.wahl === 0) z.ok = 'b <- a HAT DEN WERT KOPIERT'; else z.warn = x.wahl === 3 ? 'b WURDE DOCH BEFÜLLT' : 'SO STEHT ES NICHT IM REGAL';
        return z;
      }
      const xs = VAR_ORDNUNG.map((n, k) => 85 + k * 158), neu = ev ? geaendert(v, all, i) : [];
      const z = { laeuft: 0.15, bannerY: 228, teile: [], warn: '', ok: '', stationen: [], ablagen: faecher(VAR_ORDNUNG, xs, v, neu) };
      const n = typeof v.menge === 'number' ? Math.max(0, Math.min(5, v.menge)) : 0;
      for (let k = 0; k < n; k++) z.teile.push({ id: 'ssd' + k, typ: 'ssd', x: 140 + k * 120, label: k === 0 && v.preisInCent !== undefined ? euro(v.preisInCent) : '' });
      if (v.gesamt !== undefined) z.teile.push({ id: 'karton', typ: 'karton', x: 820, label: euro(v.gesamt) });
      if (ev && ev.end && !ev.error) z.ok = 'ZU ZAHLEN: ' + euro(v.gesamt);
      if (ev && ev.error) z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1);
      return z;
    },
    hud(v) { return [['menge', wert(v.menge)], ['rabattInCent', wert(v.rabattInCent)], ['gesamt', v.gesamt !== undefined ? v.gesamt + ' ct' : '–']]; },
    metapher: 'Das **Regal** ist der Speicher, jedes **Fach** eine Variable: Das Etikett ist der Name, der Inhalt der Wert. In einem Fach liegt immer genau ein Wert. Legst du einen neuen hinein, ist der alte weg.',
    beruf: 'Variablen halten alles, was ein Programm sich merken muss: Warenkorb, Login-Zähler, Lagerbestand. Prüfungsrelevant: Zuweisung von rechts nach links, Datentypen (int, double, String, boolean), Konstanten und Geld in Cent.',
    notizen: {
      1: { bild: 'Das erste Fach bekommt ein Etikett und einen Inhalt: den Artikelnamen.', beruf: 'Text in Anführungszeichen ist ein **String**. Java verlangt den Datentyp (`String artikel`), im Pseudocode und in Python ergibt er sich aus dem Wert.' },
      2: { bild: 'Der Preis in Cent: eine ganze Zahl.', beruf: 'Geld in ganzen **Cent** (Java `int`) statt als Kommazahl: 0,1 + 0,2 ist im Rechner nicht genau 0,3, und bei Geld darf kein Cent verloren gehen.' },
      3: { bild: 'Zwei SSDs liegen im Korb.', beruf: 'Die **Zuweisung** `<-` legt den Wert rechts in das Fach links. Java und Python schreiben dafür ein einfaches `=`.' },
      4: { bild: 'Erst rechts rechnen (2 + 1), dann ins Fach: Die alte 2 fliegt raus.', beruf: '`menge <- menge + 1` ist kein Widerspruch: Rechts wird mit dem **alten** Wert gerechnet, erst dann wird zugewiesen. Java kennt dafür auch `menge++`, Python `menge += 1`.' },
      5: { bild: 'Ein Fach, das sich nie ändern soll: der Versandpreis.', beruf: 'Eine **Konstante** schreibt man in Großbuchstaben. Java sichert sie mit `final` ab, Python verlässt sich auf die Schreibweise.' },
      6: { bild: 'Der Kunde tippt seinen Rabatt ein, das Fach wird befüllt.', beruf: '`EINGABE` liest einen Wert ein, in Java über `Scanner`, in Python über `int(input())`. `input()` liefert Text, `int()` macht daraus eine Zahl.' },
      7: { bild: 'Die Kasse liest vier Fächer und füllt ein neues.', beruf: '**Punkt vor Strich**: erst `preisInCent * menge`, dann Versand dazu, dann Rabatt ab. Lesen nimmt nichts aus dem Fach heraus.' },
      8: { bild: 'Der Bon: Text und Zahlen, mit Leerzeichen dazwischen.' }
    },
    aufgaben: [
      {
        titel: 'Zwei Fächer tauschen',
        text: 'Im linken Fach liegt eine GPU, im rechten RAM. Die beiden sollen die Plätze tauschen. Weil in jedes Fach nur **ein** Teil passt, brauchst du ein **Hilfsfach** `tmp`: wie beim Umräumen, wenn du eine Hand frei brauchst. Geprüft wird auch mit einer SSD im linken Fach.',
        geruest: 'links <- "GPU"\nrechts <- "RAM"\ntmp <- ...\nlinks <- rechts\nrechts <- ...\nAUSGABE "links:", links, "| rechts:", rechts',
        vorschlaege: [
          ['links', 'rechts', '"RAM"'],
          ['tmp', 'links', 'rechts']
        ],
        faelle: [
          { name: 'GPU und RAM', aus: 'links: RAM | rechts: GPU' },
          { name: 'SSD und RAM', ersetze: [['"GPU"', '"SSD"']], aus: 'links: RAM | rechts: SSD' }
        ],
        loesung: 'links <- "GPU"\nrechts <- "RAM"\ntmp <- links\nlinks <- rechts\nrechts <- tmp\nAUSGABE "links:", links, "| rechts:", rechts',
        java: [
          'public class Tauschen {',
          '    public static void main(String[] args) {',
          '        String links = "GPU";',
          '        String rechts = "RAM";',
          '        String tmp = links;   // Hilfsfach',
          '        links = rechts;',
          '        rechts = tmp;',
          '        System.out.println("links: " + links + " | rechts: " + rechts);',
          '    }',
          '}'
        ],
        python: [
          'links = "GPU"',
          'rechts = "RAM"',
          'tmp = links   # Hilfsfach; Python kann auch: links, rechts = rechts, links',
          'links = rechts',
          'rechts = tmp',
          'print("links:", links, "| rechts:", rechts)'
        ],
        bild(v, ev, i, all, x) {
          const namen = ['links', 'tmp', 'rechts'], xs = [200, 480, 760], neu = ev ? geaendert(v, all, i) : [];
          const z = { laeuft: 0, bannerY: 228, teile: [], warn: '', ok: '', stationen: [], ablagen: faecher(namen, xs, v, neu) };
          namen.forEach((n, k) => { if (typeof v[n] === 'string') z.teile.push({ id: 't-' + n, typ: TEIL_VON(v[n]), x: xs[k], label: v[n], status: neu.includes(n) ? 'scan' : 'ok' }); });
          endkontrolle(z, ev, x, 'GETAUSCHT, NICHTS VERLOREN');
          return z;
        },
        hud(v) { return [['links', wert(v.links)], ['tmp', wert(v.tmp)], ['rechts', wert(v.rechts)]]; },
        tipp: 'Sobald `links <- rechts` läuft, ist die GPU aus dem linken Fach verschwunden. Was musst du **vorher** in Sicherheit bringen, und woher holst du es danach zurück?',
        erklaerung: '`tmp <- links` legt eine **Kopie** der GPU ins Hilfsfach. Dann darf `links` überschrieben werden, und `rechts <- tmp` holt die GPU zurück. Ohne Hilfsfach stünde am Ende zweimal RAM im Regal: Eine Zuweisung **ersetzt** den alten Inhalt, sie verschiebt nichts. Python kennt dafür die Kurzform `links, rechts = rechts, links`.'
      },
      {
        titel: 'Wareneingang',
        text: 'Eine Lieferung kommt an. Das Programm liest zuerst den **Bestand** im Regal ein, dann die **gelieferte Menge**, und schreibt den neuen Bestand zurück ins Fach. Geprüft wird mit 40 + 12 Stück und mit einem leeren Regal (0 + 5).',
        geruest: 'EINGABE bestand\n...\nbestand <- ...\nAUSGABE "Neuer Bestand:", bestand',
        vorschlaege: [
          ['EINGABE lieferung', 'lieferung <- 0', 'AUSGABE lieferung'],
          ['bestand + lieferung', 'lieferung', 'bestand + 1']
        ],
        faelle: [
          { name: '40 im Regal, 12 geliefert', eingaben: ['40', '12'], aus: 'Neuer Bestand: 52' },
          { name: 'leeres Regal, 5 geliefert', eingaben: ['0', '5'], aus: 'Neuer Bestand: 5' }
        ],
        loesung: 'EINGABE bestand\nEINGABE lieferung\nbestand <- bestand + lieferung\nAUSGABE "Neuer Bestand:", bestand',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Wareneingang {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int bestand = sc.nextInt();',
          '        int lieferung = sc.nextInt();',
          '        bestand = bestand + lieferung;',
          '        System.out.println("Neuer Bestand: " + bestand);',
          '    }',
          '}'
        ],
        python: [
          'bestand = int(input())',
          'lieferung = int(input())',
          'bestand = bestand + lieferung',
          'print("Neuer Bestand:", bestand)'
        ],
        bild(v, ev, i, all, x) {
          const neu = ev ? geaendert(v, all, i) : [], gebucht = neu.includes('bestand') && v.lieferung !== undefined || gedruckt(ev).length > 0;
          const z = { laeuft: 0.3, bannerY: 228, teile: [], warn: '', ok: '', stationen: [], ablagen: faecher(['bestand', 'lieferung'], [280, 680], v, neu) };
          if (v.lieferung !== undefined) z.teile.push({ id: 'lieferung', typ: 'karton', x: gebucht ? 280 : 680, label: gebucht ? 'eingelagert' : v.lieferung + ' Stück' });
          endkontrolle(z, ev, x, 'BESTAND STIMMT');
          return z;
        },
        hud(v) { return [['bestand', wert(v.bestand)], ['lieferung', wert(v.lieferung)]]; },
        tipp: 'Jede Zahl, die von außen kommt, braucht ihre eigene `EINGABE`. Und der neue Bestand ist der alte **plus** die Lieferung, nicht nur die Lieferung.',
        erklaerung: '`bestand <- bestand + lieferung` liest den alten Wert, rechnet und legt das Ergebnis zurück ins selbe Fach. Mit `lieferung` allein wären die 40 Stück im Regal verloren. Eine fest eingetragene `0` als Lieferung würde jede Lieferung verschlucken, und `AUSGABE lieferung` liest ein Fach, in das noch nie etwas gelegt wurde: Laufzeitfehler.'
      }
    ],
    falle: 'Lesen vor Schreiben. Eine Variable muss einen Wert haben, bevor sie gelesen wird. Steht `summe <- preis * menge` vor `menge <- 2`, bricht der Ablauf ab. Und `b <- a` kopiert den Wert: Ändert sich `a` danach, bleibt `b`, wie es war.',
    challenge: {
      typ: 'wahl',
      frage: 'Was liegt nach diesen drei Zeilen in den Fächern `a` und `b`?\n\n`a <- 1999`\n`b <- a`\n`a <- 999`\n\nBeim Auswählen zeigt die Bühne das Regal so, wie die Antwort es behauptet.',
      optionen: [
        { t: '`a` = 999, `b` = 1999', ok: true, warum: '`b <- a` legt eine **Kopie** von 1999 in Fach `b`. Dass `a` danach 999 bekommt, ändert `b` nicht.' },
        { t: '`a` = 999, `b` = 999', warum: 'Das wäre so, wenn `b` dauerhaft an `a` hinge. Eine Zuweisung kopiert aber nur den Wert, der **in diesem Moment** in `a` liegt.' },
        { t: '`a` = 1999, `b` = 999', warum: 'Vertauscht. Die letzte Zeile schreibt in `a`, nicht in `b`.' },
        { t: '`a` = 999, `b` ist leer', warum: '`b <- a` hat `b` befüllt. Leer wäre nur ein Fach, in das nie etwas gelegt wurde.' }
      ],
      erklaerung: 'Merksatz: Die Zuweisung kopiert den Wert von rechts nach links, zum Zeitpunkt der Zeile.'
    }
  });

  /* ---------- Rechnen und Vergleichen: Kartons packen mit DIV und MOD ---------- */
  function packBild(v, ev, i, all, x) {
    const z = { laeuft: 0.2, teile: [], warn: '', ok: '', stationen: [], ablagen: [] };
    const art = typeof v.artikel === 'number' ? Math.max(0, Math.min(9, v.artikel)) : 0;
    const gepackt = typeof v.kartons === 'number' && Number.isInteger(v.kartons), kasse = v.summeInCent !== undefined;
    const rest = typeof v.rest === 'number' && Number.isInteger(v.rest) ? Math.max(0, Math.min(8, v.rest)) : null;
    if (!gepackt) for (let k = 0; k < art; k++) z.teile.push({ id: 'p' + k, typ: 'ram', x: 90 + k * 100, index: k + 1 });
    else {
      const nK = Math.max(0, Math.min(3, v.kartons));
      for (let k = 0; k < nK; k++) z.teile.push({ id: 'k' + k, typ: 'karton', x: 560 + k * 130, label: 'voll: ' + v.proKarton });
      const r = rest === null ? Math.max(0, art - nK * (v.proKarton || 0)) : rest, rx = kasse ? [100, 190, 280] : [120, 220, 320];
      for (let k = 0; k < Math.min(3, r); k++) z.teile.push({ id: 'p' + (art - 1 - k), typ: 'ram', x: rx[k], label: k === 0 && rest !== null ? 'Rest' : '' });
    }
    if (kasse) {
      const anz = v.euro !== undefined ? v.euro + ' €' + (v.cent !== undefined ? ' ' + v.cent + ' ct' : '') : String(v.summeInCent);
      z.stationen.push({ id: 'kasse', x: 380, name: 'KASSE', anzeige: anz, led: v.versandfrei === true ? 'gruen' : v.versandfrei === false ? 'gelb' : 'aus', scan: v.cent === undefined && v.euro !== undefined ? 1 : 0 });
    }
    if (ev && ev.error) z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1);
    else if (ev && ev.end && kasse) z.ok = v.versandfrei ? 'VERSANDFREI' : 'NOCH ' + euro(5000 - v.summeInCent) + ' BIS VERSANDFREI';
    return z;
  }
  SW.szene({
    welt: 'factory', thema: 'pseudo-ops',
    titel: 'Kartons packen mit DIV und MOD',
    kurz: 'Sieben RAM-Riegel, drei passen in einen Karton: `DIV` zählt die vollen Kartons, `MOD` die Riegel, die übrig bleiben. An der Kasse zerlegen dieselben zwei Operatoren den Cent-Betrag in Euro und Cent, und ein Vergleich entscheidet über den Versand.',
    pseudo: [
      'artikel <- 7',
      'proKarton <- 3',
      'kartons <- artikel DIV proKarton',
      'rest <- artikel MOD proKarton',
      'AUSGABE kartons, "volle Kartons,", rest, "Teile übrig"',
      'summeInCent <- 3998',
      'euro <- summeInCent DIV 100',
      'cent <- summeInCent MOD 100',
      'AUSGABE "Preis:", euro, "Euro und", cent, "Cent"',
      'versandfrei <- summeInCent >= 5000'
    ].join('\n'),
    faelle: [
      { name: '7 Teile, 3 pro Karton' },
      { name: '9 Teile, 3 pro Karton', ersetze: [['artikel <- 7', 'artikel <- 9'], ['artikel = 7', 'artikel = 9']] }
    ],
    languages: {
      java: [
        'public class Kartons {',
        '    public static void main(String[] args) {',
        '        int artikel = 7;  @1',
        '        int proKarton = 3;  @2',
        '        int kartons = artikel / proKarton;  @3',
        '        int rest = artikel % proKarton;  @4',
        '        System.out.println(kartons + " volle Kartons, " + rest + " Teile übrig");  @5',
        '        int summeInCent = 3998;  @6',
        '        int euro = summeInCent / 100;  @7',
        '        int cent = summeInCent % 100;  @8',
        '        System.out.println("Preis: " + euro + " Euro und " + cent + " Cent");  @9',
        '        boolean versandfrei = summeInCent >= 5000;  @10',
        '    }',
        '}'
      ],
      python: [
        'artikel = 7  @1',
        'pro_karton = 3  @2',
        'kartons = artikel // pro_karton  @3',
        'rest = artikel % pro_karton  @4',
        'print(kartons, "volle Kartons,", rest, "Teile übrig")  @5',
        'summe_in_cent = 3998  @6',
        'euro = summe_in_cent // 100  @7',
        'cent = summe_in_cent % 100  @8',
        'print("Preis:", euro, "Euro und", cent, "Cent")  @9',
        'versandfrei = summe_in_cent >= 5000  @10'
      ]
    },
    bild: packBild,
    hud(v) { return [['kartons', wert(v.kartons)], ['rest', wert(v.rest)], ['euro / cent', v.euro !== undefined ? v.euro + ' / ' + wert(v.cent) : '–'], ['versandfrei', wert(v.versandfrei)]]; },
    metapher: '**DIV** ist der Packer: Er füllt so viele Kartons, wie voll werden, und fragt nicht nach dem Rest. **MOD** ist der Blick auf das Band danach: Was liegt noch da? Zusammen geben sie die ganze Wahrheit über 7 geteilt durch 3.',
    beruf: 'DIV und MOD stecken überall, wo aufgeteilt wird: Beträge in Euro und Cent, Artikel auf Kartons, Sekunden in Minuten, gerade oder ungerade Zahlen. Vergleiche ergeben Wahrheitswerte, die später Entscheidungen steuern.',
    notizen: {
      1: { bild: 'Sieben RAM-Riegel liegen auf dem Band.' },
      2: { bild: 'In einen Karton passen drei.' },
      3: { bild: 'Der Packer füllt zwei Kartons. Der siebte Riegel passt nicht mehr hinein.', beruf: '`DIV` teilt **ganzzahlig** und schneidet den Rest ab: 7 DIV 3 = 2. In Java macht `/` das automatisch, wenn beide Zahlen `int` sind, Python schreibt `//`.' },
      4: { bild: 'Der Rest: ein Riegel bleibt übrig.', beruf: '`MOD` (**Modulo**) liefert den Rest der Division: 7 MOD 3 = 1. Java und Python schreiben `%`. Probe: 2 · 3 + 1 = 7.' },
      5: { bild: 'Die Packliste geht raus.' },
      6: { bild: 'An der Kasse: 3998 Cent.' },
      7: { bild: 'Ganze Euro: 3998 DIV 100 = 39.', beruf: 'Dasselbe Prinzip wie bei den Kartons: 100 Cent passen in einen Euro.' },
      8: { bild: 'Restliche Cent: 3998 MOD 100 = 98.' },
      9: { bild: 'Das Display zeigt 39 Euro und 98 Cent.' },
      10: { bild: 'Vergleich: Ist der Warenwert mindestens 50 Euro? Die LED sagt es.', beruf: 'Ein **Vergleich** ergibt einen **Wahrheitswert** (boolean): WAHR oder FALSCH. Gleichheit prüft der Pseudocode mit `=`, Java und Python mit `==`.' }
    },
    aufgaben: [
      {
        titel: 'Euro und Cent für das Display',
        text: 'Das Kassendisplay zeigt Euro und Cent getrennt. Der Preis kommt in Cent herein. Setz in jede Lücke den passenden Operator: Wie viele **ganze** Hunderter passen hinein, und was bleibt **übrig**? Geprüft wird mit 3998, 22905 und 500 Cent.',
        geruest: 'EINGABE preisInCent\neuro <- preisInCent ... 100\ncent <- preisInCent ... 100\nAUSGABE euro, "Euro", cent, "Cent"',
        vorschlaege: [
          ['DIV', 'MOD', '/'],
          ['MOD', 'DIV', '/']
        ],
        faelle: [
          { name: '3998 Cent', eingaben: ['3998'], aus: '39 Euro 98 Cent' },
          { name: '22905 Cent', eingaben: ['22905'], aus: '229 Euro 5 Cent' },
          { name: 'glatt: 500 Cent', eingaben: ['500'], aus: '5 Euro 0 Cent' }
        ],
        loesung: 'EINGABE preisInCent\neuro <- preisInCent DIV 100\ncent <- preisInCent MOD 100\nAUSGABE euro, "Euro", cent, "Cent"',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Display {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int preisInCent = sc.nextInt();',
          '        int euro = preisInCent / 100;   // int durch int: ganzzahlig',
          '        int cent = preisInCent % 100;',
          '        System.out.println(euro + " Euro " + cent + " Cent");',
          '    }',
          '}'
        ],
        python: [
          'preis_in_cent = int(input())',
          'euro = preis_in_cent // 100',
          'cent = preis_in_cent % 100',
          'print(euro, "Euro", cent, "Cent")'
        ],
        bild(v, ev, i, all, x) {
          const neu = ev ? geaendert(v, all, i) : [];
          const z = { laeuft: 0.1, teile: [], warn: '', ok: '', ablagen: faecher(['euro', 'cent'], [170, 790], v, neu),
            stationen: [{ id: 'kasse', x: 480, name: 'DISPLAY', anzeige: v.euro !== undefined ? v.euro + ' €' + (v.cent !== undefined ? ' ' + v.cent + ' ct' : '') : v.preisInCent !== undefined ? v.preisInCent + ' ct' : '–', led: ev && ev.error ? 'rot' : v.cent !== undefined ? 'gruen' : 'gelb', scan: neu.length ? 1 : 0 }] };
          if (v.preisInCent !== undefined) z.teile.push({ id: 'karton', typ: 'karton', x: 480, label: v.preisInCent + ' ct' });
          endkontrolle(z, ev, x, 'DISPLAY ZEIGT EURO UND CENT');
          return z;
        },
        hud(v) { return [['preisInCent', wert(v.preisInCent)], ['euro', wert(v.euro)], ['cent', wert(v.cent)]]; },
        tipp: '100 Cent passen in einen Euro, so wie 3 Riegel in einen Karton. Welcher Operator zählt die vollen „Kartons“, welcher den Rest? `/` liefert eine Kommazahl, die auf einem Euro-Display nichts verloren hat.',
        erklaerung: '`preisInCent DIV 100` zählt die ganzen Euro, `preisInCent MOD 100` liefert die restlichen Cent: 22905 sind 229 Euro und 5 Cent. In Java teilt `/` bei zwei `int` ganzzahlig, der Rest kommt mit `%`. Python schreibt `//` und `%`, ein einfaches `/` ergäbe dort 229.05.'
      },
      {
        titel: 'Rabatt auf alles',
        text: 'Auf die **ganze** Bestellung, Versand inklusive, gibt es 10 % Rabatt: Der Kunde zahlt 90 % der Summe. Die Kasse rechnet `… * 90 DIV 100`. Entscheide, was vor dem `* 90` steht. Denk an **Punkt vor Strich**: Klammern sind wie ein Karton, alles darin wird zuerst zusammengepackt. Geprüft wird mit 4000 und 10000 Cent Warenwert.',
        geruest: 'EINGABE preis\nversand <- 495\ngesamt <- ... * 90 DIV 100\nAUSGABE "Zu zahlen:", gesamt, "Cent"',
        vorschlaege: [['(preis + versand)', 'preis + versand', 'preis']],
        faelle: [
          { name: '4000 Cent Warenwert', eingaben: ['4000'], aus: 'Zu zahlen: 4045 Cent' },
          { name: '10000 Cent Warenwert', eingaben: ['10000'], aus: 'Zu zahlen: 9445 Cent' }
        ],
        loesung: 'EINGABE preis\nversand <- 495\ngesamt <- (preis + versand) * 90 DIV 100\nAUSGABE "Zu zahlen:", gesamt, "Cent"',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Rabatt {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int preis = sc.nextInt();',
          '        int versand = 495;',
          '        int gesamt = (preis + versand) * 90 / 100;',
          '        System.out.println("Zu zahlen: " + gesamt + " Cent");',
          '    }',
          '}'
        ],
        python: [
          'preis = int(input())',
          'versand = 495',
          'gesamt = (preis + versand) * 90 // 100',
          'print("Zu zahlen:", gesamt, "Cent")'
        ],
        bild(v, ev, i, all, x) {
          const neu = ev ? geaendert(v, all, i) : [];
          const z = { laeuft: 0.2, teile: [], warn: '', ok: '', ablagen: faecher(['preis', 'versand'], [110, 225], v, neu),
            stationen: [{ id: 'kasse', x: 650, name: 'KASSE −10 %', anzeige: v.gesamt !== undefined ? euro(v.gesamt) : '–', led: ev && ev.error ? 'rot' : v.gesamt !== undefined ? 'gruen' : 'aus', scan: neu.includes('gesamt') ? 1 : 0 }] };
          if (v.preis !== undefined) z.teile.push({ id: 'ware', typ: 'karton', x: v.gesamt !== undefined ? 650 : 110, label: v.gesamt !== undefined ? euro(v.gesamt) : euro(v.preis) });
          if (v.versand !== undefined) z.teile.push({ id: 'versand', typ: 'board', x: v.gesamt !== undefined ? 800 : 240, label: v.gesamt !== undefined ? 'mit drin' : '+ ' + euro(v.versand) });
          endkontrolle(z, ev, x, 'RABATT AUF ALLES, VERSAND INKLUSIVE');
          return z;
        },
        hud(v) { return [['preis', wert(v.preis)], ['versand', wert(v.versand)], ['gesamt', wert(v.gesamt)]]; },
        tipp: 'Ohne Klammer rechnet die Kasse zuerst `versand * 90 DIV 100` und zählt erst danach den Preis dazu: Der Rabatt gilt dann nur fürs Porto.',
        erklaerung: '**Punkt vor Strich** gilt auch im Code: `*`, `/`, `DIV` und `MOD` binden stärker als `+` und `-`. Die Klammer `(preis + versand)` bildet zuerst die Summe, dann wird rabattiert: 4495 · 90 DIV 100 = 4045. Ohne Klammer kämen 4445 heraus, und `preis` allein vergisst den Versand ganz.'
      }
    ],
    falle: '`DIV` und `/` verwechseln. `7 / 2` ist 3.5, `7 DIV 2` ist 3. In Java ist `7 / 2` bei zwei `int` ebenfalls 3, erst `7.0 / 2` ergibt 3.5. Python unterscheidet `/` (3.5) und `//` (3). Prüfungsaufgaben fragen genau diese Stelle gern ab.',
    challenge: {
      typ: 'luecke',
      frage: 'Ein Karton fasst 4 Teile, auf dem Band liegen 11. Setze die Operatoren so ein, dass die Packliste stimmt: Wie viele Kartons werden voll, wie viele Teile bleiben übrig? Geprüft wird auch mit 8 Teilen.',
      vorlage: 'artikel <- 11\nproKarton <- 4\nkartons <- artikel {{a}} proKarton\nrest <- artikel {{b}} proKarton\nAUSGABE kartons, "volle Kartons,", rest, "Teile übrig"',
      luecken: { a: ['DIV', 'MOD', '/', '*'], b: ['MOD', 'DIV', '/', '*'] },
      loesung: { a: 'DIV', b: 'MOD' },
      faelle: [{ name: '11 Teile' }, { name: '8 Teile', ersetze: [['artikel <- 11', 'artikel <- 8']] }],
      ziel(res) {
        if (res.error) return 'Laufzeitfehler: ' + res.error.msg;
        const a = res.vars.artikel, p = res.vars.proKarton, k = res.vars.kartons, r = res.vars.rest;
        if (k === Math.floor(a / p) && r === a % p) return true;
        if (!Number.isInteger(k)) return 'Es gibt keine ' + k + ' Kartons. Halbe Kartons verschickt niemand: Gezählt werden nur die vollen.';
        return k + ' volle Kartons und ' + r + ' übrig passt nicht zu ' + a + ' Teilen: Probe ' + k + ' · ' + p + ' + ' + r + ' = ' + (k * p + r) + '.';
      },
      tipp: 'Probe rechnen: volle Kartons mal 4 plus Rest muss wieder 11 ergeben.',
      erklaerung: '11 DIV 4 = 2 volle Kartons, 11 MOD 4 = 3 Teile übrig. Probe: 2 · 4 + 3 = 11. Bei 8 Teilen sind es 2 Kartons und kein Rest.'
    }
  });

  /* ---------- Entscheidungen: die Weiche am Prüfstand ---------- */
  // „Prüfe: temperatur > 90. Ergebnis: FALSCH …“ → kurze Anzeige für das Stationsdisplay
  function pruefAnzeige(ev) {
    const m = ev && /^Prüfe: (.+?)\. Ergebnis: (WAHR|FALSCH)/.exec(ev.msg || '');
    if (!m) return null;
    const rest = m[1].replace(/^[A-Za-zÄÖÜäöüß_]\w*\s*/, ''), ja = m[2] === 'WAHR';
    return { wahr: ja, text: rest.length <= 6 && !/\s(UND|ODER)\s/.test(m[1]) ? rest + (ja ? ' JA' : ' NEIN') : m[2] };
  }
  // cfg: station, typ, wert(v) → Etikett, ziel(v, aus) → Schlüssel, ziele [[Schlüssel, Palettenname, LED]], defekt(v)
  function weicheBild(cfg) {
    return function (v, ev, i, all, x) {
      const aus = gedruckt(ev), etikett = cfg.wert(v), kurz = cfg.kurz ? cfg.kurz(v) : etikett, ziel = cfg.ziel(v, aus), fertig = aus.length > 0 || !!(ev && ev.end && !ev.error);
      const n = cfg.ziele.findIndex((zz) => zz[0] === ziel), pr = pruefAnzeige(ev);
      const z = {
        laeuft: 0.2, bannerY: 44, teile: [], warn: '', ok: '', ablagen: [],
        paletten: cfg.ziele.map((zz, k) => ({ id: 'pal-' + zz[0], x: 600 + k * 140, name: zz[1] })),
        stationen: [{ id: 'pruef', x: 330, name: cfg.station, anzeige: pr ? pr.text : kurz || 'BEREIT', led: pr ? 'gelb' : 'aus', scan: pr ? 1 : 0 }],
        greifer: { x: 470, hoch: 120, zu: 0, name: 'GREIFER' }
      };
      if (etikett !== undefined) {
        const p = { id: 'teil', typ: cfg.typ, x: 330, label: etikett, status: cfg.defekt && cfg.defekt(v) ? 'defekt' : pr ? 'scan' : 'ok' };
        if (ziel !== undefined && fertig && n >= 0) {
          Object.assign(p, { x: 600 + n * 140, hoch: 8 });
          z.greifer = { x: p.x, hoch: 60, zu: 0, name: 'ABGELEGT' };
          z.stationen[0].led = cfg.ziele[n][2]; z.stationen[0].anzeige = kurz;
        } else if (ziel !== undefined) {
          Object.assign(p, { x: 470, label: '' });
          z.greifer = { x: 470, hoch: 0, zu: 1, name: n >= 0 ? 'NACH ' + cfg.ziele[n][1] : 'ZIEL ' + String(ziel).toUpperCase() };
          if (n >= 0) z.stationen[0].led = cfg.ziele[n][2];
        }
        z.teile.push(p);
        if (fertig && ziel !== undefined && n < 0) z.warn = 'KEINE PALETTE FÜR „' + String(ziel).toUpperCase() + '“';
      }
      if (ev && ev.error) { z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
      if (!z.warn) endkontrolle(z, ev, x, cfg.gut && fertig && n >= 0 ? cfg.gut(cfg.ziele[n][1]) : undefined);
      // Beispiel ohne Sollausgabe: am Ende trotzdem sagen, wo das Teil gelandet ist
      if (!z.warn && !z.ok && ev && ev.end && n >= 0 && !(x && x.fall && x.fall.aus !== undefined)) z.ok = 'ABGELEGT: ' + cfg.ziele[n][1];
      return z;
    };
  }
  const grad = (v) => (v.temperatur === undefined ? undefined : v.temperatur + ' °C' + (v.kratzer ? ' · ' + v.kratzer + ' Kratzer' : ''));
  const TEMP_ZIELE = [['Versand', 'VERSAND', 'gruen'], ['Nacharbeit', 'NACHARBEIT', 'gelb'], ['Ausschuss', 'AUSSCHUSS', 'rot']];
  const tempBild = weicheBild({ station: 'PRÜFSTAND', typ: 'gpu', wert: grad, kurz: (v) => (v.temperatur === undefined ? undefined : v.temperatur + ' °C'), ziel: (v) => v.ziel, ziele: TEMP_ZIELE, defekt: (v) => v.kratzer > 0, gut: (n) => 'RICHTIG SORTIERT: ' + n });
  const ntBild = weicheBild({
    station: 'MESSPLATZ', typ: 'board', wert: (v) => (v.spannung === undefined ? undefined : (v.spannung / 1000).toFixed(2).replace('.', ',') + ' V'),
    ziel: (v, aus) => (aus.some((l) => /OK/.test(l)) ? 'ok' : aus.some((l) => /defekt/.test(l)) ? 'defekt' : undefined),
    ziele: [['ok', 'VERSAND', 'gruen'], ['defekt', 'AUSSCHUSS', 'rot']]
  });
  SW.szene({
    welt: 'factory', thema: 'pseudo-cond',
    titel: 'Die Weiche am Prüfstand',
    kurz: 'Jede Grafikkarte kommt auf den Prüfstand. Die Temperatur unter Last entscheidet, wohin der Greifarm sie legt: Versand, Nacharbeit oder Ausschuss. `WENN … SONST WENN … SONST` ist die Weiche, und genau ein Weg wird genommen.',
    pseudo: [
      'ALGORITHMUS Pruefstand',
      'EINGABE temperatur',
      'WENN temperatur > 90 DANN',
      '  ziel <- "Ausschuss"',
      'SONST WENN temperatur > 75 DANN',
      '  ziel <- "Nacharbeit"',
      'SONST',
      '  ziel <- "Versand"',
      'ENDE WENN',
      'AUSGABE "GPU mit", temperatur, "Grad:", ziel',
      'ENDE'
    ].join('\n'),
    faelle: [
      { name: '68 Grad', eingaben: ['68'] },
      { name: '80 Grad', eingaben: ['80'] },
      { name: '95 Grad', eingaben: ['95'] },
      { name: 'Grenzfall 75 Grad', eingaben: ['75'] }
    ],
    languages: {
      java: [
        'import java.util.Scanner;',
        '',
        'public class Pruefstand {  @1',
        '    public static void main(String[] args) {',
        '        Scanner sc = new Scanner(System.in);',
        '        int temperatur = sc.nextInt();  @2',
        '        String ziel;',
        '        if (temperatur > 90) {  @3',
        '            ziel = "Ausschuss";  @4',
        '        } else if (temperatur > 75) {  @5',
        '            ziel = "Nacharbeit";  @6',
        '        } else {  @7',
        '            ziel = "Versand";  @8',
        '        }  @9',
        '        System.out.println("GPU mit " + temperatur + " Grad: " + ziel);  @10',
        '    }',
        '}  @11'
      ],
      python: [
        'temperatur = int(input())  @2',
        'if temperatur > 90:  @3',
        '    ziel = "Ausschuss"  @4',
        'elif temperatur > 75:  @5',
        '    ziel = "Nacharbeit"  @6',
        'else:  @7',
        '    ziel = "Versand"  @8',
        'print("GPU mit", temperatur, "Grad:", ziel)  @10'
      ]
    },
    bild(v, ev, i, all, x) {
      const src = x && x.quelle ? [].concat(x.quelle).join('\n') : '';
      return (v.spannung !== undefined || /spannung/.test(src) ? ntBild : tempBild).call(this, v, ev, i, all, x);
    },
    hud(v) { return v.spannung !== undefined ? [['spannung', v.spannung + ' mV']] : [['temperatur', v.temperatur !== undefined ? v.temperatur + ' °C' : '–'], ['ziel', wert(v.ziel)]]; },
    metapher: 'Die **Weiche** im Paketzentrum: Jedes Paket fährt genau einen Weg, nie zwei. Der Prüfstand fragt von oben nach unten und nimmt die **erste** Bedingung, die stimmt. Der **Greifarm** führt die Entscheidung aus und legt die Karte auf die passende Palette.',
    beruf: 'Entscheidungen steuern jede Software: Versandkosten nach Warenwert, Zugriff nach Rolle, Ampel nach Messwert. In der Prüfung kommen Grenzfälle dran: Was passiert bei genau 75 Grad? Dafür muss man `>` und `>=` sicher lesen.',
    notizen: {
      1: { bild: 'Der Prüfstand bekommt sein Programm.' },
      2: { bild: 'Die GPU fährt in den Prüfstand, das Display zeigt ihre Temperatur unter Last.', beruf: '`EINGABE` liest den Messwert ein. Geprüft wird mit mehreren Fällen, darunter dem Grenzfall 75.' },
      3: { bild: 'Erste Frage der Weiche: über 90 Grad?', beruf: 'Die Bedingung ergibt **WAHR** oder **FALSCH**. Nur bei WAHR läuft der eingerückte Block darunter.' },
      4: { bild: 'Zu heiß: Der Greifarm packt zu, Ziel Ausschuss.' },
      5: { bild: 'Zweite Frage, nur wenn die erste FALSCH war: über 75 Grad?', beruf: '`SONST WENN` wird nur geprüft, wenn alles darüber FALSCH war. Darum muss hier nicht `temperatur <= 90 UND` davorstehen.' },
      6: { bild: 'Warm, aber nicht kaputt: ab zur Nacharbeit.' },
      7: { bild: 'Keine Frage traf zu: Der SONST-Zweig fängt alles Übrige.', beruf: '`SONST` hat keine Bedingung. Es ist der Weg für alles, was oben nicht passte.' },
      8: { bild: 'Kühl genug: Die Karte geht in den Versand.' },
      9: { bild: 'Die Weiche ist durch, genau ein Zweig ist gelaufen.', beruf: 'In Java schließt `}` den Block, in Python endet er mit der Einrückung. `SONST WENN` heißt dort `else if` bzw. `elif`.' },
      10: { bild: 'Der Greifarm legt die Karte ab, das Protokoll wird gedruckt.' },
      11: { bild: 'Fertig. Die nächste Karte kann kommen.' }
    },
    aufgaben: [
      {
        titel: 'Kratzer oder zu heiß',
        text: 'Eine Karte ist Ausschuss, wenn sie **mindestens einen Kratzer** hat **oder** wärmer als 90 Grad wird. Eins von beiden reicht. Alle anderen gehen in den Versand. Ergänze die Bedingung und den SONST-Zweig. Geprüft wird mit vier Karten: ohne Kratzer und kühl, mit Kratzern, zu heiß, und beides.',
        geruest: 'EINGABE kratzer\nEINGABE temperatur\nWENN ... DANN\n  ziel <- "Ausschuss"\nSONST\n  ziel <- ...\nENDE WENN\nAUSGABE "Ziel:", ziel',
        vorschlaege: [
          ['kratzer > 0 ODER temperatur > 90', 'kratzer > 0 UND temperatur > 90', 'kratzer = 0 ODER temperatur <= 90'],
          ['"Versand"', '"Ausschuss"', 'ziel']
        ],
        faelle: [
          { name: 'heil und kühl', eingaben: ['0', '70'], aus: 'Ziel: Versand' },
          { name: '2 Kratzer, kühl', eingaben: ['2', '70'], aus: 'Ziel: Ausschuss' },
          { name: 'heil, 95 Grad', eingaben: ['0', '95'], aus: 'Ziel: Ausschuss' },
          { name: '1 Kratzer, 95 Grad', eingaben: ['1', '95'], aus: 'Ziel: Ausschuss' }
        ],
        loesung: 'EINGABE kratzer\nEINGABE temperatur\nWENN kratzer > 0 ODER temperatur > 90 DANN\n  ziel <- "Ausschuss"\nSONST\n  ziel <- "Versand"\nENDE WENN\nAUSGABE "Ziel:", ziel',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Kratzer {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int kratzer = sc.nextInt();',
          '        int temperatur = sc.nextInt();',
          '        String ziel;',
          '        if (kratzer > 0 || temperatur > 90) {   // ODER: ||',
          '            ziel = "Ausschuss";',
          '        } else {',
          '            ziel = "Versand";',
          '        }',
          '        System.out.println("Ziel: " + ziel);',
          '    }',
          '}'
        ],
        python: [
          'kratzer = int(input())',
          'temperatur = int(input())',
          'if kratzer > 0 or temperatur > 90:',
          '    ziel = "Ausschuss"',
          'else:',
          '    ziel = "Versand"',
          'print("Ziel:", ziel)'
        ],
        bild: tempBild,
        hud(v) { return [['kratzer', wert(v.kratzer)], ['temperatur', wert(v.temperatur)], ['ziel', wert(v.ziel)]]; },
        tipp: '„Eins von beiden reicht“ ist ODER. Mit UND landet eine zerkratzte, aber kühle Karte im Versand. Und im SONST-Zweig muss ein fester Text stehen: `ziel` selbst hat dort noch keinen Wert.',
        erklaerung: '`ODER` ist WAHR, sobald **mindestens eine** Seite WAHR ist, `UND` erst, wenn **beide** WAHR sind. Die dritte Bedingung ist das genaue Gegenteil der richtigen und schickt gute Karten in den Ausschuss. Java schreibt `||` und `&&`, Python `or` und `and`.'
      },
      {
        titel: 'Versandart nach Gewicht',
        text: 'Die Weiche am Packplatz arbeitet andersherum: Sie fragt mit `<=` von der **kleinsten** Grenze aufwärts. Bis 2 kg geht ein Karton als Paket S, bis 10 kg als Paket M, alles darüber per Spedition. Setz die beiden Grenzen ein. Geprüft wird mit 1, 2, 7, 10 und 25 kg.',
        geruest: 'EINGABE gewicht\nWENN gewicht <= ... DANN\n  art <- "Paket S"\nSONST WENN gewicht <= ... DANN\n  art <- "Paket M"\nSONST\n  art <- "Spedition"\nENDE WENN\nAUSGABE "Versandart:", art',
        vorschlaege: [['2', '10'], ['10', '2']],
        faelle: [
          { name: '1 kg', eingaben: ['1'], aus: 'Versandart: Paket S' },
          { name: 'Grenzfall 2 kg', eingaben: ['2'], aus: 'Versandart: Paket S' },
          { name: '7 kg', eingaben: ['7'], aus: 'Versandart: Paket M' },
          { name: 'Grenzfall 10 kg', eingaben: ['10'], aus: 'Versandart: Paket M' },
          { name: '25 kg', eingaben: ['25'], aus: 'Versandart: Spedition' }
        ],
        loesung: 'EINGABE gewicht\nWENN gewicht <= 2 DANN\n  art <- "Paket S"\nSONST WENN gewicht <= 10 DANN\n  art <- "Paket M"\nSONST\n  art <- "Spedition"\nENDE WENN\nAUSGABE "Versandart:", art',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Versandart {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int gewicht = sc.nextInt();',
          '        String art;',
          '        if (gewicht <= 2) {',
          '            art = "Paket S";',
          '        } else if (gewicht <= 10) {',
          '            art = "Paket M";',
          '        } else {',
          '            art = "Spedition";',
          '        }',
          '        System.out.println("Versandart: " + art);',
          '    }',
          '}'
        ],
        python: [
          'gewicht = int(input())',
          'if gewicht <= 2:',
          '    art = "Paket S"',
          'elif gewicht <= 10:',
          '    art = "Paket M"',
          'else:',
          '    art = "Spedition"',
          'print("Versandart:", art)'
        ],
        bild: weicheBild({
          station: 'WAAGE', typ: 'karton', wert: (v) => (v.gewicht === undefined ? undefined : v.gewicht + ' kg'), ziel: (v) => v.art,
          ziele: [['Paket S', 'PAKET S', 'gruen'], ['Paket M', 'PAKET M', 'gruen'], ['Spedition', 'SPEDITION', 'gelb']], gut: (n) => 'RICHTIG: ' + n
        }),
        hud(v) { return [['gewicht', v.gewicht !== undefined ? v.gewicht + ' kg' : '–'], ['art', wert(v.art)]]; },
        tipp: 'Die Weiche nimmt den **ersten** Zweig, der passt. Steht `gewicht <= 10` oben, rutscht auch ein 1-kg-Karton schon dort durch und landet nie bei Paket S.',
        erklaerung: 'Bei `<=` gehört die **kleinste** Grenze nach oben, bei `>` wie am Prüfstand die **größte**. Beides ist dasselbe Prinzip: Die engste Bedingung zuerst, sonst fängt eine weitere sie ab. Die Grenzfälle 2 und 10 zeigen, dass `<=` die Grenze selbst einschließt.'
      }
    ],
    falle: 'Die Reihenfolge der Zweige ist Logik, nicht Geschmack. Steht `temperatur > 75` vor `temperatur > 90`, landet eine 95 Grad heiße Karte in der Nacharbeit, weil schon die erste Frage WAHR ist. Und Grenzfälle wie genau 75 entscheiden zwischen `>` und `>=`.',
    challenge: {
      typ: 'luecke',
      frage: 'Ein 12-Volt-Netzteil ist in Ordnung, wenn seine Spannung **von 11400 bis einschließlich 12600** Millivolt liegt. Setz Vergleich und Verknüpfung so ein, dass der Messplatz richtig entscheidet. Geprüft wird mit 12000, beiden Grenzen und zwei Ausreißern.',
      vorlage: 'EINGABE spannung\nWENN spannung {{a}} 11400 {{b}} spannung <= 12600 DANN\n  AUSGABE "Netzteil OK"\nSONST\n  AUSGABE "Netzteil defekt"\nENDE WENN',
      luecken: { a: ['>=', '>', '<=', '='], b: ['UND', 'ODER'] },
      loesung: { a: '>=', b: 'UND' },
      faelle: [
        { name: '12000 mV', eingaben: ['12000'], soll: 'Netzteil OK' },
        { name: 'untere Grenze 11400 mV', eingaben: ['11400'], soll: 'Netzteil OK' },
        { name: 'obere Grenze 12600 mV', eingaben: ['12600'], soll: 'Netzteil OK' },
        { name: '11000 mV', eingaben: ['11000'], soll: 'Netzteil defekt' },
        { name: '13000 mV', eingaben: ['13000'], soll: 'Netzteil defekt' }
      ],
      ziel(res, f) {
        if (res.error) return 'Laufzeitfehler: ' + res.error.msg;
        const ist = res.output.trim();
        return ist === f.soll ? true : 'Bei ' + f.eingaben[0] + ' mV meldet der Messplatz „' + (ist || 'nichts') + '“, richtig wäre „' + f.soll + '“.';
      },
      tipp: '„Von … bis einschließlich“: Beide Grenzen gehören dazu. Und die Spannung muss über der unteren **und** unter der oberen Grenze liegen, nicht nur eins von beiden.',
      erklaerung: '`spannung >= 11400 UND spannung <= 12600` beschreibt einen Bereich: Beide Bedingungen müssen gleichzeitig gelten. Mit ODER wäre jede Spannung in Ordnung, denn jede Zahl liegt über 11400 oder unter 12600. In Java: `spannung >= 11400 && spannung <= 12600`, in Python sogar kurz `11400 <= spannung <= 12600`.'
    }
  });

  /* ---------- Schleifen: der Greifarm arbeitet die Pickliste ab ---------- */
  const H = SW.fabrikHoehe || { palette: 8 };
  // Förderband: Die vorderste Kiste steht am Greifpunkt, die übrigen warten dahinter und rücken nach, sobald der Arm eine abhebt
  const PICK = 500, SLOT = (e, vorn) => PICK - (e - vorn) * 100;
  // cfg: liste, elem, typ(w, e), label(w), status(w), paletten [{ x, name(v, anzahl) }], zaehler (Variable: ändert sie sich im Durchlauf, geht das Teil auf Palette 1)
  function pickBild(cfg) {
    return function (v, ev, i, all, x) {
      const liste = Array.isArray(v[cfg.liste]) ? v[cfg.liste].slice(0, 5) : [];
      const iter = []; let k = -1, durch = false, kopf = false, prueft = false;
      for (let j = 0; j <= i && j < all.length; j++) {
        const msg = all[j].msg || '', m = /\(Element (\d+) von (\d+)\)/.exec(msg);
        if (m) { k = +m[1] - 1; iter[k] = { treffer: false }; kopf = j === i; prueft = false; continue; }
        if (/Alle Elemente sind durch/.test(msg)) { durch = true; k = -1; continue; }
        if (k >= 0 && j === i) prueft = /^Prüfe:/.test(msg);
        if (k >= 0 && cfg.zaehler) {
          const a = SW.varsVon(all[j])[cfg.zaehler], b = j > 0 ? SW.varsVon(all[j - 1])[cfg.zaehler] : undefined;
          if (a !== undefined && a !== b) iter[k].treffer = true;
        }
      }
      const z = { laeuft: 0.2, bannerY: 44, teile: [], warn: '', ok: '', stationen: [], ablagen: [],
        paletten: cfg.paletten.map((p, n) => ({ id: 'pal' + n, x: p.x, name: p.name(v, 0) })), greifer: { x: 500, hoch: 150, zu: 0, name: 'GREIFER' } };
      const hoehe = cfg.paletten.map(() => H.palette), anzahl = cfg.paletten.map(() => 0);
      let zuletzt = -1;
      const kFertig = k >= 0 && (durch || (!kopf && !prueft)), vorn = kFertig ? k + 1 : Math.max(k, 0);
      liste.forEach((w, e) => {
        const p = { id: 'e' + e, typ: cfg.typ(w, e), x: SLOT(e, vorn), label: cfg.label(w), status: cfg.status ? cfg.status(w) : 'ok', index: e };
        const fertig = durch || e < k || (e === k && !kopf && !prueft);
        if (fertig && iter[e]) {
          const n = iter[e].treffer && cfg.paletten.length > 1 ? 1 : 0;
          Object.assign(p, { x: cfg.paletten[n].x, hoch: hoehe[n], labelSeite: true, index: null });
          hoehe[n] += H[p.typ] || 20; anzahl[n]++; zuletzt = n;
          if (e === k) z.greifer = { x: p.x, hoch: hoehe[n] + 40, zu: 0, name: 'ABGELEGT' };
        } else if (e === k) {
          Object.assign(p, { hoch: prueft ? 40 : 0, label: '', index: prueft ? null : e, status: prueft ? 'scan' : p.status });
          z.greifer = { x: p.x, hoch: p.hoch, zu: 1, name: cfg.elem + ' = ' + wert(w) };
        }
        z.teile.push(p);
      });
      z.paletten.forEach((p, n) => { p.name = cfg.paletten[n].name(v, anzahl[n]); });
      if (durch && zuletzt >= 0) z.greifer = { x: cfg.paletten[zuletzt].x, hoch: hoehe[zuletzt] + 40, zu: 0, name: 'FERTIG' };
      if (ev && ev.error) { z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
      endkontrolle(z, ev, x, cfg.gut ? cfg.gut(v) : undefined);
      if (!z.warn && !z.ok && ev && ev.end && !(x && x.fall && x.fall.aus !== undefined) && !(x && x.versuch)) z.ok = 'LISTE DURCH: ' + liste.length + ' TEILE GESTAPELT';
      return z;
    };
  }
  const auftragBild = pickBild({
    liste: 'auftrag', elem: 'teil', typ: (w) => F.TYP[w] || 'board', label: (w) => w, zaehler: 'ram',
    paletten: [{ x: 640, name: (v, n) => 'KARTON: ' + n }, { x: 820, name: (v, n) => 'RAM: ' + n }]
  });
  const pruefBild = pickBild({
    liste: 'pruefung', elem: 'ergebnis', typ: () => 'gpu', label: (w) => w, status: (w) => (w === 'defekt' ? 'defekt' : 'ok'), zaehler: 'defekte',
    paletten: [{ x: 640, name: (v, n) => 'VERSAND: ' + n }, { x: 820, name: (v, n) => 'AUSSCHUSS: ' + n }]
  });
  SW.szene({
    welt: 'factory', thema: 'pseudo-loops',
    titel: 'Die Pickliste',
    kurz: 'Der Greifarm arbeitet die Pickliste eines Auftrags ab: Teil für Teil, bis die Liste durch ist. `FÜR JEDES` sagt ihm, dass er jedes Element genau einmal anfasst. Nebenbei zählt er mit und legt RAM auf einen eigenen Stapel.',
    pseudo: [
      'ALGORITHMUS Kommissionieren',
      'auftrag <- ["GPU", "RAM", "SSD", "RAM"]',
      'gepickt <- 0',
      'ram <- 0',
      'FÜR JEDES teil IN auftrag',
      '  WENN teil = "RAM" DANN',
      '    ram <- ram + 1',
      '  ENDE WENN',
      '  gepickt <- gepickt + 1',
      'ENDE FÜR',
      'AUSGABE gepickt, "Teile gepickt, davon", ram, "RAM"',
      'ENDE'
    ].join('\n'),
    faelle: [
      { name: 'Auftrag mit 4 Teilen' },
      { name: 'Auftrag mit 5 Teilen', ersetze: [['"GPU", "RAM", "SSD", "RAM"', '"CPU", "RAM", "RAM", "RAM", "GPU"']] }
    ],
    languages: {
      java: [
        'public class Kommissionieren {  @1',
        '    public static void main(String[] args) {',
        '        String[] auftrag = {"GPU", "RAM", "SSD", "RAM"};  @2',
        '        int gepickt = 0;  @3',
        '        int ram = 0;  @4',
        '        for (String teil : auftrag) {  @5',
        '            if (teil.equals("RAM")) {  @6',
        '                ram = ram + 1;  @7',
        '            }  @8',
        '            gepickt = gepickt + 1;  @9',
        '        }  @10',
        '        System.out.println(gepickt + " Teile gepickt, davon " + ram + " RAM");  @11',
        '    }',
        '}  @12'
      ],
      python: [
        'auftrag = ["GPU", "RAM", "SSD", "RAM"]  @2',
        'gepickt = 0  @3',
        'ram = 0  @4',
        'for teil in auftrag:  @5',
        '    if teil == "RAM":  @6',
        '        ram = ram + 1  @7',
        '    gepickt = gepickt + 1  @9',
        'print(gepickt, "Teile gepickt, davon", ram, "RAM")  @11'
      ]
    },
    bild(v, ev, i, all, x) {
      const src = x && x.quelle ? [].concat(x.quelle).join('\n') : '';
      return (v.pruefung !== undefined || /pruefung/.test(src) ? pruefBild : auftragBild).call(this, v, ev, i, all, x);
    },
    hud(v) { return v.pruefung !== undefined ? [['ergebnis', wert(v.ergebnis)], ['defekte', wert(v.defekte)]] : [['teil', wert(v.teil)], ['gepickt', wert(v.gepickt)], ['ram', wert(v.ram)]]; },
    metapher: 'Der **Kommissionierer mit Pickliste**: Er geht die Liste von oben nach unten durch, greift jedes Teil genau einmal und hakt es ab. Wie lang die Liste ist, muss er vorher nicht wissen. Der **Greifarm** ist hier dieser Kommissionierer, die Variable `teil` ist das, was er gerade in der Hand hält.',
    beruf: 'Schleifen arbeiten Listen ab: Warenkörbe, Bestellungen, Logzeilen, Messwerte. In der Prüfung musst du Schleifen von Hand durchspielen und sagen, wie oft der Rumpf läuft und welchen Wert ein Zähler am Ende hat.',
    notizen: {
      1: { bild: 'Der Greifarm bekommt seinen Auftrag.' },
      2: { bild: 'Die Pickliste: vier Teile liegen auf dem Band, jedes mit seinem Index.', beruf: 'Eine **Liste** hält mehrere Werte in fester Reihenfolge. Der Index beginnt bei 0. Java nimmt hier ein Array `String[]`, Python eine Liste.' },
      3: { bild: 'Der Zähler für alle Teile startet bei 0.', beruf: 'Ein **Zähler** braucht seinen Startwert **vor** der Schleife. Stünde `gepickt <- 0` in der Schleife, finge er bei jedem Teil wieder bei 0 an.' },
      4: { bild: 'Ein zweiter Zähler nur für RAM.' },
      5: { bild: 'Der Greifarm greift das nächste Teil. Sein Name steht oben am Arm.', beruf: '`FÜR JEDES teil IN auftrag` setzt `teil` nacheinander auf jedes Element. Java schreibt `for (String teil : auftrag)`, Python `for teil in auftrag:`.' },
      6: { bild: 'Prüfung am angehobenen Teil: Ist es RAM?', beruf: 'Texte vergleichst du in Java mit `equals`, nicht mit `==`. `==` vergleicht dort, ob es dasselbe Objekt ist, nicht ob der Text gleich ist.' },
      7: { bild: 'RAM kommt auf den eigenen Stapel, der RAM-Zähler steigt.' },
      8: { bild: 'Ende der Prüfung.' },
      9: { bild: 'Abgelegt und abgehakt: Der Gesamtzähler steigt.', beruf: '`gepickt <- gepickt + 1` ist das Zählmuster: alter Wert plus eins zurück ins selbe Fach.' },
      10: { bild: 'Weiter zum nächsten Teil, bis die Liste durch ist.', beruf: 'Die Schleife endet von selbst, wenn jedes Element einmal dran war. Eine Endlosschleife kann es mit `FÜR JEDES` nicht geben.' },
      11: { bild: 'Die Packliste: wie viele Teile, davon wie viele RAM.' },
      12: { bild: 'Fertig. Zwei saubere Stapel.' }
    },
    aufgaben: [
      {
        titel: 'Der Warenwert im Korb',
        text: 'Der Greifarm legt jedes Teil in den Korb, die Kasse soll dabei den Warenwert aufsummieren. Ergänze den **Startwert** vor der Schleife und die Rechnung darin. Geprüft wird mit drei Teilen, mit einem Teil und mit einer **leeren** Liste: Auch dann muss eine Summe herauskommen.',
        geruest: 'preise <- [54900, 8990, 6490]\n...\nFÜR JEDES preis IN preise\n  summe <- ...\nENDE FÜR\nAUSGABE "Summe:", summe',
        vorschlaege: [
          ['summe <- 0', 'summe <- preis', 'preis <- 0'],
          ['summe + preis', 'preis', 'summe + 1']
        ],
        faelle: [
          { name: 'drei Teile', aus: 'Summe: 70380' },
          { name: 'ein Teil', ersetze: [['54900, 8990, 6490', '29900']], aus: 'Summe: 29900' },
          { name: 'leere Liste', ersetze: [['54900, 8990, 6490', '']], aus: 'Summe: 0' }
        ],
        loesung: 'preise <- [54900, 8990, 6490]\nsumme <- 0\nFÜR JEDES preis IN preise\n  summe <- summe + preis\nENDE FÜR\nAUSGABE "Summe:", summe',
        java: [
          'public class Warenwert {',
          '    public static void main(String[] args) {',
          '        int[] preise = {54900, 8990, 6490};',
          '        int summe = 0;',
          '        for (int preis : preise) {',
          '            summe = summe + preis;',
          '        }',
          '        System.out.println("Summe: " + summe);',
          '    }',
          '}'
        ],
        python: [
          'preise = [54900, 8990, 6490]',
          'summe = 0',
          'for preis in preise:',
          '    summe = summe + preis',
          'print("Summe:", summe)'
        ],
        bild: pickBild({
          liste: 'preise', elem: 'preis', typ: (w, e) => F.TYPEN[e % F.TYPEN.length], label: (w) => euro(w),
          paletten: [{ x: 760, name: (v) => 'KORB ' + (typeof v.summe === 'number' ? euro(v.summe) : '–') }],
          gut: (v) => 'SUMME: ' + euro(v.summe)
        }),
        hud(v) { return [['preis', wert(v.preis)], ['summe', wert(v.summe)]]; },
        tipp: 'Die Summe braucht einen Startwert, bevor das erste Teil kommt, und bei einer leeren Liste ist das zugleich das Ergebnis. Im Rumpf kommt zum **bisherigen** Stand der Preis dazu.',
        erklaerung: 'Das **Summenmuster**: `summe <- 0` vor der Schleife, `summe <- summe + preis` darin. Mit `summe <- preis` bliebe nur der letzte Preis übrig, mit `summe + 1` hättest du gezählt statt summiert. Und die leere Liste zeigt, warum der Startwert vor die Schleife gehört: Der Rumpf läuft dann kein einziges Mal.'
      },
      {
        titel: 'Kartons beschriften',
        text: 'Ein Auftrag wird auf mehrere Kartons verteilt. Jeder Karton bekommt ein Etikett wie `Karton 2 von 3`. Hier gibt es keine Liste, nur eine Anzahl: Die **Zählschleife** `FÜR i VON … BIS …` zählt selbst mit. Geprüft wird mit 3 Kartons, mit 1 Karton und mit 0, dann wird gar nichts gedruckt.',
        geruest: 'EINGABE anzahl\n...\n  AUSGABE "Karton", ..., "von", anzahl\nENDE FÜR',
        vorschlaege: [
          ['FÜR i VON 1 BIS anzahl', 'FÜR i VON 0 BIS anzahl', 'FÜR i VON 1 BIS anzahl - 1'],
          ['i', 'anzahl', '1']
        ],
        faelle: [
          { name: '3 Kartons', eingaben: ['3'], aus: 'Karton 1 von 3\nKarton 2 von 3\nKarton 3 von 3' },
          { name: '1 Karton', eingaben: ['1'], aus: 'Karton 1 von 1' },
          { name: 'keine Kartons', eingaben: ['0'], aus: '' }
        ],
        loesung: 'EINGABE anzahl\nFÜR i VON 1 BIS anzahl\n  AUSGABE "Karton", i, "von", anzahl\nENDE FÜR',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Kartons {',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int anzahl = sc.nextInt();',
          '        for (int i = 1; i <= anzahl; i++) {',
          '            System.out.println("Karton " + i + " von " + anzahl);',
          '        }',
          '    }',
          '}'
        ],
        python: [
          'anzahl = int(input())',
          'for i in range(1, anzahl + 1):   # range endet VOR dem zweiten Wert',
          '    print("Karton", i, "von", anzahl)'
        ],
        bild(v, ev, i, all, x) {
          const aus = gedruckt(ev).slice(0, 4), zuletztDruck = !!(ev && /^Ausgabe:/.test(ev.msg || ''));
          const z = { laeuft: 0.2, bannerY: 44, teile: [], warn: '', ok: '', stationen: [], ablagen: [], paletten: [{ id: 'pal', x: 640, name: 'VERSAND: ' + aus.length }], greifer: { x: 640, hoch: 150, zu: 0, name: 'GREIFER' } };
          let h = H.palette;
          aus.forEach((l, k) => { z.teile.push({ id: 'k' + k, typ: 'karton', x: 640, hoch: h, label: l, labelSeite: true }); h += H.karton || 40; });
          const laeuft = v.i !== undefined && !(ev && ev.end) && !/beendet/.test((ev && ev.msg) || '');
          if (zuletztDruck) z.greifer = { x: 640, hoch: h + 40, zu: 0, name: 'ETIKETT DRAUF' };
          else if (laeuft) { z.teile.push({ id: 'k' + aus.length, typ: 'karton', x: 440, label: '', einfahren: true }); z.greifer = { x: 440, hoch: 0, zu: 1, name: 'i = ' + v.i }; }
          if (gedruckt(ev).length > 4) z.warn = 'MEHR KARTONS ALS BESTELLT';
          if (ev && ev.error) { z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
          if (!z.warn) endkontrolle(z, ev, x, 'ALLE KARTONS BESCHRIFTET');
          return z;
        },
        hud(v, ev) { return [['anzahl', wert(v.anzahl)], ['i', wert(v.i)], ['Etiketten', String(gedruckt(ev).length)]]; },
        tipp: 'Gezählt wird ab 1 wie auf dem Etikett, und der letzte Karton hat die Nummer `anzahl`. In die Ausgabe gehört der **Zähler**, der sich bei jedem Durchlauf ändert.',
        erklaerung: '`FÜR i VON 1 BIS anzahl` läuft genau `anzahl`-mal, **beide** Grenzen gehören dazu. `VON 0` druckt einen Karton zu viel, `BIS anzahl - 1` einen zu wenig: der klassische **Off-by-one-Fehler**. Bei `anzahl = 0` läuft die Schleife gar nicht. Java schreibt `for (int i = 1; i <= anzahl; i++)`, Python `range(1, anzahl + 1)`, weil `range` **vor** dem zweiten Wert aufhört.'
      }
    ],
    falle: 'Zählgrenzen: `FÜR i VON 1 BIS 3` läuft dreimal, beide Grenzen gehören dazu. Python `range(1, 3)` läuft nur zweimal, Java `i < 3` ebenfalls. Wer zwischen den Notationen übersetzt, prüft die letzte Runde immer von Hand.',
    challenge: {
      typ: 'luecke',
      frage: 'Am Ende der Prüfstrecke zählt der Greifarm die defekten Grafikkarten und legt sie auf den Ausschuss-Stapel. Setz Vergleich und Zählschritt ein. Geprüft wird auch mit einer zweiten Prüfliste.',
      vorlage: 'pruefung <- ["ok", "defekt", "ok", "defekt", "ok"]\ndefekte <- 0\nFÜR JEDES ergebnis IN pruefung\n  WENN ergebnis {{a}} "defekt" DANN\n    defekte <- {{b}}\n  ENDE WENN\nENDE FÜR\nAUSGABE defekte, "von", LÄNGE(pruefung), "defekt"',
      luecken: { a: ['=', '!=', '<-'], b: ['defekte + 1', '1', 'ergebnis', 'defekte'] },
      loesung: { a: '=', b: 'defekte + 1' },
      faelle: [
        { name: '5 Karten', soll: 2 },
        { name: '4 Karten', ersetze: [['["ok", "defekt", "ok", "defekt", "ok"]', '["defekt", "ok", "defekt", "defekt"]']], soll: 3 }
      ],
      ziel(res, f) {
        if (res.error) return 'Laufzeitfehler: ' + res.error.msg;
        const d = res.vars.defekte;
        if (d === f.soll) return true;
        return 'Gezählt: ' + wert(d) + ', defekt sind aber ' + f.soll + '. Schau auf den Ausschuss-Stapel: Was liegt dort, was fehlt?';
      },
      tipp: 'Im Pseudocode prüft ein einfaches `=` auf Gleichheit, `<-` weist zu. Und zählen heißt: zum bisherigen Stand eins dazu.',
      erklaerung: '`ergebnis = "defekt"` vergleicht, `defekte <- defekte + 1` zählt. `!=` hätte die guten Karten gezählt, `defekte <- 1` bleibt bei 1 hängen, egal wie viele defekt sind. Das ist das **Zählmuster**: Startwert 0 vor der Schleife, bei jedem Treffer plus eins.'
    }
  });

  /* ---------- Standardalgorithmen: sortieren, dann stapeln ---------- */
  const SORT_X = (j) => 110 + j * 130, STAPEL_X = 820, SORT_PARK = { x: 700, hoch: 160, zu: 0, name: 'GREIFER' };
  // Index aus „i“, „i + 1“ oder einer Zahl (ohne eval: die Seite läuft mit strenger CSP)
  function indexVon(ausdruck, vars) {
    const m = /^\s*([A-Za-z_]\w*|\d+)\s*(?:([+-])\s*(\d+))?\s*$/.exec(ausdruck || '');
    if (!m) return null;
    const basis = /^\d+$/.test(m[1]) ? +m[1] : vars[m[1]];
    if (typeof basis !== 'number') return null;
    return m[2] ? basis + (m[2] === '+' ? +m[3] : -m[3]) : basis;
  }
  // Spielt die Schritte 0..i nach und verfolgt, welches Teil (id) in welchem Platz liegt; tmp ist die Hand des Greifarms
  function sortZustand(cfg, all, i, quelle) {
    const L = cfg.liste, st = { werte: {}, plaetze: [], hand: null, handVon: null, gelegt: null, verloren: 0, stapel: [], neu: 0 };
    const neuesTeil = (w) => { const id = 'x' + (st.neu++); st.werte[id] = w; return id; };
    for (let j = 0; j <= i && j < all.length; j++) {
      const ev = all[j], v = SW.varsVon(ev), msg = ev.msg || '', zeile = (quelle[ev.line] || '').trim();
      st.gelegt = null;
      if (!st.plaetze.length && Array.isArray(v[L])) { v[L].slice(0, 5).forEach((w, k) => { const id = 'g' + k; st.werte[id] = w; st.plaetze.push(id); }); continue; }
      let m = new RegExp('^' + cfg.hilfs + ' bekommt den Wert').exec(msg);
      if (m) {
        const r = /<-\s*\w+\[(.+)\]\s*$/.exec(zeile), k = r ? indexVon(r[1], v) : null;
        if (k !== null && st.plaetze[k]) { st.hand = st.plaetze[k]; st.handVon = k; } else { st.hand = neuesTeil(v[cfg.hilfs]); st.handVon = 0; }
        continue;
      }
      m = new RegExp('^' + L + '\\[(\\d+)\\] bekommt den Wert').exec(msg);
      if (m) {
        const ziel = +m[1], alt = st.plaetze[ziel], r = /<-\s*(.+)$/.exec(zeile), rechts = r ? r[1].trim() : '';
        const quelleIdx = /^\w+\[(.+)\]$/.test(rechts) ? indexVon(rechts.replace(/^\w+\[(.+)\]$/, '$1'), v) : null;
        if (rechts === cfg.hilfs && st.hand) { const h = st.hand; st.plaetze = st.plaetze.map((id) => (id === h ? null : id)); st.plaetze[ziel] = h; st.hand = null; st.gelegt = ziel; }
        else if (quelleIdx !== null && st.plaetze[quelleIdx]) { st.plaetze[ziel] = st.plaetze[quelleIdx]; st.plaetze[quelleIdx] = null; }
        else st.plaetze[ziel] = neuesTeil(v[L][ziel]);
        if (alt && alt !== st.hand && !st.plaetze.includes(alt)) st.verloren++;
        continue;
      }
      m = /^Ausgabe: .*?(-?\d+)/.exec(msg);
      if (m && cfg.stapeln) {
        const w = +m[1], k = st.plaetze.findIndex((id) => id && st.werte[id] === w);
        if (k >= 0) { st.stapel.push(st.plaetze[k]); st.plaetze[k] = null; }
      }
    }
    return st;
  }
  function sortBild(cfg) {
    return function (v, ev, i, all, x) {
      const quelle = x && x.quelle ? [].concat(x.quelle) : this.pseudo.split('\n');
      const st = sortZustand(cfg, all, i, quelle), pr = pruefAnzeige(ev), iv = v.i;
      const z = { laeuft: 0.15, bannerY: 44, teile: [], warn: '', ok: '', stationen: [], ablagen: [], greifer: Object.assign({}, SORT_PARK), paletten: cfg.stapeln ? [{ id: 'pal', x: STAPEL_X, name: 'STAPEL: ' + st.stapel.length }] : [] };
      const etikett = (id) => st.werte[id] + ' g';
      st.plaetze.forEach((id, j) => {
        if (!id || id === st.hand) return;
        const vergleich = pr && typeof iv === 'number' && (j === iv || j === iv + 1);
        z.teile.push({ id, typ: 'karton', x: SORT_X(j), label: etikett(id), index: j, status: vergleich ? 'scan' : 'ok' });
      });
      if (st.hand) {
        const hx = SORT_X(st.handVon === null ? 0 : st.handVon);
        z.teile.push({ id: st.hand, typ: 'karton', x: hx, hoch: 70, label: etikett(st.hand), labelSeite: true });
        z.greifer = { x: hx, hoch: 70, zu: 1, name: cfg.hilfs + ' = ' + st.werte[st.hand] };
      } else if (st.gelegt !== null) z.greifer = { x: SORT_X(st.gelegt), hoch: 44, zu: 0, name: 'ZURÜCKGELEGT' };
      let h = H.palette, kippt = '';
      st.stapel.forEach((id, k) => {
        if (k > 0 && st.werte[id] > st.werte[st.stapel[k - 1]] && !kippt) kippt = 'STAPEL KIPPT: ' + st.werte[id] + ' G AUF ' + st.werte[st.stapel[k - 1]] + ' G';
        z.teile.push({ id, typ: 'karton', x: STAPEL_X, hoch: h, label: etikett(id), labelSeite: true }); h += H.karton || 40;
      });
      if (st.stapel.length && /^Ausgabe:/.test((ev && ev.msg) || '')) z.greifer = { x: STAPEL_X, hoch: h + 40, zu: 0, name: 'GESTAPELT' };
      if (ev && ev.error) { z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
      if (st.verloren) { z.warn = 'TEIL VERLOREN: ÜBERSCHRIEBEN OHNE HILFSFACH'; return z; }
      if (kippt) { z.warn = kippt; return z; }
      endkontrolle(z, ev, x, cfg.gut);
      if (!z.warn && !z.ok && ev && ev.end && cfg.stapeln && st.stapel.length && !(x && x.fall && x.fall.aus !== undefined)) z.ok = 'SCHWERSTES UNTEN: DER STAPEL STEHT';
      return z;
    };
  }
  const stapelBild = sortBild({ liste: 'gewichte', hilfs: 'tmp', stapeln: true });
  // Vorschau der Challenge: so sähe der Stapel mit dieser Bedingung aus
  const SORT_START = [1200, 300, 2500, 800];
  function stapelVorschau(k) {
    const g = SORT_START.slice(), tausch = [(a, b) => a < b, (a, b) => a > b, (a, b) => a === b, (a, b) => a !== b][k];
    for (let r = 1; r < g.length; r++) for (let i = 0; i < g.length - 1; i++) if (tausch(g[i], g[i + 1])) { const t = g[i]; g[i] = g[i + 1]; g[i + 1] = t; }
    const z = { laeuft: 0, bannerY: 44, teile: [], warn: '', ok: '', stationen: [], ablagen: [], greifer: Object.assign({}, SORT_PARK), paletten: [{ id: 'pal', x: STAPEL_X, name: 'STAPEL' }] };
    let h = H.palette, kippt = '';
    g.forEach((w, n) => {
      if (n > 0 && w > g[n - 1] && !kippt) kippt = 'STAPEL KIPPT: ' + w + ' G AUF ' + g[n - 1] + ' G';
      z.teile.push({ id: 'g' + SORT_START.indexOf(w), typ: 'karton', x: STAPEL_X, hoch: h, label: w + ' g', labelSeite: true }); h += H.karton || 40;
    });
    if (kippt) z.warn = kippt; else z.ok = 'SCHWERSTES UNTEN: DER STAPEL STEHT';
    return z;
  }
  SW.szene({
    welt: 'factory', thema: 'pseudo-algos',
    titel: 'Sortieren und stapeln',
    kurz: 'Vier Kartons sollen auf eine Palette, der schwerste unten. Bubble Sort vergleicht immer zwei Nachbarn und tauscht sie, wenn der leichtere vorn steht. Zum Tauschen hebt der Greifarm einen Karton an: Er ist das Hilfsfach `tmp`. Danach stapelt er in sortierter Reihenfolge.',
    pseudo: [
      'ALGORITHMUS SortierenUndStapeln',
      '// Schwerstes Teil nach vorn: Es kommt zuerst auf die Palette',
      'gewichte <- [1200, 300, 2500, 800]',
      'n <- LÄNGE(gewichte)',
      'FÜR runde VON 1 BIS n - 1',
      '  FÜR i VON 0 BIS n - 2',
      '    WENN gewichte[i] < gewichte[i + 1] DANN',
      '      tmp <- gewichte[i]',
      '      gewichte[i] <- gewichte[i + 1]',
      '      gewichte[i + 1] <- tmp',
      '    ENDE WENN',
      '  ENDE FÜR',
      'ENDE FÜR',
      'FÜR JEDES g IN gewichte',
      '  AUSGABE "Stapeln:", g, "g"',
      'ENDE FÜR',
      'ENDE'
    ].join('\n'),
    faelle: [
      { name: 'gemischt' },
      { name: 'genau verkehrt herum', ersetze: [['1200, 300, 2500, 800', '300, 800, 1200, 2500']] }
    ],
    languages: {
      java: [
        'public class Stapeln {  @1',
        '    public static void main(String[] args) {',
        '        // Schwerstes Teil nach vorn: Es kommt zuerst auf die Palette  @2',
        '        int[] gewichte = {1200, 300, 2500, 800};  @3',
        '        int n = gewichte.length;  @4',
        '        for (int runde = 1; runde <= n - 1; runde++) {  @5',
        '            for (int i = 0; i <= n - 2; i++) {  @6',
        '                if (gewichte[i] < gewichte[i + 1]) {  @7',
        '                    int tmp = gewichte[i];  @8',
        '                    gewichte[i] = gewichte[i + 1];  @9',
        '                    gewichte[i + 1] = tmp;  @10',
        '                }  @11',
        '            }  @12',
        '        }  @13',
        '        for (int g : gewichte) {  @14',
        '            System.out.println("Stapeln: " + g + " g");  @15',
        '        }  @16',
        '    }',
        '}  @17'
      ],
      python: [
        '# Schwerstes Teil nach vorn: Es kommt zuerst auf die Palette  @2',
        'gewichte = [1200, 300, 2500, 800]  @3',
        'n = len(gewichte)  @4',
        'for runde in range(1, n):  @5',
        '    for i in range(0, n - 1):  @6',
        '        if gewichte[i] < gewichte[i + 1]:  @7',
        '            tmp = gewichte[i]  @8',
        '            gewichte[i] = gewichte[i + 1]  @9',
        '            gewichte[i + 1] = tmp  @10',
        'for g in gewichte:  @14',
        '    print("Stapeln:", g, "g")  @15'
      ]
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return stapelVorschau(x.wahl);
      return stapelBild.call(this, v, ev, i, all, x);
    },
    hud(v) { return [['runde', wert(v.runde)], ['i', wert(v.i)], ['tmp', wert(v.tmp)], ['gewichte', Array.isArray(v.gewichte) ? '[' + v.gewichte.join(', ') + ']' : '–']]; },
    metapher: 'Zwei Kartons tauschen auf einem vollen Band: Einer muss kurz **in die Luft**, sonst ist kein Platz. Der Greifarm hebt ihn an, der Nachbar rückt nach, der Arm setzt ab. Die Hand des Greifarms ist das **Hilfsfach** `tmp`. Nach jeder Runde ist der leichteste Karton ganz nach hinten gewandert, wie eine Blase im Wasser nach oben steigt.',
    beruf: 'Sortieren steckt hinter jeder Liste „nach Preis“ oder „nach Datum“. Im Projekt nutzt du die fertigen Sortierfunktionen, in der Prüfung wird Bubble Sort von Hand durchgespielt und programmiert: zwei Schleifen, Nachbarvergleich, Tausch mit Hilfsvariable.',
    notizen: {
      1: { bild: 'Der Greifarm bekommt sein Programm.' },
      2: { bild: 'Eine Notiz: Absteigend sortieren, damit das schwerste Teil zuerst gestapelt wird.' },
      3: { bild: 'Vier Kartons liegen ungeordnet auf dem Band, jeder mit seinem Index.', beruf: 'Gewichte in Gramm als ganze Zahlen: Vergleiche bleiben exakt.' },
      4: { bild: 'Wie viele Kartons sind es? Vier.' },
      5: { bild: 'Eine neue Runde beginnt.', beruf: '`n - 1` Runden genügen: Nach jeder Runde steht mindestens ein weiterer Karton an seinem endgültigen Platz.' },
      6: { bild: 'Das nächste Nachbarpaar ist dran.', beruf: 'Bis `n - 2`, weil `i + 1` sonst über das Ende der Liste hinauszeigt. Ein Index zu weit wäre ein **Laufzeitfehler**.' },
      7: { bild: 'Beide Kartons werden gewogen: Steht der leichtere vorn?', beruf: '`<` sortiert **absteigend**, `>` aufsteigend. Ein einziges Zeichen entscheidet die Richtung.' },
      8: { bild: 'Der Greifarm hebt den linken Karton an. Seine Hand ist jetzt `tmp`.', beruf: 'Ohne Hilfsvariable wäre der linke Wert in der nächsten Zeile überschrieben und verloren.' },
      9: { bild: 'Der rechte Nachbar rückt in die Lücke.' },
      10: { bild: 'Der Arm setzt den Karton rechts ab. Getauscht.', beruf: 'Tauschen heißt immer: **sichern, überschreiben, zurückschreiben**.' },
      11: { bild: 'Ende des Vergleichs.' },
      12: { bild: 'Die Runde ist durch, hinten steht ein Karton an seinem Platz.' },
      13: { bild: 'Alle Runden sind durch: absteigend sortiert.' },
      14: { bild: 'Jetzt wird gestapelt, in sortierter Reihenfolge.' },
      15: { bild: 'Der Greifarm setzt den nächsten Karton auf den Stapel.' },
      16: { bild: 'Der Stapel ist komplett.' },
      17: { bild: 'Fertig: das schwerste Teil unten, das leichteste oben.' }
    },
    aufgaben: [
      {
        titel: 'Das leichteste Teil finden',
        text: 'Bevor gestapelt wird, will der Greifarm wissen, welcher Karton der leichteste ist: Der kommt ganz oben auf den Stapel. Ergänze den **Startwert** und die Bedingung. Geprüft wird mit vier Kartons, mit nur einem Karton und mit drei anderen.',
        geruest: 'gewichte <- [1200, 300, 2500, 800]\n...\nFÜR JEDES g IN gewichte\n  WENN ... DANN\n    leichtestes <- g\n  ENDE WENN\nENDE FÜR\nAUSGABE "Leichtestes Teil:", leichtestes, "g"',
        vorschlaege: [
          ['leichtestes <- gewichte[0]', 'leichtestes <- 0', 'leichtestes <- LÄNGE(gewichte)'],
          ['g < leichtestes', 'g > leichtestes', 'g = leichtestes']
        ],
        faelle: [
          { name: 'vier Kartons', aus: 'Leichtestes Teil: 300 g' },
          { name: 'ein Karton', ersetze: [['1200, 300, 2500, 800', '5000']], aus: 'Leichtestes Teil: 5000 g' },
          { name: 'drei Kartons', ersetze: [['1200, 300, 2500, 800', '900, 400, 700']], aus: 'Leichtestes Teil: 400 g' }
        ],
        loesung: 'gewichte <- [1200, 300, 2500, 800]\nleichtestes <- gewichte[0]\nFÜR JEDES g IN gewichte\n  WENN g < leichtestes DANN\n    leichtestes <- g\n  ENDE WENN\nENDE FÜR\nAUSGABE "Leichtestes Teil:", leichtestes, "g"',
        java: [
          'public class Leichtestes {',
          '    public static void main(String[] args) {',
          '        int[] gewichte = {1200, 300, 2500, 800};',
          '        int leichtestes = gewichte[0];   // mit einem echten Wert starten',
          '        for (int g : gewichte) {',
          '            if (g < leichtestes) {',
          '                leichtestes = g;',
          '            }',
          '        }',
          '        System.out.println("Leichtestes Teil: " + leichtestes + " g");',
          '    }',
          '}'
        ],
        python: [
          'gewichte = [1200, 300, 2500, 800]',
          'leichtestes = gewichte[0]   # mit einem echten Wert starten; fertig: min(gewichte)',
          'for g in gewichte:',
          '    if g < leichtestes:',
          '        leichtestes = g',
          'print("Leichtestes Teil:", leichtestes, "g")'
        ],
        bild(v, ev, i, all, x) {
          const liste = Array.isArray(v.gewichte) ? v.gewichte.slice(0, 5) : [];
          let k = -1;
          for (let j = Math.min(i, all.length - 1); j >= 0; j--) { const m = /\(Element (\d+) von/.exec(all[j].msg || ''); if (m) { k = +m[1] - 1; break; } if (/Alle Elemente sind durch/.test(all[j].msg || '')) break; }
          const z = { laeuft: 0.15, bannerY: 44, teile: [], warn: '', ok: '', stationen: [], ablagen: [], paletten: [], greifer: Object.assign({}, SORT_PARK) };
          liste.forEach((w, j) => z.teile.push({ id: 'g' + j, typ: 'karton', x: SORT_X(j), label: w + ' g', index: j, status: j === k ? 'scan' : 'ok' }));
          if (v.leichtestes !== undefined) {
            const j = liste.indexOf(v.leichtestes);
            z.greifer = j >= 0 ? { x: SORT_X(j), hoch: 44, zu: 0, name: 'leichtestes = ' + v.leichtestes } : Object.assign({}, SORT_PARK, { name: 'leichtestes = ' + v.leichtestes });
          }
          if (ev && ev.error) { z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
          endkontrolle(z, ev, x, 'LEICHTESTES TEIL: ' + v.leichtestes + ' G');
          return z;
        },
        hud(v) { return [['g', wert(v.g)], ['leichtestes', wert(v.leichtestes)]]; },
        tipp: 'Startest du mit 0, ist kein Karton leichter, und die 0 bleibt stehen, obwohl kein Karton 0 g wiegt. Starte mit einem Wert, der wirklich in der Liste steht.',
        erklaerung: 'Das **Minimum-Muster**: Startwert ist das erste Element, dann wird jedes Element verglichen, und nur ein **kleineres** ersetzt den bisherigen Kandidaten. Mit `>` hättest du das Maximum gesucht. Eine 0 oder die Länge als Startwert sind Werte, die gar nicht in der Liste stehen: ein **Logikfehler**, der ohne Absturz Falsches liefert.'
      },
      {
        titel: 'Eine Runde tauschen',
        text: 'Eine einzige Runde Bubble Sort: Jedes Nachbarpaar wird verglichen, und steht der leichtere vorn, tauschen die beiden. Ergänze die zwei Zeilen, in denen der Greifarm einen Karton **anhebt** und **wieder absetzt**. Danach steht der leichteste Karton ganz hinten.',
        geruest: 'gewichte <- [300, 1200, 800, 2500]\nFÜR i VON 0 BIS LÄNGE(gewichte) - 2\n  WENN gewichte[i] < gewichte[i + 1] DANN\n    tmp <- ...\n    gewichte[i] <- gewichte[i + 1]\n    gewichte[i + 1] <- ...\n  ENDE WENN\nENDE FÜR\nAUSGABE gewichte',
        vorschlaege: [
          ['gewichte[i]', 'gewichte[i + 1]', '0'],
          ['tmp', 'gewichte[i]', 'gewichte[i + 1]']
        ],
        faelle: [
          { name: 'leichtestes vorn', aus: '[1200, 800, 2500, 300]' },
          { name: 'andere Reihenfolge', ersetze: [['300, 1200, 800, 2500', '2500, 800, 1200, 300']], aus: '[2500, 1200, 800, 300]' }
        ],
        loesung: 'gewichte <- [300, 1200, 800, 2500]\nFÜR i VON 0 BIS LÄNGE(gewichte) - 2\n  WENN gewichte[i] < gewichte[i + 1] DANN\n    tmp <- gewichte[i]\n    gewichte[i] <- gewichte[i + 1]\n    gewichte[i + 1] <- tmp\n  ENDE WENN\nENDE FÜR\nAUSGABE gewichte',
        java: [
          'import java.util.Arrays;',
          '',
          'public class EineRunde {',
          '    public static void main(String[] args) {',
          '        int[] gewichte = {300, 1200, 800, 2500};',
          '        for (int i = 0; i <= gewichte.length - 2; i++) {',
          '            if (gewichte[i] < gewichte[i + 1]) {',
          '                int tmp = gewichte[i];',
          '                gewichte[i] = gewichte[i + 1];',
          '                gewichte[i + 1] = tmp;',
          '            }',
          '        }',
          '        System.out.println(Arrays.toString(gewichte));',
          '    }',
          '}'
        ],
        python: [
          'gewichte = [300, 1200, 800, 2500]',
          'for i in range(0, len(gewichte) - 1):',
          '    if gewichte[i] < gewichte[i + 1]:',
          '        tmp = gewichte[i]   # Python kann auch: a[i], a[i + 1] = a[i + 1], a[i]',
          '        gewichte[i] = gewichte[i + 1]',
          '        gewichte[i + 1] = tmp',
          'print(gewichte)'
        ],
        bild: sortBild({ liste: 'gewichte', hilfs: 'tmp', stapeln: false, gut: 'LEICHTESTES TEIL IST HINTEN' }),
        hud(v) { return [['i', wert(v.i)], ['tmp', wert(v.tmp)], ['gewichte', Array.isArray(v.gewichte) ? '[' + v.gewichte.join(', ') + ']' : '–']]; },
        tipp: 'Gesichert wird der Wert, der in der nächsten Zeile **überschrieben** wird. Und zurückgelegt wird genau das, was der Greifarm in der Hand hält.',
        erklaerung: 'Erst `tmp <- gewichte[i]` sichern, dann `gewichte[i]` überschreiben, dann `gewichte[i + 1] <- tmp` zurückschreiben. Wer den rechten Wert sichert oder statt `tmp` einen Listenplatz zurückschreibt, hat am Ende zwei gleiche Kartons im Regal und einen verloren. Python kennt dafür die Kurzform `a[i], a[i + 1] = a[i + 1], a[i]`.'
      }
    ],
    falle: 'Die Richtung steckt in einem Zeichen: `<` im Vergleich sortiert absteigend, `>` aufsteigend. Und beim Tauschen ohne `tmp` verschwindet ein Wert: `a <- b` gefolgt von `b <- a` ergibt zweimal b.',
    challenge: {
      typ: 'wahl',
      frage: 'Welche Bedingung im Bubble Sort sorgt dafür, dass der **schwerste** Karton zuerst gestapelt wird und unten liegt? Beim Auswählen zeigt die Bühne den Stapel, der damit entstünde.\n\n`WENN … DANN` (danach wird getauscht)',
      optionen: [
        { t: '`gewichte[i] < gewichte[i + 1]`', ok: true, warum: 'Getauscht wird, wenn der leichtere vorn steht. So wandern die schweren nach vorn und werden zuerst gestapelt.' },
        { t: '`gewichte[i] > gewichte[i + 1]`', warum: 'Das sortiert aufsteigend: Der leichteste Karton liegt unten, der schwerste oben. Der Stapel kippt.' },
        { t: '`gewichte[i] = gewichte[i + 1]`', warum: 'Getauscht würde nur bei gleichem Gewicht, und das ändert nichts. Die Kartons bleiben ungeordnet.' },
        { t: '`gewichte[i] != gewichte[i + 1]`', warum: 'Dann wird jedes ungleiche Paar getauscht, egal wie herum. Das ist kein Sortieren, nur Durcheinanderschieben.' }
      ],
      erklaerung: 'Bubble Sort tauscht Nachbarn, die **falsch herum** stehen. Was „falsch herum“ heißt, legt der Vergleich fest: `<` für absteigend, `>` für aufsteigend.'
    }
  });

  /* ---------- Funktionen: der Kartonautomat ---------- */
  // cfg: station, ein(lokaleVars) → Teil, das hineingeht, aus(Rückgabetext) → Teile, die herauskommen
  function automatBild(cfg) {
    return function (v, ev, i, all, x) {
      const sc = ev ? ev.scopes : [{ vars: {} }], glob = sc[0].vars, lok = sc.length > 1 ? sc[sc.length - 1] : null;
      const vorEv = i > 0 ? all[i - 1] : null, vorSc = vorEv ? vorEv.scopes : [], vorLok = vorSc.length > 1 ? vorSc[vorSc.length - 1] : null;
      const msg = (ev && ev.msg) || '', zurueck = /^GIB ZURÜCK (.+?)\. Die Funktion endet/.exec(msg);
      const neu = (n, wert, alt) => JSON.stringify(wert) !== JSON.stringify(alt);
      const z = { laeuft: lok ? 0.4 : 0.1, teile: [], warn: '', ok: '', ablagen: [], stationen: [] };
      // lokale Variablen: nur während des Aufrufs, links neben dem Automaten
      if (lok) Object.keys(lok.vars).slice(0, 3).forEach((n, k) => z.ablagen.push({ id: 'l-' + n, x: 120 + k * 130, name: n, anzahl: wert(lok.vars[n]), akt: neu(n, lok.vars[n], vorLok && vorLok.name === lok.name ? vorLok.vars[n] : undefined) }));
      // globale Variablen rechts oben (höchstens zwei, die neuesten)
      const G = Object.keys(glob).slice(-2), gx = G.length === 1 ? [890] : [770, 890];
      G.forEach((n, k) => z.ablagen.push({ id: 'g-' + n, x: gx[k], name: n, anzahl: wert(glob[n]), akt: neu(n, glob[n], vorSc[0] ? vorSc[0].vars[n] : undefined) }));
      const args = lok ? (/\((.*)\)$/.exec(lok.name || '') || [, ''])[1] : '';
      z.stationen.push({ id: 'auto', x: 600, name: cfg.station, anzeige: zurueck ? '→ ' + zurueck[1] : lok ? '(' + args + ')' : 'BEREIT', led: zurueck ? 'gruen' : lok ? 'gelb' : 'aus', scan: lok && !zurueck ? 1 : 0 });
      if (lok && !zurueck) z.teile.push(Object.assign({ id: 'ein', x: 600, status: 'scan' }, cfg.ein(lok.vars)));
      // Ergebnis des letzten Aufrufs liegt rechts auf dem Band, bis der nächste Aufruf beginnt
      for (let j = Math.min(i, all.length - 1); j >= 0; j--) {
        const m = all[j].msg || '', r = /^GIB ZURÜCK (.+?)\. Die Funktion endet/.exec(m);
        if (/^Aufruf: /.test(m)) break;
        if (r) { cfg.aus(r[1]).forEach((p, k) => z.teile.push(Object.assign({ id: 'aus' + k, x: 700 + k * 90 }, p))); break; }
      }
      if (ev && ev.error) { z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
      endkontrolle(z, ev, x, cfg.gut);
      if (!z.warn && !z.ok && ev && ev.end && !(x && x.fall && x.fall.aus !== undefined)) z.ok = cfg.fertig || 'EIN AUTOMAT, MEHRERE AUFRUFE';
      return z;
    };
  }
  const kartonAus = (t) => { const n = Math.max(0, Math.min(3, parseInt(t, 10) || 0)); return Array.from({ length: n }, (e, k) => ({ typ: 'karton', label: k === n - 1 && +t > 3 ? '… ' + t : '' })); };
  const kartonBild = automatBild({ station: 'kartons()', ein: (lv) => ({ typ: 'ram', label: lv.teile !== undefined ? lv.teile + ' Teile' : '' }), aus: kartonAus, fertig: 'EIN AUTOMAT, ZWEI AUFTRÄGE' });
  // Vorschau der Challenge: nach dem Aufruf gibt es nur noch die globalen Fächer
  function automatNachher() {
    return { laeuft: 0.1, teile: kartonAus('3').map((p, k) => Object.assign({ id: 'aus' + k, x: 700 + k * 90 }, p)), ok: '', warn: '',
      ablagen: [{ id: 'g-a', x: 890, name: 'a', anzahl: '3' }], stationen: [{ id: 'auto', x: 600, name: 'kartons()', anzeige: 'BEREIT', led: 'aus', scan: 0 }] };
  }
  SW.szene({
    welt: 'factory', thema: 'pseudo-funcs',
    titel: 'Der Kartonautomat',
    kurz: 'Wie viele Kartons braucht ein Auftrag? Die Rechnung steckt in einem Automaten: oben Teile und Kartongröße hinein, unten die Zahl der Kartons heraus. Derselbe Automat bedient jeden Auftrag. Seine Zahnräder, die lokalen Variablen, sieht man nur, solange er läuft.',
    pseudo: [
      'ALGORITHMUS Kartonautomat',
      'FUNKTION kartons(teile, proKarton)',
      '  anzahl <- teile DIV proKarton',
      '  WENN teile MOD proKarton > 0 DANN',
      '    anzahl <- anzahl + 1',
      '  ENDE WENN',
      '  GIB ZURÜCK anzahl',
      'ENDE FUNKTION',
      'a <- kartons(7, 3)',
      'b <- kartons(8, 4)',
      'AUSGABE "Auftrag A:", a, "Kartons, Auftrag B:", b, "Kartons"',
      'AUSGABE "Zusammen:", a + b, "Kartons"',
      'ENDE'
    ].join('\n'),
    languages: {
      java: [
        'public class Kartonautomat {  @1',
        '    static int kartons(int teile, int proKarton) {  @2',
        '        int anzahl = teile / proKarton;  @3',
        '        if (teile % proKarton > 0) {  @4',
        '            anzahl = anzahl + 1;  @5',
        '        }  @6',
        '        return anzahl;  @7',
        '    }  @8',
        '',
        '    public static void main(String[] args) {',
        '        int a = kartons(7, 3);  @9',
        '        int b = kartons(8, 4);  @10',
        '        System.out.println("Auftrag A: " + a + " Kartons, Auftrag B: " + b + " Kartons");  @11',
        '        System.out.println("Zusammen: " + (a + b) + " Kartons");  @12',
        '    }',
        '}  @13'
      ],
      python: [
        'def kartons(teile, pro_karton):  @2',
        '    anzahl = teile // pro_karton  @3',
        '    if teile % pro_karton > 0:  @4',
        '        anzahl = anzahl + 1  @5',
        '    return anzahl  @7',
        '',
        'a = kartons(7, 3)  @9',
        'b = kartons(8, 4)  @10',
        'print("Auftrag A:", a, "Kartons, Auftrag B:", b, "Kartons")  @11',
        'print("Zusammen:", a + b, "Kartons")  @12'
      ]
    },
    bild(v, ev, i, all, x) { return x && x.wahl !== undefined ? automatNachher() : kartonBild.call(this, v, ev, i, all, x); },
    hud(v, ev) { const sc = ev ? ev.scopes : []; return [['Aufruf', sc.length > 1 ? sc[sc.length - 1].name : '–'], ['a', wert(v.a)], ['b', wert(v.b)]]; },
    metapher: 'Eine Funktion ist ein **Getränkeautomat**: Oben gibst du etwas hinein (die **Parameter**), drinnen läuft ein Ablauf, unten kommt ein Ergebnis heraus (der **Rückgabewert**). Derselbe Automat bedient jeden Kunden. Seine **Zahnräder** (lokale Variablen) gibt es nur im Automaten, und nur, solange er läuft.',
    beruf: 'Funktionen machen Code wiederverwendbar und prüfbar: Versandkosten, Rabatte, Steuern stehen in genau einer Funktion. In der Prüfung musst du Parameter, Rückgabewert und Aufruf auseinanderhalten und sagen, welche Variable wo existiert.',
    notizen: {
      1: { bild: 'Die Halle bekommt einen Kartonautomaten.' },
      2: { bild: 'Der Bauplan des Automaten: zwei Einwürfe, teile und proKarton.', beruf: 'Der Kopf legt Name und **Parameter** fest. Aufgeschrieben läuft noch nichts: Der Ablauf überspringt den Block bis zum ersten Aufruf.' },
      3: { bild: 'Drinnen: So viele Kartons werden voll.', beruf: '`anzahl` ist eine **lokale Variable**. Sie entsteht beim Aufruf und verschwindet mit `GIB ZURÜCK`.' },
      4: { bild: 'Bleibt ein Rest übrig?' },
      5: { bild: 'Für den Rest gibt es einen Karton mehr.' },
      6: { bild: 'Ende der Prüfung.' },
      7: { bild: 'Unten fällt das Ergebnis heraus, die Zahnräder stehen still.', beruf: '`GIB ZURÜCK` beendet die Funktion sofort und liefert den Wert an die Stelle des Aufrufs. In Java und Python: `return`.' },
      8: { bild: 'Ende des Bauplans.' },
      9: { bild: 'Erster Auftrag: 7 Teile, 3 pro Karton. Der Automat läuft.', beruf: '7 und 3 sind die **Argumente**: die Werte beim Aufruf. Sie landen in der Reihenfolge in den Parametern, 7 in teile, 3 in proKarton.' },
      10: { bild: 'Derselbe Automat, ein anderer Auftrag: 8 Teile, 4 pro Karton.', beruf: 'Einmal schreiben, beliebig oft aufrufen. Ändert sich die Regel, ändert sich eine Stelle.' },
      11: { bild: 'Die Ergebnisse liegen in den globalen Fächern a und b.' },
      12: { bild: 'Mit Rückgabewerten lässt sich weiterrechnen: a + b.', beruf: 'Weiterrechnen geht nur mit einem **Rückgabewert**. Eine Funktion, die nur `AUSGABE` macht, liefert nichts zurück.' },
      13: { bild: 'Fertig. Die Zahnräder sind weg, die Ergebnisse bleiben.' }
    },
    aufgaben: [
      {
        titel: 'Zurückgeben statt nur zeigen',
        text: 'Der Automat `versandgewicht` rechnet zum Nettogewicht 350 g für den Karton dazu. Mit seinem Ergebnis wird weitergerechnet: Zwei Pakete wiegen zusammen so viel wie zwei Aufrufe. Ergänze den Kopf und die letzte Zeile der Funktion. Ein Automat, der das Ergebnis nur aufs Display schreibt, hat dir noch keinen Becher gegeben.',
        geruest: 'FUNKTION versandgewicht(...)\n  ...\nENDE FUNKTION\ng <- versandgewicht(1200)\nAUSGABE "Mit Karton:", g, "g"\nAUSGABE "Zwei Pakete:", versandgewicht(1200) + versandgewicht(800), "g"',
        vorschlaege: [
          ['netto', 'gewicht', 'netto, karton'],
          ['GIB ZURÜCK netto + 350', 'AUSGABE netto + 350', 'GIB ZURÜCK netto']
        ],
        faelle: [
          { name: '1200 g netto', aus: 'Mit Karton: 1550 g\nZwei Pakete: 2700 g' },
          { name: '500 g netto', ersetze: [['versandgewicht(1200)', 'versandgewicht(500)']], aus: 'Mit Karton: 850 g\nZwei Pakete: 2000 g' }
        ],
        loesung: 'FUNKTION versandgewicht(netto)\n  GIB ZURÜCK netto + 350\nENDE FUNKTION\ng <- versandgewicht(1200)\nAUSGABE "Mit Karton:", g, "g"\nAUSGABE "Zwei Pakete:", versandgewicht(1200) + versandgewicht(800), "g"',
        java: [
          'public class Versandgewicht {',
          '    static int versandgewicht(int netto) {',
          '        return netto + 350;',
          '    }',
          '',
          '    public static void main(String[] args) {',
          '        int g = versandgewicht(1200);',
          '        System.out.println("Mit Karton: " + g + " g");',
          '        System.out.println("Zwei Pakete: " + (versandgewicht(1200) + versandgewicht(800)) + " g");',
          '    }',
          '}'
        ],
        python: [
          'def versandgewicht(netto):',
          '    return netto + 350',
          '',
          'g = versandgewicht(1200)',
          'print("Mit Karton:", g, "g")',
          'print("Zwei Pakete:", versandgewicht(1200) + versandgewicht(800), "g")'
        ],
        bild: automatBild({ station: 'versandgew()', ein: (lv) => ({ typ: 'gpu', label: lv.netto !== undefined ? lv.netto + ' g' : '' }), aus: (t) => (/^-?\d+$/.test(t) ? [{ typ: 'karton', label: t + ' g' }] : []) }),
        hud(v, ev) { const sc = ev ? ev.scopes : []; return [['Aufruf', sc.length > 1 ? sc[sc.length - 1].name : '–'], ['g', wert(v.g)]]; },
        tipp: 'Der Parametername im Kopf muss zu dem passen, womit die Funktion drinnen rechnet. Und `AUSGABE` zeigt nur etwas an: Der Aufrufer bekommt dann NICHTS zurück und kann nicht weiterrechnen.',
        erklaerung: '`FUNKTION versandgewicht(netto)` nimmt einen Wert entgegen, `GIB ZURÜCK netto + 350` liefert das Ergebnis an die Aufrufstelle. Deshalb funktioniert `versandgewicht(1200) + versandgewicht(800)`. Mit `AUSGABE` stünde dort NICHTS + NICHTS. Ein zweiter Parameter `karton` ohne Argument beim Aufruf bricht ab: Jeder Parameter braucht beim Aufruf einen Wert.'
      },
      {
        titel: 'Die Reihenfolge der Argumente',
        text: 'Kleine Kartons fassen 2 Teile, große 5. Der Kartonautomat von oben wird zweimal aufgerufen, einmal für jede Größe. Achte auf die **Reihenfolge**: Das erste Argument landet im ersten Parameter. Geprüft wird mit 7, 10 und 1 Teil.',
        geruest: 'FUNKTION kartons(teile, proKarton)\n  anzahl <- teile DIV proKarton\n  WENN teile MOD proKarton > 0 DANN\n    anzahl <- anzahl + 1\n  ENDE WENN\n  GIB ZURÜCK anzahl\nENDE FUNKTION\nEINGABE teile\nAUSGABE "Kleine Kartons:", ...\nAUSGABE "Große Kartons:", ...',
        vorschlaege: [
          ['kartons(teile, 2)', 'kartons(2, teile)', 'kartons(teile)'],
          ['kartons(teile, 5)', 'kartons(5, teile)', 'teile DIV 5']
        ],
        faelle: [
          { name: '7 Teile', eingaben: ['7'], aus: 'Kleine Kartons: 4\nGroße Kartons: 2' },
          { name: '10 Teile', eingaben: ['10'], aus: 'Kleine Kartons: 5\nGroße Kartons: 2' },
          { name: '1 Teil', eingaben: ['1'], aus: 'Kleine Kartons: 1\nGroße Kartons: 1' }
        ],
        loesung: 'FUNKTION kartons(teile, proKarton)\n  anzahl <- teile DIV proKarton\n  WENN teile MOD proKarton > 0 DANN\n    anzahl <- anzahl + 1\n  ENDE WENN\n  GIB ZURÜCK anzahl\nENDE FUNKTION\nEINGABE teile\nAUSGABE "Kleine Kartons:", kartons(teile, 2)\nAUSGABE "Große Kartons:", kartons(teile, 5)',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Kartongroessen {',
          '    static int kartons(int teile, int proKarton) {',
          '        int anzahl = teile / proKarton;',
          '        if (teile % proKarton > 0) {',
          '            anzahl = anzahl + 1;',
          '        }',
          '        return anzahl;',
          '    }',
          '',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int teile = sc.nextInt();',
          '        System.out.println("Kleine Kartons: " + kartons(teile, 2));',
          '        System.out.println("Große Kartons: " + kartons(teile, 5));',
          '    }',
          '}'
        ],
        python: [
          'def kartons(teile, pro_karton):',
          '    anzahl = teile // pro_karton',
          '    if teile % pro_karton > 0:',
          '        anzahl = anzahl + 1',
          '    return anzahl',
          '',
          'teile = int(input())',
          'print("Kleine Kartons:", kartons(teile, 2))',
          'print("Große Kartons:", kartons(teile, 5))'
        ],
        bild: kartonBild,
        hud(v, ev) { const sc = ev ? ev.scopes : []; return [['Aufruf', sc.length > 1 ? sc[sc.length - 1].name : '–'], ['teile (global)', wert(sc[0] ? sc[0].vars.teile : undefined)]]; },
        tipp: 'Lies den Kopf: `kartons(teile, proKarton)`. Was beim Aufruf an erster Stelle steht, wird zu `teile`. Und `teile DIV 5` vergisst die Teile, die keinen vollen Karton füllen.',
        erklaerung: 'Argumente werden **nach Position** verteilt, nicht nach Namen. `kartons(2, teile)` rechnet „2 Teile, so viele pro Karton, wie Teile da sind“ und liefert fast immer 1. Ohne zweites Argument bricht der Aufruf ab. Und dass die globale Variable auch `teile` heißt, ist kein Problem: Im Automaten gilt der Parameter, draußen die globale Variable.'
      }
    ],
    falle: 'Lokal ist lokal. Nach `a <- kartons(7, 3)` gibt es draußen kein `anzahl`, nur `a`. Und eine Funktion ohne `GIB ZURÜCK` liefert NICHTS, auch wenn sie etwas ausgegeben hat.',
    challenge: {
      typ: 'wahl',
      frage: 'Nach `a <- kartons(7, 3)` steht die Zeile `AUSGABE anzahl`. Was passiert? Beim Auswählen zeigt die Bühne die Fächer nach dem Aufruf.',
      optionen: [
        { t: 'Der Ablauf bricht ab: `anzahl` hat außerhalb der Funktion keinen Wert', ok: true, warum: '`anzahl` ist eine lokale Variable. Sie existiert nur, solange der Automat läuft. Draußen gibt es nur `a`.' },
        { t: 'Es wird 3 ausgegeben, der letzte Wert von `anzahl`', warum: 'Der Wert 3 ist mit `GIB ZURÜCK` nach `a` gewandert. Das Zahnrad `anzahl` gibt es danach nicht mehr.' },
        { t: 'Es wird 0 ausgegeben, weil `anzahl` zurückgesetzt wurde', warum: 'Zurückgesetzt wird nichts: Die Variable verschwindet ganz. Darum gibt es auch keine 0.' },
        { t: 'Es wird `a` ausgegeben, weil `anzahl` in `a` umbenannt wurde', warum: 'Zurückgegeben wird der **Wert**, nicht die Variable. `a` und `anzahl` sind zwei verschiedene Fächer.' }
      ],
      erklaerung: 'Lokale Variablen leben vom Aufruf bis `GIB ZURÜCK`. Was die Funktion nach draußen geben will, muss sie zurückgeben.'
    }
  });

  /* ---------- Texte: der Scanner liest Zeichen für Zeichen ---------- */
  // cfg: text (Variable mit dem Text), titel, faecher [Variablen rechts oben], liste (Variable mit den Stücken)
  function scannerBild(cfg) {
    return function (v, ev, i, all, x) {
      const text = typeof v[cfg.text] === 'string' ? v[cfg.text] : '', neu = ev ? geaendert(v, all, i) : [];
      let k = -1, durch = false;
      for (let j = Math.min(i, all.length - 1); j >= 0; j--) {
        const m = all[j].msg || '';
        if (/^z = .*\(Element (\d+) von/.test(m)) { k = +/\(Element (\d+) von/.exec(m)[1] - 1; break; }
        if (/Alle Elemente sind durch/.test(m)) { durch = true; break; }
      }
      const zeilen = [text || '""'];
      if (k >= 0 && !durch) zeilen.push(' '.repeat(k) + '^');
      const z = {
        laeuft: 0.2, teile: [], warn: '', ok: '', ablagen: faecher(cfg.faecher, cfg.faecher.map((n, n2) => 700 + n2 * 150), v, neu),
        stationen: [{ id: 'scan', x: 480, name: 'SCANNER', anzeige: k >= 0 && !durch && typeof v.z === 'string' ? 'z = "' + v.z + '"' : 'BEREIT', led: k >= 0 && !durch ? 'gelb' : 'aus', scan: k >= 0 && !durch ? 1 : 0 }],
        zettel: { x: 30, y: 160, w: 330, titel: cfg.titel, zeilen, neu: -1 }
      };
      const liste = Array.isArray(v[cfg.liste]) ? v[cfg.liste].slice(0, 3) : [];
      liste.forEach((t, n) => z.teile.push({ id: 'st' + n, typ: 'karton', x: 640 + n * 110, label: '"' + t + '"', index: n, status: typeof v.i === 'number' && v.i === n ? 'scan' : 'ok' }));
      if (ev && ev.error) { z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
      endkontrolle(z, ev, x, cfg.gut);
      if (!z.warn && !z.ok && ev && ev.end && cfg.fertig && !(x && x.fall && x.fall.aus !== undefined)) z.ok = cfg.fertig(v);
      return z;
    };
  }
  const zerlegeBild = scannerBild({ text: 'zeile', titel: 'ETIKETT', faecher: ['aktuell'], liste: 'teile', fertig: (v) => 'ZERLEGT IN ' + v.teile.length + ' TEILE' });
  // Vorschau der Challenge: zwei Fächer in der Reihenfolge, die die Antwort behauptet
  function faecherVorschau(k) {
    const reihe = k === 1 ? ['Fach 9', 'Fach 10'] : ['Fach 10', 'Fach 9'];
    const z = { laeuft: 0, teile: reihe.map((t, n) => ({ id: t, typ: 'karton', x: 380 + n * 200, label: '"' + t + '"', index: n })), warn: '', ok: '', ablagen: [], stationen: [] };
    if (k === 0) z.ok = 'ALS TEXT: "1" KOMMT VOR "9"'; else z.warn = ['', 'SO SORTIERT NUR EINE ZAHL', 'TEXTE LASSEN SICH VERGLEICHEN', 'DIE LÄNGE ENTSCHEIDET HIER NICHT'][k];
    return z;
  }
  SW.szene({
    welt: 'factory', thema: 'pseudo-texte',
    titel: 'Das Etikett zerlegen',
    kurz: 'Auf jedem Karton klebt ein Etikett wie `GPU;8GB;54900`: drei Werte, getrennt durch Semikolons. Der Scanner liest es Zeichen für Zeichen. Normale Zeichen sammelt er, beim Semikolon ist ein Stück fertig und wandert in die Liste.',
    pseudo: [
      'ALGORITHMUS EtikettZerlegen',
      'zeile <- "GPU;8GB;54900"',
      'teile <- []',
      'aktuell <- ""',
      'FÜR JEDES z IN zeile',
      '  WENN z = ";" DANN',
      '    ANHÄNGEN(teile, aktuell)',
      '    aktuell <- ""',
      '  SONST',
      '    aktuell <- aktuell + z',
      '  ENDE WENN',
      'ENDE FÜR',
      'ANHÄNGEN(teile, aktuell)',
      'FÜR JEDES t IN teile',
      '  AUSGABE t',
      'ENDE FÜR',
      'AUSGABE LÄNGE(teile), "Teile"',
      'ENDE'
    ].join('\n'),
    faelle: [
      { name: 'Grafikkarte' },
      { name: 'SSD', ersetze: [['"GPU;8GB;54900"', '"SSD;1TB"']] }
    ],
    languages: {
      java: [
        'import java.util.ArrayList;',
        '',
        'public class EtikettZerlegen {  @1',
        '    public static void main(String[] args) {',
        '        String zeile = "GPU;8GB;54900";  @2',
        '        ArrayList<String> teile = new ArrayList<>();  @3',
        '        String aktuell = "";  @4',
        '        for (char z : zeile.toCharArray()) {  @5',
        '            if (z == \';\') {  @6',
        '                teile.add(aktuell);  @7',
        '                aktuell = "";  @8',
        '            } else {  @9',
        '                aktuell = aktuell + z;  @10',
        '            }  @11',
        '        }  @12',
        '        teile.add(aktuell);  @13',
        '        for (String t : teile) {  @14',
        '            System.out.println(t);  @15',
        '        }  @16',
        '        System.out.println(teile.size() + " Teile");  @17',
        '    }',
        '}  @18'
      ],
      python: [
        'zeile = "GPU;8GB;54900"  @2',
        'teile = []  @3',
        'aktuell = ""  @4',
        'for z in zeile:  @5',
        '    if z == ";":  @6',
        '        teile.append(aktuell)  @7',
        '        aktuell = ""  @8',
        '    else:  @9',
        '        aktuell = aktuell + z  @10',
        'teile.append(aktuell)  @13',
        'for t in teile:  @14',
        '    print(t)  @15',
        'print(len(teile), "Teile")  @17'
      ]
    },
    bild(v, ev, i, all, x) { return x && x.wahl !== undefined ? faecherVorschau(x.wahl) : zerlegeBild.call(this, v, ev, i, all, x); },
    hud(v) { return [['z', wert(v.z)], ['aktuell', wert(v.aktuell)], ['teile', Array.isArray(v.teile) ? String(v.teile.length) + ' Stück' : '–']]; },
    metapher: 'Der **Scanner** fährt über das Etikett wie ein Finger über eine Zeile: ein Zeichen nach dem anderen. Was er liest, sammelt er in der Hand (`aktuell`). Kommt ein Semikolon, legt er das Gesammelte in einen Karton (die Liste `teile`) und fängt mit leerer Hand neu an.',
    beruf: 'Werte, die durch ein festes Zeichen getrennt sind, sind das häufigste Austauschformat: CSV-Exporte, Logzeilen, Barcodes. In Java und Python heißt der fertige Befehl `split`. In der Prüfung baust du ihn selbst, wenn die Aufgabe „ohne Bibliotheksfunktionen“ sagt.',
    notizen: {
      1: { bild: 'Der Scanner bekommt sein Programm.' },
      2: { bild: 'Das Etikett: drei Werte, zwei Semikolons.', beruf: 'Ein Text (**String**) ist eine Folge von Zeichen. Index 0 ist das erste Zeichen.' },
      3: { bild: 'Eine leere Liste für die fertigen Stücke.' },
      4: { bild: 'Eine leere Hand: noch kein Zeichen gesammelt.', beruf: '`""` ist der **leere Text**, kein Leerzeichen.' },
      5: { bild: 'Der Scanner steht auf dem nächsten Zeichen, die Marke zeigt wo.', beruf: '`FÜR JEDES z IN zeile` liefert die Zeichen nacheinander. Java braucht dafür `toCharArray()`, Python geht direkt `for z in zeile`.' },
      6: { bild: 'Ist es ein Semikolon?', beruf: 'In Java ist `z` ein einzelnes Zeichen (`char`) und wird mit `\';\'` in einfachen Anführungszeichen verglichen.' },
      7: { bild: 'Ein Stück ist fertig und kommt in einen Karton.' },
      8: { bild: 'Die Hand ist wieder leer.' },
      9: { bild: 'Kein Semikolon:' },
      10: { bild: 'Das Zeichen kommt hinten an das Gesammelte.', beruf: '`+` hängt Texte aneinander. Hinten anfügen hält die Reihenfolge.' },
      11: { bild: 'Ende der Entscheidung.' },
      12: { bild: 'Das Etikett ist gelesen.' },
      13: { bild: 'Das letzte Stück hat kein Semikolon dahinter: Es muss nach der Schleife in die Liste.', beruf: 'Der Klassiker unter den Prüfungsfehlern: Ohne diese Zeile fehlt das letzte Stück.' },
      14: { bild: 'Jetzt jedes Stück einzeln ausgeben.' },
      15: { bild: 'Ein Stück pro Zeile.' },
      16: { bild: 'Alle Stücke ausgegeben.' },
      17: { bild: 'Drei Werte, zwei Semikolons.', beruf: '`LÄNGE` funktioniert für Listen und Texte: Java `size()` bzw. `length()`, Python `len()`.' },
      18: { bild: 'Fertig.' }
    },
    aufgaben: [
      {
        titel: 'Ziffern in der Seriennummer',
        text: 'Eine Seriennummer wie `SN-4711-AB` wird geprüft: Wie viele Zeichen hat sie, und wie viele davon sind **Ziffern**? Ziffern liegen im Zeichencode direkt hintereinander, von `"0"` bis `"9"`. Ergänze die Bedingung und den Zählschritt. Geprüft wird auch mit `X9`.',
        geruest: 'nummer <- "SN-4711-AB"\nziffern <- 0\nFÜR JEDES z IN nummer\n  WENN ... DANN\n    ziffern <- ...\n  ENDE WENN\nENDE FÜR\nAUSGABE nummer, LÄNGE(nummer), "Zeichen, davon", ziffern, "Ziffern"',
        vorschlaege: [
          ['z >= "0" UND z <= "9"', 'z >= "0" ODER z <= "9"', 'z = "0" UND z = "9"'],
          ['ziffern + 1', '1', 'z']
        ],
        faelle: [
          { name: 'SN-4711-AB', aus: 'SN-4711-AB 10 Zeichen, davon 4 Ziffern' },
          { name: 'X9', ersetze: [['"SN-4711-AB"', '"X9"']], aus: 'X9 2 Zeichen, davon 1 Ziffern' }
        ],
        loesung: 'nummer <- "SN-4711-AB"\nziffern <- 0\nFÜR JEDES z IN nummer\n  WENN z >= "0" UND z <= "9" DANN\n    ziffern <- ziffern + 1\n  ENDE WENN\nENDE FÜR\nAUSGABE nummer, LÄNGE(nummer), "Zeichen, davon", ziffern, "Ziffern"',
        java: [
          'public class Seriennummer {',
          '    public static void main(String[] args) {',
          '        String nummer = "SN-4711-AB";',
          '        int ziffern = 0;',
          '        for (char z : nummer.toCharArray()) {',
          '            if (z >= \'0\' && z <= \'9\') {   // fertig: Character.isDigit(z)',
          '                ziffern = ziffern + 1;',
          '            }',
          '        }',
          '        System.out.println(nummer + " " + nummer.length() + " Zeichen, davon " + ziffern + " Ziffern");',
          '    }',
          '}'
        ],
        python: [
          'nummer = "SN-4711-AB"',
          'ziffern = 0',
          'for z in nummer:',
          '    if z >= "0" and z <= "9":   # fertig: z.isdigit()',
          '        ziffern = ziffern + 1',
          'print(nummer, len(nummer), "Zeichen, davon", ziffern, "Ziffern")'
        ],
        bild: scannerBild({ text: 'nummer', titel: 'SERIENNUMMER', faecher: ['ziffern'], gut: 'ZIFFERN GEZÄHLT' }),
        hud(v) { return [['z', wert(v.z)], ['ziffern', wert(v.ziffern)]]; },
        tipp: 'Eine Ziffer liegt **zwischen** `"0"` und `"9"`: Beide Bedingungen müssen gleichzeitig gelten. Und gezählt wird wie immer: bisheriger Stand plus eins.',
        erklaerung: '`z >= "0" UND z <= "9"` beschreibt einen Bereich im Zeichencode. Mit ODER wäre jedes Zeichen eine Ziffer, denn jedes liegt über "0" oder unter "9". Ein Zeichen kann nicht gleichzeitig "0" und "9" sein, damit zählst du nie etwas. Java vergleicht einzelne Zeichen mit `\'0\'` in einfachen Anführungszeichen.'
      },
      {
        titel: 'Wieder zusammensetzen',
        text: 'Das Gegenstück zum Zerlegen: Aus den Stücken soll wieder eine Etikettzeile werden. Das Semikolon gehört nur **zwischen** die Werte: drei Werte, zwei Semikolons. Fang mit dem ersten Stück an und setze vor jedes weitere ein Semikolon. Geprüft wird auch mit nur einem Stück.',
        geruest: 'teile <- ["GPU", "8GB", "54900"]\n...\nFÜR i VON 1 BIS LÄNGE(teile) - 1\n  zeile <- ...\nENDE FÜR\nAUSGABE zeile',
        vorschlaege: [
          ['zeile <- teile[0]', 'zeile <- ""', 'zeile <- ";"'],
          ['zeile + ";" + teile[i]', 'zeile + teile[i] + ";"', 'teile[i] + ";" + zeile']
        ],
        faelle: [
          { name: 'drei Stücke', aus: 'GPU;8GB;54900' },
          { name: 'ein Stück', ersetze: [['"GPU", "8GB", "54900"', '"SSD"']], aus: 'SSD' }
        ],
        loesung: 'teile <- ["GPU", "8GB", "54900"]\nzeile <- teile[0]\nFÜR i VON 1 BIS LÄNGE(teile) - 1\n  zeile <- zeile + ";" + teile[i]\nENDE FÜR\nAUSGABE zeile',
        java: [
          'public class Zusammensetzen {',
          '    public static void main(String[] args) {',
          '        String[] teile = {"GPU", "8GB", "54900"};',
          '        String zeile = teile[0];',
          '        for (int i = 1; i <= teile.length - 1; i++) {',
          '            zeile = zeile + ";" + teile[i];',
          '        }',
          '        System.out.println(zeile);   // fertig: String.join(";", teile)',
          '    }',
          '}'
        ],
        python: [
          'teile = ["GPU", "8GB", "54900"]',
          'zeile = teile[0]',
          'for i in range(1, len(teile)):',
          '    zeile = zeile + ";" + teile[i]',
          'print(zeile)   # fertig: ";".join(teile)'
        ],
        bild: scannerBild({ text: 'zeile', titel: 'NEUE ETIKETTZEILE', faecher: [], liste: 'teile', gut: 'ETIKETT WIEDER ZUSAMMENGESETZT' }),
        hud(v) { return [['i', wert(v.i)], ['zeile', wert(v.zeile)]]; },
        tipp: 'Das erste Stück bekommt kein Semikolon davor. Darum steht es schon vor der Schleife in `zeile`, und die Schleife beginnt bei Index 1.',
        erklaerung: 'Start mit `teile[0]`, dann `zeile + ";" + teile[i]` für jedes weitere Stück: Das Semikolon steht immer **vor** dem neuen Stück, nie am Ende. Mit `teile[i] + ";"` entsteht `GPU8GB;54900;`: Das erste Trennzeichen fehlt, und am Ende hängt eins zu viel. Und `teile[i] + ";" + zeile` fügt vorn an und dreht die Reihenfolge um.'
      }
    ],
    falle: 'Beim Zerlegen das letzte Stück vergessen, beim Verbinden ein Trennzeichen zu viel: Beides sind Ränder, und genau dort prüfen Aufgaben. Teste immer auch mit nur einem Stück.',
    challenge: {
      typ: 'wahl',
      frage: 'Die Lagerfächer heißen „Fach 9“ und „Fach 10“. Was gibt `AUSGABE "Fach 10" < "Fach 9"` aus? Beim Auswählen zeigt die Bühne, in welcher Reihenfolge die Fächer dann sortiert würden.',
      optionen: [
        { t: 'WAHR', ok: true, warum: 'Texte werden Zeichen für Zeichen verglichen. „Fach “ ist gleich, dann entscheidet "1" gegen "9", und "1" hat den kleineren Zeichencode.' },
        { t: 'FALSCH', warum: 'So wäre es bei Zahlen: 10 ist größer als 9. Hier stehen aber Texte, und die werden Zeichen für Zeichen verglichen.' },
        { t: 'Ein Fehler, Texte kann man nicht vergleichen', warum: 'Texte lassen sich vergleichen, nach dem Zeichencode. Darum kann man Namen alphabetisch sortieren.' },
        { t: 'WAHR, weil „Fach 10“ länger ist', warum: 'Das Ergebnis stimmt, die Begründung nicht. Die Länge zählt erst, wenn alle Zeichen davor gleich sind.' }
      ],
      erklaerung: 'Wer Fächer, Postleitzahlen oder Artikelnummern als Text sortiert, bekommt 1, 10, 2, 20, 3. Zahlen, nach denen sortiert wird, gehören als Zahl gespeichert.'
    }
  });

  /* ---------- Schreibtischtest: das Prüfprotokoll füllt sich Zeile für Zeile ---------- */
  // Eine Protokollzeile je Schritt, der eine beobachtete Variable ändert; eingetragen wird nur, was sich ändert (Prüfungsform)
  const PROTO = { x: 20, y: 84, w: 440, max: 9 };
  function protokoll(spalten, all, i) {
    const zeilen = [], breite = spalten.map((n) => n.length);
    let vor = {};
    all.forEach((e, j) => {
      const v = SW.varsVon(e), zellen = spalten.map((n) => (v[n] !== undefined && JSON.stringify(v[n]) !== JSON.stringify(vor[n]) ? wert(v[n]) : ''));
      zellen.forEach((c, n) => { breite[n] = Math.max(breite[n], c.length); });
      if (j <= i && zellen.some((c) => c !== '')) zeilen.push({ j, z: e.line + 1, zellen });
      vor = v;
    });
    return { zeilen, breite };
  }
  // Tabelle als Text: feste Spaltenbreiten über den ganzen Lauf, damit beim Abspielen nichts springt
  function tabelle(spalten, breite, zeilen) {
    const zelle = (t, b) => String(t).padEnd(b, ' ');
    const kopf = ['Zeile'].concat(spalten).map((t, n) => zelle(t, n ? breite[n - 1] : 5)).join('  ');
    return [kopf].concat(zeilen.map((r) => [zelle(r.z, 5)].concat(r.zellen.map((c, n) => zelle(c, breite[n]))).join('  ')));
  }
  // cfg: spalten, station, anzeige(v, ev), teil(v, ev, all, i), lager (Variable als Kartonstapel), lagerName, fertig, gut
  function protokollBild(cfg) {
    return function (v, ev, i, all, x) {
      const p = protokoll(cfg.spalten, all, i), sicht = p.zeilen.slice(-PROTO.max);
      // Schleife durch? Dann ist kein Auftrag mehr an der Station
      let durch = false;
      for (let j = Math.min(i, all.length - 1); j >= 0; j--) { const m = all[j].msg || ''; if (/\(Element \d+ von/.test(m)) break; if (/Alle Elemente sind durch/.test(m)) { durch = true; break; } }
      const z = {
        laeuft: 0.15, teile: [], warn: '', ok: '', ablagen: [], paletten: [], bannerY: 44,
        stationen: [{ id: 'pruef', x: 600, name: cfg.station, anzeige: cfg.anzeige(v, ev, durch), led: ev && /^Prüfe/.test(ev.msg || '') ? (/WAHR/.test(ev.msg) ? 'gruen' : 'rot') : 'aus', scan: ev && /^Prüfe/.test(ev.msg || '') ? 1 : 0 }],
        zettel: { x: PROTO.x, y: PROTO.y, w: PROTO.w, titel: 'PRÜFPROTOKOLL · SCHREIBTISCHTEST', zeilen: tabelle(cfg.spalten, p.breite, sicht), neu: sicht.length && sicht[sicht.length - 1].j === i ? sicht.length : -1 }
      };
      const t = cfg.teil && !durch ? cfg.teil(v, ev, all, i) : null;
      if (t) z.teile.push(Object.assign({ id: 'auftrag', x: 600 }, t));
      if (cfg.lager) lagerStapel(z, v[cfg.lager], cfg.lagerName);
      if (ev && ev.error) { z.warn = x && x.endlos ? 'ENDLOSSCHLEIFE' : 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
      endkontrolle(z, ev, x, cfg.gut);
      if (!z.warn && !z.ok && ev && ev.end && cfg.fertig && !(x && x.fall && x.fall.aus !== undefined)) z.ok = cfg.fertig;
      return z;
    };
  }
  // Bestand als Kartonstapel auf einer Palette (höchstens 6 Kartons, darüber steht die Zahl am Schild)
  function lagerStapel(z, n, name) {
    const anz = typeof n === 'number' ? n : 0, sichtbar = Math.max(0, Math.min(6, anz));
    z.paletten.push({ id: 'lager', x: 840, name: (name || 'LAGER') + ': ' + (typeof n === 'number' ? n : '–') });
    for (let k = 0; k < sichtbar; k++) z.teile.push({ id: 'k' + k, typ: 'karton', x: 840, hoch: 8 + k * 40 });
  }
  const pruefText = (ev, links, rechts, op) => (ev && /^Prüfe/.test(ev.msg || '') ? links + ' ' + op + ' ' + rechts + ': ' + (/WAHR/.test(ev.msg) ? 'JA' : 'NEIN') : null);
  const lagerBild = protokollBild({
    spalten: ['menge', 'bestand', 'abgelehnt'], station: 'PRÜFUNG', lager: 'bestand', fertig: 'PROTOKOLL VOLLSTÄNDIG',
    anzeige: (v, ev, durch) => pruefText(ev, v.menge, v.bestand, '<=') || (durch ? 'BESTAND ' + v.bestand : typeof v.menge === 'number' ? 'ENTNAHME ' + v.menge : 'BEREIT'),
    teil(v, ev, all, i) {
      if (typeof v.menge !== 'number' || (ev && ev.end)) return null;
      // abgelehnt in diesem Durchlauf? Dann ist das Teil rot durchgestrichen
      let weg = false;
      for (let j = i; j >= 0; j--) { const m = all[j].msg || ''; if (/\(Element \d+ von/.test(m)) break; if (/^abgelehnt bekommt/.test(m)) weg = true; }
      return { typ: 'karton', label: 'ENTNAHME ' + v.menge, status: weg ? 'defekt' : ev && /^Prüfe/.test(ev.msg || '') ? 'scan' : 'ok' };
    }
  });
  // Vorschau der Challenge: Das Protokoll enthält genau die gewählten Zeilen
  const CH_ZEILEN = [
    { t: '`Zeile 1: lager = 4`', z: 1, lager: 4 },
    { t: '`Zeile 2: m = 3`', z: 2, m: 3 },
    { t: '`Zeile 4: lager = 1`', z: 4, lager: 1 },
    { t: '`Zeile 2: m = 2`', z: 2, m: 2 },
    { t: '`Zeile 4: lager = -1`', z: 4, lager: -1, warum: 'Zeile 4 läuft im zweiten Durchlauf gar nicht: `2 <= 1` ist FALSCH. Genau dafür steht die Bedingung da, das Lager wird nie negativ.' },
    { t: '`Zeile 4: lager = 2`', z: 4, lager: 2, warum: 'Das wäre 4 − 2: gerechnet mit dem Startwert. Nach dem ersten Durchlauf steht in `lager` aber schon 1.' }
  ];
  function protokollVorschau(reihe) {
    const gew = reihe.map((k) => CH_ZEILEN[k]), breite = [5, 3];
    const zeilen = gew.map((r) => ({ z: r.z, zellen: [r.lager !== undefined ? String(r.lager) : '', r.m !== undefined ? String(r.m) : ''] }));
    const z = { laeuft: 0, teile: [], warn: '', ok: '', ablagen: [], paletten: [], bannerY: 44,
      stationen: [{ id: 'pruef', x: 600, name: 'PRÜFUNG', anzeige: 'VORSCHAU', led: 'aus', scan: 0 }],
      zettel: { x: PROTO.x, y: PROTO.y, w: PROTO.w, titel: 'PRÜFPROTOKOLL · DEINE REIHENFOLGE', zeilen: tabelle(['lager', 'm'], breite, zeilen), neu: zeilen.length } };
    const letzt = gew.filter((r) => r.lager !== undefined).pop();
    lagerStapel(z, letzt ? letzt.lager : undefined);
    return z;
  }
  SW.szene({
    welt: 'factory', thema: 'pseudo-schreibtisch',
    titel: 'Das Prüfprotokoll',
    kurz: 'Das Lager gibt Teile nur heraus, wenn genug da ist. Ob der Ablauf das wirklich tut, zeigt der **Schreibtischtest**: Neben der Halle liegt ein Prüfprotokoll, und jede Zeile, die eine Variable ändert, bekommt dort einen Eintrag. Am Ende steht da, was der Rechner getan hat, bevor er es getan hat.',
    pseudo: [
      'ALGORITHMUS Lagerbestand',
      'bestand <- 5',
      'entnahmen <- [3, 4, 1]',
      'abgelehnt <- 0',
      'FÜR JEDES menge IN entnahmen',
      '  WENN menge <= bestand DANN',
      '    bestand <- bestand - menge',
      '  SONST',
      '    abgelehnt <- abgelehnt + 1',
      '  ENDE WENN',
      'ENDE FÜR',
      'AUSGABE "Bestand:", bestand, "Abgelehnt:", abgelehnt',
      'ENDE'
    ].join('\n'),
    faelle: [
      { name: 'drei Entnahmen' },
      { name: 'Großauftrag zuerst', ersetze: [['3, 4, 1', '6, 2']] }
    ],
    languages: {
      java: [
        'public class Lagerbestand {  @1',
        '    public static void main(String[] args) {',
        '        int bestand = 5;  @2',
        '        int[] entnahmen = {3, 4, 1};  @3',
        '        int abgelehnt = 0;  @4',
        '        for (int menge : entnahmen) {  @5',
        '            if (menge <= bestand) {  @6',
        '                bestand = bestand - menge;  @7',
        '            } else {  @8',
        '                abgelehnt = abgelehnt + 1;  @9',
        '            }  @10',
        '        }  @11',
        '        System.out.println("Bestand: " + bestand + " Abgelehnt: " + abgelehnt);  @12',
        '    }',
        '}  @13'
      ],
      python: [
        'bestand = 5  @2',
        'entnahmen = [3, 4, 1]  @3',
        'abgelehnt = 0  @4',
        'for menge in entnahmen:  @5',
        '    if menge <= bestand:  @6',
        '        bestand = bestand - menge  @7',
        '    else:  @8',
        '        abgelehnt = abgelehnt + 1  @9',
        'print("Bestand:", bestand, "Abgelehnt:", abgelehnt)  @12'
      ]
    },
    bild(v, ev, i, all, x) { return x && x.reihe ? protokollVorschau(x.reihe) : lagerBild.call(this, v, ev, i, all, x); },
    hud(v) { return [['menge', wert(v.menge)], ['bestand', wert(v.bestand)], ['abgelehnt', wert(v.abgelehnt)]]; },
    metapher: 'Ein **Schreibtischtest** ist ein Prüfprotokoll: eine Spalte je Variable, eine Zeile je Schritt, der etwas ändert. Du spielst den Rechner mit Stift und Papier. Was im Protokoll steht, muss der Rechner später genauso tun, sonst stimmt der Code nicht oder dein Kopf.',
    beruf: 'Pflichtstoff der Prüfung: Code gegeben, Tabelle ausfüllen, Ausgabe angeben. Eingetragen wird nur, was sich in diesem Schritt ändert, die Zeilennummer sagt, welche Anweisung es war. Im Beruf ersetzt dasselbe Vorgehen oft den Debugger: Kontrollausgaben zeigen, ob der Ablauf so läuft wie gedacht.',
    notizen: {
      1: { bild: 'Das Protokoll ist noch leer. Spalten: menge, bestand, abgelehnt.' },
      2: { bild: 'Fünf Kartons im Lager. Erste Protokollzeile: Zeile 2, bestand = 5.', beruf: 'Jede Zuweisung an eine beobachtete Variable ist eine neue Zeile im Protokoll.' },
      3: { bild: 'Drei Entnahmen stehen an. Die Liste bekommt keine Spalte, sie ändert sich nie.', beruf: 'Ins Protokoll gehören die Variablen, die sich ändern. Konstante Eingaben schreibst du einmal darüber.' },
      4: { bild: 'Noch nichts abgelehnt: abgelehnt = 0.' },
      5: { bild: 'Die nächste Entnahme kommt an die Prüfung. Im Protokoll steht der neue Wert von menge.', beruf: 'Die Kopfzeile einer FÜR-JEDES-Schleife ist auch eine Zuweisung: Sie schreibt das nächste Element in die Laufvariable.' },
      6: { bild: 'Ist genug da? Die Prüfung vergleicht mit dem **aktuellen** Bestand.', beruf: 'Bedingungen ändern keine Variable, darum keine Protokollzeile. Manche Lehrbücher notieren das Ergebnis trotzdem in einer eigenen Spalte. Beides ist erlaubt, solange es einheitlich bleibt.' },
      7: { bild: 'Kartons verlassen das Lager, der neue Bestand steht im Protokoll.' },
      8: { bild: 'Nicht genug da:' },
      9: { bild: 'Die Entnahme wird abgelehnt und gezählt, der Bestand bleibt.', beruf: 'Hier sieht man, warum das Protokoll nur Änderungen einträgt: In der Zeile steht abgelehnt = 1, bei bestand bleibt die Zelle leer. Der Wert ist der letzte darüber.' },
      10: { bild: 'Ende der Entscheidung.' },
      11: { bild: 'Nächste Entnahme, bis die Liste durch ist.' },
      12: { bild: 'Das Ergebnis passt zur letzten Zeile jeder Spalte im Protokoll.', beruf: 'Die Ausgabe am Ende ist die Probe: Sie muss zu den letzten Werten im Protokoll passen.' },
      13: { bild: 'Fertig. Das Protokoll hat acht Zeilen.' }
    },
    aufgaben: [
      {
        titel: 'Der Rechner führt selbst Protokoll',
        text: 'Ein Wiegeband addiert Kartongewichte. Damit man jeden Zwischenstand sieht, soll der Ablauf nach jedem Karton eine **Kontrollausgabe** schreiben, genau wie eine Zeile im Schreibtischtest:\n\n`g = 400 summe = 400`\n`g = 250 summe = 650`\n`g = 300 summe = 950`\n`Gesamt: 950`\n\nErgänze die Rechnung und die Kontrollausgabe. Geprüft wird auch mit nur einem Karton.',
        geruest: 'gewichte <- [400, 250, 300]\nsumme <- 0\nFÜR JEDES g IN gewichte\n  summe <- ...\n  ...\nENDE FÜR\nAUSGABE "Gesamt:", summe',
        vorschlaege: [
          ['summe + g', 'g', 'summe + 1'],
          ['AUSGABE "g =", g, "summe =", summe', 'AUSGABE "g =", g, "summe =", summe + g', 'AUSGABE "Gesamt:", summe']
        ],
        faelle: [
          { name: 'drei Kartons', aus: 'g = 400 summe = 400\ng = 250 summe = 650\ng = 300 summe = 950\nGesamt: 950' },
          { name: 'ein Karton', ersetze: [['400, 250, 300', '120']], aus: 'g = 120 summe = 120\nGesamt: 120' }
        ],
        loesung: 'gewichte <- [400, 250, 300]\nsumme <- 0\nFÜR JEDES g IN gewichte\n  summe <- summe + g\n  AUSGABE "g =", g, "summe =", summe\nENDE FÜR\nAUSGABE "Gesamt:", summe',
        java: [
          'public class Wiegeband {',
          '    public static void main(String[] args) {',
          '        int[] gewichte = {400, 250, 300};',
          '        int summe = 0;',
          '        for (int g : gewichte) {',
          '            summe = summe + g;',
          '            System.out.println("g = " + g + " summe = " + summe);',
          '        }',
          '        System.out.println("Gesamt: " + summe);',
          '    }',
          '}'
        ],
        python: [
          'gewichte = [400, 250, 300]',
          'summe = 0',
          'for g in gewichte:',
          '    summe = summe + g',
          '    print("g =", g, "summe =", summe)',
          'print("Gesamt:", summe)'
        ],
        bild: protokollBild({
          spalten: ['g', 'summe'], station: 'WAAGE', gut: 'KONTROLLAUSGABEN STIMMEN',
          anzeige: (v) => (typeof v.summe === 'number' ? 'SUMME ' + v.summe + ' g' : 'BEREIT'),
          teil: (v, ev) => (typeof v.g === 'number' && !(ev && ev.end) ? { typ: 'karton', label: v.g + ' g' } : null)
        }),
        hud(v) { return [['g', wert(v.g)], ['summe', wert(v.summe)]]; },
        tipp: 'Jede Kontrollzeile zeigt den Karton und den Stand **nach** dem Addieren. Die Summe wächst um das Gewicht des Kartons, nicht um eins.',
        erklaerung: '`summe <- summe + g` und danach `AUSGABE "g =", g, "summe =", summe`: Die Ausgabe ist eine Zeile des Schreibtischtests, nur schreibt sie der Rechner selbst. Mit `summe + g` in der Ausgabe würde das Gewicht ein zweites Mal addiert, und `"Gesamt:"` in der Schleife meldet ein Ergebnis, bevor es fertig ist.'
      },
      {
        titel: 'Das Protokoll zeigt den Fehler',
        text: 'Ein Kollege berechnet den Mittelwert der Prüfstandstemperaturen. Sein Programm gibt `Mittel: 3` aus, sein Schreibtischtest sieht so aus:\n\n`m  | summe | anzahl`\n`62 |  62   |  62`\n`75 | 137   |  75`\n`58 | 195   |  58`\n\nDie Summe stimmt, eine andere Spalte nicht. Ergänze Zählschritt und Mittelwert so, dass `Mittel: 65` herauskommt. Geprüft wird auch mit einem Messwert und ohne Messwerte.',
        geruest: 'messwerte <- [62, 75, 58]\nsumme <- 0\nanzahl <- 0\nFÜR JEDES m IN messwerte\n  summe <- summe + m\n  anzahl <- ...\nENDE FÜR\nWENN anzahl > 0 DANN\n  AUSGABE "Mittel:", ...\nSONST\n  AUSGABE "Keine Messwerte"\nENDE WENN',
        vorschlaege: [
          ['anzahl + 1', 'm', '1'],
          ['summe DIV anzahl', 'summe DIV 3', 'summe']
        ],
        faelle: [
          { name: 'drei Messwerte', aus: 'Mittel: 65' },
          { name: 'ein Messwert', ersetze: [['62, 75, 58', '70']], aus: 'Mittel: 70' },
          { name: 'keine Messwerte', ersetze: [['62, 75, 58', '']], aus: 'Keine Messwerte' }
        ],
        loesung: 'messwerte <- [62, 75, 58]\nsumme <- 0\nanzahl <- 0\nFÜR JEDES m IN messwerte\n  summe <- summe + m\n  anzahl <- anzahl + 1\nENDE FÜR\nWENN anzahl > 0 DANN\n  AUSGABE "Mittel:", summe DIV anzahl\nSONST\n  AUSGABE "Keine Messwerte"\nENDE WENN',
        java: [
          'public class Mittelwert {',
          '    public static void main(String[] args) {',
          '        int[] messwerte = {62, 75, 58};',
          '        int summe = 0;',
          '        int anzahl = 0;',
          '        for (int m : messwerte) {',
          '            summe = summe + m;',
          '            anzahl = anzahl + 1;',
          '        }',
          '        if (anzahl > 0) {',
          '            System.out.println("Mittel: " + summe / anzahl);',
          '        } else {',
          '            System.out.println("Keine Messwerte");',
          '        }',
          '    }',
          '}'
        ],
        python: [
          'messwerte = [62, 75, 58]',
          'summe = 0',
          'anzahl = 0',
          'for m in messwerte:',
          '    summe = summe + m',
          '    anzahl = anzahl + 1',
          'if anzahl > 0:',
          '    print("Mittel:", summe // anzahl)',
          'else:',
          '    print("Keine Messwerte")'
        ],
        bild: protokollBild({
          spalten: ['m', 'summe', 'anzahl'], station: 'MESSUNG', gut: 'MITTELWERT STIMMT',
          anzeige: (v, ev, durch) => pruefText(ev, v.anzahl, 0, '>') || (typeof v.m === 'number' && !durch ? v.m + ' °C' : 'BEREIT'),
          teil: (v, ev) => (typeof v.m === 'number' && !(ev && ev.end) ? { typ: 'cpu', label: v.m + ' °C' } : null)
        }),
        hud(v) { return [['m', wert(v.m)], ['summe', wert(v.summe)], ['anzahl', wert(v.anzahl)]]; },
        tipp: 'Lies die Spalte `anzahl` im Protokoll des Kollegen: Sie zeigt jedes Mal den Messwert statt der Zahl der Messwerte. Und der Mittelwert soll auch bei einem einzigen Messwert stimmen.',
        erklaerung: 'Gezählt wird mit `anzahl <- anzahl + 1`, geteilt durch genau diese Zahl: `summe DIV anzahl`. Der Kollege hat `anzahl <- m` geschrieben, im Protokoll sofort zu sehen. `summe DIV 3` stimmt nur zufällig bei drei Werten. Die Prüfung `anzahl > 0` schützt vor der Division durch null, wenn keine Messwerte da sind.'
      }
    ],
    falle: 'Im Kopf rechnet man gern mit dem Startwert weiter. Im Protokoll steht der aktuelle Wert immer in der letzten ausgefüllten Zelle der Spalte, auch wenn die Zeile darunter leer ist.',
    challenge: {
      typ: 'reihe',
      frage: 'Fülle das Prüfprotokoll für diesen Ablauf aus, eine Zeile je Änderung, von oben nach unten:\n\n`1 lager <- 4`\n`2 FÜR JEDES m IN [3, 2]`\n`3 WENN m <= lager DANN`\n`4 lager <- lager - m`\n`5 ENDE WENN`\n`6 ENDE FÜR`\n\nNicht jeder Baustein gehört hinein. Die Bühne trägt deine Zeilen ins Protokoll ein.',
      teile: CH_ZEILEN.map((r) => ({ t: r.t, warum: r.warum })),
      loesung: [0, 1, 2, 3],
      erklaerung: 'Nach dem ersten Durchlauf steht `lager = 1`. Im zweiten Durchlauf ist `2 <= 1` FALSCH, Zeile 4 läuft nicht. Das Protokoll endet mit `m = 2`, und `lager` bleibt 1.'
    }
  });

  /* ---------- Von Pseudocode zu Java und Python: Fächer mit Typenschild ---------- */
  // Java will den Typ wissen, Python nimmt ihn vom Wert. Das Fach zeigt den Java-Typ, das HUD beide Zeilen.
  const javaTyp = (w) => (typeof w === 'string' ? 'String' : typeof w === 'boolean' ? 'boolean' : typeof w === 'number' ? (Number.isInteger(w) ? 'int' : 'double') : Array.isArray(w) ? (typeof w[0] === 'string' ? 'String[]' : 'int[]') : '?');
  const javaWert = (w) => (typeof w === 'string' ? '"' + w + '"' : typeof w === 'boolean' ? String(w) : String(w));
  const pyWert = (w) => (typeof w === 'string' ? '"' + w + '"' : w === true ? 'True' : w === false ? 'False' : String(w));
  // HUD: Wie sähe die Zuweisung dieses Schritts in Java und in Python aus?
  function zweiSprachen(v, ev) {
    const m = ev && /^(\w+) bekommt den Wert/.exec(ev.msg || '');
    if (!m || v[m[1]] === undefined) return [['Java', '–'], ['Python', '–']];
    const n = m[1], w = v[n];
    return [['Java', javaTyp(w) + ' ' + n + ' = ' + javaWert(w) + ';'], ['Python', n + ' = ' + pyWert(w)]];
  }
  // cfg: vars (Reihenfolge der Fächer), xs, station { x, name }, anzeige(v, ev), teil(v, ev), stapel(v) -> { n, name }, fertig, gut
  function sprachBild(cfg) {
    return function (v, ev, i, all, x) {
      const neu = ev ? geaendert(v, all, i) : [];
      const z = {
        laeuft: 0.15, teile: [], warn: '', ok: '', paletten: [], bannerY: 44,
        ablagen: cfg.vars.filter((n) => v[n] !== undefined).map((n) => ({ id: 'f-' + n, x: cfg.xs[cfg.vars.indexOf(n)], name: javaTyp(v[n]) + ' ' + n, anzahl: wert(v[n]), akt: neu.includes(n) })),
        stationen: [{ id: 'st', x: cfg.station.x, name: cfg.station.name, anzeige: cfg.anzeige(v, ev), led: ev && /^Prüfe/.test(ev.msg || '') ? (/WAHR/.test(ev.msg) ? 'gruen' : 'rot') : 'aus', scan: ev && /^Prüfe/.test(ev.msg || '') ? 1 : 0 }]
      };
      const t = cfg.teil ? cfg.teil(v, ev) : null;
      if (t) z.teile.push(Object.assign({ id: 'paket', x: cfg.station.x }, t));
      if (cfg.stapel) { const s = cfg.stapel(v); z.paletten.push({ id: 'pal', x: 840, name: s.name }); for (let k = 0; k < Math.min(6, s.n); k++) z.teile.push({ id: 'k' + k, typ: 'karton', x: 840, hoch: 8 + k * 40 }); }
      if (ev && ev.error) { z.warn = x && x.endlos ? 'ENDLOSSCHLEIFE' : /Unbekanntes Zeichen|Unerwartet/.test(ev.error.msg || '') ? 'SYNTAXFEHLER IN ZEILE ' + (ev.line + 1) : 'FEHLER IN ZEILE ' + (ev.line + 1); return z; }
      endkontrolle(z, ev, x, cfg.gut);
      if (!z.warn && !z.ok && ev && ev.end && cfg.fertig && !(x && x.fall && x.fall.aus !== undefined)) z.ok = cfg.fertig;
      return z;
    };
  }
  const letzteAusgabe = (ev) => { const a = gedruckt(ev); return a.length ? a[a.length - 1] : ''; };
  const versandBild = sprachBild({
    vars: ['kunde', 'land', 'gewicht', 'express', 'preis'], xs: [80, 220, 360, 500, 640], station: { x: 840, name: 'VERSAND' }, fertig: 'DREI SPRACHEN, EIN ERGEBNIS',
    anzeige: (v, ev) => (ev && /^Prüfe/.test(ev.msg || '') ? (/WAHR/.test(ev.msg) ? 'BEDINGUNG: JA' : 'BEDINGUNG: NEIN') : typeof v.preis === 'number' ? v.preis + ' CENT' : 'BEREIT'),
    teil: (v) => (typeof v.kunde === 'string' ? { typ: 'karton', label: v.kunde } : null)
  });
  // Vorschau der Challenge: Was die Antwort über beide Variablen behauptet
  function divVorschau(k) {
    const [j, p] = [['3', '3.5'], ['3', '3'], ['3.5', '3.5'], ['3.5', '3']][k];
    const z = { laeuft: 0, teile: [], warn: '', ok: '', paletten: [], bannerY: 44,
      ablagen: [{ id: 'java', x: 220, name: 'Java: int kartons', anzahl: j }, { id: 'py', x: 500, name: 'Python: kartons', anzahl: p }],
      stationen: [{ id: 'st', x: 840, name: 'VERSAND', anzeige: '7 TEILE / 2', led: 'aus', scan: 0 }] };
    if (j === '3.5') z.warn = 'EIN int SPEICHERT KEINE KOMMAZAHL';
    return z;
  }
  SW.szene({
    welt: 'factory', thema: 'pseudo-sprachen',
    titel: 'Ein Ablauf, drei Sprachen',
    kurz: 'Der Versand rechnet den Paketpreis aus. Der Ablauf steht in Pseudocode, rechts daneben dieselben Zeilen in Java und Python. Die Regalfächer tragen ein **Typenschild**: Java will vorher wissen, was in ein Fach passt, Python liest es am Wert ab.',
    pseudo: [
      'ALGORITHMUS Versandlabel',
      'kunde <- "Kim Berger"',
      'land <- "AT"',
      'gewicht <- 2400',
      'express <- WAHR',
      'preis <- 490',
      'WENN land != "DE" DANN',
      '  preis <- preis + 500',
      'ENDE WENN',
      'WENN express UND gewicht > 2000 DANN',
      '  preis <- preis + 300',
      'ENDE WENN',
      'AUSGABE "Versand für", kunde, "kostet", preis, "Cent"',
      'ENDE'
    ].join('\n'),
    faelle: [
      { name: 'nach Österreich' },
      { name: 'innerhalb Deutschlands', ersetze: [['"AT"', '"DE"']] }
    ],
    languages: {
      java: [
        'public class Versandlabel {  @1',
        '    public static void main(String[] args) {',
        '        String kunde = "Kim Berger";  @2',
        '        String land = "AT";  @3',
        '        int gewicht = 2400;  @4',
        '        boolean express = true;  @5',
        '        int preis = 490;  @6',
        '        if (!land.equals("DE")) {  @7',
        '            preis = preis + 500;  @8',
        '        }  @9',
        '        if (express && gewicht > 2000) {  @10',
        '            preis = preis + 300;  @11',
        '        }  @12',
        '        System.out.println("Versand für " + kunde + " kostet " + preis + " Cent");  @13',
        '    }',
        '}  @14'
      ],
      python: [
        'kunde = "Kim Berger"  @2',
        'land = "AT"  @3',
        'gewicht = 2400  @4',
        'express = True  @5',
        'preis = 490  @6',
        'if land != "DE":  @7',
        '    preis = preis + 500  @8',
        'if express and gewicht > 2000:  @10',
        '    preis = preis + 300  @11',
        'print("Versand für", kunde, "kostet", preis, "Cent")  @13'
      ]
    },
    bild(v, ev, i, all, x) { return x && x.wahl !== undefined ? divVorschau(x.wahl) : versandBild.call(this, v, ev, i, all, x); },
    hud: zweiSprachen,
    metapher: 'Pseudocode ist der **Bauplan**, Java und Python sind zwei Werkstätten, die danach bauen. Java ist die Werkstatt mit beschrifteten Fächern: Auf jedem steht, was hinein darf (`int`, `String`, `boolean`). Python legt Teile ins Fach und liest erst beim Herausnehmen, was es ist.',
    beruf: 'In der Prüfung steht der Ablauf oft in Pseudocode, gefragt ist eine Zeile in einer echten Sprache, oder umgekehrt. Merke dir die Übersetzungen: `<-` wird `=`, `=` wird `==` (Texte in Java mit `equals`), `UND` wird `&&` bzw. `and`, `MOD` wird `%`, `DIV` wird `/` bei `int` in Java und `//` in Python.',
    notizen: {
      1: { bild: 'Der Versand lädt den Ablauf.', beruf: 'Java packt alles in eine Klasse mit `main`, Python beginnt direkt mit der ersten Zeile.' },
      2: { bild: 'Ein Fach mit Typenschild `String`: Hier liegt Text.', beruf: 'Java: `String kunde = "Kim Berger";` mit Typ und Semikolon. Python: `kunde = "Kim Berger"`, ohne beides.' },
      3: { bild: 'Das Zielland, auch Text.' },
      4: { bild: 'Ganze Zahl: Typenschild `int`.', beruf: 'Ganze Zahlen sind in Java `int`, Kommazahlen `double`. Python unterscheidet `int` und `float`, schreibt es aber nicht hin.' },
      5: { bild: 'Ein Wahrheitswert: Typenschild `boolean`.', beruf: '`WAHR` heißt in Java `true`, in Python `True` mit großem T.' },
      6: { bild: 'Grundpreis 490 Cent.' },
      7: { bild: 'Geht das Paket ins Ausland?', beruf: 'Ungleich: in Pseudocode und Python `!=`. Texte vergleicht Java mit `equals`, darum `!land.equals("DE")`. Ein `!=` zwischen Texten vergleicht in Java nur, ob es dasselbe Objekt ist.' },
      8: { bild: 'Auslandszuschlag 500 Cent.' },
      9: { bild: 'Ende der Entscheidung. Java schließt mit `}`, Python hört einfach auf einzurücken.', beruf: 'In Python bestimmt die **Einrückung**, was zum Block gehört. Ein Leerzeichen zu wenig, und die Zeile gehört nicht mehr dazu.' },
      10: { bild: 'Express und schwer?', beruf: '`UND` heißt in Java `&&`, in Python `and`. `ODER` entsprechend `||` und `or`.' },
      11: { bild: 'Expresszuschlag für schwere Pakete.' },
      12: { bild: 'Ende der Entscheidung.' },
      13: { bild: 'Das Etikett wird gedruckt.', beruf: 'Java hängt Texte mit `+` zusammen und braucht die Leerzeichen selbst. Python setzt zwischen die Werte von `print` automatisch ein Leerzeichen.' },
      14: { bild: 'Fertig. Pseudocode, Java und Python liefern dieselbe Zeile.' }
    },
    aufgaben: [
      {
        titel: 'Java lesen, Pseudocode schreiben',
        text: 'Eine Weiche verteilt Seriennummern auf zwei Bänder. Der Code dafür liegt in Java vor (siehe oben). Übertrage ihn in Pseudocode. Achtung: Java-Zeichen wie `%`, `==` und `&&` gibt es in Pseudocode nicht. Geprüft wird mit 4712, 4713 und 512.',
        material: { lang: 'java', titel: 'So steht es in Java', code: [
          'int nummer = 4712;',
          'boolean gerade = nummer % 2 == 0;',
          'if (gerade && nummer > 1000) {',
          '    System.out.println("Band A");',
          '} else {',
          '    System.out.println("Band B");',
          '}'
        ] },
        geruest: 'nummer <- 4712\ngerade <- ...\nWENN ... DANN\n  AUSGABE "Band A"\nSONST\n  AUSGABE "Band B"\nENDE WENN',
        vorschlaege: [
          ['nummer MOD 2 = 0', 'nummer % 2 == 0', 'nummer DIV 2 = 0'],
          ['gerade UND nummer > 1000', 'gerade && nummer > 1000', 'gerade ODER nummer > 1000']
        ],
        faelle: [
          { name: '4712', aus: 'Band A' },
          { name: '4713', ersetze: [['4712', '4713']], aus: 'Band B' },
          { name: '512', ersetze: [['4712', '512']], aus: 'Band B' }
        ],
        nicht: [
          [/%/, 'Syntaxfehler: `%` ist Java. Den Rest einer Division schreibt Pseudocode als `MOD`.'],
          [/==/, 'Syntaxfehler: `==` ist Java. In Pseudocode vergleicht ein einfaches `=`, weil die Zuweisung schon `<-` heißt.'],
          [/&&/, 'Syntaxfehler: `&&` ist Java. In Pseudocode heißt es `UND`.']
        ],
        loesung: 'nummer <- 4712\ngerade <- nummer MOD 2 = 0\nWENN gerade UND nummer > 1000 DANN\n  AUSGABE "Band A"\nSONST\n  AUSGABE "Band B"\nENDE WENN',
        java: [
          'public class Weiche {',
          '    public static void main(String[] args) {',
          '        int nummer = 4712;',
          '        boolean gerade = nummer % 2 == 0;',
          '        if (gerade && nummer > 1000) {',
          '            System.out.println("Band A");',
          '        } else {',
          '            System.out.println("Band B");',
          '        }',
          '    }',
          '}'
        ],
        python: [
          'nummer = 4712',
          'gerade = nummer % 2 == 0',
          'if gerade and nummer > 1000:',
          '    print("Band A")',
          'else:',
          '    print("Band B")'
        ],
        bild: sprachBild({
          vars: ['nummer', 'gerade'], xs: [160, 360], station: { x: 640, name: 'WEICHE' }, gut: 'RICHTIG ÜBERSETZT',
          anzeige: (v, ev) => (letzteAusgabe(ev) ? letzteAusgabe(ev).toUpperCase() : ev && /^Prüfe/.test(ev.msg || '') ? (/WAHR/.test(ev.msg) ? 'NACH A' : 'NACH B') : 'BEREIT'),
          teil: (v) => (typeof v.nummer === 'number' ? { typ: 'ssd', label: 'SN ' + v.nummer } : null)
        }),
        hud: zweiSprachen,
        tipp: 'Rest bei Division heißt in Pseudocode `MOD`, Vergleich auf Gleichheit ist ein einfaches `=`, und `&&` heißt `UND`. Prüfe auch 512: gerade, aber nicht über 1000.',
        erklaerung: '`gerade <- nummer MOD 2 = 0` und `WENN gerade UND nummer > 1000 DANN`. In Pseudocode steht `=` für den Vergleich, weil die Zuweisung schon `<-` hat. Java braucht `==`, weil `=` dort zuweist. `DIV` wäre die ganzzahlige Division, nicht der Rest, und mit `ODER` landet 512 auf Band A.'
      },
      {
        titel: 'Python lesen: das halboffene range',
        text: 'Das Lager plant Lieferungen: 12 Kartons pro Tag, mit Kontrollausgabe nach jedem Tag. Der Code liegt in Python vor (siehe oben). Übertrage den Schleifenkopf und die Rechnung in Pseudocode. Geprüft wird mit 3 Tagen, 1 Tag und 0 Tagen.',
        material: { lang: 'python', titel: 'So steht es in Python', code: [
          'tage = 3',
          'gesamt = 0',
          'for tag in range(1, tage + 1):',
          '    gesamt = gesamt + 12',
          '    print("Tag", tag, "gesamt", gesamt)'
        ] },
        geruest: 'tage <- 3\ngesamt <- 0\n...\n  gesamt <- ...\n  AUSGABE "Tag", tag, "gesamt", gesamt\nENDE FÜR',
        vorschlaege: [
          ['FÜR tag VON 1 BIS tage', 'FÜR tag VON 1 BIS tage + 1', 'FÜR tag VON 0 BIS tage'],
          ['gesamt + 12', 'gesamt + tag', '12']
        ],
        faelle: [
          { name: '3 Tage', aus: 'Tag 1 gesamt 12\nTag 2 gesamt 24\nTag 3 gesamt 36' },
          { name: '1 Tag', ersetze: [['3', '1']], aus: 'Tag 1 gesamt 12' },
          { name: '0 Tage', ersetze: [['3', '0']], aus: '' }
        ],
        loesung: 'tage <- 3\ngesamt <- 0\nFÜR tag VON 1 BIS tage\n  gesamt <- gesamt + 12\n  AUSGABE "Tag", tag, "gesamt", gesamt\nENDE FÜR',
        java: [
          'public class Liefertage {',
          '    public static void main(String[] args) {',
          '        int tage = 3;',
          '        int gesamt = 0;',
          '        for (int tag = 1; tag <= tage; tag++) {',
          '            gesamt = gesamt + 12;',
          '            System.out.println("Tag " + tag + " gesamt " + gesamt);',
          '        }',
          '    }',
          '}'
        ],
        python: [
          'tage = 3',
          'gesamt = 0',
          'for tag in range(1, tage + 1):',
          '    gesamt = gesamt + 12',
          '    print("Tag", tag, "gesamt", gesamt)'
        ],
        bild: sprachBild({
          vars: ['tage', 'gesamt', 'tag'], xs: [100, 260, 420], station: { x: 620, name: 'LIEFERUNG' }, gut: 'RICHTIG ÜBERSETZT',
          anzeige: (v) => (typeof v.tag === 'number' ? 'TAG ' + v.tag : 'BEREIT'),
          stapel: (v) => ({ n: typeof v.gesamt === 'number' ? Math.round(v.gesamt / 12) : 0, name: 'KARTONS: ' + (typeof v.gesamt === 'number' ? v.gesamt : '–') })
        }),
        hud: zweiSprachen,
        tipp: '`range(1, tage + 1)` zählt von 1 bis **ausschließlich** `tage + 1`, also bis `tage`. In Pseudocode ist `BIS` einschließlich.',
        erklaerung: '`FÜR tag VON 1 BIS tage`: Pythons `range` lässt die obere Grenze weg, darum steht dort `tage + 1`. Pseudocode und Java (`tag <= tage`) schließen sie ein. Wer das `+ 1` mitnimmt, liefert einen Tag zu viel, wer bei 0 beginnt, einen Tag 0, den es nicht gibt.'
      }
    ],
    falle: 'Die Übersetzung ist selten Wort für Wort: `=` ist in Pseudocode ein Vergleich, in Java und Python eine Zuweisung. Texte vergleicht Java mit `equals`. Und `/` rechnet in Java mit zwei `int` ganzzahlig, in Python immer mit Komma.',
    challenge: {
      typ: 'wahl',
      frage: 'In Java steht `int kartons = 7 / 2;`, in Python `kartons = 7 / 2`. Was steht danach jeweils in `kartons`? Beim Auswählen zeigt die Bühne die beiden Fächer so, wie die Antwort es behauptet.',
      optionen: [
        { t: 'Java: 3, Python: 3.5', ok: true, warum: 'Java teilt zwei `int` ganzzahlig, der Rest fällt weg. Python 3 rechnet mit `/` immer mit Komma, die ganzzahlige Division heißt dort `//`.' },
        { t: 'In beiden 3', warum: 'Für Java stimmt das. Python rechnet mit `/` aber mit Komma. Ganzzahlig wäre `7 // 2`.' },
        { t: 'In beiden 3.5', warum: 'Ein `int` kann keine Kommazahl speichern. In Java teilen zwei ganze Zahlen ganzzahlig.' },
        { t: 'Java: 3.5, Python: 3', warum: 'Genau umgekehrt: Java teilt `int` ganzzahlig, Python mit `/` nicht.' }
      ],
      erklaerung: 'Pseudocode schreibt es eindeutig: `7 DIV 2` ist 3, `7 / 2` ist 3.5. In Java wird `DIV` zu `/` zwischen zwei `int`, in Python zu `//`.'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
