/* Memory Trainer – Local content data (original lessons, rooms, word & face pools) */
window.MEMORY_TRAINER_DATA = {
  games: [
    {
      id: 'matrix',
      name: 'Spatial Grid',
      icon: '🟩',
      skill: 'Spatial',
      color: 'linear-gradient(135deg,#059669,#10b981)',
      desc: 'Watch glowing tiles and tap the exact pattern from memory.'
    },
    {
      id: 'numbers',
      name: 'Number Span',
      icon: '🔢',
      skill: 'Working',
      color: 'linear-gradient(135deg,#2563eb,#38bdf8)',
      desc: 'Memorize longer digit sequences forward and test your span.'
    },
    {
      id: 'pairs',
      name: 'Card Pairs',
      icon: '🃏',
      skill: 'Visual',
      color: 'linear-gradient(135deg,#7c3aed,#a78bfa)',
      desc: 'Flip cards, track positions, and match every pair fast.'
    },
    {
      id: 'echo',
      name: 'Sequence Echo',
      icon: '🎵',
      skill: 'Focus',
      color: 'linear-gradient(135deg,#d97706,#fbbf24)',
      desc: 'Repeat the growing pattern of lights and musical tones.'
    },
    {
      id: 'faces',
      name: 'Name & Face',
      icon: '🧑',
      skill: 'Social',
      color: 'linear-gradient(135deg,#db2777,#f472b6)',
      desc: 'Study faces, names, and jobs—then recall who is who.'
    },
    {
      id: 'words',
      name: 'Word Chain',
      icon: '📝',
      skill: 'Verbal',
      color: 'linear-gradient(135deg,#0d9488,#2dd4bf)',
      desc: 'Memorize a quick word list and pick only the words shown.'
    }
  ],

  lessons: [
    {
      id: 'loci',
      icon: '🏛️',
      title: 'The Mind Palace (Method of Loci)',
      time: '2 min',
      summary: 'Place things you want to learn inside familiar rooms.',
      steps: [
        'Choose a room you know well (like your living room or kitchen) and pick 6 clear spots in clockwise order.',
        'Turn each fact or item into a bold, funny mental picture instead of plain words.',
        'Drop each picture onto one spot—for example, a giant loaf of bread bouncing on the sofa.',
        'To recall the list later, mentally walk back through each spot in the exact same order.'
      ],
      tip: 'Try the Palace tab now—tap "Load Sample" and quiz yourself on all 6 spots!'
    },
    {
      id: 'chunking',
      icon: '🔢',
      title: 'Chunking Numbers & Codes',
      time: '1 min',
      summary: 'Break long strings of digits into small 2–3 digit groups.',
      steps: [
        'Short-term memory holds about 4 chunks easily—not 10 separate digits.',
        'Instead of 8-4-9-2-7-1-5-3, read it as "849 – 271 – 53".',
        'Connect familiar chunks (ages, dates, area codes, sports numbers) to make them stick faster.',
        'Say the rhythm out loud twice before looking away.'
      ],
      tip: 'Practice chunking inside the Number Span game!'
    },
    {
      id: 'link',
      icon: '🔗',
      title: 'The Story Link Method',
      time: '2 min',
      summary: 'Chain unrelated words together into one vivid mini-story.',
      steps: [
        'Take two items at a time and make them interact with action or humor.',
        'Example: "Apple + Umbrella + Train" → A giant apple opens an umbrella and hops onto a speeding train.',
        'Bizarre, oversized, or colorful images are far easier for your brain to retrieve than boring ones.',
        'Link item 2 to item 3, item 3 to item 4, until the whole list feels like a movie.'
      ],
      tip: 'Test this technique in the Word Chain game.'
    },
    {
      id: 'names',
      icon: '🧑',
      title: 'Never Forget a Name',
      time: '2 min',
      summary: 'Use the Notice–Picture–Repeat habit when meeting someone.',
      steps: [
        'Notice one memorable feature (smile, glasses, hair, or clothing color).',
        'Turn the name into a sound-alike picture (e.g., "Maya" → smiling Mayan sun, "Leo" → a lion badge).',
        'Glue the picture mentally to the feature you noticed.',
        'Use their name once naturally within the first 10 seconds of the conversation.'
      ],
      tip: 'Practice pairing names and traits in Name & Face!'
    },
    {
      id: 'spaced',
      icon: '⏳',
      title: 'Spaced Repetition (1-3-7)',
      time: '1 min',
      summary: 'Review right before you forget to lock ideas in long-term memory.',
      steps: [
        'Reading something 5 times in one night fades fast.',
        'Review it once after 1 day, again on Day 3, Day 7, and Day 21.',
        'Always test yourself (active recall) before peeking at the answer.',
        'Short 3-minute daily sessions beat long weekend cramming.'
      ],
      tip: 'Complete your 3-minute daily workout here every day to build a streak!'
    }
  ],

  palaces: [
    {
      id: 'living',
      name: 'Living Room',
      icon: '🛋️',
      svg: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="lrWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#222552"/><stop offset="1" stop-color="#17193a"/></linearGradient></defs>
        <rect width="640" height="275" fill="url(#lrWall)"/>
        <rect y="275" width="640" height="125" fill="#2c2448"/>
        <ellipse cx="320" cy="340" rx="220" ry="38" fill="#4338ca" opacity=".32"/>
        <!-- Window -->
        <rect x="65" y="45" width="130" height="120" rx="8" fill="#38bdf8" fill-opacity=".22" stroke="#93c5fd" stroke-width="5"/>
        <path d="M130 45v120M65 105h130" stroke="#93c5fd" stroke-width="4"/>
        <!-- Bookshelf -->
        <rect x="470" y="55" width="120" height="190" rx="6" fill="#3b2f5c" stroke="#6366f1" stroke-width="3"/>
        <path d="M475 105h110M475 155h110M475 200h110" stroke="#6366f1" stroke-width="3"/>
        <rect x="485" y="72" width="14" height="33" fill="#f87171"/><rect x="502" y="76" width="12" height="29" fill="#34d399"/><rect x="520" y="68" width="16" height="37" fill="#fbbf24"/><rect x="550" y="75" width="16" height="30" fill="#38bdf8"/>
        <!-- Framed Art -->
        <rect x="255" y="52" width="130" height="82" rx="6" fill="#1e1b4b" stroke="#fbbf24" stroke-width="5"/>
        <circle cx="298" cy="88" r="14" fill="#fbbf24"/><path d="M262 126l40-36 30 26 24-18 22 28z" fill="#38bdf8" opacity=".75"/>
        <!-- Sofa -->
        <rect x="200" y="205" width="240" height="75" rx="18" fill="#4f46e5"/>
        <rect x="188" y="232" width="32" height="58" rx="10" fill="#4338ca"/><rect x="420" y="232" width="32" height="58" rx="10" fill="#4338ca"/>
        <rect x="210" y="250" width="220" height="36" rx="10" fill="#6366f1"/>
        <!-- Lamp -->
        <line x1="90" y1="275" x2="90" y2="195" stroke="#cbd5e1" stroke-width="5"/>
        <polygon points="62,195 118,195 106,162 74,162" fill="#fde047"/>
        <!-- Coffee Table -->
        <rect x="240" y="305" width="160" height="24" rx="6" fill="#92400e"/>
        <rect x="256" y="329" width="12" height="30" fill="#78350f"/><rect x="372" y="329" width="12" height="30" fill="#78350f"/>
        <!-- Plant -->
        <rect x="148" y="242" width="32" height="38" rx="6" fill="#b45309"/>
        <ellipse cx="164" cy="224" rx="22" ry="18" fill="#10b981"/>
      </svg>`,
      loci: [
        { name: 'Sunny Window', x: 20, y: 26 },
        { name: 'Floor Lamp', x: 14, y: 47 },
        { name: 'Wall Painting', x: 50, y: 23 },
        { name: 'Blue Sofa', x: 50, y: 60 },
        { name: 'Bookshelf', x: 83, y: 34 },
        { name: 'Coffee Table', x: 50, y: 80 }
      ],
      sample: [
        { item: 'Fresh Milk', cue: 'A cow waving from the sunny window.' },
        { item: 'Eggs', cue: 'Six glowing golden eggs balancing on the lampshade.' },
        { item: 'Apples', cue: 'Red apples painting themselves onto the wall frame.' },
        { item: 'Bread', cue: 'A giant warm loaf napping on the blue sofa.' },
        { item: 'Coffee Beans', cue: 'Bookshelf raining roasted beans like confetti.' },
        { item: 'Honey Jar', cue: 'A dripping honey jar stuck right to the coffee table.' }
      ]
    },
    {
      id: 'kitchen',
      name: 'Kitchen',
      icon: '🍳',
      svg: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="280" fill="#17243b"/>
        <rect y="280" width="640" height="120" fill="#1f2937"/>
        <!-- Fridge -->
        <rect x="44" y="80" width="110" height="205" rx="10" fill="#cbd5e1"/>
        <line x1="44" y1="158" x2="154" y2="158" stroke="#64748b" stroke-width="4"/>
        <rect x="134" y="108" width="6" height="32" rx="3" fill="#475569"/><rect x="134" y="176" width="6" height="44" rx="3" fill="#475569"/>
        <!-- Counter & Cabinets -->
        <rect x="190" y="195" width="400" height="90" rx="6" fill="#334155" stroke="#475569" stroke-width="3"/>
        <rect x="184" y="185" width="412" height="14" rx="4" fill="#94a3b8"/>
        <!-- Stove -->
        <rect x="230" y="205" width="96" height="70" rx="6" fill="#0f172a"/>
        <circle cx="258" cy="180" r="14" fill="#ef4444" opacity=".6"/><circle cx="298" cy="180" r="14" fill="#f97316" opacity=".6"/>
        <!-- Hanging Shelf -->
        <rect x="210" y="65" width="210" height="14" rx="4" fill="#b45309"/>
        <rect x="238" y="34" width="22" height="31" rx="4" fill="#fbbf24"/><rect x="278" y="40" width="26" height="25" rx="6" fill="#38bdf8"/><rect x="330" y="28" width="18" height="37" rx="4" fill="#34d399"/>
        <!-- Sink -->
        <rect x="380" y="185" width="90" height="12" fill="#e2e8f0"/>
        <path d="M425 185v-34a14 14 0 0 1 28 0" fill="none" stroke="#94a3b8" stroke-width="6"/>
        <!-- Toaster -->
        <rect x="510" y="156" width="52" height="30" rx="8" fill="#f43f5e"/>
        <!-- Dining Stools -->
        <rect x="240" y="315" width="160" height="18" rx="6" fill="#b45309"/>
        <circle cx="268" cy="355" r="20" fill="#4f46e5"/><circle cx="372" cy="355" r="20" fill="#4f46e5"/>
      </svg>`,
      loci: [
        { name: 'Fridge Door', x: 16, y: 46 },
        { name: 'Spice Shelf', x: 49, y: 18 },
        { name: 'Stove Top', x: 44, y: 52 },
        { name: 'Sink Faucet', x: 68, y: 44 },
        { name: 'Red Toaster', x: 84, y: 42 },
        { name: 'Bar Table', x: 50, y: 82 }
      ],
      sample: [
        { item: 'Hook: Speech Intro', cue: 'A microphone frozen onto the fridge handle.' },
        { item: 'Key Stat #1', cue: 'Glowing 75% label taped to the spice jars.' },
        { item: 'Main Story', cue: 'A boiling pot spilling comic bubbles across the stove.' },
        { item: 'Solution', cue: 'Clear sparkling water flowing from the faucet.' },
        { item: 'Action Step', cue: 'A checklist popping out of the red toaster!' },
        { item: 'Closing Quote', cue: 'Big megaphone sitting on the bar table.' }
      ]
    },
    {
      id: 'garden',
      name: 'Garden',
      icon: '🌳',
      svg: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="gdSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#0f766e"/></linearGradient></defs>
        <rect width="640" height="230" fill="url(#gdSky)"/>
        <rect y="230" width="640" height="170" fill="#14532d"/>
        <circle cx="520" cy="70" r="34" fill="#fde047"/>
        <!-- Path -->
        <path d="M275 400l25-170h40l25 170z" fill="#cbd5e1" opacity=".45"/>
        <!-- Gate Arch -->
        <path d="M275 235v-80a45 45 0 0 1 90 0v80" fill="none" stroke="#e2e8f0" stroke-width="8"/>
        <!-- Tree -->
        <rect x="105" y="165" width="26" height="90" fill="#78350f"/>
        <circle cx="118" cy="145" r="56" fill="#22c55e"/><circle cx="88" cy="160" r="34" fill="#16a34a"/>
        <!-- Fountain -->
        <ellipse cx="320" cy="295" rx="68" ry="20" fill="#94a3b8"/>
        <ellipse cx="320" cy="292" rx="54" ry="12" fill="#38bdf8"/>
        <path d="M320 292v-36" stroke="#bae6fd" stroke-width="5"/>
        <!-- Bench -->
        <rect x="445" y="255" width="120" height="16" rx="4" fill="#b45309"/>
        <rect x="445" y="275" width="120" height="12" rx="4" fill="#92400e"/>
        <rect x="458" y="287" width="10" height="28" fill="#78350f"/><rect x="542" y="287" width="10" height="28" fill="#78350f"/>
        <!-- Flowerbed -->
        <ellipse cx="130" cy="325" rx="75" ry="28" fill="#713f12"/>
        <circle cx="95" cy="318" r="10" fill="#f472b6"/><circle cx="130" cy="312" r="11" fill="#fbbf24"/><circle cx="164" cy="320" r="10" fill="#a78bfa"/>
      </svg>`,
      loci: [
        { name: 'Big Tree', x: 19, y: 38 },
        { name: 'Garden Gate', x: 50, y: 32 },
        { name: 'Bright Sun', x: 81, y: 18 },
        { name: 'Flower Bed', x: 20, y: 80 },
        { name: 'Water Fountain', x: 50, y: 72 },
        { name: 'Wood Bench', x: 79, y: 67 }
      ],
      sample: [
        { item: 'Passport', cue: 'Blue passport hanging from the tree like fruit.' },
        { item: 'Chargers', cue: 'Charging cables tangled around the garden gate.' },
        { item: 'Sunglasses', cue: 'The sun wearing oversized cool shades!' },
        { item: 'Water Bottle', cue: 'Watering the flowers with a giant silver flask.' },
        { item: 'Headphones', cue: 'Water fountain splashing music notes.' },
        { item: 'Notebook', cue: 'A leather diary open on the wooden bench.' }
      ]
    }
  ],

  faces: [
    { name: 'Aarav', role: 'Architect', emoji: '👨‍💼', bg: '#1d4ed8' },
    { name: 'Maya', role: 'Chef', emoji: '👩‍🍳', bg: '#be185d' },
    { name: 'Liam', role: 'Pilot', emoji: '👨‍✈️', bg: '#0f766e' },
    { name: 'Priya', role: 'Doctor', emoji: '👩‍⚕️', bg: '#7c3aed' },
    { name: 'Noah', role: 'Artist', emoji: '👨‍🎨', bg: '#c2410c' },
    { name: 'Sofia', role: 'Engineer', emoji: '👩‍💻', bg: '#0369a1' },
    { name: 'Kenji', role: 'Teacher', emoji: '👨‍🏫', bg: '#15803d' },
    { name: 'Zara', role: 'Scientist', emoji: '👩‍🔬', bg: '#6d28d9' },
    { name: 'Mateo', role: 'Musician', emoji: '🧑‍🎤', bg: '#b45309' },
    { name: 'Hana', role: 'Botanist', emoji: '👩‍🌾', bg: '#047857' },
    { name: 'Omar', role: 'Astronaut', emoji: '👨‍🚀', bg: '#1e3a8a' },
    { name: 'Elena', role: 'Judge', emoji: '👩‍⚖️', bg: '#991b1b' }
  ],

  words: [
    'Anchor', 'Breeze', 'Compass', 'Lantern', 'Marble', 'Orchard', 'Pillow', 'Quartz',
    'Ribbon', 'Saffron', 'Teacup', 'Velvet', 'Walnut', 'Bridge', 'Feather', 'Harbor',
    'Island', 'Jacket', 'Kettle', 'Magnet', 'Nectar', 'Planet', 'Rocket', 'Silver',
    'Tunnel', 'Violin', 'Willow', 'Canyon', 'Desert', 'Falcon', 'Garden', 'Hammer',
    'Candle', 'Mirror', 'Paddle', 'Window', 'Basket', 'Copper', 'Fossil', 'Glacier'
  ],

  pairThemes: [
    ['🚀', '🛰️', '🌙', '⭐', '🌍', '☄️', '🪐', '🔭'],
    ['🍎', '🍋', '🍇', '🍉', '🍓', '🥝', '🍑', '🍍'],
    ['🎨', '🎵', '📚', '♟️', '⚡', '💎', '🧭', '🏆']
  ]
};
