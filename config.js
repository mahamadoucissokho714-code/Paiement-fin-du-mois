 // Configuration du site AEERTT — à adapter avant la mise en ligne.
window.APP_CONFIG = {
  // Adresse de l'API.
  // - Docker + Nginx (même domaine) : laisser ''.
  // - GitHub Pages : URL du serveur API, ex. 'https://api.mon-domaine.com' (sans "/" final).
  API_URL: 'https://serveur-aeertt.onrender.com',

  // Cotisation mensuelle proposée par défaut (FCFA) — à fixer par le bureau.
  MONTANT_MENSUEL: 1000,

  // Coordonnées de paiement de l'association — À REMPLACER par les vrais numéros.
  // Déposer les QR codes (images) à la racine du dépôt GitHub, avec ces noms de fichiers.
  PAIEMENT: {
    // Paiement en ligne automatique (Wave, Orange Money, Free Money, carte) — nécessite PayTech sur le serveur
    'PayTech': {
      paytech: true,
      label: 'Paiement en ligne (Wave, Orange Money, carte)',
      info: 'Vous serez redirigé vers la page sécurisée PayTech pour payer. Votre paiement est validé automatiquement.',
     },
    'SasPay': { numero: '78 288 86 43', titulaire: 'AEERTT', qr: 'qr-saspay.png' },
    'Orange Money': { numero: '78 288 86 43', titulaire: 'AEERTT', qr: 'qr-orange-money.png' },
    'Espèces': { info: 'À remettre au trésorier de l’amicale, qui validera votre paiement.' },   

   
