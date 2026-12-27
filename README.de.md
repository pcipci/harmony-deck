# Harmony Deck

[English](README.md) · [Русский](README.ru.md)

**Eine vollständige Fernbedienung für Logitech-Harmony-Hubs in Home Assistant, mit Fire-TV-Direktsteuerung und Kindersperre. Ohne YAML.**

Harmony Deck ist eine eigene Integration mit zwei Dashboard-Karten. Sie liest die öffentlichen Daten deiner Harmony-Hubs (Aktivitäten, Geräte, jeden Befehl), lässt dich die Tastenzuordnung je Aktivität in einem Editor prüfen und ändern und macht daraus eine Touch-Fernbedienung, die sich wie eine echte bedienen lässt: Aktivitäten als Kacheln, die richtigen Tasten für die laufende Aktivität, eine Fernbedienung pro Gerät und eine Sperre, die Kinder von nicht erlaubten Aktivitäten und Apps fernhält.

<p align="center">
  <img src="docs/images/activities.png" width="32%" alt="Aktivitäten und Fernbedienung">
  <img src="docs/images/devices.png" width="32%" alt="Gerätefernbedienung">
  <img src="docs/images/security.png" width="32%" alt="Sicherheitskarte">
</p>

> Kein Produkt von Logitech oder Amazon und nicht von ihnen unterstützt. „Harmony" und „Fire TV" sind Marken ihrer Inhaber.

## Warum Harmony Deck

- **Kein YAML.** Aktivitäten, Geräte und alle Befehle werden aus öffentlichen Daten gelesen. Welches Gerät Lautstärke, Steuerkreuz oder Kanäle übernimmt, wird aus den Tastenlisten deiner Geräte geschätzt und in einem Editor angezeigt, wo du es ändern kannst; Eingänge und Einschalten stellst du dort ebenfalls ein. Harmony-NG-Hubs bekommen das automatisch, bei originalen Logitech-Hubs übernimmt es ein optionales Zusatzpaket (siehe [Was automatisch ist und was nicht](#was-automatisch-ist-und-was-nicht)). Andere Harmony-Karten verlangen dafür alles in YAML.
- **Alles in der Karte.** Looks, Symbole, Favoriten, Verknüpfungen, Fire TV und Aktionen stellst du in einem Editor in der Karte ein. Gespeichert wird in Home Assistant, jedes Handy und Tablet zeigt dieselbe Fernbedienung.
- **Harmony und Fire TV in einer Fernbedienung.** Mit der Android-TV-Integration (ADB) bekommt der Fire TV Apps, Texteingabe und die Tasten, die der Hub nicht kennt, direkt in der Harmony-Aktivität.
- **Eine echte Kindersperre.** Pro Hub: erlaubte Aktivitäten und Fire-TV-Apps, Zeitplan, zeitliche Freigabe und Liste der Eingriffe. Die Integration setzt sie im Hintergrund durch, auch ohne offenes Dashboard.
- **Hilfe, wenn eine Aktivität nicht richtig startet.** Der Rettungsring zeigt die nötigen Geräte und Eingänge, mit einem Tipp pro Gerät zum Beheben, und führt zur Fernbedienung jedes Geräts.
- **Mehrere Räume.** Jeder Hub ist ein Reiter mit seinem Zustand auf einen Blick.
- **Netzwerksteuerung zusätzlich zu Infrarot.** Harmony-Gerät mit seinem Mediaplayer in Home Assistant verbinden: Harmony Deck liest, ob es wirklich an und auf dem richtigen Eingang ist, setzt die Lautstärke genau und bietet eine Korrektur per Tipp an, wenn eine Aktivität nicht richtig gestartet ist.
- **Medienleiste je Aktivität.** Ordne einer Aktivität einen Mediaplayer zu und bekomme unter den Tasten Titel, Fortschritt („abgelaufen / gesamt“, ziehbar wo möglich), Wiedergabe / Pause / Stopp und Sprünge um 10 / 30 Sekunden, nur mit dem, was der Player kann.

## Funktionen

| | |
|---|---|
| **Aktivitäten** | Kacheln mit Symbolen, laufende hervorgehoben, eine startende wird langsam gedrückt, Halten zum Ausschalten, Antippen der Power-Taste für einen Ausschalt-Timer (15 bis 120 Minuten, läuft in der Integration), optional Halten zum Wechseln |
| **Fernbedienung** | Lautstärke, Steuerkreuz, Kanal, Wiedergabe, Farbtasten, Ziffern, jeweils an das richtige Gerät der Aktivität |
| **Geräte** | Eine Fernbedienung pro Gerät, Tasten in Gruppen (Eingänge, Ton, Menüs …), Tastatur für PC/Mac |
| **Favoriten** | Pro Gerät und pro Aktivität; Tasten, die du nie brauchst, lassen sich pro Gerät ausblenden, Reihenfolge, Namen, Titel und Trennlinien der Tasten selbst festlegen |
| **Aktionen** | Eigene Tasten und Sequenzen aus Harmony-Tasten, Pausen und Home-Assistant-Aktionen, mit Bedingungen (Warten bis, Wenn), Werten (Helligkeit, Farbe, Lautstärke, Quelle …), Lautstärke für Infrarot-Geräte, Netzwerk-Befehlen, Schrittliste, Fortschritt und Abbruch, Favoriten pro Aktion, als Taste oder Kachel; jede Aktion ist auch eine Home-Assistant-Taste |
| **Netzwerksteuerung** | Harmony-Gerät mit seinem Mediaplayer (TV, Receiver) verbinden: Zustand, genaue Lautstärke (Regler statt Lauter/Leiser in der Fernbedienung) und Quelle übers Netzwerk, erkannte Plattform mit ihren Eigenheiten, Soll/Ist-Prüfung mit Korrektur per Tipp, vorsichtige Vorschläge, abschaltbar |
| **TV-Bild** | Optional für LG-Netcast-Fernseher: Bild, Hauptfarbe und „Bild verfügbar“ als Entitäten für Automationen (z. B. Farblampen); Einstellungen als Entitäten am Gerät des Fernsehers |
| **Fire TV** | Apps (eine unbekannte laufende App lässt sich direkt zuordnen), Wiedergabe/Pause, Standby, Texteingabe und Zusatztasten per ADB; beim Fire TV Cube Lautstärke über den Infrarot-Sender |
| **Sperre** | Aus / Immer / Zeitplan, verlängerbare zeitliche Freigabe, erlaubte Aktivitäten und Apps, Geräte, die mit dem Fire TV ausgehen, letzte 100 Eingriffe |
| **Looks** | 15 Looks, darunter die Effekt-Looks Wärmebild, Nixie, Nostromo, Glas (von hinten beleuchtete Acrylplatten, drei Leuchtarten), Knetmasse (pralle Blasen zum Drücken), Kiesel (graue Flusssteine mit bemalten Symbolen und Wasser in der Lautstärke-Rille), Terminal (grünes Röhrenglas mit Störungen) und Röhrenradio; eigener Look pro Raum (flackernde Kontrolllampen, versenkbare Messingknöpfe, magisches Auge); Kachel- und Tastenstile, farbige Symbole, hell und dunkel |
| **Hinweise** | Ein Zahnrad in der Reiterzeile: Es nimmt die Farbe des schwersten Hinweises an (Hub nicht erreichbar, Player weicht von der Aktivität ab …), pulsiert, bis man hingesehen hat, und zeigt die Anzahl; sein Fenster listet die Hinweise mit ihrer Aktion über den Einstellungen; der Eintrag Info öffnet einen Info-Bereich mit den Hubs, den verknüpften Netzwerkgeräten (Plattform, Adresse, Zustand, Fähigkeiten) als Tabelle und welche Tasten der laufenden Aktivität direkt oder über Harmony gehen; Zahnrad, Hilfe und Profil teilen sich ein Fenster |
| **Profile** | Unterschiedliche Einstellungen für Personen oder Tablets |
| **Entitäten** | Aktivitäten, Geräte und Aktionen pro Hub als Liste, eine Taste pro Aktion, ein Gerät pro verbundenem Netzwerkgerät, Abweichungen pro Hub, Sperr-Entitäten, Reparaturhinweise und Diagnose |
| **Sprachen** | Deutsch, Englisch, Russisch; weitere als eine JSON-Datei |

## Im Vergleich

| | Harmony Deck | Andere Harmony-Karten | Universal Remote Card | HA‑Firemote |
|---|---|---|---|---|
| Aktivitäten und Befehle automatisch gelesen | ja | meist YAML | nein | nein |
| Tastenzuordnung | pro Hub geschätzt, änderbar; bei Harmony-NG-Hubs je Aktivität gewählt, bei originalen Hubs exakt mit dem optionalen Zusatzpaket | YAML | manuell | manuell |
| Eingänge und Einschalten je Aktivität | im Editor einstellbar; automatisch bei Harmony-NG-Hubs und bei originalen Hubs mit dem optionalen Zusatzpaket | YAML | manuell | nein |
| Visueller Editor | ja | meist nein | ja | teilweise |
| Harmony und Fire TV in einer Fernbedienung | ja | nein | nein | nur Fire TV |
| Kindersperre durch die Integration | ja | nein | nein | nein |
| Mehrere Hubs als Reiter | ja | selten | nein | nein |
| Sequenzen (Tasten, Pausen, HA-Aktionen, Bedingungen) im visuellen Editor | ja | nein | einzelne Aktionen, längere Abläufe über Skripte | nein |
| Prüft, ob Geräte an und auf dem richtigen Eingang sind, mit Korrektur | ja (verbundene Mediaplayer) | nein | nein | nein |
| Home-Assistant-Entitäten: Taste pro Aktion, Listen pro Hub | ja | nein | nein | nein |

Die Universal Remote Card unterstützt viel mehr Plattformen und ist sehr frei gestaltbar, HA‑Firemote hat mehr Fire-TV-Looks. Harmony Deck konzentriert sich auf Harmony-Haushalte und nimmt dir die Einrichtung ab.

## Was automatisch ist und was nicht

Harmony Deck nutzt vier Arten von Daten:

1. **Öffentliche Daten:** die Attribute der Remote-Entität des Hubs (`activity_list`, `current_activity`) und die Dateien `harmony_<id>.conf` (Geräte und Befehle).
2. **Deine eigenen Einstellungen:** Tastenzuordnung je Aktivität, Eingänge und Einschalten, bearbeitet in Einstellungen > Aktivitäten auf der Seite der Aktivität. Sie werden dauerhaft gespeichert und haben immer Vorrang.
3. **Angemeldete Quellen** (optional, nur originale Logitech-Hubs), angemeldet über `harmony_deck.sources`. Das getrennte Zusatzpaket **Harmony Deck Extras** 0.3 ([pcipci/harmony-deck-extras](https://github.com/pcipci/harmony-deck-extras), Domain `harmony_deck_extras`, Installation über HACS als benutzerdefiniertes Repository, braucht Harmony Deck 0.40) liest die Hub-Konfiguration originaler Logitech-Hubs. Alte Tokens, die es gespeichert hatte, gibt es beim ersten Start an Harmony Deck weiter.
4. **Eingebaute NG-Schicht:** Harmony-NG-Hubs (Community-Firmware [iranl/harmony-ng](https://github.com/iranl/harmony-ng), Kompatibilitätsmodus mit der Core-Harmony-Integration) liest Harmony Deck selbst, **ohne Zusatzpaket**: Die Eingänge kommen aus der Startsequenz jeder Aktivität, die Tastenrollen werden je Aktivität gewählt. Harmony Deck findet den Hub über die Adressen deiner `harmony`- und `harmony_ng`-Einträge und seine `/health`-Seite (Port 8089); ein Netzwerk-Scan findet nicht statt. Ein Token ist nur nötig, wenn der NG-Hub eine Anmeldung verlangt (Antwort 200 ohne Token = nicht nötig, 401 = nötig). Es ist dein eigenes Token, es liegt in Home Assistant, wird nie wieder angezeigt und nie protokolliert.

Reihenfolge der Schichten: deine eigenen Einstellungen > angemeldete Quellen (Extras, nur originale Hubs) > eingebaute NG-Schicht > öffentliche Daten. Ein Hub wird nie doppelt angereichert.

| | Aktivitäten, Geräte, Befehle | Tastenrollen | Eingänge und Einschalten |
|---|---|---|---|
| **Originaler Hub mit Extras** | automatisch | exakt, je Aktivität | automatisch |
| **NG-Hub (Kompatibilitätsmodus)**, ohne Zusatzpaket | automatisch | je Aktivität gewählt | automatisch, aus der Startsequenz der Aktivitäten |
| **Originaler Hub ohne Extras** | automatisch | pro Hub geschätzt, änderbar | von Hand im Editor |

Harmony NG ganz ohne Home-Assistant-Integration (kein `harmony`- oder `harmony_ng`-Eintrag) wird noch nicht unterstützt. Kann die NG-Schicht einen Hub nicht lesen (noch kein Token, falsche Adresse, nicht erreichbar), verhält er sich wie ein originaler Hub ohne Extras. Die Seite **Einstellungen > Erweitert > Verbindung** zeigt Typ, Datenquelle und Status (verbunden, Token fehlt, Token abgelehnt, falsche Adresse weil die Daten nicht passen, gleiche Adresse wie ein anderer Hub, nicht erreichbar) und lässt dich das Token setzen, ändern oder löschen, die Adresse ändern und neu prüfen. Einzelheiten: [Handbuch](docs/HANDBUCH.md#15-verbindung-harmony-ng-hubs).

Ohne Zusatzpaket und ohne NG-Daten funktionieren Aktivitäten, Geräte, jeder Befehl, Favoriten, Aktionen und die Sperre. Die Tastenrollen werden pro Hub aus den Tastenlisten der Geräte geschätzt (Lautstärke: Verstärker oder Soundbar vor dem Fernseher; Navigation: Player, Streamer oder Konsole vor dem Fernseher; Kanal: eine Box mit Kanaltasten; Wiedergabe: ein Player) und im Editor angezeigt, wo du sie ändern kannst. Eingänge und Einschalten je Aktivität musst du dann dort von Hand setzen; sie werden dauerhaft gespeichert.

Der Infrarot-Zustand der Geräte ist nicht lesbar (Infrarot geht nur in eine Richtung). Die laufende Aktivität wird vom Hub gelesen und stimmt auch dann, wenn die echte Fernbedienung benutzt wird.

## Voraussetzungen und Kompatibilität

- Home Assistant **2025.1** oder neuer mit eingerichteter Integration **Logitech Harmony Hub**.
- Optional für Fire TV: die Integration **Android TV** (ADB), am Fire TV ADB-Debugging eingeschaltet.

**Bisher getestet:** ein Haushalt mit zwei Harmony Hubs und einem **Fire TV Cube (3. Generation)**. Andere Fire-TV-Modelle (Sticks, Fernseher mit Fire OS) sollten bei Apps und Tasten funktionieren, Einzelheiten wie die Infrarot-Lautstärke oder Paketnamen können abweichen. Ohne Fire TV funktioniert alles rund um Harmony, die Fire-TV-Teile bleiben einfach aus. Rückmeldungen von anderen Systemen sind sehr willkommen (Issues).

## Installation

### Marketplace / HACS

Seit Home Assistant 2026.11 ist HACS als **Marketplace** eingebaut (Einstellungen → Marketplace); ältere Versionen nutzen die HACS-Erweiterung. Solange Harmony Deck nicht in der Standardliste ist, füge es als benutzerdefiniertes Repository hinzu:

1. Marketplace (oder HACS) → ⋮ → **Benutzerdefinierte Repositories** → `https://github.com/pcipci/harmony-deck` hinzufügen, Typ **Integration**.
2. **Harmony Deck** installieren, Home Assistant neu starten.
3. Einstellungen → Geräte & Dienste → **Integration hinzufügen** → **Harmony Deck**.

### Manuell

1. `custom_components/harmony_deck/` nach `/config/custom_components/` kopieren.
2. Home Assistant neu starten und die Integration wie oben hinzufügen.

Die Karten liefert die Integration selbst aus. Nichts muss nach `www` kopiert oder als Dashboard-Ressource eingetragen werden.

## Schnellstart

1. Karte zu einem Dashboard hinzufügen:
   ```yaml
   type: custom:harmony-deck-card
   ```
   Alle Hubs erscheinen als Reiter. Eine Aktivität antippen startet sie.
2. In der Karte **ⓘ** antippen, dann **Einstellungen**, **Favoriten** oder **Aktionen**. Oben in den Einstellungen steht eine Suche, darunter der offene Raum (eine Seite je Aktivität und je Gerät), dann die Karte (Darstellung, Bedienung, Tasten und Aktionen, Profile). Unten speichert **Übernehmen** und **Verwerfen** nimmt die Änderungen seit dem Öffnen zurück.
3. Fire TV (optional): Einstellungen → **Geräte** → Fire TV → bei **Netzwerkgerät** den `media_player` der Android-TV-Integration wählen, dann **Verbindung und Test** → **Verbindung testen**.
4. Sperre (optional): die Sicherheitskarte auf eine Seite nur für Erwachsene legen:
   ```yaml
   type: custom:harmony-deck-security
   ```
   Modus wählen, erlaubte Aktivitäten und Apps anhaken, optional einen Zeitplan anlegen.

Die ausführliche Anleitung steht im [Handbuch](docs/HANDBUCH.md) (englisch: [Manual](docs/MANUAL.md)).

<p align="center">
  <img src="docs/images/settings.png" width="32%" alt="Einstellungen mit Suche">
  <img src="docs/images/settings-activity.png" width="32%" alt="Seite einer Aktivität">
  <img src="docs/images/firetv-settings.png" width="32%" alt="Seite des Fire TV">
</p>

<p align="center">
  <img src="docs/images/settings-wide.png" width="70%" alt="Breite Karte: Liste und Seite nebeneinander">
</p>

**Der Bildschirm soll sich nicht drehen?** Eine Webseite kann die Drehung auf dem iPhone nicht sperren, deshalb stellst du das am Gerät ein: [so geht es](docs/HANDBUCH.md#bildschirm-soll-sich-nicht-drehen).

<p align="center">
  <img src="docs/images/firetv.png" width="32%" alt="Fire TV">
  <img src="docs/images/skins.png" width="32%" alt="Looks">
</p>

Acht der 15 Looks gehen über Farben hinaus: **Terminal** (grüner Leuchtschirm mit Scanlines, Rauschen, durchlaufendem Balken und gelegentlichem Flackern; Aktivitäten als Listenzeilen, die laufende invertiert) und **Röhrenradio** (Holz und Messing, die laufende Aktivität als Glas-Kontrolllampe, ein bernsteinfarbenes magisches Auge, das der Lautstärke folgt, versenkbare Messingknöpfe mit Lampe dahinter, Tasten mit Zustand als leuchtendes dunkles Glas, leichtes Lampenflackern, eine Skala mit Raum und laufender Aktivität). Die Effekte liegen nur über der Karte, die Animationen stoppen bei „Bewegung reduzieren“. Dazu kommen **Wärmebild** (Wärmebildkamera: Aktives ist ein weicher Wärmefleck, Nicht-Verfügbares kaltblau, Gesperrtes violett), **Nixie** (Zahlenröhren, Messing-Kippschalter) und **Nostromo** (bernsteinfarbener Bordcomputer), weiter unten **Glas**, **Knetmasse** und **Kiesel**. Die übrigen sieben Looks (Homebase, Dunkel, Hell, Papier, Nord, Catppuccin, Synthwave) sind Farbschemata. Jeder Raum kann einen eigenen Look haben.

<p align="center">
  <img src="docs/images/skin-terminal.png" width="32%" alt="Look Terminal">
  <img src="docs/images/skin-radio.png" width="32%" alt="Look Röhrenradio">
</p>

<p align="center">
  <img src="docs/images/skin-thermal.png" width="32%" alt="Look Wärmebild">
  <img src="docs/images/skin-nixie.png" width="32%" alt="Look Nixie">
  <img src="docs/images/skin-nostromo.png" width="32%" alt="Look Nostromo">
</p>

**Glas** (dunkle Acrylplatten mit eckigen Ecken, die von hinten in der Farbe ihrer Funktion leuchten; ein Lämpchen hinter jeder Platte leuchtet sie ungleichmäßig an, Hintergrund standardmäßig schwarz (Einstellung *Hintergrund*: Textur, Aluminium oder Platine); die Einstellung *Leuchtart* wählt *Platte leuchtet*, *Schrift leuchtet* oder *Mischung*) und **Knetmasse** (pralle Blasen, die sich beim Drücken quetschen und zurückfedern, Mulden für Nichtverfügbares, eine korallenrote Blase für die laufende Aktivität, ein Schalter mit wanderndem Bläschen):

<p align="center">
  <img src="docs/images/skin-glass.png" width="32%" alt="Look Glas">
  <img src="docs/images/skin-clay.png" width="32%" alt="Look Knetmasse">
  <img src="docs/images/skin-pebble.png" width="32%" alt="Look Kiesel">
</p>

**Kiesel** (graue Flusssteine mit unregelmäßigen Formen auf karibischem Grund: Drücken lässt den Stein einsinken, die laufende Aktivität trägt klare Tropfen, Nicht-Verfügbares ist ein sandfarbener Abdruck, die Lautstärke ist Wasser in einer Sandrille mit einem Kiesel als Fühler, Symbole sind in Funktionsfarben bemalt; die Einstellung *Bemalt* malt Namen und Überschriften einfarbig, als Regenbogen oder mit großen bemalten Bildern, die Einstellung *Bemalungsfehler* bestimmt, wie viel grauer Stein durch die Farbe scheint, die Einstellung *Hintergrund* wählt Karibik, Aquamarin, Lagune oder dunkles Blaugrün).

## Aktionen und Netzwerksteuerung

**Aktionen** sind eigene Tasten: ein Schritt („Kerzen umschalten“) oder eine Sequenz aus Harmony-Tasten, Pausen, Home-Assistant-Aktionen, „Warten bis“ und „Wenn“. Sie laufen in der Integration und werden auch bei geschlossener Seite fertig. Jede Aktion ist zusätzlich eine **Taste** (button-Entität) am Gerät des Hubs (Drücken = Start; abgelehnt, solange eine andere Aktion läuft), der Sensor **Aktionen** listet sie auf.

**Netzwerksteuerung** verbindet ein Harmony-Gerät mit seinem Mediaplayer in Home Assistant. Die Tasten gehen weiter per Infrarot; der Player ergänzt, was Infrarot nicht kann: ist er wirklich an, welcher Eingang, welche Lautstärke genau. Steht ein Gerät nach dem Aktivitätsstart falsch, bietet ein Hinweis unter dem Status die Korrektur an. Jedes verbundene Gerät bekommt ein eigenes Gerät in Home Assistant („LG TV (Netzwerk)“) mit Plattform, Fähigkeiten und Zustand; ein verbundener Fire TV ist dasselbe Gerät und trägt den Sensor „ADB erreichbar“. Ein Zahnrad neben jedem Gerät öffnet seine Seite: was der Player kann als Zeilen mit Knöpfen (Ein/Aus, Lautstärke, Stumm, Quellen) oder beim Fire TV seine Apps, Texteingabe und Tasten.

<p align="center">
  <img src="docs/images/network.png" width="24%" alt="Geräte und womit sie verbunden sind">
  <img src="docs/images/mismatch.png" width="24%" alt="Soll und Ist">
  <img src="docs/images/netstep.png" width="24%" alt="Schritt Netzwerk-Befehl">
  <img src="docs/images/devicepage.png" width="24%" alt="Geräteseite">
</p>

Vorschläge sind bewusst vorsichtig: Ein Player wird nur vorgeschlagen, wenn Geräteart, Modell oder ein Namenswort passen, nie wegen des Herstellers oder des Raums allein; reine Abspielziele (AirPlay, DLNA, Musikserver) werden nicht angeboten. Vorschläge lassen sich für alle Geräte oder pro Gerät abschalten.

## Ausschalt-Timer

Tippe auf die Power-Taste und wähle 15 bis 120 Minuten. Danach steht die Restzeit auf der Taste; ein weiterer Tipp verlängert um 30 Minuten oder beendet den Timer, Halten schaltet weiterhin sofort aus. Der Timer läuft in der Integration, also auch ohne offenes Dashboard und nach einem Neustart. Für Automationen gibt es die Dienste `harmony_deck.start_off_timer` und `harmony_deck.cancel_off_timer`.

<p align="center">
  <img src="docs/images/timer.png" width="70%" alt="Ausschalt-Timer: Zeit wählen, danach Restzeit auf der Power-Taste">
</p>

## Die Sperre

Pro Hub legt die Integration **Sperre** (Schalter), **Sperr-Modus** (aus, immer, Zeitplan), **Freigabedauer**, **Freigeben** (Taste), **Sperre wirksam** (Binärsensor, erlaubte Aktivitäten als Attribut), **Freigegeben bis**, **Schaltet aus um** (Ausschalt-Timer), **Letzter Eingriff**, **Eingriffe heute** und ein Ereignis **Eingriff** (mit dem Namen des Ausgeschalteten, für Benachrichtigungen) an. Alle lassen sich in Automationen nutzen.

Die Sicherheitskarte zeigt immer einen Raum (Reiter auf breiten Karten, Raum-Menü auf schmalen), nennt das Ende des Zustands und gibt die Sperre für 30, 60 oder 120 Minuten frei; eine Freigabe lässt sich verlängern oder vorzeitig beenden.

Solange die Sperre wirkt:

- Eine nicht erlaubte Aktivität zeigt in der Karte ein Schloss und wird nach 3 Sekunden ausgeschaltet, falls sie anders gestartet wird.
- Eine nicht erlaubte Fire-TV-App bekommt per ADB den Standby-Befehl. Ausgewählte Geräte (zum Beispiel der Fernseher) gehen mit aus.
- Der Fire-TV-Startbildschirm ist standardmäßig erlaubt. Ohne ihn lassen sich keine anderen Apps erlauben.

Im Modus *Zeitplan* sind die Zeitfenster Sperrzeiten (auch über Mitternacht). In den Karten können nur Administratoren die Sperre ändern. Ihre Entitäten (Schalter, Modus, Freigabe) kann wie jede andere Entität jeder Benutzer von Home Assistant bedienen; auf Dashboards für Kinder gehören sie also nicht. Solange die Sperre wirkt, werden gespeicherte Aktionen abgelehnt.

Die Sperre ist eine Hilfe im Haushalt, kein Sicherheitsprodukt: Ein Administrator (und über ihre Entitäten jeder Benutzer) kann sie abschalten, und Geräte reagieren in den wenigen Sekunden bis zum Eingriff weiter auf ihre eigenen Fernbedienungen.

## Kartenoptionen (YAML)

Alles lässt sich auch in den Editoren einstellen. YAML-Optionen haben Vorrang vor den in Home Assistant gespeicherten Einstellungen. Die Liste der Optionen steht im [englischen README](README.md#card-options-yaml).

## Datenschutz

Alles läuft lokal in Home Assistant. Harmony Deck spricht mit den Hubs über die Harmony-Integration und bei Harmony-NG-Hubs zusätzlich mit der eigenen lokalen Schnittstelle des Hubs (Port 8089); mit dem Fire TV spricht es nur über die Android-TV-Integration. Es wird nichts ins Internet gesendet.

## Sprachen

Die Texte sind JSON-Dateien in `custom_components/harmony_deck/frontend/translations/`. Fehlende Schlüssel fallen auf Englisch zurück. Für eine neue Sprache `en.json` kopieren, die Werte übersetzen und einen Pull Request stellen.

## Lizenz

MIT, siehe [LICENSE](LICENSE). Änderungen: [CHANGELOG.md](CHANGELOG.md).
