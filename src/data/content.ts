export const DESIGN_POINTS = [
  {
    kicker: 'Headband',
    title: 'A suspended arc.',
    body: 'One continuous band milled from a single billet, 1.8 mm thin, floating over a slow-recovery foam core. Pressure spreads evenly, so you stop noticing it.',
    spec: [['Band weight', '64 g'], ['Clamping force', '4.2 N']],
  },
  {
    kicker: 'Ear cups',
    title: 'Monocoque shells.',
    body: 'Each cup is turned from solid metal. No visible screws, no seams. Four noise-sensing microphones sit flush within the surface.',
    spec: [['Tolerance', '0.02 mm'], ['ANC mics', '4 per cup']],
  },
  {
    kicker: 'Cushions',
    title: 'Sealed by comfort.',
    body: 'Memory foam wrapped in protein leather molds to the shape of your head within minutes, sealing out the room before a single note plays.',
    spec: [['Passive isolation', '−32 dB'], ['Recovery', '4 s']],
  },
  {
    kicker: 'Orbit ring',
    title: 'Light, with purpose.',
    body: 'A ring of light traces the cap. It breathes with your music, glows on calls and fades to nothing in silence. The signature of ORBITAL.',
    spec: [['Light guide', 'Fused silica'], ['States', '6']],
  },
] as const

export const COMPONENTS = [
  {
    id: 'driver',
    name: '40 mm beryllium driver',
    body: 'Ultra-rigid dome, N52 neodymium magnet and copper-clad voice coil. Effortless detail from sub-bass to air.',
    spec: '4 Hz to 40 kHz',
  },
  {
    id: 'pcb',
    name: 'O1 audio silicon',
    body: 'A custom chip runs adaptive noise cancellation and spatial rendering, recalculating 48,000 times per second.',
    spec: '12-core DSP',
  },
  {
    id: 'battery',
    name: 'Graphite-silicon cell',
    body: 'High-density cells deliver a full week of listening. Ten minutes on the cable gives you eight hours.',
    spec: '60 h playback',
  },
  {
    id: 'cushion',
    name: 'Acoustic chamber',
    body: 'A tuned mesh baffle and memory-foam seal form a closed front chamber, so the bass is felt, not just heard.',
    spec: '−32 dB passive',
  },
  {
    id: 'cap',
    name: 'Touch cap',
    body: 'A capacitive surface reads swipes and taps through solid metal, around the light guide of the orbit ring.',
    spec: '0.3 mm sensing',
  },
] as const

export const EXPERIENCE_LINES = [
  { title: 'Silence, engineered.', body: 'Adaptive noise cancellation listens to the world 48,000 times a second, and quietly erases it.' },
  { title: 'Sound that surrounds.', body: 'Spatial audio with dynamic head tracking places every instrument exactly where it was recorded.' },
  { title: '60 hours. Unbroken.', body: 'A full week of commutes, flights and late nights on a single charge.' },
] as const

export const SPECS: [string, [string, string][]][] = [
  ['Acoustics', [['Driver', '40 mm beryllium-coated dynamic'], ['Frequency response', '4 Hz to 40 kHz'], ['Impedance', '32 Ω'], ['Codecs', 'LC3, AAC, aptX Lossless']]],
  ['Noise control', [['Microphones', '12 (8 ANC, 4 voice)'], ['Active cancellation', 'Adaptive, 48 kHz loop'], ['Passive isolation', '−32 dB'], ['Transparency', 'Natural, 3 levels']]],
  ['Power', [['Playback', 'Up to 60 h (ANC on 45 h)'], ['Fast charge', '10 min → 8 h'], ['Port', 'USB-C, lossless audio in']]],
  ['Build', [['Weight', '268 g'], ['Shell', 'Aluminium or grade 5 titanium'], ['Cushions', 'Protein leather, memory foam'], ['Connectivity', 'Bluetooth 5.4, multipoint']]],
]

export const PRICES = { black: 549, aluminium: 549, titanium: 649 } as const
