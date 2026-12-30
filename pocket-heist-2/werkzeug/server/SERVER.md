# nurnochdreikerne.de auf dem eigenen Server

Für einen Rechner mit SSH-Zugang. Derselbe Server und derselbe Aufbau wie bei `tippdichraus.de`, `dielaufkatze.de` und `hierkeinpony.de`. Servername, Benutzer und IP-Adresse stehen absichtlich nicht hier, dieses Repository ist öffentlich.

**Regeln für Claude:** Ändere nur, was hier steht. Bestehende Virtual Hosts, Zertifikate, Benutzer und Ordner bleiben unberührt. Existiert eine der neuen Dateien oder der Ordner schon, halte an und frage. Schreibe keine Zugangsdaten, Servernamen oder IP-Adressen in dieses Repository.

## So läuft es

Der Server sieht alle zwei Minuten nach, ob sich auf `main` etwas in `pocket-heist-2/` geändert hat, und holt es sich. GitHub bekommt keinen Zugang zum Server. `abholen.sh` läuft als eigener Benutzer, der nur in den Ordner des Spiels schreiben darf. Es kopiert nur Dateiarten, die ein Browser braucht, und führt nichts aus dem Repository aus. Passen die Versionsnummern nicht zusammen, veröffentlicht es nichts.

`https://nurnochdreikerne.de/stand.txt` nennt den veröffentlichten Stand (`git rev-parse HEAD:pocket-heist-2`). Der Ablauf `nurnochdreikerne.de` unter „Actions“ prüft das nach jedem Push.

## 1. Vorher ansehen (ändert nichts)

- `dig +short` für `nurnochdreikerne.de` und `www.nurnochdreikerne.de`: beide zeigen auf dieselbe Adresse wie `tippdichraus.de`, AAAA gibt es nicht.
- Auf dem Server: `apache2ctl -S`, `apache2ctl -M | grep -E 'rewrite|headers|deflate|mime'`, `ls /var/www /etc/apache2/sites-available`, `df -h /var/www` (gebraucht werden 150 MB), `command -v git rsync certbot`.
- `/etc/logrotate.d/apache2` steht auf 14 Dateien: Eine Zeile ist nach 15 Tagen weg, so steht es in `datenschutz.html`. `/etc/apache2/conf-enabled/weblog-kurzip.conf` ist da; von dort kommt das Format `kurzip`.

## 2. Einrichten

Den Inhalt dieses Ordners auf den Server in einen eigenen, leeren Ordner kopieren, **lesen**, dann dort als root:

```sh
adduser --system --group --home /var/lib/nurnochdreikerne --no-create-home --shell /usr/sbin/nologin nurnochdreikerne
install -d -m 755 -o nurnochdreikerne -g nurnochdreikerne /var/www/nurnochdreikerne
install -m 644 -o root -g root htaccess /var/www/nurnochdreikerne/.htaccess
install -m 755 -o root -g root abholen.sh /usr/local/bin/nurnochdreikerne-abholen
install -m 644 -o root -g root nurnochdreikerne.service nurnochdreikerne.timer /etc/systemd/system/
systemctl daemon-reload
systemctl start nurnochdreikerne.service              # erster Lauf von Hand
journalctl -u nurnochdreikerne.service -n 20 --no-pager
install -m 644 -o root -g root nurnochdreikerne.de.conf /etc/apache2/sites-available/
a2ensite nurnochdreikerne.de
apache2ctl configtest && systemctl reload apache2
certbot --apache --redirect -d nurnochdreikerne.de -d www.nurnochdreikerne.de
systemctl enable --now nurnochdreikerne.timer
```

In der Datei, die certbot anlegt (`…-le-ssl.conf`), stehen in **beiden** Virtual Hosts `CustomLog … kurzip` und `ErrorLogFormat`. `certbot renew --dry-run` muss klappen.

## 3. Prüfen

```sh
curl -sI http://nurnochdreikerne.de/ | head -3                 # 301 auf https
curl -sI https://www.nurnochdreikerne.de/ | head -3            # 301 auf https://nurnochdreikerne.de/
curl -sI https://nurnochdreikerne.de/ | grep -iE 'HTTP|cache-control|content-security|set-cookie'   # 200, no-cache, CSP, kein Cookie
curl -s  https://nurnochdreikerne.de/stand.txt                 # gleich wie: git rev-parse origin/main:pocket-heist-2
curl -sI "https://nurnochdreikerne.de/app.js?v=1" | grep -i cache-control                           # immutable
curl -s -o /dev/null -D - -r 0-99 "https://nurnochdreikerne.de/film/vorspann.mp4?v=2" | grep -iE 'HTTP|content-type|content-range'   # 206, video/mp4
for p in .htaccess tests/play.mjs werkzeug/vera.py README.md; do curl -s -o /dev/null -w "$p %{http_code}\n" https://nurnochdreikerne.de/$p; done   # 403, 404, 404, 404
for d in flipschach tippdichraus dielaufkatze hierkeinpony; do curl -sI https://$d.de/ | head -1; done                                # weiterhin 200
```

Die letzte Zeile von `/var/log/apache2/nurnochdreikerne-access.log` zeigt nur eine gekürzte IP-Adresse (letzte Zahl 0), bei `/flug` gar keine. Danach im Browser spielen, mit Ton und Film, und bei GitHub den Ablauf einmal neu starten: Er muss grün werden.

## 4. Die alte Adresse umstellen

Solange in `sxxs/misc-public` noch am Spiel gearbeitet wird, bleibt es dort unverändert spielbar. `nachziehen.sh` holt den Stand von dort hierher, so oft wie nötig. Hier wird bis dahin nichts am Spiel selbst geändert. Erst wenn die Arbeit dort zu Ende ist, in dieser Reihenfolge:

1. Zum letzten Mal `nachziehen.sh`. In `index.html` zeigt `og:image` jetzt auf `https://nurnochdreikerne.de/art/icon-512.png`. `CLAUDE.md` und `README.md` mit den Abschnitten in `misc-public` abgleichen. Version erhöhen, alle Tests, Push, warten bis der Ablauf grün ist.
2. In `misc-public` den Ordner `pocket-heist-2/` leeren bis auf die drei Seiten aus `alte-adresse/` und `umzug.js` von hier. Verweise in `index.html`, `README.md` und `CLAUDE.md` dort auf die neue Adresse ändern.
3. Prüfen: Wer unter der alten Adresse Missionen geschafft hat, hat sie danach auch hier. Ein alter Link mit `#PH2-…` öffnet sein Level.
4. `nachziehen.sh` und den Zweig `aus-misc-public` löschen.

Die vier Dateien unter der alten Adresse müssen für immer bleiben.

## Später

- **Zurück zur vorigen Version:** die Änderung auf `main` rückgängig machen (`git revert`), der Server zieht nach.
- **Anhalten:** `systemctl disable --now nurnochdreikerne.timer`.
- **`htaccess`, `abholen.sh` oder die Dienstdateien geändert:** von Hand neu installieren. Bei `htaccess` steht ein Hinweis im Journal.
