
// ==UserScript==
// @name         Torn - Equipment Roll Ranges
// @namespace    torn-equipment-roll-ranges
// @version      2.0.0-rc.5
// @description  Combined weapon, armour and Ranked War bonus grading with adaptive inventory alignment.
// @match        https://www.torn.com/item.php*
// @match        https://www.torn.com/displaycase.php*
// @updateURL    https://raw.githubusercontent.com/LliamHinds/Torn-Userscripts/dev/equipment-roll-ranges.user.js
// @downloadURL  https://raw.githubusercontent.com/LliamHinds/Torn-Userscripts/dev/equipment-roll-ranges.user.js
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const normalize = s => (s || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();

  const makeDB = data => Object.fromEntries(
    Object.entries(data).map(
      ([name, value]) => [normalize(name), value]
    )
  );

  // ==========================================
  // WEAPON STAT DATABASE
  // Damage min/max, Accuracy min/max
  // ==========================================

  const weapons = {

    // PRIMARY

    "9mm Uzi": [65,70,43,48],
    "AK-47": [56,61,52,57],
    "AK74U": [46,51,41,46],
    "ArmaLite M-15A4": [68,73,57,62],
    "Benelli M1 Tactical": [39,44,65,70],
    "Benelli M4 Super": [59,64,55,60],
    "Bushmaster Carbon 15": [50,55,57,62],
    "Dual Bushmasters": [76,81,47,52],
    "Dual MP5s": [78,83,45,50],
    "Dual P90s": [77,82,45,50],
    "Dual TMPs": [79,84,40,45],
    "Dual Uzis": [80,85,36,41],
    "Egg Propelled Launcher": [64,69,24,29],
    "Enfield SA-80": [63,68,55,60],
    "Gold Plated AK-47": [75,80,62,67],
    "Heckler & Koch SL8": [60,65,46,51],
    "Ithaca 37": [49,54,62,67],
    "Jackhammer": [69,74,52,57],
    "M16 A2 Rifle": [61,66,47,52],
    "M249 SAW": [67,72,41,46],
    "M4A1 Colt Carbine": [55,60,47,52],
    "Mag 7": [56,61,62,67],
    "Minigun": [72,77,28,33],
    "MP 40": [37,42,41,46],
    "MP5 Navy": [45,50,51,56],
    "Negev NG-5": [68,73,36,41],
    "Neutrilux 2000": [59,64,24,29],
    "Nock Gun": [95,100,45,50],
    "P90": [48,53,51,56],
    "PKM": [70,75,45,50],
    "Prototype": [68,73,36,41],
    "Rheinmetall MG 3": [66,71,36,41],
    "Sawed-Off Shotgun": [41,46,63,68],
    "SIG 550": [62,67,50,55],
    "SIG 552": [69,74,50,55],
    "SKS Carbine": [46,51,47,52],
    "Snow Cannon": [52,57,24,29],
    "Steyr AUG": [64,69,45,50],
    "Stoner 96": [69,74,49,54],
    "Tavor TAR-21": [65,70,52,57],
    "Thompson": [39,44,43,48],
    "Vektor CR-21": [50,55,48,53],
    "XM8 Rifle": [50,55,56,61],

    // SECONDARY

    "Type 98 Anti Tank": [78,83,25,30],
    "Beretta 92FS": [48,53,51,56],
    "Beretta M9": [36,41,54,59],
    "Beretta Pico": [54,59,53,58],
    "Blowgun": [15,20,39,44],
    "Blunderbuss": [46,51,24,29],
    "BT MP9": [61,66,55,60],
    "Cobra Derringer": [61,66,53,58],
    "Crossbow": [35,40,63,68],
    "Desert Eagle": [59,64,36,41],
    "Dual 92G Berettas": [64,69,30,35],
    "Fiveseven": [52,57,49,54],
    "Flamethrower": [67,72,39,44],
    "Flare Gun": [18,23,22,27],
    "Glock 17": [28,33,53,58],
    "Harpoon": [47,52,63,68],
    "Homemade Pocket Shotgun": [63,68,60,65],
    "Lorcin 380": [27,32,41,46],
    "Luger": [35,40,48,53],
    "Magnum": [55,60,38,43],
    "Milkor MGL": [73,78.75,40,45],
    "SMAW Launcher": [76,81,42,47],
    "MP5k": [42,47,52,57],
    "Pink Mac-10": [74,79,45,50],
    "Qsz-92": [62,67,53,58],
    "Raven MP25": [29,34,52,57],
    "RPG Launcher": [77,82,39,44],
    "Ruger 57": [32,37,56,61],
    "S&W M29": [47,52,52,57],
    "S&W Revolver": [42,47,54,59],
    "Skorpion": [40,45,54,59],
    "Slingshot": [14,18,54,59],
    "Springfield 1911": [33,38,57,62],
    "Taser": [1,5,54,59],
    "Taurus": [30,35,57,62],
    "TMP": [38,43,45,50],
    "Tranquilizer Gun": [15,20,45,50],
    "USP": [44,49,58,63],

    // MELEE

    "Axe": [34,39,52,57],
    "Ban Hammer": [27,32,58,63],
    "Baseball Bat": [16,21,57,62],
    "Blood Spattered Sickle": [36,41,55,60],
    "Bone Saw": [54,58,52,56],
    "Bo Staff": [13,18,55,60],
    "Bread Knife": [41,43,65,70],
    "Bug Swatter": [5,10,59,64],
    "Butterfly Knife": [24,29,55,60],
    "Cattle Prod": [1,6,59,64],
    "Chain Whip": [31,36,52,57],
    "Chainsaw": [61,66,23,28],
    "Claymore Sword": [57,62,49,54],
    "Cleaver": [51,56,56,61],
    "Cricket Bat": [18,23,42,47],
    "Crowbar": [20,25,52,57],
    "Dagger": [28,33,60,65],
    "Devil's Pitchfork": [61,66,41,46],
    "Diamond Bladed Knife": [60,65,62,67],
    "Diamond Icicle": [45,50,48,53],
    "Dual Axes": [70,75,54,59],
    "Dual Hammers": [70,75,54,59],
    "Dual Samurai Swords": [70,75,54,59],
    "Dual Scimitars": [70,75,54,59],
    "Duke's Hammer": [18,18,55,55],
    "Fine Chisel": [16,21,50,55],
    "Flail": [71,76,28,33],
    "Frying Pan": [19,24,43,48],
    "Golden Broomstick": [60,65,48,53],
    "Golf Club": [29,32,59,63],
    "Guandao": [63,68,35,40],
    "Hammer": [17,22,55,60],
    "Handbag": [67,72,63,68],
    "Ice Pick": [51,56,60,65],
    "Ivory Walking Cane": [53,58,57,62],
    "Kama": [35,40,55,60],
    "Katana": [52,57,55,60],
    "Kitchen Knife": [25,30,55,60],
    "Knuckle Dusters": [11,16,62,67],
    "Kodachi": [62,67,56,61],
    "Lead Pipe": [26,31,33,38],
    "Leather Bullwhip": [27,32,52,57],
    "Macana": [57,62,65,70],
    "Madball": [60,65,45,50],
    "Meat Hook": [62,67,39,44],
    "Metal Nunchakus": [61,66,60,65],
    "Naval Cutlass": [64,69,52,57],
    "Ninja Claws": [39,44,51,56],
    "Pair of High Heels": [40,45,63,68],
    "Pair of Ice Skates": [43,48,45,50],
    "Pen Knife": [21,26,45,50],
    "Penelope": [17,17,57,57],
    "Petrified Humerus": [48,53,48,53],
    "Pillow": [1,5.3,63,68],
    "Plastic Sword": [5,10,29,34],
    "Poison Umbrella": [35,40,49,54],
    "Riding Crop": [21,26,54,59],
    "Rusty Sword": [22,27,15,20],
    "Sai": [29,34,52,57],
    "Samurai Sword": [58,63,52,57],
    "Scalpel": [56,61,52,57],
    "Scimitar": [40,45,58,63],
    "Sledgehammer": [58,63,50,55],
    "Spear": [38,43,48,53],
    "Swiss Army Knife": [23,28,52,57],
    "Twin Tiger Hooks": [50,55,53,58],
    "Wand of Destruction": [60,65,24,29],
    "Wooden Nunchaku": [22,27,59,64],
    "Wushu Double Axes": [53,58,51,56],
    "Yasukuni Sword": [65,70,49,54]
  };

  // ==========================================
  // ARMOUR STAT DATABASE
  // ==========================================

  const armour = {
    "Bulletproof Vest": [34,39],
    "Chain Mail": [23,28],
    "Construction Helmet": [30,35],
    "Flak Jacket": [30,35],
    "Flexible Body Armor": [42,47],
    "Full Body Armor": [31,36],
    "Hazmat Suit": [10,15],
    "Hiking Boots": [24,29],
    "Kevlar Gloves": [32,37],
    "Kevlar Lab Coat": [32,37],
    "Liquid Body Armor": [40,45],
    "Medieval Helmet": [25,30],
    "Motorcycle Helmet": [30,35],
    "Outer Tactical Vest": [36,41],
    "Police Vest": [32,37],
    "Safety Boots": [30,35],
    "Welding Helmet": [34,39],
    "WWII Helmet": [34,39],
    "M'aol Visage": [38,43],
    "M'aol Spathe": [50,55],
    "M'aol Britches": [50,55],
    "M'aol Hooves": [50,55],
    "M'aol Clawshields": [50,55],
    "Starshield Breastplate": [39,44]
  };

  const armourSets = {
    Leather: [20,25,"Helmet","Vest"],
    Combat: [38,43,"Helmet","Vest"],
    Riot: [45,50,"Helmet","Body"],
    Assault: [46,51,"Helmet","Body"],
    Dune: [44,49,"Helmet","Vest"],
    Delta: [49,54,"Gas Mask","Body"],
    Marauder: [52,57,"Face Mask","Body"],
    Sentinel: [53,58,"Helmet","Apron"],
    Vanguard: [48,53,"Respirator","Body"],
    EOD: [55,60,"Helmet","Apron"],
    Spectre: [48,53,"Helmet","Body"]
  };

  for (const [set, data] of Object.entries(armourSets)) {
    const [min,max,head,body] = data;

    for (const piece of [
      "Boots","Gloves","Pants",head,body
    ]) {
      armour[`${set} ${piece}`] = [min,max];
    }
  }

  armour["Riot Helmet"] = [35,40];
  armour["Marauder Face Mask"] = [40,45];

  const weaponDB = makeDB(weapons);
  const armourDB = makeDB(armour);

  const aliases = {
    "Blood Splattered Sickle": "Blood Spattered Sickle",
    "Springfield 1911-A1": "Springfield 1911",
    "Raven MP-25": "Raven MP25",
    "MP40": "MP 40",
    "Taurus PT92": "Taurus",
    "AK-74U": "AK74U",
    "M16A2 Rifle": "M16 A2 Rifle"
  };

  for (const [alias, original] of Object.entries(aliases)) {
    weaponDB[normalize(alias)] =
      weaponDB[normalize(original)];
  }

  // ==========================================
  // WEAPON BONUS DATABASE
  // Yellow, Orange, Red min/max
  // Documented observational ranges.
  // NaN indicates missing information.
  // ==========================================

  const weaponBonuses = {
    // Unique bonuses: Superior only, documented Wiki observations.
    "Blindfire": [15,20,NaN,NaN,NaN,NaN],
    "Burn": [30,50,NaN,NaN,NaN,NaN],
    "Demoralized": [20,23,NaN,NaN,NaN,NaN],
    "Emasculate": [15,16,NaN,NaN,NaN,NaN],
    "Freeze": [20,26,NaN,NaN,NaN,NaN],
    "Hazardous": [20,31,NaN,NaN,NaN,NaN],
    "Laceration": [35,45,NaN,NaN,NaN,NaN],
    "Poisoned": [85,100,NaN,NaN,NaN,NaN],
    "Spray": [20,24,NaN,NaN,NaN,NaN],
    "Toxin": [30,44,NaN,NaN,NaN,NaN],
    "Smash": [100,100,NaN,NaN,NaN,NaN],

    "Achilles": [50,73,75,112,113,169],
    "Assassinate": [50,70,70,100,100,148],
    "Backstab": [30,43,37,64,44,96],
    "Berserk": [20,35,36,58,60,88],
    "Bleed": [20,30,31,46,48,72],
    "Blindside": [25,39,40,62,63,97],
    "Bloodlust": [10,12,12,15,15,19],
    "Comeback": [50,70,70,99,102,138],
    "Conserve": [25,30,30,37,38,49],
    "Cripple": [20,29,29,41,43,63],
    "Crusher": [50,74,75,108,114,171],
    "Cupid": [50,74,75,111,113,168],
    "Deadeye": [25,45,45,74,75,123],
    "Deadly": [2,3,4,6,7,10],
    "Disarm": [3,5,5,9,9,15],
    "Double-edged": [10,16,16,24,25,40],
    "Double Tap": [15,24,24,36,38,57],
    "Empower": [50,89,90,147,152,245],
    "Eviscerate": [15,19,19,25,25,34],
    "Execute": [15,18,18,22,23,30],
    "Expose": [7,9,9,14,14,21],
    "Finale": [10,12,12,15,13,18],
    "Focus": [15,19,19,24,25,35],
    "Frenzy": [5,7,7,10,10,14],
    "Fury": [10,16,16,24,25,40],
    "Grace": [20,36,36,55,60,84],
    "Home Run": [50,59,60,74,71,93],
    "Irradiate": [NaN,NaN,NaN,NaN,NaN,NaN],
    "Motivation": [15,19,19,25,25,35],
    "Paralyze": [5,8,8,12,13,18],
    "Paralyzed": [5,8,8,12,13,18],
    "Parry": [50,60,60,74,71,95],
    "Penetrate": [25,30,30,37,38,49],
    "Plunder": [20,26,26,35,35,50],
    "Powerful": [15,22,22,32,33,50],
    "Proficience": [20,28,28,39,40,60],
    "Puncture": [15,20,20,27,28,38],
    "Quicken": [50,89,90,149,150,245],
    "Rage": [4,6,4,11,11,18],
    "Revitalize": [10,13,13,17,18,24],
    "Roshambo": [50,73,75,107,113,160],
    "Slow": [20,29,29,42,43,64],
    "Smurf": [1,1,2,3,3,5],
    "Specialist": [20,28,28,39,40,59],
    "Stricken": [30,43,44,63,69,99],
    "Stun": [10,16,16,25,25,40],
    "Suppress": [25,32,30,42,43,51],
    "Sure Shot": [3,4,5,8,8,12],
    "Throttle": [50,74,75,111,113,170],
    "Warlord": [15,20,20,27,28,45],
    "Weaken": [20,29,29,42,43,63],
    "Wind-up": [125,145,145,174,175,221],
    "Wither": [20,29,29,42,43,64]
  };

  // ==========================================
  // ARMOUR BONUS DATABASE
  // Piece-specific observed ranges.
  // ==========================================

  const armourBonuses = {

    // ASSAULT

    "Assault Body": ["Impenetrable",20,29],
    "Assault Helmet": ["Impenetrable",20,29],
    "Assault Pants": ["Impenetrable",20,29],
    "Assault Gloves": ["Impenetrable",20,29],
    "Assault Boots": ["Impenetrable",20,29],

    // RIOT

    "Riot Body": ["Impregnable",20,29],
    "Riot Helmet": ["Impregnable",20,29],
    "Riot Pants": ["Impregnable",20,29],
    "Riot Gloves": ["Impregnable",20,29],
    "Riot Boots": ["Impregnable",20,29],

    // DUNE

    "Dune Vest": ["Insurmountable",30,39],
    "Dune Helmet": ["Insurmountable",30,39],
    "Dune Pants": ["Insurmountable",30,39],
    "Dune Gloves": ["Insurmountable",30,39],
    "Dune Boots": ["Insurmountable",30,39],

    // DELTA

    "Delta Body": ["Invulnerable",8,11],
    "Delta Gas Mask": ["Invulnerable",12,15],
    "Delta Pants": ["Invulnerable",7,10],
    "Delta Gloves": ["Invulnerable",4,7],
    "Delta Boots": ["Invulnerable",4,7],

    // MARAUDER

    "Marauder Body": ["Imperviable",7,10],
    "Marauder Face Mask": ["Imperviable",5,7],
    "Marauder Pants": ["Imperviable",4,6],
    "Marauder Gloves": ["Imperviable",2,3],
    "Marauder Boots": ["Imperviable",2,3],

    // SENTINEL

    "Sentinel Apron": ["Immutable",40,52],
    "Sentinel Helmet": ["Immutable",30,43],
    "Sentinel Pants": ["Immutable",25,33],
    "Sentinel Gloves": ["Immutable",15,19],
    "Sentinel Boots": ["Immutable",15,19],

    // VANGUARD

    "Vanguard Body": ["Irrepressible",40,52],
    "Vanguard Respirator": ["Irrepressible",30,41],
    "Vanguard Pants": ["Irrepressible",25,33],
    "Vanguard Gloves": ["Irrepressible",15,19],
    "Vanguard Boots": ["Irrepressible",15,19],

    // EOD

    "EOD Apron": ["Impassable",20,28],
    "EOD Helmet": ["Impassable",20,28],
    "EOD Pants": ["Impassable",20,28],
    "EOD Gloves": ["Impassable",20,28],
    "EOD Boots": ["Impassable",20,29],

    // SPECTRE

    "Spectre Body": ["Imperceptible",0.5,0.72],
    "Spectre Helmet": ["Imperceptible",0.4,0.58],
    "Spectre Pants": ["Imperceptible",0.3,0.4],
    "Spectre Gloves": ["Imperceptible",0.15,0.21],
    "Spectre Boots": ["Imperceptible",0.15,0.21]
  };

  const weaponBonusDB = makeDB(weaponBonuses);
  for (const [alias, original] of Object.entries({Poison:"Poisoned", Demoralize:"Demoralized", Lacerate:"Laceration"})) {
    weaponBonusDB[normalize(alias)] = weaponBonusDB[normalize(original)];
  }
  const armourBonusDB = makeDB(armourBonuses);

  const tiers = ['yellow','orange','red'];

  // ==========================================
  // SHARED UTILITIES
  // ==========================================

  function setProperty(el, name, value) {
    if (el.style.getPropertyValue(name) !== value) {
      el.style.setProperty(name, value);
    }
  }

  function setTitle(el, title) {
    if (el.title !== title) {
      el.title = title;
    }
  }

  function setClass(el, name, enabled) {
    if (el.classList.contains(name) !== enabled) {
      el.classList.toggle(name, enabled);
    }
  }

  function setText(el, value) {
    if (el.textContent !== value) {
      el.textContent = value;
    }
  }

  function validRange(min,max) {
    return Number.isFinite(min) &&
      Number.isFinite(max) &&
      min <= max;
  }

  // ==========================================
  // SHARED COLOUR GRADING
  // ==========================================

  function rollColour(position, extended = false) {

    const p = Math.max(
      0, Math.min(extended ? 2 : 1, position)
    );

    let hue;

    if (p <= 1) {
      hue = p * 120;
    } else if (p <= 1.5) {
      hue = 120 + (p - 1) * 120;
    } else {
      hue = 180 + (p - 1.5) * 180;
    }

    return `hsl(${Math.round(hue)}, 45%, 36%)`;
  }

  // ==========================================
  // COMBINED CSS
  // ==========================================

  const style = document.createElement('style');

  style.textContent = `

    /* SHARED EQUIPMENT WIDTH */

    ul.itemsList > li.ter-row
    .cont-wrap > .bonuses {
      width: var(--ter-total-width) !important;
      min-width: var(--ter-total-width) !important;
      max-width: var(--ter-total-width) !important;
      flex: 0 0 var(--ter-total-width) !important;
      box-sizing: border-box !important;
      padding: 0 !important;
    }

    /* SHARED GRID */

    ul.itemsList > li.ter-row
    ul.bonuses-wrap {
      display: grid !important;
      grid-template-columns: var(--ter-columns) !important;
      width: var(--ter-total-width) !important;
      min-width: var(--ter-total-width) !important;
      max-width: var(--ter-total-width) !important;
      align-items: center !important;
      justify-content: end !important;
      gap: 0 !important;
      padding: 0 !important;
      margin: 0 !important;
      box-sizing: border-box !important;
    }

    ul.itemsList > li.ter-row
    ul.bonuses-wrap > li {
      float: none !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 100% !important;
      min-width: 0 !important;
      max-width: none !important;
      padding: 0 !important;
      margin: 0 !important;
      box-sizing: border-box !important;
      grid-row: 1 !important;
    }

    /* WEAPON AND MIXED COLUMN POSITIONS */

    li.ter-row.ter-five
    ul.bonuses-wrap > li.ter-damage {
      grid-column: 1 !important;
    }

    li.ter-row.ter-five
    ul.bonuses-wrap > li.ter-accuracy,

    li.ter-row.ter-five
    ul.bonuses-wrap > li.ter-defence {
      grid-column: 2 !important;
    }

    li.ter-row.ter-five
    ul.bonuses-wrap > li.ter-attachments {
      grid-column: 3 !important;
    }

    li.ter-row.ter-five
    ul.bonuses-wrap > li.ter-bonuses {
      grid-column: 4 !important;
    }

    li.ter-row.ter-five
    ul.bonuses-wrap > li.tt-item-price {
      grid-column: 5 !important;
    }

    /* ARMOUR-ONLY COLUMN POSITIONS */

    li.ter-row.ter-four
    ul.bonuses-wrap > li.ter-defence {
      grid-column: 1 !important;
    }

    li.ter-row.ter-four
    ul.bonuses-wrap > li.ter-attachments {
      grid-column: 2 !important;
    }

    li.ter-row.ter-four
    ul.bonuses-wrap > li.ter-bonuses {
      grid-column: 3 !important;
    }

    li.ter-row.ter-four
    ul.bonuses-wrap > li.tt-item-price {
      grid-column: 4 !important;
    }

    /* PRICE ALIGNMENT */

    ul.itemsList > li.ter-row
    ul.bonuses-wrap > li.tt-item-price {
      justify-content: flex-end !important;
      padding-right: 8px !important;
      text-align: right !important;
      white-space: nowrap !important;
      font-variant-numeric: tabular-nums !important;
    }

    /* STAT BOXES */

    .ter-stat {
      position: relative !important;
      display: inline-flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: center !important;
      vertical-align: middle !important;
      line-height: 12px !important;
      overflow: visible !important;
      width: 44px !important;
      min-width: 44px !important;
      max-width: 44px !important;
      flex: 0 0 44px !important;
      font-variant-numeric: tabular-nums !important;
    }

    .ter-stat-range {
      display: block !important;
      color: #a9a9a9 !important;
      font-size: 9px !important;
      font-weight: normal !important;
      line-height: 10px !important;
      white-space: nowrap !important;
      text-align: center !important;
      margin: 0 !important;
      padding: 0 !important;
      pointer-events: none !important;
    }

    .ter-stat.ter-coloured {
      background: var(--ter-background) !important;
      border-radius: 3px !important;
      color: #ffffff !important;
    }

    .ter-stat.ter-coloured > span {
      color: #ffffff !important;
    }

    .ter-stat.ter-coloured .ter-stat-range {
      color: #e0e0e0 !important;
    }

    /* BONUS COLUMN */

    ul.itemsList > li.ter-row
    ul.bonuses-wrap > li.ter-bonuses {
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 3px !important;
    }

    /* TWO-LINE BONUS BOXES */

    .ter-bonus-card {
      display: inline-flex !important;
      flex-direction: column !important;
      justify-content: center !important;
      align-items: center !important;
      width: var(--ter-card-width,94px) !important;
      min-width: var(--ter-card-width,94px) !important;
      max-width: var(--ter-card-width,94px) !important;
      height: 22px !important;
      box-sizing: border-box !important;
      padding: 0 2px !important;
      border-radius: 3px !important;
      background: var(--ter-background,#454545) !important;
      color: #ffffff !important;
      font-variant-numeric: tabular-nums !important;
      overflow: hidden !important;
      cursor: help !important;
    }

    .ter-bonus-heading {
      display: block !important;
      font-size: 10px !important;
      font-weight: bold !important;
      line-height: 12px !important;
      color: #ffffff !important;
      white-space: nowrap !important;
      max-width: 100% !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }

    .ter-bonus-limits {
      display: block !important;
      font-size: 9px !important;
      font-weight: normal !important;
      line-height: 10px !important;
      color: #e0e0e0 !important;
      white-space: nowrap !important;
    }

    .ter-source-icon {
      display: none !important;
    }

    li.ter-row li.ter-bonuses
    > i.bonus-attachment-blank-bonus-25 {
      display: none !important;
    }

  `;

  (document.head || document.documentElement)
    .appendChild(style);

  // ==========================================
  // ITEM INFORMATION
  // ==========================================

  function getItemName(tile) {
    return tile.querySelector(
      '.title-wrap .name-wrap .name'
    )?.textContent?.trim()
      || tile.querySelector('img[alt]')
        ?.getAttribute('alt')
      || '';
  }

  function getRarity(tile) {

    for (const tier of tiers) {
      if (tile.querySelector(
        `.item-plate.glow-${tier},
         .image-wrap.glow-${tier}`
      )) {
        return tier;
      }
    }

    return null;
  }

  function getBonusIcons(block) {

    if (!block) return [];

    return [...block.querySelectorAll(
      'i[data-bonusid]'
    )].filter(
      icon => icon.getAttribute('data-bonusid')
    );
  }

  // ==========================================
  // BASE STAT RENDERER
  // ==========================================

  function renderStat(block, stat, min, max) {

    if (!block || !validRange(min,max)) return;

    let wrapper = block.querySelector(
      `.ter-stat[data-stat="${stat}"]`
    );

    if (!wrapper) {

      const value = block.querySelector(
        'span.label-value, span.t-overflow, span'
      );

      if (!value) return;

      wrapper = document.createElement('span');
      wrapper.className = 'ter-stat';
      wrapper.dataset.stat = stat;

      value.insertAdjacentElement(
        'beforebegin', wrapper
      );

      wrapper.appendChild(value);
    }

    const valueElement = [...wrapper.children].find(
      el => !el.classList.contains('ter-stat-range')
    );

    const valueText =
      valueElement?.textContent?.trim() || '';

    const match = valueText.match(
      /-?\d+(?:\.\d+)?/
    );

    const value = match ? Number(match[0]) : NaN;

    let range = wrapper.querySelector(
      '.ter-stat-range'
    );

    if (!range) {
      range = document.createElement('span');
      range.className = 'ter-stat-range';
      wrapper.appendChild(range);
    }

    setText(
      range,
      min === max
        ? `(${min})`
        : `(${min}–${max})`
    );

    if (!Number.isFinite(value) || min === max) {

      wrapper.style.removeProperty('--ter-background');

      setClass(wrapper,'ter-coloured',false);

      setTitle(
        wrapper,
        min === max
          ? 'Fixed stat: no variable roll'
          : 'Roll position unavailable'
      );

      return;
    }

    const position = (value - min) / (max - min);

    setProperty(
      wrapper,
      '--ter-background',
      rollColour(position,true)
    );

    setClass(wrapper,'ter-coloured',true);

    wrapper.removeAttribute('title');
    const name = stat.charAt(0).toUpperCase()+stat.slice(1);
    const note = value > max ? 'Above standard maximum' : value < min ? 'Below standard minimum' : '';
    const data = {bonus:{name,value,unit:'',isStat:true,note},range:{min,max,tier:'standard'},grade:{limits:'('+min+'–'+max+')',detail:'Bonus roll: '+(position*100).toFixed(1)+'%'}};
    if (!statTooltipData.has(wrapper)) {
      wrapper.tabIndex = 0;
      bindTooltip(wrapper,()=>{
        const d = statTooltipData.get(wrapper);
        if(d) showBonusTooltip(wrapper,d.bonus,d.range,d.grade,'');
      });
    }
    statTooltipData.set(wrapper,data);
    const label = name+' '+value+'; roll position '+(position*100).toFixed(1)+'%';
    if(wrapper.getAttribute('aria-label')!==label)wrapper.setAttribute('aria-label',label);
  }

  // ==========================================
  // PARSE BONUS TOOLTIP
  // ==========================================

  const parser = new DOMParser();

  function parseBonus(icon) {

    const raw = icon.getAttribute('title');

    if (!raw) return null;

    const doc = parser.parseFromString(
      raw,'text/html'
    );

    const heading = doc.querySelector('b,strong');

    if (!heading) return null;

    const name = heading.textContent.trim();

    heading.remove();

    // Exclude additional set bonuses.

    doc.querySelectorAll('i,em').forEach(
      el => el.remove()
    );

    const description = doc.body.textContent.trim();

    const key = normalize(name);
    const match = key === 'execute'
      ? description.match(/\bbelow\s+(\d+(?:\.\d+)?)\s*(%)/i)
      : key === 'penetrate'
        ? description.match(/^(?:Ignores?\s+)?(\d+(?:\.\d+)?)\s*(%)/i)
        : key === 'disarm'
          ? description.match(/^(\d+(?:\.\d+)?)\s*(turns?\b)/i)
          : description.match(/^\+?(\d+(?:\.\d+)?)\s*(%)/);

    return {
      name,
      key: normalize(name),
      value: match ? Number(match[1]) : null,
      unit: match?.[2] || '',
      description,
      raw,
      icon
    };
  }

  // ==========================================
  // BONUS RANGE LOOKUP
  // ==========================================

  function getWeaponRange(bonus,tier) {

    const data = weaponBonusDB[bonus.key];
    const index = tiers.indexOf(tier);

    if (!data || index < 0) return null;

    const min = data[index * 2];
    const max = data[index * 2 + 1];

    if (!validRange(min,max)) return null;

    return {min,max,tier};
  }

  function getArmourRange(itemName,bonus) {

    const data = armourBonusDB[normalize(itemName)];

    if (!data) return null;

    if (normalize(data[0]) !== bonus.key) {
      return null;
    }

    const min = data[1];
    const max = data[2];

    if (!validRange(min,max)) return null;

    return {min,max,tier:'armour'};
  }

  function fits(bonus,range) {

    return Boolean(
      range &&
      Number.isFinite(bonus.value) &&
      bonus.value >= range.min &&
      bonus.value <= range.max
    );
  }

  // ==========================================
  // DUAL BONUS RARITY RESOLUTION
  // Conservative provisional inference.
  // ==========================================

  function resolveWeaponRanges(bonuses,rarity) {

    if (!rarity) {
      return bonuses.map(() => null);
    }

    if (bonuses.length === 1) {
      return [getWeaponRange(bonuses[0],rarity)];
    }

    const index = tiers.indexOf(rarity);

    if (bonuses.length !== 2 || index < 1) {
      return bonuses.map(() => null);
    }

    const lower = tiers[index - 1];

    const assignmentA = [
      getWeaponRange(bonuses[0],rarity),
      getWeaponRange(bonuses[1],lower)
    ];

    const assignmentB = [
      getWeaponRange(bonuses[0],lower),
      getWeaponRange(bonuses[1],rarity)
    ];

    // Missing bounds must not be mistaken
    // for evidence that a tier is impossible.

    if (
      assignmentA.some(r => !r) ||
      assignmentB.some(r => !r)
    ) {
      return [null,null];
    }

    const validA = bonuses.every(
      (bonus,i) => fits(bonus,assignmentA[i])
    );

    const validB = bonuses.every(
      (bonus,i) => fits(bonus,assignmentB[i])
    );

    if (validA && !validB) {
      return assignmentA.map(r => ({
        ...r,inferred:true
      }));
    }

    if (validB && !validA) {
      return assignmentB.map(r => ({
        ...r,inferred:true
      }));
    }

    return [null,null];
  }

  // ==========================================
  // BONUS GRADING
  // ==========================================

  function gradeBonus(bonus,range) {

    const neutral = '#454545';

    if (!range) {
      return {
        colour:neutral,
        limits:'(Range unknown)',
        detail:'Range unavailable or rarity ambiguous'
      };
    }

    const {min,max,tier} = range;

    const limits = min === max
      ? `(${min}${bonus.unit})`
      : `(${min}–${max}${bonus.unit})`;

    if (!Number.isFinite(bonus.value)) {
      return {
        colour:neutral,
        limits,
        detail:'Numeric strength unavailable'
      };
    }

    if (!fits(bonus,range)) {
      return {
        colour:neutral,
        limits,
        detail:'Outside documented range'
      };
    }

    if (min === max) {
      return {
        colour:neutral,
        limits,
        detail:'Fixed bonus strength'
      };
    }

    const position =
      (bonus.value - min) / (max - min);

    let detail =
      `Bonus roll: ${(position * 100).toFixed(1)}%` +
      `\nRange tier: ${tier}`;

    if (range.inferred) {
      detail += '\nRarity inferred from documented ranges';
    }

    return {
      colour:rollColour(position),
      limits,
      detail
    };
  }

  // ==========================================
  // BONUS CARD RENDERER
  // ==========================================


  let activeTooltip;
  let tooltipTimer;
  const statTooltipData = new WeakMap();
  function tooltipRollColour(p) { return rollColour(p,true).replace('45%, 36%','65%, 70%'); }
  function bindTooltip(el, show) {
    if (el.closest('.ter-display-panel')) return;
    const delayed = () => { hideBonusTooltip(); tooltipTimer = setTimeout(()=>{if(el.isConnected)show();},250); };
    el.addEventListener('mouseenter',delayed);
    el.addEventListener('focus',show);
    el.addEventListener('mouseleave',hideBonusTooltip);
    el.addEventListener('blur',hideBonusTooltip);
  }
  function hideBonusTooltip() {
    clearTimeout(tooltipTimer);
    activeTooltip?.remove();
    activeTooltip = null;
  }
  function showBonusTooltip(card, bonus, range, grade, original) {
    hideBonusTooltip();
    const tip = document.createElement('div');
    tip.setAttribute('role','tooltip');
    tip.className = 'ter-floating-tooltip';
    Object.assign(tip.style,{
      position:'fixed',zIndex:'2147483647',pointerEvents:'none',
      background:'#303030',color:'#eee',border:'1px solid #666',
      borderRadius:'5px',padding:'9px 11px',width:'260px',
      maxWidth:'calc(100vw - 16px)',boxSizing:'border-box',
      font:'12px/1.4 Arial,sans-serif',boxShadow:'0 3px 12px #0008',
      whiteSpace:'normal',textAlign:'left'
    });
    const add = (value, styles={}) => {
      const el = document.createElement('div');
      el.textContent = value;
      Object.assign(el.style,styles);
      tip.append(el);
    };
    add(bonus.name + (bonus.value === null ? '' : ' · ' + bonus.value + bonus.unit),{fontWeight:'bold',fontSize:'13px',marginBottom:'5px',color:({yellow:'#f0d36a',orange:'#ffb16b',red:'#ff8888'})[range?.tier]||'#eee'});
    if (!bonus.isStat) add(original.replace(/^\s*[^\n]+\n/,'').trim() || bonus.description);
    const rule = document.createElement('div');
    Object.assign(rule.style,{borderTop:'1px solid #666',margin:'7px 0'});
    tip.append(rule);
    if (range) {
      const tier = range.tier.charAt(0).toUpperCase()+range.tier.slice(1);
      add(tier+' range: '+grade.limits.slice(1,-1));
    }
    const roll = grade.detail.match(/Bonus roll: ([\d.]+%)/);
    add(roll ? 'Roll position: '+roll[1] : grade.detail,{fontWeight:'bold',marginTop:'3px',color:roll ? tooltipRollColour(parseFloat(roll[1])/100) : '#eee'});

    if (bonus.note) add(bonus.note,{color:'#bbb',fontSize:'11px',marginTop:'4px'});
    document.body.append(tip);
    activeTooltip = tip;
    const rect = card.getBoundingClientRect();
    const x = Math.max(8,Math.min(rect.left,window.innerWidth-tip.offsetWidth-8));
    const y = rect.bottom+6+tip.offsetHeight <= window.innerHeight ? rect.bottom+6 : Math.max(8,rect.top-tip.offsetHeight-6);
    tip.style.left=x+'px';
    tip.style.top=y+'px';
  }
  window.addEventListener('scroll',hideBonusTooltip,true);
  window.addEventListener('resize',hideBonusTooltip);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hideBonusTooltip();});

  function renderBonusCard(bonus,range) {

    const grade = gradeBonus(bonus,range);

    const card = document.createElement('span');
    card.className = 'ter-bonus-card';

    setProperty(
      card,
      '--ter-background',
      grade.colour
    );

    const heading = document.createElement('span');
    heading.className = 'ter-bonus-heading';

    const strength = bonus.value === null
      ? ''
      : `${bonus.value}${bonus.unit} `;

    heading.textContent = `${strength}${bonus.name}`;

    const limits = document.createElement('span');
    limits.className = 'ter-bonus-limits';
    limits.textContent = grade.limits;

    card.append(heading,limits);

    const original = bonus.raw
      .replace(/<br\s*\/?>/gi,'\n')
      .replace(/<[^>]*>/g,'');

    card.setAttribute('aria-label', original + '\n' + grade.detail);
    card.tabIndex = 0;
    const show = () => showBonusTooltip(card, bonus, range, grade, original);
    bindTooltip(card,show);

    return card;
  }

  // ==========================================
  // BONUS BLOCK PROCESSING
  // ==========================================

  const bonusCache = new WeakMap();

  function processBonuses(row) {

    const {tile,bonusBlock,name,isArmour} = row;

    if (!bonusBlock) return;

    const icons = getBonusIcons(bonusBlock);
    const rarity = getRarity(tile);

    const signature = JSON.stringify({
      name,
      rarity,
      icons:icons.map(icon => [
        icon.getAttribute('data-bonusid'),
        icon.getAttribute('title')
      ])
    });

    const cached = bonusCache.get(bonusBlock);

    if (
      cached &&
      cached.signature === signature &&
      cached.icons.length === icons.length &&
      cached.icons.every((icon,i) => icon === icons[i]) &&
      bonusBlock.querySelectorAll('.ter-bonus-card').length
        === cached.count
    ) {
      return;
    }

    bonusBlock.querySelectorAll(
      '.ter-bonus-card'
    ).forEach(el => el.remove());

    bonusBlock.querySelectorAll(
      '.ter-source-icon'
    ).forEach(el => {
      el.classList.remove('ter-source-icon');
    });

    const bonuses = icons.map(parseBonus).filter(Boolean);

    const ranges = isArmour
      ? bonuses.map(bonus => getArmourRange(name,bonus))
      : resolveWeaponRanges(bonuses,rarity);

    bonuses.forEach((bonus,i) => {

      const card = renderBonusCard(bonus,ranges[i]);

      setClass(bonus.icon,'ter-source-icon',true);

      bonusBlock.appendChild(card);
    });

    bonusCache.set(bonusBlock,{
      signature,
      icons,
      count:bonuses.length
    });
  }

  // ==========================================
  // INSPECT EQUIPMENT ROW
  // ==========================================

  function inspectRow(tile) {

    const name = getItemName(tile);
    const key = normalize(name);

    const isArmour =
      tile.dataset.category === 'Defensive';

    const statRanges = isArmour
      ? armourDB[key]
      : weaponDB[key];

    const list = tile.querySelector(
      '.cont-wrap > .bonuses > ul.bonuses-wrap'
    );

    if (!list) return null;

    const findStat = stat => list.querySelector(
      `i.bonus-attachment-item-${stat}-bonus`
    )?.closest('li');

    const damage = findStat('damage');
    const accuracy = findStat('accuracy');
    const defence = findStat('defence');

    if (isArmour ? !defence : !damage || !accuracy) {
      return null;
    }

    const attachments = list.querySelector(
      'li[data-attachments-itemid]'
    );

    const bonusBlock = [...list.children].find(
      el => el.matches('li.bonus') &&
        !el.hasAttribute('data-attachments-itemid')
    );

    const price = list.querySelector('li.tt-item-price');

    const validGrid = Boolean(
      attachments &&
      bonusBlock &&
      price &&
      list.children.length === (isArmour ? 4 : 5)
    );

    return {
      tile,
      name,
      isArmour,
      statRanges,
      list,
      damage,
      accuracy,
      defence,
      attachments,
      bonusBlock,
      price,
      validGrid
    };
  }

  // ==========================================
  // PROCESS BASE STATS
  // ==========================================

  function processStats(row) {

    const r = row.statRanges;

    if (!r) return;

    if (row.isArmour) {
      renderStat(row.defence,'defence',r[0],r[1]);
    } else {
      renderStat(row.damage,'damage',r[0],r[1]);
      renderStat(row.accuracy,'accuracy',r[2],r[3]);
    }
  }

  // ==========================================
  // ADAPTIVE INVENTORY GRID
  // ==========================================

  function configureLayout(rows,mixed) {

    const validRows = rows.filter(r => r.validGrid);

    const weapons = validRows.filter(r => !r.isArmour);

    const weaponMax = weapons.reduce(
      (max,r) => Math.max(
        max,getBonusIcons(r.bonusBlock).length
      ),0
    );

    const mixedMax = validRows.reduce(
      (max,r) => Math.max(
        max,getBonusIcons(r.bonusBlock).length
      ),0
    );

    for (const row of rows) {

      const {tile,isArmour,validGrid} = row;

      setClass(tile,'ter-row',validGrid);

      if (!validGrid) {
        setClass(tile,'ter-five',false);
        setClass(tile,'ter-four',false);
        continue;
      }

      const fiveColumns = mixed || !isArmour;

      setClass(tile,'ter-five',fiveColumns);
      setClass(tile,'ter-four',!fiveColumns);

      const blocks = {
        damage:row.damage,
        accuracy:row.accuracy,
        defence:row.defence,
        attachments:row.attachments,
        bonuses:row.bonusBlock
      };

      for (const [name,block] of Object.entries(blocks)) {
        if (block) {
          setClass(block,`ter-${name}`,true);
        }
      }

      let columns;
      let total;
      let cardWidth;

      if (fiveColumns) {

        const max = mixed ? mixedMax : weaponMax;

        const bonusWidth = max >= 2
          ? 192
          : max === 1
            ? 100
            : 48;

        // Recover 8px from attachments.
        // In mixed view, widen price column
        // to avoid touching armour prices.

        const attachmentWidth = 40;
        const priceWidth = mixed ? 88 : 80;

        columns =
          `66px 66px ${attachmentWidth}px ` +
          `${bonusWidth}px ${priceWidth}px`;

        total =
          132 + attachmentWidth +
          bonusWidth + priceWidth;

        cardWidth = 94;

      } else {

        const count = getBonusIcons(row.bonusBlock).length;

        const bonusWidth = count >= 2 ? 224 : 112;

        columns =
          `66px 48px ${bonusWidth}px 104px`;

        total = 66 + 48 + bonusWidth + 104;

        cardWidth = 110;
      }

      setProperty(
        tile,'--ter-columns',columns
      );

      setProperty(
        tile,'--ter-total-width',`${total}px`
      );

      setProperty(
        tile,'--ter-card-width',`${cardWidth}px`
      );
    }
  }

  // ==========================================
  // INVENTORY UPDATE
  // ==========================================


  const displayStyle = document.createElement('style');
  displayStyle.textContent = `
    ul.display-cabinet > li.ter-display .item-bonuses {height:auto!important;min-height:0!important;overflow:visible!important}
    ul.display-cabinet > li.ter-display .infobonuses {display:none!important}
    ul.display-cabinet {display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;align-items:start!important;gap:0!important}
    ul.display-cabinet::before, ul.display-cabinet::after {display:none!important;content:none!important}
    ul.display-cabinet > li {float:none!important;clear:none!important;width:100%!important;min-width:0!important;max-width:none!important;margin:0!important;box-sizing:border-box!important}
    ul.display-cabinet > li.show-item-info {grid-column:1 / -1!important;width:100%!important;min-width:0!important;max-width:none!important;height:auto!important}
    @media (max-width:1000px) {ul.display-cabinet {grid-template-columns:repeat(4,minmax(0,1fr))!important}}
    @media (max-width:600px) {ul.display-cabinet {grid-template-columns:repeat(3,minmax(0,1fr))!important}}
    ul.display-cabinet > li.ter-display {height:auto!important;min-height:0!important}
    .ter-display-panel {position:static!important;display:flex!important;flex-direction:column!important;align-items:center!important;gap:2px!important;width:104px!important;margin:1px auto!important;padding:0!important;box-sizing:border-box!important;--ter-card-width:104px}
    .ter-display-panel.ter-reserve-bonus {padding-bottom:24px!important}
    .ter-display-stats {display:flex!important;justify-content:center!important;gap:4px!important;width:104px!important}
    .ter-display-stats > span {display:flex!important;flex-direction:column!important;align-items:center!important;position:static!important;width:49px!important;margin:0!important}
    .ter-display-stats .ter-stat {width:49px!important;min-width:49px!important;max-width:49px!important;flex:0 0 auto!important}
    .ter-display-panel .ter-bonus-card {position:static!important;flex:0 0 22px!important}
  `;
  (document.head || document.documentElement).appendChild(displayStyle);
  const displayCache = new WeakMap();
  function updateDisplayCases() {
    for (const tile of document.querySelectorAll('ul.display-cabinet > li')) {
      const name = tile.querySelector('.b-item-name > span:not(.hide)')?.textContent.trim() || '';
      const block = tile.querySelector('.item-bonuses');
      const stats = block?.querySelector('.infobonuses');
      const find = stat => stats?.querySelector('i.bonus-attachment-item-' + stat + '-bonus')?.closest('span.bonus-attachment');
      const damage = find('damage'), accuracy = find('accuracy'), defence = find('defence');
      if (!damage && !accuracy && !defence) {
        tile.querySelector('.ter-display-panel')?.remove();
        setClass(tile,'ter-display',false);
        displayCache.delete(tile);
        continue;
      }
      const icons = [...block.querySelectorAll('.iconsbonuses > span.bonus-attachment-icons[title]')];
      const rarity = getRarity(tile);
      const statValue = node => node?.querySelector('.label-value')?.textContent.trim() || '';
      const signature = JSON.stringify([name,rarity,statValue(damage),statValue(accuracy),statValue(defence),icons.map(i=>{const b=parseBonus(i);return b?[b.key,b.value,b.unit,b.description]:null;})]);
      const old = displayCache.get(tile);
      if (old?.signature === signature && old.panel.isConnected && old.panel.parentElement === block.parentElement) {
        if (old.panel.previousElementSibling !== block) block.insertAdjacentElement('afterend',old.panel);
        old.block = block;
        continue;
      }
      tile.querySelector('.ter-display-panel')?.remove();
      const panel = document.createElement('div');
      panel.className = 'ter-display-panel';
      const line = document.createElement('div');
      line.className = 'ter-display-stats';
      const clone = (node,label) => {
        if (!node) return null;
        const cell = document.createElement('span');
        const value = document.createElement('span');
        value.className = 'label-value';
        value.textContent = node.querySelector('.label-value')?.textContent || node.textContent;
        cell.setAttribute('aria-label',label);
        cell.append(value);
        line.append(cell);
        return cell;
      };
      const isArmour = Boolean(defence);
      processStats({isArmour,damage:clone(damage,'Damage'),accuracy:clone(accuracy,'Accuracy'),defence:clone(defence,'Defence'),statRanges:(isArmour?armourDB:weaponDB)[normalize(name)]});
      panel.append(line);
      const bonuses = icons.map(parseBonus).filter(Boolean);
      const ranges = isArmour ? bonuses.map(b=>getArmourRange(name,b)) : resolveWeaponRanges(bonuses,rarity);
      bonuses.forEach((b,i)=>panel.append(renderBonusCard(b,ranges[i])));
      if (bonuses.length === 1 && tile.parentElement.querySelector('.ter-display-panel[data-bonus-count="2"]')) panel.classList.add('ter-reserve-bonus');
      panel.dataset.bonusCount = String(bonuses.length);
      // Display Case uses native tooltips, avoiding floating DOM feedback.
      for (const el of panel.querySelectorAll('.ter-stat,.ter-bonus-card')) {
        const replacement = el.cloneNode(true);
        replacement.title = el.getAttribute('aria-label') || el.title || el.textContent;
        el.replaceWith(replacement);
      }
      block.insertAdjacentElement('afterend',panel);
      setClass(tile,'ter-display',true);
      displayCache.set(tile,{signature,block,panel});
    }
    for (const list of document.querySelectorAll('ul.display-cabinet')) {
      const rows = new Map();
      for (const tile of list.children) {
        if (!tile.matches('li')) continue;
        const top = tile.offsetTop;
        if (!rows.has(top)) rows.set(top,[]);
        rows.get(top).push(tile);
      }
      for (const tiles of rows.values()) {
        const panels = tiles.map(t=>t.querySelector('.ter-display-panel')).filter(Boolean);
        const max = Math.max(0,...panels.map(p=>Number(p.dataset.bonusCount)||0));
        for (const p of panels) {
          setClass(p,'ter-reserve-bonus',max===2 && Number(p.dataset.bonusCount)===1);
        }
      }
    }
  }

  function update() {
    updateDisplayCases();

    for (const list of document.querySelectorAll(
      'ul.itemsList'
    )) {

      const tiles = [...list.children].filter(
        el => el.matches('li[data-category]')
      );

      const categories = new Set(
        tiles.map(tile => tile.dataset.category)
      );

      const mixed = categories.size > 1;

      const rows = tiles.map(inspectRow).filter(Boolean);

      configureLayout(rows,mixed);

      for (const row of rows) {

        processStats(row);

        if (row.validGrid) {
          processBonuses(row);
        }
      }
    }
  }

  // ==========================================
  // SINGLE MUTATION OBSERVER
  // ==========================================

  let pending = false;

  const observerOptions = {
    childList:true,
    subtree:true,
    characterData:true,
    attributes:true,
    attributeFilter:['class','title','data-category','data-bonusid']
  };

  function runUpdate() {
    observer.disconnect();
    try {
      update();
    } finally {
      observer.observe(document.body,observerOptions);
    }
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      runUpdate();
    });
  }

  const observer = new MutationObserver(records => {
    const isTooltip = node => {
      const el = node.nodeType === 1 ? node : node.parentElement;
      return Boolean(el?.closest('.ter-floating-tooltip'));
    };
    const relevant = records.some(record => {
      if (isTooltip(record.target)) return false;
      if (record.type !== 'childList') return true;
      return [...record.addedNodes,...record.removedNodes].some(node => !isTooltip(node));
    });
    if (relevant) schedule();
  });
  runUpdate();

  console.info(
    '[Torn Equipment Roll Ranges] v2.0.0-rc.5 loaded.\n' +
    Object.keys(weapons).length + ' weapon stat entries\n' +
    Object.keys(armour).length + ' armour stat entries\n' +
    Object.keys(weaponBonuses).length + ' weapon bonus entries\n' +
    Object.keys(armourBonuses).length + ' armour bonus entries'
  );

})();