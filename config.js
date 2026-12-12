// Configuration du site AEERTT — à adapter avant la mise en ligne.
window.APP_CONFIG = {
  // Adresse de l'API (serveur Render).
  API_URL: 'https://serveur-aeertt.onrender.com',

  // Cotisation mensuelle proposée par défaut (FCFA) — à fixer par le bureau.
  MONTANT_MENSUEL: 10000,

  // Moyens de paiement proposés aux membres.
  PAIEMENT: {
    // Paiement en ligne automatique (PayTech) — masqué tant que le serveur ne le configure pas
    'PayTech': {
      paytech: true,
      label: 'Paiement en ligne (Wave, Orange Money, carte)',
      info: 'Vous serez redirigé vers la page sécurisée PayTech pour payer. Votre paiement est validé automatiquement.',
    },
    // Paiement automatique SasPay (Wave, Orange Money, carte) : le membre est redirigé vers la page SasPay,
    // et son paiement est validé tout seul. Aucune clé secrète ici : elle reste dans Render.
    'SasPay': {
      paytech: true,
      label: 'SasPay (Wave, Orange Money, carte)',
      info: 'Vous serez redirigé vers la page sécurisée SasPay pour payer avec Wave, Orange Money ou carte. Votre paiement est validé automatiquement.',
    },
    'Orange Money': { numero: '78 288 86 43', titulaire: 'AEERTT', qr: 'qr-orange-money.png' },
    'Espèces': { info: 'À remettre au trésorier de l’amicale, qui validera votre paiement.' },
  },
};
  
    

   

    

   
