import {
  YearEraData,
  ClassicHat,
  ClassicHead,
  CatalogShirt,
  CatalogPants,
  CatalogTShirt,
  CatalogFace,
  CatalogUgcItem,
  MapPreset,
  AvatarPreset,
  AvatarColors,
  HeadType,
  RigType,
  ToolType,
  DynamicLightingSettings
} from '../types/roblox';

export const HISTORICAL_YEARS: YearEraData[] = [
  {
    year: 2004,
    title: 'DynaBlocks Alpha',
    subtitle: 'The Genesis of 3D Physics Simulation',
    codename: 'GoBlocks / DynaBlocks',
    logoText: 'DynaBlocks',
    tixActive: false,
    robuxRate: 'N/A (Pre-Currency)',
    topbarTheme: 'dynablocks',
    defaultMapId: 'dynablocks_grid',
    quote: '"Building interactive physics worlds brick by brick with David Baszucki and Erik Cassel."',
    notableUpdates: [
      'David Baszucki and Erik Cassel program the Interactive Physics prototype engine',
      'Original name was "GoBlocks", soon renamed to "DynaBlocks"',
      'Primitive grey grid with falling 2x4 cubes and basic spring joints',
      'Rudimentary avatar consisting of early block appendages',
      'First network multiplayer synchronization tests in late 2004'
    ],
    clientFeatures: [
      'Raw physics simulation without character customizer',
      'Primitive wireframe and solid shaded blocks',
      'Simple coordinate display and simulation ticker',
      'Gravity and bouncing tests'
    ],
    historicalForumPost: {
      author: 'David (Builderman)',
      badge: 'Founder',
      title: 'Welcome to the DynaBlocks physics simulator!',
      date: 'Dec 12, 2004',
      content: 'Erik and I have been working on a system where anyone can build 3D mechanisms that react with real physics. Try dropping blocks from the sky and watching them stack!'
    }
  },
  {
    year: 2005,
    title: 'DOLOX Beta',
    subtitle: 'The Renaming & Public Alpha Phase',
    codename: 'Dolox v1.0 Beta',
    logoText: 'DOLOX',
    tixActive: false,
    robuxRate: 'Points Test Phase',
    topbarTheme: 'beta2005',
    defaultMapId: 'classic_baseplate',
    quote: '"Because DynaBlocks was hard to remember, we coined DOLOX: Digital + Blocks."',
    notableUpdates: [
      'Officially renamed from DynaBlocks to DOLOX',
      'First public website registered at dolox.com',
      'Introduction of "Dolox Points" (precursor to Robux & Tix)',
      'Green 512x512 baseplate with circular studs introduced',
      'First user accounts created by early testers'
    ],
    clientFeatures: [
      'Early red & blue beveled web buttons',
      'Simple cursor drag and drop brick placement',
      'Basic camera orbit with arrow keys / right mouse button',
      'Classic blocky humanoid shape defined'
    ],
    historicalForumPost: {
      author: 'Erik.Cassel',
      badge: 'Co-Founder',
      title: 'Testing multiplayer block replication',
      date: 'Aug 24, 2005',
      content: 'We have updated the server to replicate block physics across connected players. If you join my place, you can see bricks move in real time.'
    }
  },
  {
    year: 2006,
    title: 'Official Launch',
    subtitle: 'The Birth of the Noob & Classic Building Tools',
    codename: 'Public Release',
    logoText: 'DOLOX',
    tixActive: false,
    robuxRate: 'Robux Introduced',
    topbarTheme: 'classicBlue',
    defaultMapId: 'happy_home',
    quote: '"Powering Imagination: The classic yellow head, blue torso, and green legs avatar is born."',
    notableUpdates: [
      'Official public release of DOLOX in September 2006',
      'Robux (R$) officially introduced as primary currency',
      'The iconic "Noob" color scheme (Yellow, Blue, Green) becomes standard',
      'Building tools: Trowel (Build), Copy Tool, Delete Tool, Drag Tool',
      'Happy Home in Doloxia released as default starter place',
      'Searchable user places and public profile pages'
    ],
    clientFeatures: [
      'Original bright cyan-blue navigation bar',
      'Circle studs with DOLOX debossed on top',
      'Toolbar slot 1-5 keys for tools',
      'In-game top chat bar with white bubble chats'
    ],
    historicalForumPost: {
      author: 'Builderman',
      badge: 'Admin',
      title: 'DOLOX is officially open to the world!',
      date: 'Sep 01, 2006',
      content: 'Welcome all new builders! Check out the Happy Home place to practice using your Trowel tool and build your dream castle.'
    }
  },
  {
    year: 2007,
    title: 'The Golden Era Begins',
    subtitle: 'Tickets (Tix), Badges & Builders Club',
    codename: 'Community Expansion',
    logoText: 'DOLOX',
    tixActive: true,
    robuxRate: '1 R$ ≈ 10 Tix',
    topbarTheme: 'classicBlue',
    defaultMapId: 'crossroads',
    quote: '"Free tickets every day you log in. The legendary economy was born."',
    notableUpdates: [
      'Tickets (Tix) introduced: 10 Tix awarded for daily login, 1 Tix per place visit',
      'Builders Club (BC) launched with the iconic yellow hardhat badge',
      'Badges system added: Homestead, Bricksmith, Combat Initiation, Bloxxer',
      'Crossroads map released by John Shedletsky (Telamon)',
      'Currency Exchange system allowing players to trade Tix for Robux',
      'First Bloxy awards & building contests'
    ],
    clientFeatures: [
      'Classic leaderboard showing "Knockouts" and "Wipes"',
      'Top chat input bar: "Say: [type here]"',
      'Classic yellow Builders Club hardhats',
      'Animated stud surfaces with subtle highlights'
    ],
    historicalForumPost: {
      author: 'Telamon',
      badge: 'Admin',
      title: 'Crossroads is open for Brickbattle!',
      date: 'May 14, 2007',
      content: 'Grab your sword and rocket launcher at Crossroads! Try lunging forward to double your sword damage. See you on the leaderboard!'
    }
  },
  {
    year: 2008,
    title: 'Brickbattle Peak & Studio',
    subtitle: 'The OOF Sound, Physics Destruction & DOLOX Studio',
    codename: 'Studio & Physics Revolution',
    logoText: 'DOLOX',
    tixActive: true,
    robuxRate: '1 R$ ≈ 12 Tix',
    topbarTheme: 'classicBlue',
    defaultMapId: 'chaos_canyon',
    quote: '"The sound heard around the world: OOF."',
    notableUpdates: [
      'The legendary "OOF" sound effect added (from Messiah)',
      'Classic Brickbattle weapon set perfected: Sword, Rocket Launcher, Superball, Slingshot, Timebomb, Trowel',
      'Standalone DOLOX Studio released for world building and scripting',
      'Chaos Canyon and Doomspire Brickbattle reach peak popularity',
      'Unanchored bricks break into loose ragdoll bricks on explosion',
      'Spring physics and hinge joints enable elevators and cars'
    ],
    clientFeatures: [
      'Full Brickbattle physics: rocket knockback, superball bounce',
      'Parts de-anchoring upon blast radius impact',
      'Classic health bar in top right corner (green to red)',
      'Respawn countdown timer'
    ],
    historicalForumPost: {
      author: 'Clockwork',
      badge: 'Community',
      title: 'Physics tips for making working cars in Studio',
      date: 'Oct 04, 2008',
      content: 'Make sure your hinge joints are connected properly to the motor blocks. Set vehicle seat torque high enough so your tires don\'t slip!'
    }
  },
  {
    year: 2009,
    title: 'The Hat Boom & Lua Explosion',
    subtitle: 'The Avatar Shop & Scripted Gameplay Boom',
    codename: 'Catalog Era',
    logoText: 'DOLOX',
    tixActive: true,
    robuxRate: '1 R$ ≈ 14 Tix',
    topbarTheme: 'classicBlue',
    defaultMapId: 'doomspire',
    quote: '"Domino Crowns, Valkyrie Helmets, and Teapots defined your status."',
    notableUpdates: [
      'Massive expansion of Hats in the Catalog (Teapot, Domino Crown, Fedora, Valkyrie)',
      'Lua scripting capabilities massively expanded (RemoteEvents, humanoid states)',
      'Personal place building saves and collaborative building',
      'Custom animations and player-made obstacle courses (Obbies)',
      'Introduction of Turbos and Builders Club tiers'
    ],
    clientFeatures: [
      'Iconic Royal Blue website header with yellow Robux & green Tix icons',
      'Hats render seamlessly attached to avatar Head',
      'Obby lava killbricks with instant "OOF" reset',
      'Friend requests and private messaging'
    ],
    historicalForumPost: {
      author: 'ReeseMcBlox',
      badge: 'Admin',
      title: 'New Limited Hats arriving in the Catalog this weekend!',
      date: 'Jun 19, 2009',
      content: 'Keep an eye on the Catalog page! The Sparkle Time Fedora and Clockwork Shades will be dropping in limited quantities. Trade your Tix now!'
    }
  },
  {
    year: 2010,
    title: 'Smooth Terrain & Stamper Tools',
    subtitle: 'Voxel Terrains and Building Competitions',
    codename: 'Voxel Phase',
    logoText: 'DOLOX',
    tixActive: true,
    robuxRate: '1 R$ ≈ 15 Tix',
    topbarTheme: 'navyBlue',
    defaultMapId: 'crossroads',
    quote: '"Voxel terrain brought grassy hills, water bodies, and subterranean caves."',
    notableUpdates: [
      'Voxel Terrain introduced with voxel water, grass, and rocks',
      'Stamper Tool introduced for modular in-game construction',
      'DOLOX for Mac OS X officially released',
      'Personal Server places allowing players to build persistent creations together',
      'Group features and military clans become a huge social phenomenon'
    ],
    clientFeatures: [
      'Darker navy blue website theme',
      'Material surface options (Grass, Ice, Sand, Slate)',
      'Enhanced shadows and render distances',
      'In-game Stamper tool interface'
    ],
    historicalForumPost: {
      author: 'Stravant',
      badge: 'Master Builder',
      title: 'Terrain generation plugin release',
      date: 'Nov 12, 2010',
      content: 'I have created a script that automatically populates smooth terrain hills and ravines. Try it out in Studio and let me know your thoughts!'
    }
  },
  {
    year: 2011,
    title: 'Client Overhaul & Gear',
    subtitle: 'The Gear System, Eggs & Mobile Exploration',
    codename: 'Modernization Phase 1',
    logoText: 'DOLOX',
    tixActive: true,
    robuxRate: '1 R$ ≈ 16 Tix',
    topbarTheme: 'navyBlue',
    defaultMapId: 'happy_home',
    quote: '"The Gear system brought magical wands, grappling hooks, and boomboxes."',
    notableUpdates: [
      'Gear items introduced to the Catalog (Grapple hooks, boomboxes, potions)',
      'The Great Doloxian Egg Hunt becomes an annual tradition',
      'New UI topbar styling and updated player lists',
      'First Hack Week held at DOLOX HQ',
      'Lighting engine revamp with customizable ambient colors and skyboxes'
    ],
    clientFeatures: [
      'Updated inventory backpack with categorized tool slots',
      'Floating nametags with health indicators above heads',
      'Particle effects system prototypes',
      'Gear permission settings in place configurations'
    ],
    historicalForumPost: {
      author: 'Sorcus',
      badge: 'Admin',
      title: 'Egg Hunt 2011 is officially live!',
      date: 'Apr 22, 2011',
      content: 'Dozens of secret eggs have been hidden throughout the realm! Equipping your binoculars will help you locate the elusive Fabergé Egg.'
    }
  },
  {
    year: 2012,
    title: 'The Dark Theme & Mobile Era',
    subtitle: 'iPad Client Launch & Physics Optimization',
    codename: 'Mobile Expansion',
    logoText: 'DOLOX',
    tixActive: true,
    robuxRate: '1 R$ ≈ 17 Tix',
    topbarTheme: 'navyBlue',
    defaultMapId: 'chaos_canyon',
    quote: '"Dolox went mobile on the Apple iPad, bringing blocky worlds anywhere."',
    notableUpdates: [
      'DOLOX launches on Apple iPad (first mobile touch client)',
      '2012 Dolox Games event celebrating the London Olympics',
      'Smooth plastic surface toggle introduced alongside traditional studs',
      'Dynamic water physics with buoyancy and swimming mechanics',
      'New Studio 2.0 with ribbon interface released'
    ],
    clientFeatures: [
      'Touchscreen virtual joysticks for mobile players',
      'Buoyancy physics in water voxels',
      'Smooth plastic block finish alongside classic studs',
      'Darkened gray and deep blue client HUD'
    ],
    historicalForumPost: {
      author: 'Litozinnamon',
      badge: 'Game Developer',
      title: 'Working on a new raycast weapon engine',
      date: 'Aug 17, 2012',
      content: 'Testing fast projectile calculations using Lua raycasting instead of heavy physical parts. The framerates are dramatically smoother!'
    }
  },
  {
    year: 2013,
    title: 'Dynamic Lighting & DevEx',
    subtitle: 'Voxel Shadows and Developer Exchange',
    codename: 'Lighting & Monetization',
    logoText: 'DOLOX',
    tixActive: true,
    robuxRate: '1 R$ ≈ 18 Tix',
    topbarTheme: 'navyBlue',
    defaultMapId: 'crossroads',
    quote: '"Dynamic Lighting brought real shadows and glowing torches to DOLOX."',
    notableUpdates: [
      'Dynamic Lighting update released: volumetric shadows and PointLights',
      'Developer Exchange (DevEx) launched, allowing creators to cash out Robux for real USD',
      'In loving memory of Erik Cassel (1967-2013), Erik\'s Cape and Memorial',
      'New character animation pack with smoother walk and jump cycles',
      'Outrageous Builders Club (OBC) benefits expanded'
    ],
    clientFeatures: [
      'Voxel lighting: dynamic shadows cast by bricks and sun position',
      'PointLight and SurfaceLight glowing effects',
      'Smoother character run and fall animations',
      'In-game purchase prompts for gamepasses'
    ],
    historicalForumPost: {
      author: 'Builderman',
      badge: 'Founder',
      title: 'In Memory of Erik Cassel',
      date: 'Feb 12, 2013',
      content: 'Erik was my partner in founding DOLOX and one of the kindest, smartest people I ever knew. His passion for physics and learning is built into every line of code here.'
    }
  },
  {
    year: 2014,
    title: 'The Iconic Dark Topbar',
    subtitle: 'Modern Topbar, Materials & Android Launch',
    codename: 'Topbar Era',
    logoText: 'DOLOX',
    tixActive: true,
    robuxRate: '1 R$ ≈ 19 Tix',
    topbarTheme: 'darkTopbar',
    defaultMapId: 'happy_home',
    quote: '"The classic dark charcoal topbar became the definitive look for millions."',
    notableUpdates: [
      'The iconic dark grey Topbar (`#1F2023`) introduced with hamburger menu',
      'DOLOX launches on Android tablets and smartphones',
      'Physical materials overhauled: Neon, Wood planks, Slate, Corroded Metal, Foil',
      'Selection outlines around hovered bricks',
      'User-created game universes and data persistence systems'
    ],
    clientFeatures: [
      'Iconic 2014 dark topbar with hamburger menu icon, chat button, and player list dropdown',
      'Updated 2013–2014 R6 run, idle look-around, V-jump, and overhead slash animations',
      'Neon glowing bricks with bloom effect',
      'Outline shader for targeted blocks',
      'Tab key leaderboard overlay'
    ],
    historicalForumPost: {
      author: 'Badcc',
      badge: 'Developer',
      title: 'Vehicle driving mechanics with new Spring physics',
      date: 'Sep 09, 2014',
      content: 'We are experimenting with new suspension joints and tire friction. Testing a dynamic city game with drivable cruisers soon!'
    }
  },
  {
    year: 2015,
    title: 'Modern Classic & R15 Preview',
    subtitle: 'Smooth Terrain 2.0 & The Final Year of Tix',
    codename: 'R15 & Modern Transition',
    logoText: 'DOLOX',
    tixActive: true,
    robuxRate: '1 R$ ≈ 20 Tix',
    topbarTheme: 'darkTopbar',
    defaultMapId: 'doomspire',
    quote: '"The bridge between classic blocky DOLOX and the modern gaming metaverse."',
    notableUpdates: [
      'Smooth Terrain 2.0 with realistic textures, grass blades, and flowing water',
      'Preview of the 15-joint R15 avatar system (while classic R6 remains beloved)',
      'ParticleEmitter system introduced (smoke, fire, magic sparks)',
      'DOLOX reaches 100 Million visitors milestone',
      'Last full year of Tickets (Tix) before the 2016 retirement'
    ],
    clientFeatures: [
      'ParticleEmitter effects on torches and explosions',
      'Enhanced physics solver (PGS Physics Solver toggle)',
      'Modern chat window with whisper and channel support',
      'High-definition skyboxes and atmosphere settings'
    ],
    historicalForumPost: {
      author: 'Asimo3089',
      badge: 'Creator',
      title: 'Showcasing our new futuristic showcase place',
      date: 'Nov 14, 2015',
      content: 'Using Smooth Terrain 2.0 and new lighting properties, we built a cyberpunk canyon. The visual progress DOLOX made over the past decade is unbelievable!'
    }
  }
];

export const CLASSIC_HATS: ClassicHat[] = [
  {
    id: 'bc_hardhat',
    name: "Builder's Club Hardhat",
    introducedYear: 2007,
    priceTix: 0,
    priceRobux: 0,
    color: '#e6c800',
    type: 'hardhat',
    description: 'The legendary yellow hardhat given to official Builders Club members.'
  },
  {
    id: 'tbc_hardhat',
    name: 'Turbo Builders Club Hardhat',
    introducedYear: 2009,
    priceTix: 0,
    priceRobux: 0,
    color: '#ff6a00',
    type: 'hardhat',
    description: 'Sleek charcoal-black & fiery orange hardhat awarded to Turbo Builders Club members.'
  },
  {
    id: 'obc_hardhat',
    name: 'Outrageous Builders Club Hardhat',
    introducedYear: 2010,
    priceTix: 0,
    priceRobux: 0,
    color: '#dc2626',
    type: 'hardhat',
    description: 'Prestigious obsidian-black, crimson red & gold hardhat for Outrageous Builders Club VIPs.'
  },
  {
    id: 'fedora',
    name: 'Classic Fedora',
    introducedYear: 2007,
    priceTix: 250,
    priceRobux: 25,
    color: '#2a2a2a',
    type: 'fedora',
    description: 'A stylish dark felt fedora with a crisp brim and white hatband.'
  },
  {
    id: 'sparkle_fedora',
    name: 'Sparkle Time Fedora',
    introducedYear: 2009,
    priceTix: 2500,
    priceRobux: 250,
    color: '#1a75ff',
    type: 'sparkle',
    description: 'One of the most sought-after collector hats in all of DOLOX history!'
  },
  {
    id: 'domino_crown',
    name: 'Domino Crown',
    introducedYear: 2008,
    priceTix: 5000,
    priceRobux: 500,
    color: '#00cc88',
    type: 'domino',
    description: 'Emblazoned with the iconic domino pattern, fit for royalty.'
  },
  {
    id: 'valkyrie_helm',
    name: 'Valkyrie Helm',
    introducedYear: 2008,
    priceTix: 10000,
    priceRobux: 1000,
    color: '#d4af37',
    type: 'valkyrie',
    description: 'Forged from mythical metals with proud winged crests.'
  },
  {
    id: 'classic_tophat',
    name: 'Classic Top Hat',
    introducedYear: 2007,
    priceTix: 150,
    priceRobux: 15,
    color: '#1a1a1a',
    type: 'tophat',
    description: 'A distinguished high top hat for the refined 2000s Doloxian.'
  },
  {
    id: 'teapot_hat',
    name: 'Teapot Turret',
    introducedYear: 2008,
    priceTix: 300,
    priceRobux: 30,
    color: '#ff6600',
    type: 'teapot',
    description: 'An actual whistling orange teapot perched proudly on your head!'
  },
  {
    id: 'clockwork_shades',
    name: 'Clockwork Shades',
    introducedYear: 2009,
    priceTix: 1500,
    priceRobux: 150,
    color: '#ffcc00',
    type: 'shades',
    description: 'Gold-rimmed futuristic goggles designed by legendary scripter Clockwork.'
  },
  {
    id: 'red_baseball_cap',
    name: "DOLOX 'D' Red Cap",
    introducedYear: 2007,
    priceTix: 90,
    priceRobux: 10,
    color: '#c4281c',
    type: 'cap',
    description: 'Iconic classic red baseball cap featuring the stitched DOLOX D emblem.'
  },
  {
    id: 'guest_cap',
    name: 'Classic Guest Cap',
    introducedYear: 2010,
    priceTix: 0,
    priceRobux: 0,
    color: '#15181e',
    type: 'cap',
    description: 'The iconic black & red DOLOX Guest baseball cap worn by classic Guests!'
  },
  {
    id: 'guest_wife_cap',
    name: 'Guest Wife Pink Cap',
    introducedYear: 2011,
    priceTix: 0,
    priceRobux: 0,
    color: '#ff66cc',
    type: 'cap',
    description: 'Classic black Guest cap accented with a bright pink visor and side ribbon bow.'
  },
  {
    id: 'girl_guest_cap',
    name: 'Girl Guest Cap',
    introducedYear: 2010,
    priceTix: 0,
    priceRobux: 0,
    color: '#ff66cc',
    type: 'cap',
    description: 'Classic black & hot-pink Girl Guest baseball cap with side ribbon bow and long brunette hair!'
  },
  {
    id: 'girl_guest_hair',
    name: 'Girl Guest Hair',
    introducedYear: 2010,
    priceTix: 0,
    priceRobux: 0,
    color: '#3c2518',
    type: 'hair',
    description: 'Classic 2010–2015 Roblox Girl Guest long brunette hair with bangs, shoulder locks, and pink bow.'
  },
  {
    id: 'guest_wife_hair',
    name: 'Guest Wife Hair',
    introducedYear: 2011,
    priceTix: 0,
    priceRobux: 0,
    color: '#ff4db8',
    type: 'hair',
    description: 'Classic 2011–2015 Guest Wife voluminous wavy chestnut hair with hot-pink headband, side bow, and flowing ponytail.'
  },
  {
    id: 'pal_hair',
    name: 'Pal Hair',
    introducedYear: 2014,
    priceTix: 0,
    priceRobux: 0,
    color: '#c99846',
    type: 'hair',
    description: 'The legendary free 2014 sandy-blonde spiky Pal Hair worn by classic starter avatars.'
  },
  {
    id: 'beautiful_hair',
    name: 'Beautiful Hair for Beautiful People',
    introducedYear: 2010,
    priceTix: 95,
    priceRobux: 10,
    color: '#231712',
    type: 'hair',
    description: 'Iconic 2010 messy spiky brunette swoop hair worn by every classic brickbattler.'
  },
  {
    id: 'red_shaggy',
    name: 'Classic Red Shaggy',
    introducedYear: 2009,
    priceTix: 120,
    priceRobux: 15,
    color: '#8f2518',
    type: 'hair',
    description: 'Wild shaggy auburn-crimson hair from the classic 2009 catalog.'
  },
  {
    id: 'golden_princess_hair',
    name: 'Golden Blonde Hair',
    introducedYear: 2011,
    priceTix: 0,
    priceRobux: 0,
    color: '#eab84e',
    type: 'hair',
    description: 'Long wavy golden-blonde hair with parted bangs and flowing shoulder curls.'
  },
  {
    id: 'traffic_cone',
    name: 'Traffic Cone',
    introducedYear: 2008,
    priceTix: 120,
    priceRobux: 15,
    color: '#ff6600',
    type: 'cone',
    description: 'Safety first! A bright orange street cone balanced right on your Peabrain head.'
  },
  {
    id: 'wizard_hat',
    name: 'Mystic Wizard Hat',
    introducedYear: 2008,
    priceTix: 450,
    priceRobux: 45,
    color: '#1e3a8a',
    type: 'wizard',
    description: 'Enchanted star-trimmed wizard hat worn by classic RPG realm mages.'
  },
  {
    id: 'viking_helm',
    name: 'Viking Horned Helm',
    introducedYear: 2007,
    priceTix: 600,
    priceRobux: 60,
    color: '#94a3b8',
    type: 'viking',
    description: 'Forged steel helmet with twin curved horns built for Sword Fights.'
  }
];

export const CLASSIC_SHIRTS: CatalogShirt[] = [
  {
    id: 'bc_jacket',
    name: 'Builders Club Hoodie',
    creator: 'DOLOX',
    introducedYear: 2008,
    priceTix: 100,
    priceRobux: 15,
    primaryColor: '#1f2937',
    accentColor: '#f59e0b',
    description: 'Official Builders Club zip-up hoodie with golden zipper and BC stripe sleeves.'
  },
  {
    id: 'red_flannel',
    name: 'Lumberjack Red Flannel',
    creator: 'Builderman',
    introducedYear: 2008,
    priceTix: 75,
    priceRobux: 10,
    primaryColor: '#b91c1c',
    accentColor: '#111827',
    description: 'Cozy classic red-and-black plaid flannel shirt with rolled cuffs.'
  },
  {
    id: 'roblox_varsity',
    name: 'DOLOX Varsity Jacket',
    creator: 'Telamon',
    introducedYear: 2009,
    priceTix: 150,
    priceRobux: 20,
    primaryColor: '#0d69ac',
    accentColor: '#f3f4f6',
    description: 'Royal blue letterman jacket with white sleeves and classic striped collar.'
  },
  {
    id: 'tuxedo',
    name: 'Classic Black Tuxedo',
    creator: 'DOLOX',
    introducedYear: 2008,
    priceTix: 250,
    priceRobux: 25,
    primaryColor: '#111827',
    accentColor: '#ffffff',
    description: 'Sharp formal black tuxedo with crisp white dress shirt and bow tie.'
  },
  {
    id: 'knight_armor',
    name: 'Brickbattle Knight Armor',
    creator: 'SFOTH',
    introducedYear: 2009,
    priceTix: 350,
    priceRobux: 35,
    primaryColor: '#64748b',
    accentColor: '#cbd5e1',
    description: 'Silver plated breastplate and armored gauntlets for Heights duels.'
  },
  {
    id: 'girl_guest_shirt',
    name: 'Girl Guest Jacket & Shirt',
    creator: 'DOLOX',
    introducedYear: 2010,
    priceTix: 0,
    priceRobux: 0,
    primaryColor: '#181c24',
    accentColor: '#ff66cc',
    description: 'Free classic black Girl Guest jacket with hot-pink sleeves trim, collar, and heart badge.'
  },
  {
    id: 'neon_cyber',
    name: '2015 Cyber Neon Suit',
    creator: 'Asimo3089',
    introducedYear: 2015,
    priceTix: 0,
    priceRobux: 50,
    primaryColor: '#0f172a',
    accentColor: '#06b6d4',
    description: 'Futuristic dark techsuit illuminated with glowing cyan circuit lines.'
  }
];

export const CLASSIC_PANTS: CatalogPants[] = [
  {
    id: 'classic_jeans',
    name: 'Classic Blue Jeans',
    creator: 'DOLOX',
    introducedYear: 2008,
    priceTix: 15,
    priceRobux: 2,
    primaryColor: '#1d4ed8',
    accentColor: '#fbbf24',
    description: 'Classic 2008 stitched denim jeans with gold belt buckle and pockets.'
  },
  {
    id: 'tuxedo_pants',
    name: 'Tuxedo Slacks',
    creator: 'Clockwork',
    introducedYear: 2009,
    priceTix: 30,
    priceRobux: 5,
    primaryColor: '#111827',
    accentColor: '#e5e7eb',
    description: 'Crisp black formal slacks with satin side stripes and dress shoes.'
  },
  {
    id: 'cargo_camo',
    name: 'Brickbattle Cargo Pants',
    creator: 'Telamon',
    introducedYear: 2008,
    priceTix: 25,
    priceRobux: 4,
    primaryColor: '#3f6212',
    accentColor: '#1c1917',
    description: 'Rugged olive-green combat cargos ready for Doomspire Brickbattle.'
  },
  {
    id: 'knight_greaves',
    name: 'Silver Knight Greaves',
    creator: 'Shedletsky',
    introducedYear: 2010,
    priceTix: 80,
    priceRobux: 20,
    primaryColor: '#64748b',
    accentColor: '#cbd5e1',
    description: 'Armored steel leg plates forged for Sword Fights on the Heights.'
  },
  {
    id: 'girl_guest_pants',
    name: 'Girl Guest Pink-Trim Jeans',
    creator: 'DOLOX',
    introducedYear: 2010,
    priceTix: 0,
    priceRobux: 0,
    primaryColor: '#181c24',
    accentColor: '#ff66cc',
    description: 'Matching dark jeans with hot-pink sneaker accents and belt trim.'
  },
  {
    id: 'cyber_leggings',
    name: '2015 Neon Tech Pants',
    creator: 'Asimo3089',
    introducedYear: 2015,
    priceTix: 0,
    priceRobux: 35,
    primaryColor: '#0f172a',
    accentColor: '#06b6d4',
    description: 'Sleek futuristic dark leg armor with glowing cyan circuit strips.'
  }
];

export const CLASSIC_TSHIRTS: CatalogTShirt[] = [
  {
    id: 'roblox_r_tee',
    name: "Classic 'D' Logo T-Shirt",
    creator: 'DOLOX',
    introducedYear: 2006,
    priceTix: 10,
    priceRobux: 2,
    badgeColor: '#dc2626',
    description: 'The iconic tilted red DOLOX D block stamp worn on your chest.'
  },
  {
    id: 'bloxxer',
    name: 'Bloxxer Medal T-Shirt',
    creator: 'Telamon',
    introducedYear: 2007,
    priceTix: 50,
    priceRobux: 5,
    badgeColor: '#b91c1c',
    description: 'Awarded to classic Brickbattle veterans who dominate Crossroads.'
  },
  {
    id: 'epic_face_tee',
    name: 'Awesome Face T-Shirt',
    creator: 'Clockwork',
    introducedYear: 2009,
    priceTix: 40,
    priceRobux: 5,
    badgeColor: '#f5cd2f',
    description: 'Legendary 2009 meme grin printed right across your torso.'
  },
  {
    id: 'guest_tee',
    name: 'Classic Guest Chest Logo',
    creator: 'DOLOX',
    introducedYear: 2008,
    priceTix: 0,
    priceRobux: 0,
    badgeColor: '#111827',
    description: 'Authentic white DOLOX Guest emblem badge on dark charcoal.'
  },
  {
    id: 'girl_guest_tee',
    name: 'Girl Guest Pink Logo Tee',
    creator: 'DOLOX',
    introducedYear: 2010,
    priceTix: 0,
    priceRobux: 0,
    badgeColor: '#ff66cc',
    description: 'Classic DOLOX Girl Guest pink-and-white chest logo with heart emblem.'
  },
  {
    id: 'builders_tee',
    name: 'Builders Club Emblem Tee',
    creator: 'Builderman',
    introducedYear: 2007,
    priceTix: 30,
    priceRobux: 5,
    badgeColor: '#f59e0b',
    description: 'Crisp Builders Club hardhat & wrench crest.'
  },
  {
    id: 'noob_heart',
    name: 'I Heart Brickbattle Tee',
    creator: 'Shedletsky',
    introducedYear: 2008,
    priceTix: 25,
    priceRobux: 3,
    badgeColor: '#ef4444',
    description: 'Show your love for Swords, Rockets, and Classic Studs.'
  }
];

export const CLASSIC_FACES: CatalogFace[] = [
  {
    id: 'defaultSmile',
    name: 'Classic Smile',
    introducedYear: 2006,
    priceTix: 0,
    priceRobux: 0,
    description: 'The timeless friendly smile worn by every classic Doloxian.'
  },
  {
    id: 'classicOof',
    name: 'Surprised / OOF',
    introducedYear: 2007,
    priceTix: 25,
    priceRobux: 5,
    description: 'Shocked X-eyes expression right as a rocket lands nearby!'
  },
  {
    id: 'cool',
    name: 'Cool Shades',
    introducedYear: 2008,
    priceTix: 75,
    priceRobux: 10,
    description: 'Glossy dark sunglasses with a confident classic smirk.'
  },
  {
    id: 'epicFace',
    name: 'Awesome / Epic Face',
    introducedYear: 2009,
    priceTix: 200,
    priceRobux: 25,
    description: 'Massive joyful grin with rosy cheeks straight from 2009.'
  },
  {
    id: 'chill',
    name: 'Chill Face',
    introducedYear: 2011,
    priceTix: 120,
    priceRobux: 15,
    description: 'Laid-back half-smile and relaxed eyes for obby speedrunners.'
  },
  {
    id: 'sillyTongue',
    name: 'Silly Tongue (:P)',
    introducedYear: 2009,
    priceTix: 90,
    priceRobux: 12,
    description: 'Playful winking face with tongue sticking out.'
  },
  {
    id: 'stare',
    name: 'Check It / Stare',
    introducedYear: 2010,
    priceTix: 150,
    priceRobux: 20,
    description: 'Iconic raised-eyebrow confident stare.'
  },
  {
    id: 'vintageDyna',
    name: '2004 DynaBot Visor',
    introducedYear: 2004,
    priceTix: 0,
    priceRobux: 0,
    description: 'Glowing cyan pixel visor from the original 2004 DynaBlocks prototype.'
  }
];

export const UGC_ITEMS: CatalogUgcItem[] = [
  {
    id: 'ugc_angel_wings',
    name: 'Starlight Angel Wings',
    creator: '@SeraphUGC',
    slot: 'Back',
    priceRobux: 120,
    color: '#f8fafc',
    accentColor: '#fbbf24',
    description: 'Community-crafted feathered white wings with golden trim.'
  },
  {
    id: 'ugc_cyber_halo',
    name: 'Neon Cyber Halo',
    creator: '@SynthCreator',
    slot: 'Head',
    priceRobux: 85,
    color: '#06b6d4',
    accentColor: '#a855f7',
    description: 'Floating holographic dual-ring halo hovering above your head.'
  },
  {
    id: 'ugc_boombox',
    name: 'Golden Retro Boombox',
    creator: '@BloxBeats',
    slot: 'Back',
    priceRobux: 95,
    color: '#1e293b',
    accentColor: '#fbbf24',
    description: 'Classic stereo boombox strapped across your back with twin speakers.'
  },
  {
    id: 'ugc_demon_horns',
    name: 'Crimson Oni Horns',
    creator: '@ForgeMaster',
    slot: 'Head',
    priceRobux: 75,
    color: '#dc2626',
    accentColor: '#111827',
    description: 'Curved crimson UGC horns crafted for fierce brickbattlers.'
  },
  {
    id: 'ugc_cat_ears',
    name: 'Pastel Cat Ears',
    creator: '@PixelKits',
    slot: 'Head',
    priceRobux: 60,
    color: '#f472b6',
    accentColor: '#fdf2f8',
    description: 'Cute twin UGC cat ears headband in bright pastel pink.'
  },
  {
    id: 'ugc_shoulder_pet',
    name: 'Mini Bloxxy Buddy',
    creator: '@StudWorks',
    slot: 'Shoulder',
    priceRobux: 110,
    color: '#3b82f6',
    accentColor: '#facc15',
    description: 'Tiny blocky robot companion perched right on your left shoulder!'
  }
];

export const CLASSIC_HEADS: ClassicHead[] = [
  {
    id: 'ball',
    name: 'Ball Head',
    introducedYear: 2004,
    priceTix: 0,
    priceRobux: 0,
    description: 'Classic 2004–2005 spherical DynaBlocks / DOLOX Beta ball head with no face (supported 2004–2005).'
  },
  {
    id: 'peabrain',
    name: 'Peabrain Head',
    introducedYear: 2006,
    priceTix: 250,
    priceRobux: 25,
    description: 'The rounded beveled DOLOX Peabrain head in classic proportions (2006–2015 only; not supported in 2004–2005).'
  }
];

export const CLASSIC_AVATARS: AvatarPreset[] = [
  {
    id: 'noob',
    name: 'Classic Noob',
    era: '2006',
    description: 'The iconic yellow, blue, and green starter Doloxian.',
    colors: {
      head: '#f5cd2f',
      torso: '#0d69ac',
      leftArm: '#f5cd2f',
      rightArm: '#f5cd2f',
      leftLeg: '#4b974b',
      rightLeg: '#4b974b',
      faceType: 'defaultSmile',
      headType: 'peabrain',
      equippedHatId: undefined
    }
  },
  {
    id: 'builderman',
    name: 'Builderman',
    era: '2006–2015',
    description: 'David Baszucki’s legendary Builders Club founder look.',
    colors: {
      head: '#f5cd2f',
      torso: '#da8540',
      leftArm: '#f5cd2f',
      rightArm: '#f5cd2f',
      leftLeg: '#635f61',
      rightLeg: '#635f61',
      faceType: 'cool',
      headType: 'peabrain',
      equippedHatId: 'bc_hardhat'
    }
  },
  {
    id: 'telamon',
    name: 'Telamon',
    era: '2007–2010',
    description: 'Crossroads creator with the coveted Domino Crown.',
    colors: {
      head: '#f5cd2f',
      torso: '#f2f3f2',
      leftArm: '#f5cd2f',
      rightArm: '#f5cd2f',
      leftLeg: '#0d69ac',
      rightLeg: '#0d69ac',
      faceType: 'defaultSmile',
      headType: 'peabrain',
      equippedHatId: 'domino_crown'
    }
  },
  {
    id: 'clockwork',
    name: 'Clockwork',
    era: '2008–2009',
    description: 'Golden shades and the whistling orange teapot turret.',
    colors: {
      head: '#f5cd2f',
      torso: '#1b2a34',
      leftArm: '#f5cd2f',
      rightArm: '#f5cd2f',
      leftLeg: '#1b2a34',
      rightLeg: '#1b2a34',
      faceType: 'cool',
      headType: 'peabrain',
      equippedHatId: 'teapot_hat'
    }
  },
  {
    id: 'dynabot',
    name: '2004 DynaBot',
    era: '2004',
    description: 'Early metallic physics-simulator robot from DynaBlocks.',
    colors: {
      head: '#a19f9d',
      torso: '#635f61',
      leftArm: '#a19f9d',
      rightArm: '#a19f9d',
      leftLeg: '#1b2a34',
      rightLeg: '#1b2a34',
      faceType: 'vintageDyna',
      headType: 'ball',
      equippedHatId: undefined
    }
  },
  {
    id: 'guest',
    name: 'Classic Guest',
    era: '2010–2015',
    description: 'Mysterious DOLOX Guest wearing the iconic black-and-red Guest Cap.',
    colors: {
      head: '#f2f3f2',
      torso: '#1b2a34',
      leftArm: '#f2f3f2',
      rightArm: '#f2f3f2',
      leftLeg: '#1b2a34',
      rightLeg: '#1b2a34',
      faceType: 'defaultSmile',
      headType: 'peabrain',
      torsoType: 'classic',
      tshirtId: 'guest_tee',
      equippedHatId: 'guest_cap'
    }
  },
  {
    id: 'girl_guest',
    name: 'Girl Guest',
    era: '2010–2015',
    description: 'Classic Girl Guest wearing the Girl Guest Cap, Girl Guest Jacket, and Girl Torso.',
    colors: {
      head: '#f2f3f2',
      torso: '#1b2a34',
      leftArm: '#f2f3f2',
      rightArm: '#f2f3f2',
      leftLeg: '#ff66cc',
      rightLeg: '#ff66cc',
      faceType: 'chill',
      headType: 'peabrain',
      torsoType: 'girl',
      shirtId: 'girl_guest_shirt',
      tshirtId: 'girl_guest_tee',
      equippedHatId: 'girl_guest_cap'
    }
  },
  {
    id: 'guest_wife',
    name: 'Guest Wife',
    era: '2011–2015',
    description: 'Classic Girl Wife Guest wearing the Pink Guest Cap, Girl Guest Jacket, and Girl Torso.',
    colors: {
      head: '#f2f3f2',
      torso: '#1b2a34',
      leftArm: '#f2f3f2',
      rightArm: '#f2f3f2',
      leftLeg: '#ff66cc',
      rightLeg: '#ff66cc',
      faceType: 'chill',
      headType: 'peabrain',
      torsoType: 'girl',
      shirtId: 'girl_guest_shirt',
      tshirtId: 'girl_guest_tee',
      equippedHatId: 'guest_wife_cap'
    }
  },
  {
    id: 'peabrain',
    name: 'Peabrain',
    era: '2009',
    description: 'Classic Doloxian rocking the rounded Peabrain head.',
    colors: {
      head: '#f5cd2f',
      torso: '#0d69ac',
      leftArm: '#f5cd2f',
      rightArm: '#f5cd2f',
      leftLeg: '#4b974b',
      rightLeg: '#4b974b',
      faceType: 'defaultSmile',
      headType: 'peabrain',
      equippedHatId: undefined
    }
  },
  {
    id: 'valkyrie',
    name: 'Valkyrie Knight',
    era: '2008–2015',
    description: 'Royal purple armor crowned with the winged Valkyrie Helm.',
    colors: {
      head: '#d7c599',
      torso: '#6b327b',
      leftArm: '#d7c599',
      rightArm: '#d7c599',
      leftLeg: '#1b2a34',
      rightLeg: '#1b2a34',
      faceType: 'cool',
      headType: 'peabrain',
      equippedHatId: 'valkyrie_helm'
    }
  },
  {
    id: 'sparkle',
    name: 'Sparkle VIP',
    era: '2009–2012',
    description: 'High-roller trader wearing the Sparkle Time Fedora.',
    colors: {
      head: '#f5cd2f',
      torso: '#80bbdb',
      leftArm: '#f5cd2f',
      rightArm: '#f5cd2f',
      leftLeg: '#1b2a34',
      rightLeg: '#1b2a34',
      faceType: 'cool',
      headType: 'peabrain',
      equippedHatId: 'sparkle_fedora'
    }
  },
  {
    id: 'oof_victim',
    name: 'Brickbattle OOF',
    era: '2008',
    description: 'Caught in a Crossroads rocket blast!',
    colors: {
      head: '#f5cd2f',
      torso: '#c4281c',
      leftArm: '#f5cd2f',
      rightArm: '#f5cd2f',
      leftLeg: '#635f61',
      rightLeg: '#635f61',
      faceType: 'classicOof',
      headType: 'peabrain',
      equippedHatId: 'fedora'
    }
  },
  {
    id: 'r15_preview_2015',
    name: '2015 R15 Rig',
    era: '2015',
    description: '15-joint articulated R15 avatar preview with bending elbows, knees, waist, and ankles.',
    colors: {
      head: '#d7c599',
      torso: '#0f172a',
      leftArm: '#d7c599',
      rightArm: '#d7c599',
      leftLeg: '#0f172a',
      rightLeg: '#0f172a',
      faceType: 'cool',
      headType: 'peabrain',
      torsoType: 'classic',
      rigType: 'r15',
      shirtId: 'neon_cyber',
      pantsId: 'cyber_leggings',
      equippedHatId: 'pal_hair'
    }
  }
];

export const MAP_PRESETS: MapPreset[] = [
  {
    id: 'happy_home',
    name: 'Happy Home in Doloxia',
    year: 2006,
    description: 'The original 2006 starter house with yellow brick walls, red shingle roof, chimney, fencing, and green lawn.',
    spawnPoint: [0, 2, 18],
    skyColor: '#6fa8dc',
    fogColor: '#bfe0ff',
    baseplateColor: '#3c7a2b'
  },
  {
    id: 'crossroads',
    name: 'Crossroads Brickbattle',
    year: 2007,
    description: 'The legendary brickbattle arena by Telamon featuring the central watchtower, floating brick bridges, and spawn towers.',
    spawnPoint: [0, 2, 22],
    skyColor: '#5c94cc',
    fogColor: '#a8d2ff',
    baseplateColor: '#555555'
  },
  {
    id: 'chaos_canyon',
    name: 'Chaos Canyon',
    year: 2008,
    description: 'Rugged desert canyon fortress with stone arches, battlements, and treacherous cliffs.',
    spawnPoint: [0, 4, 16],
    skyColor: '#e0a96d',
    fogColor: '#ffd9aa',
    baseplateColor: '#b87d4b'
  },
  {
    id: 'dynablocks_grid',
    name: 'DynaBlocks 2004 Physics Lab',
    year: 2004,
    description: 'The raw 2004 physics testing grid with inclined ramp, domino stack, pendulum, and unanchored blocks.',
    spawnPoint: [0, 2, 14],
    skyColor: '#2b303c',
    fogColor: '#414856',
    baseplateColor: '#4a505b'
  },
  {
    id: 'classic_baseplate',
    name: 'Classic 512x512 Baseplate',
    year: 2005,
    description: 'The pristine empty green baseplate with circular studs, ready for infinite construction.',
    spawnPoint: [0, 2, 0],
    skyColor: '#78b5e8',
    fogColor: '#c5e2fa',
    baseplateColor: '#2d8028'
  },
  {
    id: 'doomspire',
    name: 'Doomspire Brickbattle',
    year: 2009,
    description: 'Four monumental towers (Red, Blue, Green, Yellow) that can be breached and toppled using rockets and bombs!',
    spawnPoint: [0, 2, 24],
    skyColor: '#4a7fb5',
    fogColor: '#93bce3',
    baseplateColor: '#3a3a3a'
  },
  {
    id: 'sfoth',
    name: 'Sword Fights on the Heights',
    year: 2008,
    description: 'Floating sky-island dueling arena with elevated bridges, Ring of Fire, bounce pads, healing shrine, and sky void!',
    spawnPoint: [0, 12, 22],
    skyColor: '#88c4ff',
    fogColor: '#d9ecff',
    baseplateColor: '#1d4d80'
  },
  {
    id: 'mega_obby',
    name: 'Classic Mega Obby & Touch Park',
    year: 2010,
    description: 'Interactive obstacle course with working Checkpoints, Bounce Pads, Speed Coils, Teleporters, Heal Pads, and Lava!',
    spawnPoint: [0, 3, 18],
    skyColor: '#5c94cc',
    fogColor: '#bde0ff',
    baseplateColor: '#315e2a'
  },
  {
    id: 'obby_100',
    name: '100-Stage Mega Obby',
    year: 2010,
    description: 'Complete 100-stage classic obstacle course across 10 themed zones with checkpoints 1-100, lava hurdles, bounce towers, speed leaps, and the Golden Trophy Shrine!',
    spawnPoint: [-144, 6.5, 144],
    skyColor: '#5c94cc',
    fogColor: '#bde0ff',
    baseplateColor: '#252932'
  }
];

export const RETRO_PALETTE = [
  { name: 'Bright Red', hex: '#c4281c' },
  { name: 'Bright Blue', hex: '#0d69ac' },
  { name: 'Bright Yellow', hex: '#f5cd2f' },
  { name: 'Bright Green', hex: '#4b974b' },
  { name: 'Dark Stone Grey', hex: '#635f61' },
  { name: 'Medium Stone Grey', hex: '#a19f9d' },
  { name: 'White', hex: '#f2f3f2' },
  { name: 'Black', hex: '#1b2a34' },
  { name: 'Pastel Blue', hex: '#80bbdb' },
  { name: 'Brick Yellow (Tan)', hex: '#d7c599' },
  { name: 'Bright Orange', hex: '#da8540' },
  { name: 'Royal Purple', hex: '#6b327b' },
  { name: 'Sand Red', hex: '#957977' },
  { name: 'Neon Green', hex: '#00ff66' },
  { name: 'Hot Pink', hex: '#ff66cc' },
  { name: 'Bright Violet', hex: '#8b5cf6' },
  { name: 'Teal', hex: '#00a896' },
  { name: 'Gold', hex: '#eab308' },
  { name: 'Navy Blue', hex: '#1e3a8a' },
  { name: 'Dark Green', hex: '#1f5e24' },
  { name: 'Cyan', hex: '#06b6d4' }
];

export const AVATAR_COLORS_2000 = [
  { name: 'Bright Yellow (24)', hex: '#f5cd2f' },
  { name: 'Cool Yellow (226)', hex: '#fdea8d' },
  { name: 'Bright Orange (106)', hex: '#da8540' },
  { name: 'Bright Red (21)', hex: '#c4281c' },
  { name: 'Dark Red (154)', hex: '#7b2e2f' },
  { name: 'Bright Blue (23)', hex: '#0d69ac' },
  { name: 'Pastel Blue (11)', hex: '#80bbdb' },
  { name: 'Sand Blue (135)', hex: '#74869d' },
  { name: 'Navy Blue (140)', hex: '#203a56' },
  { name: 'Bright Green (37)', hex: '#4b974b' },
  { name: 'Dark Green (28)', hex: '#287f47' },
  { name: 'Earth Green (141)', hex: '#27462d' },
  { name: 'Sand Green (151)', hex: '#789082' },
  { name: 'White (1)', hex: '#f2f3f2' },
  { name: 'Light Stone Grey (208)', hex: '#e5e4df' },
  { name: 'Medium Stone Grey (194)', hex: '#a19f9d' },
  { name: 'Dark Stone Grey (199)', hex: '#635f61' },
  { name: 'Black (26)', hex: '#1b2a34' },
  { name: 'Brick Yellow (5)', hex: '#d7c599' },
  { name: 'Nougat (18)', hex: '#cc8e69' },
  { name: 'Reddish Brown (192)', hex: '#694028' },
  { name: 'Bright Violet (104)', hex: '#6b327b' },
  { name: 'Teal (107)', hex: '#008f9c' },
  { name: 'Bright Purple (221)', hex: '#cd6298' }
];

// Guest & Guest Wife are only supported in 2010–2015 (not supported in 2004–2009)
export function isGuestSupportedYear(year: number): boolean {
  return year >= 2010;
}

// Windows XP is only supported in 2004–2009 (not supported in 2010–2015)
export function isWindowsXpSupportedYear(year: number): boolean {
  return year <= 2009;
}

// Windows 7 is only supported in 2010–2015 (not supported in 2004–2009)
export function isWindows7SupportedYear(year: number): boolean {
  return year >= 2010 && year <= 2015;
}

// Windows 10 is only supported in 2015 (not supported in 2004–2014)
export function isWindows10SupportedYear(year: number): boolean {
  return year >= 2015;
}

export const GUEST_AVATAR_IDS = new Set(['guest', 'girl_guest', 'guest_wife']);
export const GUEST_HAT_IDS = new Set([
  'guest_cap',
  'guest_wife_cap',
  'girl_guest_cap',
  'girl_guest_hair',
  'guest_wife_hair'
]);
export const GUEST_SHIRT_IDS = new Set(['girl_guest_shirt']);
export const GUEST_TSHIRT_IDS = new Set(['guest_tee', 'girl_guest_tee']);

// Ball Head is supported in 2004–2005 (not supported in 2006–2015)
export function isBallHeadSupportedYear(year: number): boolean {
  return year <= 2005;
}

// Peabrain Head is supported in 2006–2015 (not supported in 2004–2005)
export function isPeabrainHeadSupportedYear(year: number): boolean {
  return year >= 2006;
}

export function getDefaultHeadTypeForYear(year: number): HeadType {
  return isBallHeadSupportedYear(year) ? 'ball' : 'peabrain';
}

export function normalizeAvatarHeadForYear(colors: AvatarColors, year: number): AvatarColors {
  const allowedHead = getDefaultHeadTypeForYear(year);
  return colors.headType === allowedHead ? colors : { ...colors, headType: allowedHead };
}

// 2015 R15 15-joint articulated avatar rig is supported in 2015 (2004–2014 use classic R6)
export function isR15SupportedYear(year: number): boolean {
  return year >= 2015;
}

export function getDefaultRigTypeForYear(_year: number): RigType {
  return 'r6';
}

export function normalizeAvatarRigForYear(colors: AvatarColors, year: number): AvatarColors {
  if (!isR15SupportedYear(year) && colors.rigType === 'r15') {
    return { ...colors, rigType: 'r6' };
  }
  return colors.rigType ? colors : { ...colors, rigType: 'r6' };
}

export const R15_AVATAR_IDS = new Set(['r15_preview_2015']);

// Combat gear (Sword, Rocket, Superball, Timebomb) is supported 2006–2015,
// but removed from default 2007–2015 player loadouts (pick from Gear Toolbox or Gear Givers).
export function isGearSupportedYear(year: number): boolean {
  return year >= 2006;
}

export function isDefaultPlayerGearYear(year: number): boolean {
  return year === 2006;
}

export const GEAR_TOOLS = new Set<ToolType>(['sword', 'rocket', 'superball', 'timebomb']);

export function isGearTool(tool: ToolType): boolean {
  return GEAR_TOOLS.has(tool);
}

// Custom Shirt, T-Shirt, Pants, Mesh, Hat, Hair, Gear, and Face uploading unlocked in 2007–2015
export function isCustomAssetUploadSupportedYear(year: number): boolean {
  return year >= 2007 && year <= 2015;
}

// Custom Game Picture / Thumbnail uploading unlocked in 2012–2015
export function isGamePictureUploadSupportedYear(year: number): boolean {
  return year >= 2012 && year <= 2015;
}

// 2013 Dynamic Lighting (Voxel shadows, TimeOfDay solar arc, local PointLights) unlocked in 2013–2015
export function isDynamicLightingSupportedYear(year: number): boolean {
  return year >= 2013;
}

export const DEFAULT_DYNAMIC_LIGHTING: DynamicLightingSettings = {
  enabled: true,
  timeOfDay: 14.25,
  shadowSoftness: 2.5,
  exposure: 1.22,
  pointLights: true
};

export function stripGuestAvatarItems(colors: AvatarColors): AvatarColors {
  return {
    ...colors,
    equippedHatId: colors.equippedHatId && GUEST_HAT_IDS.has(colors.equippedHatId) ? undefined : colors.equippedHatId,
    shirtId: colors.shirtId && GUEST_SHIRT_IDS.has(colors.shirtId) ? undefined : colors.shirtId,
    tshirtId: colors.tshirtId && GUEST_TSHIRT_IDS.has(colors.tshirtId) ? undefined : colors.tshirtId
  };
}

