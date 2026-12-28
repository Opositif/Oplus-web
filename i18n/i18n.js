/* Opositif — traduction de l’interface dans la langue du téléphone.
   Les textes des utilisateurs (posts, commentaires, messages, noms) ne sont jamais touchés.
   Les noms Opositif, O+, O++, Verbe, Flash, Times, Prisme et positrons restent identiques. */
(function () {
  var D = window.OPLUS_I18N; if (!D) return;
  var LANG = window.OPLUS_LANG || "en";
  document.documentElement.lang = LANG;
  if (LANG === "ar") { var st = document.createElement("style");
    st.textContent = "html.lang-ar body *{unicode-bidi:plaintext}html.lang-ar input,html.lang-ar textarea{direction:rtl}";
    (document.head || document.documentElement).appendChild(st); }
  var keys = Object.keys(D), TPL = {}, FRAG = [];
  keys.forEach(function (k) { if (k.indexOf("{n}") > -1) TPL[k] = D[k]; else if (k.length >= 12 && /\s/.test(k)) FRAG.push(k); });
  FRAG.sort(function (a, b) { return b.length - a.length; });
  var cache = new Map();
  var UGC = ".post-caption,.cm-text,.dm-bubble,.dm-pv,.fl-cap,.sg-cap,.snap-overlay-text,.sb-name,.cm-vtx,.post-author-row,.fl-author,.pf-name,.pf-bio,.profile-bio,.ugc,script,style,[translate=no]", SKIP = UGC + ",[contenteditable],textarea,input";
  function core(s) {
    if (Object.prototype.hasOwnProperty.call(D, s)) return D[s];
    var nums = [], k = s.replace(/\d+(?:[.,:\/]\d+)*/g, function (m) { nums.push(m); return "{n}"; });
    if (nums.length && Object.prototype.hasOwnProperty.call(TPL, k)) return TPL[k].replace(/\{n\}/g, function () { return nums.length ? nums.shift() : ""; });
    return null;
  }
  var PUA = /[\ue000-\uf8ff]/;
  function tr(raw) {
    if (!raw || raw.length > 900) return raw;
    if (PUA.test(raw)) { /* icônes de l’appli au milieu du texte : on traduit chaque morceau et on garde les icônes */
      var cc = cache.get(raw); if (cc !== undefined) return cc;
      var whole = raw.replace(/[\ue000-\uf8ff]/g, " "), w2 = tr(whole);
      var r2 = w2 !== whole ? (raw.match(/^\s*[\ue000-\uf8ff]/) ? raw.match(/^[\s\ue000-\uf8ff]*/)[0] : "") + w2.trim() + (raw.match(/[\ue000-\uf8ff]\s*$/) && !raw.match(/^\s*[\ue000-\uf8ff]\s*$/) ? raw.match(/[\s\ue000-\uf8ff]*$/)[0] : "")
        : raw.split(/([\ue000-\uf8ff])/).map(function (x) { return PUA.test(x) ? x : tr(x); }).join("");
      if (w2 !== whole) { /* icône au milieu (pièce positron, etc.) : on la remet au même endroit si possible */
        var re = /[\ue000-\uf8ff]/g, mm, lead2 = (raw.match(/^[\s\ue000-\uf8ff]*/) || [""])[0].length, tail2 = raw.length - (raw.match(/[\s\ue000-\uf8ff]*$/) || [""])[0].length;
        while ((mm = re.exec(raw))) { if (mm.index < lead2 || mm.index >= tail2) continue; var before = raw.slice(Math.max(0, mm.index - 4), mm.index), after = raw.slice(mm.index + 1, mm.index + 4), j;
          if (/[^A-Za-zÀ-ÿ]{2,}$/.test(before) && (j = r2.indexOf(before.replace(/[\ue000-\uf8ff]/g, " "))) > -1) r2 = r2.slice(0, j + before.length) + mm[0] + r2.slice(j + before.length);
          else if (/^[^A-Za-zÀ-ÿ]{2,}/.test(after) && (j = r2.indexOf(after)) > -1) r2 = r2.slice(0, j) + mm[0] + r2.slice(j); }
      }
      cache.set(raw, r2); return r2;
    }
    var c = cache.get(raw); if (c !== undefined) return c;
    var m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/), lead = m[1], s = m[2].replace(/\s+/g, " "), tail = m[3], out = null;
    if (!/[A-Za-zÀ-ÿ]{2}/.test(s)) { cache.set(raw, raw); return raw; }
    out = core(s);
    if (out == null) { /* emoji / symbole devant : on traduit le reste */
      var p = s.match(/^([^A-Za-zÀ-ÿ0-9«"{(]+)(.+)$/);
      if (p) { var r = core(p[2]); if (r != null) out = p[1] + r; }
    }
    if (out == null && s.indexOf(" · ") > -1) { var parts = s.split(" · "), any = false; parts = parts.map(function (x) { var r = core(x.trim()); if (r == null) { var q = x.match(/^([^A-Za-zÀ-ÿ0-9]+)(.+)$/); if (q) { r = core(q[2]); if (r != null) r = q[1] + r; } } if (r != null) { any = true; return r; } return x; }); if (any) out = parts.join(" · "); }
    if (out == null) { /* morceaux connus dans une phrase composée (nom + action, etc.) */
      var t = s, hit = false;
      for (var i = 0; i < FRAG.length; i++) { var f = FRAG[i]; if (t.length >= f.length && t.indexOf(f) > -1) { t = t.split(f).join("\u0001" + i + "\u0002"); hit = true; } }
      if (hit) out = t.replace(/\u0001(\d+)\u0002/g, function (_, i) { return D[FRAG[+i]]; });
    }
    var res = out == null ? raw : lead + out + tail;
    if (cache.size > 20000) cache.clear();
    cache.set(raw, res); return res;
  }
  window.oplusTr = tr;
  var ATTR = ["placeholder", "title", "aria-label", "alt"];
  function skip(el) { return el && el.closest && el.closest(SKIP); }
  function skipA(el) { return el && el.closest && el.closest(UGC); }
  function doText(n) { var p = n.parentElement; if (!p || skip(p)) return; if (p.tagName === "H1" && !p._tr && p.querySelector("br")) { if (document.readyState !== "loading") doEl(p); return; } var v = n.nodeValue, r = tr(v); if (r !== v) n.nodeValue = r; }
  function doEl(el) {
    if (skipA(el)) return;
    if (el.tagName === "H1" && el.childElementCount === 1 && el.firstElementChild.tagName === "BR" && !el._tr) { /* titre sur 2 lignes : traduit d’un bloc */ var full = Array.prototype.map.call(el.childNodes, function (x) { return x.textContent; }).join(" ").replace(/\s+/g, " ").trim(), t1 = core(full); if (t1) { el._tr = 1; var ws = t1.split(" "), h = Math.ceil(ws.length / 2); el.textContent = ""; el.appendChild(document.createTextNode(ws.slice(0, h).join(" "))); el.appendChild(document.createElement("br")); el.appendChild(document.createTextNode(ws.slice(h).join(" "))); return; } }
    for (var i = 0; i < ATTR.length; i++) { var a = el.getAttribute(ATTR[i]); if (a) { var r = tr(a); if (r !== a) el.setAttribute(ATTR[i], r); } }
    if (el.tagName === "INPUT" && (el.type === "button" || el.type === "submit") && el.value) { var v = tr(el.value); if (v !== el.value) el.value = v; }
  }
  function scan(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 || skipA(root)) return;
    doEl(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: function (n) { return n.nodeType === 1 && n.matches(UGC) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
  }
  var busy = false;
  var mo = new MutationObserver(function (ms) {
    if (busy) return; busy = true;
    try {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") { if (m.target.nodeType === 1) doEl(m.target); }
        else for (var j = 0; j < m.addedNodes.length; j++) scan(m.addedNodes[j]);
      }
    } finally { mo.takeRecords(); busy = false; }
  });
  mo.observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
  if (document.body) scan(document.body);
  document.addEventListener("DOMContentLoaded", function () { scan(document.body); if (document.title) document.title = tr(document.title); });
  ["alert", "confirm", "prompt"].forEach(function (f) { var o = window[f]; if (!o) return; window[f] = function (msg) { var a = Array.prototype.slice.call(arguments); a[0] = tr(String(msg == null ? "" : msg)); return o.apply(window, a); }; });
})();
