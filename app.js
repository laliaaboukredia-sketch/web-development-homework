(function () {
"use strict";
// nom, description, prix (DA), nom du fichier image (img/<slug>.png ou .webp)
var M = [
 ["Le cookinut","cacahuètes, chocolat au lait & fourré au beurre de cacahuète",180,"cookinut"],
 ["Le OG","chocolat au lait, chocolat noir et fleur de sel",200,"og"],
 ["Le darknight","chocolat noir et fleur de sel",200,"darknight"],
 ["Le salty caramel","chocolat noir, cacahuètes et caramel beurre salé",200,"salty-caramel"],
 ["Le Hazel","chocolat au lait, chocolat noir et noisette concassé",230,"hazel"],
 ["Le Biscoff","chocolat au lait & fourré au spéculoos",250,"biscoff"],
 ["Le cookitella","noisette, chocolat au lait & fourré au nutella",250,"cookitella"],
 ["Le Pm's","chocolat au lait, M&M's et beurre de cacahuètes",250,"pms"],
 ["Le Bueno","noisette, chocolat au lait et crème au goût Bueno",260,"bueno"],
 ["Le pista'choc","pistache, chocolat noir et caramel beurre salé",260,"pista-choc"],
 ["Le pista'berry","pistache, chocolat blanc et fourrage framboise",270,"pista-berry"],
 ["Le kinder-bite","chocolat au lait et kinder maxi",300,"kinder-bite"]
];
var $ = function (s) { return document.querySelector(s); };

// Photo d'un cookie : essaie img/<slug>.png (photo détourée) puis img/<slug>.webp. Proportions jamais déformées.
function img(f, cls) {
  var im = new Image(), emb = window.IMGS && window.IMGS[f[3]];
  im.alt = f[0]; im.className = cls || ""; im.draggable = false; im.decoding = "async";
  // 1) img/<slug>.png si vous l'ajoutez, 2) photo intégrée (images.js), 3) img/<slug>.webp
  im.onerror = function () {
    im.onerror = function () { im.onerror = null; im.src = "img/" + f[3] + ".webp"; };
    if (emb) im.src = emb; else im.onerror();
  };
  im.src = "img/" + f[3] + ".png";
  return im;
}

// ---- Héros : 8 cookies en orbite sur une sphère, rotation libre à 360° (on peut aussi la faire tourner en glissant)
var hs = $("#heroStage"), scene = document.createElement("div");
scene.className = "scene"; hs.appendChild(scene);
var HERO = [1, 10, 5, 3, 6, 2, 9, 8];
var orbit = HERO.map(function (k, i) {
  var y = 1 - (i + 0.5) * 2 / HERO.length, r = Math.sqrt(1 - y * y), phi = i * 2.39996;
  var w = document.createElement("div"), im = img(M[k]);
  w.className = "fl"; im.style.transform = "rotate(" + (i * 53 % 360) + "deg)";
  w.appendChild(im); scene.appendChild(w);
  return { el: w, x: Math.cos(phi) * r, y: y, z: Math.sin(phi) * r };
});
var ax = 0.5, ay = 0, vax = 0.0035, vay = 0.006, held = null, hot = true;
var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
function paint() {
  var S = Math.min(scene.clientWidth, scene.clientHeight), R = S * 0.33;
  var cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
  orbit.forEach(function (o) {
    var y1 = o.y * cx - o.z * sx, z1 = o.y * sx + o.z * cx;
    var x2 = o.x * cy + z1 * sy, z2 = -o.x * sy + z1 * cy, t = (z2 + 1) / 2;
    o.el.style.width = S * 0.3 + "px";
    o.el.style.transform = "translate(-50%,-50%) translate(" + (x2 * R).toFixed(1) + "px," + (y1 * R).toFixed(1) + "px) scale(" + (0.55 + 0.6 * t).toFixed(3) + ")";
    o.el.style.zIndex = Math.round(t * 100);
    o.el.style.opacity = (0.6 + 0.4 * t).toFixed(2);
  });
}
function tick() {
  if (hot && !held) {
    ax += vax; ay += vay;
    vax += (0.0035 - vax) * 0.02; vay += (0.006 - vay) * 0.02;
    paint();
  }
  requestAnimationFrame(tick);
}
if (!still) requestAnimationFrame(tick);
if (window.IntersectionObserver) new IntersectionObserver(function (e) { hot = e[0].isIntersecting; }).observe(hs);
scene.addEventListener("pointerdown", function (e) { held = { x: e.clientX, y: e.clientY }; scene.setPointerCapture(e.pointerId); });
scene.addEventListener("pointermove", function (e) {
  if (!held) return;
  var dx = e.clientX - held.x, dy = e.clientY - held.y;
  held.x = e.clientX; held.y = e.clientY;
  ay += dx * 0.009; ax -= dy * 0.009;
  vay = Math.max(-0.06, Math.min(0.06, dx * 0.009)); vax = Math.max(-0.06, Math.min(0.06, -dy * 0.009));
  paint();
});
function drop() { held = null; }
scene.addEventListener("pointerup", drop);
scene.addEventListener("pointercancel", drop);
window.addEventListener("resize", paint);
paint();

// ---- Plateau 3D
var ring = $("#ring"), stage = $("#stage"), n = M.length, step = 360 / n, W = 150;
var R = Math.round(W / 2 / Math.tan(Math.PI / n)) + 34;
var pos = 0, last = -1, qty = 1, cart = {}, drag = null, moved = false;

var items = M.map(function (f, i) {
  var it = document.createElement("button"), p = document.createElement("div");
  it.type = "button"; it.className = "item"; it.setAttribute("aria-label", f[0]);
  it.style.transform = "rotateY(" + i * step + "deg) translateZ(" + R + "px)";
  p.className = "pop"; p.style.setProperty("--dl", -((i * 1.3) % 6).toFixed(1) + "s");
  p.appendChild(img(f)); it.appendChild(p);
  it.addEventListener("click", function () { if (!moved) go(i); });
  ring.appendChild(it);
  return it;
});

// ---- Grande carte produit (inclinaison au survol)
var card = $("#card");
function showCard(f) {
  var old = card.querySelector("img"), im = img(f, "big");
  if (old) old.remove();
  card.insertBefore(im, card.firstChild);
}
card.addEventListener("pointermove", function (e) {
  var b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
  card.style.setProperty("--tx", (0.5 - y) * 12 + "deg");
  card.style.setProperty("--ty", (x - 0.5) * 14 + "deg");
  card.style.setProperty("--gx", x * 100 + "%");
  card.style.setProperty("--gy", y * 100 + "%");
});
card.addEventListener("pointerleave", function () { card.style.setProperty("--tx", "0deg"); card.style.setProperty("--ty", "0deg"); });

function idx() { return ((Math.round(pos) % n) + n) % n; }
function show() {
  var i = idx(), f = M[i];
  if (i !== last) { qty = 1; last = i; $("#addmsg").textContent = ""; showCard(f); }
  items.forEach(function (it, k) { it.classList.toggle("on", k === i); });
  $("#dName").textContent = f[0];
  $("#dIng").textContent = f[1];
  $("#dPrice").textContent = f[2] + " DA";
  $("#q").textContent = qty;
}
function spinTo(p, anim) {
  pos = p;
  ring.style.transition = anim === false ? "none" : "";
  ring.style.transform = "rotateY(" + (-p * step) + "deg)";
  show();
}
function go(i) { spinTo(Math.round(pos) + ((i - idx() + n + n / 2) % n) - n / 2); }

stage.addEventListener("pointerdown", function (e) {
  if (e.target.closest(".arrow")) return;
  drag = { x: e.clientX, p: pos }; moved = false;
});
stage.addEventListener("pointermove", function (e) {
  if (!drag) return;
  var dx = e.clientX - drag.x;
  if (!moved && Math.abs(dx) > 6) { moved = true; stage.setPointerCapture(e.pointerId); }
  if (moved) spinTo(drag.p - dx / 110, false);
});
function end() {
  if (!drag) return;
  drag = null;
  if (moved) { spinTo(Math.round(pos)); setTimeout(function () { moved = false; }, 0); }
}
stage.addEventListener("pointerup", end);
stage.addEventListener("pointercancel", end);
stage.addEventListener("keydown", function (e) {
  if (e.key === "ArrowLeft") spinTo(Math.round(pos) - 1);
  if (e.key === "ArrowRight") spinTo(Math.round(pos) + 1);
});
$("#prev").onclick = function () { spinTo(Math.round(pos) - 1); };
$("#next").onclick = function () { spinTo(Math.round(pos) + 1); };
$("#qm").onclick = function () { qty = Math.max(1, qty - 1); show(); };
$("#qp").onclick = function () { qty = Math.min(24, qty + 1); show(); };

// ---- Ma boîte
try { cart = JSON.parse(localStorage.getItem("umaimi-box")) || {}; } catch (e) { cart = {}; }
function ids() { return Object.keys(cart).filter(function (k) { return cart[k] > 0 && M[k]; }); }
function total() { return ids().reduce(function (t, k) { return t + M[k][2] * cart[k]; }, 0); }
function renderBox() {
  var list = ids(), h = "", c = 0;
  list.forEach(function (k) {
    var f = M[k], q = cart[k]; c += q;
    h += '<li><span>' + f[0] + '</span><span class="stp"><button type="button" data-k="' + k + '" data-d="-1" aria-label="Retirer un ' + f[0] +
         '">−</button><b>' + q + '</b><button type="button" data-k="' + k + '" data-d="1" aria-label="Ajouter un ' + f[0] +
         '">+</button></span><b>' + f[2] * q + " DA</b></li>";
  });
  $("#blist").innerHTML = h;
  $("#empty").hidden = list.length > 0;
  $("#tot").hidden = list.length === 0;
  $("#totv").textContent = total() + " DA";
  $("#count").textContent = c;
  try { localStorage.setItem("umaimi-box", JSON.stringify(cart)); } catch (e) {}
}
$("#add").onclick = function () {
  var i = idx();
  cart[i] = (cart[i] || 0) + qty;
  $("#addmsg").textContent = qty + " × " + M[i][0] + " ajouté à votre boîte.";
  qty = 1; $("#q").textContent = qty; renderBox();
};
$("#blist").addEventListener("click", function (e) {
  var b = e.target.closest("button"); if (!b) return;
  cart[b.dataset.k] = Math.max(0, cart[b.dataset.k] + Number(b.dataset.d));
  renderBox();
});

// ---- Formulaire de commande (simulation : rien n'est envoyé)
function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
var tm = new Date(); tm.setDate(tm.getDate() + 1);
var minDate = iso(tm); $("#date").min = minDate;
var form = $("#form");
form.addEventListener("change", function () {
  $("#addrw").hidden = form.elements.mode.value === "retrait";
});
form.addEventListener("submit", function (e) {
  e.preventDefault();
  var name = $("#name").value.trim(), tel = $("#tel").value.replace(/[\s.-]/g, ""),
      mode = form.elements.mode.value, addr = $("#addr").value.trim(), date = $("#date").value, note = $("#note").value.trim(), err = "";
  if (!ids().length) err = "Ajoutez au moins un cookie à votre boîte.";
  else if (!name) err = "Indiquez votre nom.";
  else if (!/^(\+213|0)[5-7]\d{8}$/.test(tel)) err = "Entrez un numéro algérien valide, par exemple 0555 12 34 56.";
  else if (mode === "livraison" && !addr) err = "Indiquez l'adresse de livraison à Alger.";
  else if (!date || date < minDate) err = "Choisissez une date à partir de demain : la commande se fait 24 h à l'avance.";
  $("#err").textContent = err;
  if (err) return;
  var lines = ["Bonjour Umaï-Mi, je souhaite passer commande :"];
  ids().forEach(function (k) { lines.push("- " + cart[k] + " × " + M[k][0] + " (" + M[k][2] * cart[k] + " DA)"); });
  lines.push("Total : " + total() + " DA");
  lines.push(mode === "livraison" ? "Livraison à Alger : " + addr : "Retrait sur place");
  lines.push("Pour le : " + date.split("-").reverse().join("/"));
  lines.push("Nom : " + name, "Téléphone : " + tel);
  if (note) lines.push("Remarque : " + note);
  $("#msg").textContent = lines.join("\n");
  $("#copied").textContent = "";
  $("#done").hidden = false;
  $("#done").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("#copy").onclick = function () {
  var t = $("#msg").textContent;
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
    function () { $("#copied").textContent = " Message copié."; },
    function () { $("#copied").textContent = " Copie impossible : sélectionnez le texte à la main."; }
  );
};
$("#back").onclick = function () { $("#done").hidden = true; form.scrollIntoView({ behavior: "smooth" }); };

renderBox();
spinTo(0, false);
})();
