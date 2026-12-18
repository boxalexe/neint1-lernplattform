/*
 * Spielwiese: die drei 2D-Welten und welche Lektion in welcher Welt spielt (docs/spielwiese.md).
 * Klein und immer geladen, damit Lektionen ihre Szenen zählen können. Bühne, Welten und Szenen lädt app.js erst in der Spielwiese.
 */
(function (g) {
  'use strict';
  const A = g.Academy;
  A.spielwiese = {
    // Reihenfolge = Reihenfolge der Karten im Hub; slug steht in der Adresse (#/flug/pseudo-cond)
    welten: [
      { id: 'plane', slug: 'flug', tag: 'FLUGZEUG', titel: 'Küstenflug', farbe: '#22d3ee',
        desc: 'Startbahn, Ausweichen, Landung: Entscheidungen, Schleifen und Algorithmen am Steuerknüppel, über Strand, Palmen und Hochhäusern.' },
      { id: 'villa', slug: 'villa', tag: 'VILLA', titel: 'Neon-Villa', farbe: '#ff3df0',
        desc: 'Vom Bauplan zur Villa: Klasse und Objekt, Kapselung, {static}, Vererbung und Beziehungen zwischen Villa, Besitzer und Zimmern.' },
      { id: 'factory', slug: 'fabrik', tag: 'FABRIK', titel: 'IT-Fabrik', farbe: '#3ddc84',
        desc: 'Grafikkarten, RAM und SSDs auf dem Band: Preise, Listen, Texte, Abläufe, Schnittstellen und Sequenzdiagramme.' }
    ],
    // Lektion → Welten, in denen sie als Szene vorkommt (Szenen-ID: <welt>-<lektion>)
    themen: {
      'pseudo-algo': ['plane', 'factory'],
      'pseudo-hello': ['factory'],
      'pseudo-vars': ['factory', 'plane'],
      'pseudo-ops': ['factory'],
      'pseudo-cond': ['plane', 'factory'],
      'pseudo-loops': ['plane', 'factory'],
      'pseudo-funcs': ['factory', 'villa'],
      'pseudo-coll': ['factory'],
      'pseudo-texte': ['factory', 'plane'],
      'pseudo-schreibtisch': ['plane', 'factory'],
      'pseudo-algos': ['plane', 'factory'],
      'pseudo-sprachen': ['plane', 'factory', 'villa'],
      'pss-rechner': ['factory', 'plane'],
      'pss-planen': ['plane', 'factory', 'villa'],
      'pss-sdlc': ['factory', 'villa'],
      'pss-anforderungen': ['factory', 'villa'],
      'pss-usecase': ['factory'],
      'pss-aktivitaet': ['factory', 'plane'],
      'pss-pap': ['plane', 'factory'],
      'oop-warum': ['villa', 'factory'],
      'oop-kapselung': ['villa', 'factory'],
      'oop-vererbung': ['villa'],
      'oop-poly': ['villa', 'factory'],
      'oop-beziehungen': ['villa'],
      'oop-sequenz': ['factory', 'villa'],
      'oop-entwurf': ['factory', 'villa']
    }
  };
  // Szenen-IDs einer Lektion, z. B. ['plane-pseudo-cond', 'factory-pseudo-cond']
  A.spielSzenen = (lessonId) => (A.spielwiese.themen[lessonId] || []).map((w) => w + '-' + lessonId);
})(typeof window !== 'undefined' ? window : globalThis);
