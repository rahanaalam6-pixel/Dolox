export type HatArchetype =
  | 'cap'
  | 'tophat'
  | 'fedora'
  | 'hardhat'
  | 'crown'
  | 'cone'
  | 'beanie'
  | 'helmet'
  | 'wizard'
  | 'cowboy'
  | 'beret'
  | 'halo'
  | 'horns'
  | 'ears'
  | 'bandana'
  | 'domino'
  | 'ushanka'
  | 'viking'
  | 'samurai'
  | 'antenna'
  | 'turban'
  | 'headphones'
  | 'visor'
  | 'bucket'
  | 'sombrero'
  | 'food';

export type HairArchetype =
  | 'spiky'
  | 'long'
  | 'pal'
  | 'ponytail'
  | 'bob'
  | 'afro'
  | 'twintails'
  | 'mohawk'
  | 'bun'
  | 'braids'
  | 'curly'
  | 'dreads'
  | 'sidepart'
  | 'shaggy'
  | 'mullet'
  | 'anime'
  | 'wavy'
  | 'undercut'
  | 'pompadour'
  | 'pixie';

export type GearArchetype =
  | 'sword'
  | 'blaster'
  | 'wand'
  | 'shield'
  | 'potion'
  | 'boombox'
  | 'katana'
  | 'greatsword'
  | 'dagger'
  | 'axe'
  | 'hammer'
  | 'spear'
  | 'scythe'
  | 'staff'
  | 'rifle'
  | 'bow'
  | 'orb'
  | 'lantern'
  | 'guitar'
  | 'skateboard'
  | 'umbrella'
  | 'wrench'
  | 'megaphone'
  | 'camera'
  | 'book'
  | 'trophy'
  | 'balloon'
  | 'flag'
  | 'coil'
  | 'jetpack';

export interface StyleVariant {
  h?: number; // height scale
  w?: number; // width/radius scale
  d?: number; // depth/length scale
  n?: number; // repeat count (spikes, studs, layers, barrels, etc.)
  tilt?: number; // X or Z tilt angle in radians
  band?: boolean; // collar/band/ribbon trim
  plume?: boolean; // crest/plume/feather/fin
  gem?: boolean; // jewel/crystal/emissive core
  horns?: boolean; // side horns/wings/prongs
  glow?: boolean; // emissive accent material
  metal?: number; // metalness override (0-1)
  rough?: number; // roughness override (0-1)
  extra?: 'pom' | 'visor' | 'wing' | 'ring' | 'star' | 'bow' | 'clip' | 'fire' | 'ice' | 'leaf' | 'gear' | 'dual' | 'back' | 'front';
}

export interface CustomHatStyleDef {
  id: string;
  label: string;
  group: string;
  archetype: HatArchetype;
  v?: StyleVariant;
  isOriginal?: boolean;
}

export interface CustomHairStyleDef {
  id: string;
  label: string;
  group: string;
  archetype: HairArchetype;
  v?: StyleVariant;
  isOriginal?: boolean;
}

export interface CustomGearStyleDef {
  id: string;
  label: string;
  group: string;
  archetype: GearArchetype;
  v?: StyleVariant;
  isOriginal?: boolean;
}

// ============================================================
// HAT MODEL STYLES — 6 Original + 100 New = 106 Total
// ============================================================
export const HAT_STYLE_DEFS: readonly CustomHatStyleDef[] = [
  // Original 6
  { id: 'cap', label: 'Baseball Cap', group: 'Classic Caps', archetype: 'cap', isOriginal: true },
  { id: 'tophat', label: 'Top Hat', group: 'Formal & Top Hats', archetype: 'tophat', isOriginal: true },
  { id: 'fedora', label: 'Classic Fedora', group: 'Formal & Top Hats', archetype: 'fedora', isOriginal: true },
  { id: 'hardhat', label: 'Builders Hardhat', group: 'Helmets & Armor', archetype: 'hardhat', isOriginal: true },
  { id: 'crown', label: 'Royal Crown', group: 'Crowns & Royalty', archetype: 'crown', isOriginal: true },
  { id: 'cone', label: 'Traffic Cone', group: 'Fun & Novelty', archetype: 'cone', isOriginal: true },

  // 1–10: Caps & Visors
  { id: 'cap_backwards', label: 'Backwards Cap', group: 'Classic Caps', archetype: 'cap', v: { extra: 'back', band: true } },
  { id: 'cap_trucker', label: 'Trucker Cap', group: 'Classic Caps', archetype: 'cap', v: { h: 1.25, w: 1.05, band: true } },
  { id: 'cap_flatbrim', label: 'Flatbrim Snapback', group: 'Classic Caps', archetype: 'cap', v: { h: 1.15, d: 1.25, extra: 'visor' } },
  { id: 'cap_newsboy', label: 'Newsboy Cap', group: 'Classic Caps', archetype: 'cap', v: { h: 0.9, w: 1.18, d: 0.85 } },
  { id: 'cap_propeller', label: 'Propeller Cap', group: 'Classic Caps', archetype: 'cap', v: { h: 1.0, extra: 'star', plume: true } },
  { id: 'cap_ranger', label: 'Park Ranger Cap', group: 'Classic Caps', archetype: 'cap', v: { h: 1.1, d: 1.1, band: true, gem: true } },
  { id: 'visor', label: 'Classic Visor', group: 'Classic Visors', archetype: 'visor', v: { w: 1.0, d: 1.05, band: true } },
  { id: 'visor_sun', label: 'Sun Visor', group: 'Classic Visors', archetype: 'visor', v: { w: 1.06, d: 1.15 } },
  { id: 'visor_cyber', label: 'Cyber Neon Visor', group: 'Classic Visors', archetype: 'visor', v: { w: 1.14, d: 1.22, glow: true, gem: true } },
  { id: 'visor_poker', label: 'Dealer Visor', group: 'Classic Visors', archetype: 'visor', v: { w: 1.12, d: 1.35, band: true } },
  { id: 'visor_sport', label: 'Tennis Visor', group: 'Classic Visors', archetype: 'visor', v: { w: 1.0, d: 0.96, band: true } },

  // 11–20: Formal, Top Hats & Fedoras
  { id: 'tophat_tall', label: 'Tall Stovepipe Hat', group: 'Formal & Top Hats', archetype: 'tophat', v: { h: 1.5, w: 0.95, band: true } },
  { id: 'tophat_mini', label: 'Mini Tilt Top Hat', group: 'Formal & Top Hats', archetype: 'tophat', v: { h: 0.65, w: 0.72, tilt: 0.25, band: true } },
  { id: 'tophat_steampunk', label: 'Steampunk Top Hat', group: 'Formal & Top Hats', archetype: 'tophat', v: { h: 1.15, extra: 'gear', band: true, metal: 0.5 } },
  { id: 'tophat_sparkle', label: 'Sparkle Time Top Hat', group: 'Formal & Top Hats', archetype: 'tophat', v: { h: 1.2, glow: true, gem: true, metal: 0.65 } },
  { id: 'tophat_bowler', label: 'Classic Bowler Hat', group: 'Formal & Top Hats', archetype: 'tophat', v: { h: 0.62, w: 1.1, band: true } },
  { id: 'fedora_noir', label: 'Noir Detective Fedora', group: 'Formal & Top Hats', archetype: 'fedora', v: { h: 1.15, d: 1.25, band: true, tilt: 0.08 } },
  { id: 'fedora_sparkle', label: 'Sparkle Fedora', group: 'Formal & Top Hats', archetype: 'fedora', v: { h: 1.05, glow: true, gem: true, metal: 0.7 } },
  { id: 'fedora_banded', label: 'Wideband Trilby', group: 'Formal & Top Hats', archetype: 'fedora', v: { h: 0.95, w: 0.9, d: 0.88, band: true, plume: true } },
  { id: 'beret_artist', label: 'Artist Beret', group: 'Formal & Top Hats', archetype: 'beret', v: { w: 1.05, tilt: 0.2, extra: 'pom' } },
  { id: 'beret_tactical', label: 'Tactical Officer Beret', group: 'Formal & Top Hats', archetype: 'beret', v: { w: 1.1, tilt: -0.22, gem: true } },

  // 21–32: Beanies, Bucket & Winter
  { id: 'beanie_slouch', label: 'Slouchy Beanie', group: 'Beanies & Winter', archetype: 'beanie', v: { h: 1.2, tilt: -0.2, band: true } },
  { id: 'beanie_pom', label: 'Pom-Pom Beanie', group: 'Beanies & Winter', archetype: 'beanie', v: { h: 1.05, extra: 'pom', band: true } },
  { id: 'beanie_cuff', label: 'Cuffed Skater Beanie', group: 'Beanies & Winter', archetype: 'beanie', v: { h: 0.95, w: 1.04, band: true } },
  { id: 'beanie_striped', label: 'Double-Stripe Beanie', group: 'Beanies & Winter', archetype: 'beanie', v: { h: 1.08, n: 2, band: true } },
  { id: 'beanie_cat', label: 'Cat-Ear Beanie', group: 'Beanies & Winter', archetype: 'beanie', v: { h: 0.95, horns: true, band: true } },
  { id: 'beanie_santa', label: 'Winter Santa Hat', group: 'Beanies & Winter', archetype: 'beanie', v: { h: 1.65, tilt: 0.45, extra: 'pom', band: true } },
  { id: 'ushanka_classic', label: 'Classic Ushanka', group: 'Beanies & Winter', archetype: 'ushanka', v: { w: 1.05, gem: true } },
  { id: 'ushanka_fluffy', label: 'Polar Fur Ushanka', group: 'Beanies & Winter', archetype: 'ushanka', v: { w: 1.18, h: 1.1 } },
  { id: 'bucket_classic', label: 'Classic Bucket Hat', group: 'Beanies & Winter', archetype: 'bucket', v: { w: 1.05, h: 1.0, band: true } },
  { id: 'bucket_fish', label: 'Fishing Bucket Hat', group: 'Beanies & Winter', archetype: 'bucket', v: { w: 1.15, h: 0.92, band: true, gem: true } },
  { id: 'bucket_floppy', label: 'Floppy Sun Hat', group: 'Beanies & Winter', archetype: 'bucket', v: { w: 1.45, h: 0.85, band: true } },
  { id: 'bandana_pirate', label: 'Pirate Head Bandana', group: 'Beanies & Winter', archetype: 'bandana', v: { band: true, extra: 'bow' } },

  // 33–46: Helmets & Armor
  { id: 'helmet_knight', label: 'Knight Great Helm', group: 'Helmets & Armor', archetype: 'helmet', v: { h: 1.25, metal: 0.8, extra: 'visor', plume: true } },
  { id: 'helmet_spartan', label: 'Spartan Crested Helm', group: 'Helmets & Armor', archetype: 'helmet', v: { h: 1.18, metal: 0.85, plume: true, n: 6 } },
  { id: 'helmet_space', label: 'Astronaut Dome Helm', group: 'Helmets & Armor', archetype: 'helmet', v: { w: 1.22, h: 1.2, extra: 'ring', glow: true } },
  { id: 'helmet_pilot', label: 'Aviator Flight Helm', group: 'Helmets & Armor', archetype: 'helmet', v: { w: 1.08, extra: 'visor', band: true } },
  { id: 'helmet_fire', label: 'Firefighter Helmet', group: 'Helmets & Armor', archetype: 'hardhat', v: { w: 1.15, h: 1.1, gem: true, metal: 0.3 } },
  { id: 'helmet_miner', label: 'Coal Miner Hardhat', group: 'Helmets & Armor', archetype: 'hardhat', v: { h: 1.05, glow: true, gem: true } },
  { id: 'helmet_bike', label: 'Aero Bike Helmet', group: 'Helmets & Armor', archetype: 'helmet', v: { d: 1.32, h: 0.88, band: true } },
  { id: 'helmet_football', label: 'Gridiron Helmet', group: 'Helmets & Armor', archetype: 'helmet', v: { w: 1.12, extra: 'visor', band: true } },
  { id: 'helmet_cyber', label: 'Cyberpunk Combat Helm', group: 'Helmets & Armor', archetype: 'helmet', v: { w: 1.14, h: 1.08, glow: true, horns: true, metal: 0.65 } },
  { id: 'helmet_paladin', label: 'Winged Paladin Helm', group: 'Helmets & Armor', archetype: 'helmet', v: { h: 1.2, extra: 'wing', metal: 0.85, gem: true } },
  { id: 'viking_classic', label: 'Classic Viking Helm', group: 'Helmets & Armor', archetype: 'viking', v: { w: 1.05, metal: 0.7 } },
  { id: 'viking_warlord', label: 'Warlord Twin-Horn Helm', group: 'Helmets & Armor', archetype: 'viking', v: { w: 1.15, h: 1.25, metal: 0.8, plume: true } },
  { id: 'samurai_kabuto', label: 'Samurai Kabuto Helm', group: 'Helmets & Armor', archetype: 'samurai', v: { w: 1.1, metal: 0.7, gem: true } },
  { id: 'samurai_shogun', label: 'Shogun Crescent Helm', group: 'Helmets & Armor', archetype: 'samurai', v: { w: 1.22, h: 1.25, metal: 0.85, glow: true } },

  // 47–58: Crowns & Royalty
  { id: 'crown_king', label: 'Grand King Crown', group: 'Crowns & Royalty', archetype: 'crown', v: { n: 8, h: 1.35, w: 1.06, gem: true, metal: 0.85 } },
  { id: 'crown_tiara', label: 'Crystal Tiara', group: 'Crowns & Royalty', archetype: 'crown', v: { n: 3, h: 0.85, w: 0.92, gem: true, glow: true } },
  { id: 'crown_ice', label: 'Frost Queen Crown', group: 'Crowns & Royalty', archetype: 'crown', v: { n: 7, h: 1.45, extra: 'ice', glow: true } },
  { id: 'crown_dark', label: 'Obsidian Dread Crown', group: 'Crowns & Royalty', archetype: 'crown', v: { n: 6, h: 1.6, horns: true, metal: 0.9 } },
  { id: 'crown_laurel', label: 'Golden Laurel Wreath', group: 'Crowns & Royalty', archetype: 'crown', v: { n: 10, h: 0.45, w: 1.05, extra: 'leaf', metal: 0.8 } },
  { id: 'crown_star', label: 'Starlight Crown', group: 'Crowns & Royalty', archetype: 'crown', v: { n: 5, h: 1.25, extra: 'star', glow: true } },
  { id: 'crown_flower', label: 'Blossom Flower Crown', group: 'Crowns & Royalty', archetype: 'crown', v: { n: 8, h: 0.5, extra: 'leaf' } },
  { id: 'crown_circlet', label: 'Elven Circlet', group: 'Crowns & Royalty', archetype: 'crown', v: { n: 1, h: 0.42, w: 0.98, gem: true, metal: 0.8 } },
  { id: 'domino_classic', label: 'Domino Crown', group: 'Crowns & Royalty', archetype: 'domino', v: { n: 6, h: 1.05, glow: true, metal: 0.85 } },
  { id: 'domino_tall', label: 'Imperial Domino Crown', group: 'Crowns & Royalty', archetype: 'domino', v: { n: 8, h: 1.4, gem: true, metal: 0.9 } },
  { id: 'turban_royal', label: 'Royal Jeweled Turban', group: 'Crowns & Royalty', archetype: 'turban', v: { w: 1.15, h: 1.12, gem: true, plume: true } },
  { id: 'turban_mystic', label: 'Mystic Wrap Turban', group: 'Crowns & Royalty', archetype: 'turban', v: { w: 1.05, h: 1.0, band: true } },

  // 59–70: Wizard, Western & Cultural
  { id: 'wizard_classic', label: 'Classic Wizard Hat', group: 'Wizard & Western', archetype: 'wizard', v: { h: 1.2, w: 1.08, band: true } },
  { id: 'wizard_star', label: 'Starry Sorcerer Hat', group: 'Wizard & Western', archetype: 'wizard', v: { h: 1.45, w: 1.18, extra: 'star', glow: true, tilt: -0.18 } },
  { id: 'wizard_witch', label: 'Pointed Witch Hat', group: 'Wizard & Western', archetype: 'wizard', v: { h: 1.32, w: 1.28, band: true, gem: true } },
  { id: 'wizard_arcane', label: 'Arcane Archmage Hat', group: 'Wizard & Western', archetype: 'wizard', v: { h: 1.55, w: 1.25, extra: 'ring', glow: true } },
  { id: 'wizard_jester', label: 'Court Jester Hat', group: 'Wizard & Western', archetype: 'wizard', v: { h: 0.95, horns: true, extra: 'pom' } },
  { id: 'cowboy_classic', label: 'Classic Cowboy Hat', group: 'Wizard & Western', archetype: 'cowboy', v: { w: 1.12, h: 1.0, band: true } },
  { id: 'cowboy_sheriff', label: 'Sheriff Stetson', group: 'Wizard & Western', archetype: 'cowboy', v: { w: 1.2, h: 1.12, extra: 'star', band: true } },
  { id: 'cowboy_outlaw', label: 'Outlaw Widebrim', group: 'Wizard & Western', archetype: 'cowboy', v: { w: 1.32, h: 0.92, tilt: 0.08, band: true } },
  { id: 'cowboy_bandit', label: 'Plumed Cavalier Hat', group: 'Wizard & Western', archetype: 'cowboy', v: { w: 1.22, h: 1.05, plume: true, band: true } },
  { id: 'sombrero_classic', label: 'Fiesta Sombrero', group: 'Wizard & Western', archetype: 'sombrero', v: { w: 1.15, n: 8 } },
  { id: 'sombrero_grand', label: 'Grand Mariachi Sombrero', group: 'Wizard & Western', archetype: 'sombrero', v: { w: 1.35, h: 1.18, n: 12, band: true } },
  { id: 'bandana_ninja', label: 'Ninja Headband', group: 'Wizard & Western', archetype: 'bandana', v: { band: true, gem: true, metal: 0.8 } },

  // 71–84: Halos, Horns, Ears & Fantasy
  { id: 'halo_angel', label: 'Angelic Halo', group: 'Fantasy & Creatures', archetype: 'halo', v: { w: 1.0, h: 1.0, glow: true } },
  { id: 'halo_double', label: 'Double Orbit Halo', group: 'Fantasy & Creatures', archetype: 'halo', v: { w: 1.15, n: 2, glow: true } },
  { id: 'halo_neon', label: 'Hex Cyber Halo', group: 'Fantasy & Creatures', archetype: 'halo', v: { w: 1.08, extra: 'ring', glow: true } },
  { id: 'halo_star', label: 'Solar Halo', group: 'Fantasy & Creatures', archetype: 'halo', v: { w: 1.12, extra: 'star', glow: true } },
  { id: 'horns_devil', label: 'Classic Devil Horns', group: 'Fantasy & Creatures', archetype: 'horns', v: { h: 1.0, w: 1.0 } },
  { id: 'horns_ram', label: 'Curled Ram Horns', group: 'Fantasy & Creatures', archetype: 'horns', v: { h: 1.2, w: 1.3, tilt: 0.45 } },
  { id: 'horns_dragon', label: 'Ancient Dragon Horns', group: 'Fantasy & Creatures', archetype: 'horns', v: { h: 1.48, w: 1.18, glow: true } },
  { id: 'horns_oni', label: 'Oni Twin Horns', group: 'Fantasy & Creatures', archetype: 'horns', v: { h: 0.92, w: 0.82, band: true } },
  { id: 'horns_crystal', label: 'Crystal Stag Antlers', group: 'Fantasy & Creatures', archetype: 'horns', v: { h: 1.65, w: 1.4, extra: 'ice', glow: true } },
  { id: 'ears_cat', label: 'Kitten Ears', group: 'Fantasy & Creatures', archetype: 'ears', v: { h: 0.85, w: 0.95, band: true } },
  { id: 'ears_bunny', label: 'Tall Bunny Ears', group: 'Fantasy & Creatures', archetype: 'ears', v: { h: 1.65, w: 0.72, band: true } },
  { id: 'ears_fox', label: 'Kitsune Fox Ears', group: 'Fantasy & Creatures', archetype: 'ears', v: { h: 1.15, w: 1.05, extra: 'pom', band: true } },
  { id: 'ears_bear', label: 'Round Bear Ears', group: 'Fantasy & Creatures', archetype: 'ears', v: { h: 0.65, w: 1.15, band: true } },
  { id: 'ears_wolf', label: 'Dire Wolf Ears', group: 'Fantasy & Creatures', archetype: 'ears', v: { h: 1.05, w: 1.12, tilt: 0.25 } },

  // 85–94: Sci-Fi, Headphones & Tech
  { id: 'headphones_classic', label: 'Studio Headphones', group: 'Tech & Audio', archetype: 'headphones', v: { w: 1.0, band: true } },
  { id: 'headphones_neon', label: 'Neon Gamer Headset', group: 'Tech & Audio', archetype: 'headphones', v: { w: 1.12, glow: true, extra: 'visor' } },
  { id: 'headphones_cat', label: 'Cat-Ear Headphones', group: 'Tech & Audio', archetype: 'headphones', v: { w: 1.05, horns: true, glow: true } },
  { id: 'headphones_gold', label: 'Golden DJ Cans', group: 'Tech & Audio', archetype: 'headphones', v: { w: 1.18, metal: 0.9, gem: true } },
  { id: 'antenna_alien', label: 'Alien Bobble Antennae', group: 'Tech & Audio', archetype: 'antenna', v: { n: 2, h: 1.05, glow: true } },
  { id: 'antenna_robot', label: 'Retro Robot Aerial', group: 'Tech & Audio', archetype: 'antenna', v: { n: 1, h: 1.35, metal: 0.85, gem: true } },
  { id: 'antenna_dish', label: 'Satellite Dish Hat', group: 'Tech & Audio', archetype: 'antenna', v: { n: 1, h: 1.1, extra: 'ring', metal: 0.8 } },
  { id: 'antenna_tesla', label: 'Tesla Coil Crown', group: 'Tech & Audio', archetype: 'antenna', v: { n: 3, h: 1.25, glow: true, metal: 0.75 } },
  { id: 'antenna_wing', label: 'Mercury Winged Band', group: 'Tech & Audio', archetype: 'antenna', v: { n: 2, extra: 'wing', band: true } },
  { id: 'cone_wizard_mech', label: 'Cyber Data Cone', group: 'Tech & Audio', archetype: 'cone', v: { h: 1.2, glow: true, metal: 0.65, band: true } },

  // 95–100: Fun, Food & Novelty
  { id: 'cone_party', label: 'Birthday Party Cone', group: 'Fun & Novelty', archetype: 'cone', v: { h: 1.05, w: 0.88, extra: 'pom' } },
  { id: 'cone_dunce', label: 'Tall Dunce Cap', group: 'Fun & Novelty', archetype: 'cone', v: { h: 1.55, w: 0.82 } },
  { id: 'food_chef', label: 'Chef Toque Hat', group: 'Fun & Novelty', archetype: 'food', v: { h: 1.35, w: 1.12, extra: 'pom' } },
  { id: 'food_burger', label: 'Stack Burger Hat', group: 'Fun & Novelty', archetype: 'food', v: { h: 0.9, w: 1.15, n: 3 } },
  { id: 'food_cake', label: 'Birthday Cake Hat', group: 'Fun & Novelty', archetype: 'food', v: { h: 1.05, w: 1.08, n: 4, glow: true } },
  { id: 'food_donut', label: 'Glazed Donut Ring', group: 'Fun & Novelty', archetype: 'food', v: { h: 0.65, w: 1.18, extra: 'ring' } },
] as const;

// ============================================================
// HAIR MODEL STYLES — 4 Original + 100 New = 104 Total
// ============================================================
export const HAIR_STYLE_DEFS: readonly CustomHairStyleDef[] = [
  // Original 4
  { id: 'spiky', label: 'Spiky Shaggy', group: 'Spiky & Shaggy', archetype: 'spiky', isOriginal: true },
  { id: 'long', label: 'Long Flowing', group: 'Long & Wavy', archetype: 'long', isOriginal: true },
  { id: 'pal', label: 'Pal Tufts', group: 'Short & Classic', archetype: 'pal', isOriginal: true },
  { id: 'ponytail', label: 'High Ponytail', group: 'Ponytails & Buns', archetype: 'ponytail', isOriginal: true },

  // 1–12: Spiky & Anime
  { id: 'spiky_tall', label: 'Super Tall Spikes', group: 'Spiky & Shaggy', archetype: 'spiky', v: { h: 1.5, n: 10 } },
  { id: 'spiky_messy', label: 'Messy Bedhead Spikes', group: 'Spiky & Shaggy', archetype: 'spiky', v: { h: 1.15, n: 14, w: 1.12 } },
  { id: 'spiky_crown', label: 'Spike Crown Cut', group: 'Spiky & Shaggy', archetype: 'spiky', v: { h: 1.25, n: 12, extra: 'ring' } },
  { id: 'spiky_frosted', label: 'Frosted Tips', group: 'Spiky & Shaggy', archetype: 'spiky', v: { h: 1.05, n: 9, glow: true } },
  { id: 'spiky_back', label: 'Slicked-Back Spikes', group: 'Spiky & Shaggy', archetype: 'spiky', v: { h: 1.2, tilt: -0.45, n: 8 } },
  { id: 'spiky_short', label: 'Short Textured Spikes', group: 'Spiky & Shaggy', archetype: 'spiky', v: { h: 0.72, n: 11 } },
  { id: 'anime_hero', label: 'Shonen Hero Hair', group: 'Spiky & Shaggy', archetype: 'anime', v: { h: 1.35, n: 9, extra: 'front' } },
  { id: 'anime_rival', label: 'Edgy Rival Spikes', group: 'Spiky & Shaggy', archetype: 'anime', v: { h: 1.45, n: 7, tilt: 0.25 } },
  { id: 'anime_mega', label: 'Super Charged Spikes', group: 'Spiky & Shaggy', archetype: 'anime', v: { h: 1.85, n: 12, glow: true } },
  { id: 'anime_swept', label: 'Wind-Swept Anime', group: 'Spiky & Shaggy', archetype: 'anime', v: { h: 1.15, n: 8, tilt: 0.55 } },
  { id: 'anime_layered', label: 'Layered Protagonist', group: 'Spiky & Shaggy', archetype: 'anime', v: { h: 1.1, n: 10, band: true } },
  { id: 'anime_wild', label: 'Wild Flare Mane', group: 'Spiky & Shaggy', archetype: 'anime', v: { h: 1.5, w: 1.25, n: 13 } },

  // 13–24: Shaggy & Skater
  { id: 'shaggy_classic', label: 'Classic Skater Shag', group: 'Spiky & Shaggy', archetype: 'shaggy', v: { h: 1.0, w: 1.05 } },
  { id: 'shaggy_surfer', label: 'Surfer Flow Shag', group: 'Spiky & Shaggy', archetype: 'shaggy', v: { h: 1.25, w: 1.15, tilt: 0.12 } },
  { id: 'shaggy_emo', label: 'Side-Sweep Fringe', group: 'Spiky & Shaggy', archetype: 'shaggy', v: { h: 1.18, extra: 'front', tilt: 0.28 } },
  { id: 'shaggy_scene', label: 'Layered Scene Hair', group: 'Spiky & Shaggy', archetype: 'shaggy', v: { h: 1.32, w: 1.18, extra: 'clip' } },
  { id: 'shaggy_wolf', label: 'Modern Wolf Cut', group: 'Spiky & Shaggy', archetype: 'shaggy', v: { h: 1.4, w: 1.22, n: 8 } },
  { id: 'shaggy_feathered', label: 'Feathered 80s Shag', group: 'Spiky & Shaggy', archetype: 'shaggy', v: { h: 1.15, w: 1.28, n: 10 } },
  { id: 'mullet_classic', label: 'Classic Mullet', group: 'Spiky & Shaggy', archetype: 'mullet', v: { h: 1.1, w: 1.0 } },
  { id: 'mullet_rock', label: 'Rockstar Mullet', group: 'Spiky & Shaggy', archetype: 'mullet', v: { h: 1.4, w: 1.18, band: true } },
  { id: 'mullet_neon', label: 'Synthwave Mullet', group: 'Spiky & Shaggy', archetype: 'mullet', v: { h: 1.3, w: 1.15, glow: true } },
  { id: 'mullet_short', label: 'Mod Mini Mullet', group: 'Spiky & Shaggy', archetype: 'mullet', v: { h: 0.8, w: 0.96 } },
  { id: 'shaggy_band', label: 'Headband Shag', group: 'Spiky & Shaggy', archetype: 'shaggy', v: { h: 1.08, band: true } },
  { id: 'shaggy_fluffy', label: 'Ultra Fluffy Shag', group: 'Spiky & Shaggy', archetype: 'shaggy', v: { h: 1.15, w: 1.3, n: 12 } },

  // 25–38: Short, Classic & Retro
  { id: 'pal_fluffy', label: 'Fluffy Pal Tufts', group: 'Short & Classic', archetype: 'pal', v: { h: 1.25, n: 6, w: 1.1 } },
  { id: 'pal_double', label: 'Double Front Tufts', group: 'Short & Classic', archetype: 'pal', v: { h: 1.1, n: 8 } },
  { id: 'pal_retro', label: 'Retro Blocky Pal', group: 'Short & Classic', archetype: 'pal', v: { h: 0.9, n: 4, w: 1.08 } },
  { id: 'pal_swoop', label: 'Swooped Pal Hair', group: 'Short & Classic', archetype: 'pal', v: { h: 1.0, tilt: 0.35, n: 5 } },
  { id: 'sidepart_neat', label: 'Neat Side Part', group: 'Short & Classic', archetype: 'sidepart', v: { h: 1.0, tilt: 0.1 } },
  { id: 'sidepart_comb', label: 'Classic Combover', group: 'Short & Classic', archetype: 'sidepart', v: { h: 1.15, tilt: 0.25 } },
  { id: 'sidepart_curtain', label: '90s Curtain Bangs', group: 'Short & Classic', archetype: 'sidepart', v: { h: 1.25, extra: 'front', w: 1.1 } },
  { id: 'sidepart_slick', label: 'Executive Slick Back', group: 'Short & Classic', archetype: 'sidepart', v: { h: 0.92, tilt: -0.22, metal: 0.25 } },
  { id: 'undercut_fade', label: 'Modern Fade Undercut', group: 'Short & Classic', archetype: 'undercut', v: { h: 1.05, tilt: 0.15 } },
  { id: 'undercut_slick', label: 'Slick Top Undercut', group: 'Short & Classic', archetype: 'undercut', v: { h: 1.2, tilt: -0.28 } },
  { id: 'undercut_crop', label: 'Textured Crop Cut', group: 'Short & Classic', archetype: 'undercut', v: { h: 0.85, n: 6 } },
  { id: 'pompadour_classic', label: 'Classic Pompadour', group: 'Short & Classic', archetype: 'pompadour', v: { h: 1.1, w: 1.05 } },
  { id: 'pompadour_tall', label: 'Rockabilly Quiff', group: 'Short & Classic', archetype: 'pompadour', v: { h: 1.48, w: 1.15, d: 1.25 } },
  { id: 'pixie_short', label: 'Short Pixie Cut', group: 'Short & Classic', archetype: 'pixie', v: { h: 0.95, extra: 'clip' } },

  // 39–52: Long, Wavy & Bob
  { id: 'long_waist', label: 'Extra Long Flow', group: 'Long & Wavy', archetype: 'long', v: { h: 1.42, w: 1.08 } },
  { id: 'long_layered', label: 'Layered Straight Long', group: 'Long & Wavy', archetype: 'long', v: { h: 1.18, w: 1.14, band: true } },
  { id: 'long_bangs', label: 'Straight Blunt Bangs', group: 'Long & Wavy', archetype: 'long', v: { h: 1.08, extra: 'front' } },
  { id: 'long_ribbon', label: 'Ribboned Long Hair', group: 'Long & Wavy', archetype: 'long', v: { h: 1.22, extra: 'bow', band: true } },
  { id: 'long_elven', label: 'Elven Swept Locks', group: 'Long & Wavy', archetype: 'long', v: { h: 1.35, extra: 'ring', glow: true } },
  { id: 'wavy_beach', label: 'Beach Waves', group: 'Long & Wavy', archetype: 'wavy', v: { h: 1.15, w: 1.12, n: 3 } },
  { id: 'wavy_glam', label: 'Glamour Waves', group: 'Long & Wavy', archetype: 'wavy', v: { h: 1.32, w: 1.2, n: 4, extra: 'clip' } },
  { id: 'wavy_shoulder', label: 'Shoulder-Length Waves', group: 'Long & Wavy', archetype: 'wavy', v: { h: 0.85, w: 1.1, n: 3 } },
  { id: 'wavy_princess', label: 'Royal Cascading Waves', group: 'Long & Wavy', archetype: 'wavy', v: { h: 1.48, w: 1.22, n: 5, band: true } },
  { id: 'bob_classic', label: 'Classic Chin Bob', group: 'Long & Wavy', archetype: 'bob', v: { h: 0.95, w: 1.05 } },
  { id: 'bob_french', label: 'French Fringe Bob', group: 'Long & Wavy', archetype: 'bob', v: { h: 0.88, extra: 'front', band: true } },
  { id: 'bob_angled', label: 'Angled A-Line Bob', group: 'Long & Wavy', archetype: 'bob', v: { h: 1.08, tilt: 0.2 } },
  { id: 'bob_flip', label: 'Retro Flipped Bob', group: 'Long & Wavy', archetype: 'bob', v: { h: 1.02, w: 1.18, extra: 'bow' } },
  { id: 'pixie_feathered', label: 'Feathered Pixie', group: 'Long & Wavy', archetype: 'pixie', v: { h: 1.12, n: 7, band: true } },

  // 53–66: Ponytails, Twin Tails & Buns
  { id: 'pony_low', label: 'Low Classic Ponytail', group: 'Ponytails & Buns', archetype: 'ponytail', v: { h: 1.0, tilt: -0.35, band: true } },
  { id: 'pony_side', label: 'Side-Swept Ponytail', group: 'Ponytails & Buns', archetype: 'ponytail', v: { h: 1.15, tilt: 0.45, extra: 'bow' } },
  { id: 'pony_long', label: 'Ultra Long Ponytail', group: 'Ponytails & Buns', archetype: 'ponytail', v: { h: 1.5, w: 1.08, band: true } },
  { id: 'pony_bouncy', label: 'Bouncy Ribbon Pony', group: 'Ponytails & Buns', archetype: 'ponytail', v: { h: 1.1, w: 1.25, extra: 'bow' } },
  { id: 'twintails_high', label: 'High Twin Tails', group: 'Ponytails & Buns', archetype: 'twintails', v: { h: 1.2, w: 1.0, band: true } },
  { id: 'twintails_long', label: 'Mega Long Twin Tails', group: 'Ponytails & Buns', archetype: 'twintails', v: { h: 1.65, w: 1.08, band: true } },
  { id: 'twintails_low', label: 'Low Pigtails', group: 'Ponytails & Buns', archetype: 'twintails', v: { h: 0.85, tilt: -0.3, extra: 'bow' } },
  { id: 'twintails_drill', label: 'Spiral Drill Tails', group: 'Ponytails & Buns', archetype: 'twintails', v: { h: 1.35, n: 4, extra: 'ring' } },
  { id: 'twintails_short', label: 'Short Playful Tails', group: 'Ponytails & Buns', archetype: 'twintails', v: { h: 0.65, w: 1.15, extra: 'clip' } },
  { id: 'bun_top', label: 'High Top Knot Bun', group: 'Ponytails & Buns', archetype: 'bun', v: { n: 1, h: 1.2, band: true } },
  { id: 'bun_double', label: 'Double Space Buns', group: 'Ponytails & Buns', archetype: 'bun', v: { n: 2, h: 1.05, band: true } },
  { id: 'bun_low', label: 'Classic Low Chignon', group: 'Ponytails & Buns', archetype: 'bun', v: { n: 1, h: 0.72, tilt: -0.45, extra: 'clip' } },
  { id: 'bun_messy', label: 'Messy Oversized Bun', group: 'Ponytails & Buns', archetype: 'bun', v: { n: 1, h: 1.25, w: 1.28, band: true } },
  { id: 'bun_samurai', label: 'Samurai Topknot', group: 'Ponytails & Buns', archetype: 'bun', v: { n: 1, h: 1.35, w: 0.78, extra: 'ring' } },

  // 67–80: Braids & Dreads
  { id: 'braids_twin', label: 'Twin Dutch Braids', group: 'Braids & Dreads', archetype: 'braids', v: { n: 2, h: 1.15, band: true } },
  { id: 'braids_single', label: 'Long Back Braid', group: 'Braids & Dreads', archetype: 'braids', v: { n: 1, h: 1.38, extra: 'bow' } },
  { id: 'braids_crown', label: 'Halo Crown Braid', group: 'Braids & Dreads', archetype: 'braids', v: { n: 2, h: 0.65, extra: 'ring' } },
  { id: 'braids_box', label: 'Long Box Braids', group: 'Braids & Dreads', archetype: 'braids', v: { n: 6, h: 1.28, band: true } },
  { id: 'braids_beaded', label: 'Beaded Festival Braids', group: 'Braids & Dreads', archetype: 'braids', v: { n: 5, h: 1.15, gem: true } },
  { id: 'braids_vikings', label: 'Warrior Side Braids', group: 'Braids & Dreads', archetype: 'braids', v: { n: 3, h: 1.25, extra: 'ring' } },
  { id: 'braids_short', label: 'Shoulder Braids', group: 'Braids & Dreads', archetype: 'braids', v: { n: 4, h: 0.85, band: true } },
  { id: 'dreads_short', label: 'Short Tapered Dreads', group: 'Braids & Dreads', archetype: 'dreads', v: { n: 8, h: 0.75 } },
  { id: 'dreads_long', label: 'Long Flowing Dreads', group: 'Braids & Dreads', archetype: 'dreads', v: { n: 9, h: 1.38 } },
  { id: 'dreads_high', label: 'High-Top Dreads', group: 'Braids & Dreads', archetype: 'dreads', v: { n: 8, h: 1.1, band: true } },
  { id: 'dreads_beaded', label: 'Gold-Ringed Dreads', group: 'Braids & Dreads', archetype: 'dreads', v: { n: 7, h: 1.2, gem: true, metal: 0.75 } },
  { id: 'dreads_swept', label: 'Side-Swept Dreads', group: 'Braids & Dreads', archetype: 'dreads', v: { n: 7, h: 1.05, tilt: 0.3 } },
  { id: 'dreads_thick', label: 'Heavy Freeform Dreads', group: 'Braids & Dreads', archetype: 'dreads', v: { n: 6, h: 1.18, w: 1.28 } },
  { id: 'dreads_band', label: 'Headband Dreads', group: 'Braids & Dreads', archetype: 'dreads', v: { n: 8, h: 1.0, band: true } },

  // 81–90: Afro & Curly
  { id: 'afro_classic', label: 'Classic Retro Afro', group: 'Afro & Curly', archetype: 'afro', v: { w: 1.05, h: 1.0 } },
  { id: 'afro_mega', label: 'Mega Disco Afro', group: 'Afro & Curly', archetype: 'afro', v: { w: 1.35, h: 1.22 } },
  { id: 'afro_puff', label: 'High Afro Puff', group: 'Afro & Curly', archetype: 'afro', v: { w: 0.92, h: 1.28, band: true } },
  { id: 'afro_twin', label: 'Double Afro Puffs', group: 'Afro & Curly', archetype: 'afro', v: { w: 0.85, n: 2, band: true } },
  { id: 'afro_pick', label: 'Afro With Comb Pick', group: 'Afro & Curly', archetype: 'afro', v: { w: 1.18, h: 1.08, extra: 'clip' } },
  { id: 'curly_short', label: 'Short Tight Curls', group: 'Afro & Curly', archetype: 'curly', v: { n: 12, h: 0.82 } },
  { id: 'curly_mop', label: 'Curly Broccoli Top', group: 'Afro & Curly', archetype: 'curly', v: { n: 16, h: 1.05, w: 1.12 } },
  { id: 'curly_shag', label: 'Curly Shoulder Shag', group: 'Afro & Curly', archetype: 'curly', v: { n: 18, h: 1.22, w: 1.2 } },
  { id: 'curly_ringlets', label: 'Bouncy Ringlets', group: 'Afro & Curly', archetype: 'curly', v: { n: 14, h: 1.35, band: true } },
  { id: 'curly_glow', label: 'Starlight Cloud Curls', group: 'Afro & Curly', archetype: 'curly', v: { n: 15, h: 1.12, glow: true } },

  // 91–100: Mohawks & Punk
  { id: 'mohawk_classic', label: 'Classic Punk Mohawk', group: 'Mohawks & Punk', archetype: 'mohawk', v: { n: 6, h: 1.05 } },
  { id: 'mohawk_tall', label: 'Liberty Spike Hawk', group: 'Mohawks & Punk', archetype: 'mohawk', v: { n: 7, h: 1.65 } },
  { id: 'mohawk_faux', label: 'Modern Faux Hawk', group: 'Mohawks & Punk', archetype: 'mohawk', v: { n: 5, h: 0.68, w: 1.35 } },
  { id: 'mohawk_wide', label: 'Broad Ridge Hawk', group: 'Mohawks & Punk', archetype: 'mohawk', v: { n: 8, h: 1.15, w: 1.5 } },
  { id: 'mohawk_cyber', label: 'Neon Laser Mohawk', group: 'Mohawks & Punk', archetype: 'mohawk', v: { n: 9, h: 1.35, glow: true } },
  { id: 'mohawk_double', label: 'Dual-Row Bio Hawk', group: 'Mohawks & Punk', archetype: 'mohawk', v: { n: 7, h: 1.2, extra: 'dual' } },
  { id: 'mohawk_flame', label: 'Inferno Flame Crest', group: 'Mohawks & Punk', archetype: 'mohawk', v: { n: 8, h: 1.48, extra: 'fire', glow: true } },
  { id: 'mohawk_ice', label: 'Glacier Crystal Crest', group: 'Mohawks & Punk', archetype: 'mohawk', v: { n: 6, h: 1.4, extra: 'ice', glow: true } },
  { id: 'mohawk_tail', label: 'Back-Fin Mohawk', group: 'Mohawks & Punk', archetype: 'mohawk', v: { n: 9, h: 1.05, tilt: -0.35 } },
  { id: 'mohawk_mini', label: 'Starter Mini Hawk', group: 'Mohawks & Punk', archetype: 'mohawk', v: { n: 4, h: 0.58, w: 1.1 } },
] as const;

// ============================================================
// GEAR MODEL STYLES — 6 Original + 100 New = 106 Total
// ============================================================
export const GEAR_STYLE_DEFS: readonly CustomGearStyleDef[] = [
  // Original 6
  { id: 'sword', label: 'Classic Sword', group: 'Swords & Blades', archetype: 'sword', isOriginal: true },
  { id: 'blaster', label: 'Sci-Fi Blaster', group: 'Blasters & Ranged', archetype: 'blaster', isOriginal: true },
  { id: 'wand', label: 'Magic Wand', group: 'Wands & Staves', archetype: 'wand', isOriginal: true },
  { id: 'shield', label: 'Knight Shield', group: 'Shields & Defense', archetype: 'shield', isOriginal: true },
  { id: 'potion', label: 'Bloxy Potion', group: 'Potions & Orbs', archetype: 'potion', isOriginal: true },
  { id: 'boombox', label: 'Retro Boombox', group: 'Music & Fun', archetype: 'boombox', isOriginal: true },

  // 1–16: Swords, Katanas, Greatswords & Daggers
  { id: 'sword_ice', label: 'Frostbrand Sword', group: 'Swords & Blades', archetype: 'sword', v: { h: 1.15, extra: 'ice', glow: true } },
  { id: 'sword_fire', label: 'Venomfire Blade', group: 'Swords & Blades', archetype: 'sword', v: { h: 1.2, extra: 'fire', glow: true } },
  { id: 'sword_shadow', label: 'Darkheart Blade', group: 'Swords & Blades', archetype: 'sword', v: { h: 1.25, w: 1.22, glow: true, metal: 0.8 } },
  { id: 'sword_rapier', label: 'Duelist Rapier', group: 'Swords & Blades', archetype: 'sword', v: { h: 1.28, w: 0.48, extra: 'ring', metal: 0.9 } },
  { id: 'sword_cutlass', label: 'Pirate Cutlass', group: 'Swords & Blades', archetype: 'sword', v: { h: 0.96, w: 1.18, tilt: 0.14 } },
  { id: 'sword_laser', label: 'Neon Laser Blade', group: 'Swords & Blades', archetype: 'sword', v: { h: 1.18, w: 0.72, glow: true } },
  { id: 'sword_crystal', label: 'Crystal Claymore', group: 'Swords & Blades', archetype: 'sword', v: { h: 1.32, w: 1.3, gem: true, glow: true } },
  { id: 'katana_classic', label: 'Classic Katana', group: 'Swords & Blades', archetype: 'katana', v: { h: 1.1, metal: 0.85 } },
  { id: 'katana_long', label: 'Odachi Long Katana', group: 'Swords & Blades', archetype: 'katana', v: { h: 1.48, metal: 0.9 } },
  { id: 'katana_neon', label: 'Cyber Neon Katana', group: 'Swords & Blades', archetype: 'katana', v: { h: 1.22, glow: true } },
  { id: 'katana_crimson', label: 'Crimson Spirit Katana', group: 'Swords & Blades', archetype: 'katana', v: { h: 1.18, gem: true, glow: true } },
  { id: 'greatsword_knight', label: 'Royal Greatsword', group: 'Swords & Blades', archetype: 'greatsword', v: { h: 1.15, w: 1.05, metal: 0.85 } },
  { id: 'greatsword_titan', label: 'Titan Buster Blade', group: 'Swords & Blades', archetype: 'greatsword', v: { h: 1.32, w: 1.38, metal: 0.75 } },
  { id: 'greatsword_runic', label: 'Runic Star Blade', group: 'Swords & Blades', archetype: 'greatsword', v: { h: 1.25, w: 1.15, gem: true, glow: true } },
  { id: 'dagger_twin', label: 'Rogue Twin Dagger', group: 'Swords & Blades', archetype: 'dagger', v: { h: 1.0, metal: 0.85 } },
  { id: 'dagger_venom', label: 'Poison Fang Dagger', group: 'Swords & Blades', archetype: 'dagger', v: { h: 1.12, glow: true, extra: 'fire' } },

  // 17–32: Axes, Hammers, Spears & Scythes
  { id: 'axe_battle', label: 'Viking Battle Axe', group: 'Heavy Melee', archetype: 'axe', v: { h: 1.05, w: 1.0, metal: 0.8 } },
  { id: 'axe_double', label: 'Double-Bit War Axe', group: 'Heavy Melee', archetype: 'axe', v: { h: 1.15, w: 1.2, extra: 'dual', metal: 0.85 } },
  { id: 'axe_fire', label: 'Molten Lava Axe', group: 'Heavy Melee', archetype: 'axe', v: { h: 1.22, w: 1.18, extra: 'fire', glow: true } },
  { id: 'axe_frost', label: 'Glacier Cleaver Axe', group: 'Heavy Melee', archetype: 'axe', v: { h: 1.18, w: 1.12, extra: 'ice', glow: true } },
  { id: 'hammer_war', label: 'Paladin Warhammer', group: 'Heavy Melee', archetype: 'hammer', v: { h: 1.08, w: 1.05, metal: 0.8 } },
  { id: 'hammer_ban', label: 'Giant Ban Hammer', group: 'Heavy Melee', archetype: 'hammer', v: { h: 1.28, w: 1.4, band: true } },
  { id: 'hammer_thunder', label: 'Storm Thunder Hammer', group: 'Heavy Melee', archetype: 'hammer', v: { h: 0.95, w: 1.15, glow: true, metal: 0.9 } },
  { id: 'hammer_sledge', label: 'Demolition Sledge', group: 'Heavy Melee', archetype: 'hammer', v: { h: 1.15, w: 0.95, metal: 0.7 } },
  { id: 'spear_knight', label: 'Steel Joust Lance', group: 'Heavy Melee', archetype: 'spear', v: { h: 1.18, w: 1.0, metal: 0.85 } },
  { id: 'spear_trident', label: 'Ocean King Trident', group: 'Heavy Melee', archetype: 'spear', v: { h: 1.15, extra: 'dual', glow: true, metal: 0.85 } },
  { id: 'spear_halberd', label: 'Royal Guard Halberd', group: 'Heavy Melee', archetype: 'spear', v: { h: 1.25, plume: true, metal: 0.85 } },
  { id: 'spear_plasma', label: 'Plasma Energy Spear', group: 'Heavy Melee', archetype: 'spear', v: { h: 1.22, gem: true, glow: true } },
  { id: 'scythe_reaper', label: 'Grim Reaper Scythe', group: 'Heavy Melee', archetype: 'scythe', v: { h: 1.18, w: 1.12, metal: 0.85 } },
  { id: 'scythe_crescent', label: 'Lunar Crescent Scythe', group: 'Heavy Melee', archetype: 'scythe', v: { h: 1.25, w: 1.22, glow: true, gem: true } },
  { id: 'scythe_frost', label: 'Winterbite Scythe', group: 'Heavy Melee', archetype: 'scythe', v: { h: 1.15, w: 1.18, extra: 'ice', glow: true } },
  { id: 'scythe_cyber', label: 'Plasma Arc Scythe', group: 'Heavy Melee', archetype: 'scythe', v: { h: 1.2, w: 1.25, glow: true, metal: 0.8 } },

  // 33–46: Wands & Staves
  { id: 'wand_star', label: 'Starlight Fairy Wand', group: 'Wands & Staves', archetype: 'wand', v: { h: 0.98, extra: 'star', glow: true } },
  { id: 'wand_fire', label: 'Pyromancer Wand', group: 'Wands & Staves', archetype: 'wand', v: { h: 1.05, extra: 'fire', glow: true } },
  { id: 'wand_ice', label: 'Cryo Crystal Wand', group: 'Wands & Staves', archetype: 'wand', v: { h: 1.02, extra: 'ice', glow: true } },
  { id: 'wand_heart', label: 'Ruby Prism Wand', group: 'Wands & Staves', archetype: 'wand', v: { h: 0.92, gem: true, extra: 'ring', glow: true } },
  { id: 'wand_spark', label: 'Lightning Bolt Wand', group: 'Wands & Staves', archetype: 'wand', v: { h: 1.12, glow: true, horns: true } },
  { id: 'staff_wizard', label: 'Elder Wizard Staff', group: 'Wands & Staves', archetype: 'staff', v: { h: 1.1, gem: true, extra: 'ring' } },
  { id: 'staff_solar', label: 'Solar Sun Staff', group: 'Wands & Staves', archetype: 'staff', v: { h: 1.22, extra: 'star', glow: true, metal: 0.8 } },
  { id: 'staff_nature', label: 'Druid Oak Staff', group: 'Wands & Staves', archetype: 'staff', v: { h: 1.18, extra: 'leaf', gem: true } },
  { id: 'staff_void', label: 'Void Vortex Staff', group: 'Wands & Staves', archetype: 'staff', v: { h: 1.25, extra: 'ring', glow: true } },
  { id: 'staff_ice', label: 'Frostspire Staff', group: 'Wands & Staves', archetype: 'staff', v: { h: 1.2, extra: 'ice', glow: true } },
  { id: 'staff_dragon', label: 'Dragonbone Staff', group: 'Wands & Staves', archetype: 'staff', v: { h: 1.28, horns: true, glow: true } },
  { id: 'staff_royal', label: 'Golden King Scepter', group: 'Wands & Staves', archetype: 'staff', v: { h: 0.88, gem: true, metal: 0.9 } },
  { id: 'staff_crescent', label: 'Moonbeam Staff', group: 'Wands & Staves', archetype: 'staff', v: { h: 1.15, extra: 'wing', glow: true } },
  { id: 'staff_cyber', label: 'Holo Relay Staff', group: 'Wands & Staves', archetype: 'staff', v: { h: 1.22, extra: 'gear', glow: true } },

  // 47–60: Blasters, Rifles & Bows
  { id: 'blaster_hyper', label: 'Hyperlaser Gun', group: 'Blasters & Ranged', archetype: 'blaster', v: { d: 1.25, glow: true, extra: 'ring' } },
  { id: 'blaster_dual', label: 'Twin-Barrel Phaser', group: 'Blasters & Ranged', archetype: 'blaster', v: { d: 1.1, extra: 'dual', glow: true } },
  { id: 'blaster_freeze', label: 'Freeze Ray Blaster', group: 'Blasters & Ranged', archetype: 'blaster', v: { d: 1.2, extra: 'ice', glow: true } },
  { id: 'blaster_bubble', label: 'Retro Bubble Blaster', group: 'Blasters & Ranged', archetype: 'blaster', v: { d: 0.95, w: 1.25, gem: true } },
  { id: 'blaster_gold', label: 'Golden Ray Pistol', group: 'Blasters & Ranged', archetype: 'blaster', v: { d: 0.88, metal: 0.92, glow: true } },
  { id: 'rifle_pulse', label: 'Pulse Energy Rifle', group: 'Blasters & Ranged', archetype: 'rifle', v: { d: 1.15, glow: true } },
  { id: 'rifle_sniper', label: 'Railgun Sniper', group: 'Blasters & Ranged', archetype: 'rifle', v: { d: 1.45, w: 0.88, metal: 0.85, gem: true } },
  { id: 'rifle_scatter', label: 'Heavy Scatter Cannon', group: 'Blasters & Ranged', archetype: 'rifle', v: { d: 0.95, w: 1.45, extra: 'dual' } },
  { id: 'rifle_paint', label: 'Paintball Marker', group: 'Blasters & Ranged', archetype: 'rifle', v: { d: 1.0, w: 1.18, gem: true } },
  { id: 'rifle_plasma', label: 'Ion Storm Carbine', group: 'Blasters & Ranged', archetype: 'rifle', v: { d: 1.2, extra: 'ring', glow: true } },
  { id: 'bow_hunter', label: 'Recurve Hunter Bow', group: 'Blasters & Ranged', archetype: 'bow', v: { h: 1.05 } },
  { id: 'bow_crystal', label: 'Starlight Energy Bow', group: 'Blasters & Ranged', archetype: 'bow', v: { h: 1.2, glow: true } },
  { id: 'bow_dragon', label: 'Dragonwing Longbow', group: 'Blasters & Ranged', archetype: 'bow', v: { h: 1.32, horns: true, glow: true } },
  { id: 'bow_cupid', label: 'Feather Recurve Bow', group: 'Blasters & Ranged', archetype: 'bow', v: { h: 1.08, extra: 'wing' } },

  // 61–70: Shields & Defense
  { id: 'shield_round', label: 'Viking Round Shield', group: 'Shields & Defense', archetype: 'shield', v: { extra: 'ring', w: 1.05, metal: 0.7 } },
  { id: 'shield_tower', label: 'Fortress Tower Shield', group: 'Shields & Defense', archetype: 'shield', v: { h: 1.32, w: 1.12, metal: 0.85 } },
  { id: 'shield_energy', label: 'Holo Force Shield', group: 'Shields & Defense', archetype: 'shield', v: { h: 1.08, w: 1.15, glow: true, extra: 'ring' } },
  { id: 'shield_winged', label: 'Guardian Wing Shield', group: 'Shields & Defense', archetype: 'shield', v: { h: 1.12, extra: 'wing', metal: 0.85 } },
  { id: 'shield_diamond', label: 'Diamond Aegis Shield', group: 'Shields & Defense', archetype: 'shield', v: { h: 1.18, gem: true, glow: true } },
  { id: 'shield_spiked', label: 'Spiked Buckler', group: 'Shields & Defense', archetype: 'shield', v: { w: 0.85, h: 0.85, horns: true, metal: 0.85 } },
  { id: 'shield_crest', label: 'Royal Crest Shield', group: 'Shields & Defense', archetype: 'shield', v: { h: 1.15, extra: 'star', metal: 0.8 } },
  { id: 'shield_ice', label: 'Glacier Wall Shield', group: 'Shields & Defense', archetype: 'shield', v: { h: 1.2, extra: 'ice', glow: true } },
  { id: 'shield_riot', label: 'Tactical Riot Shield', group: 'Shields & Defense', archetype: 'shield', v: { h: 1.38, w: 0.95, extra: 'visor' } },
  { id: 'shield_mirror', label: 'Solar Mirror Shield', group: 'Shields & Defense', archetype: 'shield', v: { h: 1.05, w: 1.05, metal: 0.95, glow: true } },

  // 71–80: Potions, Orbs & Lanterns
  { id: 'potion_round', label: 'Round Mana Vial', group: 'Potions & Orbs', archetype: 'potion', v: { w: 1.25, h: 0.92, glow: true } },
  { id: 'potion_tall', label: 'Tall Elixir Bottle', group: 'Potions & Orbs', archetype: 'potion', v: { h: 1.42, w: 0.82, glow: true } },
  { id: 'potion_cola', label: 'Bloxy Fizz Can', group: 'Potions & Orbs', archetype: 'potion', v: { h: 0.95, w: 0.98, band: true, metal: 0.7 } },
  { id: 'potion_flask', label: 'Alchemist Conical Flask', group: 'Potions & Orbs', archetype: 'potion', v: { h: 1.1, w: 1.15, extra: 'fire', glow: true } },
  { id: 'orb_mystic', label: 'Mystic Crystal Orb', group: 'Potions & Orbs', archetype: 'orb', v: { w: 1.05, glow: true } },
  { id: 'orb_saturn', label: 'Orbit Planet Globe', group: 'Potions & Orbs', archetype: 'orb', v: { w: 1.0, extra: 'ring', glow: true } },
  { id: 'orb_prism', label: 'Hyper Prism Core', group: 'Potions & Orbs', archetype: 'orb', v: { w: 1.12, extra: 'star', glow: true } },
  { id: 'lantern_classic', label: 'Adventurer Lantern', group: 'Potions & Orbs', archetype: 'lantern', v: { h: 1.05, glow: true } },
  { id: 'lantern_ghost', label: 'Soulfire Lantern', group: 'Potions & Orbs', archetype: 'lantern', v: { h: 1.2, extra: 'fire', glow: true } },
  { id: 'lantern_royal', label: 'Golden Palace Lantern', group: 'Potions & Orbs', archetype: 'lantern', v: { h: 1.12, metal: 0.85, glow: true } },

  // 81–90: Music, Sports & Fun Props
  { id: 'boombox_gold', label: 'Gold Mega Boombox', group: 'Music & Fun', archetype: 'boombox', v: { w: 1.22, metal: 0.85, glow: true } },
  { id: 'boombox_neon', label: 'Subwoofer Bass Box', group: 'Music & Fun', archetype: 'boombox', v: { w: 1.32, h: 1.15, extra: 'ring', glow: true } },
  { id: 'guitar_rock', label: 'Electric Rock Guitar', group: 'Music & Fun', archetype: 'guitar', v: { h: 1.15, w: 1.05 } },
  { id: 'guitar_neon', label: 'Synth Keytar Guitar', group: 'Music & Fun', archetype: 'guitar', v: { h: 1.22, glow: true, extra: 'star' } },
  { id: 'guitar_acoustic', label: 'Classic Acoustic Guitar', group: 'Music & Fun', archetype: 'guitar', v: { h: 1.05, w: 1.12 } },
  { id: 'skate_classic', label: 'Classic Skateboard', group: 'Music & Fun', archetype: 'skateboard', v: { d: 1.05 } },
  { id: 'skate_hover', label: 'Sci-Fi Hoverboard', group: 'Music & Fun', archetype: 'skateboard', v: { d: 1.18, glow: true, extra: 'ring' } },
  { id: 'umbrella_classic', label: 'Rainy Day Umbrella', group: 'Music & Fun', archetype: 'umbrella', v: { w: 1.12, h: 1.08 } },
  { id: 'umbrella_parasol', label: 'Royal Sun Parasol', group: 'Music & Fun', archetype: 'umbrella', v: { w: 1.25, h: 1.0, band: true } },
  { id: 'balloon_party', label: 'Floating Party Balloon', group: 'Music & Fun', archetype: 'balloon', v: { w: 1.15, h: 1.25, glow: true } },

  // 91–100: Tools, Gadgets & Collectibles
  { id: 'wrench_builder', label: 'Builders Wrench', group: 'Tools & Collectibles', archetype: 'wrench', v: { h: 1.05, metal: 0.85 } },
  { id: 'wrench_giant', label: 'Giant Mech Wrench', group: 'Tools & Collectibles', archetype: 'wrench', v: { h: 1.38, w: 1.25, metal: 0.8 } },
  { id: 'megaphone_classic', label: 'Announcer Megaphone', group: 'Tools & Collectibles', archetype: 'megaphone', v: { d: 1.08, band: true } },
  { id: 'camera_retro', label: 'Retro Film Camera', group: 'Tools & Collectibles', archetype: 'camera', v: { w: 1.05, metal: 0.65 } },
  { id: 'book_spell', label: 'Arcane Spellbook', group: 'Tools & Collectibles', archetype: 'book', v: { w: 1.08, glow: true, gem: true } },
  { id: 'book_manual', label: 'Builders Handbook', group: 'Tools & Collectibles', archetype: 'book', v: { w: 1.0, band: true } },
  { id: 'trophy_cup', label: 'Champion Gold Trophy', group: 'Tools & Collectibles', archetype: 'trophy', v: { h: 1.12, metal: 0.92, extra: 'star' } },
  { id: 'flag_banner', label: 'Knight Team Banner', group: 'Tools & Collectibles', archetype: 'flag', v: { h: 1.22, w: 1.1 } },
  { id: 'coil_speed', label: 'Turbo Speed Coil', group: 'Tools & Collectibles', archetype: 'coil', v: { n: 5, glow: true, metal: 0.8 } },
  { id: 'jetpack_mini', label: 'Thruster Rocket Pack', group: 'Tools & Collectibles', archetype: 'jetpack', v: { h: 1.1, extra: 'fire', glow: true, metal: 0.8 } },
] as const;

export type CustomHatStyle = (typeof HAT_STYLE_DEFS)[number]['id'];
export type CustomHairStyle = (typeof HAIR_STYLE_DEFS)[number]['id'];
export type CustomGearStyle = (typeof GEAR_STYLE_DEFS)[number]['id'];

export const HAT_STYLE_IDS: readonly string[] = HAT_STYLE_DEFS.map(d => d.id);
export const HAIR_STYLE_IDS: readonly string[] = HAIR_STYLE_DEFS.map(d => d.id);
export const GEAR_STYLE_IDS: readonly string[] = GEAR_STYLE_DEFS.map(d => d.id);

export const HAT_STYLE_MAP: Record<string, CustomHatStyleDef> = Object.fromEntries(
  HAT_STYLE_DEFS.map(d => [d.id, d])
);
export const HAIR_STYLE_MAP: Record<string, CustomHairStyleDef> = Object.fromEntries(
  HAIR_STYLE_DEFS.map(d => [d.id, d])
);
export const GEAR_STYLE_MAP: Record<string, CustomGearStyleDef> = Object.fromEntries(
  GEAR_STYLE_DEFS.map(d => [d.id, d])
);

export function getHatStyleDef(id?: string): CustomHatStyleDef {
  return (id && HAT_STYLE_MAP[id]) || HAT_STYLE_DEFS[0];
}
export function getHairStyleDef(id?: string): CustomHairStyleDef {
  return (id && HAIR_STYLE_MAP[id]) || HAIR_STYLE_DEFS[0];
}
export function getGearStyleDef(id?: string): CustomGearStyleDef {
  return (id && GEAR_STYLE_MAP[id]) || GEAR_STYLE_DEFS[0];
}

export function groupStyleDefs<T extends { group: string }>(defs: readonly T[]): { group: string; items: T[] }[] {
  const map = new Map<string, T[]>();
  for (const item of defs) {
    const arr = map.get(item.group);
    if (arr) arr.push(item);
    else map.set(item.group, [item]);
  }
  return Array.from(map.entries()).map(([group, items]) => ({ group, items }));
}
