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
    // opt.villen: weitere Klassen, die als Villa gezeichnet werden (Unterklassen), opt.typ: Bauart je Klasse, opt.ohne: nicht zeichnen
    const istVilla = (a) => a.obj === 'Villa' || (o.villen || []).includes(a.obj), ohne = o.ohne || [];
    const villaIds = Object.values(alle).filter(istVilla).map((a) => a.id);
    const teil = {}; // Zimmer-Objekte, die in einer Liste einer Villa stecken
    for (const id of villaIds) { const vo = jetzt[id]; if (vo && vo.f) for (const w of Object.values(vo.f)) if (Array.isArray(w)) w.filter(istObj).forEach((z) => { teil[z.id] = id; }); }
    const personIds = Object.values(alle).filter((a) => !istVilla(a) && a.obj !== 'Zimmer' && !ohne.includes(a.obj)).map((a) => a.id);
    const schildVon = (vo) => (vo && vo.f ? Object.entries(vo.f).map(([k, w]) => k + ' = ' + wertText(w)) : []);
    // Platz planen: erst volle Schilder, sonst kleiner, sonst nur Namen
    const links = o.plan ? 56 + (o.plan.breite || 262) : 40, rechts = 930;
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
      const name = vo && vo.zeiger.length ? vo.zeiger[0] + ' : ' + alle[id].obj : alle[id].obj + '#' + id;
      let blase = '';
      if (ev && ev.rueck && ev.rueck.von && ev.rueck.von.id === id && !ev.rueck.ctor && typeof ev.rueck.wert === 'string') blase = kurzText(ev.rueck.wert, 34);
      else if (ev && ev.ruf && ev.ruf.an && ev.ruf.an.id === id) blase = ev.ruf.ctor ? 'wird gebaut …' : ev.ruf.methode + '()';
      z.villen.push({
        id: 'o' + id, x: xs[id], s, name, typ: (o.typ || {})[alle[id].obj], schild: nurName ? [] : schildVon(vo), farbe: FARBEN[k % FARBEN.length],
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
      // Vorschau: zeigt, was die Antwort behauptet, ohne Banner (es würde die Lösung verraten)
      if (o) z.overlay = { uml: o.uml };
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

  /* ---------- Vererbung: Die Strandvilla ist eine Villa ----------
   * Bauplan mit Ober- und Unterklasse (Vererbungspfeil), Objekte der Unterklasse stehen als Strandhaus da.
   * Die Markierung wandert zwischen beiden Kästen: geerbtes info() oben, überschriebenes reinigung() unten. */
  const PLAN_ERB = {
    name: 'Villa', breite: 280, attribute: ['# adresse: String', '# zimmer: int'], methoden: ['+ Villa(adresse, zimmer)', '+ reinigung(): int', '+ info(): String'],
    unter: { name: 'StrandVilla', attribute: [], methoden: ['+ StrandVilla(adresse, zimmer)', '+ reinigung(): int'] }
  };
  // Zeile im Pseudocode (1-basiert) -> [Zeile im Kasten Villa, Zeile im Kasten StrandVilla]
  const HL_ERB = { 2: [0], 3: [1], 4: [2], 5: [0], 6: [1], 8: [3], 9: [3], 11: [4], 12: [4], 16: [-1, 0], 17: [2, 0], 19: [-1, 1], 20: [-1, 1] };
  function erbBild(v, ev, i, all, x, opt) {
    const o = opt || {}, plan = JSON.parse(JSON.stringify(o.plan));
    const z = objektBild(v, ev, i, all, x, { plan, gut: o.gut, villen: o.villen, typ: o.typ, ohne: o.ohne });
    if (z.bauplan) {
      const h = o.hl && ev ? o.hl[ev.line + 1] : null;
      z.bauplan.hl = h ? h[0] : -1;
      if (z.bauplan.unter) z.bauplan.unter.hl = h && h[1] !== undefined ? h[1] : -1;
    }
    return z;
  }
  // Vorschau der Challenge: der Kasten StrandVilla so, wie die Antwort ihn füllt
  const KASTEN_ERB = [
    { attribute: [], methoden: ['+ StrandVilla(adresse, zimmer)', '+ reinigung(): int'] },
    { attribute: ['# adresse: String', '# zimmer: int'], methoden: ['+ StrandVilla(adresse, zimmer)', '+ reinigung(): int', '+ info(): String'] },
    { attribute: [], methoden: ['+ reinigung(): int'] },
    { attribute: [], methoden: [] }
  ];
  function kastenVorschau(w) {
    const k = KASTEN_ERB[w] || KASTEN_ERB[0];
    return {
      bauplan: Object.assign({ sichtbar: 1, hl: -1 }, PLAN_ERB, { unter: { name: 'StrandVilla', attribute: k.attribute, methoden: k.methoden, hl: -1 } }),
      villen: [
        { id: 'o1', x: 450, s: 0.8, name: 'a : Villa', farbe: '#ff3df0', zimmer: 4, zeiger: ['a'], schild: ['adresse = "Ocean Drive 1"', 'zimmer = 4'] },
        { id: 'o2', x: 700, s: 0.8, name: 'b : StrandVilla', typ: 'strandhaus', farbe: '#3df0ff', zimmer: 4, zeiger: ['b'], schild: ['adresse = "Bayshore 3"', 'zimmer = 4'] }
      ],
      warn: '', ok: ''
    };
  }
  SW.szene({
    welt: 'villa', thema: 'oop-vererbung',
    titel: 'Die Strandvilla ist eine Villa',
    kurz: 'Am Strand entsteht eine neue Bauart. Statt den Bauplan der Villa abzuschreiben, **erbt** die Strandvilla ihn: Adresse, Zimmer und `info()` übernimmt sie, nur die Reinigung macht sie anders, denn am Strand kommt Sand dazu. Der Test vor jedem Erben: Eine Strandvilla **ist eine** Villa.',
    pseudo: [
      'KLASSE Villa',
      '  # adresse: String',
      '  # zimmer: int',
      '  KONSTRUKTOR Villa(adresse: String, zimmer: int)',
      '    DIESES.adresse <- adresse',
      '    DIESES.zimmer <- zimmer',
      '  ENDE KONSTRUKTOR',
      '  + METHODE reinigung(): int',
      '    GIB ZURÜCK zimmer * 40',
      '  ENDE METHODE',
      '  + METHODE info(): String',
      '    GIB ZURÜCK adresse + ": Reinigung " + reinigung() + " Euro"',
      '  ENDE METHODE',
      'ENDE KLASSE',
      'KLASSE StrandVilla ERBT VON Villa',
      '  KONSTRUKTOR StrandVilla(adresse: String, zimmer: int)',
      '    OBERKLASSE(adresse, zimmer)',
      '  ENDE KONSTRUKTOR',
      '  + METHODE reinigung(): int',
      '    GIB ZURÜCK zimmer * 40 + 60',
      '  ENDE METHODE',
      'ENDE KLASSE',
      'a <- NEU Villa("Ocean Drive 1", 4)',
      'b <- NEU StrandVilla("Bayshore 3", 4)',
      'AUSGABE a.info()',
      'AUSGABE b.info()'
    ].join('\n'),
    faelle: [
      { name: 'Strandvilla mit 4 Zimmern' },
      { name: 'Strandvilla mit 8 Zimmern', ersetze: [['"Bayshore 3", 4', '"Bayshore 3", 8']] }
    ],
    languages: {
      java: [
        'class Villa {  @1',
        '    protected String adresse; // # im UML = protected  @2',
        '    protected int zimmer;  @3',
        '',
        '    Villa(String adresse, int zimmer) {  @4',
        '        this.adresse = adresse;  @5',
        '        this.zimmer = zimmer;  @6',
        '    }  @7',
        '',
        '    int reinigung() {  @8',
        '        return zimmer * 40;  @9',
        '    }  @10',
        '',
        '    String info() {  @11',
        '        return adresse + ": Reinigung " + reinigung() + " Euro";  @12',
        '    }  @13',
        '}  @14',
        '',
        'class StrandVilla extends Villa { // extends = Pfeil im UML  @15',
        '    StrandVilla(String adresse, int zimmer) {  @16',
        '        super(adresse, zimmer);  @17',
        '    }  @18',
        '',
        '    @Override',
        '    int reinigung() {  @19',
        '        return zimmer * 40 + 60;  @20',
        '    }  @21',
        '}  @22',
        '',
        'public class Strand {',
        '    public static void main(String[] args) {',
        '        Villa a = new Villa("Ocean Drive 1", 4);  @23',
        '        StrandVilla b = new StrandVilla("Bayshore 3", 4);  @24',
        '        System.out.println(a.info());  @25',
        '        System.out.println(b.info());  @26',
        '    }',
        '}'
      ],
      python: [
        'class Villa:  @1',
        '    def __init__(self, adresse, zimmer):  @4',
        '        self._adresse = adresse  # _ heißt: nur für die Klasse und ihre Erben  @2,5',
        '        self._zimmer = zimmer  @3,6',
        '',
        '    def reinigung(self):  @8',
        '        return self._zimmer * 40  @9',
        '',
        '    def info(self):  @11',
        '        return f"{self._adresse}: Reinigung {self.reinigung()} Euro"  @12',
        '',
        '',
        'class StrandVilla(Villa):  # Oberklasse in Klammern  @15',
        '    def __init__(self, adresse, zimmer):  @16',
        '        super().__init__(adresse, zimmer)  @17',
        '',
        '    def reinigung(self):  # überschreibt reinigung() der Villa  @19',
        '        return self._zimmer * 40 + 60  @20',
        '',
        '',
        'a = Villa("Ocean Drive 1", 4)  @23',
        'b = StrandVilla("Bayshore 3", 4)  @24',
        'print(a.info())  @25',
        'print(b.info())  @26'
      ]
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return kastenVorschau(x.wahl);
      return erbBild(v, ev, i, all, x, { plan: PLAN_ERB, hl: HL_ERB, villen: ['StrandVilla'], typ: { StrandVilla: 'strandhaus' } });
    },
    hud(v, ev, x) {
      if (x && x.wahl !== undefined) { const k = KASTEN_ERB[x.wahl] || KASTEN_ERB[0]; return [['Kasten StrandVilla', (k.attribute.length + k.methoden.length) + ' Zeilen']]; }
      const auf = ev ? ev.scopes.slice(1).map((s) => s.name).filter((n) => / *\.reinigung\(/.test(n)).pop() : null;
      return objektHud(v, ev).slice(0, 1).concat([['reinigung() von', auf ? auf.split('.')[0].replace(/#\d+$/, '') : '–']]);
    },
    metapher: 'Der Architekt zeichnet die **Villa** einmal. Für die **Strandvilla** legt er nur ein Zusatzblatt dazu: „wie Villa, aber die Reinigung kostet 60 Euro mehr, wegen Sand“. Alles andere gilt weiter. Das Zusatzblatt zeigt mit einem Pfeil auf den Hauptplan, denn jede Strandvilla ist eine Villa, aber nicht jede Villa steht am Strand.',
    beruf: '**Vererbung** modelliert „ist-ein“: Die **Unterklasse** übernimmt Attribute und Methoden der **Oberklasse** und ergänzt oder **überschreibt** nur, was anders ist. Im UML zeigt eine durchgezogene Linie mit **hohler Dreiecksspitze** von der Unter- zur Oberklasse. Konstruktoren werden nicht vererbt: Die Unterklasse ruft den der Oberklasse auf (`OBERKLASSE(…)`, Java `super(…)`).',
    notizen: {
      1: { bild: 'Der Hauptplan: die Klasse Villa.' },
      2: { bild: 'Die Adresse, mit `#` geschützt.', beruf: '`#` heißt **protected**: von außen gesperrt, aber die eigenen Unterklassen dürfen zugreifen. Java `protected`, Python schreibt dafür `_adresse`.' },
      4: { bild: 'Der Bautrupp für jede Villa.' },
      8: { bild: 'Reinigung einer Villa: 40 Euro pro Zimmer.' },
      11: { bild: '`info()` fragt nach der Reinigung und baut einen Satz daraus.' },
      15: { bild: 'Das Zusatzblatt: StrandVilla, mit Pfeil zum Hauptplan.', beruf: '`ERBT VON` ist der Vererbungspfeil im UML, in Java `extends`, in Python die Oberklasse in Klammern. Vorher immer der Test: Ist eine StrandVilla eine Villa? Ja, also passt Vererbung.' },
      16: { bild: 'Die Strandvilla bekommt einen eigenen Konstruktor.', beruf: '**Konstruktoren werden nicht vererbt.** Darum steht `+ StrandVilla(adresse, zimmer)` im UML-Kasten der Unterklasse, obwohl die Villa schon einen hat.' },
      17: { bild: 'Der Villa-Bautrupp baut den geerbten Teil: Adresse und Zimmer.', beruf: '`OBERKLASSE(…)` bzw. `super(…)` ruft den Konstruktor der Oberklasse. So setzt eine Stelle die gemeinsamen Attribute, nicht zwei.' },
      19: { bild: 'Nur das steht neu auf dem Zusatzblatt: eine eigene Reinigung.', beruf: '**Überschreiben**: gleicher Name, gleiche Parameter, neuer Inhalt. Java markiert das mit `@Override`. Im UML steht die Methode deshalb in der Unterklasse noch einmal, `info()` dagegen nicht.' },
      20: { bild: 'Strand: 40 Euro pro Zimmer plus 60 Euro für den Sand.' },
      23: { bild: 'Eine normale Villa am Ocean Drive.' },
      24: { bild: 'Eine Strandvilla an der Bayshore. Erst baut die Villa ihren Teil, dann ist die Strandvilla fertig.' },
      25: { bild: '`info()` der Villa fragt `reinigung()` der Villa: 160 Euro.' },
      26: { bild: 'Die Strandvilla hat kein eigenes `info()`, sie nutzt das geerbte. Aber `reinigung()` kommt aus ihrem Zusatzblatt: 220 Euro.', beruf: 'Welche Methode läuft, entscheidet das **Objekt**, nicht die Stelle im Code. Auch das geerbte `info()` landet bei der überschriebenen `reinigung()`. Mehr dazu bei der Polymorphie.' }
    },
    aufgaben: [
      {
        titel: 'Der Konstruktor der Unterklasse',
        text: 'Die Strandvilla bekommt zusätzlich einen **Bootssteg** mit seiner Länge in Metern. Adresse und Zimmer setzt der Bautrupp der Villa, um den Steg kümmert sich die Strandvilla selbst. Ergänze die beiden Zeilen im Konstruktor. Geprüft wird mit einem 25-Meter-Steg und einem 40-Meter-Steg.',
        geruest: 'KLASSE Villa\n  # adresse: String\n  # zimmer: int\n  KONSTRUKTOR Villa(adresse: String, zimmer: int)\n    DIESES.adresse <- adresse\n    DIESES.zimmer <- zimmer\n  ENDE KONSTRUKTOR\nENDE KLASSE\nKLASSE StrandVilla ERBT VON Villa\n  - steg: int\n  KONSTRUKTOR StrandVilla(adresse: String, zimmer: int, steg: int)\n    ...\n    ...\n  ENDE KONSTRUKTOR\n  + METHODE info(): String\n    GIB ZURÜCK adresse + ", " + zimmer + " Zimmer, Steg " + steg + " m"\n  ENDE METHODE\nENDE KLASSE\nb <- NEU StrandVilla("Bayshore 3", 4, 25)\nAUSGABE b.info()',
        vorschlaege: [
          ['OBERKLASSE(adresse, zimmer)', 'NEU Villa(adresse, zimmer)', 'OBERKLASSE(zimmer, adresse)'],
          ['DIESES.steg <- steg', 'steg <- steg', 'DIESES.zimmer <- steg']
        ],
        faelle: [
          { name: 'Steg 25 m', aus: 'Bayshore 3, 4 Zimmer, Steg 25 m' },
          { name: 'Steg 40 m', ersetze: [['4, 25', '6, 40']], aus: 'Bayshore 3, 6 Zimmer, Steg 40 m' }
        ],
        loesung: 'KLASSE Villa\n  # adresse: String\n  # zimmer: int\n  KONSTRUKTOR Villa(adresse: String, zimmer: int)\n    DIESES.adresse <- adresse\n    DIESES.zimmer <- zimmer\n  ENDE KONSTRUKTOR\nENDE KLASSE\nKLASSE StrandVilla ERBT VON Villa\n  - steg: int\n  KONSTRUKTOR StrandVilla(adresse: String, zimmer: int, steg: int)\n    OBERKLASSE(adresse, zimmer)\n    DIESES.steg <- steg\n  ENDE KONSTRUKTOR\n  + METHODE info(): String\n    GIB ZURÜCK adresse + ", " + zimmer + " Zimmer, Steg " + steg + " m"\n  ENDE METHODE\nENDE KLASSE\nb <- NEU StrandVilla("Bayshore 3", 4, 25)\nAUSGABE b.info()',
        java: [
          'class Villa {',
          '    protected String adresse;',
          '    protected int zimmer;',
          '',
          '    Villa(String adresse, int zimmer) {',
          '        this.adresse = adresse;',
          '        this.zimmer = zimmer;',
          '    }',
          '}',
          '',
          'class StrandVilla extends Villa {',
          '    private int steg;',
          '',
          '    StrandVilla(String adresse, int zimmer, int steg) {',
          '        super(adresse, zimmer); // muss in Java die erste Zeile sein',
          '        this.steg = steg;',
          '    }',
          '',
          '    String info() {',
          '        return adresse + ", " + zimmer + " Zimmer, Steg " + steg + " m";',
          '    }',
          '}',
          '',
          'public class Bootssteg {',
          '    public static void main(String[] args) {',
          '        StrandVilla b = new StrandVilla("Bayshore 3", 4, 25);',
          '        System.out.println(b.info());',
          '    }',
          '}'
        ],
        python: [
          'class Villa:',
          '    def __init__(self, adresse, zimmer):',
          '        self._adresse = adresse',
          '        self._zimmer = zimmer',
          '',
          '',
          'class StrandVilla(Villa):',
          '    def __init__(self, adresse, zimmer, steg):',
          '        super().__init__(adresse, zimmer)',
          '        self._steg = steg',
          '',
          '    def info(self):',
          '        return f"{self._adresse}, {self._zimmer} Zimmer, Steg {self._steg} m"',
          '',
          '',
          'b = StrandVilla("Bayshore 3", 4, 25)',
          'print(b.info())'
        ],
        bild(v, ev, i, all, x) {
          return erbBild(v, ev, i, all, x, {
            plan: { name: 'Villa', breite: 316, attribute: ['# adresse: String', '# zimmer: int'], methoden: ['+ Villa(adresse, zimmer)'], unter: { name: 'StrandVilla', attribute: ['- steg: int'], methoden: ['+ StrandVilla(adresse, zimmer, steg)', '+ info(): String'] } },
            hl: { 2: [0], 3: [1], 4: [2], 5: [0], 6: [1], 10: [-1, 0], 11: [-1, 1], 12: [2, 1], 13: [-1, 0], 15: [-1, 2], 16: [-1, 2] },
            villen: ['StrandVilla'], typ: { StrandVilla: 'strandhaus' }, gut: 'STRANDVILLA MIT STEG STEHT'
          });
        },
        hud(v) { const b = v.b && v.b.f; return [['steg von b', b && b.steg !== undefined && b.steg !== null ? b.steg + ' m' : '–'], ['zimmer von b', b && b.zimmer !== undefined && b.zimmer !== null ? String(b.zimmer) : '–']]; },
        tipp: 'Der geerbte Teil wird vom Konstruktor der **Oberklasse** gebaut, in derselben Reihenfolge wie dort die Parameter stehen. Den eigenen Teil schreibt die Strandvilla in **ihr** Attribut, also mit `DIESES.`.',
        erklaerung: '`OBERKLASSE(adresse, zimmer)` lässt den Villa-Konstruktor Adresse und Zimmer **dieses** Objekts setzen. `NEU Villa(…)` baut dagegen eine zweite, fremde Villa, die sofort wieder verschwindet; die Strandvilla selbst bliebe ohne Adresse. `OBERKLASSE(zimmer, adresse)` vertauscht die Werte. `DIESES.steg <- steg` schreibt den Parameter ins Attribut. `steg <- steg` weist den Parameter sich selbst zu, das Attribut bleibt leer, und `DIESES.zimmer <- steg` überschreibt die Zimmerzahl mit der Steglänge.'
      },
      {
        titel: 'Ist ein oder hat ein?',
        text: 'Die PoolVilla hat einen großen Pool mit eigener Reinigung (5 Euro pro Meter Länge). Ergänze die Kopfzeile der Klasse und die Methode, die in der PoolVilla die Reinigung **überschreibt**: Zimmer wie bei jeder Villa, plus der Pool. Vorher der Test: Was **ist** die PoolVilla, und was **hat** sie?',
        geruest: 'KLASSE Pool\n  - laenge: int\n  KONSTRUKTOR Pool(laenge: int)\n    DIESES.laenge <- laenge\n  ENDE KONSTRUKTOR\n  + METHODE reinigung(): int\n    GIB ZURÜCK laenge * 5\n  ENDE METHODE\nENDE KLASSE\nKLASSE Villa\n  # adresse: String\n  # zimmer: int\n  KONSTRUKTOR Villa(adresse: String, zimmer: int)\n    DIESES.adresse <- adresse\n    DIESES.zimmer <- zimmer\n  ENDE KONSTRUKTOR\n  + METHODE reinigung(): int\n    GIB ZURÜCK zimmer * 40\n  ENDE METHODE\n  + METHODE info(): String\n    GIB ZURÜCK adresse + ": Reinigung " + reinigung() + " Euro"\n  ENDE METHODE\nENDE KLASSE\n...\n  - pool: Pool\n  KONSTRUKTOR PoolVilla(adresse: String, zimmer: int, laenge: int)\n    OBERKLASSE(adresse, zimmer)\n    pool <- NEU Pool(laenge)\n  ENDE KONSTRUKTOR\n  ...\n    GIB ZURÜCK zimmer * 40 + pool.reinigung()\n  ENDE METHODE\nENDE KLASSE\np <- NEU PoolVilla("Bayshore 3", 4, 12)\nAUSGABE p.info()',
        vorschlaege: [
          ['KLASSE PoolVilla ERBT VON Villa', 'KLASSE PoolVilla ERBT VON Pool', 'KLASSE PoolVilla'],
          ['+ METHODE reinigung(): int', '+ METHODE poolReinigung(): int', '+ METHODE info(): String']
        ],
        faelle: [
          { name: '4 Zimmer, Pool 12 m', aus: 'Bayshore 3: Reinigung 220 Euro' },
          { name: '6 Zimmer, Pool 20 m', ersetze: [['4, 12', '6, 20']], aus: 'Bayshore 3: Reinigung 340 Euro' }
        ],
        loesung: 'KLASSE Pool\n  - laenge: int\n  KONSTRUKTOR Pool(laenge: int)\n    DIESES.laenge <- laenge\n  ENDE KONSTRUKTOR\n  + METHODE reinigung(): int\n    GIB ZURÜCK laenge * 5\n  ENDE METHODE\nENDE KLASSE\nKLASSE Villa\n  # adresse: String\n  # zimmer: int\n  KONSTRUKTOR Villa(adresse: String, zimmer: int)\n    DIESES.adresse <- adresse\n    DIESES.zimmer <- zimmer\n  ENDE KONSTRUKTOR\n  + METHODE reinigung(): int\n    GIB ZURÜCK zimmer * 40\n  ENDE METHODE\n  + METHODE info(): String\n    GIB ZURÜCK adresse + ": Reinigung " + reinigung() + " Euro"\n  ENDE METHODE\nENDE KLASSE\nKLASSE PoolVilla ERBT VON Villa\n  - pool: Pool\n  KONSTRUKTOR PoolVilla(adresse: String, zimmer: int, laenge: int)\n    OBERKLASSE(adresse, zimmer)\n    pool <- NEU Pool(laenge)\n  ENDE KONSTRUKTOR\n  + METHODE reinigung(): int\n    GIB ZURÜCK zimmer * 40 + pool.reinigung()\n  ENDE METHODE\nENDE KLASSE\np <- NEU PoolVilla("Bayshore 3", 4, 12)\nAUSGABE p.info()',
        java: [
          'class Pool {',
          '    private int laenge;',
          '',
          '    Pool(int laenge) {',
          '        this.laenge = laenge;',
          '    }',
          '',
          '    int reinigung() {',
          '        return laenge * 5;',
          '    }',
          '}',
          '',
          'class Villa {',
          '    protected String adresse;',
          '    protected int zimmer;',
          '',
          '    Villa(String adresse, int zimmer) {',
          '        this.adresse = adresse;',
          '        this.zimmer = zimmer;',
          '    }',
          '',
          '    int reinigung() {',
          '        return zimmer * 40;',
          '    }',
          '',
          '    String info() {',
          '        return adresse + ": Reinigung " + reinigung() + " Euro";',
          '    }',
          '}',
          '',
          'class PoolVilla extends Villa { // ist eine Villa',
          '    private Pool pool;          // hat einen Pool',
          '',
          '    PoolVilla(String adresse, int zimmer, int laenge) {',
          '        super(adresse, zimmer);',
          '        pool = new Pool(laenge);',
          '    }',
          '',
          '    @Override',
          '    int reinigung() {',
          '        return zimmer * 40 + pool.reinigung();',
          '    }',
          '}',
          '',
          'public class PoolReinigung {',
          '    public static void main(String[] args) {',
          '        PoolVilla p = new PoolVilla("Bayshore 3", 4, 12);',
          '        System.out.println(p.info());',
          '    }',
          '}'
        ],
        python: [
          'class Pool:',
          '    def __init__(self, laenge):',
          '        self._laenge = laenge',
          '',
          '    def reinigung(self):',
          '        return self._laenge * 5',
          '',
          '',
          'class Villa:',
          '    def __init__(self, adresse, zimmer):',
          '        self._adresse = adresse',
          '        self._zimmer = zimmer',
          '',
          '    def reinigung(self):',
          '        return self._zimmer * 40',
          '',
          '    def info(self):',
          '        return f"{self._adresse}: Reinigung {self.reinigung()} Euro"',
          '',
          '',
          'class PoolVilla(Villa):  # ist eine Villa',
          '    def __init__(self, adresse, zimmer, laenge):',
          '        super().__init__(adresse, zimmer)',
          '        self._pool = Pool(laenge)  # hat einen Pool',
          '',
          '    def reinigung(self):',
          '        return self._zimmer * 40 + self._pool.reinigung()',
          '',
          '',
          'p = PoolVilla("Bayshore 3", 4, 12)',
          'print(p.info())'
        ],
        bild(v, ev, i, all, x) {
          return erbBild(v, ev, i, all, x, {
            plan: { name: 'Villa', breite: 316, attribute: ['# adresse: String', '# zimmer: int'], methoden: ['+ Villa(adresse, zimmer)', '+ reinigung(): int', '+ info(): String'], unter: { name: 'PoolVilla', attribute: ['- pool: Pool'], methoden: ['+ PoolVilla(adresse, zimmer, laenge)', '+ reinigung(): int'] } },
            hl: { 11: [0], 12: [1], 13: [2], 14: [0], 15: [1], 17: [3], 18: [3], 20: [4], 21: [4], 25: [-1, 0], 26: [-1, 1], 27: [2, 1], 28: [-1, 0], 30: [-1, 2], 31: [-1, 2] },
            villen: ['PoolVilla'], ohne: ['Pool'], gut: 'IST EINE VILLA, HAT EINEN POOL'
          });
        },
        hud(v, ev) {
          const p = v.p && v.p.f, pool = p && p.pool && p.pool.f;
          return [['zimmer von p', p && p.zimmer !== null && p.zimmer !== undefined ? String(p.zimmer) : '–'], ['Pool-Länge', pool ? pool.laenge + ' m' : '–']];
        },
        tipp: 'Lies die Kopfzeile laut: „Eine PoolVilla **ist ein** …“. Und eine Methode überschreibt nur, wenn sie **genau so heißt** wie die geerbte. `info()` fragt `reinigung()`, nicht irgendeine andere Methode.',
        erklaerung: '`KLASSE PoolVilla ERBT VON Villa`: Eine PoolVilla ist eine Villa, also erbt sie. Einen Pool **hat** sie nur, darum ist er ein Attribut (`- pool: Pool`), keine Oberklasse. Mit `ERBT VON Pool` ruft `OBERKLASSE(adresse, zimmer)` den Konstruktor des Pools mit zwei statt einem Wert auf, ohne `ERBT VON` gibt es gar keine Oberklasse. `+ METHODE reinigung(): int` überschreibt die geerbte Reinigung, und das geerbte `info()` landet dort. `poolReinigung()` wäre eine neue Methode, die niemand aufruft: Es blieben 160 Euro. Wer `info()` überschreibt, gibt nur noch die Zahl aus, der Satz fehlt.'
      }
    ],
    falle: 'Erbe nie nur, um Schreibarbeit zu sparen. Die PoolVilla braucht die `reinigung()` des Pools, trotzdem **ist** sie kein Pool. Stimmt „ist-ein“ nicht, ist es eine Beziehung („hat-ein“). Und der Pfeil zeigt immer von der Unterklasse **hinauf** zur Oberklasse, nie umgekehrt.',
    challenge: {
      typ: 'wahl',
      frage: 'Die StrandVilla aus dem Beispiel erbt alles von der Villa und überschreibt nur `reinigung()`. Was steht in ihrem UML-Kasten? Beim Auswählen zeigt der Bauplan den Kasten so, wie die Antwort ihn füllt.',
      optionen: [
        { t: 'Ihr Konstruktor und `reinigung()`, sonst nichts', ok: true, warum: 'Der Konstruktor wird nicht vererbt, also steht er da. `reinigung()` ist überschrieben, also steht sie da. Alles Geerbte und Unveränderte gilt über den Pfeil.' },
        { t: 'Alle Attribute und Methoden der Villa noch einmal, dazu ihr Konstruktor', warum: 'Geerbte Attribute und unveränderte Methoden wiederholt man nicht. Der Pfeil sagt schon, dass sie da sind.' },
        { t: 'Nur `reinigung()`, denn den Konstruktor erbt sie von der Villa', warum: 'Konstruktoren werden **nicht** vererbt. Die StrandVilla hat ihren eigenen, der `OBERKLASSE(…)` aufruft, und der gehört in ihren Kasten.' },
        { t: 'Gar nichts, alles steht schon im Kasten der Villa', warum: 'Die überschriebene `reinigung()` macht etwas anderes als die der Villa. Was neu oder anders ist, gehört in den Kasten der Unterklasse.' }
      ],
      erklaerung: 'Im Kasten der Unterklasse steht nur, was **neu** oder **überschrieben** ist, dazu immer ihr eigener Konstruktor. Geerbtes zeigt der Pfeil mit hohler Spitze.'
    }
  });

  /* ---------- Polymorphie und abstrakte Klasse: ein Angebot für jede Unterkunft ----------
   * Die Bühne zeigt die Objekte der konkreten Unterklassen, der UML-Kasten darunter die Hierarchie mit der abstrakten Oberklasse.
   * Die Variable u wandert in der Schleife von Haus zu Haus, und jedes Haus rechnet seinen Preis selbst. */
  const UNTERKUNFT_TYP = { Villa: 'villa', Strandhaus: 'strandhaus', Penthouse: 'penthouse', Gaestehaus: 'strandhaus' };
  const UNTERKUNFT_KLASSEN = Object.keys(UNTERKUNFT_TYP);
  const UML_POLY = 'klasse Unterkunft abstrakt\n  # name: String\n  + preis(naechte: int): int {abstract}\n  + angebot(naechte: int): String\nklasse Villa\n  + preis(naechte: int): int\nklasse Strandhaus\n  + preis(naechte: int): int\nklasse Penthouse\n  + preis(naechte: int): int\nVilla --|> Unterkunft\nStrandhaus --|> Unterkunft\nPenthouse --|> Unterkunft';
  function polyBild(v, ev, i, all, x, opt) {
    const o = opt || {};
    return objektBild(v, ev, i, all, x, { villen: UNTERKUNFT_KLASSEN, typ: UNTERKUNFT_TYP, uml: o.uml, gut: o.gut });
  }
  // Klasse des Objekts, an dem gerade preis() läuft (aus dem Namen des Aufrufs, z. B. „Strandhaus#2.preis(3)“)
  const preisVon = (ev) => { const n = ev ? ev.scopes.slice(1).map((s) => s.name || '').filter((s) => /\.preis\(/.test(s)).pop() : null; return n ? n.split('.')[0].replace(/#\d+$/, '') : '–'; };
  // Vorschau der Challenge: was nach NEU Unterkunft(...) auf dem Grundstück stünde, so wie die Antwort es behauptet
  const DREI_HAEUSER = [['o1', 'Villa', 'Ocean Drive 1', '#ff3df0'], ['o2', 'Strandhaus', 'Bayshore 3', '#3df0ff'], ['o3', 'Penthouse', 'Skyline 40', '#ffe66b']];
  function bausatzVorschau(w) {
    const villen = DREI_HAEUSER.map(([id, k, n, farbe], j) => ({ id, x: 140 + j * 215, s: 0.8, name: k + '#' + (j + 1), typ: UNTERKUNFT_TYP[k], farbe, zimmer: 4, schild: ['name = "' + n + '"'] }));
    const z = { villen, karten: [], warn: '', ok: '', overlay: { uml: UML_POLY } };
    const neu = { id: 'o4', x: 800, s: 0.8, farbe: '#7dff9a', zimmer: 4, zeiger: ['u'] };
    if (w === 0) z.karten.push({ id: 'k', x: 700, y: 150, w: 230, titel: 'NEU Unterkunft(…)', zeilen: ['Bausatz ohne preis()', 'kein Objekt'], hl: -1, fuss: 'Fehler schon vorher', farbe: '#ff3df0' });
    if (w === 1) villen.push(Object.assign(neu, { name: 'u : Unterkunft', schild: ['name = "Palm Avenue 12"'], blase: 'preis(3) = 0' }));
    if (w === 2) villen.push(Object.assign(neu, { name: 'u : Unterkunft', schild: ['name = "Palm Avenue 12"'], blase: 'preis(3)? Absturz' }));
    if (w === 3) villen.push(Object.assign(neu, { name: 'u : Villa', typ: 'villa', schild: ['name = "Palm Avenue 12"'] }));
    return z;
  }
  SW.szene({
    welt: 'villa', thema: 'oop-poly',
    titel: 'Ein Angebot für jede Unterkunft',
    kurz: 'Das Anwesen vermietet eine Villa, ein Strandhaus und ein Penthouse. Jede Unterkunft rechnet ihren Preis anders, aber die Schleife fragt alle gleich: `u.angebot(3)`. Die **Unterkunft** selbst ist nur ein **Bausatz**, dem ein Teil fehlt: der Preis. Bauen kann man erst, wenn eine Unterklasse ihn ausfüllt.',
    pseudo: [
      'ABSTRAKTE KLASSE Unterkunft',
      '  # name: String',
      '  + ABSTRAKTE METHODE preis(naechte: int): int',
      '  + METHODE angebot(naechte: int): String',
      '    GIB ZURÜCK name + ": " + preis(naechte) + " Euro"',
      '  ENDE METHODE',
      'ENDE KLASSE',
      'KLASSE Villa ERBT VON Unterkunft',
      '  + METHODE preis(naechte: int): int',
      '    GIB ZURÜCK naechte * 900',
      '  ENDE METHODE',
      'ENDE KLASSE',
      'KLASSE Strandhaus ERBT VON Unterkunft',
      '  + METHODE preis(naechte: int): int',
      '    GIB ZURÜCK naechte * 500 + 150',
      '  ENDE METHODE',
      'ENDE KLASSE',
      'KLASSE Penthouse ERBT VON Unterkunft',
      '  + METHODE preis(naechte: int): int',
      '    GIB ZURÜCK naechte * 1200',
      '  ENDE METHODE',
      'ENDE KLASSE',
      'anwesen <- [NEU Villa("Ocean Drive 1"), NEU Strandhaus("Bayshore 3"), NEU Penthouse("Skyline 40")]',
      'FÜR JEDES u IN anwesen',
      '  AUSGABE u.angebot(3)',
      'ENDE FÜR'
    ].join('\n'),
    faelle: [
      { name: '3 Nächte' },
      { name: '7 Nächte', ersetze: [['angebot(3)', 'angebot(7)']] }
    ],
    languages: {
      java: [
        'abstract class Unterkunft {  @1',
        '    protected String name;  @2',
        '',
        '    Unterkunft(String name) {',
        '        this.name = name;',
        '    }',
        '',
        '    abstract int preis(int naechte); // kein Rumpf  @3',
        '',
        '    String angebot(int naechte) {  @4',
        '        return name + ": " + preis(naechte) + " Euro";  @5',
        '    }  @6',
        '}  @7',
        '',
        'class Villa extends Unterkunft {  @8',
        '    Villa(String name) { super(name); }',
        '    int preis(int naechte) { return naechte * 900; }  @9,10',
        '}  @12',
        '',
        'class Strandhaus extends Unterkunft {  @13',
        '    Strandhaus(String name) { super(name); }',
        '    int preis(int naechte) { return naechte * 500 + 150; }  @14,15',
        '}  @17',
        '',
        'class Penthouse extends Unterkunft {  @18',
        '    Penthouse(String name) { super(name); }',
        '    int preis(int naechte) { return naechte * 1200; }  @19,20',
        '}  @22',
        '',
        'public class Vermietung {',
        '    public static void main(String[] args) {',
        '        Unterkunft[] anwesen = { new Villa("Ocean Drive 1"), new Strandhaus("Bayshore 3"), new Penthouse("Skyline 40") };  @23',
        '        for (Unterkunft u : anwesen) {  @24',
        '            System.out.println(u.angebot(3));  @25',
        '        }  @26',
        '    }',
        '}'
      ],
      python: [
        'from abc import ABC, abstractmethod',
        '',
        '',
        'class Unterkunft(ABC):  # ABC: abstrakte Klasse  @1',
        '    def __init__(self, name):',
        '        self._name = name  @2',
        '',
        '    @abstractmethod',
        '    def preis(self, naechte):  @3',
        '        pass',
        '',
        '    def angebot(self, naechte):  @4',
        '        return f"{self._name}: {self.preis(naechte)} Euro"  @5',
        '',
        '',
        'class Villa(Unterkunft):  @8',
        '    def preis(self, naechte):  @9',
        '        return naechte * 900  @10',
        '',
        '',
        'class Strandhaus(Unterkunft):  @13',
        '    def preis(self, naechte):  @14',
        '        return naechte * 500 + 150  @15',
        '',
        '',
        'class Penthouse(Unterkunft):  @18',
        '    def preis(self, naechte):  @19',
        '        return naechte * 1200  @20',
        '',
        '',
        'anwesen = [Villa("Ocean Drive 1"), Strandhaus("Bayshore 3"), Penthouse("Skyline 40")]  @23',
        'for u in anwesen:  @24',
        '    print(u.angebot(3))  @25'
      ]
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return bausatzVorschau(x.wahl);
      return polyBild(v, ev, i, all, x, { uml: UML_POLY });
    },
    hud(v, ev, x) {
      if (x && x.wahl !== undefined) return [['Deine Antwort', ['kein Objekt', 'Objekt, Preis 0', 'Objekt, später Absturz', 'eine Villa'][x.wahl] || '–']];
      const u = v.u && v.u.obj;
      return [['u ist ein(e)', u || '–'], ['preis() kommt von', preisVon(ev)]];
    },
    metapher: 'Die **Unterkunft** ist ein **Bausatz, dem ein Teil fehlt**: Name und Angebotsschild liegen bei, nur die Preistafel muss jede Bauart selbst beisteuern. Aus einem unvollständigen Bausatz baut niemand ein Haus. Der Vermieter geht dann von Tür zu Tür und fragt überall dasselbe: „Was kosten drei Nächte?“ Jedes Haus antwortet auf seine Art.',
    beruf: '**Polymorphie** heißt: derselbe Aufruf (`u.angebot(3)`), verschiedene Klassen, jede reagiert auf ihre Art. Das ersetzt WENN-Ketten wie „WENN Art = Villa … SONST WENN …“. Eine **abstrakte Klasse** (UML: Name kursiv oder `{abstract}`) teilt Attribute und fertigen Code, lässt aber einzelne **abstrakte Methoden** ohne Rumpf. Von ihr gibt es kein Objekt.',
    notizen: {
      1: { bild: 'Der Bausatz Unterkunft: Er wird nie selbst gebaut.', beruf: '`ABSTRAKTE KLASSE` ist in Java `abstract class`, in Python eine Klasse, die von `ABC` erbt. Im UML steht der Name **kursiv** oder mit `{abstract}`.' },
      3: { bild: 'Die Preistafel fehlt im Bausatz.', beruf: 'Eine **abstrakte Methode** hat nur den Kopf, keinen Rumpf. Jede konkrete Unterklasse **muss** sie ausfüllen, sonst meldet schon der Compiler einen Fehler.' },
      4: { bild: 'Das Angebotsschild ist fertig dabei und fragt nach dem Preis.', beruf: 'Fertiger Code in der abstrakten Klasse darf die abstrakte Methode aufrufen. Welche Version läuft, entscheidet zur Laufzeit das Objekt.' },
      8: { bild: 'Die Villa füllt die Preistafel aus: 900 Euro pro Nacht.' },
      13: { bild: 'Das Strandhaus: 500 Euro pro Nacht plus 150 Euro Endreinigung.' },
      18: { bild: 'Das Penthouse: 1200 Euro pro Nacht.' },
      23: { bild: 'Drei Häuser verschiedener Bauart in einer Liste.', beruf: 'Die Liste ist vom Typ der Oberklasse (Java `Unterkunft[]`). Jedes Element **ist eine** Unterkunft, darum passen alle hinein.' },
      24: { bild: 'Der Vermieter geht von Haus zu Haus, `u` zeigt auf das aktuelle.' },
      25: { bild: 'Dieselbe Frage an jedes Haus. Die Antwort kommt aus der Preistafel genau dieses Hauses.', beruf: 'Keine WENN-Kette: Kommt morgen ein Baumhaus dazu, entsteht eine neue Klasse, und an dieser Schleife ändert sich keine Zeile.' }
    },
    aufgaben: [
      {
        titel: 'Ein neues Haus, keine neue Zeile in der Schleife',
        text: 'Das Anwesen bekommt ein **Gästehaus** für 350 Euro pro Nacht. Die Schleife unten bleibt, wie sie ist. Ergänze die Kopfzeile der Klasse und den Kopf der Methode, die den Bausatz vervollständigt.',
        geruest: 'ABSTRAKTE KLASSE Unterkunft\n  # name: String\n  + ABSTRAKTE METHODE preis(naechte: int): int\n  + METHODE angebot(naechte: int): String\n    GIB ZURÜCK name + ": " + preis(naechte) + " Euro"\n  ENDE METHODE\nENDE KLASSE\nKLASSE Villa ERBT VON Unterkunft\n  + METHODE preis(naechte: int): int\n    GIB ZURÜCK naechte * 900\n  ENDE METHODE\nENDE KLASSE\n...\n  ...\n    GIB ZURÜCK naechte * 350\n  ENDE METHODE\nENDE KLASSE\nanwesen <- [NEU Villa("Ocean Drive 1"), NEU Gaestehaus("Palm Avenue 12")]\nFÜR JEDES u IN anwesen\n  AUSGABE u.angebot(3)\nENDE FÜR',
        vorschlaege: [
          ['KLASSE Gaestehaus ERBT VON Unterkunft', 'ABSTRAKTE KLASSE Gaestehaus ERBT VON Unterkunft', 'KLASSE Gaestehaus'],
          ['+ METHODE preis(naechte: int): int', '+ METHODE preis(): int', '+ METHODE angebot(naechte: int): String']
        ],
        faelle: [
          { name: '3 Nächte', aus: 'Ocean Drive 1: 2700 Euro\nPalm Avenue 12: 1050 Euro' },
          { name: '7 Nächte', ersetze: [['angebot(3)', 'angebot(7)']], aus: 'Ocean Drive 1: 6300 Euro\nPalm Avenue 12: 2450 Euro' }
        ],
        loesung: 'ABSTRAKTE KLASSE Unterkunft\n  # name: String\n  + ABSTRAKTE METHODE preis(naechte: int): int\n  + METHODE angebot(naechte: int): String\n    GIB ZURÜCK name + ": " + preis(naechte) + " Euro"\n  ENDE METHODE\nENDE KLASSE\nKLASSE Villa ERBT VON Unterkunft\n  + METHODE preis(naechte: int): int\n    GIB ZURÜCK naechte * 900\n  ENDE METHODE\nENDE KLASSE\nKLASSE Gaestehaus ERBT VON Unterkunft\n  + METHODE preis(naechte: int): int\n    GIB ZURÜCK naechte * 350\n  ENDE METHODE\nENDE KLASSE\nanwesen <- [NEU Villa("Ocean Drive 1"), NEU Gaestehaus("Palm Avenue 12")]\nFÜR JEDES u IN anwesen\n  AUSGABE u.angebot(3)\nENDE FÜR',
        java: [
          'abstract class Unterkunft {',
          '    protected String name;',
          '',
          '    Unterkunft(String name) {',
          '        this.name = name;',
          '    }',
          '',
          '    abstract int preis(int naechte);',
          '',
          '    String angebot(int naechte) {',
          '        return name + ": " + preis(naechte) + " Euro";',
          '    }',
          '}',
          '',
          'class Villa extends Unterkunft {',
          '    Villa(String name) { super(name); }',
          '    int preis(int naechte) { return naechte * 900; }',
          '}',
          '',
          'class Gaestehaus extends Unterkunft {',
          '    Gaestehaus(String name) { super(name); }',
          '    int preis(int naechte) { return naechte * 350; }',
          '}',
          '',
          'public class NeuesHaus {',
          '    public static void main(String[] args) {',
          '        Unterkunft[] anwesen = { new Villa("Ocean Drive 1"), new Gaestehaus("Palm Avenue 12") };',
          '        for (Unterkunft u : anwesen) {',
          '            System.out.println(u.angebot(3));',
          '        }',
          '    }',
          '}'
        ],
        python: [
          'from abc import ABC, abstractmethod',
          '',
          '',
          'class Unterkunft(ABC):',
          '    def __init__(self, name):',
          '        self._name = name',
          '',
          '    @abstractmethod',
          '    def preis(self, naechte):',
          '        pass',
          '',
          '    def angebot(self, naechte):',
          '        return f"{self._name}: {self.preis(naechte)} Euro"',
          '',
          '',
          'class Villa(Unterkunft):',
          '    def preis(self, naechte):',
          '        return naechte * 900',
          '',
          '',
          'class Gaestehaus(Unterkunft):',
          '    def preis(self, naechte):',
          '        return naechte * 350',
          '',
          '',
          'anwesen = [Villa("Ocean Drive 1"), Gaestehaus("Palm Avenue 12")]',
          'for u in anwesen:',
          '    print(u.angebot(3))'
        ],
        bild(v, ev, i, all, x) {
          return polyBild(v, ev, i, all, x, { uml: 'klasse Unterkunft abstrakt\n  # name: String\n  + preis(naechte: int): int {abstract}\n  + angebot(naechte: int): String\nklasse Villa\n  + preis(naechte: int): int\nklasse Gaestehaus\n  + preis(naechte: int): int\nVilla --|> Unterkunft\nGaestehaus --|> Unterkunft', gut: 'GÄSTEHAUS VERMIETET, SCHLEIFE UNVERÄNDERT' });
        },
        hud(v, ev) { const u = v.u && v.u.obj; return [['u ist ein(e)', u || '–'], ['preis() kommt von', preisVon(ev)]]; },
        tipp: 'Ein Gästehaus **ist eine** Unterkunft und soll gebaut werden können. Und eine Methode füllt die abstrakte nur aus, wenn **Name und Parameter** genau passen.',
        erklaerung: '`KLASSE Gaestehaus ERBT VON Unterkunft` macht das Gästehaus zu einer konkreten Unterkunft. Als `ABSTRAKTE KLASSE` wäre es selbst wieder ein Bausatz, `NEU Gaestehaus(…)` ginge nicht. Ohne `ERBT VON` erbt es nichts, weder `name` noch `angebot()`: Schon `NEU Gaestehaus("Palm Avenue 12")` findet kein Attribut für den Namen. `+ METHODE preis(naechte: int): int` füllt die abstrakte Methode aus. `preis()` ohne Parameter passt nicht zum Bausatz, und wer stattdessen `angebot()` schreibt, lässt den Preis leer: Das meldet der Interpreter wie ein Compiler, bevor überhaupt etwas läuft.'
      },
      {
        titel: 'Die Rechnung für die Gruppe',
        text: 'Eine Gruppe bucht zwei Nächte in der Villa am Ocean Drive und zwei Nächte im Penthouse Skyline 40. Ergänze die Buchungsliste und den Betrag, den jede Unterkunft zur Summe beiträgt. Gesucht ist der Gesamtpreis.',
        geruest: 'ABSTRAKTE KLASSE Unterkunft\n  # name: String\n  + ABSTRAKTE METHODE preis(naechte: int): int\nENDE KLASSE\nKLASSE Villa ERBT VON Unterkunft\n  + METHODE preis(naechte: int): int\n    GIB ZURÜCK naechte * 900\n  ENDE METHODE\nENDE KLASSE\nKLASSE Penthouse ERBT VON Unterkunft\n  + METHODE preis(naechte: int): int\n    GIB ZURÜCK naechte * 1200\n  ENDE METHODE\nENDE KLASSE\n...\ngesamt <- 0\nFÜR JEDES u IN buchung\n  gesamt <- gesamt + ...\nENDE FÜR\nAUSGABE "Gesamt:", gesamt, "Euro"',
        vorschlaege: [
          ['buchung <- [NEU Villa("Ocean Drive 1"), NEU Penthouse("Skyline 40")]', 'buchung <- [NEU Unterkunft("Ocean Drive 1"), NEU Penthouse("Skyline 40")]', 'buchung <- [NEU Villa("Ocean Drive 1"), NEU Villa("Skyline 40")]'],
          ['u.preis(2)', 'Unterkunft.preis(2)', 'preis(u, 2)']
        ],
        faelle: [{ name: null, aus: 'Gesamt: 4200 Euro' }],
        loesung: 'ABSTRAKTE KLASSE Unterkunft\n  # name: String\n  + ABSTRAKTE METHODE preis(naechte: int): int\nENDE KLASSE\nKLASSE Villa ERBT VON Unterkunft\n  + METHODE preis(naechte: int): int\n    GIB ZURÜCK naechte * 900\n  ENDE METHODE\nENDE KLASSE\nKLASSE Penthouse ERBT VON Unterkunft\n  + METHODE preis(naechte: int): int\n    GIB ZURÜCK naechte * 1200\n  ENDE METHODE\nENDE KLASSE\nbuchung <- [NEU Villa("Ocean Drive 1"), NEU Penthouse("Skyline 40")]\ngesamt <- 0\nFÜR JEDES u IN buchung\n  gesamt <- gesamt + u.preis(2)\nENDE FÜR\nAUSGABE "Gesamt:", gesamt, "Euro"',
        java: [
          'abstract class Unterkunft {',
          '    protected String name;',
          '',
          '    Unterkunft(String name) {',
          '        this.name = name;',
          '    }',
          '',
          '    abstract int preis(int naechte);',
          '}',
          '',
          'class Villa extends Unterkunft {',
          '    Villa(String name) { super(name); }',
          '    int preis(int naechte) { return naechte * 900; }',
          '}',
          '',
          'class Penthouse extends Unterkunft {',
          '    Penthouse(String name) { super(name); }',
          '    int preis(int naechte) { return naechte * 1200; }',
          '}',
          '',
          'public class Gruppe {',
          '    public static void main(String[] args) {',
          '        Unterkunft[] buchung = { new Villa("Ocean Drive 1"), new Penthouse("Skyline 40") };',
          '        int gesamt = 0;',
          '        for (Unterkunft u : buchung) {',
          '            gesamt = gesamt + u.preis(2);',
          '        }',
          '        System.out.println("Gesamt: " + gesamt + " Euro");',
          '    }',
          '}'
        ],
        python: [
          'from abc import ABC, abstractmethod',
          '',
          '',
          'class Unterkunft(ABC):',
          '    def __init__(self, name):',
          '        self._name = name',
          '',
          '    @abstractmethod',
          '    def preis(self, naechte):',
          '        pass',
          '',
          '',
          'class Villa(Unterkunft):',
          '    def preis(self, naechte):',
          '        return naechte * 900',
          '',
          '',
          'class Penthouse(Unterkunft):',
          '    def preis(self, naechte):',
          '        return naechte * 1200',
          '',
          '',
          'buchung = [Villa("Ocean Drive 1"), Penthouse("Skyline 40")]',
          'gesamt = 0',
          'for u in buchung:',
          '    gesamt = gesamt + u.preis(2)',
          'print("Gesamt:", gesamt, "Euro")'
        ],
        bild(v, ev, i, all, x) {
          return polyBild(v, ev, i, all, x, { uml: 'klasse Unterkunft abstrakt\n  # name: String\n  + preis(naechte: int): int {abstract}\nklasse Villa\n  + preis(naechte: int): int\nklasse Penthouse\n  + preis(naechte: int): int\nVilla --|> Unterkunft\nPenthouse --|> Unterkunft', gut: 'RECHNUNG STIMMT' });
        },
        hud(v, ev) { const u = v.u && v.u.obj; return [['u ist ein(e)', u || '–'], ['gesamt', v.gesamt !== undefined ? v.gesamt + ' Euro' : '–']]; },
        tipp: 'In die Liste gehören Häuser, die man wirklich bauen kann. Und den Preis kennt nur das einzelne Haus, also fragst du das Objekt in `u`.',
        erklaerung: '`[NEU Villa(…), NEU Penthouse(…)]`: zwei konkrete Häuser verschiedener Bauart in einer Liste. `NEU Unterkunft(…)` scheitert, aus dem Bausatz entsteht kein Objekt. Mit zwei Villen stimmt die Rechnung nicht, das Penthouse kostet mehr. `u.preis(2)` fragt das Haus, auf das `u` gerade zeigt: 1800 + 2400 = 4200. `Unterkunft.preis(2)` fragt die Klasse statt eines Hauses, und `preis(u, 2)` ist keine Funktion, sondern eine Methode, die ein Objekt vor dem Punkt braucht.'
      }
    ],
    falle: 'Weder von einer abstrakten Klasse noch von einer Schnittstelle gibt es Objekte. `NEU` braucht immer eine **konkrete** Klasse. Die Variable oder Liste darf trotzdem den Typ der Oberklasse haben (Java `Unterkunft u = new Villa(…)`): Genau das macht Polymorphie möglich.',
    challenge: {
      typ: 'wahl',
      frage: 'Jemand schreibt nach dem Beispiel `u <- NEU Unterkunft("Palm Avenue 12")`. Was passiert? Beim Auswählen zeigt die Bühne das Grundstück so, wie die Antwort es behauptet.',
      optionen: [
        { t: 'Es entsteht kein Objekt, `NEU` auf eine abstrakte Klasse ist ein Fehler', ok: true, warum: 'Dem Bausatz fehlt `preis()`. Java meldet das schon beim Übersetzen, Python beim Erzeugen (`TypeError: Can\'t instantiate abstract class`).' },
        { t: 'Es entsteht eine Unterkunft, `preis()` liefert einfach 0', warum: 'Eine abstrakte Methode hat keinen Rumpf, also auch keinen Ersatzwert 0. Darum verbietet die Sprache das Objekt ganz.' },
        { t: 'Es entsteht eine Unterkunft, erst `angebot()` stürzt später ab', warum: 'So spät wird nicht gewartet. Schon `NEU` selbst ist verboten, weil der Bausatz unvollständig ist.' },
        { t: 'Es entsteht automatisch eine Villa, die erste Unterklasse', warum: 'Die Sprache wählt nie selbst eine Unterklasse aus. Welche Bauart entsteht, steht immer ausdrücklich hinter `NEU`.' }
      ],
      erklaerung: 'Abstrakte Klassen und Schnittstellen sind Typen für Variablen und Listen, aber keine Baupläne für Objekte. Objekte entstehen nur aus konkreten Unterklassen.'
    }
  });
  /* ---------- Sequenzdiagramm: Check-in an der Rezeption ----------
   * Die Tafel entsteht aus den echten Aufrufen (ruf) und Rückgaben (rueck) des Interpreters. Ein Aufruf in einem WENN-Zweig
   * liegt im Rahmen alt [Bedingung], im SONST-Zweig im Rahmen alt [else], in einer FÜR-Schleife im loop. Die Rückgabe gehört
   * in den Rahmen ihres Aufrufs. Die Antwort an den Aufrufer der Methode mit dem WENN steht danach außerhalb. */
  const SEQ_ICON = { Concierge: 'concierge', Villa: 'villa', Butler: 'butler' };
  const SEQ_MAX = 12;
  function seqRahmen(quelle) {
    const ind = (l) => l.match(/^\s*/)[0].length, res = quelle.map(() => null);
    quelle.forEach((l, k) => {
      const t = l.trim(); let m, art = null, text = '';
      if ((m = /^FÜR\s+JEDES\s+(.+?)\s+IN\s+(.+)$/i.exec(t))) { art = 'loop'; text = '[für jedes ' + m[1] + ' in ' + m[2] + ']'; }
      else if ((m = /^WENN\s+(.+?)\s+DANN$/i.exec(t))) { art = 'alt'; text = '[' + m[1] + ']'; }
      if (!art) return;
      const i0 = ind(l); let teil = 'dann';
      for (let j = k + 1; j < quelle.length; j++) {
        const tj = quelle[j].trim(); if (!tj) continue;
        if (ind(quelle[j]) <= i0) { if (art === 'alt' && /^SONST$/i.test(tj) && ind(quelle[j]) === i0) { teil = 'sonst'; continue; } break; }
        res[j] = { kopf: k, art, text: teil === 'sonst' ? '[else]' : text, teil };
      }
    });
    return res;
  }
  const seqWert = (w) => (typeof w === 'string' ? '"' + w + '"' : typeof w === 'boolean' ? (w ? 'WAHR' : 'FALSCH') : Array.isArray(w) ? '[' + w.map(seqWert).join(', ') + ']' : w && w.obj ? ':' + w.obj : String(w));
  // Platzbedarf des ganzen Ablaufs (so viele Zeilen und Rahmenköpfe wie am Ende), je Ablauf einmal berechnet
  const seqPlatzCache = new WeakMap();
  function seqPlatz(all, x) {
    if (seqPlatzCache.has(all)) return seqPlatzCache.get(all);
    const ende = seqBild(null, all[all.length - 1], all.length - 1, all, x, '', true).seq;
    const start = new Set(ende.fragmente.map((f) => f.von));
    const p = { n: ende.nachrichten.length, extra: ende.nachrichten.reduce((a, m, k) => a + (start.has(k) ? 22 : 0) + (m.von === m.an ? 10 : 0), 0) };
    seqPlatzCache.set(all, p);
    return p;
  }
  function seqBild(v, ev, i, all, x, gut, ohnePlatz) {
    const teil = [{ id: 'gast', name: 'Gast', icon: 'person' }], linie = {};
    const lebenslinie = (r) => {
      if (!r) return 'gast';
      const key = r.obj + '#' + r.id;
      if (!linie[key]) { linie[key] = key; teil.push({ id: key, name: ':' + r.obj, icon: SEQ_ICON[r.obj] || 'villa' }); }
      return linie[key];
    };
    // Reihenfolge der Lebenslinien aus dem ganzen Ablauf, damit beim Abspielen nichts rückt
    all.forEach((e) => { if (e && e.ruf && !e.ruf.ctor) { lebenslinie(e.ruf.von); lebenslinie(e.ruf.an); } });
    const bl = seqRahmen(x.quelle || []), offen = [];
    let msgs = [];
    for (let k = 0; k <= i && k < all.length; k++) {
      const e = all[k];
      if (e.ruf && !e.ruf.ctor) {
        const b = e.ruf.zeile !== undefined ? bl[e.ruf.zeile] : null;
        offen.push(b);
        msgs.push({ id: 'm' + k, von: lebenslinie(e.ruf.von), an: lebenslinie(e.ruf.an), text: e.ruf.methode + '(' + e.ruf.args.map(seqWert).join(', ') + ')', b });
      }
      if (e.rueck && !e.rueck.ctor) {
        const b = offen.pop() || null;
        if (e.rueck.wert !== null && e.rueck.wert !== undefined) msgs.push({ id: 'm' + k, von: lebenslinie(e.rueck.von), an: lebenslinie(e.rueck.an), text: seqWert(e.rueck.wert), antwort: true, b });
      }
    }
    if (msgs.length > SEQ_MAX) msgs = msgs.slice(msgs.length - SEQ_MAX);
    const fragmente = [];
    msgs.forEach((m, k) => {
      const last = fragmente[fragmente.length - 1];
      if (!m.b) return;
      if (last && last.kopf === m.b.kopf && last.teil === m.b.teil && last.bis === k - 1) last.bis = k;
      else fragmente.push({ id: 'f' + m.id, kopf: m.b.kopf, teil: m.b.teil, art: m.b.art, text: m.b.text, von: k, bis: k });
    });
    const z = { seq: { teilnehmer: teil, nachrichten: msgs.map((m) => ({ id: m.id, von: m.von, an: m.an, text: m.text, antwort: !!m.antwort })), fragmente, aktiv: ev && (ev.ruf || ev.rueck) ? 'm' + i : null }, warn: '', ok: '' };
    if (!ohnePlatz && all.length) z.seq.platz = seqPlatz(all, x);
    if (ev && ev.error) z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1);
    else if (ev && ev.end && x && x.fall && x.fall.aus !== undefined) { if ((ev.out || '').trim() === x.fall.aus) z.ok = gut || 'AUSGABE STIMMT'; else z.warn = 'AUSGABE WEICHT AB'; }
    return z;
  }
  const seqHud = (v, ev) => (ev && ev.ruf && !ev.ruf.ctor ? [['Aufruf', ev.ruf.methode + '(' + ev.ruf.args.map(seqWert).join(', ') + ')'], ['an', ':' + ev.ruf.an.obj]]
    : ev && ev.rueck && !ev.rueck.ctor ? [['Antwort', ev.rueck.wert === null ? '–' : seqWert(ev.rueck.wert)], ['an', ev.rueck.an ? ':' + ev.rueck.an.obj : 'Gast']] : [['Aufruf', '–'], ['an', '–']]);
  // Vorschau der Challenge: Leos und Mias Weg zusammen, der Rahmen so, wie die Antwort ihn zeichnet
  const SEQ_TEIL = [{ id: 'gast', name: 'Gast', icon: 'person' }, { id: 'c', name: ':Concierge', icon: 'concierge' }, { id: 'v', name: ':Villa', icon: 'villa' }];
  const SEQ_VOR = [
    { id: 'v0', von: 'gast', an: 'c', text: 'einchecken(name)' }, { id: 'v1', von: 'c', an: 'v', text: 'istFrei()' }, { id: 'v2', von: 'v', an: 'c', text: 'frei?', antwort: true },
    { id: 'v3', von: 'c', an: 'v', text: 'belegen(name)' }, { id: 'v4', von: 'v', an: 'c', text: '"Schlüssel für …"', antwort: true },
    { id: 'v5', von: 'c', an: 'c', text: 'vormerken(name)' }, { id: 'v6', von: 'c', an: 'c', text: '"… wartet auf Platz …"', antwort: true },
    { id: 'v7', von: 'c', an: 'gast', text: 'Antwort', antwort: true }
  ];
  const SEQ_RAHMEN = [
    { id: 'r', art: 'alt', text: '[villa.istFrei()]', von: 3, bis: 6, sonst: 5, sonstText: '[else]' },
    { id: 'r', art: 'opt', text: '[villa.istFrei()]', von: 3, bis: 4 },
    { id: 'r', art: 'loop', text: '[villa.istFrei()]', von: 3, bis: 6 },
    { id: 'r', art: 'opt', text: '[NICHT villa.istFrei()]', von: 5, bis: 6 }
  ];
  const VILLA_SEQ = [
    'KLASSE Villa',
    '  - freieZimmer: int',
    '  + METHODE istFrei(): boolean',
    '    GIB ZURÜCK freieZimmer > 0',
    '  ENDE METHODE',
    '  + METHODE belegen(name: String): String',
    '    freieZimmer <- freieZimmer - 1',
    '    GIB ZURÜCK "Schlüssel für " + name',
    '  ENDE METHODE',
    'ENDE KLASSE'
  ];
  const VILLA_SEQ_JAVA = [
    'class Villa {',
    '    private int freieZimmer;',
    '',
    '    Villa(int freieZimmer) {',
    '        this.freieZimmer = freieZimmer;',
    '    }',
    '',
    '    boolean istFrei() {',
    '        return freieZimmer > 0;',
    '    }',
    '',
    '    String belegen(String name) {',
    '        freieZimmer = freieZimmer - 1;',
    '        return "Schlüssel für " + name;',
    '    }',
    '}'
  ];
  const VILLA_SEQ_PY = [
    'class Villa:',
    '    def __init__(self, freie_zimmer):',
    '        self._freie_zimmer = freie_zimmer',
    '',
    '    def ist_frei(self):',
    '        return self._freie_zimmer > 0',
    '',
    '    def belegen(self, name):',
    '        self._freie_zimmer = self._freie_zimmer - 1',
    '        return "Schlüssel für " + name'
  ];
  SW.szene({
    welt: 'villa', thema: 'oop-sequenz',
    titel: 'Check-in an der Rezeption',
    kurz: 'Ein Gast checkt ein. Der Concierge fragt die Villa, ob ein Zimmer frei ist. Je nach Antwort belegt er es oder setzt den Gast auf die Warteliste. Auf der Neon-Tafel entsteht dabei das Sequenzdiagramm: jeder Aufruf ein Pfeil, jede Antwort ein gestrichelter Pfeil zurück, die Verzweigung ein **alt**-Rahmen.',
    pseudo: VILLA_SEQ.concat([
      'KLASSE Concierge',
      '  - villa: Villa',
      '  - wartende: int',
      '  + METHODE einchecken(name: String): String',
      '    WENN villa.istFrei() DANN',
      '      GIB ZURÜCK villa.belegen(name)',
      '    SONST',
      '      GIB ZURÜCK vormerken(name)',
      '    ENDE WENN',
      '  ENDE METHODE',
      '  - METHODE vormerken(name: String): String',
      '    wartende <- wartende + 1',
      '    GIB ZURÜCK name + " wartet auf Platz " + wartende',
      '  ENDE METHODE',
      'ENDE KLASSE',
      'c <- NEU Concierge(NEU Villa(1), 0)',
      'AUSGABE c.einchecken("Mia")',
      'AUSGABE c.einchecken("Leo")'
    ]).join('\n'),
    faelle: [
      { name: 'Ein Zimmer frei' },
      { name: 'Zwei Zimmer frei', ersetze: [['Villa(1)', 'Villa(2)']] }
    ],
    languages: {
      java: VILLA_SEQ_JAVA.map((l, k) => l + (['  @1', '  @2', '', '  @26', '  @26', '', '', '  @3', '  @4', '  @5', '', '  @6', '  @7', '  @8', '  @9', '  @10'][k] || '')).concat([
        '',
        'class Concierge {  @11',
        '    private Villa villa;  @12',
        '    private int wartende;  @13',
        '',
        '    Concierge(Villa villa, int wartende) {  @26',
        '        this.villa = villa;  @26',
        '        this.wartende = wartende;  @26',
        '    }',
        '',
        '    String einchecken(String name) {  @14',
        '        if (villa.istFrei()) {  @15',
        '            return villa.belegen(name);  @16',
        '        } else {  @17',
        '            return vormerken(name);  @18',
        '        }  @19',
        '    }  @20',
        '',
        '    private String vormerken(String name) {  @21',
        '        wartende = wartende + 1;  @22',
        '        return name + " wartet auf Platz " + wartende;  @23',
        '    }  @24',
        '}  @25',
        '',
        'public class Rezeption {',
        '    public static void main(String[] args) {',
        '        Concierge c = new Concierge(new Villa(1), 0);  @26',
        '        System.out.println(c.einchecken("Mia"));  @27',
        '        System.out.println(c.einchecken("Leo"));  @28',
        '    }',
        '}'
      ]),
      python: VILLA_SEQ_PY.map((l, k) => l + (['  @1', '  @26', '  @2,26', '', '  @3', '  @4', '', '  @6', '  @7', '  @8'][k] || '')).concat([
        '',
        '',
        'class Concierge:  @11',
        '    def __init__(self, villa, wartende):  @26',
        '        self._villa = villa  @12',
        '        self._wartende = wartende  @13',
        '',
        '    def einchecken(self, name):  @14',
        '        if self._villa.ist_frei():  @15',
        '            return self._villa.belegen(name)  @16',
        '        else:  @17',
        '            return self._vormerken(name)  @18',
        '',
        '    def _vormerken(self, name):  @21',
        '        self._wartende = self._wartende + 1  @22',
        '        return name + " wartet auf Platz " + str(self._wartende)  @23',
        '',
        '',
        'c = Concierge(Villa(1), 0)  @26',
        'print(c.einchecken("Mia"))  @27',
        'print(c.einchecken("Leo"))  @28'
      ])
    },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return { seq: { teilnehmer: SEQ_TEIL, nachrichten: SEQ_VOR, fragmente: [SEQ_RAHMEN[x.wahl] || SEQ_RAHMEN[0]], aktiv: null }, warn: '', ok: '' };
      return seqBild(v, ev, i, all, x, 'BEIDE ZWEIGE IM DIAGRAMM');
    },
    hud(v, ev, x) {
      if (x && x.wahl !== undefined) return [['Rahmen', (SEQ_RAHMEN[x.wahl] || SEQ_RAHMEN[0]).art], ['Bedingung', (SEQ_RAHMEN[x.wahl] || SEQ_RAHMEN[0]).text]];
      return seqHud(v, ev);
    },
    metapher: 'Die Neon-Tafel an der Rezeption ist das **Drehbuch** des Check-ins. Oben stehen die Mitspieler, darunter läuft für jeden eine gestrichelte **Lebenslinie** nach unten: Die Zeit läuft von oben nach unten. Jede Frage ist ein Pfeil hin, jede Antwort ein gestrichelter Pfeil zurück. Wo der Concierge je nach Lage anders handelt, steht ein Rahmen mit zwei Fächern: **alt**.',
    beruf: 'Ein **Sequenzdiagramm** zeigt den zeitlichen Ablauf zwischen Objekten (`:Villa` = ein Objekt der Klasse Villa). Synchroner Aufruf: durchgezogene Linie mit gefüllter Spitze, der Aufrufer wartet. Rückgabe: gestrichelte Linie. Ein **Selbstaufruf** (`vormerken`) ist ein Pfeil zurück auf die eigene Lebenslinie. Rahmen: `alt` = `if/else` (zwei Fächer, getrennt durch eine gestrichelte Linie), `opt` = `if` ohne `else`, `loop` = Schleife.',
    notizen: {
      1: { bild: 'Die Villa kennt ihre freien Zimmer.' },
      3: { bild: 'istFrei() antwortet mit WAHR oder FALSCH.' },
      6: { bild: 'belegen() zieht ein Zimmer ab und gibt den Schlüssel heraus.' },
      11: { bild: 'Der Concierge kennt seine Villa: eine Assoziation, über die er Nachrichten schicken kann.' },
      14: { bild: 'Der Gast ruft einchecken() auf und wartet auf die Antwort.', beruf: 'Der erste Pfeil kommt vom Akteur links. Der Aufrufer wartet, bis die gestrichelte Antwort zurückkommt.' },
      15: { bild: 'Pfeil zur Villa: istFrei(). Die Antwort entscheidet, welches Fach des alt-Rahmens läuft.', beruf: 'Die Bedingung des `WENN` steht im Diagramm als Wächter in eckigen Klammern: `[villa.istFrei()]`.' },
      16: { bild: 'Oberes Fach des alt-Rahmens: Pfeil zur Villa, belegen().' },
      18: { bild: 'Unteres Fach [else]: Der Concierge ruft seine eigene Methode auf, ein Pfeil auf die eigene Lebenslinie.', beruf: 'Selbstaufruf: Pfeil, der an derselben Lebenslinie startet und endet. Private Hilfsmethoden erscheinen genau so.' },
      22: { bild: 'Die Warteliste zählt eins weiter.' },
      26: { bild: 'Eine Villa mit einem freien Zimmer, ein Concierge ohne Wartende.' },
      27: { bild: 'Mia bekommt das letzte Zimmer.' },
      28: { bild: 'Für Leo ist nichts mehr frei: Jetzt läuft das [else]-Fach.' }
    },
    aufgaben: [
      {
        titel: 'Erst das Gepäck, dann der Schlüssel',
        text: 'An der Rezeption hängt jetzt dieses Diagramm: **1:** `einchecken("Mia")` vom Gast an den Concierge, **2:** `tragen("Mia")` vom Concierge an den Butler, **3:** `belegen("Mia")` vom Concierge an die Villa, **4:** Antwort `"Schlüssel für Mia"` von der Villa, **5:** dieselbe Antwort an den Gast. Ergänze `einchecken()` so, dass der Code genau diesem Diagramm folgt.',
        geruest: VILLA_SEQ.concat([
          'KLASSE Butler',
          '  + METHODE tragen(name: String)',
          '    AUSGABE "Butler trägt das Gepäck von " + name',
          '  ENDE METHODE',
          'ENDE KLASSE',
          'KLASSE Concierge',
          '  - villa: Villa',
          '  - butler: Butler',
          '  + METHODE einchecken(name: String): String',
          '    ...',
          '    GIB ZURÜCK ...',
          '  ENDE METHODE',
          'ENDE KLASSE',
          'c <- NEU Concierge(NEU Villa(2), NEU Butler())',
          'AUSGABE c.einchecken("Mia")'
        ]).join('\n'),
        vorschlaege: [
          ['butler.tragen(name)', 'villa.tragen(name)', 'tragen(name)'],
          ['villa.belegen(name)', 'butler.belegen(name)', 'villa.belegen("Gast")']
        ],
        faelle: [
          { name: 'Mia', aus: 'Butler trägt das Gepäck von Mia\nSchlüssel für Mia' },
          { name: 'Ada', ersetze: [['"Mia"', '"Ada"']], aus: 'Butler trägt das Gepäck von Ada\nSchlüssel für Ada' }
        ],
        loesung: VILLA_SEQ.concat([
          'KLASSE Butler',
          '  + METHODE tragen(name: String)',
          '    AUSGABE "Butler trägt das Gepäck von " + name',
          '  ENDE METHODE',
          'ENDE KLASSE',
          'KLASSE Concierge',
          '  - villa: Villa',
          '  - butler: Butler',
          '  + METHODE einchecken(name: String): String',
          '    butler.tragen(name)',
          '    GIB ZURÜCK villa.belegen(name)',
          '  ENDE METHODE',
          'ENDE KLASSE',
          'c <- NEU Concierge(NEU Villa(2), NEU Butler())',
          'AUSGABE c.einchecken("Mia")'
        ]).join('\n'),
        java: VILLA_SEQ_JAVA.concat([
          '',
          'class Butler {',
          '    void tragen(String name) {',
          '        System.out.println("Butler trägt das Gepäck von " + name);',
          '    }',
          '}',
          '',
          'class Concierge {',
          '    private Villa villa;',
          '    private Butler butler;',
          '',
          '    Concierge(Villa villa, Butler butler) {',
          '        this.villa = villa;',
          '        this.butler = butler;',
          '    }',
          '',
          '    String einchecken(String name) {',
          '        butler.tragen(name);',
          '        return villa.belegen(name);',
          '    }',
          '}',
          '',
          'public class Gepaeck {',
          '    public static void main(String[] args) {',
          '        Concierge c = new Concierge(new Villa(2), new Butler());',
          '        System.out.println(c.einchecken("Mia"));',
          '    }',
          '}'
        ]),
        python: VILLA_SEQ_PY.concat([
          '',
          '',
          'class Butler:',
          '    def tragen(self, name):',
          '        print("Butler trägt das Gepäck von " + name)',
          '',
          '',
          'class Concierge:',
          '    def __init__(self, villa, butler):',
          '        self._villa = villa',
          '        self._butler = butler',
          '',
          '    def einchecken(self, name):',
          '        self._butler.tragen(name)',
          '        return self._villa.belegen(name)',
          '',
          '',
          'c = Concierge(Villa(2), Butler())',
          'print(c.einchecken("Mia"))'
        ]),
        bild(v, ev, i, all, x) { return seqBild(v, ev, i, all, x, 'CODE FOLGT DEM DIAGRAMM'); },
        hud(v, ev) { return seqHud(v, ev); },
        tipp: 'Ein Pfeil im Diagramm ist ein Methodenaufruf. Wohin der Pfeil zeigt, steht im Code vor dem Punkt: `butler.` schickt die Nachricht an den Butler.',
        erklaerung: 'Pfeil 2 geht an den Butler, also `butler.tragen(name)`. Pfeil 3 geht an die Villa, also `villa.belegen(name)`, und deren Antwort reicht der Concierge mit `GIB ZURÜCK` an den Gast weiter. `villa.tragen(name)` schickt die Nachricht an die falsche Lebenslinie, die Villa hat keine Methode `tragen`. `tragen(name)` wäre ein Selbstaufruf, aber der Concierge kann nicht tragen. `butler.belegen(name)` fragt den Butler nach einem Zimmer, das er nicht hat. `villa.belegen("Gast")` erreicht zwar die richtige Lebenslinie, schickt aber den festen Text statt des Namens mit: Der Schlüssel wäre für „Gast“.'
      },
      {
        titel: 'Die ganze Reisegruppe',
        text: 'Eine Gruppe kommt an. Der Concierge belegt für jeden Namen in der Liste ein Zimmer und gibt den Schlüssel aus. Auf der Tafel entsteht dabei ein **loop**-Rahmen. Ergänze den Aufruf in der Schleife und den Start im Hauptprogramm.',
        geruest: VILLA_SEQ.concat([
          'KLASSE Concierge',
          '  - villa: Villa',
          '  + METHODE gruppe(namen: Liste)',
          '    FÜR JEDES n IN namen',
          '      AUSGABE ...',
          '    ENDE FÜR',
          '  ENDE METHODE',
          'ENDE KLASSE',
          'c <- NEU Concierge(NEU Villa(5))',
          'gaeste <- ["Mia", "Leo"]',
          '...'
        ]).join('\n'),
        vorschlaege: [
          ['villa.belegen(n)', 'villa.belegen(namen)', 'belegen(n)'],
          ['c.gruppe(gaeste)', 'gruppe(gaeste)', 'c.gruppe()']
        ],
        faelle: [
          { name: 'Zwei Gäste', aus: 'Schlüssel für Mia\nSchlüssel für Leo' },
          { name: 'Drei Gäste', ersetze: [['"Mia", "Leo"', '"Mia", "Leo", "Ada"']], aus: 'Schlüssel für Mia\nSchlüssel für Leo\nSchlüssel für Ada' }
        ],
        loesung: VILLA_SEQ.concat([
          'KLASSE Concierge',
          '  - villa: Villa',
          '  + METHODE gruppe(namen: Liste)',
          '    FÜR JEDES n IN namen',
          '      AUSGABE villa.belegen(n)',
          '    ENDE FÜR',
          '  ENDE METHODE',
          'ENDE KLASSE',
          'c <- NEU Concierge(NEU Villa(5))',
          'gaeste <- ["Mia", "Leo"]',
          'c.gruppe(gaeste)'
        ]).join('\n'),
        java: ['import java.util.List;', ''].concat(VILLA_SEQ_JAVA, [
          '',
          'class Concierge {',
          '    private Villa villa;',
          '',
          '    Concierge(Villa villa) {',
          '        this.villa = villa;',
          '    }',
          '',
          '    void gruppe(List<String> namen) {',
          '        for (String n : namen) {',
          '            System.out.println(villa.belegen(n));',
          '        }',
          '    }',
          '}',
          '',
          'public class Reisegruppe {',
          '    public static void main(String[] args) {',
          '        Concierge c = new Concierge(new Villa(5));',
          '        List<String> gaeste = List.of("Mia", "Leo");',
          '        c.gruppe(gaeste);',
          '    }',
          '}'
        ]),
        python: VILLA_SEQ_PY.concat([
          '',
          '',
          'class Concierge:',
          '    def __init__(self, villa):',
          '        self._villa = villa',
          '',
          '    def gruppe(self, namen):',
          '        for n in namen:',
          '            print(self._villa.belegen(n))',
          '',
          '',
          'c = Concierge(Villa(5))',
          'gaeste = ["Mia", "Leo"]',
          'c.gruppe(gaeste)'
        ]),
        bild(v, ev, i, all, x) { return seqBild(v, ev, i, all, x, 'JEDER GAST EIN PFEIL IM LOOP'); },
        hud(v, ev) { return seqHud(v, ev); },
        tipp: 'In der Schleife steht `n` für den gerade dran befindlichen Namen, `namen` ist die ganze Liste. Und eine Methode des Concierge startet man an einem Concierge-Objekt.',
        erklaerung: '`villa.belegen(n)` schickt pro Durchlauf einen Pfeil an die Villa, mit dem einen Namen, der gerade dran ist. Im Diagramm umschließt sie der loop-Rahmen. `villa.belegen(namen)` gibt jedes Mal die ganze Liste mit, der Schlüssel wäre für `["Mia", "Leo"]`. `belegen(n)` wäre ein Selbstaufruf, der Concierge hat aber keine Methode `belegen`. Im Hauptprogramm startet `c.gruppe(gaeste)` den Ablauf am Concierge `c`. `gruppe(gaeste)` nennt kein Objekt, und `c.gruppe()` vergisst die Liste, die `gruppe` erwartet.'
      }
    ],
    falle: '`alt` und `opt` werden gern verwechselt. `alt` hat mindestens zwei Fächer und ist das `if/else`: Genau eins davon läuft. `opt` hat nur ein Fach und ist das `if` ohne `else`: Es läuft oder eben nicht. Und eine Rückgabe ist **kein** neuer Aufruf, sondern die gestrichelte Antwort auf einen Pfeil darüber.',
    challenge: {
      typ: 'wahl',
      frage: 'In `einchecken()` belegt der Concierge entweder ein Zimmer oder setzt den Gast auf die Warteliste. Welcher Rahmen gehört im Sequenzdiagramm um `belegen(name)` und `vormerken(name)`? Beim Auswählen zeigt die Tafel den Rahmen so, wie die Antwort ihn zeichnet.',
      optionen: [
        { t: '`alt [villa.istFrei()]` mit einem zweiten Fach `[else]`', ok: true, warum: '`WENN … SONST` ist ein Entweder-oder: oben `belegen`, unten `vormerken`, und genau ein Fach läuft.' },
        { t: '`opt [villa.istFrei()]` um `belegen(name)`', warum: '`opt` hat nur ein Fach. `vormerken` stünde dann außerhalb, als liefe es bei jedem Gast, auch bei Mia.' },
        { t: '`loop [villa.istFrei()]` um beide Aufrufe', warum: '`loop` steht für eine Schleife. `einchecken()` fragt aber genau einmal und wiederholt nichts.' },
        { t: '`opt [NICHT villa.istFrei()]` um `vormerken(name)`', warum: 'Damit wäre nur die Warteliste bedingt, `belegen` stünde ohne Rahmen da und liefe auch bei voller Villa.' }
      ],
      erklaerung: '`WENN … DANN … SONST` wird im Sequenzdiagramm zu `alt` mit zwei Fächern, getrennt durch eine gestrichelte Linie. Der Wächter in eckigen Klammern ist die Bedingung des `WENN`, das zweite Fach trägt `[else]`.'
    }
  });
  /* ---------- Entwurf: Buchungen der Villenagentur ----------
   * Am Bauzaun hängt der Bauplan: links die Anforderungen der Agentur, nach Wortart markiert, rechts das Klassendiagramm.
   * Schwerpunkt (anders als die Stückliste der Fabrik): Referenz statt Kopie, eine eigene Klasse für eine Regel,
   * die sich jede Saison ändert, und die Abhängigkeit („benutzt“) als Parameter. */
  const VE_SAETZE = [
    [['Die Agentur vermietet '], ['Villen', 'k', 'wVilla'], [' mit '], ['Name', 'a', 'wName'], [' und']],
    [['Preis pro Nacht', 'a', 'wPreis'], ['. Der '], ['Preis lässt sich ändern', 'v', 'wSetPreis'], ['.']],
    [['Eine '], ['Buchung', 'k', 'wBuchung'], [' gilt für '], ['genau eine', 'n', 'wEine'], [' Villa']],
    [['und eine Zahl von '], ['Nächten', 'a', 'wNaechte'], ['.']],
    [['Die Buchung '], ['berechnet ihren Betrag', 'v', 'wBetrag'], ['.']],
    [['Die '], ['Rabattregel', 'k', 'wRegel'], [' hat eine '], ['Mindestzahl', 'a', 'wAb'], [' Nächte']],
    [['und einen '], ['Prozentsatz', 'a', 'wProzent'], [' und '], ['berechnet den Rabatt', 'v', 'wRabatt'], ['.']],
    [['Sie '], ['ändert sich jede Saison', 'n', 'wSaison'], ['.']],
    [['Die Buchung '], ['nutzt', 'n', 'wNutzt'], [' die Regel der Saison.']],
    [['Ein neuer Preis '], ['gilt sofort', 'n', 'wSofort'], [' für offene Buchungen.']]
  ];
  const VE_KLASSEN = {
    Buchung: { x: 390, y: 10, w: 260, attr: [['villa', '- villa: Villa'], ['naechte', '- naechte: int']], meth: [['betrag', '+ betrag(regel: Rabattregel): int']] },
    Villa: { x: 725, y: 10, w: 175, attr: [['name', '- name: String'], ['preisProNacht', '- preisProNacht: int']], meth: [['getPreis', '+ getPreis(): int'], ['setPreis', '+ setPreis(p: int)']] },
    Rabattregel: { x: 390, y: 190, w: 275, attr: [['abNaechten', '- abNaechten: int'], ['prozent', '- prozent: int']], meth: [['rabatt', '+ rabatt(betrag: int, naechte: int): int']] }
  };
  const veH = (nA, nM) => 26 + Math.max(1, nA) * 17 + 8 + Math.max(1, nM) * 17 + 8;
  const VE_ALLES = new Set(VE_SAETZE.flat().filter((s) => s[2]).map((s) => s[2]).concat(['assoz', 'abh'],
    ...Object.entries(VE_KLASSEN).map(([n, k]) => [n].concat(k.attr.map(([a]) => n + '.' + a), k.meth.map(([m]) => n + '.' + m)))));
  // opt: { saetze, klassen (Änderungen je Klasse), extra (Knoten und Kanten), aus, titel }
  function veTafel(sicht, hl, opt) {
    const o = opt || {}, knoten = [], kanten = [];
    (o.saetze || VE_SAETZE).forEach((satz, n) => knoten.push({ id: 's' + n, art: 'satz', x: 10, y: 8 + n * 22, w: 370, h: 18, gr: 12,
      segs: satz.map(([t, m, id]) => ({ t, m, an: id && sicht.has(id) ? 1 : 0, hl: !!(id && hl.has(id)) })) }));
    knoten.push({ id: 'legende', art: 'satz', x: 10, y: 232, w: 370, h: 18, gr: 11,
      segs: [{ t: 'Klasse', m: 'k', an: 1 }, { t: '  ' }, { t: 'Attribut', m: 'a', an: 1 }, { t: '  ' }, { t: 'Methode', m: 'v', an: 1 }, { t: '  ' }, { t: 'Menge/Beziehung', m: 'n', an: 1 }] });
    for (const [name, k0] of Object.entries(VE_KLASSEN)) {
      if (!sicht.has(name)) continue;
      const k = Object.assign({}, k0, (o.klassen || {})[name] || {});
      const zeile = ([id, t]) => (sicht.has(name + '.' + id) ? { t, hl: hl.has(name + '.' + id) } : { t: '' });
      knoten.push({ id: 'k' + name, art: 'klasse', name, x: k.x, y: k.y, w: k.w, h: veH(k.attr.length, k.meth.length), gr: 12, nA: k.attr.length,
        hl: hl.has(name) ? 1 : 0, attribute: k.attr.map(zeile), methoden: k.meth.map(zeile) });
    }
    if (sicht.has('assoz')) kanten.push({ id: 'assoz', von: 'kBuchung', nach: 'kVilla', art: 'assoz', mvon: '*', mnach: '1', hl: hl.has('assoz') ? 1 : 0 });
    if (sicht.has('abh')) kanten.push({ id: 'abh', von: 'kBuchung', nach: 'kRabattregel', art: 'gestrichelt', text: o.ohneText ? '' : '«benutzt»', dx: 52, hl: hl.has('abh') ? 1 : 0 });
    (o.extra || []).forEach((e) => (e.von ? kanten : knoten).push(e));
    if (o.aus) knoten.push({ id: 'aus', art: 'notiz', x: 10, y: 256, w: 370, h: 42, gr: 12, text: o.aus });
    return { id: 'tafel', x: 24, y: 54, w: 912, h: 330, titel: o.titel || 'BAUPLAN · BUCHUNGEN DER AGENTUR', knoten, kanten };
  }
  const VE_SCHRITTE = [
    { z: 1, msg: 'Substantiv „Villen“: Jede Villa hat eigene Daten und lebt unabhängig von Buchungen. Klasse.', zeig: ['wVilla', 'Villa'] },
    { z: 2, msg: '„Name“ ist ein Einzelwert der Villa: Attribut.', zeig: ['wName', 'Villa.name'] },
    { z: 3, msg: '„Preis pro Nacht“ ebenso: Attribut der Villa. Er steht genau einmal im Modell.', zeig: ['wPreis', 'Villa.preisProNacht'] },
    { z: 21, msg: 'Substantiv „Buchung“: eigene Daten (wie viele Nächte) und eigene Aufgabe (Betrag). Klasse.', zeig: ['wBuchung', 'Buchung'] },
    { z: 23, msg: '„Zahl von Nächten“ gehört zur einzelnen Buchung, nicht zur Villa: Attribut der Buchung.', zeig: ['wNaechte', 'Buchung.naechte'] },
    { z: 22, msg: '„genau eine Villa“ und „neuer Preis gilt sofort“: Die Buchung merkt sich die Villa selbst, keine Kopie des Preises. Assoziation * → 1.', zeig: ['wEine', 'wSofort', 'Buchung.villa', 'assoz'] },
    { z: 24, msg: 'Verb „berechnet ihren Betrag“: Die Buchung kennt Nächte und Villa, also gehört die Methode zu ihr.', zeig: ['wBetrag', 'Buchung.betrag'] },
    { z: 4, msg: 'Den Preis liest die Buchung über einen Getter. Weil sie die Villa selbst kennt, bekommt sie immer den aktuellen Preis.', zeig: ['Villa.getPreis'] },
    { z: 7, msg: '„Der Preis lässt sich ändern“: ein Setter an der Villa, denn dort steht der Preis.', zeig: ['wSetPreis', 'Villa.setPreis'] },
    { z: 11, msg: '„Rabattregel“ und „ändert sich jede Saison“: Steckte der Rabatt in der Buchung, müsste man zu jeder Saison die Buchung umbauen. Als eigene Klasse ändert sich nur sie.', zeig: ['wRegel', 'wSaison', 'Rabattregel'] },
    { z: 12, msg: '„Mindestzahl“ und „Prozentsatz“ sind die Werte der Regel: Attribute der Rabattregel.', zeig: ['wAb', 'wProzent', 'Rabattregel.abNaechten', 'Rabattregel.prozent'] },
    { z: 14, msg: 'Verb „berechnet den Rabatt“: Nur die Regel kennt Grenze und Prozentsatz, also rechnet sie selbst.', zeig: ['wRabatt', 'Rabattregel.rabatt'] },
    { z: 26, msg: '„nutzt die Regel der Saison“: Die Buchung speichert die Regel nicht, sie bekommt sie beim Rechnen als Parameter. Das ist eine Abhängigkeit, gestrichelt mit «benutzt».', zeig: ['wNutzt', 'abh'] },
    { z: 32, msg: 'Probe: 7 Nächte zu 400 Euro sind 2800, ab 7 Nächten 10 % Rabatt: 2520.', zeig: ['aus'], aus: 'Betrag: 2520' },
    { z: 34, msg: 'Die Villa wird teurer, 500 pro Nacht. Die offene Buchung rechnet sofort mit dem neuen Preis: 3500 minus 350.', zeig: ['aus'], aus: 'Neuer Betrag: 3150' }
  ];
  const veStand = (i) => {
    const sicht = new Set(), hl = new Set(); let aus = [];
    VE_SCHRITTE.forEach((st, k) => { if (k > i) return; st.zeig.forEach((s) => sicht.add(s)); if (st.aus) aus = aus.concat(st.aus); if (k === i) st.zeig.forEach((s) => hl.add(s)); });
    return { sicht, hl, aus };
  };
  const VE_KLASSE = [
    'KLASSE Villa',
    '  - name: String',
    '  - preisProNacht: int',
    '  + METHODE getPreis(): int',
    '    GIB ZURÜCK preisProNacht',
    '  ENDE METHODE',
    '  + METHODE setPreis(p: int)',
    '    preisProNacht <- p',
    '  ENDE METHODE',
    'ENDE KLASSE',
    'KLASSE Rabattregel',
    '  - abNaechten: int',
    '  - prozent: int',
    '  + METHODE rabatt(betrag: int, naechte: int): int',
    '    WENN naechte >= abNaechten DANN',
    '      GIB ZURÜCK betrag * prozent / 100',
    '    ENDE WENN',
    '    GIB ZURÜCK 0',
    '  ENDE METHODE',
    'ENDE KLASSE',
    'KLASSE Buchung',
    '  - villa: Villa',
    '  - naechte: int',
    '  + METHODE betrag(regel: Rabattregel): int',
    '    grund <- villa.getPreis() * naechte',
    '    GIB ZURÜCK grund - regel.rabatt(grund, naechte)',
    '  ENDE METHODE',
    'ENDE KLASSE'
  ];
  const VE_HAUPT = [
    'villa <- NEU Villa("Casa Coral", 400)',
    'regel <- NEU Rabattregel(7, 10)',
    'b <- NEU Buchung(villa, 7)',
    'AUSGABE "Betrag:", b.betrag(regel)',
    'villa.setPreis(500)',
    'AUSGABE "Neuer Betrag:", b.betrag(regel)'
  ];
  const VE_JAVA = [
    'class Villa {  @1',
    '    private String name;  @2',
    '    private int preisProNacht;  @3',
    '',
    '    Villa(String name, int preisProNacht) {',
    '        this.name = name;',
    '        this.preisProNacht = preisProNacht;',
    '    }',
    '',
    '    int getPreis() {  @4',
    '        return preisProNacht;  @5',
    '    }',
    '',
    '    void setPreis(int p) {  @7',
    '        preisProNacht = p;  @8',
    '    }',
    '}',
    '',
    'class Rabattregel {  @11',
    '    private int abNaechten;  @12',
    '    private int prozent;  @13',
    '',
    '    Rabattregel(int abNaechten, int prozent) {',
    '        this.abNaechten = abNaechten;',
    '        this.prozent = prozent;',
    '    }',
    '',
    '    int rabatt(int betrag, int naechte) {  @14',
    '        if (naechte >= abNaechten) {  @15',
    '            return betrag * prozent / 100;  @16',
    '        }  @17',
    '        return 0;  @18',
    '    }',
    '}',
    '',
    'class Buchung {  @21',
    '    private Villa villa;  @22',
    '    private int naechte;  @23',
    '',
    '    Buchung(Villa villa, int naechte) {',
    '        this.villa = villa;',
    '        this.naechte = naechte;',
    '    }',
    '',
    '    int betrag(Rabattregel regel) {  @24',
    '        int grund = villa.getPreis() * naechte;  @25',
    '        return grund - regel.rabatt(grund, naechte);  @26',
    '    }',
    '}'
  ];
  const VE_JAVA_MAIN = (name) => [
    '',
    'public class ' + name + ' {',
    '    public static void main(String[] args) {',
    '        Villa villa = new Villa("Casa Coral", 400);  @29',
    '        Rabattregel regel = new Rabattregel(7, 10);  @30',
    '        Buchung b = new Buchung(villa, 7);  @31',
    '        System.out.println("Betrag: " + b.betrag(regel));  @32',
    '        villa.setPreis(500);  @33',
    '        System.out.println("Neuer Betrag: " + b.betrag(regel));  @34',
    '    }',
    '}'
  ];
  const VE_PY = [
    'class Villa:  @1',
    '    def __init__(self, name, preis_pro_nacht):',
    '        self._name = name  @2',
    '        self._preis_pro_nacht = preis_pro_nacht  @3',
    '',
    '    def get_preis(self):  @4',
    '        return self._preis_pro_nacht  @5',
    '',
    '    def set_preis(self, p):  @7',
    '        self._preis_pro_nacht = p  @8',
    '',
    '',
    'class Rabattregel:  @11',
    '    def __init__(self, ab_naechten, prozent):',
    '        self._ab_naechten = ab_naechten  @12',
    '        self._prozent = prozent  @13',
    '',
    '    def rabatt(self, betrag, naechte):  @14',
    '        if naechte >= self._ab_naechten:  @15',
    '            return betrag * self._prozent // 100  @16',
    '        return 0  @18',
    '',
    '',
    'class Buchung:  @21',
    '    def __init__(self, villa, naechte):',
    '        self._villa = villa  @22',
    '        self._naechte = naechte  @23',
    '',
    '    def betrag(self, regel):  @24',
    '        grund = self._villa.get_preis() * self._naechte  @25',
    '        return grund - regel.rabatt(grund, self._naechte)  @26',
    '',
    '',
    'villa = Villa("Casa Coral", 400)  @29',
    'regel = Rabattregel(7, 10)  @30',
    'b = Buchung(villa, 7)  @31',
    'print("Betrag:", b.betrag(regel))  @32',
    'villa.set_preis(500)  @33',
    'print("Neuer Betrag:", b.betrag(regel))  @34'
  ];
  const veOhne = (zeilen) => zeilen.map((l) => l.replace(/\s+@[\d,]+$/, ''));
  // Aufgaben: der fertige Bauplan, die Klasse und Methode, die gerade läuft, leuchtet
  function veLauf(v, ev, i, all, x, gut) {
    const hl = new Set();
    if (ev) for (const sc of ev.scopes.slice(1)) {
      const m = /^(\w+)#\d+\.(\w+)\(/.exec(sc.name || '');
      if (m) { hl.clear(); hl.add(m[1]); hl.add(m[1] + '.' + m[2]); }
    }
    const zl = ev && ev.out ? ev.out.replace(/\n$/, '').split('\n').filter((l) => l).slice(-2) : [];
    const z = { tafel: veTafel(VE_ALLES, hl, { aus: zl.join('\n') }), warn: '', ok: '' };
    if (ev && ev.error) z.warn = 'FEHLER IN ZEILE ' + (ev.line + 1);
    else if (ev && ev.end && x && x.fall && x.fall.aus !== undefined) { if ((ev.out || '').trim() === x.fall.aus) z.ok = gut; else z.warn = 'AUSGABE WEICHT AB'; }
    return z;
  }
  const veHud = (v, ev) => {
    const sc = ev ? ev.scopes.slice(1).reverse().find((s) => /\.\w+\(/.test(s.name || '')) : null;
    return [['läuft gerade', sc ? sc.name.replace(/#\d+/, '').replace(/\(.*$/, '()') : '–']];
  };
  // Challenge: die Endreinigung, so eingebaut, wie die Antwort es vorschlägt
  const VE_NEU = [
    [['Neu im Auftrag:']],
    [['Jede Villa hat eine eigene Gebühr']],
    [['für die Endreinigung. Sie ändert sich']],
    [['nur, wenn die Villa renoviert wird.']]
  ];
  function veVorschau(w) {
    const basis = { saetze: VE_NEU, ohneText: true, titel: 'BAUPLAN · ENDREINIGUNG', klassen: {}, extra: [] };
    const plus = (k, id, t) => { basis.klassen[k] = { attr: VE_KLASSEN[k].attr.concat([[id, t]]) }; };
    if (w === 0) plus('Villa', 'reinigung', '- endreinigung: int');
    if (w === 1) basis.extra = [{ id: 'kEndreinigung', art: 'klasse', name: 'Endreinigung', x: 725, y: 190, w: 175, h: veH(1, 0), gr: 12, nA: 1, attribute: ['- betrag: int'], methoden: [] },
      { id: 'rein', von: 'kVilla', nach: 'kEndreinigung', art: 'assoz', mvon: '1', mnach: '1' }];
    if (w === 2) plus('Buchung', 'reinigung', '- endreinigung: int');
    if (w === 3) plus('Rabattregel', 'reinigung', '- endreinigung: int');
    const sicht = new Set(VE_ALLES); ['Villa', 'Buchung', 'Rabattregel'].forEach((k) => sicht.add(k + '.reinigung'));
    return { tafel: veTafel(sicht, new Set(), basis), warn: '', ok: '' };
  }
  SW.szene({
    welt: 'villa', thema: 'oop-entwurf',
    titel: 'Bauplan der Villenagentur',
    kurz: 'Eine Agentur vermietet Villen. Aus ihren Anforderungen entsteht am Bauzaun ein Klassendiagramm. Drei Entwurfsfragen stehen im Mittelpunkt: Wo steht ein Wert **genau einmal**? Was bekommt eine **eigene Klasse**, weil es sich oft ändert? Und wann **benutzt** eine Klasse eine andere nur, statt sie sich zu merken?',
    pseudo: VE_KLASSE.concat(VE_HAUPT).join('\n'),
    schritte: VE_SCHRITTE.map((st) => ({ z: st.z, msg: st.msg, aus: st.aus })),
    languages: { java: VE_JAVA.concat(VE_JAVA_MAIN('Agentur')), python: VE_PY },
    bild(v, ev, i, all, x) {
      if (x && x.wahl !== undefined) return veVorschau(x.wahl);
      const { sicht, hl, aus } = veStand(Math.min(i, VE_SCHRITTE.length - 1));
      return { tafel: veTafel(sicht, hl, { aus: aus.join('\n') }), warn: '', ok: '' };
    },
    hud(v, ev, x) {
      if (x && x.wahl !== undefined) return [['Endreinigung als', ['Attribut der Villa', 'eigene Klasse', 'Attribut der Buchung', 'Attribut der Regel'][x.wahl] || '–']];
      const i = ev ? VE_SCHRITTE.findIndex((s) => s.msg === ev.msg) : -1, { sicht } = veStand(i);
      const zahl = (re) => Array.from(sicht).filter((k) => re.test(k)).length;
      return [['Klassen', String(zahl(/^(Villa|Buchung|Rabattregel)$/))], ['Beziehungen', String(zahl(/^(assoz|abh)$/))], ['Methoden', String(zahl(/\.(getPreis|setPreis|betrag|rabatt)$/))]];
    },
    metapher: 'Ein Bauplan zeigt nicht jede Fliese, sondern wo die tragenden Wände stehen. Im Klassendiagramm sind das die Entscheidungen: Der Preis steht **an einer Stelle** (der Villa), wer ihn braucht, schaut dort nach. Und was jede Saison umgebaut wird, bekommt einen **eigenen Raum** mit Tür (die Rabattregel), damit man beim Umbau nicht durch das ganze Haus muss.',
    beruf: 'Drei Prüfungsklassiker in einem Plan: **Referenz statt Kopie** (die Buchung speichert die Villa, nicht deren Preis), **Single Responsibility** (eine Regel, die sich ändert, bekommt eine eigene Klasse) und der Unterschied zwischen **Assoziation** (durchgezogen, als Attribut gespeichert) und **Abhängigkeit** (gestrichelt, nur als Parameter benutzt).',
    notizen: {
      1: { bild: 'Villa: eigene Daten, lebt unabhängig von Buchungen.' },
      3: { bild: 'Der Preis steht genau einmal im Modell.' },
      4: { bild: 'Getter: Die Buchung liest den aktuellen Preis.' },
      7: { bild: 'Setter: Nur die Villa ändert ihren Preis.' },
      11: { bild: 'Rabattregel: eigene Klasse, weil sie sich jede Saison ändert.', beruf: 'Single Responsibility: Ändert sich die Regel, fasst man genau eine Klasse an. Buchung und Villa bleiben unberührt.' },
      14: { bild: 'Die Regel rechnet mit ihren eigenen Werten.' },
      21: { bild: 'Buchung: verbindet eine Villa mit einer Zahl von Nächten.' },
      22: { bild: 'Referenz auf die Villa, keine Kopie des Preises.', beruf: 'Assoziation `* → 1`: Viele Buchungen können dieselbe Villa nennen. Weil nur die Referenz gespeichert ist, gilt jede Preisänderung sofort.' },
      24: { bild: 'Die Regel kommt als Parameter.', beruf: 'Abhängigkeit (gestrichelter Pfeil, «benutzt» oder «use»): Die Klasse kennt die andere nur während eines Aufrufs und speichert sie nicht als Attribut.' },
      32: { bild: 'Probe: 2800 minus 10 % = 2520.' },
      33: { bild: 'Neuer Preis an der Villa.' },
      34: { bild: 'Die offene Buchung rechnet sofort mit 500 pro Nacht.' }
    },
    aufgaben: [
      {
        titel: 'Die Regel der Saison',
        text: 'Diese Saison gilt: ab 7 Nächten 10 % Rabatt. Weil sich die Regel jede Saison ändert, steht sie komplett in der Klasse `Rabattregel`, die Buchung fragt nur nach. Ergänze Bedingung und Rechnung. Geprüft wird mit 7 und mit 6 Nächten.',
        geruest: VE_KLASSE.slice(0, 14).concat(['    WENN ... DANN', '      GIB ZURÜCK ...'], VE_KLASSE.slice(16), VE_HAUPT).join('\n'),
        vorschlaege: [
          ['naechte >= abNaechten', 'naechte > abNaechten', 'betrag >= abNaechten'],
          ['betrag * prozent / 100', 'betrag - prozent', 'prozent / 100']
        ],
        faelle: [
          { name: '7 Nächte', aus: 'Betrag: 2520\nNeuer Betrag: 3150' },
          { name: '6 Nächte', ersetze: [['Buchung(villa, 7)', 'Buchung(villa, 6)']], aus: 'Betrag: 2400\nNeuer Betrag: 3000' }
        ],
        loesung: VE_KLASSE.concat(VE_HAUPT).join('\n'),
        java: veOhne(VE_JAVA.concat(VE_JAVA_MAIN('Saison'))),
        python: veOhne(VE_PY),
        bild(v, ev, i, all, x) { return veLauf(v, ev, i, all, x, 'DIE REGEL RECHNET SELBST'); },
        hud(v, ev) { return veHud(v, ev); },
        tipp: '„Ab 7 Nächten“ schließt die 7 ein. Der Rabatt hängt an der Zahl der Nächte, nicht am Betrag. Und die Methode gibt den Rabatt zurück, nicht den Endpreis: Abgezogen wird in der Buchung.',
        erklaerung: '`naechte >= abNaechten` gewährt den Rabatt ab genau 7 Nächten, `>` erst ab 8. `betrag >= abNaechten` vergleicht Euro mit Nächten, das ist praktisch immer wahr, und auch 6 Nächte bekämen Rabatt. `betrag * prozent / 100` sind 10 % vom Grundpreis. `betrag - prozent` liefert fast den ganzen Betrag als Rabatt, `prozent / 100` nur 0,1 Euro.'
      },
      {
        titel: 'Ein Preis, eine Stelle',
        text: 'Die Villa wird nach der Buchung teurer, und die offene Buchung soll sofort den neuen Preis verwenden. Lege die Buchung so an, dass sie die Villa selbst kennt, und ändere den Preis auf dem vorgesehenen Weg.',
        geruest: VE_KLASSE.concat(VE_HAUPT.slice(0, 2), ['b <- NEU Buchung(...)', VE_HAUPT[3], '...', VE_HAUPT[5]]).join('\n'),
        vorschlaege: [
          ['villa, 7', 'NEU Villa("Casa Coral", 400), 7', 'villa.getPreis(), 7'],
          ['villa.setPreis(500)', 'villa.preisProNacht <- 500', 'preisProNacht <- 500']
        ],
        faelle: [
          { name: '10 % Rabatt', aus: 'Betrag: 2520\nNeuer Betrag: 3150' },
          { name: '20 % Rabatt', ersetze: [['Rabattregel(7, 10)', 'Rabattregel(7, 20)']], aus: 'Betrag: 2240\nNeuer Betrag: 2800' }
        ],
        loesung: VE_KLASSE.concat(VE_HAUPT).join('\n'),
        java: veOhne(VE_JAVA.concat(VE_JAVA_MAIN('Preis'))),
        python: veOhne(VE_PY),
        bild(v, ev, i, all, x) { return veLauf(v, ev, i, all, x, 'NEUER PREIS GILT SOFORT'); },
        hud(v, ev) { return veHud(v, ev); },
        tipp: 'Die Buchung braucht die Villa, die im Hauptprogramm in `villa` steht, nicht eine zweite und nicht nur ihren Preis. Der Preis ist privat, ändern geht nur über die Methode der Villa.',
        erklaerung: '`NEU Buchung(villa, 7)` speichert eine Referenz auf genau diese Villa, darum wirkt `villa.setPreis(500)` sofort auf die Buchung. `NEU Villa("Casa Coral", 400)` baut eine zweite Villa, die Buchung rechnet nach der Preiserhöhung weiter mit 400. `villa.getPreis()` übergibt nur die Zahl 400, und eine Zahl hat keine Methode `getPreis()`. `villa.preisProNacht <- 500` greift von außen auf ein privates Attribut zu. `preisProNacht <- 500` legt im Hauptprogramm nur eine neue Variable an, die Villa merkt davon nichts.'
      }
    ],
    falle: 'Ein Wert gehört an genau eine Stelle. Wer den Preis in die Buchung kopiert, hat nach der ersten Preisänderung zwei verschiedene Preise im System. Und nicht jede Beziehung ist eine Assoziation: Was eine Klasse nur als Parameter bekommt und nicht speichert, ist eine Abhängigkeit.',
    challenge: {
      typ: 'wahl',
      frage: 'Neu im Auftrag: „Jede Villa hat eine eigene Gebühr für die Endreinigung. Sie ändert sich nur, wenn die Villa renoviert wird.“ Wohin gehört sie? Beim Auswählen zeigt der Bauplan den Entwurf so, wie die Antwort ihn vorschlägt.',
      optionen: [
        { t: 'Ein Attribut `endreinigung: int` in der Villa', ok: true, warum: 'Ein Einzelwert, der zu genau einer Villa gehört und kein eigenes Verhalten hat: Attribut. Wie beim Preis steht er so an genau einer Stelle.' },
        { t: 'Eine eigene Klasse `Endreinigung` mit `Villa 1 ──> 1 Endreinigung`', warum: 'Eine Klasse mit nur einem Wert und ohne eigene Aufgabe bläht den Entwurf auf. Klasse wird, was eigene Daten **und** eigenes Verhalten hat.' },
        { t: 'Ein Attribut `endreinigung: int` in der Buchung', warum: 'Dann steht die Gebühr in jeder Buchung als Kopie, obwohl sie zur Villa gehört. Nach einer Renovierung rechnen die offenen Buchungen mit dem alten Wert.' },
        { t: 'Ein Attribut `endreinigung: int` in der Rabattregel', warum: 'Die Regel gilt für alle Villen gleich und wechselt jede Saison. Die Gebühr ist aber je Villa verschieden und bleibt bis zur Renovierung.' }
      ],
      erklaerung: 'Erst fragen: Gehört der Wert zu einem bestimmten Ding? Dann ist er ein Attribut dieses Dings. Eine eigene Klasse lohnt sich erst, wenn es eigene Daten **und** eigenes Verhalten gibt oder wenn sich der Teil unabhängig vom Rest ändert, wie die Rabattregel.'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
