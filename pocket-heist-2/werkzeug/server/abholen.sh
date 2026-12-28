#!/bin/sh
# Runs on the server every two minutes (nurnochdreikerne.timer) and publishes what is new in pocket-heist-2/ on main. Installed by hand as
# /usr/local/bin/nurnochdreikerne-abholen and never replaced by itself: nothing that comes out of the repository is executed here.
# Only kinds of files that a browser plays are copied. No .htaccess: a change to that is reported, and a person installs it.
set -eu
umask 022
QUELLE=${QUELLE:-https://github.com/sxxs/einheit-eins.git}; ZWEIG=${ZWEIG:-main}; KOPIE=${KOPIE:-/var/lib/nurnochdreikerne/kopie}; ZIEL=${ZIEL:-/var/www/nurnochdreikerne}
[ -d "$KOPIE/.git" ] || { git clone -q --depth 1 --filter=blob:none --sparse --branch "$ZWEIG" "$QUELLE" "$KOPIE"; git -C "$KOPIE" sparse-checkout set pocket-heist-2; }
cd "$KOPIE"
git fetch -q --depth 1 origin "$ZWEIG"
NEU=$(git rev-parse FETCH_HEAD:pocket-heist-2); ALT=$(cat "$ZIEL/stand.txt" 2>/dev/null || true)
[ "$NEU" != "$ALT" ] || exit 0
git reset -q --hard FETCH_HEAD
cd pocket-heist-2
V=$(sed -n "s/^const V='\([0-9.]*\)'.*/\1/p" app.js)
[ -n "$V" ] && grep -q "app.js?v=$V\"" index.html && grep -q "engine.js?v=$V\"" index.html || { echo "version in app.js and index.html differ, nothing published" >&2; exit 1; }
[ -s index.html ] && [ -s engine.js ] && [ -s film/vorspann.mp4 ] || { echo 'incomplete, nothing published' >&2; exit 1; }
# code, pictures and sounds first, pages last; nothing is deleted, whoever is playing may still need the old files
rsync -rt --no-links --chmod=D755,F644 --exclude=/werkzeug/ --exclude=/tests/ --exclude='.*' --exclude='/*.html' --include='*/' \
  --include='*.js' --include='*.css' --include='*.json' --include='*.mp3' --include='*.mp4' --include='*.webp' --include='*.png' --include='*.svg' --include='*.woff2' --include='*.LICENSE' --include=/LICENSE --include=/LICENSE-INHALTE.txt --include=/LICENSE-PROGRAMM.txt --include=/klang/QUELLEN.md \
  --exclude='*' --prune-empty-dirs ./ "$ZIEL/"
rsync -t --no-links --chmod=F644 ./*.html "$ZIEL/"
echo "$NEU" > "$ZIEL/stand.txt"
echo "published $V ($(git rev-parse --short FETCH_HEAD))"
cmp -s werkzeug/server/htaccess "$ZIEL/.htaccess" || echo 'NOTE: werkzeug/server/htaccess differs from .htaccess on the server, install it by hand' >&2
