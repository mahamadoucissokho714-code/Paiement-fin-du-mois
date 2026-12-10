/* Installation du site sur le téléphone + rappels de fin de mois (notifications). */
(function () {
  'use strict';

  var CFG = window.APP_CONFIG || {};
  var API = (CFG.API_URL || '').replace(/\/$/, '');
  var JOURS_RAPPEL = 3; // bannière affichée pendant les 3 derniers jours du mois
  var CLE_ABONNE = 'aeertt-rappels';
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  function stocker(cle, valeur) {
    try {
      if (valeur === null) localStorage.removeItem(cle);
      else localStorage.setItem(cle, valeur);
    } catch (e) { /* navigation privée : sans effet */ }
  }
  function lire(cle) {
    try { return localStorage.getItem(cle); } catch (e) { return null; }
  }
  function el(tag, attrs, texte) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (texte) n.textContent = texte;
    return n;
  }

  /* ---------- Application installable ---------- */
  var lienManifeste = el('link', { rel: 'manifest', href: 'manifest.webmanifest' });
  document.head.appendChild(lienManifeste);
  var themeColor = el('meta', { name: 'theme-color', content: '#0b7a3b' });
  document.head.appendChild(themeColor);

  var swPret = null;
  if ('serviceWorker' in navigator) {
    swPret = navigator.serviceWorker.register('sw.js').catch(function () { return null; });
  }

  /* ---------- Bannière de rappel (derniers jours du mois) ---------- */
  (function banniere() {
    var d = new Date();
    var dernier = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    var restants = dernier - d.getDate();
    var aujourdhui = d.toISOString().slice(0, 10);
    if (restants >= JOURS_RAPPEL || lire('aeertt-banniere') === aujourdhui) return;

    var quand = restants === 0 ? 'Dernier jour du mois' : 'Il reste ' + restants + ' jour' + (restants > 1 ? 's' : '') + ' avant la fin du mois';
    var b = el('div', { role: 'status' });
    b.style.cssText = 'background:#fff4d6;border-bottom:2px solid #e0a800;color:#4a3500;padding:10px 4%;text-align:center;font-size:.95rem';
    b.appendChild(document.createTextNode('⏰ ' + quand + ' : pensez à payer votre cotisation de ' + MOIS[d.getMonth()] + '. '));
    var lien = el('a', { href: '#payer' }, 'Payer maintenant');
    lien.style.cssText = 'color:#075a2b;font-weight:700;margin-right:12px';
    b.appendChild(lien);
    var fermer = el('button', { type: 'button', 'aria-label': 'Fermer' }, '✕');
    fermer.style.cssText = 'background:none;border:0;font-size:1rem;cursor:pointer;color:#4a3500';
    fermer.addEventListener('click', function () { stocker('aeertt-banniere', aujourdhui); b.remove(); });
    b.appendChild(fermer);
    document.body.insertBefore(b, document.body.firstChild);
  })();

  /* ---------- Carte « Application et rappels » ---------- */
  var pied = document.querySelector('footer');
  if (!pied) return;

  var section = el('section', { id: 'application', class: 'container section' });
  section.appendChild(el('h2', {}, 'Application et rappels'));
  section.appendChild(el('p', {}, 'Installez le site sur votre téléphone et recevez une notification les derniers jours de chaque mois, tant que votre cotisation n’est pas payée.'));

  var boite = el('div', { class: 'card' });
  boite.style.cssText = 'background:#fff;border-radius:12px;padding:20px;box-shadow:0 2px 10px rgba(0,0,0,.06);display:grid;gap:14px';

  var btnInstaller = el('button', { type: 'button', class: 'btn' }, '📲 Installer l’application');
  btnInstaller.hidden = true;
  var aideInstall = el('p', { class: 'petit' });
  aideInstall.hidden = true;

  var lblTel = el('label');
  lblTel.appendChild(document.createTextNode('Votre numéro de téléphone (pour ne pas vous relancer si vous avez déjà payé)'));
  var champTel = el('input', { type: 'tel', placeholder: '77 123 45 67', autocomplete: 'tel', maxlength: '20' });
  lblTel.appendChild(champTel);

  var btnActiver = el('button', { type: 'button', class: 'btn' }, '🔔 Activer les rappels de fin de mois');
  var btnDesactiver = el('button', { type: 'button', class: 'btn' }, '🔕 Désactiver les rappels');
  btnDesactiver.style.background = '#6b7d72';
  btnDesactiver.hidden = true;
  var statut = el('p', { class: 'petit', role: 'status' });

  [btnInstaller, aideInstall, lblTel, btnActiver, btnDesactiver, statut].forEach(function (n) { boite.appendChild(n); });
  section.appendChild(boite);
  pied.parentNode.insertBefore(section, pied);

  var formTel = document.querySelector('form [name="telephone"]');
  if (formTel && formTel.value) champTel.value = formTel.value;

  function message(texte, erreur) {
    statut.className = 'petit ' + (erreur ? 'err' : 'ok');
    statut.textContent = texte;
  }
  function etatActif(actif) {
    btnActiver.hidden = actif;
    lblTel.hidden = actif;
    btnDesactiver.hidden = !actif;
  }

  /* Installation */
  var invite = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    invite = e;
    btnInstaller.hidden = false;
  });
  btnInstaller.addEventListener('click', function () {
    if (!invite) return;
    invite.prompt();
    invite.userChoice.then(function () { invite = null; btnInstaller.hidden = true; });
  });
  window.addEventListener('appinstalled', function () { btnInstaller.hidden = true; message('Application installée.'); });

  var dejaInstalle = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
  if (!dejaInstalle) {
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    aideInstall.hidden = false;
    aideInstall.textContent = ios
      ? 'Sur iPhone : touchez le bouton Partager, puis « Sur l’écran d’accueil ».'
      : 'Si le bouton d’installation n’apparaît pas : menu ⋮ du navigateur, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».';
  }

  /* Rappels */
  var possible = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if (!possible) {
    btnActiver.disabled = true;
    lblTel.hidden = true;
    message('Les rappels ne sont pas disponibles sur ce navigateur. Sur iPhone, installez d’abord le site sur l’écran d’accueil.', true);
  } else if (Notification.permission === 'denied') {
    btnActiver.disabled = true;
    message('Les notifications sont bloquées pour ce site. Autorisez-les dans les réglages du navigateur, puis rechargez la page.', true);
  } else {
    navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription();
    }).then(function (s) {
      if (s && lire(CLE_ABONNE) === '1') { etatActif(true); message('Rappels activés sur cet appareil.'); }
    }).catch(function () { /* état inconnu : le bouton reste proposé */ });
  }

  function cleVersOctets(base64url) {
    var rempli = (base64url + '==='.slice((base64url.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/');
    var brut = atob(rempli);
    var out = new Uint8Array(brut.length);
    for (var i = 0; i < brut.length; i++) out[i] = brut.charCodeAt(i);
    return out;
  }

  btnActiver.addEventListener('click', async function () {
    btnActiver.disabled = true;
    message('Activation en cours…');
    try {
      var perm = await Notification.requestPermission();
      if (perm !== 'granted') throw new Error('Vous n’avez pas autorisé les notifications.');
      await swPret;
      var reg = await navigator.serviceWorker.ready;

      var rc = await fetch(API + '/api/push/cle');
      if (!rc.ok) throw new Error('Serveur indisponible, réessayez dans une minute.');
      var cle = (await rc.json()).cle;

      var abo = await reg.pushManager.getSubscription();
      if (!abo) abo = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cleVersOctets(cle) });

      var ra = await fetch(API + '/api/push/abonner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: abo.toJSON(), telephone: champTel.value.trim() }),
      });
      var json = await ra.json().catch(function () { return {}; });
      if (!ra.ok) { await abo.unsubscribe(); throw new Error(json.error || 'Impossible d’enregistrer l’abonnement.'); }

      stocker(CLE_ABONNE, '1');
      etatActif(true);
      message('Rappels activés : vous serez prévenu les derniers jours du mois.');
    } catch (err) {
      message(err.message || 'Activation impossible.', true);
    } finally {
      btnActiver.disabled = false;
    }
  });

  btnDesactiver.addEventListener('click', async function () {
    try {
      var reg = await navigator.serviceWorker.ready;
      var abo = await reg.pushManager.getSubscription();
      if (abo) {
        await fetch(API + '/api/push/desabonner', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: abo.endpoint }),
        }).catch(function () {});
        await abo.unsubscribe();
      }
    } finally {
      stocker(CLE_ABONNE, null);
      etatActif(false);
      message('Rappels désactivés.');
    }
  });
})();
