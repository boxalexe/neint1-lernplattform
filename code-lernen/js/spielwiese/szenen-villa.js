/* Szenen der Welt „Neon-Villa“ (docs/spielwiese.md). Vorgegebene Abläufe (schritte), Java und Python prüft tools/code-lernen/spielwiese-check.js. */
(function (g) {
  'use strict';
  const SW = g.Spielwiese, ref = SW.ref, roh = SW.roh;

  /* ---------- Objekte aus dem echten Ablauf zeichnen (Aufgaben mit eigenem Code) ----------
   * Grundlage sind die Schnappschüsse des Interpreters: Variablen zeigen auf { obj, id, f }.
   * Villa-Objekte werden Villen, Zimmer-Objekte in einer Liste der Villa werden ihre Zimmer,
   * alle anderen Objekte Personen. Was keine Variable mehr erreicht, wird abgerissen bzw. verschwindet. */
  const BODEN = 438, ZEICHEN = 7.9; // Breite eines Zeichens der Schilder (13px Mono), für die Platzplanung
  const istObj = (w) => !!w && typeof w === 'object' && 'obj' in w && 'id' in w;
  const FARBEN = ['#ff3df0', '#3df0ff', '#ffe66b', '#7dff9a'];
  function objekteIn(ev) {
    const m = {};
    const lauf = (w, name, tiefe) => {
      if (Array.isArray(w)) { w.forEach((x) => lauf(x, null, tiefe)); return; }
      if (!istObj(w)) return;
      const o = m[w.id] || (m[w.id] = { obj: w.obj, id: w.id, f: null, zeiger: [] });
      if (w.f && !o.f) o.f = w.f;
      if (name && !o.zeiger.includes(name)) o.zeiger.push(name);
      if (w.f && tiefe < 3) for (const k in w.f) lauf(w.f[k], null, tiefe + 1);
    };
    if (ev) ev.scopes.forEach((sc, k) => { for (const n in sc.vars) lauf(sc.vars[n], k === 0 ? n : null, 0); if (sc.self) lauf(sc.self, null, 0); });
    return m;
  }
  // Reihenfolge aller Objekte über den ganzen Ablauf: Jede Villa behält ihren Platz, auch nach dem Abriss
  const reihenCache = new WeakMap();
  function reihenfolge(all) {
    if (reihenCache.has(all)) return reihenCache.get(all);
    const r = {};
    for (const e of all) for (const o of Object.values(objekteIn(e))) if (!r[o.id]) r[o.id] = { obj: o.obj, id: o.id, f: o.f, name: o.f && o.f.name };
    reihenCache.set(all, r);
    return r;
  }
  const kurzText = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);
  function wertText(w) {
    if (w === null || w === undefined) return 'NICHTS';
    if (istObj(w)) return '→ ' + (w.f && typeof w.f.name === 'string' ? w.f.name : w.obj + '#' + w.id);
    if (Array.isArray(w)) return w.length && w.every(istObj) ? '[' + w.length + ' ' + w[0].obj + ']' : kurzText('[' + w.map(wertText).join(', ') + ']', 22);
    if (typeof w === 'string') return '"' + kurzText(w, 20) + '"';
    if (typeof w === 'boolean') return w ? 'WAHR' : 'FALSCH';
    return String(w);
  }
  function objektBild(v, ev, i, all, x, opt) {
    const o = opt || {}, jetzt = objekteIn(ev), alle = reihenfolge(all);
    // Gerade fertig gebaut, aber noch keiner Variable zugewiesen: steht schon da, ist nicht abgerissen
    if (ev && ev.rueck && ev.rueck.ctor && ev.rueck.von && !jetzt[ev.rueck.von.id] && i > 0) {
      const fertig = objekteIn(all[i - 1])[ev.rueck.von.id];
      if (fertig) jetzt[fertig.id] = Object.assign({}, fertig, { zeiger: [] });
    }
    const seit = {}; for (let k = 0; k <= i; k++) for (const id in objekteIn(all[k])) seit[id] = true;
    const selbst = ev && ev.scopes.length > 1 ? ev.scopes[ev.scopes.length - 1].self : null;
    const villaIds = Object.values(alle).filter((a) => a.obj === 'Villa').map((a) => a.id);
    const teil = {}; // Zimmer-Objekte, die in einer Liste einer Villa stecken
    for (const id of villaIds) { const vo = jetzt[id]; if (vo && vo.f) for (const w of Object.values(vo.f)) if (Array.isArray(w)) w.filter(istObj).forEach((z) => { teil[z.id] = id; }); }
    const personIds = Object.values(alle).filter((a) => a.obj !== 'Villa' && !(a.obj === 'Zimmer')).map((a) => a.id);
    const schildVon = (vo) => (vo && vo.f ? Object.entries(vo.f).map(([k, w]) => k + ' = ' + wertText(w)) : []);
    // Platz planen: erst volle Schilder, sonst kleiner, sonst nur Namen
    const links = o.plan ? 318 : 40, rechts = 930;
    let s = 0.8, nurName = false, xs = {};
    for (const stufe of [[0.8, false], [0.66, false], [0.66, true], [0.55, true]]) {
      [s, nurName] = stufe; xs = {};
      let cur = links;
      for (const id of villaIds) {
        const vo = jetzt[id] || alle[id], zeilen = nurName ? [] : schildVon(vo);
        const sw = Math.max(16, ...zeilen.map((z) => z.length)) * ZEICHEN + 18;
        const raeume = Object.values(alle).some((a) => a.obj === 'Zimmer') ? 110 : 0;
        const body = 250 * s;
        const breite = Math.max(body, sw) + raeume;
        xs[id] = cur + Math.max(body, sw) / 2; cur += breite + 22;
      }
      for (const id of personIds) { xs[id] = cur + 62; cur += 146; }
      if (cur - 22 <= rechts) break;
    }
    const z = { bauplan: o.plan ? Object.assign({ sichtbar: 1, hl: -1 }, o.plan) : null, villen: [], besitzer: [], linien: [], lose: [], warn: '', ok: '' };
    villaIds.forEach((id, k) => {
      const vo = jetzt[id];
      if (!vo && !seit[id]) return; // noch nicht gebaut
      const f = (vo && vo.f) || {}, liste = Object.values(f).find((w) => Array.isArray(w) && w.some(istObj));
      const name = vo && vo.zeiger.length ? vo.zeiger[0] + ' : Villa' : 'Villa#' + id;
      let blase = '';
      if (ev && ev.rueck && ev.rueck.von && ev.rueck.von.id === id && !ev.rueck.ctor && typeof ev.rueck.wert === 'string') blase = kurzText(ev.rueck.wert, 34);
      else if (ev && ev.ruf && ev.ruf.an && ev.ruf.an.id === id) blase = ev.ruf.ctor ? 'wird gebaut …' : ev.ruf.methode + '()';
      z.villen.push({
        id: 'o' + id, x: xs[id], s, name, schild: nurName ? [] : schildVon(vo), farbe: FARBEN[k % FARBEN.length],
        zimmer: typeof f.zimmer === 'number' ? f.zimmer : liste ? liste.length * 2 : 4,
        zeiger: vo ? vo.zeiger : [], blase, hl: selbst && selbst.id === id ? 1 : 0, abriss: vo ? 0 : 1,
        raeume: vo && liste ? liste.filter(istObj).map((r) => ({ id: 'o' + r.id, name: r.f && typeof r.f.name === 'string' ? r.f.name : r.obj + '#' + r.id })) : []
      });
      if (vo && liste) liste.filter(istObj).forEach((r) => z.linien.push({ id: 'k' + r.id, von: 'o' + id, nach: 'o' + r.id, art: 'kompo' }));
    });
    // Zimmer, die (noch) in keiner Villa stecken: neben der Villa, deren Methode gerade läuft (dort wird es gleich angehängt), sonst rechts oben
    const bauherr = ev ? ev.scopes.map((sc) => sc.self).reverse().find((w) => w && w.obj === 'Villa' && jetzt[w.id]) : null;
    const bv = bauherr && z.villen.find((x) => x.id === 'o' + bauherr.id);
    let lk = 0;
    for (const a of Object.values(alle)) if (a.obj === 'Zimmer' && jetzt[a.id] && !teil[a.id]) {
      const name = jetzt[a.id].f && typeof jetzt[a.id].f.name === 'string' ? jetzt[a.id].f.name : (jetzt[a.id].zeiger[0] || 'Zimmer') + '#' + a.id;
      if (bv) z.lose.push({ id: 'o' + a.id, x: bv.x + 92 * s + 8, y: BODEN - 150 * s + (bv.raeume.length + lk++) * 30, name: name + ' (neu)' });
      else z.lose.push({ id: 'o' + a.id, x: rechts - 140, y: 120 + 30 * lk++, name });
    }
    personIds.forEach((id, k) => {
      const po = jetzt[id];
      if (!po && !seit[id]) return;
      const f = (po && po.f) || alle[id].f || {};
      const name = (po && po.zeiger.length ? po.zeiger[0] : typeof f.name === 'string' ? f.name : alle[id].obj + '#' + id) + ' : ' + alle[id].obj;
      z.besitzer.push({ id: 'o' + id, x: xs[id], name, weg: po ? 0 : 1, hl: selbst && selbst.id === id ? 1 : 0 });
    });
    // Assoziationen: Attribut einer Villa zeigt auf eine Person
    villaIds.forEach((id) => {
      const vo = jetzt[id]; if (!vo || !vo.f) return;
      for (const [k, w] of Object.entries(vo.f)) if (istObj(w) && personIds.includes(w.id)) {
        const n = personIds.filter((p) => xs[p] < xs[w.id] && (jetzt[p] || seit[p])).length;
        z.linien.push({ id: 'a' + id + k, von: 'o' + id, nach: 'o' + w.id, art: 'assoz', text: k, bogen: n * 64 });
      }
    });
    if (ev && ev.error) z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1);
    else if (ev && ev.end && x && x.fall && x.fall.aus !== undefined) {
      const ist = (ev.out || '').trim();
      if (ist === x.fall.aus) z.ok = o.gut || 'AUSGABE STIMMT'; else z.warn = 'AUSGABE WEICHT AB';
    }
    if (o.uml) z.overlay = { uml: o.uml };
    return z;
  }
  const objektHud = (v, ev) => {
    const n = ev ? Object.values(objekteIn(ev)) : [], zaehl = (c) => n.filter((o) => o.obj === c).length;
    const klassen = [...new Set(n.map((o) => o.obj))];
    return [['Objekte', String(n.length)]].concat(klassen.map((c) => [c, String(zaehl(c))]));
  };
  const KLASSE_VILLA = [
    'KLASSE Villa',
    '  - adresse: String',
    '  - zimmer: int',
    '  KONSTRUKTOR Villa(adresse: String, zimmer: int)',
    '    DIESES.adresse <- adresse',
    '    DIESES.zimmer <- zimmer',
    '  ENDE KONSTRUKTOR'
  ];
  const JAVA_VILLA = [
    'class Villa {',
    '    private String adresse;',
    '    private int zimmer;',
    '',
    '    Villa(String adresse, int zimmer) {',
    '        this.adresse = adresse;',
    '        this.zimmer = zimmer;',
    '    }'
  ];
  const PY_VILLA = [
    'class Villa:',
    '    def __init__(self, adresse, zimmer):',
    '        self._adresse = adresse',
    '        self._zimmer = zimmer'
  ];

  /* ---------- Klasse, Objekt, UML-Kasten: vom Bauplan zur Villa ---------- */
  const PLAN = { name: 'Villa', attribute: ['- adresse: String', '- zimmer: int'], methoden: ['+ Villa(adresse, zimmer)', '+ beschreibung(): String'] };
  const HL = { 2: 0, 3: 1, 4: 2, 5: 3, 7: 2, 8: 2, 9: 3, 10: 3 };
  SW.szene({
    welt: 'villa', thema: 'oop-warum',
    titel: 'Vom Bauplan zur Villa',
    kurz: 'Ein Bauplan, zwei Villen: Die Klasse legt fest, was jede Villa hat und kann. Gebaut wird erst mit NEU, und jede Villa bekommt ihre eigenen Werte.',
    pseudo: [
      'KLASSE Villa',
      '  - adresse: String',
      '  - zimmer: int',
      '  + Villa(adresse: String, zimmer: int)',
      '  + beschreibung(): String',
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
    aufgaben: [
      {
        titel: 'Die zweite Villa bauen',
        text: 'Die **Klasse** ist der Bauplan, jede Villa danach ist ein eigenes **Objekt**. Der **Konstruktor** ist der Bautrupp: Er bekommt Adresse und Zimmerzahl mit und richtet die neue Villa damit ein. Ergänze zuerst den Konstruktor, sodass er den Parameter `zimmer` ins Attribut einträgt. Dann bau die zweite Villa, **Palm Avenue 12 mit 5 Zimmern**, und lass `b` darauf zeigen. Am Ende beschreiben sich beide Villen selbst.',
        geruest: KLASSE_VILLA.slice(0, 5).concat(['    DIESES.zimmer <- ...', '  ENDE KONSTRUKTOR', '  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " mit " + zimmer + " Zimmern"', '  ENDE METHODE', 'ENDE KLASSE', 'a <- NEU Villa("Ocean Drive 1", 8)', 'b <- ...', 'AUSGABE a.beschreibung()', 'AUSGABE b.beschreibung()']).join('\n'),
        vorschlaege: [
          ['zimmer', '8', 'DIESES.zimmer'],
          ['NEU Villa("Palm Avenue 12", 5)', 'Villa("Palm Avenue 12", 5)', 'a', 'NEU Villa("Palm Avenue 12")']
        ],
        faelle: [{ name: null, aus: 'Ocean Drive 1 mit 8 Zimmern\nPalm Avenue 12 mit 5 Zimmern' }],
        ziel(res) {
          const a = res.vars.a, b = res.vars.b;
          if (a && b && a.id === b.id) return '`b` zeigt auf dieselbe Villa wie `a`. Eine neue Villa entsteht nur mit `NEU`.';
          return true;
        },
        loesung: KLASSE_VILLA.concat(['  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " mit " + zimmer + " Zimmern"', '  ENDE METHODE', 'ENDE KLASSE', 'a <- NEU Villa("Ocean Drive 1", 8)', 'b <- NEU Villa("Palm Avenue 12", 5)', 'AUSGABE a.beschreibung()', 'AUSGABE b.beschreibung()']).join('\n'),
        java: JAVA_VILLA.concat([
          '',
          '    String beschreibung() {',
          '        return adresse + " mit " + zimmer + " Zimmern";',
          '    }',
          '}',
          '',
          'public class ZweiteVilla {',
          '    public static void main(String[] args) {',
          '        Villa a = new Villa("Ocean Drive 1", 8);',
          '        Villa b = new Villa("Palm Avenue 12", 5);',
          '        System.out.println(a.beschreibung());',
          '        System.out.println(b.beschreibung());',
          '    }',
          '}'
        ]),
        python: PY_VILLA.concat([
          '',
          '    def beschreibung(self):',
          '        return f"{self._adresse} mit {self._zimmer} Zimmern"',
          '',
          '',
          'a = Villa("Ocean Drive 1", 8)',
          'b = Villa("Palm Avenue 12", 5)',
          'print(a.beschreibung())',
          'print(b.beschreibung())'
        ]),
        bild(v, ev, i, all, x) { return objektBild(v, ev, i, all, x, { plan: PLAN, gut: 'ZWEI VILLEN, EIN BAUPLAN' }); },
        hud: objektHud,
        tipp: 'Parameter und Attribut heißen hier gleich. `DIESES.zimmer` ist das Fach in **dieser** Villa, `zimmer` allein ist der Wert, den der Bautrupp mitgebracht hat. Und eine neue Villa entsteht nur mit `NEU`.',
        erklaerung: '`DIESES.zimmer <- zimmer` trägt den mitgebrachten Wert in die Villa ein, in Java `this.zimmer = zimmer`, in Python `self._zimmer = zimmer`. Eine fest eingetragene `8` würde jede Villa gleich groß bauen, egal was bestellt wurde. `NEU Villa(…)` ruft genau diesen Konstruktor auf, ohne `NEU` gibt es keinen Bautrupp. `b <- a` baut gar nichts, sondern kopiert nur die **Referenz**: zwei Zettel mit derselben Adresse, eine Villa.'
      },
      {
        titel: 'Anbauen und Rückbauen',
        text: 'Eine **Methode** ist ein Auftrag, den du einem Objekt gibst: „Villa a, bau an!“ Die Villa erledigt das selbst, an ihren eigenen Attributen. Schreib den Rumpf von `anbauen()`, das Gegenstück `rueckbauen()` steht schon da und zeigt, wie es geht. Dann gib Villa `a` den Auftrag. Geprüft wird mit 8 und mit 3 Zimmern.',
        geruest: KLASSE_VILLA.concat(['  + METHODE anbauen()', '    ...', '  ENDE METHODE', '  + METHODE rueckbauen()', '    zimmer <- zimmer - 1', '  ENDE METHODE', '  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " mit " + zimmer + " Zimmern"', '  ENDE METHODE', 'ENDE KLASSE', 'a <- NEU Villa("Ocean Drive 1", 8)', '...', 'AUSGABE a.beschreibung()', 'a.rueckbauen()', 'AUSGABE a.beschreibung()']).join('\n'),
        vorschlaege: [
          ['zimmer <- zimmer + 1', 'zimmer <- 9', 'a.zimmer <- a.zimmer + 1'],
          ['a.anbauen()', 'anbauen()', 'a.zimmer <- a.zimmer + 1']
        ],
        // innerhalb der Klasse wäre a.zimmer erlaubt, gilt aber nur für die eine Villa a
        nicht: [[/METHODE anbauen\(\)[^\n]*\n[^\n]*\ba\./, 'Im Rumpf von `anbauen()` steht kein festes `a`. Die Methode soll für jede Villa funktionieren, das eigene Attribut heißt dort einfach `zimmer` (oder `DIESES.zimmer`).']],
        faelle: [
          { name: 'Villa mit 8 Zimmern', aus: 'Ocean Drive 1 mit 9 Zimmern\nOcean Drive 1 mit 8 Zimmern' },
          { name: 'Villa mit 3 Zimmern', ersetze: [['Villa("Ocean Drive 1", 8)', 'Villa("Ocean Drive 1", 3)']], aus: 'Ocean Drive 1 mit 4 Zimmern\nOcean Drive 1 mit 3 Zimmern' }
        ],
        loesung: KLASSE_VILLA.concat(['  + METHODE anbauen()', '    zimmer <- zimmer + 1', '  ENDE METHODE', '  + METHODE rueckbauen()', '    zimmer <- zimmer - 1', '  ENDE METHODE', '  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " mit " + zimmer + " Zimmern"', '  ENDE METHODE', 'ENDE KLASSE', 'a <- NEU Villa("Ocean Drive 1", 8)', 'a.anbauen()', 'AUSGABE a.beschreibung()', 'a.rueckbauen()', 'AUSGABE a.beschreibung()']).join('\n'),
        java: JAVA_VILLA.concat([
          '',
          '    void anbauen() {',
          '        zimmer = zimmer + 1;',
          '    }',
          '',
          '    void rueckbauen() {',
          '        zimmer = zimmer - 1;',
          '    }',
          '',
          '    String beschreibung() {',
          '        return adresse + " mit " + zimmer + " Zimmern";',
          '    }',
          '}',
          '',
          'public class Anbau {',
          '    public static void main(String[] args) {',
          '        Villa a = new Villa("Ocean Drive 1", 8);',
          '        a.anbauen();',
          '        System.out.println(a.beschreibung());',
          '        a.rueckbauen();',
          '        System.out.println(a.beschreibung());',
          '    }',
          '}'
        ]),
        python: PY_VILLA.concat([
          '',
          '    def anbauen(self):',
          '        self._zimmer = self._zimmer + 1',
          '',
          '    def rueckbauen(self):',
          '        self._zimmer = self._zimmer - 1',
          '',
          '    def beschreibung(self):',
          '        return f"{self._adresse} mit {self._zimmer} Zimmern"',
          '',
          '',
          'a = Villa("Ocean Drive 1", 8)',
          'a.anbauen()',
          'print(a.beschreibung())',
          'a.rueckbauen()',
          'print(a.beschreibung())'
        ]),
        bild(v, ev, i, all, x) { return objektBild(v, ev, i, all, x, { plan: { name: 'Villa', attribute: ['- adresse: String', '- zimmer: int'], methoden: ['+ anbauen()', '+ rueckbauen()', '+ beschreibung(): String'] }, gut: 'ANGEBAUT UND ZURÜCKGEBAUT' }); },
        hud(v, ev) { const a = v.a && v.a.f; return [['Zimmer von a', a ? String(a.zimmer) : '–']].concat(objektHud(v, ev).slice(0, 1)); },
        tipp: 'Innen arbeitet die Villa an **ihren eigenen** Attributen, darum reicht im Rumpf `zimmer`. Von außen gibst du nur den Auftrag, mit dem Objekt vor dem Punkt.',
        erklaerung: 'Im Rumpf meint `zimmer` das Attribut des Objekts, an dem die Methode aufgerufen wurde (Java `this.zimmer`, Python `self._zimmer`). Von außen ist `- zimmer` **privat**: Wie beim Geldautomaten greift niemand direkt ins Fach, es gibt nur die Tasten, also die öffentlichen Methoden. Das ist **Kapselung**. `anbauen()` ohne Objekt davor weiß nicht, welche Villa gemeint ist. Und `zimmer <- 9` stimmt nur zufällig für eine Villa mit 8 Zimmern.'
      }
    ],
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
    aufgaben: [
      {
        titel: 'Komposition: Die Villa baut ihre Zimmer',
        text: 'Ein Zimmer gibt es nicht ohne Haus. Die Villa soll ihre Zimmer darum **selbst erzeugen** und in einer eigenen Liste halten (`Zimmer[0..*]`: null bis beliebig viele). Gib der Liste einen leeren Startwert und schreib `zimmerBauen(name)` so, dass ein neues `Zimmer`-Objekt angehängt wird. Am Ende fällt die Referenz `v` weg. Achte auf der Bühne darauf, was dann mit den Zimmern passiert.',
        geruest: ['KLASSE Zimmer', '  - name: String', '  KONSTRUKTOR Zimmer(name: String)', '    DIESES.name <- name', '  ENDE KONSTRUKTOR', 'ENDE KLASSE', 'KLASSE Villa', '  - adresse: String', '  - zimmer: Zimmer[0..*] <- ...', '  KONSTRUKTOR Villa(adresse: String)', '    DIESES.adresse <- adresse', '  ENDE KONSTRUKTOR', '  + METHODE zimmerBauen(name: String)', '    ...', '  ENDE METHODE', '  + METHODE anzahl(): int', '    GIB ZURÜCK LÄNGE(zimmer)', '  ENDE METHODE', 'ENDE KLASSE', 'v <- NEU Villa("Ocean Drive 1")', 'v.zimmerBauen("Salon")', 'v.zimmerBauen("Pool-Lounge")', 'AUSGABE v.anzahl(), "Zimmer"', 'v <- NICHTS'].join('\n'),
        vorschlaege: [
          ['[]', 'NICHTS'],
          ['ANHÄNGEN(zimmer, NEU Zimmer(name))', 'ANHÄNGEN(zimmer, name)', 'zimmer <- NEU Zimmer(name)']
        ],
        faelle: [{ name: null, aus: '2 Zimmer' }],
        ziel(res) {
          // letzter Stand der Villa, bevor v auf NICHTS gesetzt wird
          let liste = null;
          for (const e of res.events) { const w = SW.varsVon(e).v; if (istObj(w) && w.f && Array.isArray(w.f.zimmer)) liste = w.f.zimmer; }
          if (liste && liste.length && !liste.every(istObj)) return 'Die Villa speichert nur die Namen als Text. Komposition heißt: Sie erzeugt ihre Zimmer-Objekte selbst, mit `NEU Zimmer(name)`.';
          return true;
        },
        loesung: ['KLASSE Zimmer', '  - name: String', '  KONSTRUKTOR Zimmer(name: String)', '    DIESES.name <- name', '  ENDE KONSTRUKTOR', 'ENDE KLASSE', 'KLASSE Villa', '  - adresse: String', '  - zimmer: Zimmer[0..*] <- []', '  KONSTRUKTOR Villa(adresse: String)', '    DIESES.adresse <- adresse', '  ENDE KONSTRUKTOR', '  + METHODE zimmerBauen(name: String)', '    ANHÄNGEN(zimmer, NEU Zimmer(name))', '  ENDE METHODE', '  + METHODE anzahl(): int', '    GIB ZURÜCK LÄNGE(zimmer)', '  ENDE METHODE', 'ENDE KLASSE', 'v <- NEU Villa("Ocean Drive 1")', 'v.zimmerBauen("Salon")', 'v.zimmerBauen("Pool-Lounge")', 'AUSGABE v.anzahl(), "Zimmer"', 'v <- NICHTS'].join('\n'),
        java: [
          'import java.util.ArrayList;',
          'import java.util.List;',
          '',
          'class Zimmer {',
          '    private final String name;',
          '',
          '    Zimmer(String name) {',
          '        this.name = name;',
          '    }',
          '}',
          '',
          'class Villa {',
          '    private final String adresse;',
          '    private final List<Zimmer> zimmer = new ArrayList<>(); // Komposition',
          '',
          '    Villa(String adresse) {',
          '        this.adresse = adresse;',
          '    }',
          '',
          '    void zimmerBauen(String name) {',
          '        zimmer.add(new Zimmer(name)); // die Villa erzeugt das Teil selbst',
          '    }',
          '',
          '    int anzahl() {',
          '        return zimmer.size();',
          '    }',
          '}',
          '',
          'public class Komposition {',
          '    public static void main(String[] args) {',
          '        Villa v = new Villa("Ocean Drive 1");',
          '        v.zimmerBauen("Salon");',
          '        v.zimmerBauen("Pool-Lounge");',
          '        System.out.println(v.anzahl() + " Zimmer");',
          '        v = null; // keine Referenz mehr: Villa und Zimmer räumt der Garbage Collector weg',
          '    }',
          '}'
        ],
        python: [
          'class Zimmer:',
          '    def __init__(self, name):',
          '        self._name = name',
          '',
          '',
          'class Villa:',
          '    def __init__(self, adresse):',
          '        self._adresse = adresse',
          '        self._zimmer = []  # Komposition',
          '',
          '    def zimmer_bauen(self, name):',
          '        self._zimmer.append(Zimmer(name))  # die Villa erzeugt das Teil selbst',
          '',
          '    def anzahl(self):',
          '        return len(self._zimmer)',
          '',
          '',
          'v = Villa("Ocean Drive 1")',
          'v.zimmer_bauen("Salon")',
          'v.zimmer_bauen("Pool-Lounge")',
          'print(v.anzahl(), "Zimmer")',
          'v = None  # keine Referenz mehr: Villa und Zimmer räumt der Garbage Collector weg'
        ],
        bild(v, ev, i, all, x) { return objektBild(v, ev, i, all, x, { uml: 'klasse Villa\n  - adresse: String\n  - zimmer: Zimmer[0..*]\n  + zimmerBauen(name: String)\nklasse Zimmer\n  - name: String\nVilla "1" *-- "0..*" Zimmer', gut: 'ABRISS: DIE ZIMMER SIND MIT WEG' }); },
        hud: objektHud,
        tipp: '`[]` ist eine leere Liste, `NICHTS` ist gar keine Liste. An nichts kann man nichts anhängen. Und angehängt wird ein Zimmer-**Objekt**, kein bloßer Name.',
        erklaerung: 'Die Villa erzeugt jedes Zimmer selbst (`NEU Zimmer(name)`, Java `new Zimmer(name)`) und gibt es nicht heraus. Fällt die letzte Referenz auf die Villa weg, räumt der **Garbage Collector** sie samt Zimmern ab: Wird das Haus abgerissen, sind die Zimmer mit weg. Genau das ist **Komposition**, im UML die **gefüllte Raute** an der Villa. `zimmer <- NEU Zimmer(name)` würde die Liste durch ein einzelnes Zimmer ersetzen, statt anzubauen.'
      },
      {
        titel: 'Assoziation: Die Villa wechselt die Besitzerin',
        text: 'Kim und Ben gibt es auch ohne Villa. Die Villa merkt sich nur, wem sie gerade gehört, wie ein **Eintrag im Grundbuch**: Da steht ein Name, kein Mensch. Schreib `setzeBesitzer(b)` so, dass die Villa sich die übergebene Person merkt. Dann verkauf die Villa an Ben. Am Ende wird die Villa abgerissen, Kim und Ben bleiben.',
        geruest: ['KLASSE Besitzer', '  - name: String', '  KONSTRUKTOR Besitzer(name: String)', '    DIESES.name <- name', '  ENDE KONSTRUKTOR', '  + METHODE gibName(): String', '    GIB ZURÜCK name', '  ENDE METHODE', 'ENDE KLASSE', 'KLASSE Villa', '  - adresse: String', '  - besitzer: Besitzer <- NICHTS', '  KONSTRUKTOR Villa(adresse: String)', '    DIESES.adresse <- adresse', '  ENDE KONSTRUKTOR', '  + METHODE setzeBesitzer(b: Besitzer)', '    ...', '  ENDE METHODE', '  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " gehört " + besitzer.gibName()', '  ENDE METHODE', 'ENDE KLASSE', 'v <- NEU Villa("Ocean Drive 1")', 'kim <- NEU Besitzer("Kim")', 'ben <- NEU Besitzer("Ben")', 'v.setzeBesitzer(kim)', 'AUSGABE v.beschreibung()', '...', 'AUSGABE v.beschreibung()', 'v <- NICHTS', 'AUSGABE kim.gibName(), "und", ben.gibName(), "gibt es weiter"'].join('\n'),
        vorschlaege: [
          ['besitzer <- b', 'b <- besitzer'],
          ['v.setzeBesitzer(ben)', 'kim <- ben', 'v.besitzer <- ben']
        ],
        faelle: [{ name: null, aus: 'Ocean Drive 1 gehört Kim\nOcean Drive 1 gehört Ben\nKim und Ben gibt es weiter' }],
        loesung: ['KLASSE Besitzer', '  - name: String', '  KONSTRUKTOR Besitzer(name: String)', '    DIESES.name <- name', '  ENDE KONSTRUKTOR', '  + METHODE gibName(): String', '    GIB ZURÜCK name', '  ENDE METHODE', 'ENDE KLASSE', 'KLASSE Villa', '  - adresse: String', '  - besitzer: Besitzer <- NICHTS', '  KONSTRUKTOR Villa(adresse: String)', '    DIESES.adresse <- adresse', '  ENDE KONSTRUKTOR', '  + METHODE setzeBesitzer(b: Besitzer)', '    besitzer <- b', '  ENDE METHODE', '  + METHODE beschreibung(): String', '    GIB ZURÜCK adresse + " gehört " + besitzer.gibName()', '  ENDE METHODE', 'ENDE KLASSE', 'v <- NEU Villa("Ocean Drive 1")', 'kim <- NEU Besitzer("Kim")', 'ben <- NEU Besitzer("Ben")', 'v.setzeBesitzer(kim)', 'AUSGABE v.beschreibung()', 'v.setzeBesitzer(ben)', 'AUSGABE v.beschreibung()', 'v <- NICHTS', 'AUSGABE kim.gibName(), "und", ben.gibName(), "gibt es weiter"'].join('\n'),
        java: [
          'class Besitzer {',
          '    private final String name;',
          '',
          '    Besitzer(String name) {',
          '        this.name = name;',
          '    }',
          '',
          '    String gibName() {',
          '        return name;',
          '    }',
          '}',
          '',
          'class Villa {',
          '    private final String adresse;',
          '    private Besitzer besitzer = null; // Assoziation, 0..1',
          '',
          '    Villa(String adresse) {',
          '        this.adresse = adresse;',
          '    }',
          '',
          '    void setzeBesitzer(Besitzer b) {',
          '        besitzer = b;',
          '    }',
          '',
          '    String beschreibung() {',
          '        return adresse + " gehört " + besitzer.gibName();',
          '    }',
          '}',
          '',
          'public class Verkauf {',
          '    public static void main(String[] args) {',
          '        Villa v = new Villa("Ocean Drive 1");',
          '        Besitzer kim = new Besitzer("Kim");',
          '        Besitzer ben = new Besitzer("Ben");',
          '        v.setzeBesitzer(kim);',
          '        System.out.println(v.beschreibung());',
          '        v.setzeBesitzer(ben);',
          '        System.out.println(v.beschreibung());',
          '        v = null;',
          '        System.out.println(kim.gibName() + " und " + ben.gibName() + " gibt es weiter");',
          '    }',
          '}'
        ],
        python: [
          'class Besitzer:',
          '    def __init__(self, name):',
          '        self._name = name',
          '',
          '    def gib_name(self):',
          '        return self._name',
          '',
          '',
          'class Villa:',
          '    def __init__(self, adresse):',
          '        self._adresse = adresse',
          '        self._besitzer = None  # Assoziation, 0..1',
          '',
          '    def setze_besitzer(self, b):',
          '        self._besitzer = b',
          '',
          '    def beschreibung(self):',
          '        return f"{self._adresse} gehört {self._besitzer.gib_name()}"',
          '',
          '',
          'v = Villa("Ocean Drive 1")',
          'kim = Besitzer("Kim")',
          'ben = Besitzer("Ben")',
          'v.setze_besitzer(kim)',
          'print(v.beschreibung())',
          'v.setze_besitzer(ben)',
          'print(v.beschreibung())',
          'v = None',
          'print(kim.gib_name(), "und", ben.gib_name(), "gibt es weiter")'
        ],
        bild(v, ev, i, all, x) { return objektBild(v, ev, i, all, x, { uml: 'klasse Villa\n  - adresse: String\n  + setzeBesitzer(b: Besitzer)\nklasse Besitzer\n  - name: String\n  + gibName(): String\nVilla "0..*" --> "0..1" Besitzer : besitzer', gut: 'VILLA WEG, KIM UND BEN BLEIBEN' }); },
        hud: objektHud,
        tipp: 'Bei `<-` wird immer das **links** Stehende geändert. Was soll sich ändern, das Grundbuch der Villa oder der übergebene Parameter? Und verkauft wird über die Methode, nicht über das private Attribut.',
        erklaerung: '`besitzer <- b` trägt nur eine **Referenz** auf eine Person ein, die außerhalb entstanden ist. Die Villa erzeugt sie nicht und besitzt sie nicht, sie kennt sie nur: **Assoziation**, im UML eine einfache Linie mit Pfeil. Darum überleben Kim und Ben den Abriss. `b <- besitzer` schreibt in die falsche Richtung, `kim <- ben` ändert nur den Zettel `kim`, die Villa merkt davon nichts. `v.besitzer <- ben` scheitert an der Kapselung.'
      }
    ],
    falle: 'Raute am falschen Ende. Die Raute sitzt immer am **Ganzen** (Villa), nie am Teil (Zimmer). Gefüllt heißt Komposition (Teil stirbt mit), leer heißt Aggregation (Teil lebt weiter).',
    challenge: {
      typ: 'wahl',
      frage: 'Welches Klassendiagramm passt zum Code? Beim Auswählen spielt die Bühne den Abriss so, wie das Diagramm es behaupten würde.',
      optionen: OPTIONEN.map((o) => ({ t: o.t, ok: o.ok, warum: o.warum })),
      erklaerung: 'Prüfe Beziehungen immer mit der Abriss-Frage: Kann das Teil ohne das Ganze existieren?'
    }
  });

  /* ---------- Funktionen: der Preisrechner der Ferienvillen ----------
   * Jeder laufende Aufruf ist ein Zettel mit seinen lokalen Variablen. Ruft eine Funktion eine andere auf, kommt ein Zettel obendrauf
   * (Aufrufstapel), bei GIB ZURÜCK verschwindet er wieder und der Wert wandert zum Aufrufer. */
  const fmtW = (w) => (w === true ? 'WAHR' : w === false ? 'FALSCH' : typeof w === 'string' ? '"' + w + '"' : String(w));
  function aufrufKarten(ev, x0, y0) {
    if (!ev) return [];
    const frames = ev.scopes.slice(1), rueck = /^GIB ZURÜCK (.+?)\. Die Funktion endet/.exec(ev.msg || ''), hoehe = SW.welten.villa.kartenHoehe;
    let y = y0;
    return frames.map((sc, k) => {
      const oben = k === frames.length - 1;
      const kt = { id: 'f' + k + sc.name, x: x0 + k * 16, y, w: 290, titel: sc.name, kopf: k === 0 ? 'AUFRUF' : 'RUFT AUF', farbe: k === 0 ? '#3df0ff' : '#ff3df0',
        zeilen: Object.entries(sc.vars).map(([n, w]) => n + ' = ' + fmtW(w)), hl: -1, fuss: oben && rueck ? 'GIB ZURÜCK ' + rueck[1] : '' };
      y += hoehe(kt) + 30;
      return kt;
    });
  }
  // Ferienvillen: a mit Pool (8 Zimmer), b als Strandhaus ohne Pool (5 Zimmer); welche gerade berechnet wird, steht im ersten Aufruf
  function ferienBild(v, ev, i, all, x, opt) {
    const o = opt || {}, aus = zeilenAus(ev), frames = ev ? ev.scopes.slice(1) : [], zim = frames.length && typeof frames[0].vars.zimmer === 'number' ? frames[0].vars.zimmer : null;
    const villa = (id, xx, typ, name, zimmer, farbe) => {
      const zeile = aus.slice().reverse().find((l) => l.startsWith(name));
      return { id, x: xx, s: 0.78, typ, name, farbe, zimmer, schild: o.schild ? o.schild(id, v) : [], hl: zim === zimmer ? 1 : 0, blase: zeile ? kurzBlase(zeile.slice(name.length + 1).trim()) : '' };
    };
    const z = {
      villen: [villa('a', 500, 'villa', 'Ocean Drive 1', 8, '#ff3df0'), villa('b', 790, 'strandhaus', 'Palm Avenue 12', 5, '#3df0ff')],
      karten: aufrufKarten(ev, 20, 78), warn: '', ok: ''
    };
    if (ev && ev.error) z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1);
    else if (ev && ev.end && x && x.fall && x.fall.aus !== undefined) { if ((ev.out || '').trim() === x.fall.aus) z.ok = o.gut || 'AUSGABE STIMMT'; else z.warn = 'AUSGABE WEICHT AB'; }
    else if (ev && ev.end && o.ende) z.ok = o.ende;
    return z;
  }
  const kurzBlase = (t) => (t.length > 30 ? t.slice(0, 29) + '…' : t);
  const zeilenAus = (ev) => (ev && ev.out ? ev.out.replace(/\n$/, '').split('\n') : []);
  const aufrufHud = (v, ev) => { const f = ev ? ev.scopes.slice(1) : []; return [['Aufrufe offen', String(f.length)], ['oben', f.length ? f[f.length - 1].name : '–']]; };
  const RECHNUNG = ['950', '750', '1150', '450'];
  SW.szene({
    welt: 'villa', thema: 'pseudo-funcs',
    titel: 'Der Preisrechner der Ferienvillen',
    kurz: 'Zwei Ferienvillen, ein Preisrechner. Die Funktion `nachtpreis` holt sich den Grundpreis bei einer zweiten Funktion, rechnet den Pool dazu und **gibt das Ergebnis zurück**. Jeder Aufruf bekommt einen eigenen Zettel mit seinen Variablen, und der Zettel verschwindet, sobald die Funktion fertig ist.',
    pseudo: [
      'ALGORITHMUS Ferienvillen',
      'FUNKTION grundpreis(zimmer)',
      '  GIB ZURÜCK zimmer * 150',
      'ENDE FUNKTION',
      'FUNKTION nachtpreis(zimmer, pool)',
      '  preis <- grundpreis(zimmer)',
      '  WENN NICHT pool DANN',
      '    GIB ZURÜCK preis',
      '  ENDE WENN',
      '  GIB ZURÜCK preis + 200',
      'ENDE FUNKTION',
      'a <- nachtpreis(8, WAHR)',
      'b <- nachtpreis(5, FALSCH)',
      'AUSGABE "Ocean Drive 1:", a, "Euro pro Nacht"',
      'AUSGABE "Palm Avenue 12:", b, "Euro pro Nacht"',
      'ENDE'
    ].join('\n'),
    languages: {
      java: [
        'public class Ferienvillen {  @1',
        '    static int grundpreis(int zimmer) {  @2',
        '        return zimmer * 150;  @3',
        '    }  @4',
        '',
        '    static int nachtpreis(int zimmer, boolean pool) {  @5',
        '        int preis = grundpreis(zimmer);  @6',
        '        if (!pool) {  @7',
        '            return preis;  @8',
        '        }  @9',
        '        return preis + 200;  @10',
        '    }  @11',
        '',
        '    public static void main(String[] args) {',
        '        int a = nachtpreis(8, true);  @12',
        '        int b = nachtpreis(5, false);  @13',
        '        System.out.println("Ocean Drive 1: " + a + " Euro pro Nacht");  @14',
        '        System.out.println("Palm Avenue 12: " + b + " Euro pro Nacht");  @15',
        '    }',
        '}  @16'
      ],
      python: [
        'def grundpreis(zimmer):  @2',
        '    return zimmer * 150  @3',
        '',
        '',
        'def nachtpreis(zimmer, pool):  @5',
        '    preis = grundpreis(zimmer)  @6',
        '    if not pool:  @7',
        '        return preis  @8',
        '    return preis + 200  @10',
        '',
        '',
        'a = nachtpreis(8, True)  @12',
        'b = nachtpreis(5, False)  @13',
        'print("Ocean Drive 1:", a, "Euro pro Nacht")  @14',
        'print("Palm Avenue 12:", b, "Euro pro Nacht")  @15'
      ]
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) {
        return { villen: ferienBild(v, null, i, all, x).villen, karten: [{ id: 'rechnung', x: 20, y: 78, w: 330, kopf: 'DEINE ANTWORT', titel: 'AUSGABE', zeilen: ['nachtpreis(3, FALSCH)', '+ nachtpreis(2, WAHR)'], fuss: '= ' + RECHNUNG[x.wahl] }], warn: '', ok: '' };
      }
      return ferienBild(v, ev, i, all, x, {
        ende: 'ZWEI VILLEN, EIN PREISRECHNER',
        schild: (id, vv) => { const p = id === 'a' ? vv.a : vv.b; return [id === 'a' ? 'zimmer = 8, pool' : 'zimmer = 5, kein pool'].concat(typeof p === 'number' ? [id + ' = ' + p + ' Euro'] : []); }
      });
    },
    hud(v, ev, x) { if (x && x.wahl !== undefined) return [['Deine Antwort', RECHNUNG[x.wahl]]]; return aufrufHud(v, ev).concat([['a', v.a !== undefined ? String(v.a) : '–'], ['b', v.b !== undefined ? String(v.b) : '–']]); },
    metapher: 'Eine Funktion ist der **Preisrechner im Büro der Vermietung**: Zimmerzahl und Pool hinein, der Nachtpreis heraus. Wer rechnet, bekommt einen eigenen **Notizzettel**. Braucht der Rechner den Grundpreis, fragt er einen Kollegen, dessen Zettel kommt obendrauf. Ist die Antwort da, wird der Zettel weggeworfen.',
    beruf: 'Funktionen machen Code wiederverwendbar und testbar: eine Regel, ein Name, beliebig viele Aufrufe. Prüfungsrelevant sind **Parameter** und **Argumente**, der **Rückgabewert**, der **frühe Ausstieg** mit `GIB ZURÜCK` und dass **lokale Variablen** nach dem Aufruf weg sind.',
    notizen: {
      1: { bild: 'Das Vermietungsbüro öffnet. Die Funktionen sind beschrieben, gerechnet wird erst beim Aufruf.', beruf: 'Der Block von `FUNKTION` bis `ENDE FUNKTION` wird beim Durchlauf übersprungen. Er läuft erst, wenn ihn jemand aufruft.' },
      2: { bild: 'Der Kollege für den Grundpreis bekommt seinen eigenen Zettel, nur mit `zimmer`.', beruf: 'Jeder Aufruf hat **eigene** Parameter. `zimmer` hier ist nicht dieselbe Variable wie `zimmer` in `nachtpreis`, sie hat nur denselben Wert bekommen.' },
      3: { bild: 'Grundpreis: 150 Euro pro Zimmer. Die Antwort geht zurück, der Zettel fliegt weg.', beruf: '`GIB ZURÜCK` beendet die Funktion **sofort** und liefert den Wert an die Stelle, an der sie aufgerufen wurde.' },
      5: { bild: 'Ein Aufruf beginnt: Die Werte 8 und WAHR landen auf einem neuen Zettel.', beruf: '`zimmer` und `pool` sind **Parameter**, die Werte beim Aufruf (`8`, `WAHR`) heißen **Argumente**. Java will für jeden Parameter einen Typ: `int zimmer, boolean pool`.' },
      6: { bild: 'Der Preisrechner fragt den Kollegen. Ein zweiter Zettel liegt jetzt oben auf dem Stapel.', beruf: 'Eine Funktion darf andere Funktionen aufrufen. Der Rechner merkt sich dafür einen **Aufrufstapel**: Was zuletzt aufgerufen wurde, ist zuerst fertig.' },
      7: { bild: 'Kein Pool? Dann ist der Grundpreis schon der Nachtpreis.', beruf: '`NICHT pool` ist WAHR, wenn `pool` FALSCH ist. Java `!pool`, Python `not pool`.' },
      8: { bild: 'Früher Ausstieg: Die Antwort geht sofort zurück, Zeile 10 läuft nicht mehr.', beruf: 'Ein **früher Ausstieg** spart ein `SONST`: Nach `GIB ZURÜCK` läuft in dieser Funktion nichts mehr.' },
      10: { bild: 'Mit Pool kommen 200 Euro dazu.', beruf: 'Ein Rückgabewert darf eine ganze Rechnung sein. Erst wird gerechnet, dann zurückgegeben.' },
      12: { bild: 'Die Antwort für die Villa mit Pool steht im Fach `a`.', beruf: 'Der Aufruf `nachtpreis(8, WAHR)` steht für seinen Rückgabewert. Den kann man speichern, ausgeben oder weiterrechnen.' },
      13: { bild: 'Derselbe Rechner, andere Argumente: das Strandhaus ohne Pool.', beruf: 'Eine Funktion, beliebig viele Aufrufe. Ändert sich die Preisregel, ändert man sie an **einer** Stelle.' },
      14: { bild: 'Die Preise kommen ans Schild.' },
      16: { bild: 'Alle Zettel sind weg, übrig sind nur `a` und `b`.', beruf: '`preis` gibt es hier nicht mehr: Es war eine **lokale Variable** von `nachtpreis` und ist mit dem Aufruf verschwunden.' }
    },
    aufgaben: [
      {
        titel: 'Passt die Gruppe?',
        text: 'In jedes Zimmer passen zwei Gäste. Die Funktion `passt(gaeste, zimmer)` soll **FALSCH zurückgeben**, sobald mehr Gäste kommen, als Betten da sind. Steht die Antwort fest, braucht es keinen weiteren Schritt: Sie geht sofort zurück. Ergänze Bedingung und **frühen Ausstieg**. Dieselbe Funktion prüft danach beide Villen, geprüft wird mit 10, 16 und 17 Gästen.',
        geruest: 'FUNKTION passt(gaeste, zimmer)\n  WENN ... DANN\n    ...\n  ENDE WENN\n  GIB ZURÜCK WAHR\nENDE FUNKTION\nEINGABE gaeste\nWENN passt(gaeste, 8) DANN\n  AUSGABE "Ocean Drive 1: gebucht für", gaeste, "Gäste"\nSONST\n  AUSGABE "Ocean Drive 1: zu klein"\nENDE WENN\nWENN passt(gaeste, 5) DANN\n  AUSGABE "Palm Avenue 12: gebucht für", gaeste, "Gäste"\nSONST\n  AUSGABE "Palm Avenue 12: zu klein"\nENDE WENN',
        vorschlaege: [
          ['gaeste > zimmer * 2', 'gaeste >= zimmer * 2', 'gaeste > 16'],
          ['GIB ZURÜCK FALSCH', 'GIB ZURÜCK WAHR', 'AUSGABE "passt nicht"']
        ],
        faelle: [
          { name: '10 Gäste', eingaben: ['10'], aus: 'Ocean Drive 1: gebucht für 10 Gäste\nPalm Avenue 12: gebucht für 10 Gäste' },
          { name: '16 Gäste', eingaben: ['16'], aus: 'Ocean Drive 1: gebucht für 16 Gäste\nPalm Avenue 12: zu klein' },
          { name: '17 Gäste', eingaben: ['17'], aus: 'Ocean Drive 1: zu klein\nPalm Avenue 12: zu klein' }
        ],
        loesung: 'FUNKTION passt(gaeste, zimmer)\n  WENN gaeste > zimmer * 2 DANN\n    GIB ZURÜCK FALSCH\n  ENDE WENN\n  GIB ZURÜCK WAHR\nENDE FUNKTION\nEINGABE gaeste\nWENN passt(gaeste, 8) DANN\n  AUSGABE "Ocean Drive 1: gebucht für", gaeste, "Gäste"\nSONST\n  AUSGABE "Ocean Drive 1: zu klein"\nENDE WENN\nWENN passt(gaeste, 5) DANN\n  AUSGABE "Palm Avenue 12: gebucht für", gaeste, "Gäste"\nSONST\n  AUSGABE "Palm Avenue 12: zu klein"\nENDE WENN',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Belegung {',
          '    static boolean passt(int gaeste, int zimmer) {',
          '        if (gaeste > zimmer * 2) {',
          '            return false; // früher Ausstieg',
          '        }',
          '        return true;',
          '    }',
          '',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int gaeste = sc.nextInt();',
          '        if (passt(gaeste, 8)) {',
          '            System.out.println("Ocean Drive 1: gebucht für " + gaeste + " Gäste");',
          '        } else {',
          '            System.out.println("Ocean Drive 1: zu klein");',
          '        }',
          '        if (passt(gaeste, 5)) {',
          '            System.out.println("Palm Avenue 12: gebucht für " + gaeste + " Gäste");',
          '        } else {',
          '            System.out.println("Palm Avenue 12: zu klein");',
          '        }',
          '    }',
          '}'
        ],
        python: [
          'def passt(gaeste, zimmer):',
          '    if gaeste > zimmer * 2:',
          '        return False  # früher Ausstieg',
          '    return True',
          '',
          '',
          'gaeste = int(input())',
          'if passt(gaeste, 8):',
          '    print("Ocean Drive 1: gebucht für", gaeste, "Gäste")',
          'else:',
          '    print("Ocean Drive 1: zu klein")',
          'if passt(gaeste, 5):',
          '    print("Palm Avenue 12: gebucht für", gaeste, "Gäste")',
          'else:',
          '    print("Palm Avenue 12: zu klein")'
        ],
        bild(v, ev, i, all, x) {
          const g = typeof v.gaeste === 'number' ? v.gaeste : x && x.fall && x.fall.eingaben ? +x.fall.eingaben[0] : null;
          return ferienBild(v, ev, i, all, x, { gut: 'BELEGUNG GEPRÜFT', schild: (id) => [(id === 'a' ? 16 : 10) + ' Betten'].concat(g !== null ? [g + ' Gäste angefragt'] : []) });
        },
        hud: aufrufHud,
        tipp: 'Bei 16 Gästen und 8 Zimmern sind alle Betten belegt, die Gruppe passt noch genau hinein. Und die Funktion soll ihre Antwort **zurückgeben**: Eine Ausgabe auf dem Bildschirm liest das `WENN` darunter nicht.',
        erklaerung: '`gaeste > zimmer * 2` rechnet mit dem Parameter, darum funktioniert dieselbe Funktion für beide Villen. Eine feste `16` stimmt nur für Ocean Drive 1. Mit `>=` wäre die Villa schon bei genau 16 Gästen „zu klein“. `GIB ZURÜCK FALSCH` beendet die Funktion sofort, `GIB ZURÜCK WAHR` darunter läuft dann nicht mehr. Ein bloßes `AUSGABE` schreibt nur etwas auf den Bildschirm, die Funktion läuft weiter und gibt trotzdem WAHR zurück.'
      },
      {
        titel: 'Eine Funktion ruft die andere',
        text: 'Ein Aufenthalt kostet so viele Nächte wie gebucht, ab 7 Nächten ist eine Nacht gratis. Die Funktion `aufenthalt` soll dafür den **Nachtpreis** bei `nachtpreis` erfragen, statt ihn selbst auszurechnen. Ergänze die Rechnung und den Aufruf in der Ausgabe. Geprüft wird mit 3, 7 und 1 Nacht.',
        geruest: 'FUNKTION nachtpreis(zimmer)\n  GIB ZURÜCK zimmer * 150\nENDE FUNKTION\nFUNKTION aufenthalt(zimmer, naechte)\n  summe <- ...\n  WENN naechte >= 7 DANN\n    summe <- summe - nachtpreis(zimmer)\n  ENDE WENN\n  GIB ZURÜCK summe\nENDE FUNKTION\nEINGABE naechte\nAUSGABE "Ocean Drive 1:", ..., "Euro, Nächte:", naechte',
        vorschlaege: [
          ['nachtpreis(zimmer) * naechte', 'nachtpreis(zimmer) + naechte', 'zimmer * naechte'],
          ['aufenthalt(8, naechte)', 'aufenthalt(naechte, 8)', 'summe']
        ],
        faelle: [
          { name: '3 Nächte', eingaben: ['3'], aus: 'Ocean Drive 1: 3600 Euro, Nächte: 3' },
          { name: '7 Nächte', eingaben: ['7'], aus: 'Ocean Drive 1: 7200 Euro, Nächte: 7' },
          { name: '1 Nacht', eingaben: ['1'], aus: 'Ocean Drive 1: 1200 Euro, Nächte: 1' }
        ],
        loesung: 'FUNKTION nachtpreis(zimmer)\n  GIB ZURÜCK zimmer * 150\nENDE FUNKTION\nFUNKTION aufenthalt(zimmer, naechte)\n  summe <- nachtpreis(zimmer) * naechte\n  WENN naechte >= 7 DANN\n    summe <- summe - nachtpreis(zimmer)\n  ENDE WENN\n  GIB ZURÜCK summe\nENDE FUNKTION\nEINGABE naechte\nAUSGABE "Ocean Drive 1:", aufenthalt(8, naechte), "Euro, Nächte:", naechte',
        java: [
          'import java.util.Scanner;',
          '',
          'public class Aufenthalt {',
          '    static int nachtpreis(int zimmer) {',
          '        return zimmer * 150;',
          '    }',
          '',
          '    static int aufenthalt(int zimmer, int naechte) {',
          '        int summe = nachtpreis(zimmer) * naechte;',
          '        if (naechte >= 7) {',
          '            summe = summe - nachtpreis(zimmer);',
          '        }',
          '        return summe;',
          '    }',
          '',
          '    public static void main(String[] args) {',
          '        Scanner sc = new Scanner(System.in);',
          '        int naechte = sc.nextInt();',
          '        System.out.println("Ocean Drive 1: " + aufenthalt(8, naechte) + " Euro, Nächte: " + naechte);',
          '    }',
          '}'
        ],
        python: [
          'def nachtpreis(zimmer):',
          '    return zimmer * 150',
          '',
          '',
          'def aufenthalt(zimmer, naechte):',
          '    summe = nachtpreis(zimmer) * naechte',
          '    if naechte >= 7:',
          '        summe = summe - nachtpreis(zimmer)',
          '    return summe',
          '',
          '',
          'naechte = int(input())',
          'print("Ocean Drive 1:", aufenthalt(8, naechte), "Euro, Nächte:", naechte)'
        ],
        bild(v, ev, i, all, x) {
          const n = typeof v.naechte === 'number' ? v.naechte : x && x.fall && x.fall.eingaben ? +x.fall.eingaben[0] : null;
          return ferienBild(v, ev, i, all, x, { gut: 'AUFENTHALT RICHTIG BERECHNET', schild: (id) => (id === 'a' ? ['8 Zimmer, 1200 Euro pro Nacht'].concat(n !== null ? [n + (n === 1 ? ' Nacht' : ' Nächte') + ' gebucht'] : []) : ['nicht angefragt']) });
        },
        hud: aufrufHud,
        tipp: 'Die Argumente kommen in der Reihenfolge der Parameter an: erst `zimmer`, dann `naechte`. Und `summe` lebt nur auf dem Zettel von `aufenthalt`.',
        erklaerung: '`nachtpreis(zimmer) * naechte` lässt die zweite Funktion den Preis einer Nacht liefern und rechnet mit ihrem **Rückgabewert** weiter. `aufenthalt(8, naechte)` übergibt die Argumente in der Reihenfolge der Parameter, vertauscht würde die Villa 3 Zimmer und 8 Nächte bekommen. `summe` ist eine **lokale Variable**: Außerhalb der Funktion gibt es sie nicht, der Ablauf bricht dort ab.'
      }
    ],
    falle: '`AUSGABE` statt `GIB ZURÜCK`. Eine Funktion, die ihr Ergebnis nur auf den Bildschirm schreibt, liefert dem Aufrufer nichts: `a <- nachtpreis(8, WAHR)` hätte dann keinen Wert. Und lokale Variablen wie `preis` gibt es außerhalb der Funktion nicht.',
    challenge: {
      typ: 'wahl',
      frage: 'Mit den Funktionen aus dem Beispiel: Was gibt `AUSGABE nachtpreis(3, FALSCH) + nachtpreis(2, WAHR)` aus? Beim Auswählen zeigt die Bühne deine Rechnung.',
      optionen: [
        { t: '950', ok: true, warum: '`nachtpreis(3, FALSCH)`: Grundpreis 450, kein Pool, früher Ausstieg mit 450. `nachtpreis(2, WAHR)`: 300 plus 200 Pool, also 500. Zusammen 950.' },
        { t: '750', warum: 'Der Pool fehlt. `nachtpreis(2, WAHR)` läuft am frühen Ausstieg vorbei bis `GIB ZURÜCK preis + 200`.' },
        { t: '1150', warum: 'Hier hat auch das Haus ohne Pool 200 Euro bekommen. Bei `FALSCH` endet die Funktion schon in Zeile 8, Zeile 10 läuft nicht mehr.' },
        { t: '450', warum: 'Das ist nur der erste Aufruf. Beide Aufrufe liefern einen Wert, und `+` rechnet sie zusammen.' }
      ],
      erklaerung: 'Ein Aufruf steht für seinen Rückgabewert. Rechne jeden Aufruf einzeln aus, mit seinen eigenen Argumenten, und setze das Ergebnis an seine Stelle.'
    }
  });

  /* ---------- Von Pseudocode zu Java und Python: die Zimmerliste ----------
   * Eine Villa, ihre Zimmer als Liste mit Index. Ein Zettel rechts zeigt die aktuelle Zeile in Java und Python. */
  const UEB = {
    1: ['public class Zimmerliste {', 'keine Klasse nötig'],
    2: ['new ArrayList<>(List.of(…))', '["Salon", …]'],
    3: ['zimmer.get(0)', 'zimmer[0]'],
    4: ['zimmer.get(zimmer.size() - 1)', 'zimmer[len(zimmer) - 1]'],
    5: ['zimmer.add("Dachterrasse");', 'zimmer.append("Dachterrasse")'],
    6: ['int nummer = 1;', 'nummer = 1'],
    7: ['for (String z : zimmer) {', 'for z in zimmer:'],
    8: ['println(nummer + " " + z);', 'print(nummer, z)'],
    9: ['nummer = nummer + 1;', 'nummer = nummer + 1'],
    10: ['}', 'Ende der Einrückung'],
    11: ['zimmer.size() + " Zimmer"', 'len(zimmer), "Zimmer"'],
    12: ['}', '–']
  };
  // Villa links, Zimmer als Liste daneben; hl = Index, der gerade gelesen wird, leer = Platz hinter dem Ende
  function listenVilla(liste, hl, opt) {
    const o = opt || {};
    const raeume = (liste || []).map((n, k) => ({ id: 'z' + n, name: '[' + k + '] ' + n, hl: k === hl }));
    if (o.leer !== undefined) raeume.push({ id: 'leer', name: '[' + o.leer + '] gibt es nicht', leer: true });
    return { id: 'v', x: 290, s: 0.85, name: 'Ocean Drive 1', farbe: '#ff3df0', zimmer: Math.min(8, raeume.length * 2), schild: o.schild || [], blase: o.blase || '', raeume };
  }
  const LETZTES = [{ hl: 4, blase: 'Dachterrasse' }, { leer: 5, blase: 'IndexError' }, { hl: 0, blase: 'Salon' }, { blase: 'AttributeError' }];
  const LETZTES_ZEILE = ['print(zimmer[-1])', 'print(zimmer[len(zimmer)])', 'print(zimmer[0])', 'print(zimmer.get(len(zimmer) - 1))'];
  const FUENF = ['Salon', 'Küche', 'Pool-Lounge', 'Gästezimmer', 'Dachterrasse'];
  SW.szene({
    welt: 'villa', thema: 'pseudo-sprachen',
    titel: 'Die Zimmerliste in drei Sprachen',
    kurz: 'Die Villa führt ihre Zimmer als **Liste**: Index, Länge, Anhängen und ein Rundgang mit `FÜR JEDES`. Der Zettel rechts übersetzt jede Zeile nach Java und Python. Java nimmt für wachsende Listen eine `ArrayList` und fragt mit `get` und `size`, Python schreibt es fast wie Pseudocode.',
    pseudo: [
      'ALGORITHMUS Zimmerliste',
      'zimmer <- ["Salon", "Küche", "Pool-Lounge", "Gästezimmer"]',
      'AUSGABE "Erstes Zimmer:", zimmer[0]',
      'AUSGABE "Letztes Zimmer:", zimmer[LÄNGE(zimmer) - 1]',
      'ANHÄNGEN(zimmer, "Dachterrasse")',
      'nummer <- 1',
      'FÜR JEDES z IN zimmer',
      '  AUSGABE nummer, z',
      '  nummer <- nummer + 1',
      'ENDE FÜR',
      'AUSGABE LÄNGE(zimmer), "Zimmer"',
      'ENDE'
    ].join('\n'),
    faelle: [
      { name: 'vier Zimmer' },
      { name: 'nur ein Zimmer', ersetze: [['"Salon", "Küche", "Pool-Lounge", "Gästezimmer"', '"Salon"']] }
    ],
    languages: {
      java: [
        'import java.util.ArrayList;',
        'import java.util.List;',
        '',
        'public class Zimmerliste {  @1',
        '    public static void main(String[] args) {',
        '        List<String> zimmer = new ArrayList<>(List.of("Salon", "Küche", "Pool-Lounge", "Gästezimmer"));  @2',
        '        System.out.println("Erstes Zimmer: " + zimmer.get(0));  @3',
        '        System.out.println("Letztes Zimmer: " + zimmer.get(zimmer.size() - 1));  @4',
        '        zimmer.add("Dachterrasse");  @5',
        '        int nummer = 1;  @6',
        '        for (String z : zimmer) {  @7',
        '            System.out.println(nummer + " " + z);  @8',
        '            nummer = nummer + 1;  @9',
        '        }  @10',
        '        System.out.println(zimmer.size() + " Zimmer");  @11',
        '    }',
        '}  @12'
      ],
      python: [
        'zimmer = ["Salon", "Küche", "Pool-Lounge", "Gästezimmer"]  @2',
        'print("Erstes Zimmer:", zimmer[0])  @3',
        'print("Letztes Zimmer:", zimmer[len(zimmer) - 1])  @4',
        'zimmer.append("Dachterrasse")  @5',
        'nummer = 1  @6',
        'for z in zimmer:  @7',
        '    print(nummer, z)  @8',
        '    nummer = nummer + 1  @9',
        'print(len(zimmer), "Zimmer")  @11'
      ]
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) {
        const o = LETZTES[x.wahl];
        return { villen: [listenVilla(FUENF, o.hl, { leer: o.leer, blase: o.blase })], karten: [{ id: 'py', x: 540, y: 70, w: 400, kopf: 'DEINE AUSWAHL', titel: 'PYTHON', zeilen: [LETZTES_ZEILE[x.wahl]], fuss: 'Ergebnis: ' + o.blase }], warn: '', ok: '' };
      }
      const line = ev ? ev.line + 1 : 0, liste = Array.isArray(v.zimmer) ? v.zimmer : null, n = liste ? liste.length : 0;
      const vorbei = line === 7 && /beendet|fertig|durch/.test(ev.msg || ''); // Schleifenende: kein Zimmer mehr in der Hand
      const hl = line === 3 ? 0 : line === 4 ? n - 1 : typeof v.z === 'string' && !vorbei && (line === 8 || line === 9 || line === 7) ? liste.indexOf(v.z) : -1;
      const aus = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n') : [], letzte = aus.length && (line === 3 || line === 4 || line === 8 || line === 11) ? aus[aus.length - 1] : '';
      const u = UEB[line];
      const z = {
        villen: [listenVilla(liste, hl, { blase: letzte.length > 30 ? letzte.slice(0, 29) + '…' : letzte, schild: liste ? ['zimmer: Liste mit ' + n + ' Einträgen'] : [] })],
        karten: u ? [{ id: 'ueb', x: 540, y: 70, w: 400, kopf: 'ZEILE ' + line + ' ÜBERSETZT', titel: 'JAVA UND PYTHON', zeilen: ['Java:   ' + u[0], 'Python: ' + u[1]] }] : [],
        warn: '', ok: ''
      };
      if (ev && ev.end) z.ok = 'RUNDGANG FERTIG: ' + n + ' ZIMMER';
      return z;
    },
    hud(v, ev, x) {
      if (x && x.wahl !== undefined) return [['Zimmer', '5'], ['Letzter Index', '4']];
      const n = Array.isArray(v.zimmer) ? v.zimmer.length : null;
      return [['LÄNGE(zimmer)', n === null ? '–' : String(n)], ['letzter Index', n === null ? '–' : String(n - 1)], ['z', v.z !== undefined ? '"' + v.z + '"' : '–']];
    },
    metapher: 'Die Liste ist das **Zimmerverzeichnis am Eingang**: Jedes Zimmer hat eine Platznummer, das erste die 0. Pseudocode, Java und Python lesen dasselbe Verzeichnis, nur mit anderer Handschrift.',
    beruf: 'Listen sind in jeder Prüfung dabei. Merke dir die Übersetzungen: `l[i]` bleibt in Python `l[i]`, in einer Java-`ArrayList` wird es `l.get(i)`. `LÄNGE(l)` heißt `len(l)` bzw. `l.size()`, beim festen Java-Array `l.length`. `ANHÄNGEN` wird `append` bzw. `add`, `FÜR JEDES` wird `for z in l` bzw. `for (String z : l)`.',
    notizen: {
      1: { bild: 'Das Zimmerverzeichnis wird aufgeschlagen.' },
      2: { bild: 'Vier Zimmer, Platz 0 bis 3.', beruf: 'Java kennt **Arrays** mit fester Länge (`String[]`) und **Listen**, die wachsen können (`ArrayList`). Weil gleich ein Zimmer dazukommt, braucht es hier die Liste. Python hat nur die wachsende Liste.' },
      3: { bild: 'Platz 0: das erste Zimmer.', beruf: 'Der Index beginnt in allen drei Sprachen bei 0. Java liest aus einer Liste mit `get(0)`, eckige Klammern gibt es dort nur beim Array.' },
      4: { bild: 'Das letzte Zimmer steht auf Platz Länge minus 1.', beruf: 'Bei 4 Einträgen ist der letzte Index 3. Java: `zimmer.get(zimmer.size() - 1)`, Python: `zimmer[len(zimmer) - 1]` oder kurz `zimmer[-1]`.' },
      5: { bild: 'Ein Zimmer kommt dazu, hinten an die Liste.', beruf: '`ANHÄNGEN` heißt in Java `add`, in Python `append`. Ein Java-Array könnte das nicht, seine Länge steht beim Anlegen fest.' },
      7: { bild: 'Der Rundgang: jedes Zimmer genau einmal, der Reihe nach.', beruf: '`FÜR JEDES z IN zimmer`: Java `for (String z : zimmer)` mit Typ, Python `for z in zimmer:`. Den Index braucht man dabei nicht.' },
      8: { bild: 'Das Zimmer bekommt eine Nummer für das Schild.', beruf: 'Java hängt Zahl und Text mit `+` zusammen und braucht das Leerzeichen selbst. Python trennt mit Komma.' },
      11: { bild: 'Am Ende zählt die Liste fünf Zimmer.', beruf: '`LÄNGE` liefert immer den aktuellen Stand, nach dem Anhängen also 5.' },
      12: { bild: 'Rundgang beendet. Alle drei Sprachen haben dieselben Zeilen ausgegeben.' }
    },
    aufgaben: [
      {
        titel: 'Java lesen: Wo ist die Pool-Lounge?',
        text: 'Die Hausverwaltung sucht in Java nach dem Platz der Pool-Lounge (siehe oben). Übertrage den Schleifenkopf und die Bedingung in Pseudocode. Achtung: `get`, `size` und `equals` sind Java, in Pseudocode heißt es `zimmer[i]`, `LÄNGE(zimmer)` und `=`. Geprüft wird mit drei Zimmerlisten, eine davon ohne Pool-Lounge.',
        material: { lang: 'java', titel: 'So steht es in Java', code: [
          'List<String> zimmer = new ArrayList<>(List.of("Salon", "Küche", "Pool-Lounge"));',
          'int platz = -1;',
          'for (int i = 0; i < zimmer.size(); i++) {',
          '    if (zimmer.get(i).equals("Pool-Lounge")) {',
          '        platz = i;',
          '    }',
          '}',
          'System.out.println("Pool-Lounge auf Platz " + platz);'
        ] },
        geruest: 'zimmer <- ["Salon", "Küche", "Pool-Lounge"]\nplatz <- -1\nFÜR i VON 0 BIS ...\n  WENN ... DANN\n    platz <- i\n  ENDE WENN\nENDE FÜR\nAUSGABE "Pool-Lounge auf Platz", platz',
        vorschlaege: [
          ['LÄNGE(zimmer) - 1', 'LÄNGE(zimmer)', 'zimmer.size() - 1'],
          ['zimmer[i] = "Pool-Lounge"', 'zimmer[i] == "Pool-Lounge"', 'zimmer.get(i).equals("Pool-Lounge")']
        ],
        faelle: [
          { name: 'Pool-Lounge auf Platz 2', aus: 'Pool-Lounge auf Platz 2' },
          { name: 'Pool-Lounge vorn', ersetze: [['"Salon", "Küche", "Pool-Lounge"', '"Pool-Lounge", "Salon"']], aus: 'Pool-Lounge auf Platz 0' },
          { name: 'ohne Pool-Lounge', ersetze: [['"Salon", "Küche", "Pool-Lounge"', '"Salon", "Küche"']], aus: 'Pool-Lounge auf Platz -1' }
        ],
        nicht: [
          [/\.size\(|\.get\(|\.equals\(/, 'Syntaxfehler: `size()`, `get()` und `equals()` sind Java-Methoden. In Pseudocode heißt es `LÄNGE(zimmer)`, `zimmer[i]` und `=`.'],
          [/==/, 'Syntaxfehler: `==` ist Java. In Pseudocode vergleicht ein einfaches `=`, auch bei Texten.']
        ],
        loesung: 'zimmer <- ["Salon", "Küche", "Pool-Lounge"]\nplatz <- -1\nFÜR i VON 0 BIS LÄNGE(zimmer) - 1\n  WENN zimmer[i] = "Pool-Lounge" DANN\n    platz <- i\n  ENDE WENN\nENDE FÜR\nAUSGABE "Pool-Lounge auf Platz", platz',
        java: [
          'import java.util.ArrayList;',
          'import java.util.List;',
          '',
          'public class PoolLounge {',
          '    public static void main(String[] args) {',
          '        List<String> zimmer = new ArrayList<>(List.of("Salon", "Küche", "Pool-Lounge"));',
          '        int platz = -1;',
          '        for (int i = 0; i < zimmer.size(); i++) {',
          '            if (zimmer.get(i).equals("Pool-Lounge")) {',
          '                platz = i;',
          '            }',
          '        }',
          '        System.out.println("Pool-Lounge auf Platz " + platz);',
          '    }',
          '}'
        ],
        python: [
          'zimmer = ["Salon", "Küche", "Pool-Lounge"]',
          'platz = -1',
          'for i in range(len(zimmer)):',
          '    if zimmer[i] == "Pool-Lounge":',
          '        platz = i',
          'print("Pool-Lounge auf Platz", platz)'
        ],
        bild(v, ev, i, all, x) {
          const liste = Array.isArray(v.zimmer) ? v.zimmer : null, k = typeof v.i === 'number' ? v.i : -1, n = liste ? liste.length : 0;
          const leer = ev && ev.error && k >= n && liste ? k : undefined;
          const z = { villen: [listenVilla(liste, k < n ? k : -1, { leer, schild: liste ? ['platz = ' + (v.platz !== undefined ? v.platz : '–')] : [] })], karten: [], warn: '', ok: '' };
          if (ev && ev.error) z.warn = leer !== undefined ? 'PLATZ ' + leer + ' GIBT ES NICHT' : 'FEHLER IN ZEILE ' + (ev.line + 1);
          else if (ev && ev.end && x && x.fall && x.fall.aus !== undefined) { if ((ev.out || '').trim() === x.fall.aus) z.ok = 'RICHTIG ÜBERSETZT'; else z.warn = 'AUSGABE WEICHT AB'; }
          return z;
        },
        hud(v) { return [['i', v.i !== undefined ? String(v.i) : '–'], ['platz', v.platz !== undefined ? String(v.platz) : '–'], ['LÄNGE(zimmer)', Array.isArray(v.zimmer) ? String(v.zimmer.length) : '–']]; },
        tipp: 'Java zählt mit `i < zimmer.size()`, also bis **vor** die Länge. Pseudocode schließt die Grenze hinter `BIS` ein. Bei drei Zimmern ist der letzte Platz die 2.',
        erklaerung: '`FÜR i VON 0 BIS LÄNGE(zimmer) - 1`: Javas `i < zimmer.size()` hört vor der Länge auf, Pseudocode-`BIS` schließt die Grenze ein, darum das `- 1`. Ohne läuft die Schleife einen Platz zu weit und bricht ab. `zimmer[i] = "Pool-Lounge"` vergleicht in Pseudocode auch Texte mit einfachem `=`. Java braucht dafür `equals`, weil `==` dort nur prüft, ob es dasselbe Objekt ist.'
      },
      {
        titel: 'Python lesen: Das Türschild',
        text: 'Für das Türschild wird aus jedem Zimmer der **Anfangsbuchstabe** genommen, vorher kommt das Heimkino dazu. Der Code liegt in Python vor (siehe oben). Übertrage das Anhängen und die Länge in Pseudocode. Geprüft wird mit zwei Zimmerlisten.',
        material: { lang: 'python', titel: 'So steht es in Python', code: [
          'zimmer = ["Salon", "Küche"]',
          'zimmer.append("Kino")',
          'schild = ""',
          'for z in zimmer:',
          '    schild = schild + z[0]',
          'print(schild, len(zimmer))'
        ] },
        geruest: 'zimmer <- ["Salon", "Küche"]\n...\nschild <- ""\nFÜR JEDES z IN zimmer\n  schild <- schild + z[0]\nENDE FÜR\nAUSGABE schild, ...',
        vorschlaege: [
          ['ANHÄNGEN(zimmer, "Kino")', 'zimmer.append("Kino")', 'zimmer <- "Kino"'],
          ['LÄNGE(zimmer)', 'len(zimmer)', 'LÄNGE(z)']
        ],
        faelle: [
          { name: 'Salon und Küche', aus: 'SKK 3' },
          { name: 'nur die Bar', ersetze: [['"Salon", "Küche"', '"Bar"']], aus: 'BK 2' }
        ],
        nicht: [
          [/\.append\(/, 'Syntaxfehler: `append` ist Python. In Pseudocode heißt es `ANHÄNGEN(liste, wert)`.'],
          [/\blen\(/, 'Syntaxfehler: `len` ist Python. In Pseudocode heißt es `LÄNGE(liste)`.']
        ],
        loesung: 'zimmer <- ["Salon", "Küche"]\nANHÄNGEN(zimmer, "Kino")\nschild <- ""\nFÜR JEDES z IN zimmer\n  schild <- schild + z[0]\nENDE FÜR\nAUSGABE schild, LÄNGE(zimmer)',
        java: [
          'import java.util.ArrayList;',
          'import java.util.List;',
          '',
          'public class Tuerschild {',
          '    public static void main(String[] args) {',
          '        List<String> zimmer = new ArrayList<>(List.of("Salon", "Küche"));',
          '        zimmer.add("Kino");',
          '        String schild = "";',
          '        for (String z : zimmer) {',
          '            schild = schild + z.charAt(0);',
          '        }',
          '        System.out.println(schild + " " + zimmer.size());',
          '    }',
          '}'
        ],
        python: [
          'zimmer = ["Salon", "Küche"]',
          'zimmer.append("Kino")',
          'schild = ""',
          'for z in zimmer:',
          '    schild = schild + z[0]',
          'print(schild, len(zimmer))'
        ],
        bild(v, ev, i, all, x) {
          const liste = Array.isArray(v.zimmer) ? v.zimmer : typeof v.zimmer === 'string' ? [v.zimmer] : null;
          const hl = liste && typeof v.z === 'string' ? liste.indexOf(v.z) : -1;
          const z = { villen: [listenVilla(liste, hl, { blase: typeof v.schild === 'string' && v.schild ? 'Schild: ' + v.schild : '', schild: liste ? ['zimmer: ' + liste.length + ' Einträge'] : [] })], karten: [], warn: '', ok: '' };
          if (ev && ev.error) z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1);
          else if (ev && ev.end && x && x.fall && x.fall.aus !== undefined) { if ((ev.out || '').trim() === x.fall.aus) z.ok = 'RICHTIG ÜBERSETZT'; else z.warn = 'AUSGABE WEICHT AB'; }
          return z;
        },
        hud(v) { return [['schild', v.schild !== undefined ? '"' + v.schild + '"' : '–'], ['z', v.z !== undefined ? '"' + v.z + '"' : '–']]; },
        tipp: 'Python schreibt Listenbefehle als Methode mit Punkt (`zimmer.append(…)`), Pseudocode als eigenes Wort mit der Liste in Klammern. Und gezählt werden die Zimmer, nicht die Buchstaben eines Zimmers.',
        erklaerung: '`ANHÄNGEN(zimmer, "Kino")` ist `zimmer.append("Kino")`, in Java `zimmer.add("Kino")`. `zimmer <- "Kino"` würde die ganze Liste durch einen einzelnen Text ersetzen. `LÄNGE(zimmer)` ist `len(zimmer)` bzw. `zimmer.size()`. `LÄNGE(z)` zählt nur die Buchstaben des letzten Zimmers.'
      }
    ],
    falle: 'Java hat für dieselbe Idee zwei Werkzeuge: Ein **Array** (`String[]`) liest man mit `a[i]` und `a.length`, eine **ArrayList** mit `l.get(i)` und `l.size()`. Wer sie mischt, bekommt einen Übersetzungsfehler. Und `l.length()` mit Klammern gibt es nur bei Texten.',
    challenge: {
      typ: 'wahl',
      frage: 'Nach dem Anhängen hat die Liste fünf Zimmer. Welche Python-Zeile gibt das **letzte** Zimmer aus? Beim Auswählen zeigt die Bühne, worauf die Zeile zugreift.',
      optionen: [
        { t: '`print(zimmer[-1])`', ok: true, warum: 'Python zählt negative Indizes von hinten: `-1` ist das letzte Element, egal wie lang die Liste ist. Ausführlich wäre `zimmer[len(zimmer) - 1]`.' },
        { t: '`print(zimmer[len(zimmer)])`', warum: 'Bei fünf Zimmern ist der letzte Index 4. Platz 5 gibt es nicht, Python meldet einen `IndexError`.' },
        { t: '`print(zimmer[0])`', warum: 'Das ist das **erste** Zimmer, der Salon.' },
        { t: '`print(zimmer.get(len(zimmer) - 1))`', warum: '`get` gibt es bei Java-Listen, nicht in Python. Python meldet einen `AttributeError`.' }
      ],
      erklaerung: 'In Pseudocode und Java ist das letzte Element immer `Länge - 1`. Python erlaubt zusätzlich die Kurzform `[-1]`. In der Prüfung ist die ausführliche Form mit der Länge die sichere Wahl.'
    }
  });

  /* ---------- Kapselung und {static}: Alarmanlage und Anwesen-Zähler ----------
   * Bild aus dem echten Ablauf (objektBild), dazu: private Werte, die geheim bleiben, als „(privat)“, und das Klassenattribut
   * als ein einziges Neonschild für alle Villen. */
  const statikWert = (ev, cls, n) => (ev && ev.statik && ev.statik[cls] && ev.statik[cls][n] !== undefined ? ev.statik[cls][n] : undefined);
  function kapselBild(v, ev, i, all, x, opt) {
    const o = opt || {}, z = objektBild(v, ev, i, all, x, { plan: o.plan, gut: o.gut });
    z.villen.forEach((vi) => { vi.schild = vi.schild.map((l) => { const k = l.split(' = ')[0]; return (o.geheim || []).includes(k) ? k + ' = (privat)' : l; }); });
    const n = statikWert(ev, 'Villa', 'anzahl');
    if (n !== undefined) z.zaehler = { text: 'Villa.anzahl = ' + n, x: 640, y: 64 };
    if (o.hl && z.bauplan && ev) { const h = o.hl[ev.line + 1]; z.bauplan.hl = h === undefined ? -1 : h; }
    return z;
  }
  const PLAN_KAPSEL = { name: 'Villa', static: ['anzahl: int = 0'], attribute: ['- adresse: String', '- alarmCode: String'], methoden: ['+ Villa(adresse, code)', '+ entsperren(eingabe): String'] };
  const HL_KAPSEL = { 2: 0, 3: 1, 4: 2, 5: 3, 6: 1, 7: 2, 8: 0, 10: 4, 11: 4, 12: 4, 14: 4 };
  // Vorschau der Challenge: was im Zähler stünde, je nach Antwort
  const DREI = [['a', 'Ocean Drive 1', '#ff3df0'], ['b', 'Palm Avenue 12', '#3df0ff'], ['c', 'Bayshore 3', '#ffe66b']];
  function zaehlerVorschau(w) {
    const proVilla = w === 1 ? [1, 1, 1] : w === 2 ? [1, 2, 3] : null;
    return {
      bauplan: Object.assign({ sichtbar: 1, hl: -1 }, PLAN_KAPSEL),
      villen: DREI.map(([id, adr, farbe], k) => ({ id, x: 400 + k * 200, s: 0.62, name: id + ' : Villa', farbe, zimmer: 4, zeiger: [id], schild: ['"' + adr + '"'].concat(proVilla ? ['eigener Zähler: ' + proVilla[k]] : []) })),
      zaehler: proVilla ? null : { text: 'Villa.anzahl = ' + (w === 0 ? 3 : 2), x: 640, y: 64 }, warn: '', ok: ''
    };
  }
  SW.szene({
    welt: 'villa', thema: 'oop-kapselung',
    titel: 'Alarmanlage und Anwesen-Zähler',
    kurz: 'Jede Villa hat einen **privaten** Alarmcode: Von außen kommt niemand heran, man kann nur an der Tür klingeln, also eine öffentliche Methode aufrufen. Und über dem Anwesen hängt **ein** Neonschild, das alle gebauten Villen zählt: ein Klassenattribut, `{static}`.',
    pseudo: [
      'KLASSE Villa',
      '  STATISCH anzahl <- 0',
      '  - adresse: String',
      '  - alarmCode: String',
      '  KONSTRUKTOR Villa(adresse: String, code: String)',
      '    DIESES.adresse <- adresse',
      '    alarmCode <- code',
      '    Villa.anzahl <- Villa.anzahl + 1',
      '  ENDE KONSTRUKTOR',
      '  + METHODE entsperren(eingabe: String): String',
      '    WENN eingabe = alarmCode DANN',
      '      GIB ZURÜCK "Tür offen"',
      '    ENDE WENN',
      '    GIB ZURÜCK "Alarm!"',
      '  ENDE METHODE',
      'ENDE KLASSE',
      'a <- NEU Villa("Ocean Drive 1", "4711")',
      'b <- NEU Villa("Palm Avenue 12", "0815")',
      'AUSGABE a.entsperren("1234")',
      'AUSGABE a.entsperren("4711")',
      'AUSGABE "Villen im Anwesen:", Villa.anzahl'
    ].join('\n'),
    languages: {
      java: [
        'class Villa {  @1',
        '    static int anzahl = 0; // Klassenattribut: einmal für alle Villen  @2',
        '    private String adresse;  @3',
        '    private String alarmCode;  @4',
        '',
        '    Villa(String adresse, String code) {  @5',
        '        this.adresse = adresse;  @6',
        '        this.alarmCode = code;  @7',
        '        Villa.anzahl = Villa.anzahl + 1;  @8',
        '    }  @9',
        '',
        '    String entsperren(String eingabe) {  @10',
        '        if (eingabe.equals(alarmCode)) {  @11',
        '            return "Tür offen";  @12',
        '        }  @13',
        '        return "Alarm!";  @14',
        '    }  @15',
        '}  @16',
        '',
        'public class Anwesen {',
        '    public static void main(String[] args) {',
        '        Villa a = new Villa("Ocean Drive 1", "4711");  @17',
        '        Villa b = new Villa("Palm Avenue 12", "0815");  @18',
        '        System.out.println(a.entsperren("1234"));  @19',
        '        System.out.println(a.entsperren("4711"));  @20',
        '        System.out.println("Villen im Anwesen: " + Villa.anzahl);  @21',
        '    }',
        '}'
      ],
      python: [
        'class Villa:  @1',
        '    anzahl = 0  # Klassenattribut: einmal für alle Villen  @2',
        '',
        '    def __init__(self, adresse, code):  @5',
        '        self._adresse = adresse  @3,6',
        '        self._alarm_code = code  # _ heißt: nur für die Klasse selbst  @4,7',
        '        Villa.anzahl = Villa.anzahl + 1  @8',
        '',
        '    def entsperren(self, eingabe):  @10',
        '        if eingabe == self._alarm_code:  @11',
        '            return "Tür offen"  @12',
        '        return "Alarm!"  @14',
        '',
        '',
        'a = Villa("Ocean Drive 1", "4711")  @17',
        'b = Villa("Palm Avenue 12", "0815")  @18',
        'print(a.entsperren("1234"))  @19',
        'print(a.entsperren("4711"))  @20',
        'print("Villen im Anwesen:", Villa.anzahl)  @21'
      ]
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return zaehlerVorschau(x.wahl);
      return kapselBild(v, ev, i, all, x, { plan: PLAN_KAPSEL, hl: HL_KAPSEL, geheim: ['alarmCode'] });
    },
    hud(v, ev, x) {
      if (x && x.wahl !== undefined) return [['Villen', '3'], ['Zähler', x.wahl === 1 || x.wahl === 2 ? 'einer je Villa' : 'einer für alle']];
      const n = statikWert(ev, 'Villa', 'anzahl');
      return [['Villa.anzahl', n === undefined ? '–' : String(n)]].concat(objektHud(v, ev).slice(0, 1));
    },
    metapher: 'Der **Alarmcode** steckt im Tresor der Villa (`-`, privat). Von außen gibt es nur die Klingel mit Zahlenfeld, die öffentliche Methode `entsperren`. Sie prüft jede Eingabe, darum kann niemand die Anlage umgehen. Das **Neonschild** über dem Anwesen gehört keiner einzelnen Villa: Es gibt es genau einmal, und jede neue Villa zählt dort eins hoch.',
    beruf: '**Kapselung** (Geheimnisprinzip): Daten sind privat, von außen geht es nur über die **Schnittstelle**, die öffentlichen Methoden. So gilt eine Regel an genau einer Stelle. **Klassenattribute** (`{static}`, im UML unterstrichen) gibt es einmal pro Klasse, **Instanzattribute** einmal pro Objekt.',
    notizen: {
      1: { bild: 'Der Bauplan wird beschrieben: die Klasse Villa.' },
      2: { bild: 'Das Neonschild über dem Anwesen: Es gibt es nur einmal.', beruf: '`STATISCH` bzw. `{static}`: Das Attribut gehört der **Klasse**, nicht dem Objekt. Im UML-Kasten steht es **unterstrichen**. Java `static int anzahl`, Python ein Attribut direkt in der Klasse.' },
      3: { bild: 'Jede Villa wird eine eigene Adresse haben.', beruf: '`-` heißt **private**: nur Methoden der eigenen Klasse dürfen lesen und schreiben.' },
      4: { bild: 'Der Alarmcode: im Tresor, von außen unsichtbar.', beruf: 'Ein Geheimnis gehört immer in ein privates Attribut. Java prüft `private` schon beim Übersetzen. Python kennt kein echtes `private`, der Unterstrich `_alarm_code` ist eine feste Abmachung: Finger weg von außen.' },
      5: { bild: 'Der Bautrupp richtet eine neue Villa ein.', beruf: 'Der **Konstruktor** darf private Attribute setzen, er gehört ja zur Klasse.' },
      7: { bild: 'Der Code kommt in den Tresor.' },
      8: { bild: 'Das Neonschild zählt eins hoch, für das ganze Anwesen.', beruf: 'Alle Objekte teilen sich dieses eine Attribut. Darum schreibt man es mit dem Klassennamen: `Villa.anzahl`.' },
      10: { bild: 'Jemand klingelt und tippt einen Code.', beruf: '`+ entsperren(...)` ist die **Schnittstelle** nach außen. Sie liest den privaten Code, verrät ihn aber nicht: Zurück kommt nur „Tür offen“ oder „Alarm!“.' },
      11: { bild: 'Die Anlage vergleicht die Eingabe mit dem Code im Tresor.', beruf: 'Texte vergleicht Java mit `equals`, Python und Pseudocode mit `==` bzw. `=`.' },
      14: { bild: 'Falscher Code: Alarm.' },
      17: { bild: 'Die erste Villa entsteht, das Schild zeigt 1.' },
      18: { bild: 'Zweite Villa, das Schild zeigt 2. Es ist dasselbe Schild.' },
      19: { bild: 'Falscher Code an Villa a.' },
      20: { bild: 'Richtiger Code: Die Tür geht auf.' },
      21: { bild: 'Das Anwesen zählt zwei Villen.', beruf: 'Ein Klassenattribut liest man ohne Objekt, über den Klassennamen. Typische Anwendung: Zähler, gemeinsame Einstellungen, Konstanten wie `MAX_VERSUCHE`.' }
    },
    aufgaben: [
      {
        titel: 'Der Setter mit Türsteher',
        text: 'Von außen darf niemand direkt in `zimmer` schreiben, das Attribut ist privat. Stattdessen gibt es den **Setter** `setzeZimmer(n)`, und der arbeitet wie ein **Türsteher**: Nur sinnvolle Werte kommen hinein, alles andere wird abgewiesen. Eine Villa braucht mindestens ein Zimmer. Ergänze Prüfung und Zuweisung. Geprüft wird mit -3, 12 und 0 Zimmern.',
        geruest: 'KLASSE Villa\n  - adresse: String\n  - zimmer: int\n  KONSTRUKTOR Villa(adresse: String, zimmer: int)\n    DIESES.adresse <- adresse\n    DIESES.zimmer <- zimmer\n  ENDE KONSTRUKTOR\n  + METHODE setzeZimmer(n: int)\n    WENN ... DANN\n      ...\n    SONST\n      AUSGABE "Abgelehnt:", n, "Zimmer"\n    ENDE WENN\n  ENDE METHODE\n  + METHODE beschreibung(): String\n    GIB ZURÜCK adresse + " mit " + zimmer + " Zimmern"\n  ENDE METHODE\nENDE KLASSE\na <- NEU Villa("Ocean Drive 1", 8)\na.setzeZimmer(-3)\nAUSGABE a.beschreibung()',
        vorschlaege: [
          ['n > 0', 'n >= 0', 'zimmer > 0'],
          ['zimmer <- n', 'n <- zimmer', 'zimmer <- zimmer + n']
        ],
        faelle: [
          { name: '-3 Zimmer', aus: 'Abgelehnt: -3 Zimmer\nOcean Drive 1 mit 8 Zimmern' },
          { name: '12 Zimmer', ersetze: [['(-3)', '(12)']], aus: 'Ocean Drive 1 mit 12 Zimmern' },
          { name: '0 Zimmer', ersetze: [['(-3)', '(0)']], aus: 'Abgelehnt: 0 Zimmer\nOcean Drive 1 mit 8 Zimmern' }
        ],
        loesung: 'KLASSE Villa\n  - adresse: String\n  - zimmer: int\n  KONSTRUKTOR Villa(adresse: String, zimmer: int)\n    DIESES.adresse <- adresse\n    DIESES.zimmer <- zimmer\n  ENDE KONSTRUKTOR\n  + METHODE setzeZimmer(n: int)\n    WENN n > 0 DANN\n      zimmer <- n\n    SONST\n      AUSGABE "Abgelehnt:", n, "Zimmer"\n    ENDE WENN\n  ENDE METHODE\n  + METHODE beschreibung(): String\n    GIB ZURÜCK adresse + " mit " + zimmer + " Zimmern"\n  ENDE METHODE\nENDE KLASSE\na <- NEU Villa("Ocean Drive 1", 8)\na.setzeZimmer(-3)\nAUSGABE a.beschreibung()',
        java: [
          'class Villa {',
          '    private String adresse;',
          '    private int zimmer;',
          '',
          '    Villa(String adresse, int zimmer) {',
          '        this.adresse = adresse;',
          '        this.zimmer = zimmer;',
          '    }',
          '',
          '    void setzeZimmer(int n) {',
          '        if (n > 0) {',
          '            zimmer = n;',
          '        } else {',
          '            System.out.println("Abgelehnt: " + n + " Zimmer");',
          '        }',
          '    }',
          '',
          '    String beschreibung() {',
          '        return adresse + " mit " + zimmer + " Zimmern";',
          '    }',
          '}',
          '',
          'public class Tuersteher {',
          '    public static void main(String[] args) {',
          '        Villa a = new Villa("Ocean Drive 1", 8);',
          '        a.setzeZimmer(-3);',
          '        System.out.println(a.beschreibung());',
          '    }',
          '}'
        ],
        python: [
          'class Villa:',
          '    def __init__(self, adresse, zimmer):',
          '        self._adresse = adresse',
          '        self._zimmer = zimmer',
          '',
          '    def setze_zimmer(self, n):',
          '        if n > 0:',
          '            self._zimmer = n',
          '        else:',
          '            print("Abgelehnt:", n, "Zimmer")',
          '',
          '    def beschreibung(self):',
          '        return f"{self._adresse} mit {self._zimmer} Zimmern"',
          '',
          '',
          'a = Villa("Ocean Drive 1", 8)',
          'a.setze_zimmer(-3)',
          'print(a.beschreibung())'
        ],
        bild(v, ev, i, all, x) { return kapselBild(v, ev, i, all, x, { plan: { name: 'Villa', attribute: ['- adresse: String', '- zimmer: int'], methoden: ['+ setzeZimmer(n: int)', '+ beschreibung(): String'] }, gut: 'NUR GÜLTIGE WERTE KOMMEN HINEIN' }); },
        hud(v) { const a = v.a && v.a.f; return [['Zimmer von a', a ? String(a.zimmer) : '–']]; },
        tipp: 'Der Türsteher prüft, was **hereinkommen** will, also den Parameter `n`, nicht den alten Wert. Und bei `<-` ändert sich immer das, was links steht.',
        erklaerung: '`WENN n > 0 DANN zimmer <- n`: Der Setter prüft den neuen Wert, bevor er ihn einträgt. 0 Zimmer weist er ab, `>=` würde sie durchlassen. `zimmer > 0` prüft den alten Wert, der ist immer gültig, also käme auch -3 durch. `n <- zimmer` überschreibt nur den Parameter, `zimmer + n` baut an, statt die Zahl zu setzen. Genau das ist der Gewinn der Kapselung: Weil `zimmer` privat ist, gibt es keinen Weg an dieser Prüfung vorbei.'
      },
      {
        titel: 'Ein Schild für alle',
        text: 'Über dem Anwesen soll **ein** Neonschild zählen, wie viele Villen gebaut wurden. Jede Villa zählt beim Bauen eins hoch. Ergänze die Deklaration des Zählers so, dass es ihn nur **einmal für die ganze Klasse** gibt, und lies ihn am Ende über den Klassennamen aus.',
        geruest: 'KLASSE Villa\n  ...\n  - adresse: String\n  KONSTRUKTOR Villa(adresse: String)\n    DIESES.adresse <- adresse\n    anzahl <- anzahl + 1\n  ENDE KONSTRUKTOR\nENDE KLASSE\na <- NEU Villa("Ocean Drive 1")\nb <- NEU Villa("Palm Avenue 12")\nc <- NEU Villa("Bayshore 3")\nAUSGABE "Villen im Anwesen:", ...',
        vorschlaege: [
          ['STATISCH anzahl <- 0', '- anzahl: int <- 0', '+ anzahl: int <- 0'],
          ['Villa.anzahl', 'anzahl', 'Villa.adresse']
        ],
        faelle: [{ name: null, aus: 'Villen im Anwesen: 3' }],
        loesung: 'KLASSE Villa\n  STATISCH anzahl <- 0\n  - adresse: String\n  KONSTRUKTOR Villa(adresse: String)\n    DIESES.adresse <- adresse\n    anzahl <- anzahl + 1\n  ENDE KONSTRUKTOR\nENDE KLASSE\na <- NEU Villa("Ocean Drive 1")\nb <- NEU Villa("Palm Avenue 12")\nc <- NEU Villa("Bayshore 3")\nAUSGABE "Villen im Anwesen:", Villa.anzahl',
        java: [
          'class Villa {',
          '    static int anzahl = 0;',
          '    private String adresse;',
          '',
          '    Villa(String adresse) {',
          '        this.adresse = adresse;',
          '        anzahl = anzahl + 1;',
          '    }',
          '}',
          '',
          'public class Zaehler {',
          '    public static void main(String[] args) {',
          '        Villa a = new Villa("Ocean Drive 1");',
          '        Villa b = new Villa("Palm Avenue 12");',
          '        Villa c = new Villa("Bayshore 3");',
          '        System.out.println("Villen im Anwesen: " + Villa.anzahl);',
          '    }',
          '}'
        ],
        python: [
          'class Villa:',
          '    anzahl = 0',
          '',
          '    def __init__(self, adresse):',
          '        self._adresse = adresse',
          '        Villa.anzahl = Villa.anzahl + 1',
          '',
          '',
          'a = Villa("Ocean Drive 1")',
          'b = Villa("Palm Avenue 12")',
          'c = Villa("Bayshore 3")',
          'print("Villen im Anwesen:", Villa.anzahl)'
        ],
        bild(v, ev, i, all, x) { return kapselBild(v, ev, i, all, x, { plan: { name: 'Villa', static: ['anzahl: int = 0'], attribute: ['- adresse: String'], methoden: ['+ Villa(adresse)'] }, gut: 'EIN SCHILD, DREI VILLEN' }); },
        hud(v, ev) { const n = statikWert(ev, 'Villa', 'anzahl'); return [['Villa.anzahl', n === undefined ? '–' : String(n)]].concat(objektHud(v, ev).slice(0, 1)); },
        tipp: 'Ein Attribut mit `-` oder `+` bekommt **jede** Villa für sich. Schau auf die Schilder unter den Villen: Zählt da jede nur sich selbst?',
        erklaerung: '`STATISCH anzahl <- 0` legt den Zähler **einmal für die Klasse** an, alle Villen schreiben in dasselbe Fach. Als Instanzattribut (`- anzahl` oder `+ anzahl`) hätte jede Villa ihren eigenen Zähler, und jeder stünde nach dem Bauen auf 1. `Villa.anzahl` liest das Klassenattribut über den Klassennamen. `anzahl` allein gibt es außerhalb der Klasse nicht, und `adresse` ist kein Klassenattribut.'
      }
    ],
    falle: 'Ein Zähler als normales Attribut zählt nicht: Jede Villa bekommt ihr eigenes Fach und zählt nur sich selbst bis 1. Was für alle Objekte gemeinsam gilt, gehört als `{static}` in die Klasse. Im UML ist es **unterstrichen**.',
    challenge: {
      typ: 'wahl',
      frage: 'Nach dem Beispiel kommt `c <- NEU Villa("Bayshore 3", "2222")` dazu. Was gilt danach für den Zähler? Beim Auswählen zeigt die Bühne das Anwesen so, wie die Antwort es behauptet.',
      optionen: [
        { t: '`Villa.anzahl` ist 3, und es gibt nur diesen einen Zähler', ok: true, warum: 'Der Konstruktor von `c` erhöht das Klassenattribut von 2 auf 3. Alle drei Villen sehen dasselbe Fach.' },
        { t: 'Jede Villa hat ihren eigenen Zähler, und jeder steht auf 1', warum: 'So wäre es bei einem Instanzattribut. `STATISCH` macht daraus ein Klassenattribut, das es nur einmal gibt.' },
        { t: '`a` hat 1 gespeichert, `b` 2 und `c` 3', warum: 'Ein Klassenattribut wird nicht in die Objekte kopiert. Es gibt ein Fach, das alle lesen.' },
        { t: '`Villa.anzahl` bleibt 2, weil `c` noch keine Methode aufgerufen hat', warum: 'Gezählt wird im Konstruktor, und der läuft bei `NEU` sofort.' }
      ],
      erklaerung: 'Instanzattribut: ein Fach pro Objekt. Klassenattribut `{static}`: ein Fach pro Klasse, im UML unterstrichen, in Java `static`, in Python direkt in der Klasse.'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
