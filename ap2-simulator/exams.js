/* AP2-Prüfungssimulation — Prüfungsdaten
   Eigenständig erzeugte Aufgaben für Teil 2 der Abschlussprüfung (FIAE und FISI).
   Aufbau wie in ap1-simulator/exams.js; zusätzlich optional "code" je Aufgabe oder Teilaufgabe
   (wird mit fester Einrückung angezeigt). Rubrik-IDs sind über alle Prüfungen eindeutig. */

const EXAMS = [
/* =====================================================================
   FIAE · Teil 1 · Planen eines Softwareproduktes
   ===================================================================== */
{
  examId: "AP2-FIAE-1",
  title: "AP2 Fachinformatik Anwendungsentwicklung — Planen eines Softwareproduktes",
  branche: "FIAE · Planen eines Softwareproduktes",
  themen: ["Stakeholder", "Netzplan", "Kritischer Pfad", "Puffer", "Aktivitätsdiagramm", "Zustandsdiagramm", "REST und HTTP", "Statuscodes", "JSON", "Passwortspeicherung", "Token-Anmeldung", "ISO/IEC 25010", "Barrierefreiheit", "Observer", "Einführungsstrategien"],
  durationMinutes: 90,
  maxPoints: 100,
  disclaimer: "Unverbindliche Übungssimulation. Keine offizielle IHK-Prüfung und keine verbindliche Bewertung.",
  scenario: "Die Griffwerk GmbH betreibt sechs Kletter- und Boulderhallen im Ruhrgebiet und hat rund 9.000 Mitglieder. Bisher werden Kurse telefonisch gebucht, der Einlass läuft über Papierkarten und niemand weiß vor der Anfahrt, wie voll eine Halle gerade ist. Die Geschäftsführung hat deshalb eine neue Plattform beauftragt: Kurse und Zeitfenster sollen online buchbar sein, der Einlass erfolgt per QR-Code am Drehkreuz und Sensoren an den Eingängen liefern die aktuelle Belegung in eine App. Sie arbeiten im Entwicklungsteam der Brückner & Lenz Software GmbH, die das Projekt umsetzt.",
  tasks: [
  {
    id: "1", title: "Projektplanung", points: 24,
    context: "Sie unterstützen die Projektleitung bei der Planung. Für die erste Ausbaustufe liegen folgende Vorgänge vor (Dauer in Arbeitstagen):",
    code:
`Vorgang  Bezeichnung                        Dauer  Vorgänger
A        Anforderungsworkshop                 5     -
B        UX-Konzept und Mockups               8     A
C        Datenmodell                          6     A
D        Backend-Entwicklung                 19     C
E        App-Entwicklung                     18     B, C
F        Anbindung der Zählsensoren          10     C
G        Integrationstest                     6     D, E, F
H        Schulung Hallenpersonal              3     E
I        Inbetriebnahme                       2     G, H`,
    subtasks: [
      { id:"1a", operator:"Nennen und beschreiben Sie", points:6, answerType:"table", required:true,
        prompt:"Nennen Sie drei Stakeholder des Projekts und beschreiben Sie jeweils ein Interesse, das dieser Stakeholder an der neuen Plattform hat.",
        minRequirements:"Drei Stakeholder mit je einem passenden Interesse",
        solution:"Mögliche Stakeholder und Interessen (je 1 Punkt Stakeholder, 1 Punkt Interesse):\n- Geschäftsführung der Griffwerk GmbH: bessere Auslastung der Hallen, weniger Personalaufwand an der Theke, Kosten im Rahmen\n- Mitglieder: Belegung vor der Anfahrt sehen, Kurse jederzeit buchen, schneller Einlass ohne Warten\n- Hallenpersonal (Theke): weniger Telefonate und Barzahlungen, einfache Bedienung, klare Abläufe bei Störungen\n- Trainerinnen und Trainer: aktuelle Teilnehmerlisten, weniger Ausfälle durch Nichterscheinen\n- Datenschutzbeauftragte(r): datensparsame Verarbeitung der Besuchsdaten, Einhaltung der DSGVO\n- Hersteller der Zählsensoren: dokumentierte Schnittstelle, Folgeaufträge\nAndere sinnvolle Stakeholder sind möglich.",
        rubric:[
          {id:"ae1-1a-r1", criterion:"Erster Stakeholder mit passendem Interesse", points:2},
          {id:"ae1-1a-r2", criterion:"Zweiter Stakeholder mit passendem Interesse", points:2},
          {id:"ae1-1a-r3", criterion:"Dritter Stakeholder mit passendem Interesse", points:2}
        ]},
      { id:"1b", operator:"Ermitteln Sie", points:12, answerType:"table", required:true,
        prompt:"Ermitteln Sie für alle Vorgänge den frühesten Anfangszeitpunkt (FAZ), frühesten Endzeitpunkt (FEZ), spätesten Anfangszeitpunkt (SAZ), spätesten Endzeitpunkt (SEZ), den Gesamtpuffer (GP) und den freien Puffer (FP). Das Projekt beginnt zum Zeitpunkt 0. Stellen Sie das Ergebnis als Tabelle dar.",
        minRequirements:"Vorwärtsrechnung, Rückwärtsrechnung, GP und FP für A bis I",
        fallbackValue:"Projektdauer 39 Tage",
        solution:"Vorgang | Dauer | FAZ | FEZ | SAZ | SEZ | GP | FP\nA | 5  | 0  | 5  | 0  | 5  | 0  | 0\nB | 8  | 5  | 13 | 5  | 13 | 0  | 0\nC | 6  | 5  | 11 | 6  | 12 | 1  | 0\nD | 19 | 11 | 30 | 12 | 31 | 1  | 1\nE | 18 | 13 | 31 | 13 | 31 | 0  | 0\nF | 10 | 11 | 21 | 21 | 31 | 10 | 10\nG | 6  | 31 | 37 | 31 | 37 | 0  | 0\nH | 3  | 31 | 34 | 34 | 37 | 3  | 3\nI | 2  | 37 | 39 | 37 | 39 | 0  | 0\n\nVorwärtsrechnung: FAZ = größter FEZ aller Vorgänger (E beginnt erst nach B mit FEZ 13, G erst nach E mit FEZ 31).\nRückwärtsrechnung: SEZ = kleinster SAZ aller Nachfolger (C muss vor D mit SAZ 12 fertig sein).\nGP = SAZ - FAZ, FP = kleinster FAZ der Nachfolger - eigener FEZ.\nEine Darstellung als Netzplan mit Vorgangsknoten statt als Tabelle ist ebenso richtig.",
        rubric:[
          {id:"ae1-1b-r1", criterion:"FAZ und FEZ für A bis E korrekt", points:2},
          {id:"ae1-1b-r2", criterion:"FAZ und FEZ für F bis I korrekt (Projektende 39)", points:2},
          {id:"ae1-1b-r3", criterion:"SAZ und SEZ für G, H, I und E korrekt", points:2},
          {id:"ae1-1b-r4", criterion:"SAZ und SEZ für A, B, C, D und F korrekt (C: SEZ 12)", points:2},
          {id:"ae1-1b-r5", criterion:"Gesamtpuffer aller Vorgänge korrekt", points:2},
          {id:"ae1-1b-r6", criterion:"Freie Puffer korrekt, insbesondere C = 0 und D = 1", points:2}
        ]},
      { id:"1c", operator:"Geben Sie an", points:3, answerType:"text", required:true,
        prompt:"Geben Sie den kritischen Pfad und die Gesamtdauer des Projekts an.",
        minRequirements:"Vorgangsfolge und Dauer",
        fallbackValue:"A - B - E - G - I, 39 Tage",
        solution:"Kritischer Pfad: A - B - E - G - I (alle Vorgänge mit Gesamtpuffer 0).\nGesamtdauer: 39 Arbeitstage.",
        rubric:[
          {id:"ae1-1c-r1", criterion:"Kritischer Pfad A - B - E - G - I", points:2},
          {id:"ae1-1c-r2", criterion:"Projektdauer 39 Tage (Folgefehler berücksichtigen)", points:1}
        ]},
      { id:"1d", operator:"Erläutern Sie", points:3, answerType:"text", required:true,
        prompt:"Erläutern Sie am Beispiel des Vorgangs C den Unterschied zwischen Gesamtpuffer und freiem Puffer.",
        minRequirements:"Beide Begriffe, Bezug auf C",
        solution:"Der Gesamtpuffer gibt an, um wie viele Tage sich ein Vorgang verzögern darf, ohne dass sich das Projektende verschiebt. C hat einen Gesamtpuffer von 1 Tag: Das Projekt endet trotzdem nach 39 Tagen.\nDer freie Puffer gibt an, um wie viele Tage sich ein Vorgang verzögern darf, ohne dass ein direkter Nachfolger später beginnen kann als frühestmöglich. C hat einen freien Puffer von 0: Jede Verzögerung verschiebt den frühesten Beginn von D und F, verbraucht also deren Puffer.",
        rubric:[
          {id:"ae1-1d-r1", criterion:"Gesamtpuffer korrekt erklärt (Bezug Projektende)", points:1},
          {id:"ae1-1d-r2", criterion:"Freier Puffer korrekt erklärt (Bezug frühester Beginn der Nachfolger)", points:1},
          {id:"ae1-1d-r3", criterion:"Werte von C (1 und 0) richtig eingeordnet", points:1}
        ]}
    ]
  },
  {
    id: "2", title: "Modellierung von Abläufen", points: 26,
    context: "Der Einlass in die Hallen und der Lebenszyklus einer Kursbuchung sollen vor der Programmierung mit UML modelliert werden.",
    subtasks: [
      { id:"2a", operator:"Erstellen Sie", points:16, answerType:"diagram_text", required:true,
        prompt:"Für den Einlass wurde folgender Ablauf festgelegt:\n1. Das Mitglied scannt seinen QR-Code am Drehkreuz.\n2. Danach prüft das System gleichzeitig die Gültigkeit des Tickets und ruft die aktuelle Belegung der Halle aus den Sensordaten ab.\n3. Erst wenn beide Schritte abgeschlossen sind, wird ausgewertet: Ist das Ticket ungültig, zeigt das Display „Ticket ungültig“ an und der Ablauf endet.\n4. Ist das Ticket gültig, aber die Höchstbelegung erreicht, zeigt das Display die voraussichtliche Wartezeit an und der Ablauf endet.\n5. Andernfalls wird das Drehkreuz freigegeben. Anschließend werden gleichzeitig der Besuch im Kundenkonto gebucht und der Belegungszähler um eins erhöht.\n6. Nach diesen beiden Schritten zeigt das Display eine Begrüßung an und der Ablauf endet.\n\nErstellen Sie zu diesem Ablauf ein UML-Aktivitätsdiagramm. Beschreiben Sie das Diagramm in Textform (Knoten, Aktionen, Entscheidungen mit Bedingungen, Teilung und Synchronisation, Kanten).",
        minRequirements:"Start, Aktionen, zwei Parallelisierungen, zwei Entscheidungen mit Bedingungen, Endknoten",
        solution:"(Start)\n-> [QR-Code scannen]\n-> Teilung (Fork)\n   | [Ticket prüfen]\n   | [Belegung abrufen]\n-> Synchronisation (Join)\n-> Entscheidung: Ticket gültig?\n   [nein] -> [Meldung „Ticket ungültig“ anzeigen] -> (Ende)\n   [ja] -> Entscheidung: Höchstbelegung erreicht?\n      [ja] -> [Wartezeit anzeigen] -> (Ende)\n      [nein] -> [Drehkreuz freigeben]\n         -> Teilung (Fork)\n            | [Besuch im Kundenkonto buchen]\n            | [Belegungszähler erhöhen]\n         -> Synchronisation (Join)\n         -> [Begrüßung anzeigen] -> (Ende)\n\nStatt drei Endknoten ist auch ein Endknoten mit vorheriger Zusammenführung (Merge) richtig.\nEbenfalls richtig: eine Entscheidung mit drei bewachten Ausgängen ([Ticket ungültig], [gültig und voll], [gültig und frei]) statt zwei aufeinanderfolgender Entscheidungen. Aktivitätsbereiche (Swimlanes) für Mitglied, System und Drehkreuz sind möglich, aber nicht gefordert. Die Reihenfolge der parallelen Aktionen innerhalb einer Teilung ist beliebig.",
        rubric:[
          {id:"ae1-2a-r1", criterion:"Startknoten und Endknoten vorhanden", points:1},
          {id:"ae1-2a-r2", criterion:"Aktion QR-Code scannen vor der ersten Teilung", points:1},
          {id:"ae1-2a-r3", criterion:"Erste Teilung und Synchronisation korrekt", points:2},
          {id:"ae1-2a-r4", criterion:"Ticket prüfen und Belegung abrufen parallel", points:2},
          {id:"ae1-2a-r5", criterion:"Entscheidung Ticket gültig mit Bedingungen und Meldung", points:2},
          {id:"ae1-2a-r6", criterion:"Entscheidung Höchstbelegung mit Bedingungen und Wartezeit", points:2},
          {id:"ae1-2a-r7", criterion:"Drehkreuz freigeben an richtiger Stelle", points:1},
          {id:"ae1-2a-r8", criterion:"Zweite Teilung und Synchronisation korrekt", points:2},
          {id:"ae1-2a-r9", criterion:"Besuch buchen und Zähler erhöhen parallel", points:1},
          {id:"ae1-2a-r10", criterion:"Begrüßung anzeigen und durchgehender Kontrollfluss ohne offene Enden", points:2}
        ]},
      { id:"2b", operator:"Erstellen Sie", points:10, answerType:"diagram_text", required:true,
        prompt:"Für eine Kursbuchung gelten folgende Regeln:\n- Eine neue Buchung hat den Zustand „reserviert“.\n- Geht die Zahlung innerhalb von 24 Stunden ein, wechselt die Buchung in den Zustand „bestätigt“. Geht keine Zahlung ein, wird sie automatisch „verfallen“.\n- Eine reservierte oder bestätigte Buchung kann vom Mitglied storniert werden. Bei der Stornierung einer bestätigten Buchung wird eine Gutschrift erstellt.\n- Nach dem Kurstermin wird eine bestätigte Buchung „abgeschlossen“.\n- „verfallen“, „storniert“ und „abgeschlossen“ sind Endzustände.\n\nErstellen Sie ein UML-Zustandsdiagramm in Textform. Geben Sie an den Übergängen Ereignis, Bedingung oder Aktion an.",
        minRequirements:"Startzustand, fünf Zustände, fünf beschriftete Übergänge, Endzustände",
        solution:"(Start) -> reserviert\nreserviert -> bestätigt : Zahlung eingegangen [innerhalb 24 h]\nreserviert -> verfallen : [24 h ohne Zahlung]\nreserviert -> storniert : Stornierung durch Mitglied\nbestätigt -> storniert : Stornierung durch Mitglied / Gutschrift erstellen\nbestätigt -> abgeschlossen : Kurstermin vorbei\nverfallen -> (Ende), storniert -> (Ende), abgeschlossen -> (Ende)\n\nGleichwertig: den Verfall als Zeitereignis after(24 h) notieren; die drei Endzustände direkt als Endzustände kennzeichnen statt jeweils mit eigenem Endknoten.",
        rubric:[
          {id:"ae1-2b-r1", criterion:"Startzustand mit Übergang nach „reserviert“", points:1},
          {id:"ae1-2b-r2", criterion:"Zustände reserviert und bestätigt", points:1},
          {id:"ae1-2b-r3", criterion:"Zustände verfallen, storniert und abgeschlossen als Endzustände", points:2},
          {id:"ae1-2b-r4", criterion:"Übergang reserviert nach bestätigt mit Ereignis", points:1},
          {id:"ae1-2b-r5", criterion:"Übergang reserviert nach verfallen mit Bedingung", points:1},
          {id:"ae1-2b-r6", criterion:"Übergang reserviert nach storniert", points:1},
          {id:"ae1-2b-r7", criterion:"Übergang bestätigt nach storniert mit Aktion Gutschrift", points:2},
          {id:"ae1-2b-r8", criterion:"Übergang bestätigt nach abgeschlossen", points:1}
        ]}
    ]
  },
  {
    id: "3", title: "Schnittstelle und Sicherheit", points: 25,
    context: "App, Webseite und Hallendisplays greifen über eine REST-Schnittstelle auf das Backend zu. Mitglieder melden sich mit E-Mail-Adresse und Passwort an.",
    subtasks: [
      { id:"3a", operator:"Ergänzen Sie", points:4, answerType:"table", required:true,
        prompt:"Geben Sie für die folgenden Aktionen jeweils eine passende HTTP-Methode und eine sinnvolle URI an.\n1. Alle Kurse der Halle mit der ID 3 abrufen\n2. Für den Kurs 4711 eine neue Buchung anlegen\n3. Die Zahl der freien Plätze des Kurses 4711 ändern\n4. Die Buchung 9001 stornieren",
        minRequirements:"Methode und URI je Aktion",
        solution:"1. GET    /hallen/3/kurse\n2. POST   /kurse/4711/buchungen   (auch POST /buchungen mit Kurs-ID im Body)\n3. PATCH  /kurse/4711   (PUT, wenn der vollständige Kurs übertragen wird)\n4. DELETE /buchungen/9001   (auch PATCH /buchungen/9001 mit dem Status „storniert“, wenn die Buchung für Gutschrift und Nachweis erhalten bleiben soll)\nRessourcen werden als Substantive in der URI benannt, die Aktion ergibt sich aus der Methode. Andere Benennungen (z. B. englisch, mit Präfix /api/v1) sind richtig, solange Ressource und Methode passen.",
        rubric:[
          {id:"ae1-3a-r1", criterion:"GET mit passender URI", points:1},
          {id:"ae1-3a-r2", criterion:"POST mit passender URI", points:1},
          {id:"ae1-3a-r3", criterion:"PATCH oder PUT mit passender URI", points:1},
          {id:"ae1-3a-r4", criterion:"DELETE (oder PATCH auf den Status) mit passender URI", points:1}
        ]},
      { id:"3b", operator:"Geben Sie an", points:4, answerType:"table", required:true,
        prompt:"Geben Sie für die folgenden Fälle einen passenden HTTP-Statuscode mit seiner Bedeutung an.\n1. Die Buchung wurde erfolgreich angelegt.\n2. Die Anfrage enthält kein gültiges Anmelde-Token.\n3. Den angefragten Kurs gibt es nicht.\n4. Der Kurs ist inzwischen ausgebucht, die Buchung widerspricht dem aktuellen Stand.",
        minRequirements:"Je Fall Code und Bedeutung",
        solution:"1. 201 Created (200 OK ist nicht falsch, aber weniger genau)\n2. 401 Unauthorized\n3. 404 Not Found\n4. 409 Conflict (vertretbar auch 422 Unprocessable Content)",
        rubric:[
          {id:"ae1-3b-r1", criterion:"201 Created", points:1},
          {id:"ae1-3b-r2", criterion:"401 Unauthorized", points:1},
          {id:"ae1-3b-r3", criterion:"404 Not Found", points:1},
          {id:"ae1-3b-r4", criterion:"409 Conflict oder fachlich gleichwertig", points:1}
        ]},
      { id:"3c", operator:"Nennen Sie", points:4, answerType:"text", required:true,
        prompt:"Die App erhält beim Abruf eines Kurses die folgende Antwort. Der JSON-Parser bricht mit einem Fehler ab. Nennen Sie zwei Syntaxfehler mit Zeilennummer und geben Sie jeweils die Korrektur an.",
        code:
`1  {
2    "kursId": 4711,
3    "titel": 'Vorstiegskurs Basis',
4    "halle": "Griffwerk Dortmund",
5    "plaetzeFrei": 3,
6    "termine": ["2026-06-02", "2026-06-09",],
7    "trainer": { "name": "M. Okafor" "lizenz": "Trainer C" }
8  }`,
        minRequirements:"Zwei Fehler mit Zeile und Korrektur",
        solution:"Zeile 3: Zeichenketten stehen in JSON in doppelten Anführungszeichen: \"titel\": \"Vorstiegskurs Basis\"\nZeile 6: Nach dem letzten Element eines Arrays steht kein Komma: [\"2026-06-02\", \"2026-06-09\"]\nZeile 7: Zwischen zwei Name-Wert-Paaren fehlt das Komma: \"name\": \"M. Okafor\", \"lizenz\": \"Trainer C\"\nZwei der drei Fehler sind gefordert.",
        rubric:[
          {id:"ae1-3c-r1", criterion:"Erster Fehler mit richtiger Zeile", points:1},
          {id:"ae1-3c-r2", criterion:"Korrektur des ersten Fehlers", points:1},
          {id:"ae1-3c-r3", criterion:"Zweiter Fehler mit richtiger Zeile", points:1},
          {id:"ae1-3c-r4", criterion:"Korrektur des zweiten Fehlers", points:1}
        ]},
      { id:"3d", operator:"Erläutern Sie", points:6, answerType:"text", required:true,
        prompt:"Ein Kollege schlägt vor, die Passwörter der Mitglieder als SHA-256-Hashwert ohne weitere Maßnahmen in der Datenbank zu speichern.\nErläutern Sie, warum Passwörter nicht im Klartext gespeichert werden dürfen, warum der Vorschlag trotzdem nicht ausreicht und wie Passwörter stattdessen gespeichert werden sollten.",
        minRequirements:"Risiko Klartext, Schwäche des einfachen Hashs, geeignetes Verfahren",
        solution:"Klartext: Gelangt die Datenbank durch einen Angriff oder eine Fehlkonfiguration nach außen, sind alle Passwörter sofort lesbar. Weil viele Menschen Passwörter mehrfach verwenden, sind auch andere Konten betroffen.\nEinfacher SHA-256-Hash: SHA-256 ist auf Geschwindigkeit ausgelegt. Angreifer können sehr viele Kandidaten je Sekunde prüfen oder vorberechnete Tabellen (Rainbow Tables) nutzen. Gleiche Passwörter ergeben gleiche Hashwerte.\nGeeignet: ein langsames, speziell für Passwörter entwickeltes Verfahren wie Argon2, bcrypt, scrypt oder PBKDF2 mit einem zufälligen Salt je Passwort und einstellbarem Arbeitsaufwand. Der Salt wird mit dem Hash gespeichert und verhindert vorberechnete Tabellen; der Arbeitsaufwand bremst Brute-Force-Angriffe. Optional zusätzlich ein geheimer Pepper außerhalb der Datenbank.",
        rubric:[
          {id:"ae1-3d-r1", criterion:"Risiko der Klartextspeicherung erläutert", points:2},
          {id:"ae1-3d-r2", criterion:"Schwäche des schnellen, ungesalzenen Hashs erläutert", points:2},
          {id:"ae1-3d-r3", criterion:"Geeignetes Verfahren mit Salt und langsamer Hashfunktion", points:2}
        ]},
      { id:"3e", operator:"Beschreiben Sie", points:4, answerType:"text", required:true,
        prompt:"Nach der Anmeldung arbeitet die App mit einem Zugriffstoken. Beschreiben Sie den Ablauf von der Anmeldung bis zu einer geschützten Anfrage an die Schnittstelle.",
        minRequirements:"Anmeldung, Ausstellung, Mitsenden, Prüfung",
        solution:"1. Die App sendet E-Mail-Adresse und Passwort an den Anmeldeendpunkt.\n2. Der Server prüft die Zugangsdaten und stellt ein Token mit begrenzter Gültigkeit aus: entweder signiert mit den nötigen Angaben (z. B. JWT mit Mitglieds-ID und Ablaufzeit) oder als zufällige Zeichenkette, zu der der Server eine Sitzung gespeichert hat.\n3. Die App bewahrt das Token geschützt auf (z. B. Keychain bzw. Keystore) und sendet es bei jeder weiteren Anfrage im Header mit (Authorization: Bearer <Token>).\n4. Der Server prüft bei jeder Anfrage das Token (Signatur bzw. gespeicherte Sitzung) und die Ablaufzeit und beantwortet die Anfrage nur bei gültigem Token, sonst mit 401.\nAuch richtig: der Ablauf nach OAuth 2.0 bzw. OpenID Connect mit eigenem Anmeldedienst, Access-Token und Refresh-Token.",
        rubric:[
          {id:"ae1-3e-r1", criterion:"Anmeldung mit Zugangsdaten und Prüfung", points:1},
          {id:"ae1-3e-r2", criterion:"Ausstellung eines befristeten Tokens (signiert oder als Sitzungsschlüssel)", points:1},
          {id:"ae1-3e-r3", criterion:"Token wird bei jeder Anfrage mitgesendet", points:1},
          {id:"ae1-3e-r4", criterion:"Server prüft Token und Gültigkeit", points:1}
        ]},
      { id:"3f", operator:"Begründen Sie", points:3, answerType:"text", required:true,
        prompt:"Begründen Sie, warum die Schnittstelle trotz Token ausschließlich über HTTPS erreichbar sein muss.",
        minRequirements:"Bezug auf Mitlesen des Tokens und Schutzziele",
        solution:"Ohne Transportverschlüsselung werden Passwort und Token im Klartext übertragen und können z. B. in einem offenen WLAN mitgelesen werden. Mit einem abgefangenen Token kann ein Angreifer bis zum Ablauf im Namen des Mitglieds handeln (Session Hijacking). TLS sorgt für Vertraulichkeit und Integrität der Daten und weist über das Zertifikat die Echtheit des Servers nach.",
        rubric:[
          {id:"ae1-3f-r1", criterion:"Token und Passwort wären mitlesbar", points:1},
          {id:"ae1-3f-r2", criterion:"Missbrauch eines abgefangenen Tokens beschrieben", points:1},
          {id:"ae1-3f-r3", criterion:"TLS: Vertraulichkeit, Integrität oder Serverauthentizität genannt", points:1}
        ]}
    ]
  },
  {
    id: "4", title: "Qualität, Entwurf und Einführung", points: 25,
    context: "Vor dem Start der Programmierung werden Qualitätsziele, ein Entwurfsmuster für die Belegungsanzeige und die Einführung in den sechs Hallen festgelegt.",
    subtasks: [
      { id:"4a", operator:"Nennen und beschreiben Sie", points:4, answerType:"table", required:true,
        prompt:"Nennen Sie zwei Qualitätsmerkmale nach ISO/IEC 25010, die für die App besonders wichtig sind, und beschreiben Sie zu jedem eine konkrete, überprüfbare Anforderung.",
        minRequirements:"Zwei Merkmale mit je einer prüfbaren Anforderung",
        solution:"Beispiele:\n- Leistungseffizienz: Die Belegungsanzeige ist spätestens 5 Sekunden nach einer Zählung aktualisiert; eine Buchung dauert serverseitig unter 1 Sekunde.\n- Benutzbarkeit: Eine Kursbuchung ist in höchstens drei Schritten abgeschlossen.\n- Sicherheit: Nach fünf falschen Anmeldeversuchen wird das Konto für 15 Minuten gesperrt.\n- Zuverlässigkeit: Verfügbarkeit des Einlasssystems von 99,5 % während der Öffnungszeiten; bei Netzausfall funktioniert der Einlass mit zwischengespeicherten Tickets weiter.\n- Kompatibilität oder Übertragbarkeit: Die App läuft auf den zwei aktuellen Hauptversionen von Android und iOS.\nWeitere Merkmale nach ISO/IEC 25010:2011 sind Funktionale Eignung, Wartbarkeit und Übertragbarkeit. Die Fassung von 2023 benennt einige Merkmale um bzw. ergänzt sie (z. B. Interaktionsfähigkeit statt Benutzbarkeit, Flexibilität statt Übertragbarkeit, neu Betriebssicherheit); beide Fassungen sind richtig.\nWichtig ist, dass die Anforderung messbar formuliert ist.",
        rubric:[
          {id:"ae1-4a-r1", criterion:"Erstes Merkmal aus ISO/IEC 25010", points:1},
          {id:"ae1-4a-r2", criterion:"Dazu prüfbare, konkrete Anforderung", points:1},
          {id:"ae1-4a-r3", criterion:"Zweites Merkmal aus ISO/IEC 25010", points:1},
          {id:"ae1-4a-r4", criterion:"Dazu prüfbare, konkrete Anforderung", points:1}
        ]},
      { id:"4b", operator:"Beschreiben Sie", points:6, answerType:"text", required:true,
        prompt:"Die App muss barrierefrei sein. Beschreiben Sie drei Maßnahmen, mit denen die App auch für Menschen mit Einschränkungen nutzbar wird.",
        minRequirements:"Drei Maßnahmen mit Wirkung",
        solution:"Mögliche Maßnahmen (je 2 Punkte):\n- Ausreichender Farbkontrast zwischen Text und Hintergrund, damit Menschen mit Sehschwäche Inhalte lesen können\n- Informationen nie nur über Farbe vermitteln (z. B. Belegung zusätzlich als Zahl und Text, nicht nur rot/grün), wegen Farbsehschwäche\n- Alle Bedienelemente und Bilder mit Beschriftung bzw. Alternativtext, damit Screenreader sie vorlesen\n- Schriftgröße folgt der Systemeinstellung, Layout bricht bei Vergrößerung nicht\n- Ausreichend große Schaltflächen und Abstände für Menschen mit motorischen Einschränkungen\n- Verständliche Fehlermeldungen mit Hinweis zur Behebung, einfache Sprache\n- Vollständige Bedienbarkeit ohne Wischgesten, z. B. per Tastatur, Schalter- oder Sprachsteuerung\n- Keine Zeitlimits ohne Verlängerungsmöglichkeit, z. B. beim Reservieren eines Kursplatzes\nOrientierung bieten WCAG und BITV 2.0; andere sinnvolle Maßnahmen zählen ebenfalls.",
        rubric:[
          {id:"ae1-4b-r1", criterion:"Erste Maßnahme mit Wirkung", points:2},
          {id:"ae1-4b-r2", criterion:"Zweite Maßnahme mit Wirkung", points:2},
          {id:"ae1-4b-r3", criterion:"Dritte Maßnahme mit Wirkung", points:2}
        ]},
      { id:"4c", operator:"Nennen und beschreiben Sie", points:7, answerType:"text", required:true,
        prompt:"Die Belegung einer Halle wird in der App, auf der Webseite und auf einem Bildschirm am Eingang angezeigt. Jede Anzeige soll sofort aktualisiert werden, wenn sich die Belegung ändert. Später sollen weitere Anzeigen hinzukommen, ohne dass die Klasse für die Belegung geändert werden muss.\nNennen Sie ein geeignetes Entwurfsmuster mit seiner Kategorie und beschreiben Sie, wie es in diesem Fall funktioniert.",
        minRequirements:"Muster, Kategorie, Rollen, Ablauf, Vorteil",
        solution:"Muster: Beobachter (Observer), Kategorie Verhaltensmuster.\nFunktionsweise: Die Klasse für die Belegung einer Halle ist das Subjekt. Sie verwaltet eine Liste von Beobachtern und bietet Methoden zum An- und Abmelden (z. B. anmelden(b), abmelden(b)). Alle Anzeigen implementieren eine gemeinsame Schnittstelle mit einer Methode wie aktualisieren(belegung). Ändert sich der Zählerstand, ruft das Subjekt für jeden angemeldeten Beobachter diese Methode auf (benachrichtigen). Das Subjekt kennt nur die Schnittstelle, nicht die konkreten Anzeigen. Eine neue Anzeige wird einfach als weiterer Beobachter angemeldet, die Belegungsklasse bleibt unverändert (lose Kopplung).\nVertretbar ist auch Publish/Subscribe mit einem Vermittler (Event-Bus oder Nachrichtenbroker) zwischen Belegung und Anzeigen, wenn die Funktionsweise passend beschrieben ist.",
        rubric:[
          {id:"ae1-4c-r1", criterion:"Observer bzw. Beobachter genannt", points:1},
          {id:"ae1-4c-r2", criterion:"Kategorie Verhaltensmuster", points:1},
          {id:"ae1-4c-r3", criterion:"Subjekt verwaltet Beobachter (An- und Abmelden)", points:2},
          {id:"ae1-4c-r4", criterion:"Benachrichtigung aller Beobachter bei Änderung über gemeinsame Schnittstelle", points:2},
          {id:"ae1-4c-r5", criterion:"Neue Anzeigen ohne Änderung am Subjekt (lose Kopplung)", points:1}
        ]},
      { id:"4d", operator:"Beschreiben Sie", points:6, answerType:"table", required:true,
        prompt:"Für die Einführung der Plattform in den sechs Hallen werden die Stichtagsumstellung (Big Bang) und die schrittweise Einführung mit einer Pilothalle diskutiert.\nBeschreiben Sie beide Strategien und nennen Sie zu jeder einen Vorteil und einen Nachteil.",
        minRequirements:"Je Strategie Beschreibung, Vorteil, Nachteil",
        solution:"Stichtagsumstellung: Alle sechs Hallen wechseln an einem Tag vollständig auf das neue System, das alte Verfahren endet.\n- Vorteil: kein Parallelbetrieb, kurze Einführungsphase, einheitlicher Stand in allen Hallen\n- Nachteil: hohes Risiko, Fehler treffen sofort alle Hallen; hoher Schulungs- und Supportbedarf am Stichtag\n\nSchrittweise Einführung mit Pilothalle: Das System startet zuerst in einer Halle, nach Auswertung und Korrekturen folgen die übrigen.\n- Vorteil: Fehler und Bedienprobleme fallen in kleinem Rahmen auf, Erfahrungen fließen in die weiteren Hallen ein\n- Nachteil: längere Einführung, zeitweise zwei Verfahren nebeneinander (z. B. Mitglieder, die mehrere Hallen besuchen)",
        rubric:[
          {id:"ae1-4d-r1", criterion:"Stichtagsumstellung beschrieben", points:1},
          {id:"ae1-4d-r2", criterion:"Vorteil und Nachteil der Stichtagsumstellung", points:2},
          {id:"ae1-4d-r3", criterion:"Schrittweise Einführung beschrieben", points:1},
          {id:"ae1-4d-r4", criterion:"Vorteil und Nachteil der schrittweisen Einführung", points:2}
        ]},
      { id:"4e", operator:"Begründen Sie", points:2, answerType:"text", required:true,
        prompt:"Empfehlen Sie der Griffwerk GmbH eine der beiden Strategien und begründen Sie Ihre Wahl.",
        minRequirements:"Empfehlung mit Bezug zur Situation",
        solution:"Empfehlung: schrittweise Einführung mit einer Pilothalle. Der Einlass ist geschäftskritisch: Funktionieren Drehkreuz oder Sensoren nicht, kommt niemand in die Halle. In einer Halle lassen sich Hardware, Abläufe und Schulung unter echten Bedingungen erproben, bevor alle 9.000 Mitglieder betroffen sind.\nEine begründete Empfehlung für die Stichtagsumstellung ist ebenfalls vertretbar (z. B. wegen einheitlicher Mitgliedskarten in allen Hallen).",
        rubric:[
          {id:"ae1-4e-r1", criterion:"Klare Empfehlung", points:1},
          {id:"ae1-4e-r2", criterion:"Begründung mit Bezug zur Situation", points:1}
        ]}
    ]
  }
  ]
},

/* =====================================================================
   FIAE · Teil 2 · Entwicklung und Umsetzung von Algorithmen
   ===================================================================== */
{
  examId: "AP2-FIAE-2",
  title: "AP2 Fachinformatik Anwendungsentwicklung — Entwicklung und Umsetzung von Algorithmen",
  branche: "FIAE · Entwicklung und Umsetzung von Algorithmen",
  themen: ["Listen von Objekten", "Belegung je Stunde", "Längste Folge", "Testfälle", "Klassendiagramm", "Abstrakte Klasse", "Polymorphie", "Interface", "Schreibtischtest", "Fehlersuche", "Grenzwertanalyse", "Relationales Modell", "SQL JOIN", "LEFT JOIN und GROUP BY", "UPDATE mit Unterabfrage"],
  durationMinutes: 90,
  maxPoints: 100,
  disclaimer: "Unverbindliche Übungssimulation. Keine offizielle IHK-Prüfung und keine verbindliche Bewertung.",
  scenario: "Die Griffwerk GmbH betreibt sechs Kletter- und Boulderhallen im Ruhrgebiet. Ihr Ausbildungsbetrieb, die Brückner & Lenz Software GmbH, entwickelt für den Kunden eine Plattform für Buchung, Einlass und Belegungsanzeige. Sie arbeiten im Team, das die Fachlogik und die Datenbank umsetzt.\n\nDie Aufgaben können in Pseudocode oder einer Programmiersprache Ihrer Wahl gelöst werden. Für Listen stehen die Methoden add(element), get(index) und size() zur Verfügung. Zeichenketten dürfen mit == verglichen werden.",
  tasks: [
  {
    id: "1", title: "Auswertung der Hallenbelegung", points: 28,
    context: "Jeder Hallenbesuch wird als Objekt der Klasse Besuch gespeichert. Für alle Attribute gibt es Get-Methoden. Ein Besuch zählt für jede volle Stunde von beginn bis einschließlich ende - 1. Beispiel: beginn = 17, ende = 20 bedeutet Anwesenheit in den Stunden 17, 18 und 19.",
    code:
`Besuch
- mitgliedsNr : String
- halle       : String
- datum       : Date      // Vergleich mit datum.equals(andererTag)
- beginn      : Integer   // volle Stunde des Eintritts, 0 bis 23
- ende        : Integer   // volle Stunde des Verlassens, 1 bis 24`,
    subtasks: [
      { id:"1a", operator:"Entwickeln Sie", points:12, answerType:"code", required:true,
        prompt:"Entwickeln Sie die Methode ermittleBelegung. Sie liefert ein Array mit 24 Feldern, in dem für jede Stunde des Tages steht, wie viele Personen in der übergebenen Halle am übergebenen Tag anwesend waren.",
        code:
`Integer[] ermittleBelegung(List<Besuch> besuche, String halle, Date tag) {

}`,
        minRequirements:"Array anlegen und initialisieren, Filter, innere Schleife, Rückgabe",
        solution:"Integer[] ermittleBelegung(List<Besuch> besuche, String halle, Date tag) {\n  Integer[] belegung = new Integer[24]\n  for (Integer s = 0; s < 24; s++) {\n    belegung[s] = 0\n  }\n  for (Integer i = 0; i < besuche.size(); i++) {\n    Besuch b = besuche.get(i)\n    if (b.getHalle() == halle && b.getDatum().equals(tag)) {\n      for (Integer s = b.getBeginn(); s < b.getEnde(); s++) {\n        belegung[s] = belegung[s] + 1\n      }\n    }\n  }\n  return belegung\n}\n\nAndere richtige Wege:\n- In Java ist ein int[] automatisch mit 0 belegt; bei Integer[] (Startwert null) ist das Belegen mit 0 nötig.\n- Eine for-each-Schleife über die Besuche.\n- Umgekehrt: äußere Schleife über die 24 Stunden, innere über alle Besuche, gezählt wird bei beginn <= stunde < ende.",
        rubric:[
          {id:"ae2-1a-r1", criterion:"Array mit 24 Feldern angelegt und mit 0 belegt (bei int[] in Java automatisch)", points:2},
          {id:"ae2-1a-r2", criterion:"Schleife über alle Besuche", points:2},
          {id:"ae2-1a-r3", criterion:"Filter auf Halle und Datum", points:3},
          {id:"ae2-1a-r4", criterion:"Stunden von beginn bis ende - 1 gezählt (innere Schleife oder Bedingung)", points:3},
          {id:"ae2-1a-r5", criterion:"Zähler der Stunde erhöht", points:1},
          {id:"ae2-1a-r6", criterion:"Rückgabe des Arrays", points:1}
        ]},
      { id:"1b", operator:"Entwickeln Sie", points:10, answerType:"code", required:true,
        prompt:"Die Hallenleitung möchte wissen, wann die längste zusammenhängende Spitzenzeit eines Tages lag. Eine Stunde gehört zur Spitzenzeit, wenn ihre Belegung mindestens so groß ist wie grenze.\nEntwickeln Sie die Methode laengsteSpitze. Sie gibt ein Array mit zwei Werten zurück: an Index 0 die erste Stunde der längsten Spitzenzeit, an Index 1 ihre Länge in Stunden. Gibt es mehrere gleich lange Spitzenzeiten, gilt die früheste. Gibt es keine, wird {-1, 0} zurückgegeben.",
        code:
`Integer[] laengsteSpitze(Integer[] belegung, Integer grenze) {

}`,
        minRequirements:"Laufende und beste Folge, Zurücksetzen, früheste bei Gleichstand, Rückgabe",
        solution:"Integer[] laengsteSpitze(Integer[] belegung, Integer grenze) {\n  Integer bestStart = -1\n  Integer bestLaenge = 0\n  Integer start = -1\n  Integer laenge = 0\n  for (Integer s = 0; s < belegung.length; s++) {\n    if (belegung[s] >= grenze) {\n      if (laenge == 0) {\n        start = s\n      }\n      laenge = laenge + 1\n      if (laenge > bestLaenge) {   // echt größer: bei Gleichstand bleibt die frühere\n        bestLaenge = laenge\n        bestStart = start\n      }\n    } else {\n      laenge = 0\n    }\n  }\n  return new Integer[] {bestStart, bestLaenge}\n}\n\nAndere richtige Wege:\n- Die laufende Folge erst beim Abbruch mit der besten vergleichen. Dann muss nach der Schleife die letzte Folge noch geprüft werden, sonst fehlt eine Spitzenzeit, die bis 23 Uhr reicht.\n- Für jede Stunde als möglichen Start mit einer inneren Schleife zählen, wie lange die Folge hält (zwei verschachtelte Schleifen).\n- Statt der Startstunde die Endstunde merken und den Start daraus berechnen.",
        rubric:[
          {id:"ae2-1b-r1", criterion:"Variablen für laufende und beste Folge sinnvoll initialisiert (z. B. -1 und 0)", points:2},
          {id:"ae2-1b-r2", criterion:"Schleife über alle Stunden mit Vergleich >= grenze", points:2},
          {id:"ae2-1b-r3", criterion:"Beginn einer neuen Folge gemerkt oder berechnet", points:2},
          {id:"ae2-1b-r4", criterion:"Länge erhöht und bei Unterbrechung zurückgesetzt (oder innere Zählschleife)", points:2},
          {id:"ae2-1b-r5", criterion:"Bei gleicher Länge bleibt die früheste Folge", points:1},
          {id:"ae2-1b-r6", criterion:"Rückgabe der zwei Werte", points:1}
        ]},
      { id:"1c", operator:"Beschreiben Sie", points:6, answerType:"table", required:true,
        prompt:"Beschreiben Sie drei Testfälle für die Methode laengsteSpitze, die unterschiedliche Sonderfälle abdecken. Geben Sie jeweils die Testidee, die Testdaten in Kurzform und das erwartete Ergebnis an.",
        minRequirements:"Drei verschiedene Sonderfälle mit erwartetem Ergebnis",
        solution:"Beispiele (je 2 Punkte, Testidee mit passendem erwarteten Ergebnis):\n- Keine Stunde erreicht die Grenze: alle Werte 10, grenze 50, erwartet {-1, 0}\n- Spitzenzeit reicht bis zum Ende des Tages: Stunden 20 bis 23 über der Grenze, sonst darunter, erwartet {20, 4}\n- Zwei gleich lange Spitzenzeiten: Stunden 10 bis 11 und 17 bis 18 über der Grenze, erwartet {10, 2}\n- Wert genau gleich der Grenze zählt mit: nur Stunde 15 hat genau den Grenzwert, erwartet {15, 1}\n- Ganzer Tag über der Grenze: erwartet {0, 24}",
        rubric:[
          {id:"ae2-1c-r1", criterion:"Erster Testfall mit Daten und richtigem Erwartungswert", points:2},
          {id:"ae2-1c-r2", criterion:"Zweiter, anderer Sonderfall mit richtigem Erwartungswert", points:2},
          {id:"ae2-1c-r3", criterion:"Dritter, anderer Sonderfall mit richtigem Erwartungswert", points:2}
        ]}
    ]
  },
  {
    id: "2", title: "Objektorientierter Entwurf der Tarife", points: 24,
    context: "An der Kasse soll der Eintrittspreis abhängig vom Tarif eines Mitglieds berechnet werden. Im Entwurfsgespräch wurde Folgendes festgelegt:\n- Jedes Mitglied hat eine Mitgliedsnummer, einen Namen und genau einen Tarif. Die Methode bezahleEintritt(datum) liefert den Preis, den sein Tarif für diesen Tag berechnet.\n- Tarif ist eine allgemeine Klasse mit einer Bezeichnung. Von ihr selbst werden keine Objekte erzeugt. Jeder Tarif muss die Methode berechnePreis(datum) anbieten, die einen Preis als Kommazahl liefert.\n- Einzeleintritt: fester Preis, zusätzlich ein Wochenendzuschlag für Samstag und Sonntag.\n- Zehnerkarte: Anzahl der restlichen Eintritte. Solange noch Eintritte übrig sind, kostet ein Besuch nichts und die Anzahl sinkt um eins. Danach gilt ein Einzelpreis.\n- Monatsabo: gültig bis zu einem Datum. Bis dahin kostet ein Besuch nichts, danach gilt ein Tagespreis.\n- Weitere Tarife sollen später ergänzt werden können, ohne die Kasse zu ändern.",
    subtasks: [
      { id:"2a", operator:"Erstellen Sie", points:13, answerType:"diagram_text", required:true,
        prompt:"Erstellen Sie ein UML-Klassendiagramm mit den Klassen Mitglied, Tarif, Einzeleintritt, Zehnerkarte und Monatsabo. Geben Sie Attribute und Methoden mit Datentypen und Sichtbarkeiten sowie die Beziehungen mit Multiplizitäten an. Beschreiben Sie das Diagramm in Textform.",
        minRequirements:"Abstrakte Klasse, drei Unterklassen, Attribute, Methoden, Beziehungen",
        solution:"Mitglied\n- mitgliedsNr : String\n- name : String\n- tarif : Tarif\n+ Mitglied(mitgliedsNr : String, name : String, tarif : Tarif)\n+ bezahleEintritt(datum : Date) : Double\n+ setTarif(tarif : Tarif) : void\n\n{abstract} Tarif\n# bezeichnung : String\n+ {abstract} berechnePreis(datum : Date) : Double\n\nEinzeleintritt (erbt von Tarif)\n- preis : Double\n- wochenendzuschlag : Double\n+ berechnePreis(datum : Date) : Double\n\nZehnerkarte (erbt von Tarif)\n- restEintritte : Integer\n- einzelpreis : Double\n+ berechnePreis(datum : Date) : Double\n\nMonatsabo (erbt von Tarif)\n- gueltigBis : Date\n- tagespreis : Double\n+ berechnePreis(datum : Date) : Double\n\nBeziehungen:\n- Einzeleintritt, Zehnerkarte und Monatsabo erben von Tarif (Generalisierung, Pfeil mit leerer Spitze zu Tarif)\n- Mitglied hat genau einen Tarif: gerichtete Assoziation Mitglied -> Tarif mit Multiplizität 1 auf der Seite von Tarif. Auf der Seite von Mitglied passt 1, weil ein Tarifobjekt den Stand eines Mitglieds hält (z. B. restliche Eintritte); 0..* ist vertretbar, wenn Tarife als gemeinsame Vorlage verstanden werden. Komposition oder Aggregation sind ebenfalls vertretbar.\n\nHinweise: Das Attribut tarif in Mitglied und die Assoziation sind zwei Schreibweisen derselben Beziehung, eine genügt. Datentypen wie double, float oder LocalDate, private Attribute mit Get-Methoden statt protected und zusätzliche Hilfsmethoden (z. B. istWochenende(datum)) sind ebenfalls richtig.",
        rubric:[
          {id:"ae2-2a-r1", criterion:"Tarif als abstrakte Klasse mit abstrakter Methode berechnePreis", points:2},
          {id:"ae2-2a-r2", criterion:"Drei Unterklassen mit Generalisierung zu Tarif", points:3},
          {id:"ae2-2a-r3", criterion:"Attribute der Unterklassen mit Datentypen", points:3},
          {id:"ae2-2a-r4", criterion:"berechnePreis in den Unterklassen überschrieben", points:1},
          {id:"ae2-2a-r5", criterion:"Mitglied mit Attributen und bezahleEintritt", points:2},
          {id:"ae2-2a-r6", criterion:"Beziehung Mitglied zu Tarif mit Multiplizität", points:1},
          {id:"ae2-2a-r7", criterion:"Sichtbarkeiten sinnvoll gesetzt", points:1}
        ]},
      { id:"2b", operator:"Implementieren Sie", points:4, answerType:"code", required:true,
        prompt:"Implementieren Sie die Methode berechnePreis der Klasse Zehnerkarte.",
        minRequirements:"Prüfung, Verringern, Rückgabe beider Fälle",
        solution:"Double berechnePreis(Date datum) {\n  if (restEintritte > 0) {\n    restEintritte = restEintritte - 1\n    return 0.0\n  }\n  return einzelpreis\n}",
        rubric:[
          {id:"ae2-2b-r1", criterion:"Prüfung auf restliche Eintritte", points:1},
          {id:"ae2-2b-r2", criterion:"Anzahl um eins verringert", points:1},
          {id:"ae2-2b-r3", criterion:"Rückgabe 0.0 bei vorhandenem Eintritt", points:1},
          {id:"ae2-2b-r4", criterion:"Rückgabe einzelpreis, wenn verbraucht", points:1}
        ]},
      { id:"2c", operator:"Erläutern Sie", points:4, answerType:"text", required:true,
        prompt:"Die Kasse ruft für jedes Mitglied mitglied.bezahleEintritt(heute) auf, und darin wird tarif.berechnePreis(datum) ausgeführt. Erst zur Laufzeit steht fest, welche Implementierung tatsächlich läuft.\nNennen und erläutern Sie den zugrunde liegenden Mechanismus und seinen Vorteil für spätere Erweiterungen.",
        minRequirements:"Begriff, Erklärung, Vorteil",
        solution:"Polymorphie mit dynamischer bzw. später Bindung: Die Variable tarif hat den Typ der Oberklasse Tarif, verweist aber auf ein Objekt einer Unterklasse. Beim Aufruf von berechnePreis wird zur Laufzeit anhand des tatsächlichen Objekttyps die überschriebene Methode dieser Unterklasse ausgeführt.\nVorteil: Die Kasse braucht keine Fallunterscheidung nach Tarifart. Ein neuer Tarif ist nur eine weitere Unterklasse; Kasse und Mitglied bleiben unverändert (offen für Erweiterung, geschlossen für Änderung).",
        rubric:[
          {id:"ae2-2c-r1", criterion:"Polymorphie bzw. dynamische Bindung genannt", points:1},
          {id:"ae2-2c-r2", criterion:"Auswahl der Methode nach tatsächlichem Objekttyp zur Laufzeit erläutert", points:2},
          {id:"ae2-2c-r3", criterion:"Vorteil: neue Tarife ohne Änderung der Kasse", points:1}
        ]},
      { id:"2d", operator:"Erläutern Sie", points:3, answerType:"text", required:true,
        prompt:"Statt der abstrakten Klasse Tarif könnte auch ein Interface verwendet werden. Erläutern Sie den Unterschied zwischen einer abstrakten Klasse und einem Interface.",
        minRequirements:"Mindestens zwei Unterschiede",
        solution:"- Eine abstrakte Klasse kann Attribute (Zustand, z. B. bezeichnung) und bereits ausprogrammierte Methoden enthalten; ein Interface legt im Kern nur Methodensignaturen fest (in Java seit Version 8 auch default-Methoden, aber keine Instanzattribute).\n- Eine Klasse kann nur von einer Klasse erben, aber beliebig viele Interfaces implementieren.\n- Von beiden können keine Objekte direkt erzeugt werden.\nHier passt die abstrakte Klasse, weil alle Tarife das Attribut bezeichnung teilen.",
        rubric:[
          {id:"ae2-2d-r1", criterion:"Attribute bzw. implementierte Methoden nur in abstrakter Klasse", points:1},
          {id:"ae2-2d-r2", criterion:"Einfachvererbung gegenüber mehreren Interfaces", points:1},
          {id:"ae2-2d-r3", criterion:"Gemeinsamkeit oder begründete Einordnung für Tarif", points:1}
        ]}
    ]
  },
  {
    id: "3", title: "Test der Preisberechnung", points: 20,
    context: "Für Tagesgäste ohne Mitgliedschaft gilt:\n- Der Grundpreis beträgt 14,00 EUR.\n- Kinder unter 14 Jahren zahlen 8,00 EUR.\n- Studierende ab 14 Jahren zahlen 11,00 EUR.\n- Wer im laufenden Monat schon mindestens 10 Besuche hatte, erhält 20 % Treuerabatt auf den jeweiligen Preis.\n- Ein Alter unter 4 oder über 99 ist ungültig; dann wird -1 zurückgegeben.\n\nEin Kollege hat die folgende Methode geschrieben:",
    code:
`Zeile  1  double eintrittspreis(int alter, boolean studierend, int besuche) {
Zeile  2      double preis = 14.0;
Zeile  3      if (alter < 4 || alter > 99) {
Zeile  4          return -1;
Zeile  5      }
Zeile  6      if (alter <= 14) {
Zeile  7          preis = 8.0;
Zeile  8      } else if (studierend) {
Zeile  9          preis = 11.0;
Zeile 10      }
Zeile 11      if (besuche > 10) {
Zeile 12          preis = preis * 0.8;
Zeile 13      }
Zeile 14      return preis;
Zeile 15  }`,
    subtasks: [
      { id:"3a", operator:"Ergänzen Sie", points:10, answerType:"table", required:true,
        prompt:"Ergänzen Sie für die folgenden Testfälle das laut Vorgabe erwartete Ergebnis und das Ergebnis, das die Methode tatsächlich liefert.\nTestfall | alter | studierend | besuche\n1 | 14 | true  | 3\n2 | 30 | false | 10\n3 | 9  | false | 12\n4 | 3  | false | 0\n5 | 25 | true  | 11",
        minRequirements:"Je Testfall erwartetes und tatsächliches Ergebnis",
        solution:"Testfall | erwartet | tatsächlich\n1 | 11,00 | 8,00   (14 Jahre ist kein Kind mehr, aber alter <= 14 greift)\n2 | 11,20 | 14,00  (genau 10 Besuche müssten den Rabatt auslösen)\n3 | 6,40  | 6,40\n4 | -1    | -1\n5 | 8,80  | 8,80",
        rubric:[
          {id:"ae2-3a-r1", criterion:"Testfall 1: erwartet 11,00", points:1},
          {id:"ae2-3a-r2", criterion:"Testfall 1: tatsächlich 8,00", points:1},
          {id:"ae2-3a-r3", criterion:"Testfall 2: erwartet 11,20", points:1},
          {id:"ae2-3a-r4", criterion:"Testfall 2: tatsächlich 14,00", points:1},
          {id:"ae2-3a-r5", criterion:"Testfall 3: erwartet 6,40", points:1},
          {id:"ae2-3a-r6", criterion:"Testfall 3: tatsächlich 6,40", points:1},
          {id:"ae2-3a-r7", criterion:"Testfall 4: erwartet -1", points:1},
          {id:"ae2-3a-r8", criterion:"Testfall 4: tatsächlich -1", points:1},
          {id:"ae2-3a-r9", criterion:"Testfall 5: erwartet 8,80", points:1},
          {id:"ae2-3a-r10", criterion:"Testfall 5: tatsächlich 8,80", points:1}
        ]},
      { id:"3b", operator:"Geben Sie an", points:6, answerType:"table", required:true,
        prompt:"Geben Sie die beiden fehlerhaften Zeilen an und korrigieren Sie sie.",
        minRequirements:"Zwei Zeilennummern mit Korrektur",
        solution:"Zeile 6:  if (alter < 14) {\nZeile 11: if (besuche >= 10) {\nBei ganzen Zahlen gleichwertig: alter <= 13 und besuche > 9.",
        rubric:[
          {id:"ae2-3b-r1", criterion:"Zeile 6 erkannt", points:1},
          {id:"ae2-3b-r2", criterion:"Korrektur alter < 14", points:2},
          {id:"ae2-3b-r3", criterion:"Zeile 11 erkannt", points:1},
          {id:"ae2-3b-r4", criterion:"Korrektur besuche >= 10", points:2}
        ]},
      { id:"3c", operator:"Erläutern Sie", points:4, answerType:"text", required:true,
        prompt:"Beide Fehler hätte eine Grenzwertanalyse gefunden. Erläutern Sie das Verfahren und nennen Sie für die Altersprüfung mindestens vier sinnvolle Testwerte.",
        minRequirements:"Verfahren erklärt, mindestens vier Grenzwerte",
        solution:"Bei der Grenzwertanalyse werden die Eingaben in Bereiche mit gleichem Verhalten eingeteilt (Äquivalenzklassen). Getestet wird gezielt an den Rändern dieser Bereiche, also genau auf der Grenze und direkt daneben, weil dort Fehler wie < statt <= besonders häufig sind.\nTestwerte für das Alter: 3 und 4 (untere Gültigkeitsgrenze), 13 und 14 (Grenze Kind), 99 und 100 (obere Gültigkeitsgrenze). Für den Rabatt entsprechend 9 und 10 Besuche.",
        rubric:[
          {id:"ae2-3c-r1", criterion:"Testen an den Rändern der Bereiche erläutert", points:2},
          {id:"ae2-3c-r2", criterion:"Mindestens vier passende Grenzwerte", points:2}
        ]}
    ]
  },
  {
    id: "4", title: "Datenbank der Kletterrouten", points: 28,
    context: "In den Hallen werden Kletterrouten regelmäßig neu geschraubt. Mitglieder sollen in der App eintragen können, welche Routen sie geklettert haben.",
    subtasks: [
      { id:"4a", operator:"Erstellen Sie", points:12, answerType:"diagram_text", required:true,
        prompt:"Gegeben ist folgendes ER-Modell:\nHalle (1) --- (n) Route\nRoutenbauer (1) --- (n) Route\nMitglied (m) --- (n) Route   Beziehung „klettert“\n\nAus der Ist-Analyse:\n- Zu einer Halle werden Name und Ort gespeichert, zu einem Routenbauer Vor- und Nachname.\n- Eine Route hat eine Grifffarbe, einen Schwierigkeitsgrad als ganze Zahl und ein Schraubdatum.\n- Zu einem Mitglied werden Vorname, Nachname und Geburtsdatum gespeichert.\n- Ein Mitglied kann dieselbe Route mehrfach klettern. Für jede Begehung werden das Datum und der Stil (Toprope oder Vorstieg) erfasst.\n\nÜberführen Sie das Modell in ein relationales Datenmodell in der 3. Normalform. Geben Sie alle Tabellen mit Attributen an und kennzeichnen Sie Primärschlüssel (PK) und Fremdschlüssel (FK).",
        minRequirements:"Fünf Tabellen, Schlüssel, Auflösung der n:m-Beziehung",
        solution:"Halle (HallenID PK, Name, Ort)\nRoutenbauer (RoutenbauerID PK, Vorname, Nachname)\nRoute (RoutenID PK, Farbe, Grad, Schraubdatum, HallenID FK, RoutenbauerID FK)\nMitglied (MitgliedsNr PK, Vorname, Nachname, Geburtsdatum)\nBegehung (BegehungsID PK, MitgliedsNr FK, RoutenID FK, Datum, Stil)\n\nDie n:m-Beziehung „klettert“ wird über die Tabelle Begehung aufgelöst. Weil dieselbe Route mehrfach geklettert werden kann, reicht (MitgliedsNr, RoutenID) als Schlüssel nicht aus: eigener Schlüssel BegehungsID oder zusammengesetzt (MitgliedsNr, RoutenID, Datum), falls nur eine Begehung je Tag erfasst wird.\nEbenfalls richtig: Stil als eigene Tabelle (StilID PK, Bezeichnung) mit Fremdschlüssel in Begehung. Schlüsselnamen und Schreibweise (PK unterstrichen, FK mit Pfeil oder #) sind frei wählbar.",
        rubric:[
          {id:"ae2-4a-r1", criterion:"Tabellen Halle, Routenbauer und Mitglied mit PK und Attributen", points:3},
          {id:"ae2-4a-r2", criterion:"Tabelle Route mit PK und Attributen", points:2},
          {id:"ae2-4a-r3", criterion:"Fremdschlüssel HallenID und RoutenbauerID in Route", points:2},
          {id:"ae2-4a-r4", criterion:"Zwischentabelle Begehung mit tragfähigem PK", points:2},
          {id:"ae2-4a-r5", criterion:"Fremdschlüssel MitgliedsNr und RoutenID in Begehung", points:2},
          {id:"ae2-4a-r6", criterion:"Attribute Datum und Stil in Begehung", points:1}
        ]},
      { id:"4b", operator:"Erstellen Sie", points:4, answerType:"code", required:true,
        prompt:"Für die folgenden Aufgaben ist die Datenbank umgesetzt (Auszug unten, Aktiv = 1 bedeutet, die Route hängt noch).\nErstellen Sie eine SQL-Abfrage, die von allen aktiven Routen der Halle mit dem Namen „Griffwerk Bochum“ mit einem Grad von mindestens 7 die RoutenID, die Farbe und den Grad ausgibt, sortiert nach Grad absteigend.",
        code:
`Halle    (HallenID, Name, Ort)
Route    (RoutenID, HallenID, Farbe, Grad, Schraubdatum, Aktiv)
Mitglied (MitgliedsNr, Vorname, Nachname, Geburtsdatum)
Begehung (BegehungsID, MitgliedsNr, RoutenID, Datum, Stil)`,
        minRequirements:"JOIN, drei Bedingungen, Sortierung",
        solution:"SELECT r.RoutenID, r.Farbe, r.Grad\nFROM Route r\nINNER JOIN Halle h ON r.HallenID = h.HallenID\nWHERE h.Name = 'Griffwerk Bochum'\n  AND r.Aktiv = 1\n  AND r.Grad >= 7\nORDER BY r.Grad DESC;\n\nGleichwertig: die Verknüpfung in der WHERE-Klausel (FROM Route r, Halle h WHERE r.HallenID = h.HallenID ...) oder eine Unterabfrage (WHERE r.HallenID = (SELECT HallenID FROM Halle WHERE Name = 'Griffwerk Bochum')). Aktiv = TRUE ist ebenso richtig.",
        rubric:[
          {id:"ae2-4b-r1", criterion:"Spaltenauswahl und Verknüpfung Route mit Halle", points:1},
          {id:"ae2-4b-r2", criterion:"Bedingung Hallenname", points:1},
          {id:"ae2-4b-r3", criterion:"Bedingungen Aktiv und Grad >= 7", points:1},
          {id:"ae2-4b-r4", criterion:"ORDER BY Grad DESC", points:1}
        ]},
      { id:"4c", operator:"Erstellen Sie", points:6, answerType:"code", required:true,
        prompt:"Erstellen Sie eine SQL-Abfrage, die für jede Halle den Namen und die Anzahl der Begehungen im Mai 2026 ausgibt. Hallen ohne Begehung in diesem Zeitraum sollen mit 0 erscheinen. Sortieren Sie nach der Anzahl absteigend.",
        minRequirements:"LEFT JOIN über zwei Tabellen, Datumsbedingung im JOIN, COUNT auf Spalte, GROUP BY",
        solution:"SELECT h.Name, COUNT(b.BegehungsID) AS AnzahlBegehungen\nFROM Halle h\nLEFT JOIN Route r ON r.HallenID = h.HallenID\nLEFT JOIN Begehung b ON b.RoutenID = r.RoutenID\n     AND b.Datum BETWEEN '2026-05-01' AND '2026-05-31'\nGROUP BY h.HallenID, h.Name\nORDER BY AnzahlBegehungen DESC;\n\nDie Datumsbedingung gehört in die ON-Klausel. Stünde sie in WHERE, fielen Hallen ohne Begehung wieder heraus. COUNT(b.BegehungsID) zählt NULL nicht mit, COUNT(*) würde für solche Hallen 1 liefern.\n\nGleichwertig: b.Datum >= '2026-05-01' AND b.Datum < '2026-06-01' (richtig auch dann, wenn Datum eine Uhrzeit enthält; BETWEEN bis '2026-05-31' verpasst dann Einträge vom 31. Mai nach 0 Uhr), YEAR(b.Datum) = 2026 AND MONTH(b.Datum) = 5 oder eine Unterabfrage je Halle in der SELECT-Liste. Gruppiert wird zusätzlich nach HallenID, weil Namen nicht eindeutig sein müssen.",
        rubric:[
          {id:"ae2-4c-r1", criterion:"LEFT JOIN von Halle über Route zu Begehung", points:2},
          {id:"ae2-4c-r2", criterion:"Datumsbedingung Mai 2026 so, dass Hallen mit 0 erhalten bleiben", points:2},
          {id:"ae2-4c-r3", criterion:"COUNT auf eine Spalte von Begehung", points:1},
          {id:"ae2-4c-r4", criterion:"GROUP BY und ORDER BY korrekt", points:1}
        ]},
      { id:"4d", operator:"Erstellen Sie", points:6, answerType:"code", required:true,
        prompt:"Routen, die seit mehr als 90 Tagen von niemandem geklettert wurden, sollen abgeschraubt werden. Erstellen Sie eine SQL-Anweisung, die bei diesen Routen Aktiv auf 0 setzt. Routen, die erst in den letzten 90 Tagen geschraubt wurden, dürfen nicht betroffen sein.",
        minRequirements:"UPDATE, Unterabfrage, Schutz neuer Routen",
        solution:"UPDATE Route\nSET Aktiv = 0\nWHERE Aktiv = 1\n  AND Schraubdatum < CURRENT_DATE - INTERVAL '90' DAY\n  AND RoutenID NOT IN (\n      SELECT RoutenID\n      FROM Begehung\n      WHERE Datum >= CURRENT_DATE - INTERVAL '90' DAY\n  );\n\nGleichwertig: NOT EXISTS mit korrelierter Unterabfrage (robuster, denn enthält die Unterabfrage ein NULL, liefert NOT IN gar keine Treffer); Datumsfunktionen anderer Systeme wie DATE_SUB(CURDATE(), INTERVAL 90 DAY) oder DATEADD(day, -90, GETDATE()). Ob die Grenze bei genau 90 Tagen mit < oder <= gezogen wird, ist Auslegungssache.",
        rubric:[
          {id:"ae2-4d-r1", criterion:"UPDATE Route SET Aktiv = 0", points:1},
          {id:"ae2-4d-r2", criterion:"Unterabfrage auf Begehungen der letzten 90 Tage", points:2},
          {id:"ae2-4d-r3", criterion:"Verknüpfung mit NOT IN oder NOT EXISTS", points:2},
          {id:"ae2-4d-r4", criterion:"Neue Routen über Schraubdatum ausgenommen", points:1}
        ]}
    ]
  }
  ]
},
/* =====================================================================
   FISI · Teil 1 · Konzeption und Administration von IT-Systemen
   ===================================================================== */
{
  examId: "AP2-FISI-1",
  title: "AP2 Fachinformatik Systemintegration — Konzeption und Administration von IT-Systemen",
  branche: "FISI · Konzeption und Administration von IT-Systemen",
  themen: ["RAID", "Kapazität TB und TiB", "Hot-Spare", "Energiekosten", "Enterprise-SSD", "Hypervisor", "Protokollanalyse", "Cron", "Dateirechte", "SSH-Härtung", "3-2-1-Regel", "Inkrementell und differenziell", "GFS", "RTO und RPO", "SLA-Verfügbarkeit", "Ransomware-sichere Sicherung", "Schreibtischtest", "Fehlersuche", "DIV und MOD", "Plausibilitätsprüfung"],
  durationMinutes: 90,
  maxPoints: 100,
  disclaimer: "Unverbindliche Übungssimulation. Keine offizielle IHK-Prüfung und keine verbindliche Bewertung.",
  scenario: "Die Kreislauf Nord GmbH ist ein Entsorgungs- und Recyclingunternehmen mit Sitz in Hamburg. Sie beschäftigt 260 Mitarbeitende, betreibt sieben Wertstoffhöfe in Hamburg und Schleswig-Holstein und setzt 85 Sammelfahrzeuge mit Telematik ein. Die Wertstoffcontainer melden ihren Füllstand über Sensoren, daraus plant die Disposition die Touren.\nDie Serverlandschaft in der Zentrale ist veraltet und soll erneuert werden. Sie sind Auszubildende bzw. Auszubildender in der IT-Abteilung und unterstützen die Systemadministration.",
  tasks: [
  {
    id: "1", title: "Erneuerung der Serverhardware", points: 26,
    context: "Sechs ältere Server werden durch einen Virtualisierungshost ersetzt. Für die virtuellen Maschinen der Disposition und der Telematikdatenbank sind im Host acht gleiche Enterprise-SSDs mit je 3,84 TB vorgesehen.",
    subtasks: [
      { id:"1a", operator:"Beschreiben Sie", points:3, answerType:"text", required:true,
        prompt:"Der Hersteller schlägt RAID 10 vor. Beschreiben Sie die Funktionsweise von RAID 10.",
        minRequirements:"Spiegelung, Striping, Kombination",
        solution:"RAID 10 kombiniert Spiegelung und Striping: Je zwei Datenträger bilden einen Spiegel (RAID 1), auf jedem Datenträger eines Paares liegen dieselben Daten. Über diese Spiegelpaare werden die Daten blockweise verteilt (RAID 0). Dadurch steigt die Geschwindigkeit, und je Spiegelpaar darf ein Datenträger ausfallen. Die nutzbare Kapazität beträgt die Hälfte der Bruttokapazität.",
        rubric:[
          {id:"si1-1a-r1", criterion:"Spiegelung in Paaren beschrieben", points:1},
          {id:"si1-1a-r2", criterion:"Striping über die Spiegelpaare beschrieben", points:1},
          {id:"si1-1a-r3", criterion:"Ausfallsicherheit oder halbe Nutzkapazität genannt", points:1}
        ]},
      { id:"1b", operator:"Berechnen Sie", points:6, answerType:"number_with_working", required:true,
        prompt:"Berechnen Sie die nutzbare Kapazität der acht SSDs bei RAID 6 und bei RAID 10. Geben Sie die Ergebnisse jeweils in TB und in TiB an (auf zwei Nachkommastellen gerundet). Der Rechenweg ist anzugeben.",
        minRequirements:"Formel je RAID-Level, Umrechnung mit 2 hoch 40",
        fallbackValue:"RAID 6: 20,95 TiB · RAID 10: 13,97 TiB",
        solution:"RAID 6: (8 - 2) x 3,84 TB = 23,04 TB\n23,04 x 10^12 Byte / 2^40 Byte = 20,95 TiB\n\nRAID 10: 8 / 2 x 3,84 TB = 15,36 TB\n15,36 x 10^12 Byte / 2^40 Byte = 13,97 TiB\n\nHersteller geben TB mit Zehnerpotenzen an (1 TB = 10^12 Byte), Betriebssysteme zeigen häufig TiB an (1 TiB = 2^40 Byte = 1.099.511.627.776 Byte).\nGleichwertig: zuerst eine SSD umrechnen (3,84 TB = 3,49 TiB) und dann mit der Zahl der nutzbaren SSDs multiplizieren; kleine Rundungsunterschiede sind unerheblich.",
        rubric:[
          {id:"si1-1b-r1", criterion:"RAID 6: 23,04 TB", points:1},
          {id:"si1-1b-r2", criterion:"RAID 6: Umrechnung auf 20,95 TiB", points:2},
          {id:"si1-1b-r3", criterion:"RAID 10: 15,36 TB", points:1},
          {id:"si1-1b-r4", criterion:"RAID 10: Umrechnung auf 13,97 TiB", points:2}
        ]},
      { id:"1c", operator:"Begründen Sie", points:4, answerType:"text", required:true,
        prompt:"Für die virtuellen Maschinen werden netto mindestens 18 TiB benötigt. Außerdem soll der Ausfall von zwei beliebigen SSDs gleichzeitig verkraftet werden.\nEntscheiden Sie sich begründet für RAID 6 oder RAID 10. Nutzen Sie dazu Ihre Ergebnisse aus 1b.",
        minRequirements:"Entscheidung, Bezug Kapazität, Bezug Ausfallsicherheit",
        solution:"Entscheidung: RAID 6.\nKapazität: RAID 6 liefert 20,95 TiB und erfüllt die 18 TiB, RAID 10 liefert nur 13,97 TiB.\nAusfallsicherheit: RAID 6 verkraftet den Ausfall von zwei beliebigen Datenträgern über zwei Paritäten. RAID 10 verkraftet zwei Ausfälle nur, wenn sie in verschiedenen Spiegelpaaren liegen; fallen beide SSDs eines Paares aus, sind die Daten verloren.\n(Nachteil von RAID 6: langsameres Schreiben durch die doppelte Paritätsberechnung, bei SSDs meist vertretbar.)",
        rubric:[
          {id:"si1-1c-r1", criterion:"Entscheidung für RAID 6", points:1},
          {id:"si1-1c-r2", criterion:"Begründung über die Kapazität (Folgefehler aus 1b beachten)", points:1},
          {id:"si1-1c-r3", criterion:"Begründung: zwei beliebige Ausfälle bei RAID 6", points:1},
          {id:"si1-1c-r4", criterion:"Einschränkung bei RAID 10 (gleiches Spiegelpaar) erkannt", points:1}
        ]},
      { id:"1d", operator:"Erläutern Sie", points:3, answerType:"text", required:true,
        prompt:"Der Host hat einen weiteren freien Einschub. Erläutern Sie, welchen Nutzen eine dort eingesetzte Hot-Spare-SSD hat.",
        minRequirements:"Funktion und Nutzen",
        solution:"Eine Hot-Spare-SSD ist eingebaut, gehört aber im Normalbetrieb keinem Verbund an. Fällt eine SSD aus, beginnt der Controller sofort und ohne Eingriff mit dem Wiederaufbau (Rebuild) auf die Hot-Spare. Dadurch ist die Zeit, in der das RAID geschwächt läuft, deutlich kürzer, weil nicht auf einen Techniker oder ein Ersatzteil gewartet werden muss.",
        rubric:[
          {id:"si1-1d-r1", criterion:"Ersatzdatenträger, der im Normalbetrieb nicht genutzt wird", points:1},
          {id:"si1-1d-r2", criterion:"Automatischer Rebuild nach Ausfall", points:1},
          {id:"si1-1d-r3", criterion:"Nutzen: kürzere Zeit ohne volle Redundanz", points:1}
        ]},
      { id:"1e", operator:"Berechnen Sie", points:6, answerType:"number_with_working", required:true,
        prompt:"Die sechs alten Server nehmen im Dauerbetrieb jeweils durchschnittlich 280 W auf, der neue Host durchschnittlich 650 W. Alle Geräte laufen rund um die Uhr an 365 Tagen. Der Strompreis beträgt 0,32 EUR je kWh.\nBerechnen Sie die jährliche Einsparung an Energie in kWh und an Stromkosten in EUR. Der Rechenweg ist anzugeben.",
        minRequirements:"Leistungsdifferenz, Jahresstunden, kWh, EUR",
        fallbackValue:"9.022,8 kWh · 2.887,30 EUR",
        solution:"Alte Server: 6 x 280 W = 1.680 W\nEinsparung Leistung: 1.680 W - 650 W = 1.030 W = 1,03 kW\nBetriebsstunden: 24 h x 365 = 8.760 h\nEnergie: 1,03 kW x 8.760 h = 9.022,8 kWh\nKosten: 9.022,8 kWh x 0,32 EUR/kWh = 2.887,30 EUR (2.887,296 EUR)\n\nGleichwertig: beide Jahresverbräuche getrennt berechnen (14.716,8 kWh und 5.694 kWh) und die Differenz bilden. Eingesparte Kühlung ist nicht gefordert, ein zusätzlicher Hinweis darauf schadet nicht.",
        rubric:[
          {id:"si1-1e-r1", criterion:"Leistung der alten Server 1.680 W", points:1},
          {id:"si1-1e-r2", criterion:"Differenz 1.030 W", points:1},
          {id:"si1-1e-r3", criterion:"8.760 Stunden je Jahr", points:1},
          {id:"si1-1e-r4", criterion:"Einsparung 9.022,8 kWh", points:2},
          {id:"si1-1e-r5", criterion:"Einsparung 2.887,30 EUR", points:1}
        ]},
      { id:"1f", operator:"Nennen Sie", points:4, answerType:"text", required:true,
        prompt:"Nennen Sie zwei Kriterien, in denen sich Enterprise-SSDs für Server von SSDs für Arbeitsplatzrechner unterscheiden, und erläutern Sie jeweils kurz die Bedeutung für den Serverbetrieb.",
        minRequirements:"Zwei Kriterien mit Bedeutung",
        solution:"Mögliche Kriterien (je 2 Punkte):\n- Schreibfestigkeit (DWPD oder TBW): Server schreiben dauerhaft große Datenmengen, die SSD darf dadurch nicht vorzeitig verschleißen.\n- Schutz bei Stromausfall (Power Loss Protection): Kondensatoren schreiben den Cache bei Stromausfall noch weg, es gehen keine bestätigten Schreibvorgänge verloren.\n- Gleichbleibende Leistung unter Dauerlast (konstante IOPS und Latenz): viele VMs greifen gleichzeitig zu.\n- Schnittstelle und Bauform (SAS oder NVMe U.2/U.3, Hot-Plug): Tausch im laufenden Betrieb, Betrieb am RAID-Controller.\n- Höhere Zuverlässigkeit (MTBF) und längere Garantie.",
        rubric:[
          {id:"si1-1f-r1", criterion:"Erstes Kriterium", points:1},
          {id:"si1-1f-r2", criterion:"Bedeutung des ersten Kriteriums", points:1},
          {id:"si1-1f-r3", criterion:"Zweites Kriterium", points:1},
          {id:"si1-1f-r4", criterion:"Bedeutung des zweiten Kriteriums", points:1}
        ]}
    ]
  },
  {
    id: "2", title: "Administration des Linux-Servers", points: 24,
    context: "Auf dem neuen Host läuft unter anderem eine virtuelle Maschine mit Linux, auf der die Telematikanwendung und ihre Datenbank betrieben werden.",
    subtasks: [
      { id:"2a", operator:"Beschreiben Sie", points:4, answerType:"table", required:true,
        prompt:"Für den neuen Host wird ein Typ-1-Hypervisor eingesetzt. Beschreiben Sie den Unterschied zwischen einem Typ-1- und einem Typ-2-Hypervisor und nennen Sie je ein typisches Einsatzgebiet.",
        minRequirements:"Unterschied in der Schichtung, je ein Einsatzgebiet",
        solution:"Typ 1 (Bare Metal): läuft direkt auf der Hardware, ohne darunterliegendes Betriebssystem. Wenig Verwaltungsaufwand zwischen VM und Hardware, hohe Leistung und Stabilität. Einsatz: Server und Rechenzentren (z. B. VMware ESXi, Proxmox VE mit KVM, Microsoft Hyper-V, Xen).\nTyp 2 (Hosted): läuft als Anwendung auf einem installierten Betriebssystem. Einfach einzurichten, aber zusätzliche Schicht und abhängig vom Gastgeber-Betriebssystem. Einsatz: Test- und Schulungsumgebungen am Arbeitsplatz (z. B. VirtualBox, VMware Workstation).",
        rubric:[
          {id:"si1-2a-r1", criterion:"Typ 1 läuft direkt auf der Hardware", points:1},
          {id:"si1-2a-r2", criterion:"Typ 2 läuft auf einem Betriebssystem", points:1},
          {id:"si1-2a-r3", criterion:"Einsatzgebiet Typ 1", points:1},
          {id:"si1-2a-r4", criterion:"Einsatzgebiet Typ 2", points:1}
        ]},
      { id:"2b", operator:"Ordnen Sie zu", points:6, answerType:"table", required:true,
        prompt:"Im Systemprotokoll der Linux-VM finden Sie die folgenden Meldungen. Wählen Sie drei Meldungen aus und geben Sie jeweils eine wahrscheinliche Ursache und eine geeignete Maßnahme an.",
        code:
`1  telematik-import[2214]: write error on /var/lib/telematik/2026-05.csv: No space left on device
2  backup.sh[3107]: cannot open /srv/export/fahrten.db: Permission denied
3  telematik-api[880]: connect to 127.0.0.1:5432 failed: Connection refused
4  telematik-sync[1290]: TLS handshake with sensor.kreislauf-nord.de failed: certificate has expired`,
        minRequirements:"Drei Meldungen mit Ursache und Maßnahme",
        solution:"1: Dateisystem bzw. Partition /var ist voll (seltener: keine freien Inodes mehr, prüfen mit df -i). Maßnahme: mit df -h und du prüfen, alte Exportdateien oder Protokolle archivieren bzw. löschen, Logrotation einrichten, Volume vergrößern.\n2: Der Benutzer, unter dem backup.sh läuft, hat keine Leserechte auf die Datei. Maßnahme: Rechte mit ls -l prüfen, das Backupkonto in die passende Gruppe aufnehmen oder Rechte gezielt anpassen (nicht pauschal 777).\n3: Auf Port 5432 lauscht kein Dienst, der Datenbankdienst (PostgreSQL) läuft nicht oder lauscht an einer anderen Adresse bzw. einem anderen Port. Maßnahme: Dienststatus mit systemctl status prüfen, Dienst starten und Ursache im Datenbankprotokoll suchen.\n4: Das Zertifikat des Sensorservers ist abgelaufen, oder die Systemzeit der VM ist falsch (Zeitabgleich per NTP prüfen). Maßnahme: Zertifikat erneuern und einspielen, automatische Erneuerung bzw. Überwachung des Ablaufdatums einrichten.\nAndere plausible Ursachen mit passender Maßnahme zählen ebenfalls.",
        rubric:[
          {id:"si1-2b-r1", criterion:"Erste Meldung: Ursache", points:1},
          {id:"si1-2b-r2", criterion:"Erste Meldung: Maßnahme", points:1},
          {id:"si1-2b-r3", criterion:"Zweite Meldung: Ursache", points:1},
          {id:"si1-2b-r4", criterion:"Zweite Meldung: Maßnahme", points:1},
          {id:"si1-2b-r5", criterion:"Dritte Meldung: Ursache", points:1},
          {id:"si1-2b-r6", criterion:"Dritte Meldung: Maßnahme", points:1}
        ]},
      { id:"2c", operator:"Erläutern und ändern Sie", points:4, answerType:"text", required:true,
        prompt:"In der Crontab steht folgende Zeile:\n30 2 * * 1-5 /opt/telematik/export.sh\n\nErläutern Sie, wann das Skript ausgeführt wird. Geben Sie anschließend die Zeile so an, dass das Skript nur noch sonntags um 23:15 Uhr läuft.",
        minRequirements:"Bedeutung der Felder, neue Zeile",
        solution:"Die Felder bedeuten Minute, Stunde, Tag des Monats, Monat, Wochentag. Das Skript läuft montags bis freitags um 02:30 Uhr, an jedem Tag des Monats und in jedem Monat.\nNeue Zeile: 15 23 * * 0 /opt/telematik/export.sh  (Sonntag ist 0; je nach cron-Variante sind auch 7 oder SUN zulässig)",
        rubric:[
          {id:"si1-2c-r1", criterion:"Uhrzeit 02:30 erkannt", points:1},
          {id:"si1-2c-r2", criterion:"Montag bis Freitag erkannt", points:1},
          {id:"si1-2c-r3", criterion:"Minute 15 und Stunde 23 richtig gesetzt", points:1},
          {id:"si1-2c-r4", criterion:"Wochentag 0 oder 7 für Sonntag", points:1}
        ]},
      { id:"2d", operator:"Erläutern Sie", points:6, answerType:"text", required:true,
        prompt:"Die Datei mit den Zugangsdaten zur Datenbank zeigt folgende Rechte:\n-rw-rw-r-- 1 deploy deploy 812 db.conf\n\nErläutern Sie die aktuellen Rechte und das Sicherheitsproblem. Geben Sie anschließend die Befehle an, mit denen root Eigentümer und telematik die Gruppe der Datei wird, der Eigentümer lesen und schreiben darf, die Gruppe nur lesen darf und alle anderen keinen Zugriff haben.",
        minRequirements:"Rechte gelesen, Problem benannt, chown und chmod",
        solution:"Aktuell: Eigentümer deploy lesen und schreiben (rw-), Gruppe deploy lesen und schreiben (rw-), alle anderen lesen (r--).\nProblem: Jedes Benutzerkonto auf dem System, auch kompromittierte Dienste, kann das Datenbankpasswort lesen. Mitglieder der Gruppe können die Datei zusätzlich verändern.\nBefehle:\nchown root:telematik db.conf\nchmod 640 db.conf   (gleichwertig: chmod u=rw,g=r,o= db.conf)\nGleichwertig ist auch chown root db.conf zusammen mit chgrp telematik db.conf. Damit die Anwendung die Datei weiter lesen kann, muss ihr Dienstkonto zur Gruppe telematik gehören.",
        rubric:[
          {id:"si1-2d-r1", criterion:"Aktuelle Rechte für Eigentümer, Gruppe und andere richtig gelesen", points:1},
          {id:"si1-2d-r2", criterion:"Problem: alle können das Passwort lesen", points:1},
          {id:"si1-2d-r3", criterion:"chown root:telematik", points:2},
          {id:"si1-2d-r4", criterion:"chmod 640 oder gleichwertig", points:2}
        ]},
      { id:"2e", operator:"Beschreiben Sie", points:4, answerType:"text", required:true,
        prompt:"Der SSH-Zugang zur VM ist bisher mit Benutzername und Passwort auch für root aus dem gesamten Netz möglich. Beschreiben Sie zwei Maßnahmen zur Härtung des SSH-Zugangs.",
        minRequirements:"Zwei Maßnahmen mit Wirkung",
        solution:"Mögliche Maßnahmen (je 2 Punkte):\n- Anmeldung nur mit Schlüsselpaar, Passwortanmeldung abschalten (PasswordAuthentication no): Passwörter können nicht mehr erraten werden.\n- Direkte root-Anmeldung verbieten (PermitRootLogin no), Administration über persönliche Konten mit sudo: nachvollziehbar, wer was getan hat.\n- Zugriff per Firewall nur aus dem Managementnetz bzw. für bestimmte Konten (AllowUsers) erlauben.\n- Fehlversuche begrenzen, z. B. mit fail2ban: Brute-Force-Angriffe werden gebremst.\n- Zugang nur über VPN oder einen Sprungserver, zusätzlich ein zweiter Faktor.\nNur den Port zu ändern verringert automatisierte Scans, ersetzt aber keine der genannten Maßnahmen.",
        rubric:[
          {id:"si1-2e-r1", criterion:"Erste Maßnahme", points:1},
          {id:"si1-2e-r2", criterion:"Wirkung der ersten Maßnahme", points:1},
          {id:"si1-2e-r3", criterion:"Zweite Maßnahme", points:1},
          {id:"si1-2e-r4", criterion:"Wirkung der zweiten Maßnahme", points:1}
        ]}
    ]
  },
  {
    id: "3", title: "Datensicherung und Verfügbarkeit", points: 25,
    context: "Das Sicherungskonzept wird zusammen mit dem neuen Host überarbeitet. Die Telematikdatenbank umfasst 4 TB. Täglich ändern sich durchschnittlich 2 % des Datenbestands; gehen Sie davon aus, dass sich jeden Tag andere Daten ändern.",
    subtasks: [
      { id:"3a", operator:"Erläutern Sie", points:3, answerType:"text", required:true,
        prompt:"Erläutern Sie die 3-2-1-Regel der Datensicherung.",
        minRequirements:"Alle drei Zahlen erklärt",
        solution:"3: mindestens drei Kopien der Daten (das Original und zwei Sicherungen).\n2: auf mindestens zwei unterschiedlichen Speichermedien bzw. Speichersystemen.\n1: mindestens eine Kopie außer Haus (anderer Brandabschnitt, anderer Standort oder Cloud).\nOft wird die Regel zu 3-2-1-1-0 erweitert: zusätzlich eine Kopie offline oder unveränderbar und 0 Fehler beim Prüfen der Wiederherstellung.",
        rubric:[
          {id:"si1-3a-r1", criterion:"Drei Kopien", points:1},
          {id:"si1-3a-r2", criterion:"Zwei verschiedene Medien", points:1},
          {id:"si1-3a-r3", criterion:"Eine Kopie außer Haus", points:1}
        ]},
      { id:"3b", operator:"Berechnen Sie", points:6, answerType:"number_with_working", required:true,
        prompt:"Sonntags wird eine Vollsicherung erstellt, montags bis samstags jeweils nachts eine weitere Sicherung.\n1. Berechnen Sie das Datenvolumen der sechs Sicherungen von Montag bis Samstag zusammen, einmal bei inkrementeller und einmal bei differenzieller Sicherung.\n2. Am Freitag um 10:00 Uhr fällt der Datenbankserver aus. Geben Sie für beide Verfahren an, welche Sicherungen für die Wiederherstellung benötigt werden.",
        minRequirements:"Tagesänderung, beide Summen, beide Wiederherstellungsketten",
        fallbackValue:"Inkrementell 480 GB · differenziell 1.680 GB",
        solution:"Tägliche Änderung: 2 % von 4 TB = 80 GB\n\nInkrementell: jede Sicherung enthält nur die Änderungen seit der letzten Sicherung.\n6 x 80 GB = 480 GB\n\nDifferenziell: jede Sicherung enthält alle Änderungen seit der letzten Vollsicherung.\n80 + 160 + 240 + 320 + 400 + 480 GB = 1.680 GB\n\nWiederherstellung (letzte Sicherung: Donnerstagnacht):\ninkrementell: Vollsicherung Sonntag + Montag + Dienstag + Mittwoch + Donnerstag (5 Sicherungen)\ndifferenziell: Vollsicherung Sonntag + Donnerstag (2 Sicherungen)",
        rubric:[
          {id:"si1-3b-r1", criterion:"Inkrementell 480 GB", points:2},
          {id:"si1-3b-r2", criterion:"Differenziell 1.680 GB", points:2},
          {id:"si1-3b-r3", criterion:"Wiederherstellungskette inkrementell", points:1},
          {id:"si1-3b-r4", criterion:"Wiederherstellungskette differenziell", points:1}
        ]},
      { id:"3c", operator:"Berechnen Sie", points:4, answerType:"number_with_working", required:true,
        prompt:"Die Sicherungen sollen nach dem Generationenprinzip (Großvater, Vater, Sohn) auf Bänder geschrieben werden:\n- Tagessicherungen montags bis donnerstags, jeweils eine Woche aufbewahrt\n- Wochensicherungen freitags, jeweils vier Wochen aufbewahrt\n- Monatssicherungen, zusätzlich am letzten Freitag eines Monats auf ein eigenes Band, zwölf Monate aufbewahrt\n\nErläutern Sie das Prinzip und berechnen Sie, wie viele Bänder mindestens benötigt werden.",
        minRequirements:"Prinzip, Anzahl je Generation, Summe",
        fallbackValue:"20 Bänder",
        solution:"Prinzip: Es gibt drei Generationen von Sicherungen mit unterschiedlicher Aufbewahrungsdauer. Die Bänder einer Generation werden nach Ablauf ihrer Aufbewahrungszeit wieder überschrieben (Rotation). So stehen sowohl aktuelle als auch weiter zurückliegende Stände zur Verfügung, ohne für jede Sicherung ein neues Band zu brauchen.\n\nSöhne (Tage): 4 Bänder\nVäter (Wochen): 4 Bänder\nGroßväter (Monate): 12 Bänder\nSumme: 20 Bänder\n\nMit Begründung vertretbar: 5 Wochenbänder für Monate mit fünf Freitagen (dann 21) oder ein zusätzliches Band, damit das älteste erst überschrieben wird, wenn die neue Sicherung fertig ist.",
        rubric:[
          {id:"si1-3c-r1", criterion:"Drei Generationen mit unterschiedlicher Aufbewahrung", points:1},
          {id:"si1-3c-r2", criterion:"Rotation bzw. Wiederverwendung der Bänder", points:1},
          {id:"si1-3c-r3", criterion:"Ergebnis 20 Bänder", points:2}
        ]},
      { id:"3d", operator:"Erläutern Sie", points:4, answerType:"text", required:true,
        prompt:"Die Disposition legt fest: Das System darf nach einem Ausfall höchstens vier Stunden nicht verfügbar sein, und es darf höchstens eine Stunde an Daten verloren gehen.\nErläutern Sie die Kennzahlen RTO und RPO, ordnen Sie die Vorgaben zu und beurteilen Sie, ob eine nächtliche Sicherung ausreicht.",
        minRequirements:"Beide Begriffe, Zuordnung, Beurteilung",
        solution:"RTO (Recovery Time Objective): maximal zulässige Zeit vom Ausfall bis zur Wiederherstellung des Betriebs. Hier 4 Stunden.\nRPO (Recovery Point Objective): maximal zulässiger Datenverlust, gemessen als Zeitraum vor dem Ausfall. Hier 1 Stunde.\nBeurteilung: Eine nächtliche Sicherung erfüllt das RPO nicht, im ungünstigsten Fall gehen fast 24 Stunden verloren. Nötig sind zusätzlich z. B. stündliche Snapshots, Sicherung der Transaktionsprotokolle oder eine Replikation der Datenbank. Andere Maßnahmen, die höchstens eine Stunde Datenverlust sicherstellen, zählen ebenfalls.",
        rubric:[
          {id:"si1-3d-r1", criterion:"RTO erklärt und 4 Stunden zugeordnet", points:1},
          {id:"si1-3d-r2", criterion:"RPO erklärt und 1 Stunde zugeordnet", points:1},
          {id:"si1-3d-r3", criterion:"Nächtliche Sicherung reicht nicht (Begründung)", points:1},
          {id:"si1-3d-r4", criterion:"Geeignete zusätzliche Maßnahme", points:1}
        ]},
      { id:"3e", operator:"Berechnen Sie", points:5, answerType:"number_with_working", required:true,
        prompt:"Für den Rechenzentrumsanschluss der Zentrale ist eine Verfügbarkeit von 99,95 % je Monat vereinbart. Ein Monat wird mit 30 Tagen gerechnet.\n1. Berechnen Sie die zulässige Ausfallzeit je Monat in Minuten.\n2. Im Mai war der Anschluss insgesamt 50 Minuten gestört. Berechnen Sie die tatsächliche Verfügbarkeit (zwei Nachkommastellen) und beurteilen Sie, ob die Vereinbarung eingehalten wurde.",
        minRequirements:"Minuten je Monat, zulässige Ausfallzeit, Ist-Verfügbarkeit, Urteil",
        fallbackValue:"21,6 Minuten · 99,88 %",
        solution:"Minuten je Monat: 30 x 24 x 60 = 43.200 min\nZulässige Ausfallzeit: 43.200 min x 0,05 % = 21,6 min\n\nTatsächliche Verfügbarkeit: (43.200 - 50) / 43.200 x 100 % = 99,88 %\nDie Vereinbarung wurde nicht eingehalten, 50 Minuten liegen über den zulässigen 21,6 Minuten.",
        rubric:[
          {id:"si1-3e-r1", criterion:"43.200 Minuten je Monat", points:1},
          {id:"si1-3e-r2", criterion:"Zulässige Ausfallzeit 21,6 Minuten", points:1},
          {id:"si1-3e-r3", criterion:"Tatsächliche Verfügbarkeit 99,88 %", points:2},
          {id:"si1-3e-r4", criterion:"Urteil: Vereinbarung verletzt", points:1}
        ]},
      { id:"3f", operator:"Beschreiben Sie", points:3, answerType:"text", required:true,
        prompt:"Bei einem anderen Entsorger hat eine Schadsoftware nicht nur die Server, sondern auch das per Netzwerk eingebundene Sicherungslaufwerk verschlüsselt.\nBeschreiben Sie, wie die Sicherungen der Kreislauf Nord GmbH davor geschützt werden können.",
        minRequirements:"Ursache und mindestens eine wirksame Maßnahme",
        solution:"Ursache: Das Sicherungsziel war dauerhaft mit Schreibrechten erreichbar, die Schadsoftware konnte es wie jedes andere Laufwerk verschlüsseln.\nMaßnahmen: Offline-Kopie bzw. Air Gap (Band wird nach der Sicherung entnommen), unveränderbare Sicherungen (Immutable Storage, WORM, Object Lock mit Aufbewahrungsfrist), eigene Zugangsdaten für das Sicherungssystem, die nicht im Domänenverbund liegen, und regelmäßige Wiederherstellungstests.",
        rubric:[
          {id:"si1-3f-r1", criterion:"Problem der dauerhaft beschreibbaren Sicherung erkannt", points:1},
          {id:"si1-3f-r2", criterion:"Offline- oder unveränderbare Sicherung", points:1},
          {id:"si1-3f-r3", criterion:"Weitere Maßnahme (getrennte Zugangsdaten, Tests o. ä.)", points:1}
        ]}
    ]
  },
  {
    id: "4", title: "Auswertung der Containersensoren", points: 25,
    context: "Ein Skript wertet die Füllstände der Container eines Wertstoffhofs aus. Laut Vorgabe soll die Funktion die Anzahl der Container mit einem Füllstand von mindestens 80 % ermitteln (sie werden in die nächste Tour eingeplant) und den Index des vollsten Containers zurückgeben. Haben mehrere Container denselben höchsten Füllstand, gilt der erste.\nDie Indizes des Arrays beginnen bei 0.",
    code:
`Zeile  1  funktion pruefeContainer(fuellstand : Integer[])
Zeile  2      anzahl   = 0
Zeile  3      maxIndex = 0
Zeile  4      für i = 1 bis laenge(fuellstand) - 1
Zeile  5          wenn fuellstand[i] > 80 dann
Zeile  6              anzahl = anzahl + 1
Zeile  7          ende wenn
Zeile  8          wenn fuellstand[i] > fuellstand[maxIndex] dann
Zeile  9              maxIndex = i
Zeile 10          ende wenn
Zeile 11      ende für
Zeile 12      gib anzahl, maxIndex zurück
Zeile 13  ende funktion`,
    subtasks: [
      { id:"4a", operator:"Führen Sie durch", points:10, answerType:"table", required:true,
        prompt:"Führen Sie einen Schreibtischtest mit dem Array fuellstand = {35, 82, 64, 91, 80, 12, 77, 91} durch. Tragen Sie für jeden Schleifendurchlauf i, fuellstand[i], anzahl und maxIndex nach dem Durchlauf ein und geben Sie die Rückgabewerte an.",
        minRequirements:"Sieben Durchläufe und Rückgabewerte",
        fallbackValue:"Rückgabe: anzahl 3, maxIndex 3",
        solution:"i | fuellstand[i] | anzahl | maxIndex\n1 | 82 | 1 | 1\n2 | 64 | 1 | 1\n3 | 91 | 2 | 3\n4 | 80 | 2 | 3\n5 | 12 | 2 | 3\n6 | 77 | 2 | 3\n7 | 91 | 3 | 3\n\nRückgabe: anzahl = 3, maxIndex = 3\n(80 wird wegen > 80 nicht gezählt; die zweite 91 ersetzt maxIndex nicht, weil 91 > 91 falsch ist.)",
        rubric:[
          {id:"si1-4a-r1", criterion:"Durchläufe i = 1 und i = 2 korrekt", points:2},
          {id:"si1-4a-r2", criterion:"Durchlauf i = 3 korrekt (maxIndex 3)", points:2},
          {id:"si1-4a-r3", criterion:"Durchläufe i = 4 bis 6 korrekt (80 nicht gezählt)", points:2},
          {id:"si1-4a-r4", criterion:"Durchlauf i = 7 korrekt (maxIndex bleibt 3)", points:2},
          {id:"si1-4a-r5", criterion:"Rückgabewerte 3 und 3", points:2}
        ]},
      { id:"4b", operator:"Geben Sie an", points:6, answerType:"text", required:true,
        prompt:"Die Funktion enthält zwei Fehler gegenüber der Vorgabe. Geben Sie beide Zeilen mit Korrektur an. Begründen Sie, warum einer der beiden Fehler mit den Testdaten aus 4a nicht auffällt.",
        minRequirements:"Zwei Zeilen mit Korrektur, Begründung",
        solution:"Zeile 5: wenn fuellstand[i] >= 80 dann  (mindestens 80 %, mit den Testdaten richtig: anzahl 4)\nZeile 4: für i = 0 bis laenge(fuellstand) - 1  (der erste Container wird sonst nie gezählt)\n\nDer Fehler in Zeile 4 fällt nicht auf, weil der erste Container nur 35 % hat und ohnehin nicht gezählt würde; für maxIndex ist der Start bei 1 unschädlich, weil maxIndex mit 0 vorbelegt ist. Erst ein Testfall mit einem vollen ersten Container (z. B. {95, 10}) deckt den Fehler auf.\nGleichwertig zur Korrektur in Zeile 4: den ersten Container vor der Schleife gesondert prüfen.",
        rubric:[
          {id:"si1-4b-r1", criterion:"Zeile 5 mit Korrektur >= 80", points:2},
          {id:"si1-4b-r2", criterion:"Zeile 4 mit Korrektur Start bei 0", points:2},
          {id:"si1-4b-r3", criterion:"Begründung, warum der Fehler in Zeile 4 nicht auffällt", points:2}
        ]},
      { id:"4c", operator:"Geben Sie an", points:4, answerType:"text", required:true,
        prompt:"Jeder Container hat eine Kennnummer. Die Hunderterstellen geben den Wertstoffhof an, die letzten beiden Stellen die Nummer des Containers auf dem Hof. Beispiel: 512 ist Container 12 auf Wertstoffhof 5.\nGeben Sie die Ausdrücke an, mit denen aus einer Ganzzahl kennung der Hof und die Containernummer berechnet werden, und wenden Sie sie auf die Kennung 708 an.",
        minRequirements:"Ganzzahldivision und Rest, Beispielrechnung",
        solution:"hof = kennung DIV 100   (ganzzahlige Division, in vielen Sprachen kennung / 100 mit Ganzzahlen)\ncontainer = kennung MOD 100   (Rest der Division, kennung % 100)\nKennung 708: hof = 7, container = 8\nAuch richtig: die Kennung als Zeichenkette zerlegen (die letzten zwei Zeichen und der Rest) und in Zahlen umwandeln.",
        rubric:[
          {id:"si1-4c-r1", criterion:"Ausdruck mit ganzzahliger Division", points:1},
          {id:"si1-4c-r2", criterion:"Ausdruck mit Modulo", points:1},
          {id:"si1-4c-r3", criterion:"Hof 7 und Container 8", points:2}
        ]},
      { id:"4d", operator:"Beschreiben Sie", points:5, answerType:"text", required:true,
        prompt:"Die Sensoren senden ihre Messwerte per Mobilfunk. Gelegentlich kommen unsinnige oder veraltete Werte an. Beschreiben Sie zwei Plausibilitätsprüfungen, die das Skript vor der Auswertung durchführen sollte, und wie es mit auffälligen Werten umgehen soll.",
        minRequirements:"Zwei Prüfungen, Umgang mit Fehlwerten",
        solution:"Mögliche Prüfungen (je 2 Punkte):\n- Wertebereich: Der Füllstand muss zwischen 0 und 100 % liegen, negative oder größere Werte sind Messfehler.\n- Aktualität: Der Zeitstempel des letzten Werts darf nicht älter als z. B. zwei Stunden sein, sonst ist der Sensor ausgefallen oder ohne Netz.\n- Sprungprüfung: Ein Container kann sich ohne Leerung nicht in kurzer Zeit von 90 % auf 5 % leeren.\n- Vollständigkeit: Jeder bekannte Container muss einen Wert liefern.\nUmgang (1 Punkt): auffällige Werte nicht in die Tourenplanung übernehmen, protokollieren und die Störung an die Disposition bzw. den Service melden, damit der Sensor geprüft wird.",
        rubric:[
          {id:"si1-4d-r1", criterion:"Erste Plausibilitätsprüfung", points:2},
          {id:"si1-4d-r2", criterion:"Zweite Plausibilitätsprüfung", points:2},
          {id:"si1-4d-r3", criterion:"Sinnvoller Umgang mit auffälligen Werten", points:1}
        ]}
    ]
  }
  ]
},

/* =====================================================================
   FISI · Teil 2 · Analyse und Entwicklung von Netzwerken
   ===================================================================== */
{
  examId: "AP2-FISI-2",
  title: "AP2 Fachinformatik Systemintegration — Analyse und Entwicklung von Netzwerken",
  branche: "FISI · Analyse und Entwicklung von Netzwerken",
  themen: ["VLSM", "Freie Adressen", "IPv6-Präfixe", "SLAAC und DHCPv6", "Link-Local", "VPN", "WAN-Anbindung", "Routingtabelle", "OSPF", "NAT und Portweiterleitung", "Reverse Proxy", "VLAN", "Tagged und untagged", "DHCP-Relay und APIPA", "IEEE 802.1X", "WLAN-Kanäle", "Firewallregeln", "Stateful Inspection", "tracert-Analyse", "Rogue DHCP und DHCP Snooping"],
  durationMinutes: 90,
  maxPoints: 100,
  disclaimer: "Unverbindliche Übungssimulation. Keine offizielle IHK-Prüfung und keine verbindliche Bewertung.",
  scenario: "Die Kreislauf Nord GmbH ist ein Entsorgungs- und Recyclingunternehmen mit Sitz in Hamburg, 260 Mitarbeitenden, sieben Wertstoffhöfen in Hamburg und Schleswig-Holstein und 85 Sammelfahrzeugen mit Telematik.\nDas Netzwerk der Zentrale ist über Jahre gewachsen und wird jetzt neu strukturiert. Die Wertstoffhöfe werden einheitlich angebunden und ein Kundenportal soll aus dem Internet erreichbar sein. Sie sind Auszubildende bzw. Auszubildender in der IT-Abteilung und arbeiten im Netzwerkprojekt mit.",
  tasks: [
  {
    id: "1", title: "Adressierung der Zentrale", points: 27,
    context: "Für die Zentrale steht der Adressbereich 172.20.64.0/20 zur Verfügung. Folgende Netze werden benötigt; sie sollen der Größe nach lückenlos ab der ersten Adresse vergeben werden, jeweils mit dem kleinstmöglichen Präfix.",
    code:
`Netz          VLAN   benötigte Hosts
Verwaltung      10   900
Telematik       20   400
Server          40   200
Telefonie       50   150
Gäste           30   100
Management      99    20`,
    subtasks: [
      { id:"1a", operator:"Ergänzen Sie", points:12, answerType:"table", required:true,
        prompt:"Ergänzen Sie für alle sechs Netze die Netzadresse mit Präfix, den Bereich der nutzbaren Hostadressen und die Broadcastadresse.",
        minRequirements:"Sechs Netze mit Präfix, Hostbereich und Broadcast",
        solution:"Netz | Netzadresse | nutzbare Hosts | Broadcast\nVerwaltung | 172.20.64.0/22 | 172.20.64.1 bis 172.20.67.254 | 172.20.67.255\nTelematik | 172.20.68.0/23 | 172.20.68.1 bis 172.20.69.254 | 172.20.69.255\nServer | 172.20.70.0/24 | 172.20.70.1 bis 172.20.70.254 | 172.20.70.255\nTelefonie | 172.20.71.0/24 | 172.20.71.1 bis 172.20.71.254 | 172.20.71.255\nGäste | 172.20.72.0/25 | 172.20.72.1 bis 172.20.72.126 | 172.20.72.127\nManagement | 172.20.72.128/27 | 172.20.72.129 bis 172.20.72.158 | 172.20.72.159",
        rubric:[
          {id:"si2-1a-r1", criterion:"Verwaltung: Netz und Präfix /22", points:1},
          {id:"si2-1a-r2", criterion:"Verwaltung: Hostbereich und Broadcast", points:1},
          {id:"si2-1a-r3", criterion:"Telematik: Netz und Präfix /23", points:1},
          {id:"si2-1a-r4", criterion:"Telematik: Hostbereich und Broadcast", points:1},
          {id:"si2-1a-r5", criterion:"Server: Netz und Präfix /24", points:1},
          {id:"si2-1a-r6", criterion:"Server: Hostbereich und Broadcast", points:1},
          {id:"si2-1a-r7", criterion:"Telefonie: Netz und Präfix /24", points:1},
          {id:"si2-1a-r8", criterion:"Telefonie: Hostbereich und Broadcast", points:1},
          {id:"si2-1a-r9", criterion:"Gäste: Netz und Präfix /25", points:1},
          {id:"si2-1a-r10", criterion:"Gäste: Hostbereich und Broadcast", points:1},
          {id:"si2-1a-r11", criterion:"Management: Netz und Präfix /27", points:1},
          {id:"si2-1a-r12", criterion:"Management: Hostbereich und Broadcast", points:1}
        ]},
      { id:"1b", operator:"Berechnen Sie", points:2, answerType:"number_with_working", required:true,
        prompt:"Berechnen Sie, wie viele Adressen des Bereichs 172.20.64.0/20 nach der Vergabe noch frei sind.",
        minRequirements:"Gesamtzahl, belegte Adressen, Differenz",
        fallbackValue:"1.888 Adressen",
        solution:"Gesamt: 2^(32 - 20) = 4.096 Adressen\nBelegt: 1.024 + 512 + 256 + 256 + 128 + 32 = 2.208 Adressen\nFrei: 4.096 - 2.208 = 1.888 Adressen (172.20.72.160 bis 172.20.79.255)",
        rubric:[
          {id:"si2-1b-r1", criterion:"Gesamt 4.096 und belegt 2.208", points:1},
          {id:"si2-1b-r2", criterion:"Frei 1.888 (Folgefehler beachten)", points:1}
        ]},
      { id:"1c", operator:"Berechnen Sie", points:3, answerType:"number_with_working", required:true,
        prompt:"Der Provider weist der Kreislauf Nord GmbH das IPv6-Präfix 2001:db8:4a00::/48 zu. Berechnen Sie, wie viele Subnetze mit dem Präfix /64 daraus gebildet werden können.",
        minRequirements:"Bitdifferenz und Ergebnis",
        fallbackValue:"65.536 Subnetze",
        solution:"64 - 48 = 16 Bit für Subnetze\n2^16 = 65.536 Subnetze mit /64",
        rubric:[
          {id:"si2-1c-r1", criterion:"16 Bit Subnetzanteil", points:1},
          {id:"si2-1c-r2", criterion:"65.536 Subnetze", points:2}
        ]},
      { id:"1d", operator:"Geben Sie an", points:4, answerType:"text", required:true,
        prompt:"Als Subnetz-ID (vierter Block) wird die VLAN-ID in hexadezimaler Schreibweise verwendet. Geben Sie die /64-Präfixe für das Gästenetz (VLAN 30) und das Managementnetz (VLAN 99) in gekürzter Schreibweise an.",
        minRequirements:"Umrechnung in Hex, Präfix je VLAN",
        solution:"VLAN 30: 30 dezimal = 1E hexadezimal, Präfix 2001:db8:4a00:1e::/64\nVLAN 99: 99 dezimal = 63 hexadezimal, Präfix 2001:db8:4a00:63::/64",
        rubric:[
          {id:"si2-1d-r1", criterion:"30 = 1E erkannt", points:1},
          {id:"si2-1d-r2", criterion:"Präfix 2001:db8:4a00:1e::/64", points:1},
          {id:"si2-1d-r3", criterion:"99 = 63 erkannt", points:1},
          {id:"si2-1d-r4", criterion:"Präfix 2001:db8:4a00:63::/64", points:1}
        ]},
      { id:"1e", operator:"Beschreiben Sie", points:3, answerType:"text", required:true,
        prompt:"Beschreiben Sie den Unterschied zwischen SLAAC und zustandsbehaftetem DHCPv6 bei der Adressvergabe.",
        minRequirements:"Funktionsweise beider Verfahren",
        solution:"SLAAC: Der Router sendet Router Advertisements mit dem Präfix. Jedes Gerät bildet seine Adresse selbst aus Präfix und Schnittstellenkennung (zufällig oder EUI-64). Es gibt keinen zentralen Überblick, welches Gerät welche Adresse hat.\nZustandsbehaftetes DHCPv6: Ein DHCPv6-Server vergibt die Adressen und führt Buch über die Zuordnung. Dadurch sind feste Zuordnungen, Nachvollziehbarkeit und die Vergabe weiterer Optionen zentral möglich. Das Standardgateway kommt auch hier über das Router Advertisement.\nHäufig kombiniert wird zustandsloses DHCPv6: Adresse per SLAAC, DNS-Server und weitere Optionen per DHCPv6 (alternativ DNS über RDNSS im Router Advertisement).",
        rubric:[
          {id:"si2-1e-r1", criterion:"SLAAC: Gerät bildet Adresse selbst aus Präfix des Routers", points:1},
          {id:"si2-1e-r2", criterion:"DHCPv6: Server vergibt Adressen und speichert Zuordnung", points:1},
          {id:"si2-1e-r3", criterion:"Folge: Nachvollziehbarkeit bzw. zentrale Verwaltung", points:1}
        ]},
      { id:"1f", operator:"Erläutern Sie", points:3, answerType:"text", required:true,
        prompt:"Auf jeder Schnittstelle erscheint zusätzlich eine Adresse, die mit fe80 beginnt. Erläutern Sie Art und Zweck dieser Adresse.",
        minRequirements:"Bezeichnung, Gültigkeit, Zweck",
        solution:"Es ist eine Link-Local-Adresse aus dem Bereich fe80::/10. Jede IPv6-Schnittstelle bildet sie automatisch, auch ohne Router oder DHCP. Sie gilt nur im lokalen Netzsegment und wird nicht geroutet. Sie wird für die Nachbarermittlung (Neighbor Discovery), Router Advertisements und als Next Hop von Routern untereinander genutzt.",
        rubric:[
          {id:"si2-1f-r1", criterion:"Link-Local-Adresse, automatisch gebildet", points:1},
          {id:"si2-1f-r2", criterion:"Nur im lokalen Segment gültig, nicht geroutet", points:1},
          {id:"si2-1f-r3", criterion:"Zweck: Neighbor Discovery oder Router-Kommunikation", points:1}
        ]}
    ]
  },
  {
    id: "2", title: "Anbindung der Wertstoffhöfe und Internet", points: 25,
    context: "Die Wertstoffhöfe sollen über das Internet sicher mit der Zentrale verbunden werden. Außendienstmitarbeitende arbeiten zudem mit Notebooks von unterwegs. Die Firewall der Zentrale hat folgende Schnittstellen:\neth0: internes Netz 172.20.64.0/20\neth1: Internet, eigene Adresse 198.51.100.2/30, Provider-Router 198.51.100.1\neth2: DMZ 192.168.200.0/24\ntun1: Tunnel zum Wertstoffhof Neumünster, Transfernetz 10.255.0.0/30, Gegenstelle 10.255.0.2, dortiges LAN 10.30.1.0/24\ntun2: Tunnel zum Wertstoffhof Norderstedt, Transfernetz 10.255.0.4/30, Gegenstelle 10.255.0.6, dortiges LAN 10.30.2.0/24",
    subtasks: [
      { id:"2a", operator:"Beschreiben Sie", points:5, answerType:"text", required:true,
        prompt:"Beschreiben Sie die VPN-Arten Site-to-Site und Remote Access (End-to-Site) und ordnen Sie sie den beiden Anforderungen der Kreislauf Nord GmbH zu.",
        minRequirements:"Beide Arten beschrieben und zugeordnet",
        solution:"Site-to-Site: Zwei Netze werden dauerhaft über einen verschlüsselten Tunnel zwischen zwei Gateways (Router oder Firewalls) verbunden. Die Endgeräte merken davon nichts und brauchen keine VPN-Software. Zuordnung: Anbindung der Wertstoffhöfe.\nRemote Access: Ein einzelnes Endgerät baut mit einem VPN-Client bei Bedarf einen Tunnel zum VPN-Gateway der Zentrale auf und erhält Zugriff auf das interne Netz. Zuordnung: Notebooks der Außendienstmitarbeitenden.",
        rubric:[
          {id:"si2-2a-r1", criterion:"Site-to-Site beschrieben (Netz zu Netz über Gateways)", points:2},
          {id:"si2-2a-r2", criterion:"Remote Access beschrieben (Endgerät mit Client)", points:2},
          {id:"si2-2a-r3", criterion:"Richtige Zuordnung beider Anforderungen", points:1}
        ]},
      { id:"2b", operator:"Nennen Sie", points:4, answerType:"text", required:true,
        prompt:"Der Wertstoffhof in Kaltenkirchen-Moor liegt außerhalb des Ortes, ein Festnetzanschluss mit ausreichender Bandbreite ist dort nicht verfügbar. Nennen Sie zwei alternative Möglichkeiten der Internetanbindung und jeweils eine Eigenschaft, die bei der Auswahl zu beachten ist.",
        minRequirements:"Zwei Alternativen mit je einer Eigenschaft",
        solution:"Mögliche Alternativen (je 2 Punkte):\n- Mobilfunk (LTE oder 5G) mit Außenantenne: schnell verfügbar, Bandbreite abhängig von Netzabdeckung und Auslastung, Datenvolumen und Vertragsart beachten.\n- Satellitenanbindung (z. B. Netz in niedriger Umlaufbahn): fast überall verfügbar, höhere Latenz bzw. wetterabhängig, freie Sicht zum Himmel nötig.\n- Richtfunk zu einem Standort mit Glasfaser: hohe Bandbreite, benötigt Sichtverbindung und Antennenstandorte.",
        rubric:[
          {id:"si2-2b-r1", criterion:"Erste Alternative", points:1},
          {id:"si2-2b-r2", criterion:"Passende Eigenschaft der ersten Alternative", points:1},
          {id:"si2-2b-r3", criterion:"Zweite Alternative", points:1},
          {id:"si2-2b-r4", criterion:"Passende Eigenschaft der zweiten Alternative", points:1}
        ]},
      { id:"2c", operator:"Ergänzen Sie", points:6, answerType:"table", required:true,
        prompt:"Ergänzen Sie in der statischen Routingtabelle der Firewall in der Zentrale die Einträge für die beiden Wertstoffhöfe und die Standardroute. Geben Sie jeweils Ziel, Präfix, Gateway und Schnittstelle an.",
        code:
`Ziel          Präfix   Gateway        Schnittstelle
172.20.64.0   /20      direkt         eth0
192.168.200.0 /24      direkt         eth2
...`,
        minRequirements:"Drei Einträge mit allen vier Angaben",
        solution:"Ziel | Präfix | Gateway | Schnittstelle\n10.30.1.0 | /24 | 10.255.0.2 | tun1\n10.30.2.0 | /24 | 10.255.0.6 | tun2\n0.0.0.0 | /0 | 198.51.100.1 | eth1\n\nBei routenbasierten VPN-Tunneln genügt als Gateway auch die Tunnelschnittstelle ohne Next-Hop-Adresse. Die Transfernetze 10.255.0.0/30 und 10.255.0.4/30 erscheinen als direkt verbundene Netze automatisch.",
        rubric:[
          {id:"si2-2c-r1", criterion:"Neumünster: Ziel und Präfix", points:1},
          {id:"si2-2c-r2", criterion:"Neumünster: über tun1 (Gateway 10.255.0.2)", points:1},
          {id:"si2-2c-r3", criterion:"Norderstedt: Ziel und Präfix", points:1},
          {id:"si2-2c-r4", criterion:"Norderstedt: über tun2 (Gateway 10.255.0.6)", points:1},
          {id:"si2-2c-r5", criterion:"Standardroute 0.0.0.0/0", points:1},
          {id:"si2-2c-r6", criterion:"Standardroute über 198.51.100.1 und eth1", points:1}
        ]},
      { id:"2d", operator:"Erläutern Sie", points:4, answerType:"text", required:true,
        prompt:"Bei sieben Wertstoffhöfen mit teils zwei Leitungen wird die Pflege statischer Routen aufwendig. Erläutern Sie zwei Vorteile, die der Einsatz des Routingprotokolls OSPF hier bietet.",
        minRequirements:"Zwei Vorteile mit Erläuterung",
        solution:"Mögliche Vorteile (je 2 Punkte):\n- Die Router tauschen ihre Netze automatisch aus; neue Standorte oder Netze müssen nicht auf jedem Router von Hand eingetragen werden.\n- Fällt eine Leitung aus, berechnen die Router automatisch einen anderen Weg (schnelle Konvergenz), z. B. über die Zweitleitung.\n- OSPF ist ein Link-State-Protokoll und bewertet Wege über Kosten auf Basis der Bandbreite, nicht nur über die Anzahl der Router wie RIP; schnellere Leitungen werden bevorzugt.\n- Herstellerunabhängiger Standard, Gliederung in Bereiche (Areas) für große Netze.",
        rubric:[
          {id:"si2-2d-r1", criterion:"Erster Vorteil", points:1},
          {id:"si2-2d-r2", criterion:"Erläuterung des ersten Vorteils", points:1},
          {id:"si2-2d-r3", criterion:"Zweiter Vorteil", points:1},
          {id:"si2-2d-r4", criterion:"Erläuterung des zweiten Vorteils", points:1}
        ]},
      { id:"2e", operator:"Erläutern Sie", points:6, answerType:"text", required:true,
        prompt:"Das neue Kundenportal läuft auf dem Webserver 192.168.200.20 in der DMZ und soll aus dem Internet über die öffentliche Adresse 198.51.100.2 per HTTPS erreichbar sein.\n1. Erläutern Sie, wie alle internen Geräte über die eine öffentliche Adresse gleichzeitig ins Internet gelangen.\n2. Geben Sie die Regel an, die die Firewall für den Zugriff auf das Kundenportal benötigt.\n3. Statt der direkten Weiterleitung wird ein Reverse Proxy vorgeschlagen. Nennen Sie zwei Vorteile.",
        minRequirements:"PAT erklärt, Weiterleitungsregel, zwei Vorteile",
        solution:"1. PAT (NAT mit Portumsetzung, auch NAT Overload oder Masquerading): Die Firewall ersetzt die private Absenderadresse durch 198.51.100.2 und vergibt je Verbindung einen eigenen Quellport. Über eine Tabelle ordnet sie die Antworten anhand des Ports wieder dem richtigen internen Gerät zu.\n2. Portweiterleitung (Destination NAT): Eingehend auf 198.51.100.2 TCP-Port 443 an 192.168.200.20 Port 443 weiterleiten, dazu eine Firewallregel, die genau diesen Verkehr aus dem Internet in die DMZ erlaubt.\n3. Reverse Proxy: Der Webserver ist nicht direkt erreichbar, Anfragen werden vorher geprüft (z. B. Web Application Firewall); TLS-Zertifikate zentral verwalten; mehrere Dienste hinter einer Adresse anhand des Hostnamens verteilen; Lastverteilung und Zwischenspeicher.",
        rubric:[
          {id:"si2-2e-r1", criterion:"Adressumsetzung auf die öffentliche Adresse", points:1},
          {id:"si2-2e-r2", criterion:"Unterscheidung der Verbindungen über Ports und Tabelle", points:1},
          {id:"si2-2e-r3", criterion:"Weiterleitung 198.51.100.2:443 auf 192.168.200.20:443", points:2},
          {id:"si2-2e-r4", criterion:"Zwei Vorteile des Reverse Proxy", points:2}
        ]}
    ]
  },
  {
    id: "3", title: "Switching und WLAN", points: 26,
    context: "In der Zentrale werden die Netze aus Aufgabe 1 als VLANs umgesetzt: 10 Verwaltung, 20 Telematik, 30 Gäste, 40 Server, 50 Telefonie, 99 Management. Das Routing zwischen den VLANs übernimmt der Core-Switch. Der DHCP-Server steht im Servernetz.",
    subtasks: [
      { id:"3a", operator:"Nennen Sie", points:4, answerType:"text", required:true,
        prompt:"Nennen Sie zwei Vorteile der Aufteilung des Netzes in VLANs und erläutern Sie diese kurz.",
        minRequirements:"Zwei Vorteile mit Erläuterung",
        solution:"Mögliche Vorteile (je 2 Punkte):\n- Sicherheit: Netze sind logisch getrennt, Verkehr zwischen ihnen läuft über einen Router oder eine Firewall und lässt sich dort regeln (z. B. Gäste nicht ins Verwaltungsnetz).\n- Kleinere Broadcastdomänen: weniger Broadcastverkehr je Netz, bessere Leistung.\n- Flexibilität: Geräte werden unabhängig vom Standort im Gebäude dem passenden Netz zugeordnet, ohne neue Verkabelung.\n- Priorisierung: z. B. Telefonie im eigenen VLAN mit QoS.",
        rubric:[
          {id:"si2-3a-r1", criterion:"Erster Vorteil", points:1},
          {id:"si2-3a-r2", criterion:"Erläuterung des ersten Vorteils", points:1},
          {id:"si2-3a-r3", criterion:"Zweiter Vorteil", points:1},
          {id:"si2-3a-r4", criterion:"Erläuterung des zweiten Vorteils", points:1}
        ]},
      { id:"3b", operator:"Ergänzen Sie", points:8, answerType:"table", required:true,
        prompt:"Ergänzen Sie für die folgenden Ports eines Etagenswitches den Portmodus (Access oder Trunk) und welche VLANs untagged und welche tagged übertragen werden.\nGi1/0/1: Verbindung zum Core-Switch, alle VLANs\nGi1/0/5: PC in der Buchhaltung\nGi1/0/12: IP-Telefon, an dessen PC-Anschluss ein Verwaltungs-PC hängt (der PC sendet ohne Tag)\nGi1/0/20: WLAN-Access-Point; seine Verwaltungsadresse liegt im Managementnetz und wird ohne Tag erreicht, er strahlt die SSIDs für Telematik und Gäste aus",
        minRequirements:"Modus und VLAN-Zuordnung je Port",
        solution:"Port | Modus | untagged | tagged\nGi1/0/1 | Trunk | (kein oder natives VLAN) | 10, 20, 30, 40, 50, 99\nGi1/0/5 | Access | 10 | keins\nGi1/0/12 | Trunk bzw. Access mit Voice-VLAN | 10 | 50\nGi1/0/20 | Trunk | 99 | 20, 30\n\nBeim Trunk zum Core-Switch ist auch VLAN 99 als natives (untagged) VLAN vertretbar; sicherer ist ein ungenutztes natives VLAN. Bei Gi1/0/12 ist die herstellerübliche Einstellung „Access-Port VLAN 10 mit Voice-VLAN 50“ gleichwertig.",
        rubric:[
          {id:"si2-3b-r1", criterion:"Gi1/0/1: Trunk", points:1},
          {id:"si2-3b-r2", criterion:"Gi1/0/1: alle VLANs tagged", points:1},
          {id:"si2-3b-r3", criterion:"Gi1/0/5: Access", points:1},
          {id:"si2-3b-r4", criterion:"Gi1/0/5: VLAN 10 untagged", points:1},
          {id:"si2-3b-r5", criterion:"Gi1/0/12: Trunk oder Voice-VLAN", points:1},
          {id:"si2-3b-r6", criterion:"Gi1/0/12: 10 untagged, 50 tagged", points:1},
          {id:"si2-3b-r7", criterion:"Gi1/0/20: Trunk", points:1},
          {id:"si2-3b-r8", criterion:"Gi1/0/20: 99 untagged, 20 und 30 tagged", points:1}
        ]},
      { id:"3c", operator:"Erläutern Sie", points:4, answerType:"text", required:true,
        prompt:"Nach der Umstellung erhalten Geräte im Gästenetz Adressen wie 169.254.37.12 und kommen nicht ins Internet. Erläutern Sie, was diese Adresse bedeutet, warum das Problem auftritt und wie es behoben wird.",
        minRequirements:"APIPA, Ursache, Lösung",
        solution:"169.254.0.0/16 ist der APIPA- bzw. Link-Local-Bereich: Das Gerät hat keine Antwort von einem DHCP-Server erhalten und sich selbst eine Adresse gegeben.\nUrsache: DHCP-Anfragen sind Broadcasts und werden vom Router bzw. Layer-3-Switch nicht in andere Netze weitergeleitet. Der DHCP-Server im Servernetz (VLAN 40) erreicht die Anfrage aus VLAN 30 daher nicht.\nLösung: Auf der Layer-3-Schnittstelle des VLAN 30 einen DHCP-Relay-Agenten einrichten (z. B. ip helper-address mit der Adresse des DHCP-Servers), der die Anfragen per Unicast weiterreicht. Auf dem DHCP-Server muss ein Bereich für 172.20.72.0/25 angelegt sein.",
        rubric:[
          {id:"si2-3c-r1", criterion:"APIPA: kein DHCP-Server erreicht", points:1},
          {id:"si2-3c-r2", criterion:"Ursache: Broadcast wird nicht geroutet", points:1},
          {id:"si2-3c-r3", criterion:"Lösung DHCP-Relay bzw. IP-Helper", points:2}
        ]},
      { id:"3d", operator:"Beschreiben Sie", points:5, answerType:"text", required:true,
        prompt:"Auf den Wertstoffhöfen sind Netzwerkdosen in Bereichen zugänglich, in denen sich auch Kundschaft aufhält. Deshalb soll IEEE 802.1X eingeführt werden. Beschreiben Sie die beteiligten Komponenten und wie das Verfahren den Zugriff fremder Geräte verhindert.",
        minRequirements:"Drei Rollen, Ablauf, Wirkung",
        solution:"Supplicant: das Endgerät, das sich mit Zertifikat oder Zugangsdaten ausweist.\nAuthenticator: der Switch (bzw. Access Point), der den Port zunächst gesperrt hält und nur Anmeldeverkehr (EAP) durchlässt.\nAuthentication Server: meist ein RADIUS-Server, der die Anmeldedaten prüft und dem Switch das Ergebnis mitteilt, ggf. mit dem zuzuweisenden VLAN.\nWirkung: Ein fremdes Gerät ohne gültige Anmeldung erhält am Port keinen Zugang ins Netz oder landet in einem abgeschotteten Gäste- bzw. Quarantäne-VLAN.",
        rubric:[
          {id:"si2-3d-r1", criterion:"Supplicant", points:1},
          {id:"si2-3d-r2", criterion:"Authenticator (Switch)", points:1},
          {id:"si2-3d-r3", criterion:"Authentication Server (RADIUS)", points:1},
          {id:"si2-3d-r4", criterion:"Port bleibt bis zur erfolgreichen Anmeldung gesperrt bzw. Fremdgerät ohne Zugang", points:2}
        ]},
      { id:"3e", operator:"Begründen Sie", points:5, answerType:"text", required:true,
        prompt:"In der Fahrzeughalle werden drei Access Points nebeneinander installiert, die auch im 2,4-GHz-Band senden.\n1. Geben Sie geeignete Kanäle für die drei Access Points an und begründen Sie Ihre Wahl.\n2. Beschreiben Sie zwei Maßnahmen, die das Gäste-WLAN vom übrigen Netz und die Gäste untereinander abschotten.",
        minRequirements:"Kanäle mit Begründung, zwei Maßnahmen",
        solution:"1. Kanäle 1, 6 und 11. Im 2,4-GHz-Band überlappen sich benachbarte Kanäle; diese drei liegen weit genug auseinander, sodass sich die Access Points nicht gegenseitig stören. In Europa ist auch die Aufteilung 1, 5, 9 und 13 verbreitet und richtig.\n2. Eigenes VLAN für Gäste mit Firewallregeln, die nur Zugriff ins Internet erlauben; Client-Isolation am Access Point, damit Gästegeräte nicht untereinander kommunizieren; zusätzlich Verschlüsselung mit WPA3 bzw. OWE und ein Captive Portal mit Nutzungsbedingungen.",
        rubric:[
          {id:"si2-3e-r1", criterion:"Überlappungsfreie Kanäle, z. B. 1, 6 und 11", points:1},
          {id:"si2-3e-r2", criterion:"Begründung: nicht überlappende Kanäle", points:1},
          {id:"si2-3e-r3", criterion:"Trennung vom übrigen Netz (VLAN, Firewall)", points:2},
          {id:"si2-3e-r4", criterion:"Client-Isolation oder gleichwertige Maßnahme", points:1}
        ]}
    ]
  },
  {
    id: "4", title: "Sicherheit und Fehlersuche", points: 22,
    context: "Die Firewall zwischen den internen Netzen wird neu konfiguriert. Danach werden Störungsmeldungen aus den Wertstoffhöfen bearbeitet.",
    subtasks: [
      { id:"4a", operator:"Ergänzen Sie", points:8, answerType:"table", required:true,
        prompt:"Ergänzen Sie die acht Lücken (1) bis (8) im Regelwerk. Die Regeln werden von oben nach unten geprüft, die erste passende Regel gilt.\nAnforderungen:\n- Das Verwaltungsnetz darf Webseiten im Internet über HTTPS aufrufen.\n- Das Verwaltungsnetz darf den internen DNS-Server 172.20.70.53 nutzen.\n- Das Verwaltungsnetz darf über den Mailserver 172.20.70.25 Mails versenden (Submission) und per IMAPS abrufen.\n- Nur der Admin-PC 172.20.64.10 darf die Server in der DMZ per SSH verwalten.\n- Alles andere wird verboten.",
        code:
`Nr  Quelle            Ziel              Protokoll  Zielport   Aktion
1   172.20.64.0/22    any               TCP        (1)        erlauben
2   172.20.64.0/22    (2)               (3)        53         erlauben
3   172.20.64.0/22    (4)               TCP        (5)        erlauben
4   (6)               192.168.200.0/24  TCP        (7)        erlauben
5   any               any               any        any        (8)`,
        minRequirements:"Alle acht Lücken",
        solution:"(1) 443\n(2) 172.20.70.53 (bzw. /32)\n(3) UDP (TCP zusätzlich vertretbar)\n(4) 172.20.70.25 (bzw. /32)\n(5) 587 und 993 (für das Versenden auch 465)\n(6) 172.20.64.10/32\n(7) 22\n(8) verwerfen bzw. ablehnen (deny)\nStatt einzelner Adressen sind auch gleichwertige Objektnamen (z. B. DNS-Server) oder die Schreibweise mit /32 richtig.",
        rubric:[
          {id:"si2-4a-r1", criterion:"(1) 443", points:1},
          {id:"si2-4a-r2", criterion:"(2) 172.20.70.53", points:1},
          {id:"si2-4a-r3", criterion:"(3) UDP", points:1},
          {id:"si2-4a-r4", criterion:"(4) 172.20.70.25", points:1},
          {id:"si2-4a-r5", criterion:"(5) 587 (oder 465) und 993", points:1},
          {id:"si2-4a-r6", criterion:"(6) 172.20.64.10/32", points:1},
          {id:"si2-4a-r7", criterion:"(7) 22", points:1},
          {id:"si2-4a-r8", criterion:"(8) verbieten", points:1}
        ]},
      { id:"4b", operator:"Erläutern Sie", points:3, answerType:"text", required:true,
        prompt:"Das Regelwerk enthält keine Regeln für die Antwortpakete, z. B. vom DNS-Server zurück ins Verwaltungsnetz. Erläutern Sie, warum die Verbindungen trotzdem funktionieren, wenn die Firewall mit Stateful Packet Inspection arbeitet.",
        minRequirements:"Verbindungstabelle, Zuordnung der Antworten, Unterschied zu zustandslos",
        solution:"Eine Firewall mit Stateful Packet Inspection merkt sich jede erlaubte Verbindung in einer Zustandstabelle (Adressen, Ports, Protokoll, Status). Antwortpakete, die zu einer eingetragenen Verbindung gehören, werden automatisch durchgelassen. Ein zustandsloser Paketfilter prüft jedes Paket einzeln und bräuchte dafür eigene Regeln für die Rückrichtung, die oft zu weit gefasst sind.",
        rubric:[
          {id:"si2-4b-r1", criterion:"Zustandstabelle der Verbindungen", points:1},
          {id:"si2-4b-r2", criterion:"Antworten zu bekannten Verbindungen werden erlaubt", points:1},
          {id:"si2-4b-r3", criterion:"Abgrenzung zum zustandslosen Filter", points:1}
        ]},
      { id:"4c", operator:"Analysieren Sie", points:6, answerType:"text", required:true,
        prompt:"Der Wertstoffhof Neumünster meldet, dass die Disposition nicht erreichbar ist. Von einem PC in der Zentrale erhalten Sie folgende Ausgaben. Die öffentliche Adresse des Routers in Neumünster ist 203.0.113.18.\nAnalysieren Sie die Ausgaben, grenzen Sie die Fehlerursache ein und nennen Sie einen nächsten Prüfschritt.",
        code:
`C:\\> tracert -d 10.30.1.10
  1    <1 ms    <1 ms    <1 ms   172.20.64.1
  2     *        *        *      Zeitüberschreitung der Anforderung.
  3     *        *        *      Zeitüberschreitung der Anforderung.

C:\\> tracert -d 10.30.2.10
  1    <1 ms    <1 ms    <1 ms   172.20.64.1
  2    14 ms    13 ms    14 ms   10.255.0.6
  3    15 ms    14 ms    15 ms   10.30.2.10

C:\\> ping 203.0.113.18
Antwort von 203.0.113.18: Bytes=32 Zeit=12ms TTL=58   (4 von 4 Antworten)`,
        minRequirements:"Auswertung aller drei Ausgaben, Eingrenzung, Prüfschritt",
        solution:"- Der erste Hop 172.20.64.1 antwortet: PC, LAN und Firewall der Zentrale arbeiten.\n- Nach Norderstedt läuft der Weg vollständig über den Tunnel tun2: Routing und VPN-Funktion der Firewall sind grundsätzlich in Ordnung.\n- Der Router in Neumünster ist über seine öffentliche Adresse erreichbar: Der Internetanschluss in Neumünster funktioniert.\n- Hinter der Firewall kommt in Richtung Neumünster keine Antwort von der Tunnelgegenstelle 10.255.0.2.\nEingrenzung: Der VPN-Tunnel tun1 nach Neumünster ist nicht aufgebaut (oder die Gegenstelle verwirft den Verkehr).\nNächster Schritt: Tunnelstatus und Protokolle auf beiden Seiten prüfen (IKE-Phase 1 und 2, abgelaufenes Zertifikat oder geänderter Pre-Shared Key, geänderte öffentliche IP-Adresse), Tunnel neu aufbauen. Andere sinnvolle Prüfschritte, z. B. die Firewall-Protokolle in Neumünster oder ein Test vom Router in Neumünster aus, zählen ebenfalls.",
        rubric:[
          {id:"si2-4c-r1", criterion:"LAN und Firewall der Zentrale in Ordnung (Hop 1)", points:1},
          {id:"si2-4c-r2", criterion:"Vergleich mit Norderstedt: Routing und VPN grundsätzlich in Ordnung", points:1},
          {id:"si2-4c-r3", criterion:"Internetanschluss Neumünster in Ordnung (Ping)", points:1},
          {id:"si2-4c-r4", criterion:"Ursache auf den Tunnel tun1 eingegrenzt", points:2},
          {id:"si2-4c-r5", criterion:"Sinnvoller nächster Prüfschritt", points:1}
        ]},
      { id:"4d", operator:"Erläutern Sie", points:5, answerType:"text", required:true,
        prompt:"Auf dem Wertstoffhof Norderstedt erhalten einige PCs plötzlich Adressen aus 192.168.0.0/24 mit dem Gateway 192.168.0.1 und haben keinen Zugriff mehr auf das Firmennetz. Im Pausenraum wurde ein privater WLAN-Router an eine Netzwerkdose angeschlossen.\nErläutern Sie den Ablauf einer DHCP-Adressvergabe, warum der Router das Problem verursacht und wie Switches so etwas verhindern können.",
        minRequirements:"DORA, Ursache, Gegenmaßnahme",
        solution:"Ablauf (DORA): Der Client sendet DHCPDISCOVER als Broadcast, Server antworten mit DHCPOFFER, der Client wählt ein Angebot mit DHCPREQUEST, der Server bestätigt mit DHCPACK.\nUrsache: Der private Router arbeitet als eigener DHCP-Server (Rogue DHCP). Weil der Client das erste Angebot annimmt, erhalten manche PCs Adresse und Gateway des fremden Routers.\nGegenmaßnahme: DHCP Snooping auf den Switches. Nur der Port Richtung des echten DHCP-Servers bzw. Relays ist vertrauenswürdig (trusted); DHCP-Angebote an allen anderen Ports werden verworfen. Ergänzend Port Security bzw. 802.1X und ungenutzte Dosen deaktivieren.",
        rubric:[
          {id:"si2-4d-r1", criterion:"Discover und Offer richtig beschrieben", points:1},
          {id:"si2-4d-r2", criterion:"Request und Acknowledge richtig beschrieben", points:1},
          {id:"si2-4d-r3", criterion:"Ursache: fremder DHCP-Server, erstes Angebot wird angenommen", points:1},
          {id:"si2-4d-r4", criterion:"DHCP Snooping mit vertrauenswürdigen Ports (oder gleichwertige Port-Absicherung)", points:2}
        ]}
    ]
  }
  ]
}
];

const RESULT_SCALE = [
  { min: 92, note: 1 }, { min: 81, note: 2 }, { min: 67, note: 3 },
  { min: 50, note: 4 }, { min: 30, note: 5 }, { min: 0,  note: 6 }
];
