export const PROMOS = [
  {
    id: "promo-cambio-palestra-2027",
    badge: "PROMO CAMBIO PALESTRA",
    audience:
      "Per chi ha un abbonamento attivo in un'altra palestra del territorio",
    title: "8 MESI A €299",
    price: "€299",
    priceSuffix: "/ 8 mesi",
    highlightNote: "ISCRIZIONE INCLUSA",
    description:
      "Passa alla più grande sala pesi del Bellunese: 8 mesi di accesso libero H24 con iscrizione inclusa.",
    perks: [
      "Accesso H24 alla sala pesi più grande del Bellunese",
      "Quota di iscrizione inclusa nel prezzo",
      "Riservata a chi arriva da un'altra palestra del territorio",
    ],
    // Data inizio opzionale (se omessa è subito attiva)
    startDate: "2026-12-01T00:00:00+01:00",
    // Dopo questa data e ora la promo scompare automaticamente
    endDate: "2027-01-31T23:59:59+01:00",
    expiryLabel: "Valida fino al 31/01/2027",
    whatsappText:
      "Ciao, ho un abbonamento attivo in un'altra palestra e vorrei attivare la promo 8 MESI a 299€ con iscrizione inclusa!",
    urgent: true,
  },
  {
    id: "promo-fedelta-2027",
    badge: "PROMO FEDELTÀ",
    audience: "Riservata ai clienti già iscritti SIN GYM",
    title: "ANNUALE 12 MESI A €420",
    oldPrice: "€500",
    price: "€420",
    priceSuffix: "solo €35/mese",
    highlightNote: "RISPARMI €80 SULL'ANNUALE",
    description:
      "Il vantaggio di essere dei nostri: rinnova per 12 mesi con prezzo bloccato e accesso alla nuova sala pesi.",
    perks: [
      "Accesso alla nuova sala pesi H24",
      "Prezzo bloccato per 12 mesi (solo €35 al mese)",
      "Continuità e massima libertà di allenamento",
    ],
    startDate: "2026-12-01T00:00:00+01:00",
    // Modifica qui la data se la Promo Fedeltà ha una scadenza diversa
    endDate: "2027-01-31T23:59:59+01:00",
    expiryLabel: "Offerta a tempo limitato",
    whatsappText:
      "Ciao, sono già iscritto e vorrei bloccare la Promo Fedeltà Annuale 12 mesi a 420€!",
    urgent: false,
  },
];
