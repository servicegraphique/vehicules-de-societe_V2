/* =====================================================================
   form-v2.js — V2 : validation des questions « marques » et « titre
   d'achat », et synchronisation du consentement en cases a cocher.
   ---------------------------------------------------------------------
   - Etape « Quelles marques vous intéressent ? » (reponse_7_1..11) :
     au moins une marque doit etre cochee pour passer a l'etape suivante.
   - Etape « Vous envisagez cet achat à titre : » (reponse_8) :
     un choix (Professionnel / Particulier) est requis.
   - Consentement : le bouton « Valider » n'est actif que si la case de
     transmission (consentement_transmission, obligatoire) est cochee
     et le telephone saisi ; la case marketing
     (consentement_marketing) reste optionnelle. Le blocage definitif
     de l'envoi reste assure par lead-handler.js.

   Meme pattern que acquisition.js : interception en capture du clic
   « Suivant » de l'etape concernee, avant le handler du multistep.
   ===================================================================== */
(function () {
  'use strict';

  var form = document.querySelector('form[data-ubepro-lead="1"]');
  if (!form) return;

  function stepDe(input) {
    return input ? input.closest('[data-form="step"]') : null;
  }
  function afficherErreur(id, message) {
    var el = document.getElementById(id);
    if (!el) return null;
    el.textContent = message || '';
    el.hidden = !message;
    return el;
  }

  /* ---------- 1. Marques : au moins une case obligatoire ---------- */
  var marquesInputs = form.querySelectorAll('input[type="checkbox"][name^="reponse_7_"]');
  var etapeMarques = stepDe(marquesInputs[0]);

  function marqueSelectionnee() {
    for (var i = 0; i < marquesInputs.length; i++) {
      if (marquesInputs[i].checked) return true;
    }
    return false;
  }

  form.addEventListener('change', function (event) {
    var name = event.target.name || '';
    if (name.indexOf('reponse_7_') === 0) {
      var label = event.target.closest('label');
      if (label) label.classList.toggle('marque-selectionne', event.target.checked);
      if (marqueSelectionnee()) afficherErreur('marques-erreur', '');
    }
    if (name === 'reponse_8') afficherErreur('titre-erreur', '');
  });

  /* ---------- 2. Titre d'achat : un radio obligatoire ---------- */
  var titreInputs = form.querySelectorAll('input[name="reponse_8"]');
  var etapeTitre = stepDe(titreInputs[0]);

  function titreSelectionne() {
    return !!form.querySelector('input[name="reponse_8"]:checked');
  }

  /* ---------- Garde « Suivant » sur les deux etapes ---------- */
  form.addEventListener('click', function (event) {
    var next = event.target.closest ? event.target.closest('[data-form="next-btn"]') : null;
    if (!next) return;

    if (etapeMarques && etapeMarques.contains(next) && !marqueSelectionnee()) {
      event.preventDefault();
      event.stopPropagation();
      afficherErreur('marques-erreur', 'Veuillez sélectionner au moins une marque.');
      if (marquesInputs[0]) marquesInputs[0].focus();
      return;
    }

    if (etapeTitre && etapeTitre.contains(next) && !titreSelectionne()) {
      event.preventDefault();
      event.stopPropagation();
      afficherErreur('titre-erreur', 'Veuillez indiquer si cet achat est à titre professionnel ou particulier.');
      if (titreInputs[0]) titreInputs[0].focus();
    }
  }, true);

  /* ---------- 3. Consentement : etat du bouton « Valider » ---------- */
  var btn = form.querySelector('.bouton-valider') ||
    form.querySelector('[data-form="submit-btn"]') ||
    form.querySelector('input[type="submit"]');
  var caseTransmission = form.querySelector('input[name="consentement_transmission"]');
  var popup = form.querySelector('.popup-consentement');

  function majBoutonValider() {
    if (!btn || !caseTransmission) return;
    var telephone = form.querySelector('input[name="telephone"]');
    var telOk = !telephone || String(telephone.value || '').replace(/[^0-9]/g, '').length >= 10;
    var actif = caseTransmission.checked && telOk;
    btn.disabled = !actif;
    btn.style.opacity = actif ? '1' : '0.4';
    if (caseTransmission.checked && popup) popup.style.display = 'none';
  }

  if (caseTransmission) {
    form.addEventListener('change', function (event) {
      if (event.target.name === 'consentement_transmission' ||
          event.target.name === 'telephone') {
        majBoutonValider();
      }
    });
    var tel = form.querySelector('input[name="telephone"]');
    if (tel) tel.addEventListener('input', majBoutonValider);
    /* Etat initial : Valider inactif tant que le consentement et le
       telephone ne sont pas renseignes (lead-handler bloque aussi
       l'envoi si la case n'est pas cochee). */
    majBoutonValider();
  }
})();
