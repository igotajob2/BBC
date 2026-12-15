export const US_STATES: Record<string, { name: string; abbr: string; electoralVotes: number }> = {
  AL: { name: 'Alabama', abbr: 'AL', electoralVotes: 9 },
  AK: { name: 'Alaska', abbr: 'AK', electoralVotes: 3 },
  AZ: { name: 'Arizona', abbr: 'AZ', electoralVotes: 11 },
  AR: { name: 'Arkansas', abbr: 'AR', electoralVotes: 6 },
  CA: { name: 'California', abbr: 'CA', electoralVotes: 54 },
  CO: { name: 'Colorado', abbr: 'CO', electoralVotes: 10 },
  CT: { name: 'Connecticut', abbr: 'CT', electoralVotes: 7 },
  DE: { name: 'Delaware', abbr: 'DE', electoralVotes: 3 },
  FL: { name: 'Florida', abbr: 'FL', electoralVotes: 30 },
  GA: { name: 'Georgia', abbr: 'GA', electoralVotes: 16 },
  HI: { name: 'Hawaii', abbr: 'HI', electoralVotes: 4 },
  ID: { name: 'Idaho', abbr: 'ID', electoralVotes: 4 },
  IL: { name: 'Illinois', abbr: 'IL', electoralVotes: 19 },
  IN: { name: 'Indiana', abbr: 'IN', electoralVotes: 11 },
  IA: { name: 'Iowa', abbr: 'IA', electoralVotes: 6 },
  KS: { name: 'Kansas', abbr: 'KS', electoralVotes: 6 },
  KY: { name: 'Kentucky', abbr: 'KY', electoralVotes: 8 },
  LA: { name: 'Louisiana', abbr: 'LA', electoralVotes: 8 },
  ME: { name: 'Maine', abbr: 'ME', electoralVotes: 4 },
  MD: { name: 'Maryland', abbr: 'MD', electoralVotes: 10 },
  MA: { name: 'Massachusetts', abbr: 'MA', electoralVotes: 11 },
  MI: { name: 'Michigan', abbr: 'MI', electoralVotes: 15 },
  MN: { name: 'Minnesota', abbr: 'MN', electoralVotes: 10 },
  MS: { name: 'Mississippi', abbr: 'MS', electoralVotes: 6 },
  MO: { name: 'Missouri', abbr: 'MO', electoralVotes: 10 },
  MT: { name: 'Montana', abbr: 'MT', electoralVotes: 4 },
  NE: { name: 'Nebraska', abbr: 'NE', electoralVotes: 5 },
  NV: { name: 'Nevada', abbr: 'NV', electoralVotes: 6 },
  NH: { name: 'New Hampshire', abbr: 'NH', electoralVotes: 4 },
  NJ: { name: 'New Jersey', abbr: 'NJ', electoralVotes: 14 },
  NM: { name: 'New Mexico', abbr: 'NM', electoralVotes: 5 },
  NY: { name: 'New York', abbr: 'NY', electoralVotes: 28 },
  NC: { name: 'North Carolina', abbr: 'NC', electoralVotes: 16 },
  ND: { name: 'North Dakota', abbr: 'ND', electoralVotes: 3 },
  OH: { name: 'Ohio', abbr: 'OH', electoralVotes: 17 },
  OK: { name: 'Oklahoma', abbr: 'OK', electoralVotes: 7 },
  OR: { name: 'Oregon', abbr: 'OR', electoralVotes: 8 },
  PA: { name: 'Pennsylvania', abbr: 'PA', electoralVotes: 19 },
  RI: { name: 'Rhode Island', abbr: 'RI', electoralVotes: 4 },
  SC: { name: 'South Carolina', abbr: 'SC', electoralVotes: 9 },
  SD: { name: 'South Dakota', abbr: 'SD', electoralVotes: 3 },
  TN: { name: 'Tennessee', abbr: 'TN', electoralVotes: 11 },
  TX: { name: 'Texas', abbr: 'TX', electoralVotes: 40 },
  UT: { name: 'Utah', abbr: 'UT', electoralVotes: 6 },
  VT: { name: 'Vermont', abbr: 'VT', electoralVotes: 3 },
  VA: { name: 'Virginia', abbr: 'VA', electoralVotes: 13 },
  WA: { name: 'Washington', abbr: 'WA', electoralVotes: 12 },
  WV: { name: 'West Virginia', abbr: 'WV', electoralVotes: 4 },
  WI: { name: 'Wisconsin', abbr: 'WI', electoralVotes: 10 },
  WY: { name: 'Wyoming', abbr: 'WY', electoralVotes: 3 },
  DC: { name: 'District of Columbia', abbr: 'DC', electoralVotes: 3 },
};

export const PARTY_COLORS: Record<string, string> = {
  Democrat: '#2563eb',
  Republican: '#dc2626',
  Independent: '#808080',
  Libertarian: '#f59e0b',
  Green: '#16a34a',
};

export const getPartyColor = (party: string, opacity = 1): string => {
  const color = PARTY_COLORS[party] || '#808080';
  return color;
};

export const getStatusColor = (status: string, party: string): string => {
  const base = PARTY_COLORS[party] || '#808080';
  switch (status) {
    case 'called': return base;
    case 'likely': return base + 'cc';
    case 'leaning': return base + '88';
    default: return '#d1d5db';
  }
};
