# Einheit Eins

**Nur noch drei Kerne.** Eine kleine Drohne, eine Raumstation voller Wachen und Vera, die nur noch drei Kerne braucht. Ein Schleichspiel für den Browser, mit Level-Editor und Replays zum Verschicken.

**[Spielen](https://nurnochdreikerne.de/)**

- Mit einem Finger oder mit Tastatur, am Tablet, Telefon oder Rechner
- Kein Konto, keine Werbung, kein Tracking. Der Fortschritt bleibt im Browser

## Entwicklung

Statische ES-Module ohne Build. Zum Starten genügt ein beliebiger Webserver:

```sh
python3 -m http.server -d pocket-heist-2 8000
```

- `pocket-heist-2/README.md`: Aufbau des Programms
- `pocket-heist-2/werkzeug/server/SERVER.md`: Veröffentlichung
- `pocket-heist-2/klang/QUELLEN.md`: Herkunft der Klänge
- `CLAUDE.md`: Regeln

Vor jedem Push: `node pocket-heist-2/tests/play.mjs` und `node pocket-heist-2/tests/umzug.mjs`, dazu die Browser-Tests (brauchen Playwright).

Was auf `main` liegt, holt sich der Server nach etwa zwei Minuten selbst. Bis Dezember 2026 lag das Spiel in [sxxs/misc-public](https://github.com/sxxs/misc-public).

## Lizenz

Spielen, kopieren, ändern und weitergeben ist erlaubt, solange kein Geld damit verdient wird. Bilder, Filme, Klänge, Stimmen und Texte: CC BY-NC 4.0. Das Programm: PolyForm Noncommercial 1.0.0. Genaueres steht in [LICENSE](LICENSE).
