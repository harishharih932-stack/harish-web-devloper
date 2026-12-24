export interface MetallicCardFinish {
  name: string;
  tier: string;
  background: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  chipFill: string;
  chipStroke: string;
  ringStroke: string;
  sheenColor: string;
}

// Luxury American Express-inspired anodized metallic card finishes
// Zero neon/purple/pink — pure Centurion Black, Platinum Titanium, Reserve Gold,
// British Racing Green, Smoked Espresso, Graphite Slate, Burnished Copper, Oxblood.
const FINISHES: Record<string, MetallicCardFinish> = {
  obsidian: {
    name: 'Centurion Obsidian',
    tier: 'BLACK EDITION',
    background: 'linear-gradient(135deg, #1E1F22 0%, #0D0E10 48%, #181715 100%)',
    border: 'rgba(218, 190, 130, 0.28)',
    textPrimary: '#F6F3EC',
    textSecondary: 'rgba(246, 243, 236, 0.66)',
    accent: '#D8BD82',
    chipFill: 'linear-gradient(145deg, #E2CFA0 0%, #A9894C 55%, #CBB076 100%)',
    chipStroke: 'rgba(25, 22, 16, 0.42)',
    ringStroke: 'rgba(216, 189, 130, 0.14)',
    sheenColor: 'rgba(255, 244, 214, 0.22)',
  },
  platinum: {
    name: 'Brushed Platinum',
    tier: 'PLATINUM SERIES',
    background: 'linear-gradient(135deg, #D9DCE0 0%, #B8BDC4 46%, #CFD3D8 100%)',
    border: 'rgba(255, 255, 255, 0.68)',
    textPrimary: '#1A1C1F',
    textSecondary: 'rgba(26, 28, 31, 0.66)',
    accent: '#574525',
    chipFill: 'linear-gradient(145deg, #F0F2F4 0%, #B6BCC4 55%, #E0E3E7 100%)',
    chipStroke: 'rgba(26, 28, 31, 0.28)',
    ringStroke: 'rgba(26, 28, 31, 0.08)',
    sheenColor: 'rgba(255, 255, 255, 0.42)',
  },
  gold: {
    name: 'Reserve Gold',
    tier: 'GOLD EDITION',
    background: 'linear-gradient(135deg, #DFC487 0%, #B5924C 48%, #CBA964 100%)',
    border: 'rgba(255, 246, 222, 0.56)',
    textPrimary: '#1B160C',
    textSecondary: 'rgba(27, 22, 12, 0.72)',
    accent: '#3B2C11',
    chipFill: 'linear-gradient(145deg, #F5E6BE 0%, #B08B42 56%, #DEC486 100%)',
    chipStroke: 'rgba(27, 22, 12, 0.34)',
    ringStroke: 'rgba(27, 22, 12, 0.09)',
    sheenColor: 'rgba(255, 250, 232, 0.4)',
  },
  emerald: {
    name: 'Racing Green',
    tier: 'APEX SERIES',
    background: 'linear-gradient(135deg, #1E3A30 0%, #10231C 52%, #183229 100%)',
    border: 'rgba(197, 173, 120, 0.32)',
    textPrimary: '#F3EFE6',
    textSecondary: 'rgba(243, 239, 230, 0.66)',
    accent: '#D5BB82',
    chipFill: 'linear-gradient(145deg, #E3CF9E 0%, #A98B4F 56%, #CBB17A 100%)',
    chipStroke: 'rgba(16, 35, 28, 0.4)',
    ringStroke: 'rgba(213, 187, 130, 0.14)',
    sheenColor: 'rgba(240, 232, 206, 0.2)',
  },
  graphite: {
    name: 'Anodized Graphite',
    tier: 'TITANIUM SPEC',
    background: 'linear-gradient(135deg, #34373D 0%, #1D1F23 52%, #292C31 100%)',
    border: 'rgba(255, 255, 255, 0.18)',
    textPrimary: '#F4F5F7',
    textSecondary: 'rgba(244, 245, 247, 0.64)',
    accent: '#D2C09A',
    chipFill: 'linear-gradient(145deg, #DDE0E4 0%, #989DA5 56%, #C4C8CE 100%)',
    chipStroke: 'rgba(20, 22, 26, 0.42)',
    ringStroke: 'rgba(255, 255, 255, 0.09)',
    sheenColor: 'rgba(255, 255, 255, 0.2)',
  },
  bronze: {
    name: 'Espresso Bronze',
    tier: 'SIGNATURE',
    background: 'linear-gradient(135deg, #4A3828 0%, #261C14 52%, #3A2C20 100%)',
    border: 'rgba(216, 184, 134, 0.34)',
    textPrimary: '#F7F2E8',
    textSecondary: 'rgba(247, 242, 232, 0.66)',
    accent: '#E0C28C',
    chipFill: 'linear-gradient(145deg, #EAD1A6 0%, #AD8651 56%, #CEAF7E 100%)',
    chipStroke: 'rgba(38, 28, 20, 0.42)',
    ringStroke: 'rgba(224, 194, 140, 0.14)',
    sheenColor: 'rgba(255, 236, 204, 0.22)',
  },
  oxblood: {
    name: 'Deep Oxblood',
    tier: 'HERITAGE',
    background: 'linear-gradient(135deg, #4A1E24 0%, #270F13 52%, #3C171C 100%)',
    border: 'rgba(218, 188, 140, 0.3)',
    textPrimary: '#F6F1EA',
    textSecondary: 'rgba(246, 241, 234, 0.65)',
    accent: '#DEC18C',
    chipFill: 'linear-gradient(145deg, #E8D2A9 0%, #AE8A53 56%, #CEB17E 100%)',
    chipStroke: 'rgba(39, 15, 19, 0.44)',
    ringStroke: 'rgba(222, 193, 140, 0.14)',
    sheenColor: 'rgba(255, 235, 212, 0.2)',
  },
  copper: {
    name: 'Burnished Copper',
    tier: 'STUDIO EDITION',
    background: 'linear-gradient(135deg, #7D4E35 0%, #4A2C1D 52%, #633D29 100%)',
    border: 'rgba(238, 206, 174, 0.34)',
    textPrimary: '#FAF4ED',
    textSecondary: 'rgba(250, 244, 237, 0.7)',
    accent: '#F0CFA8',
    chipFill: 'linear-gradient(145deg, #F0D6BC 0%, #B4835E 56%, #D7AF8E 100%)',
    chipStroke: 'rgba(74, 44, 29, 0.42)',
    ringStroke: 'rgba(240, 207, 168, 0.14)',
    sheenColor: 'rgba(255, 240, 224, 0.24)',
  },
  pearl: {
    name: 'Ceramic Pearl',
    tier: 'MINIMAL EDITION',
    background: 'linear-gradient(135deg, #F5F2EB 0%, #E3DDD0 52%, #EFEBE2 100%)',
    border: 'rgba(154, 117, 50, 0.24)',
    textPrimary: '#1A1815',
    textSecondary: 'rgba(26, 24, 21, 0.64)',
    accent: '#8B692B',
    chipFill: 'linear-gradient(145deg, #EEDDB8 0%, #B38E48 56%, #D4B776 100%)',
    chipStroke: 'rgba(26, 24, 21, 0.26)',
    ringStroke: 'rgba(139, 105, 43, 0.12)',
    sheenColor: 'rgba(255, 255, 255, 0.5)',
  },
};

const CATEGORY_MAP: Record<string, MetallicCardFinish[]> = {
  IoT: [FINISHES.emerald, FINISHES.obsidian],
  AI: [FINISHES.obsidian, FINISHES.graphite, FINISHES.gold],
  Apps: [FINISHES.platinum, FINISHES.bronze, FINISHES.pearl],
  'Developer Tools': [FINISHES.graphite, FINISHES.obsidian],
  Productivity: [FINISHES.pearl, FINISHES.platinum],
  Business: [FINISHES.gold, FINISHES.bronze],
  Healthcare: [FINISHES.emerald, FINISHES.pearl],
  Engineering: [FINISHES.copper, FINISHES.graphite],
  Security: [FINISHES.oxblood, FINISHES.obsidian],
  Games: [FINISHES.copper, FINISHES.bronze],
  Learning: [FINISHES.platinum, FINISHES.emerald],
  'Client Work': [FINISHES.oxblood, FINISHES.gold],
  Other: [FINISHES.graphite, FINISHES.pearl],
};

export function getCardFinish(category: string, index: number): MetallicCardFinish {
  const palette = CATEGORY_MAP[category] || [FINISHES.obsidian, FINISHES.platinum, FINISHES.gold];
  return palette[index % palette.length];
}

export const PREVIEW_FINISHES: MetallicCardFinish[] = [
  FINISHES.obsidian,
  FINISHES.gold,
  FINISHES.emerald,
];
