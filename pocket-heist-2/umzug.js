/* The move from github.io to nurnochdreikerne.de. A classic script in the head of every page: it runs before the game reads its progress.
   Old address: goes to the new one and hands over what is stored here, behind the # (that part never reaches a server). Nothing is deleted here.
   New address: unpacks it into window.UMZUG; share.js (moveIn) checks it and adds it to what is there. Links with a level or replay stay links. */
(function () {
  'use strict'
  var ALT = 'sxxs.github.io', NEU = 'https://nurnochdreikerne.de/', PRE = 'heist2.', VOR = '#umzug=', LINK = /^#PH2R?-/
  var h = location.hash
  if (location.hostname === ALT) {
    var page = /(impressum|datenschutz)\.html$/.exec(location.pathname), link = LINK.test(h) ? h : '', save = {}, pack = ''
    if (!page) try {
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf(PRE) === 0) save[k.slice(PRE.length)] = localStorage.getItem(k) }
      if (Object.keys(save).length) {
        pack = VOR + encodeURIComponent(JSON.stringify({ save: save, h: link }))
        if (pack.length > 900000) { delete save.runs; pack = VOR + encodeURIComponent(JSON.stringify({ save: save, h: link })) } // too long for an address: the replays stay behind
      }
    } catch (e) { pack = '' }
    location.replace(NEU + (page ? page[0] : '') + location.search + (pack || link))
    return
  }
  if (h.indexOf(VOR) !== 0) return
  var p = null; try { p = JSON.parse(decodeURIComponent(h.slice(VOR.length))) } catch (e) { }
  try { history.replaceState(null, '', location.pathname + location.search + (p && typeof p.h === 'string' && LINK.test(p.h) ? p.h : '')) } catch (e) { }
  if (p && p.save && typeof p.save === 'object') window.UMZUG = p.save
})()
