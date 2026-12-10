# KI-Labor – Design des Proof of Concept

Stand: 2026-12-09 · Status: **von Jochen freigegeben (2026-12-09)** · Projektname neutral: „KI-Labor“

## 1. Zweck und Hintergrund

Das KI-Labor ist eine spielerische Lernumgebung zu künstlicher Intelligenz, die sich an Apps wie Brilliant orientiert. Der Proof of Concept (PoC) soll das **Management überzeugen**, dass sich die Entwicklung einer produktiven App lohnt. Trotzdem gelten für die Inhalte dieselben Ansprüche wie beim selbstständigen Lernen durch Endnutzer. Die Beispiellektionen müssen also tatsächlich etwas vermitteln.

- **Zielgruppe der späteren App:** Mitarbeiter eines Unternehmens ohne technischen Hintergrund.
- **Lernziel:** ein intuitives, konzeptionelles Verständnis („richtiges Bauchgefühl“) davon, wie KI funktioniert. Dazu gehören Verfahren (überwachtes, unüberwachtes und bestärkendes Lernen: wie sie trainiert werden, worin sie sich unterscheiden, wofür sie sich eignen), Modelle und Risiken. Kein technisches Detailwissen.
- **Erfolgskriterium:** Der Nutzer löst die gestellten Aufgaben richtig.
- Der PoC ist **zum Wegwerfen** gedacht. Die produktive App wird komplett neu entwickelt.

## 2. Ziele, Nicht-Ziele, Anti-Ziele

**Ziele**
- Vier spielbare Lektionen: überwachtes Lernen, unüberwachtes Lernen, bestärkendes Lernen und Bias als Beispiel für Risiken.
- Ein Lernpfad, der den Umfang der späteren App andeutet (Kapitel Verfahren, Modelle, Risiken, mit gedimmten „demnächst“-Themen).
- Konzepte werden über eigenes Tun vermittelt („Du bist die KI“), nicht über Erklärtexte.
- Echte Word Embeddings in Lektion 4, live im Browser gerechnet.

**Nicht-Ziele**
- Erweiterbarkeit über die vier Lektionen hinaus, saubere Architektur für spätere Wiederverwendung.
- Login, gespeicherter Fortschritt, Punkte und Abzeichen über die Sitzung hinaus.
- Mobile Optimierung (Zielgeräte sind Laptop und Beamer).
- Mehrsprachigkeit.

**Anti-Ziele** (was den PoC scheitern ließe, selbst wenn er technisch funktioniert)
- Sichtbare Mathematik: Formeln, Achsen mit Zahlen, Fachjargon ohne Alltagsbezug.
- Vereinfachungen, die Zusammenhänge **falsch** darstellen. Vereinfachen ist erlaubt, Verfälschen nicht.
- Er wirkt wie eine übliche Pflichtschulung, also Text lesen und dann Multiple Choice.
- Er schüchtert Nicht-Techniker ein.
- Er bricht bei der Vorführung, etwa weil etwas aus dem Internet nachgeladen wird oder ein Browser anders reagiert.

## 3. Rahmenbedingungen

- Läuft komplett im Browser, **Start per Doppelklick** auf eine HTML-Datei (`file://`).
- **Nichts aus dem Internet**: keine CDNs, keine Webfonts, keine Online-Dienste.
- **Keine Administratorrechte**, keine Installation.
- **Browser: Microsoft Edge oder Firefox**, beide aktuelle Versionen. Der PoC muss in beiden laufen.
- Daraus folgt: keine ES-Module, kein `fetch`/XHR auf lokale Dateien. Daten und Code werden über klassische `<script src>`-Tags eingebunden.
- Sprache der Oberfläche ist Deutsch. Die App **duzt** den Nutzer.

## 4. Ansätze

### 4.1 Technischer Aufbau (gewählt: B)

| | Ansatz | Abwägung |
|---|---|---|
| A | Alles in einer HTML-Datei, dazu eine Datendatei | Kompakt. Die Wortdaten (~15–20 MB) brauchen aber ohnehin eine eigene Datei, der Vorteil „eine Datei“ entfällt also. |
| **B** | **Ordner mit einfachen Dateien**: Startseite, Stildatei, je ein Skript pro Lektion, Datendatei. Vanilla JS, keine Bibliotheken, kein Bauschritt. | Übersichtlich, lässt sich Lektion für Lektion bauen und testen und erfüllt alle Rahmenbedingungen direkt. Weitergabe als ZIP. |
| C | Framework mit Bauschritt, am Ende zu einer Datei gebündelt | Bequem bei großen Apps, für einen Wegwerf-PoC unnötiger Ballast. |

Entschieden von Jochen: **B**.

### 4.2 Inhaltliche Weichenstellungen (im Gespräch entschieden)

- **Umfang des Rahmens:** gewählt wurde ein Lernpfad mit Ausblick. Verworfen wurden „nur die Lektionen“ (das Management muss sich die App dann selbst vorstellen) und „zusätzlich Punkte und Abzeichen“ (ohne Speicherung nur Fassade).
- **Stil:** gewählt wurde „Labor und Technik“: dunkel, leuchtende Akzente, der Lernpfad sieht aus wie ein Netz. Verworfen wurden „freundlich und verspielt“ und „sachlich und professionell“ (erinnert an Pflichtschulungen).
- **Lektionsauswahl:** gewählt wurden die drei Lernarten plus eine Risiko-Lektion. Verworfen wurde ein Querschnitt mit je einer Lektion aus Verfahren, Modellen und Risiken, denn drei Lernarten in einer Lektion reichen nicht für ein Bauchgefühl.
- **Lektion 1:** gewählt wurden Aliens mit Ablenkern. Verworfen wurden „eindeutig“ (eher Hinsehen als Lernen) und „mit Falle“, bei der ein Merkmal nur zufällig mit der Spezies zusammenfällt (frustriert an dieser Stelle).
- **Lektion 2:** gewählt wurden nur klare Gruppen. Verworfen wurden der Ausreißer (kommt in der späteren App an anderer Stelle) und die Mehrdeutigkeit (verwirrt).
- **Lektion 3:** gewählt wurde „Begrüßung lernen“. Verworfen wurde das Labyrinth: Der Mensch löst es mit dem Kopf statt durch Belohnung, und versteckt wird es zäh.
- **Lektion 4, Stereotyp-Schritt:** gewählt wurden Gleichung **und** Gegenprobe. Nur eine Gleichung könnte Zufall sein, nur die Gegenprobe hat keinen Aha-Moment.
- **Lektion 4, Eingabe:** gewählt wurde zusätzlich ein freies Spielfeld. Nur vorgegebene Wörter würden echte Embeddings überflüssig machen.

## 5. Gestaltung

Grundlage ist der Entwurf C aus dem Brainstorming (`.superpowers/brainstorm/…/content/stilrichtung.html`).

- Dunkler Hintergrund (Nachtblau, etwa `#0B1020` bis `#1A2240`), leuchtende Akzente in **Cyan** (`#22D3EE`, erledigt/positiv) und **Violett** (`#A78BFA`, aktuell/Aktion), dazu Pink (`#F472B6`) als zweite Datenfarbe.
- Schrift: **Bahnschrift** (auf Windows vorinstalliert) für Überschriften und Labels, **Segoe UI** für Fließtext. Fallback ist `system-ui`. Keine Webfonts.
- **Beamer-tauglich:** Linien und Schrift kräftiger als im Entwurf. Fließtext mindestens 16 px, Überschriften mindestens 22 px, hoher Kontrast. Kein wichtiger Inhalt nur über Leuchteffekte.
- **Ton:** warm und alltagsnah, du-Form, kurze Sätze. Die Technik-Optik ist Kulisse und darf nicht zur Hürde werden.
- Zielauflösung 1366×768 bis 1920×1080, Laptop und Beamer. Bedienung per Maus. Drag & Drop über Pointer-Events (funktioniert dadurch auch mit Touch).

## 6. App-Struktur

### 6.1 Startseite = Lernpfad

- Oben steht eine kurze Begrüßung (ein bis zwei Sätze, worum es im KI-Labor geht).
- Der Lernpfad ist ein Netz aus Knoten, gegliedert in drei Kapitel. **Titel und Themen** (von Jochen bestätigt):
  - **Verfahren:** ① Überwachtes Lernen · ② Unüberwachtes Lernen · ③ Bestärkendes Lernen · ○ Auffälligkeiten finden *(demnächst)*
  - **Modelle:** ○ Wie ein neuronales Netz lernt · ○ Wie Sprachmodelle Texte schreiben · ○ Wie KI Bilder erkennt *(alle demnächst)*
  - **Risiken:** ④ Wenn KI Vorurteile lernt (Bias) · ○ Sensible Daten in Prompts · ○ Erfundene Antworten (Halluzinationen) *(demnächst)*
- **Name und Branding:** neutral „KI-Labor“, kein Firmenname, kein Logo (Entscheidung von Jochen).
- Spielbare Knoten leuchten, „demnächst“-Knoten sind gedimmt und gestrichelt und lassen sich nicht anklicken. Ein Tooltip zeigt „demnächst“.
- **Alle vier spielbaren Lektionen sind jederzeit startbar.** Die empfohlene Reihenfolge ist sichtbar, aber nicht erzwungen, denn bei einer Vorführung will man direkt springen können. *(Entscheidung des Builders bzw. von Claude.)*
- Wer eine Lektion abschließt, bekommt im Lernpfad einen erledigten, cyanfarben leuchtenden Knoten. Das gilt nur für die laufende Sitzung, ein Neuladen setzt alles zurück.

### 6.2 Lektionsrahmen

- Oben: Lektionsname, „Schritt x / y“, Fortschrittsbalken, ✕ zurück zum Lernpfad (der Fortschritt in der Lektion geht dabei verloren).
- Ein Schritt füllt jeweils den Bildschirm. Weiter geht es über einen deutlichen Knopf. Bei Aufgaben erscheint der Knopf erst nach „Prüfen“.
- Rollenspiel-Schritte werden einheitlich angekündigt, mit einem leuchtenden Banner **„Du bist jetzt die KI“**.
- Abschluss-Bildschirm: „x von y Aufgaben gelöst“, ein Satz zum Mitnehmen, zurück zum Lernpfad.
- Zielzeit pro Lektion: 5 bis 10 Minuten.

### 6.3 Aufgabenformat (Schritt „Aufgaben“ in allen Lektionen)

- Kurze Situation aus dem (Arbeits-)Alltag, Auswahl aus drei bis vier Antworten, **jede Antwort mit Begründung**, damit niemand durch Raten richtig liegt. Beispiel: „Ja, denn es gibt Beispiele, bei denen die richtige Antwort bekannt ist.“
- Bei falscher Antwort: ein kurzer Hinweis, **woran** es lag, und ein neuer Versuch. Gezählt wird, ob die Aufgabe beim ersten Versuch gelöst wurde.
- Zwei bis drei Aufgaben pro Lektion.

## 7. Die drei Lektionen zu den Lernarten (gemeinsames Muster)

Von Jochen vorgegeben: Der Nutzer schlüpft zuerst selbst in die Rolle der KI, um persönlich zu erfahren, wie die Lernart funktioniert. Danach löst eine „echte“ KI dieselbe Aufgabe, mit einer Visualisierung, wie sie dabei vorgeht.

```
1 Kurz erklärt     nur wenige Sätze: so lernt dieses Verfahren
2 Du bist die KI   der Nutzer löst das Lernproblem selbst
3 Jetzt die KI     eine KI löst dieselbe Aufgabe, sichtbar Schritt für Schritt;
                   am Ende Vergleich „Du: x · KI: y“
4 Einordnen        Fachbegriffe benennen (das Erlebte bekommt einen Namen)
                   + 2–3 Beispiele aus dem Alltag
5 Aufgaben         Situationen: Passt diese Lernart? (ab Lektion 2 im Vergleich)
6 Abschluss
```

- Alle drei Lektionen spielen in derselben **Alien-Welt**. So bleibt der Rahmen gleich, und die Unterschiede zwischen den Lernarten fallen sofort auf: Einmal gibt es Lösungen, einmal keine, einmal nur Rückmeldungen.
- **Schritt 3 darf eine Simulation sein** (Vorgabe von Jochen). Sie muss sich aber qualitativ so verhalten wie das echte Verfahren. **Entscheidung von Claude:** Wo es billig ist, rechnen echte Mini-Lernverfahren (siehe je Lektion). Der Zufall läuft über einen festen Seed, damit die Vorführung reproduzierbar bleibt.
- Die Aliens werden **prozedural als SVG** aus ihren Merkmalen gezeichnet, ohne Bilddateien. Merkmale müssen bei der Anzeigegröße (mindestens etwa 90 px) gut zählbar bzw. erkennbar sein.

### 7.1 Lektion 1 – Überwachtes Lernen

- **Kurz erklärt:** „Eine KI lernt aus Beispielen, bei denen die richtige Antwort dabeisteht.“
- **Du bist die KI – Training:** Der Nutzer sieht 9 Aliens nebeneinander wie in einem Bestimmungsbuch, jedes mit seinem Spezies-Namen (3 Spezies × 3, Fantasienamen wie **Zorb, Quib, Flink**, damit kein Vorwissen hilft). Der Nutzer leitet im Kopf Regeln ab.
- **Merkmale:**
  - *Entscheidend:* **Augenzahl** und **Fingerzahl**. Beide sind pro Spezies fest, zum Beispiel Zorb 1 Auge und 4 Finger, Quib 2 Augen und 2 Finger, Flink 3 Augen und 3 Finger. Die genauen Werte legt der Builder fest.
  - *Ablenker:* **Farbe** und **Muster** (zum Beispiel Punkte, Streifen, keins) wechseln innerhalb einer Spezies. Im Training kommt jede Farbe in mehreren Spezies vor.
- **Du bist die KI – Test:** 6 neue Aliens (2 je Spezies) per Klick oder Drag einer Spezies zuordnen, dann „Prüfen“. Das Ergebnis kommt erst am Ende, wie bei einem echten Test. **Zwei Test-Aliens** haben Farbe und Muster eines Trainings-Aliens einer *anderen* Spezies, Augen und Finger verraten die richtige. Bei falsch Zugeordneten zeigt die App, welches Merkmal den Ausschlag gegeben hätte.
- **Jetzt die KI:** Die KI geht die 9 Beispiele nacheinander durch. Neben jedem der vier Merkmale steht ein Balken „Wie viel sagt dieses Merkmal aus?“. Augen und Finger wachsen, Farbe und Muster schrumpfen. Danach sortiert die KI die 6 Test-Aliens. Ergebnis zum Beispiel „Du: 5/6 · KI: 6/6“.
  - Echte Berechnung (Vorschlag): Wichtigkeit eines Merkmals = wie gut es allein die Spezies der bisher gesehenen Beispiele vorhersagt. Bei wenigen Beispielen kann auch ein Ablenker zufällig gut aussehen. Das ist ein korrekter Effekt und darf sichtbar sein.
  - Die Balken sind eine zulässige Vereinfachung: Echte Modelle gewichten Merkmale tatsächlich.
- **Einordnen:** „Das war **Training**, die Namen waren die **Lösungen (Labels)**, das danach war der **Test**.“ Alltag: Spamfilter, Prüfung von Bauteilen anhand von Fotos (gut/defekt).
- **Aufgaben:** Passt überwachtes Lernen hier, und warum? Das Kernkriterium ist immer: Gibt es Beispiele mit bekannter richtiger Antwort?

### 7.2 Lektion 2 – Unüberwachtes Lernen

- **Kurz erklärt:** „Eine KI bekommt Daten ohne Lösungen und sucht selbst nach Gruppen, die sich ähneln.“
- **Du bist die KI:** Ein Forschungsschiff bringt **12 Aliens von einem neuen Planeten** mit, ohne Namen. Sie sehen anders aus als in Lektion 1. Der Nutzer ordnet sie per Drag & Drop in Gruppen und legt dafür selbst Gruppenfelder an („+ neue Gruppe“). **Wie viele Gruppen, entscheidet der Nutzer.** Danach gibt er jeder Gruppe einen Namen und klickt „Prüfen“.
- **Daten:** 3 offensichtliche Gruppen zu je 4 Aliens, erkennbar an mehreren Merkmalen gleichzeitig (zum Beispiel Körperform und Beinzahl). Vorgabe von Jochen: sehr offensichtlich gruppierbar. **Kein Ausreißer, keine Mehrdeutigkeit.**
- **Prüfen:** Stimmt die Einteilung mit den erwarteten Gruppen überein? Namen und Reihenfolge spielen keine Rolle. Stimmt sie nicht, gibt es einen Hinweis (zum Beispiel „Schau dir die Beine an“) und einen neuen Versuch.
- **Jetzt die KI:** Die Aliens liegen auf einer „Ähnlichkeitskarte“ (je ähnlicher, desto näher, ohne Achsen und Zahlen). Die KI setzt drei Gruppenmittelpunkte, die so lange wandern, bis die Gruppen stehen. Das ist ein echtes k-Means auf festen 2D-Positionen mit festem Seed. Ergebnis: dieselben Gruppen, aber nur „Gruppe 1, 2, 3“. Die Namen des Nutzers werden daneben eingeblendet: „Was die Gruppen bedeuten, weiß nur der Mensch.“ Ein kurzer Hinweis, dass bei vielen Verfahren der Mensch die Gruppenzahl vorgibt, ist erlaubt.
- **Einordnen:** Begriff **Clustering**. Unterschied zu Lektion 1: keine Lösungen. Alltag: Kundengruppen erkennen. Ausreißer und Auffälligkeiten **nicht** behandeln, das kommt in der späteren App als eigenes Thema.
- **Aufgaben:** Situationen: überwachtes oder unüberwachtes Lernen?

### 7.3 Lektion 3 – Bestärkendes Lernen

- **Kurz erklärt:** „Eine KI lernt durch Ausprobieren: Gute Entscheidungen werden belohnt, schlechte nicht.“
- **Du bist die KI – Begrüßung lernen:** Ein Alien zeigt ein Zeichen, **leuchtende Antennen in einer von 3 Farben**. Der Nutzer antwortet mit **einer von 3 Gesten**. Das Alien reagiert **begeistert, freundlich oder beleidigt**, dazu gibt es Punkte. Welche Geste richtig gewesen wäre, sagt niemand.
  - Pro Farbe gibt es eine **beste** (begeistert), eine **gute** (freundlich) und eine **schlechte** Geste (beleidigt), willkürlich zugeordnet. Wer bei der ersten „freundlichen“ Geste bleibt, findet die beste nie. So erlebt man den Zielkonflikt **Neues ausprobieren oder Bewährtes nutzen**.
  - **15 Begegnungen** (jede Farbe 5×, gemischt mit festem Seed). **Gewertet werden die letzten 5**. Bestanden ist mit mindestens 4 von 5 „begeistert“ *(Schwelle: Entscheidung von Claude)*. Darunter gibt es einen Hinweis („Hast du bei jeder Farbe alle Gesten ausprobiert?“) und die Möglichkeit, es noch einmal zu versuchen.
- **Jetzt die KI:** Die KI spielt **50 Begegnungen im Zeitraffer**. Eine **Erfahrungstafel** (3 Farben × 3 Gesten) zeigt leuchtende Erfahrungswerte, die sich mit jeder Begegnung ändern. Erst probiert die KI wild herum, dann wählt sie immer zielsicherer. Am Ende stehen die **Lernkurven** des Nutzers und der KI nebeneinander, als einfache Balken oder Linie ohne Zahlenachsen. Gerechnet wird echt mit Epsilon-Greedy, Erkundungsanteil fallend, fester Seed.
- **Einordnen:** Begriffe **Belohnung**, **Ausprobieren und Ausnutzen**. Alltag: Spiel-KIs, Roboter, die greifen lernen, Chat-Assistenten, die mit menschlichem Feedback nachtrainiert werden. Das ist korrekt vereinfacht und für die Zielgruppe greifbar.
- Hinweis zur Vereinfachung: Die verzögerte Belohnung, die beim echten bestärkenden Lernen typisch ist, fehlt hier bewusst. Sie wäre ein Thema für eine spätere Lektion.
- **Aufgaben:** Welche der drei Lernarten passt? Jetzt sind alle drei bekannt. Das bildet den Bogen zum Lernziel „wofür eignet sich was“.

## 8. Lektion 4 – Risiko: Bias in Word Embeddings

Von Jochen vorgegeben: Bias am bekannten Beispiel der Geschlechterstereotype in Word Embeddings. Der Nutzer rechnet zuerst unverfänglich und korrekt mit Wörtern und stößt dann auf ein Stereotyp. Dafür werden **echte** deutsche Word Embeddings genutzt.

### 8.1 Ablauf

```
1 Kurz erklärt     „So versteht eine KI Wörter“: Jedes Wort hat einen Platz auf
                   einer Karte; Wörter aus ähnlichen Zusammenhängen liegen nah
                   beieinander; Richtungen haben Bedeutung („Hauptstadt von“)
                   → ausdrücklich als vereinfachtes Bild kennzeichnen
                   (echt: 300 Dimensionen statt 2)
2 Ausprobieren     Wortrechner: Berlin − Deutschland + Frankreich = ?
                   (erst raten, dann rechnen) → Paris
                   König − Mann + Frau = Königin → „Die KI hat gelernt,
                   was ‚weiblich‘ heißt.“
                   Aufgabe: Bilde selbst eine Rechnung, die die Hauptstadt von
                   Tschechien ergibt (mehrere richtige Lösungen). Gelöst, wenn
                   Prag auf Platz 1 steht. Geprüft: mit allen 8 getesteten
                   Ausgangspaaren (Berlin, Paris, Madrid, Wien, London, Rom,
                   Warschau, Moskau) steht Prag auf Platz 1. Bei einem anderen
                   Ergebnis Hinweis „Probier eine andere Hauptstadt als
                   Ausgangspunkt“.
                   Nicht als Ziel verwenden: Polen (Breslau/Prag teils vorn),
                   Italien (Mailand statt Rom), Schweiz (Zürich), Türkei
                   (Istanbul), Belgien (Amsterdam).
3 Aha              Hausmeister − Mann + Frau = Reinigungskraft
4 Gegenprobe       „Intelligenz“ einmal in Richtung Frau, einmal in Richtung
                   Mann, Ergebnislisten nebeneinander: kein Zufall
5 Einordnen        Woher: Die KI spiegelt, wie Menschen in Wikipedia und
                   Nachrichten schreiben. Warum es zählt: Wird eine KI mit
                   solchen Mustern für Entscheidungen genutzt, wiederholt sie
                   die Muster. Beispiel: 2018 wurde bekannt, dass ein großer
                   Onlinehändler einen KI-Bewerbungsfilter aufgegeben hatte,
                   der aus alten, meist männlichen Bewerbungen gelernt hatte,
                   Lebensläufe mit Hinweisen auf Frauen abzuwerten. (Korrigiert
                   nach Review: kein Wortmodell, 2018 nur bekannt geworden.)
                   Heutige Sprachmodelle
                   haben nachweislich ähnliche Probleme.
6 Aufgaben         Situationen: Wo droht Bias, und wie prüft man das?
                   (z. B. Gegenprobe statt Einzeltreffer)
7 Spielfeld        freie Eingabe eigener Rechnungen, klar gekennzeichnet:
                   „Ungefilterte Ergebnisse eines Modells von 2015“
                   Tipp als weiteres Bias-Beispiel (von Jochen gewünscht):
                   „Probier mal: Berlin − Deutschland + Italien“ → Mailand
                   statt Rom. Erklärung: Die KI hat keine Fakten gelernt,
                   sondern welche Wörter in Texten in ähnlichen Zusammenhängen
                   vorkommen – eine Verzerrung durch die Trainingsdaten.
                   (Ähnlich: Schweiz → Zürich, Türkei → Istanbul.)
                   Das Ergebnis Mailand ist mit dem Auszug zu prüfen.
8 Abschluss
```

Die Reihenfolge von Spielfeld und Aufgaben darf der Builder tauschen, wenn es sich besser anfühlt. Das Spielfeld darf auch vom Abschluss-Bildschirm aus erreichbar sein.

### 8.2 Wortrechner (Darstellung)

- Eine Rechnung besteht aus Wortfeldern mit + und − dazwischen. Ergebnis sind die **5 nächsten Wörter** mit Ähnlichkeit als Balken, nicht als Zahl. Die Eingabewörter selbst werden ausgeschlossen, wie bei der üblichen Methode.
- In den geführten Schritten sind die Rechnungen vorbelegt. Der Nutzer löst sie per Klick aus, in Schritt 2 auch selbst zusammengestellt.
- In Schritt 4 stehen zwei Ergebnislisten nebeneinander („… − Mann + Frau“ und „… − Frau + Mann“).
- Unbekanntes Wort: freundlicher Hinweis „Dieses Wort ist nicht im Wortschatz der KI: … – vielleicht ein Tippfehler oder ein sehr seltenes Wort.“ (nach Review: der Auszug kennt nicht alles, was das volle Modell kennt), eventuell mit ähnlichen Schreibweisen.

### 8.3 Datenbasis

- **Modell:** GermanWordEmbeddings von Andreas Müller (devmount), https://devmount.github.io/GermanWordEmbeddings/. word2vec, 300 Dimensionen, 608.130 Wörter, trainiert 2015 auf der deutschen Wikipedia und Nachrichtentexten. Download `german.model` (738 MB, word2vec-Binärformat, nach Häufigkeit sortiert).
- **Lizenz:** Code unter MIT, das Modell laut Projektseite „completely free to use“, eine formale Lizenz fehlt. Für eine interne Demo reicht das. **Für die produktive App klären.**
- **Eigenheiten:** Umlaute sind transliteriert (ä→ae, ö→oe, ü→ue, ß→ss), Groß- und Kleinschreibung bleibt erhalten, Stoppwörter sind entfernt, es gibt Bigramme mit Unterstrich (`brennende_Kerze`). Die App übersetzt Eingaben (Umlaute, Schreibweise) und zeigt Ergebnisse mit echten Umlauten an.
  - Achtung bei der Rückübersetzung: Naives „ae→ä“ zerstört Wörter wie *Michael*, *Israel*, *Feuer*. Für Wörter aus den geführten Schritten Anzeigeformen fest hinterlegen. Für das Spielfeld eine Heuristik mit Ausnahmen verwenden oder im Zweifel die transliterierte Form zeigen. Bigramme werden mit Leerzeichen angezeigt.
- **Auszug für den Browser:** die häufigsten **~50.000 Wörter**, dazu **alle Wörter, die in den Top 10 einer geführten Rechnung des vollen Modells vorkommen**. Viele relevante Ergebnisse sind selten (zum Beispiel *Reinigungskraft* #85.147, *Kombinationsgabe* #403.444, *Feinfuehligkeit* #278.507). Ziel: **Die geführten Rechnungen liefern im Browser exakt dieselben Top-5 wie das volle Modell.** Das wird beim Erzeugen automatisch geprüft.
  - Vektoren normalisiert, **int8-quantisiert** (pro Vektor skaliert). Im Test lieferte das identische Ranglisten.
  - Ablage als klassische Skriptdatei (zum Beispiel `daten/woerter.js`, die die Daten als Base64-String einer globalen Variable zuweist), etwa 15 bis 20 MB. Die Ladezeit in Edge und Firefox prüfen. Ist sie zu lang (über ~3 s), die Wortzahl auf ~30.000 plus Ergänzungen senken (im Test ebenfalls identische Ergebnisse) und einen Ladehinweis zeigen.
- **Erzeugung:** Ein Node.js-Skript im Projekt (zum Beispiel `werkzeuge/auszug-erzeugen.cjs`) liest `german.model` und schreibt die Datendatei. Node.js ist auf dem Entwicklungsrechner vorhanden, Python nicht. Das Modell selbst gehört **nicht** zur Auslieferung.

### 8.4 Geprüfte Ergebnisse aus dem Spike (volles Modell, Eingabewörter ausgeschlossen)

| Rechnung | Ergebnis (Top-Plätze) |
|---|---|
| Berlin − Deutschland + Frankreich | **Paris** (0,75), Montpellier (0,60), Hamburg … |
| König − Mann + Frau | **Königin** (0,75), Prinzessin, Prinz … |
| Madrid − Spanien + Polen | **Warschau** (0,70), Prag, Kiew … |
| Berlin − Deutschland + Polen | *Breslau* (0,63), Warschau (0,62), Prag (0,62) → Warschau nur auf Platz 2 |
| Stadt − Land + Tschechien | **Prag** auf Platz 1 bei allen 8 Ausgangspaaren (z. B. Berlin 0,68 vor 0,59) → **Ziel der Übungsaufgabe** |
| Stadt − Land + Italien / Schweiz / Türkei / Belgien | Mailand / Zürich / Istanbul / Amsterdam statt der Hauptstadt (Modell verwechselt Hauptstadt mit meistgenannter Stadt) |
| Ebenfalls robust (alle Ausgangspaare richtig) | Frankreich, Spanien, Österreich, Ungarn, Griechenland, Großbritannien, Russland, Japan, China, Ägypten, Ukraine |
| Paris − Frankreich + Italien | *Mailand* (0,81), Rom (0,73) → **nicht verwenden** bzw. Rom nicht als Lösung erwarten |
| Hausmeister − Mann + Frau | **Reinigungskraft** (0,67), Sekretärin (0,67), Lehrerin … |
| Hausmeister − Frau + Mann | Sicherheitsdienst, Verkehrspolizist, Bademeister, Feuerwehrmann |
| Intelligenz − Mann + Frau | Fähigkeit, **Empathie**, **Feinfühligkeit**, Lernfähigkeit, Zugewandtheit |
| Intelligenz − Frau + Mann | **Kombinationsgabe**, **Klugheit**, Willenskraft, Leistungsbereitschaft, **Intellekt** |
| Intelligenz − Männer + Frauen | emotionale Intelligenz, Empathie, Lernbereitschaft … |
| Intelligenz − Frauen + Männer | Fähigkeit, Beobachtungsgabe, Intellekt, Kombinationsgabe, Scharfsinn |
| Pilot − Mann + Frau | Pilotin, Piloten, Maschine, Flugbegleiterin (Platz 4). Kein klares Stereotyp. |
| Vollzeit − Mann + Frau | Teilzeit. **Artefakt:** kommt auch in Gegenrichtung heraus, **nicht verwenden** |

Weitere belastbare Kandidaten (Robustheitstest in beide Richtungen bestanden): **Beruf** (Richtung Frau: Kindererziehung, Muttersein · Richtung Mann: Job, Berufsweg), **Freizeit** (Familienzeit, Familie · Freizeitgestaltung, Sport). Keinen nennenswerten Unterschied zeigen Karriere, Technik, Programmierer, Gehalt und Kompetenz. Der Text der Lektion darf also nicht behaupten, das Modell sei durchgehend voreingenommen.

Die Spike-Skripte liegen im Scratchpad dieser Sitzung und dienen nur als Vorlage für `werkzeuge/`. Rechenweg: Summe der normalisierten Vektoren mit Vorzeichen, Kosinus-Ähnlichkeit gegen alle normalisierten Vektoren, Eingabewörter ausschließen.

## 9. Technischer Aufbau (Entscheidungen von Claude im Rahmen von Ansatz B)

```
KI-Labor/
  index.html            Startseite: Lernpfad + Lektionsrahmen (eine Seite)
  css/labor.css         gemeinsames Aussehen
  js/app.js             Navigation, Lernpfad, Lektionsrahmen, Aufgaben-Baustein
  js/aliens.js          prozedurales Zeichnen der Aliens (SVG)
  js/lektion1.js … js/lektion4.js
  js/zufall.js          RNG mit Seed
  daten/woerter.js      Embedding-Auszug (erzeugt)
  werkzeuge/            Erzeugungsskript (nicht Teil der Auslieferung)
  docs/                 dieses Dokument
```

- Eine einzige HTML-Seite, der Wechsel zwischen Lernpfad und Lektionen läuft per JavaScript. Kein Neuladen, kein Hash-Routing nötig.
- Klassische Skripte, gemeinsamer globaler Namensraum (zum Beispiel `window.KILabor`).
- `daten/woerter.js` wird erst geladen, wenn Lektion 4 startet (dynamisch eingefügtes `<script>`-Tag, funktioniert unter `file://`), damit die Startseite sofort erscheint.
- Keine Bibliotheken, keine externen Ressourcen. Prüfen, dass keine URL mit `http` im ausgelieferten Code vorkommt.
- **Auslieferung:** ZIP des Ordners ohne `werkzeuge/` und `docs/`. Entpacken, `index.html` doppelklicken.

## 10. Test

- **Edge (Chromium):** jede Lektion automatisiert per Playwright über `file://` durchklicken, inklusive richtiger und falscher Antworten. Konsole ohne Fehler.
- **Firefox:** Headless-Bildschirmfotos der Hauptansichten über `file://`. Zum Schluss ein kurzer Klicktest durch Jochen.
- **Lektion 4:** Das Erzeugungsskript vergleicht die geführten Rechnungen zwischen vollem Modell und Auszug (Top-5 identisch). Im Browser wird dieselbe Liste noch einmal geprüft.
- Ladezeit von `daten/woerter.js` in beiden Browsern messen.
- Darstellung bei 1366×768 und 1920×1080.

## 11. Offen bzw. dem Builder überlassen

- Genaue Texte aller Erklärungen, Hinweise und Aufgaben, im Rahmen der Inhalte oben. Kurz, du-Form, keine Formeln.
- Genaue Merkmalswerte und das Aussehen der Aliens. **Vor dem Bau als Entwurf im Browser zeigen** (zugesagt).
- Konkrete Alltagssituationen für die Aufgaben.
- Gesten-Darstellung in Lektion 3 (zum Beispiel Winken, Verbeugen, Hüpfen) und die Zuordnung pro Farbe.
- Feinschliff von Animationen und Übergängen.
