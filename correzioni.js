// Correzioni manuali delle posizioni dei birrifici.
// Restano valide anche quando rigeneri beers.js con estrai-birre.js.
// La chiave è il link del birrificio su Untappd (lo trovi in beers.js, campo "breweryUrl").
// Puoi indicare lat, lng e, se vuoi, il testo della località mostrato nel popup.
window.BEER_FIXES = {
  // La Casetta - Craft Beer Crew: birrificio di Marino (Roma)
  'https://untappd.com/w/la-casetta-craft-beer-crew/564287': {
    lat: 41.76979, lng: 12.65861, location: 'Marino, Lazio, Italia', country: 'Italy',
  },
  // Bud Power: la birra è prodotta da Birreria Pedavena
  'https://untappd.com/w/bud-power-srl/575673': {
    lat: 46.0344, lng: 11.884, location: 'Prodotta da Birreria Pedavena (BL), Italia', country: 'Italy',
  },
  // Liberi Sogni: Milano
  'https://untappd.com/w/liberi-sogni/591017': {
    lat: 45.46419, lng: 9.18963, location: 'Milano, Lombardia, Italia', country: 'Italy',
  },
  // Heineken Česká Republika (Krušovice, Zlatopramen): birrificio di Krušovice
  'https://untappd.com/w/heineken-ceska-republika/9774': {
    lat: 50.17377, lng: 13.77039, location: 'Krušovice, Boemia Centrale, Repubblica Ceca', country: 'Czech Republic',
  },
  // Cisk: La Valletta
  'https://untappd.com/SimondsFarsonsCisk': {
    lat: 35.899, lng: 14.51366, location: 'La Valletta, Malta', country: 'Malta',
  },
  // Ichnusa: Cagliari
  'https://untappd.com/w/ichnusa/8356': {
    lat: 39.2172, lng: 9.11331, location: 'Cagliari, Sardegna, Italia', country: 'Italy',
  },
};

// Categorie di stile aggiuntive: le birre di questi birrifici contano sia nel
// loro stile originale sia nella categoria indicata (filtro "Stile" e
// classifica "Stili"). Nel popup resta lo stile originale di Untappd.
window.STYLE_GROUPS = {
  // Birre trappiste
  Trappist: [
    'https://untappd.com/BieresdeChimay',     // Chimay
    'https://untappd.com/OrvalTrappist',      // Orval
    'https://untappd.com/TrappistWestmalle',  // Westmalle
  ],
};

// Correzioni per singola birra: per quando una birra è prodotta altrove
// rispetto al resto del suo birrificio. La chiave è il link della birra (campo "url").
// Le birre con la stessa "location" finiscono nello stesso puntatore.
window.BEER_FIXES_BEERS = {
  // Raffo (Birra Peroni): Bari
  'https://untappd.com/b/birra-peroni-raffo-ricetta-originale/5756472': {
    lat: 41.12578, lng: 16.86203, location: 'Bari, Puglia, Italia', country: 'Italy',
  },
  // Birra Messina (Heineken Italia): Massafra
  'https://untappd.com/b/heineken-italia-birra-messina/9853': {
    lat: 40.58849, lng: 17.11208, location: 'Massafra, Puglia, Italia', country: 'Italy',
  },
  'https://untappd.com/b/heineken-italia-birra-messina-cristalli-di-sale/3136444': {
    lat: 40.58849, lng: 17.11208, location: 'Massafra, Puglia, Italia', country: 'Italy',
  },
};
