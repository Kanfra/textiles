export type YarnStyleId = 'straight' | 'zigzag' | 'rough' | 'twill' | 'basket' | 'loose';

export interface YarnStyle {
  id: YarnStyleId;
  name: string;
  description: string;
}

export const YARN_STYLES: YarnStyle[] = [
  { id: 'straight', name: 'Straight',  description: 'Plain weave — even horizontal threads' },
  { id: 'zigzag',   name: 'Zigzag',   description: 'Chevron weave — classic Kente diagonal' },
  { id: 'rough',    name: 'Rough',     description: 'Roving yarn — thick hand-spun texture'  },
  { id: 'twill',    name: 'Twill',     description: 'Diagonal step weave — dense & durable' },
  { id: 'basket',   name: 'Basket',    description: 'Double weave — grouped block texture' },
  { id: 'loose',    name: 'Sheer',     description: 'Loose open weave — delicate netting' },
];
