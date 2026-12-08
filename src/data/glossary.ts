// src/data/glossary.ts

export interface GlossaryEntry {
  id: string;
  term: string;
  shortLabel?: string;
  definition: string;
  example?: string;
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'ua',
    term: 'Unité Astronomique (UA)',
    shortLabel: 'UA',
    definition:
      'Distance moyenne entre la Terre et le Soleil, soit environ 149,6 millions de kilomètres. Elle sert de mètre étalon pour mesurer les distances dans le système solaire.',
    example: 'Jupiter est à 5,2 UA ; Neptune est à 30 UA.',
  },
  {
    id: 'light-time',
    term: 'Temps-lumière & Année-lumière',
    shortLabel: 'lumière',
    definition:
      'Durée que met la lumière (à 300 000 km/s) pour parcourir une distance. Dans le système solaire on parle en minutes ou heures-lumière ; 1 année-lumière vaut 9 461 milliards de km (63 241 UA).',
    example: 'La lumière du Soleil met 8 min 19 s à atteindre la Terre, et plus de 24 h (1 jour-lumière) pour rejoindre Voyager 1.',
  },
  {
    id: 'l2',
    term: 'Point de Lagrange L2',
    shortLabel: 'L2',
    definition:
      'Zone d\'équilibre gravitationnel située à 1,5 million de km derrière la Terre, à l\'opposé du Soleil. En orbite de halo autour de L2, le Soleil, la Terre et la Lune restent tous du même côté, permettant au bouclier thermique d\'un télescope de bloquer leur chaleur.',
    example: 'C\'est le poste d\'observation du télescope James Webb (JWST).',
  },
  {
    id: 'gravity-assist',
    term: 'Assistance gravitationnelle',
    shortLabel: 'Survol',
    definition:
      'Manœuvre consistant à frôler une planète pour « emprunter » une partie de sa vitesse orbitale afin d\'accélérer, freiner ou changer de direction sans consommer de carburant.',
    example: 'Voyager 2 a utilisé Jupiter, Saturne et Uranus comme frondes gravitationnelles.',
  },
  {
    id: 'heliopause',
    term: 'Héliopause',
    definition:
      'Frontière invisible où le vent solaire (flux de particules émises par le Soleil) s\'efface face au milieu interstellaire, marquant la sortie de la bulle protectrice du Soleil.',
    example: 'Voyager 1 a franchi l\'héliopause en 2012 à 121,6 UA.',
  },
  {
    id: 'retrograde',
    term: 'Rotation ou orbite rétrograde',
    shortLabel: 'Rétrograde',
    definition:
      'Mouvement en sens inverse de la majorité des astres du système solaire (qui tournent dans le sens antihoraire vus du pôle Nord céleste).',
    example: 'Vénus tourne sur elle-même à l\'envers ; Triton orbite à contre-sens autour de Neptune.',
  },
  {
    id: 'gravity-g',
    term: 'Gravité de surface (g)',
    shortLabel: 'g',
    definition:
      'Accélération de la pesanteur à la surface d\'un astre, exprimée par rapport à la Terre (1 g = 9,81 m/s²).',
    example: 'Sur Mars (0,38 g), une personne de 70 kg garde sa masse de 70 kg, mais subit un poids ressenti équivalent à 26,6 kg sur Terre (261 N au lieu de 687 N).',
  },
  {
    id: 'telluric-giant',
    term: 'Tellurique vs Géante gazeuse / de glace',
    definition:
      'Les planètes telluriques (Mercure, Vénus, Terre, Mars) ont une surface rocheuse solide. Les géantes gazeuses (Jupiter, Saturne) sont dominées par l\'hydrogène/hélium ; les géantes de glace (Uranus, Neptune) par l\'eau, le méthane et l\'ammoniac.',
  },
  {
    id: 'ecliptic',
    term: 'Plan de l\'écliptique',
    definition:
      'Plan géométrique dans lequel la Terre orbite autour du Soleil. La quasi-totalité des planètes évoluent près de ce plan, tandis que Voyager 1 et 2 s\'en écartent fortement (+35° et -48°).',
  },
];
