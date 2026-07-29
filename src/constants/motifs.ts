export interface MotifDef {
  id: string;
  name: string;
  description: string;
  path: string;
  defaultWidth: number;
  defaultHeight: number;
}

export interface MotifCategory {
  id: string;
  name: string;
  description: string;
  motifs: MotifDef[];
}

// All paths are normalized to fit within a 100x100 bounding box.
export const MOTIF_CATEGORIES: MotifCategory[] = [
  {
    id: 'adinkra',
    name: 'Adinkra (Ghana)',
    description: 'Akan symbols representing profound philosophical concepts and proverbs.',
    motifs: [
      {
        id: 'adinkra-gye-nyame',
        name: 'Gye Nyame',
        description: 'Except God (Supremacy of God)',
        path: 'M 50 5 C 20 5 5 25 5 50 C 5 75 20 95 50 95 C 80 95 95 75 95 50 C 95 25 80 5 50 5 Z M 50 25 C 35 25 20 37 20 50 C 20 63 35 75 50 75 C 65 75 80 63 80 50 C 80 37 65 25 50 25 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'adinkra-sankofa',
        name: 'Sankofa',
        description: 'Return and get it (Learn from the past)',
        path: 'M 50 80 C 20 80 5 60 10 40 C 15 20 35 10 55 20 C 65 10 85 15 90 35 C 95 55 80 75 55 75 C 55 75 60 85 70 90 L 50 90 C 40 90 30 85 30 80 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'adinkra-dwennimmen',
        name: 'Dwennimmen',
        description: 'Ram\'s Horns (Strength and Humility)',
        path: 'M 50 50 C 50 25 75 20 80 40 C 82 50 75 60 65 58 C 55 56 52 48 50 50 C 48 52 45 56 35 58 C 25 60 18 50 20 40 C 25 20 50 25 50 50 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'adinkra-akoma',
        name: 'Akoma',
        description: 'The Heart (Patience & Tolerance)',
        path: 'M 50 80 C 10 55 0 35 20 20 C 30 12 45 15 50 28 C 55 15 70 12 80 20 C 100 35 90 55 50 80 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'adinkra-eban',
        name: 'Eban',
        description: 'The Fence (Safety & Love)',
        path: 'M 35 0 L 65 0 L 65 35 L 100 35 L 100 65 L 65 65 L 65 100 L 35 100 L 35 65 L 0 65 L 0 35 L 35 35 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'adinkra-fawohodie',
        name: 'Fawohodie',
        description: 'Independence (Freedom)',
        path: 'M 40 0 L 60 0 L 60 35 L 80 35 L 80 50 L 60 50 L 60 100 L 40 100 L 40 50 L 20 50 L 20 35 L 40 35 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'adinkra-sunsum',
        name: 'Sunsum',
        description: 'Spirit (Spiritual Power)',
        path: 'M 50 0 L 61 35 L 98 35 L 68 57 L 79 95 L 50 73 L 21 95 L 32 57 L 2 35 L 39 35 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'adinkra-duafe',
        name: 'Duafe',
        description: 'Wooden Comb (Beauty & Femininity)',
        path: 'M 15 20 C 15 5 85 5 85 20 C 85 45 75 45 75 45 L 75 95 L 65 95 L 65 50 L 55 50 L 55 95 L 45 95 L 45 50 L 35 50 L 35 95 L 25 95 L 25 45 C 25 45 15 45 15 20 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'adinkra-nyamedua',
        name: 'Nyame Dua',
        description: 'Tree of God (God\'s Protection)',
        path: 'M 35 15 L 35 35 L 15 35 L 15 65 L 35 65 L 35 85 L 65 85 L 65 65 L 85 65 L 85 35 L 65 35 L 65 15 Z M 45 25 L 55 25 L 55 45 L 75 45 L 75 55 L 55 55 L 55 75 L 45 75 L 45 55 L 25 55 L 25 45 L 45 45 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'adinkra-osram',
        name: 'Osram Ne Nsoromma',
        description: 'Moon & Star (Love & Harmony)',
        path: 'M 45 15 C 10 15 10 85 45 85 C 25 75 25 25 45 15 Z M 75 35 L 85 35 L 80 45 L 85 55 L 75 50 L 65 55 L 70 45 L 65 35 L 75 40 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'adinkra-aya',
        name: 'Aya',
        description: 'Fern (Endurance & Resourcefulness)',
        path: 'M 45 90 L 55 90 L 55 10 L 45 10 Z M 55 70 L 80 50 L 70 45 L 55 60 Z M 45 60 L 20 40 L 30 35 L 45 50 Z M 55 40 L 90 15 L 80 10 L 55 30 Z M 45 30 L 10 5 L 20 0 L 45 20 Z',
        defaultWidth: 100, defaultHeight: 100,
      }
    ]
  },
  {
    id: 'kente_geo',
    name: 'Kente Geometrics',
    description: 'Iconic structural patterns woven into the warp and weft.',
    motifs: [
      {
        id: 'kente-babadua',
        name: 'Babadua',
        description: 'Resilience (Stepped block)',
        path: 'M 25 0 L 75 0 L 75 25 L 100 25 L 100 75 L 75 75 L 75 100 L 25 100 L 25 75 L 0 75 L 0 25 L 25 25 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'kente-oky',
        name: 'Okyin',
        description: 'Diamond (Destiny)',
        path: 'M 50 0 L 100 50 L 50 100 L 0 50 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'kente-checker',
        name: 'Damon',
        description: 'Checker Block (Strategy)',
        path: 'M 0 0 L 48 0 L 48 48 L 0 48 Z M 52 52 L 100 52 L 100 100 L 52 100 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'kente-chevron',
        name: 'V-Stripe',
        description: 'Chevron (Direction)',
        path: 'M 0 100 L 0 70 L 50 10 L 100 70 L 100 100 L 50 40 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'kente-nkyinkyim',
        name: 'Nkyinkyim',
        description: 'Zigzag (Adaptability)',
        path: 'M 0 65 L 20 15 L 40 65 L 60 15 L 80 65 L 100 15 L 100 35 L 80 85 L 60 35 L 40 85 L 20 35 L 0 85 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'kente-hourglass',
        name: 'Kwadasi',
        description: 'Hourglass (Time)',
        path: 'M 0 0 L 100 0 L 60 50 L 100 100 L 0 100 L 40 50 Z',
        defaultWidth: 100, defaultHeight: 100,
      }
    ]
  },
  {
    id: 'mudcloth',
    name: 'Bogolanfini (Mali)',
    description: 'Earthy, striking geometric shapes from Malian mudcloth.',
    motifs: [
      {
        id: 'bogo-cross',
        name: 'Igloo Cross',
        description: 'Wealth and Luxury',
        path: 'M 40 10 L 60 10 L 60 40 L 90 40 L 90 60 L 60 60 L 60 90 L 40 90 L 40 60 L 10 60 L 10 40 L 40 40 Z M 10 10 L 30 10 L 30 30 L 10 30 Z M 70 10 L 90 10 L 90 30 L 70 30 Z M 10 70 L 30 70 L 30 90 L 10 90 Z M 70 70 L 90 70 L 90 90 L 70 90 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'bogo-concentric',
        name: 'Concentric Diamond',
        description: 'Family / Ancestors',
        path: 'M 50 0 L 100 50 L 50 100 L 0 50 Z M 50 20 L 80 50 L 50 80 L 20 50 Z M 50 40 L 60 50 L 50 60 L 40 50 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'bogo-twirl',
        name: 'Woven Line',
        description: 'Water / Flow of life',
        path: 'M 0 50 Q 25 0 50 50 T 100 50 L 100 70 Q 75 20 50 70 T 0 70 Z',
        defaultWidth: 100, defaultHeight: 100,
      }
    ]
  },
  {
    id: 'ndebele',
    name: 'Ndebele (South Africa)',
    description: 'Vibrant, bold angular designs known for striking symmetry.',
    motifs: [
      {
        id: 'ndebele-razor',
        name: 'Razor Edge',
        description: 'Protection and Sharpness',
        path: 'M 0 0 L 50 50 L 100 0 L 100 20 L 50 70 L 0 20 Z M 0 30 L 50 80 L 100 30 L 100 50 L 50 100 L 0 50 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'ndebele-steps',
        name: 'Stepped House',
        description: 'Home and Community',
        path: 'M 10 100 L 10 70 L 30 70 L 30 40 L 70 40 L 70 70 L 90 70 L 90 100 Z',
        defaultWidth: 100, defaultHeight: 100,
      },
      {
        id: 'ndebele-butterfly',
        name: 'Butterfly Base',
        description: 'Transformation',
        path: 'M 0 0 L 40 50 L 0 100 L 20 100 L 50 60 L 80 100 L 100 100 L 60 50 L 100 0 L 80 0 L 50 40 L 20 0 Z',
        defaultWidth: 100, defaultHeight: 100,
      }
    ]
  }
];

// Flat export for backwards compatibility
export const KENTE_MOTIFS: MotifDef[] = MOTIF_CATEGORIES.flatMap(c => c.motifs);
