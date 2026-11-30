import * as THREE from 'three';
import { LANDMARKS, DISTRICTS } from './world.js';

/**
 * GTA-Style Original Dhaka Campaign & Open-World Side Mission System
 * - 18 Connected Main Story Missions across 5 Chapters with Original Characters & Dialogue
 * - 20 Diverse Side Missions (Passenger, Delivery, Racing, Time Trial, Parking, Rescue,
 *   Street Photography, Landmarks, Markets, Traffic, Exploration, Collection & Driving Skill)
 * - Live 3D Waypoint Beacons, Chase Target AI Vehicle, Rescue/Passenger NPCs, Timers,
 *   Damage/Collision Limits, Unlock Progression, Failure/Restart & BDT (৳) Rewards.
 */

export const MAIN_STORY_MISSIONS = [
  // ================= CHAPTER 1 — A NEW BEGINNING =================
  {
    id: 'story_01',
    chapter: 'Chapter 1: A New Beginning',
    title: '1. Welcome to Dhaka',
    giver: 'Rafiq Bhai',
    description: 'Get your bearings in the University District. Walk to Shaheed Minar and meet Rafiq Bhai near TSC.',
    startPos: { x: -35, z: 318 },
    reward: 350,
    introDialogue: 'Welcome to Dhaka, Tariq! Stretch your legs—visit Shaheed Minar first, then meet me over by Dhaka University TSC.',
    completeDialogue: 'Good, you know your way around campus. Next, we get you wheels.',
    steps: [
      { type: 'reach', x: -35, z: 355, radius: 14, label: 'Visit Central Shaheed Minar (শহীদ মিনার)' },
      { type: 'reach', x: -35, z: 295, radius: 14, label: 'Meet Rafiq Bhai near Dhaka University TSC' }
    ]
  },
  {
    id: 'story_02',
    chapter: 'Chapter 1: A New Beginning',
    title: '2. First Ride',
    giver: 'Rafiq Bhai',
    description: 'Hop onto a Dhaka Rickshaw and pedal west to New Market to pick up supplies.',
    startPos: { x: -35, z: 295 },
    reward: 450,
    spawnVehicle: { type: 'cycle_rickshaw', x: -22, z: 302, yaw: -Math.PI / 2 },
    introDialogue: 'Nothing beats learning Dhaka streets on a rickshaw! Grab the rickshaw nearby and ride to New Market.',
    completeDialogue: 'You handle a rickshaw like a local! Keep the fare.',
    steps: [
      { type: 'enter_vehicle', allowedTypes: ['cycle_rickshaw', 'motor_rickshaw'], label: 'Press [E] to board a Dhaka Rickshaw' },
      { type: 'reach', x: -300, z: 330, radius: 18, requireVehicle: ['cycle_rickshaw', 'motor_rickshaw'], label: 'Drive the Rickshaw to New Market' }
    ]
  },
  {
    id: 'story_03',
    chapter: 'Chapter 1: A New Beginning',
    title: '3. City Introduction',
    giver: 'Anika Apu',
    description: 'Meet courier coordinator Anika at New Market, then tour Ramna Park and Curzon Hall.',
    startPos: { x: -300, z: 330 },
    reward: 600,
    introDialogue: 'Rafiq told me about you. I run Dhaka Swift Logistics. Swing past Ramna Park and Curzon Hall so you learn our central shortcuts.',
    completeDialogue: 'Great timing! From here on, real paying jobs across Dhaka are yours.',
    steps: [
      { type: 'reach', x: 15, z: 145, radius: 22, label: 'Visit Ramna Park (রমনা পার্ক)' },
      { type: 'reach', x: 115, z: 340, radius: 20, label: 'Inspect Curzon Hall heritage avenue' }
    ]
  },

  // ================= CHAPTER 2 — THE CITY =================
  {
    id: 'story_04',
    chapter: 'Chapter 2: The City',
    title: '4. The Delivery Job',
    giver: 'Anika Apu',
    description: 'Pick up a wholesale parcel at Karwan Bazar and deliver it safely to Gulshan Circle.',
    startPos: { x: 115, z: 340 },
    reward: 850,
    spawnVehicle: { type: 'delivery_van', x: 100, z: 315, yaw: Math.PI },
    introDialogue: 'Grab the delivery van! Collect a fresh textile parcel from Karwan Bazar and run it up to Gulshan Circle.',
    completeDialogue: 'Client is thrilled with the speed. More districts are opening up for us.',
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Get into a vehicle (Delivery Van parked nearby)' },
      { type: 'reach', x: 0, z: -140, radius: 20, requireAnyVehicle: true, label: 'Collect parcel at Karwan Bazar' },
      { type: 'reach', x: 560, z: -600, radius: 24, requireAnyVehicle: true, label: 'Deliver parcel to Gulshan Circle' }
    ]
  },
  {
    id: 'story_05',
    chapter: 'Chapter 2: The City',
    title: '5. Old Dhaka Route',
    giver: 'Kamal Chacha',
    description: 'Navigate Old Dhaka heritage lanes from Star Mosque to Lalbagh Fort and Dhakeshwari Temple.',
    startPos: { x: -300, z: 600 },
    reward: 950,
    spawnVehicle: { type: 'cng', x: -288, z: 590, yaw: Math.PI },
    introDialogue: 'Big cars struggle in Puran Dhaka—take my green CNG! Deliver spice ledgers to Star Mosque, Lalbagh Fort, and Dhakeshwari.',
    completeDialogue: 'Old Dhaka respects a driver who knows every turn. Well done, beta!',
    steps: [
      { type: 'enter_vehicle', allowedTypes: ['cng', 'easy_bike', 'cycle_rickshaw', 'motor_rickshaw', 'motorcycle'], label: 'Board the CNG Auto-Rickshaw or compact vehicle' },
      { type: 'reach', x: -320, z: 668, radius: 18, label: 'Stop by Star Mosque (তারা মসজিদ)' },
      { type: 'reach', x: -720, z: 585, radius: 22, label: 'Reach Lalbagh Fort South Gate' },
      { type: 'reach', x: -515, z: 445, radius: 20, label: 'Drop off ledger near Dhakeshwari Temple' }
    ]
  },
  {
    id: 'story_06',
    chapter: 'Chapter 2: The City',
    title: '6. The Missing Package',
    giver: 'Anika Apu',
    description: 'Track down a misplaced courier crate by checking clues in Dhanmondi, Mohammadpur, and Farmgate, then return it to Motijheel.',
    startPos: { x: -300, z: 90 },
    reward: 1100,
    introDialogue: 'One of our drivers dropped a crate somewhere between Dhanmondi and Farmgate. Check all three stops and bring it to Motijheel!',
    completeDialogue: 'You saved our biggest corporate contract! Here is your cut.',
    steps: [
      { type: 'reach', x: -300, z: 32, radius: 18, label: 'Clue 1: Check Dhanmondi Street Corner' },
      { type: 'reach', x: -900, z: 0, radius: 22, label: 'Clue 2: Ask dispatchers in Mohammadpur' },
      { type: 'reach', x: -300, z: -295, radius: 22, label: 'Clue 3: Recover crate at Farmgate junction' },
      { type: 'reach', x: 565, z: 335, radius: 24, label: 'Deliver recovered crate to Motijheel' }
    ]
  },
  {
    id: 'story_07',
    chapter: 'Chapter 2: The City',
    title: '7. A Busy Evening',
    giver: 'Rafiq Bhai',
    description: 'Rush across Dhaka during evening peak hour from Farmgate through Motijheel to Banani before the timer runs out.',
    startPos: { x: -300, z: -295 },
    reward: 1250,
    setTimeOfDay: 17.5,
    timeLimit: 135,
    spawnVehicle: { type: 'sedan', x: -286, z: -285, yaw: Math.PI / 2 },
    introDialogue: 'Evening traffic is building fast! Beat the clock from Farmgate to Motijheel and finish in Banani before offices lock up.',
    completeDialogue: 'Right under the wire! Even Dhaka rush hour cannot slow you down.',
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Enter a fast vehicle' },
      { type: 'reach', x: 600, z: 340, radius: 24, requireAnyVehicle: true, label: 'Pass Shapla Chattar, Motijheel' },
      { type: 'reach', x: 0, z: -580, radius: 24, requireAnyVehicle: true, label: 'Reach Banani commercial avenue before time runs out' }
    ]
  },

  // ================= CHAPTER 3 — CITY CHALLENGES =================
  {
    id: 'story_08',
    chapter: 'Chapter 3: City Challenges',
    title: '8. Traffic Escape',
    giver: 'Anika Apu',
    description: 'Transport fragile studio equipment from Farmgate to Gulshan without exceeding 4 vehicle collisions.',
    startPos: { x: -300, z: -295 },
    reward: 1400,
    maxCollisions: 4,
    timeLimit: 140,
    spawnVehicle: { type: 'suv', x: -288, z: -280, yaw: Math.PI / 2 },
    introDialogue: 'This camera gear is fragile—keep your driving clean! Fewer than 5 collisions all the way to Gulshan.',
    completeDialogue: 'Not a single lens cracked. Precision driving at its finest!',
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Board the SUV for clean transport' },
      { type: 'reach', x: 0, z: -300, radius: 22, requireAnyVehicle: true, label: 'Clear Karwan Bazar cleanly' },
      { type: 'reach', x: 300, z: -110, radius: 24, requireAnyVehicle: true, label: 'Cross Hatirjheel Arch Bridge' },
      { type: 'reach', x: 600, z: -560, radius: 24, requireAnyVehicle: true, label: 'Arrive safely at Gulshan Hub' }
    ]
  },
  {
    id: 'story_09',
    chapter: 'Chapter 3: City Challenges',
    title: '9. The Chase',
    giver: 'Inspector Hasan',
    description: 'Tail a suspicious courier sedan through Banani, Gulshan, and Hatirjheel without losing sight of it.',
    startPos: { x: 0, z: -580 },
    reward: 1650,
    timeLimit: 165,
    spawnVehicle: { type: 'police_car', x: 14, z: -575, yaw: Math.PI / 2 },
    introDialogue: 'A rogue broker fled with stolen shipping manifests! Stay close behind the black sedan until it stops at its hideout.',
    completeDialogue: 'We tracked them straight to the warehouse! Outstanding pursuit work.',
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Get into a pursuit vehicle' },
      {
        type: 'chase',
        targetType: 'luxury_sedan',
        targetColor: 0x111827,
        targetSpeed: 18.5,
        maxDistance: 155,
        loseTime: 10,
        startPos: { x: 45, z: -600 },
        waypoints: [
          { x: 600, z: -600 },
          { x: 600, z: -300 },
          { x: 300, z: -300 },
          { x: 300, z: 0 },
          { x: 300, z: 300 },
          { x: 600, z: 300 }
        ],
        label: 'Tail the suspect sedan across Gulshan & Hatirjheel (stay within 155m)'
      }
    ]
  },
  {
    id: 'story_10',
    chapter: 'Chapter 3: City Challenges',
    title: '10. Emergency Rescue',
    giver: 'Dr. Farhana',
    description: 'Rush an ambulance to Lalbagh, pick up an injured merchant, and bring him to Dhaka Medical / University District.',
    startPos: { x: -95, z: 185 },
    reward: 1750,
    timeLimit: 145,
    spawnVehicle: { type: 'ambulance', x: -12, z: 195, yaw: Math.PI },
    introDialogue: 'An elderly craftsman collapsed near Lalbagh Fort! Take the ambulance, pick him up, and rush him back to University Medical!',
    completeDialogue: 'He is stable thanks to your fast response! Dhaka owes you one.',
    steps: [
      { type: 'enter_vehicle', allowedTypes: ['ambulance', 'rescue_vehicle', 'suv', 'sedan'], label: 'Board the Dhaka Medical Ambulance' },
      { type: 'pickup_npc', x: -600, z: 585, radius: 18, npcName: 'Injured Craftsman', label: 'Reach Lalbagh and pick up the patient' },
      { type: 'dropoff_npc', x: -95, z: 185, radius: 22, label: 'Transport patient safely to University Medical' }
    ]
  },
  {
    id: 'story_11',
    chapter: 'Chapter 3: City Challenges',
    title: '11. The Market Job',
    giver: 'Kamal Chacha',
    description: 'Collect festival supplies from Karwan Bazar, New Market, and Old Dhaka before evening.',
    startPos: { x: 0, z: -140 },
    reward: 1550,
    introDialogue: 'Pohela Boishakh preparations are underway! Gather crafts and spices from Karwan Bazar, New Market, and Old Dhaka.',
    completeDialogue: 'Everything is packed and ready for the city celebration!',
    steps: [
      { type: 'reach', x: 0, z: -140, radius: 20, label: 'Collect produce at Karwan Bazar' },
      { type: 'reach', x: -338, z: 332, radius: 20, label: 'Collect fabrics at New Market' },
      { type: 'reach', x: -245, z: 612, radius: 20, label: 'Collect sweets & spices in Old Dhaka' },
      { type: 'reach', x: 45, z: 145, radius: 24, label: 'Deliver festival crates to Ramna Batamul' }
    ]
  },

  // ================= CHAPTER 4 — ACROSS DHAKA =================
  {
    id: 'story_12',
    chapter: 'Chapter 4: Across Dhaka',
    title: '12. Riverfront Assignment',
    giver: 'Captain Alam',
    description: 'Head to Sadarghat River Terminal, pick up launch freight, and cross the Buriganga Bridge to the Industrial Zone.',
    startPos: { x: 55, z: 795 },
    reward: 1900,
    spawnVehicle: { type: 'pickup', x: 18, z: 780, yaw: Math.PI / 2 },
    introDialogue: 'The Barishal launch just docked at Sadarghat! Load the crates from the pier and haul them across Buriganga Bridge to the south warehouses.',
    completeDialogue: 'Smooth riverfront handoff. The Buriganga trade never sleeps!',
    steps: [
      { type: 'reach', x: 55, z: 795, radius: 22, label: 'Inspect freight at Sadarghat Launch Terminal' },
      { type: 'reach', x: -220, z: 808, radius: 22, label: 'Collect customs stamp near Ahsan Manzil' },
      { type: 'reach', x: 0, z: 940, radius: 24, requireAnyVehicle: true, label: 'Cross the Buriganga Arch Bridge southward' },
      { type: 'reach', x: 0, z: 1085, radius: 26, requireAnyVehicle: true, label: 'Deliver freight to South Industrial Warehouse' }
    ]
  },
  {
    id: 'story_13',
    chapter: 'Chapter 4: Across Dhaka',
    title: '13. The Long Route',
    giver: 'Anika Apu',
    description: 'Drive an Intercity AC Coach all the way from Uttara through Gulshan and Motijheel down to Sadarghat.',
    startPos: { x: 0, z: -900 },
    reward: 2200,
    timeLimit: 210,
    spawnVehicle: { type: 'intercity_coach', x: 14, z: -885, yaw: 0 },
    introDialogue: 'Our north-to-south express driver is sick. Take this Intercity Coach from Uttara all the way down to Sadarghat!',
    completeDialogue: 'Every single passenger arrived smiling. That was a real cross-city haul!',
    steps: [
      { type: 'enter_vehicle', allowedTypes: ['intercity_coach', 'city_bus', 'double_decker'], label: 'Board the Intercity AC Coach' },
      { type: 'reach', x: 600, z: -560, radius: 26, requireVehicle: ['intercity_coach', 'city_bus', 'double_decker'], label: 'Stop 1: Gulshan Avenue' },
      { type: 'reach', x: 600, z: 340, radius: 26, requireVehicle: ['intercity_coach', 'city_bus', 'double_decker'], label: 'Stop 2: Motijheel Commercial Hub' },
      { type: 'reach', x: 55, z: 795, radius: 28, requireVehicle: ['intercity_coach', 'city_bus', 'double_decker'], label: 'Final Stop: Sadarghat River Terminal' }
    ]
  },
  {
    id: 'story_14',
    chapter: 'Chapter 4: Across Dhaka',
    title: '14. Night Mission',
    giver: 'Inspector Hasan',
    description: 'Patrol illuminated night-time Dhaka checkpoints at Hatirjheel, National Parliament, and Curzon Hall.',
    startPos: { x: 300, z: -265 },
    reward: 2350,
    setTimeOfDay: 21.5,
    timeLimit: 180,
    spawnVehicle: { type: 'security_patrol', x: 314, z: -260, yaw: 0 },
    introDialogue: 'Dhaka glows after dark, but smugglers love the shadows. Sweep Hatirjheel, Parliament Plaza, and Curzon Hall tonight.',
    completeDialogue: 'All three sectors secure! Night patrol complete.',
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Enter the City Security Patrol SUV' },
      { type: 'reach', x: 300, z: -110, radius: 24, requireAnyVehicle: true, label: 'Sweep Hatirjheel Illuminated Bridge' },
      { type: 'reach', x: -375, z: -185, radius: 26, requireAnyVehicle: true, label: 'Inspect National Parliament Plaza' },
      { type: 'reach', x: 115, z: 340, radius: 24, requireAnyVehicle: true, label: 'Complete night check at Curzon Hall' }
    ]
  },
  {
    id: 'story_15',
    chapter: 'Chapter 4: Across Dhaka',
    title: '15. The Final Delivery',
    giver: 'Anika Apu',
    description: 'Complete a timed 4-district high-value shipment from Bashundhara to the Industrial Port while keeping vehicle condition above 55%.',
    startPos: { x: 600, z: -900 },
    reward: 2700,
    timeLimit: 225,
    minVehicleHpPct: 0.55,
    spawnVehicle: { type: 'cargo_truck', x: 614, z: -885, yaw: 0 },
    introDialogue: 'This is the biggest logistics run in the city. Keep the truck above 55% condition across Bashundhara, Banani, Motijheel, and the Industrial Port!',
    completeDialogue: 'Flawless run! Our company is now the top carrier in Dhaka.',
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Board the Cargo Truck at Bashundhara' },
      { type: 'reach', x: 0, z: -580, radius: 26, requireAnyVehicle: true, label: 'Checkpoint 1: Banani Depot' },
      { type: 'reach', x: 600, z: 340, radius: 26, requireAnyVehicle: true, label: 'Checkpoint 2: Motijheel Vault' },
      { type: 'reach', x: 600, z: 940, radius: 26, requireAnyVehicle: true, label: 'Cross East Buriganga Bridge' },
      { type: 'reach', x: 600, z: 1085, radius: 28, requireAnyVehicle: true, label: 'Unload at East Industrial Warehouse' }
    ]
  },

  // ================= CHAPTER 5 — CITY LEGEND =================
  {
    id: 'story_16',
    chapter: 'Chapter 5: City Legend',
    title: '16. The Syndicate Interceptor',
    giver: 'Inspector Hasan',
    description: 'Intercept the getaway sports car of the Dhaka smuggling ring in a high-speed pursuit from Motijheel to Uttara.',
    startPos: { x: 600, z: 300 },
    reward: 3200,
    timeLimit: 185,
    spawnVehicle: { type: 'sports_car', x: 614, z: 290, yaw: Math.PI },
    introDialogue: 'The ring leader just bolted north in a yellow hypercar! Take this Bengal GT and stay on his tail until our roadblock boxes him in!',
    completeDialogue: 'We got him! The entire smuggling operation just collapsed.',
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Board the Bengal GT Sports Car' },
      {
        type: 'chase',
        targetType: 'supercar',
        targetColor: 0xf59e0b,
        targetSpeed: 24.5,
        maxDistance: 175,
        loseTime: 10,
        startPos: { x: 600, z: 220 },
        waypoints: [
          { x: 600, z: -300 },
          { x: 600, z: -600 },
          { x: 300, z: -600 },
          { x: 0, z: -600 },
          { x: 0, z: -900 },
          { x: -300, z: -900 }
        ],
        label: 'Pursue the getaway supercar northbound to Uttara (stay within 175m)'
      }
    ]
  },
  {
    id: 'story_17',
    chapter: 'Chapter 5: City Legend',
    title: '17. Dhaka Grand Prix',
    giver: 'Zahir (Street Racer)',
    description: 'Prove your driving mastery in the North Dhaka Invitational Circuit across Gulshan, Bashundhara, Uttara, and Mirpur.',
    startPos: { x: 600, z: -600 },
    reward: 3800,
    timeLimit: 175,
    spawnVehicle: { type: 'supercar', x: 586, z: -585, yaw: Math.PI },
    introDialogue: 'Every driver in Dhaka talks about your name. Beat my 175-second North Dhaka Grand Prix circuit and the crown is yours!',
    completeDialogue: 'Unbelievable pace! You are officially the fastest driver in Bangladesh!',
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Enter the Padma Hyper V10 Supercar' },
      { type: 'reach', x: 600, z: -900, radius: 28, requireAnyVehicle: true, label: 'Gate 1: Bashundhara Boulevard' },
      { type: 'reach', x: 0, z: -900, radius: 28, requireAnyVehicle: true, label: 'Gate 2: Uttara Sector Avenue' },
      { type: 'reach', x: -600, z: -900, radius: 28, requireAnyVehicle: true, label: 'Gate 3: Mirpur North Turn' },
      { type: 'reach', x: -600, z: -600, radius: 28, requireAnyVehicle: true, label: 'Gate 4: Mirpur 10 Straight' },
      { type: 'reach', x: 0, z: -600, radius: 28, requireAnyVehicle: true, label: 'Gate 5: Banani Overpass' },
      { type: 'reach', x: 600, z: -600, radius: 28, requireAnyVehicle: true, label: 'Finish Line: Gulshan Circle' }
    ]
  },
  {
    id: 'story_18',
    chapter: 'Chapter 5: City Legend',
    title: '18. Pride of Dhaka (Finale)',
    giver: 'Rafiq Bhai & Anika',
    description: 'Escort the Cultural Envoy from National Parliament to Sadarghat and return to Central Shaheed Minar for the city tribute.',
    startPos: { x: -375, z: -185 },
    reward: 5000,
    timeLimit: 240,
    maxCollisions: 6,
    spawnVehicle: { type: 'luxury_sports', x: -360, z: -185, yaw: 0 },
    introDialogue: 'This is the big one, Tariq! Pick up the Cultural Envoy at National Parliament, escort her safely to Sadarghat, and finish at Shaheed Minar!',
    completeDialogue: 'From a single rickshaw ride to legend of all 18 districts—Dhaka is yours forever! Enjoy free roam and every side challenge.',
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Enter the Royal Bengal Grand Tourer' },
      { type: 'pickup_npc', x: -375, z: -185, radius: 20, npcName: 'Cultural Envoy', label: 'Pick up the Cultural Envoy at Parliament Plaza' },
      { type: 'reach', x: 300, z: -110, radius: 26, requireAnyVehicle: true, label: 'Parade Route: Cross Hatirjheel Arch Bridge' },
      { type: 'reach', x: 55, z: 795, radius: 26, requireAnyVehicle: true, label: 'Salute the Riverfront at Sadarghat Terminal' },
      { type: 'dropoff_npc', x: -35, z: 355, radius: 24, label: 'Grand Finale: Arrive at Central Shaheed Minar' }
    ]
  }
];

export const SIDE_MISSIONS = [
  {
    id: 'side_01',
    category: 'Passenger Service',
    title: 'Rickshaw Passenger Service',
    description: 'Pick up 2 passengers in a Dhaka Rickshaw and drop them at their destinations.',
    startPos: { x: -22, z: 318 },
    reward: 650,
    spawnVehicle: { type: 'cycle_rickshaw', x: -18, z: 325, yaw: 0 },
    steps: [
      { type: 'enter_vehicle', allowedTypes: ['cycle_rickshaw', 'motor_rickshaw'], label: 'Board a Rickshaw' },
      { type: 'pickup_npc', x: -35, z: 295, radius: 18, npcName: 'DU Student', label: 'Pick up student at TSC' },
      { type: 'dropoff_npc', x: -300, z: 330, radius: 20, label: 'Drop student at New Market' },
      { type: 'pickup_npc', x: -300, z: 310, radius: 18, npcName: 'Shopper', label: 'Pick up shopper outside New Market' },
      { type: 'dropoff_npc', x: -95, z: 185, radius: 20, label: 'Drop shopper at National Museum' }
    ]
  },
  {
    id: 'side_02',
    category: 'Passenger Service',
    title: 'CNG Passenger Service',
    description: 'Run a busy CNG fare from Dhanmondi to Farmgate and Banani.',
    startPos: { x: -300, z: 90 },
    reward: 850,
    timeLimit: 155,
    spawnVehicle: { type: 'cng', x: -288, z: 95, yaw: Math.PI },
    steps: [
      { type: 'enter_vehicle', allowedTypes: ['cng', 'easy_bike'], label: 'Board a CNG Auto-Rickshaw' },
      { type: 'pickup_npc', x: -300, z: 32, radius: 18, npcName: 'Office Commuter', label: 'Pick up commuter in Dhanmondi' },
      { type: 'dropoff_npc', x: -300, z: -295, radius: 22, label: 'Drop passenger at Farmgate' },
      { type: 'pickup_npc', x: -285, z: -295, radius: 18, npcName: 'Banani Executive', label: 'Pick up second fare at Farmgate' },
      { type: 'dropoff_npc', x: 0, z: -580, radius: 24, label: 'Drop passenger in Banani' }
    ]
  },
  {
    id: 'side_03',
    category: 'Delivery',
    title: 'Old Dhaka Biryani Food Delivery',
    description: 'Deliver steaming hot Kacchi Biryani from Old Dhaka to Dhanmondi and Gulshan before it cools.',
    startPos: { x: -245, z: 612 },
    reward: 950,
    timeLimit: 150,
    spawnVehicle: { type: 'motorcycle', x: -255, z: 605, yaw: Math.PI },
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Mount delivery motorcycle or vehicle' },
      { type: 'reach', x: -245, z: 612, radius: 18, label: 'Pick up hot biryani order in Old Dhaka' },
      { type: 'reach', x: -300, z: 90, radius: 22, label: 'Deliver Order #1 in Dhanmondi' },
      { type: 'reach', x: 562, z: -565, radius: 24, label: 'Deliver Order #2 in Gulshan' }
    ]
  },
  {
    id: 'side_04',
    category: 'Delivery',
    title: 'Express Package Delivery',
    description: 'Haul commercial parcels from the South Industrial Warehouse to Motijheel and Uttara.',
    startPos: { x: 0, z: 1085 },
    reward: 1200,
    timeLimit: 190,
    spawnVehicle: { type: 'delivery_van', x: 14, z: 1080, yaw: Math.PI },
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Board the Delivery Van' },
      { type: 'reach', x: 0, z: 940, radius: 24, requireAnyVehicle: true, label: 'Cross Central Buriganga Bridge northward' },
      { type: 'reach', x: 600, z: 340, radius: 24, requireAnyVehicle: true, label: 'Drop parcels at Motijheel' },
      { type: 'reach', x: -265, z: -870, radius: 26, requireAnyVehicle: true, label: 'Final drop at Uttara Sector 7' }
    ]
  },
  {
    id: 'side_05',
    category: 'Passenger Service',
    title: 'Dhaka Taxi Driver',
    description: 'Drive a private sedan picking up and dropping off 3 VIP passengers across central Dhaka.',
    startPos: { x: 0, z: 0 },
    reward: 1150,
    timeLimit: 195,
    spawnVehicle: { type: 'sedan', x: 12, z: 12, yaw: 0 },
    steps: [
      { type: 'enter_vehicle', allowedTypes: ['sedan', 'hatchback', 'luxury_sedan', 'suv', 'electric_car', 'tesla_ev'], label: 'Enter a Taxi / Car' },
      { type: 'pickup_npc', x: 0, z: -140, radius: 20, npcName: 'Journalist', label: 'Pick up journalist at Karwan Bazar' },
      { type: 'dropoff_npc', x: -375, z: -185, radius: 24, label: 'Drop at National Parliament' },
      { type: 'pickup_npc', x: -350, z: -185, radius: 20, npcName: 'Professor', label: 'Pick up professor near Parliament' },
      { type: 'dropoff_npc', x: 115, z: 340, radius: 22, label: 'Drop professor at Curzon Hall' }
    ]
  },
  {
    id: 'side_06',
    category: 'Public Transport',
    title: 'BRTC Bus Route Challenge',
    description: 'Operate a BRTC Double-Decker Bus along the iconic Mirpur–Farmgate–Shahbagh–Motijheel route.',
    startPos: { x: -600, z: -600 },
    reward: 1350,
    timeLimit: 195,
    spawnVehicle: { type: 'double_decker', x: -586, z: -585, yaw: 0 },
    steps: [
      { type: 'enter_vehicle', allowedTypes: ['double_decker', 'city_bus', 'minibus', 'school_bus', 'intercity_coach'], label: 'Board the BRTC Double-Decker Bus' },
      { type: 'reach', x: -300, z: -295, radius: 26, requireVehicle: ['double_decker', 'city_bus', 'minibus', 'school_bus', 'intercity_coach'], label: 'Bus Stop 1: Farmgate' },
      { type: 'reach', x: -95, z: 185, radius: 26, requireVehicle: ['double_decker', 'city_bus', 'minibus', 'school_bus', 'intercity_coach'], label: 'Bus Stop 2: Shahbagh / National Museum' },
      { type: 'reach', x: 300, z: 300, radius: 26, requireVehicle: ['double_decker', 'city_bus', 'minibus', 'school_bus', 'intercity_coach'], label: 'Bus Stop 3: Gulistan Junction' },
      { type: 'reach', x: 600, z: 340, radius: 26, requireVehicle: ['double_decker', 'city_bus', 'minibus', 'school_bus', 'intercity_coach'], label: 'Terminus: Shapla Chattar, Motijheel' }
    ]
  },
  {
    id: 'side_07',
    category: 'Racing',
    title: 'Hatirjheel Motorcycle Race',
    description: 'Blast through 5 high-speed checkpoints around Hatirjheel and Gulshan on a Superbike.',
    startPos: { x: 300, z: -265 },
    reward: 1500,
    timeLimit: 110,
    spawnVehicle: { type: 'racing_moto', x: 312, z: -260, yaw: 0 },
    steps: [
      { type: 'enter_vehicle', allowedTypes: ['racing_moto', 'motorcycle', 'dirt_bike', 'police_moto'], label: 'Mount the Apex 1000R Superbike' },
      { type: 'reach', x: 300, z: -110, radius: 24, requireAnyVehicle: true, label: 'CP 1: Hatirjheel Arch Bridge' },
      { type: 'reach', x: 300, z: 45, radius: 24, requireAnyVehicle: true, label: 'CP 2: Hatirjheel South Exit' },
      { type: 'reach', x: 600, z: 0, radius: 26, requireAnyVehicle: true, label: 'CP 3: Badda / East Lake Road' },
      { type: 'reach', x: 600, z: -300, radius: 26, requireAnyVehicle: true, label: 'CP 4: Gulshan South Link' },
      { type: 'reach', x: 300, z: -300, radius: 26, requireAnyVehicle: true, label: 'Finish: Hatirjheel North Plaza' }
    ]
  },
  {
    id: 'side_08',
    category: 'Racing',
    title: 'North Dhaka Car Race',
    description: 'Tear through Banani, Gulshan, Bashundhara, and Uttara in a high-speed checkpoint car race.',
    startPos: { x: 0, z: -600 },
    reward: 1650,
    timeLimit: 120,
    spawnVehicle: { type: 'sports_car', x: 14, z: -585, yaw: Math.PI / 2 },
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Board the Sports Car' },
      { type: 'reach', x: 600, z: -600, radius: 28, requireAnyVehicle: true, label: 'CP 1: Gulshan Circle' },
      { type: 'reach', x: 900, z: -600, radius: 28, requireAnyVehicle: true, label: 'CP 2: Gulshan East' },
      { type: 'reach', x: 900, z: -900, radius: 28, requireAnyVehicle: true, label: 'CP 3: Bashundhara Outer Ring' },
      { type: 'reach', x: 300, z: -900, radius: 28, requireAnyVehicle: true, label: 'CP 4: Airport Road Connector' },
      { type: 'reach', x: 0, z: -600, radius: 28, requireAnyVehicle: true, label: 'Finish Line: Banani Bridge' }
    ]
  },
  {
    id: 'side_09',
    category: 'Racing',
    title: 'Expressway Time Trial',
    description: 'Beat the 65-second clock sprinting north along the central flyover from Karwan Bazar to Uttara.',
    startPos: { x: 0, z: -150 },
    reward: 1300,
    timeLimit: 65,
    spawnVehicle: { type: 'tesla_ev', x: 10, z: -145, yaw: Math.PI },
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Enter the Electric Fastback' },
      { type: 'reach', x: 0, z: -450, radius: 24, requireAnyVehicle: true, label: 'Climb the Central Elevated Flyover' },
      { type: 'reach', x: 0, z: -740, radius: 24, requireAnyVehicle: true, label: 'Exit Flyover at Banani North' },
      { type: 'reach', x: 0, z: -1050, radius: 26, requireAnyVehicle: true, label: 'Finish: Uttara North Gate' }
    ]
  },
  {
    id: 'side_10',
    category: 'Skill',
    title: 'Dhaka Parking Challenge',
    description: 'Pull into 3 designated parking spots and come to a complete stop (under 3 km/h) inside each bay.',
    startPos: { x: -300, z: 300 },
    reward: 800,
    spawnVehicle: { type: 'hatchback', x: -288, z: 308, yaw: 0 },
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Board the Urban Hatchback' },
      { type: 'park', x: -332, z: 345, radius: 10, label: 'Bay 1: Park smoothly near New Market (stop < 3 km/h)' },
      { type: 'park', x: -35, z: 295, radius: 10, label: 'Bay 2: Park smoothly at Dhaka University TSC' },
      { type: 'park', x: 15, z: 145, radius: 10, label: 'Bay 3: Park smoothly by Ramna Park' }
    ]
  },
  {
    id: 'side_11',
    category: 'Rescue',
    title: 'Emergency Passenger Transport',
    description: 'Race from Mirpur 10 to pick up an urgent medical patient and reach University Medical in time.',
    startPos: { x: -900, z: -600 },
    reward: 1400,
    timeLimit: 125,
    spawnVehicle: { type: 'rescue_vehicle', x: -886, z: -585, yaw: 0 },
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Enter the Rapid Rescue Van' },
      { type: 'pickup_npc', x: -870, z: -565, radius: 18, npcName: 'Urgent Patient', label: 'Pick up patient in Mirpur 10' },
      { type: 'dropoff_npc', x: -95, z: 185, radius: 24, label: 'Rush patient to University Medical' }
    ]
  },
  {
    id: 'side_12',
    category: 'Exploration',
    title: 'Dhaka Street Photography',
    description: 'Travel to 3 iconic landmarks and press [P] at each site to capture Dhaka heritage photographs.',
    startPos: { x: -35, z: 355 },
    reward: 1100,
    steps: [
      { type: 'photo', x: -35, z: 375, radius: 42, landmarkName: 'Shaheed Minar', label: 'Stand near Shaheed Minar and press [P] to photograph' },
      { type: 'photo', x: -375, z: -245, radius: 82, landmarkName: 'National Parliament', label: 'Visit National Parliament and press [P] to photograph' },
      { type: 'photo', x: -220, z: 785, radius: 56, landmarkName: 'Ahsan Manzil', label: 'Visit Ahsan Manzil and press [P] to photograph' }
    ]
  },
  {
    id: 'side_13',
    category: 'Exploration',
    title: 'Landmark Explorer Tour',
    description: 'Tour 4 historic sights: Lalbagh Fort, Dhakeshwari Temple, Star Mosque, and Curzon Hall.',
    startPos: { x: -515, z: 445 },
    reward: 1250,
    steps: [
      { type: 'reach', x: -720, z: 585, radius: 28, label: 'Visit Lalbagh Fort' },
      { type: 'reach', x: -515, z: 445, radius: 26, label: 'Visit Dhakeshwari Temple' },
      { type: 'reach', x: -320, z: 668, radius: 26, label: 'Visit Star Mosque' },
      { type: 'reach', x: 115, z: 340, radius: 26, label: 'Finish tour at Curzon Hall' }
    ]
  },
  {
    id: 'side_14',
    category: 'Economy',
    title: 'Dhaka Market Shopping Run',
    description: 'Visit 3 busy Dhaka street shops & bazaars to source gifts for your neighborhood.',
    startPos: { x: -338, z: 332 },
    reward: 900,
    steps: [
      { type: 'reach', x: -338, z: 332, radius: 18, label: 'Visit New Market Fashion & Gear' },
      { type: 'reach', x: -245, z: 612, radius: 18, label: 'Visit Old Dhaka Biryani House' },
      { type: 'reach', x: -18, z: 312, radius: 18, label: 'Finish with cha at TSC Mama Tea Stall' }
    ]
  },
  {
    id: 'side_15',
    category: 'Delivery',
    title: 'Buriganga Riverfront Delivery',
    description: 'Deliver launch port supplies from Sadarghat across the West Buriganga Bridge to the Industrial Dock.',
    startPos: { x: 55, z: 795 },
    reward: 1350,
    timeLimit: 150,
    spawnVehicle: { type: 'utility_vehicle', x: 35, z: 790, yaw: -Math.PI / 2 },
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Board the Utility Truck' },
      { type: 'reach', x: -220, z: 808, radius: 24, requireAnyVehicle: true, label: 'Pick up river manifests near Ahsan Manzil' },
      { type: 'reach', x: -600, z: 940, radius: 24, requireAnyVehicle: true, label: 'Cross West Buriganga Bridge' },
      { type: 'reach', x: -600, z: 1085, radius: 26, requireAnyVehicle: true, label: 'Deliver supplies to West Industrial Pier' }
    ]
  },
  {
    id: 'side_16',
    category: 'Driving',
    title: 'Grand Dhaka Long-Distance Drive',
    description: 'Complete an epic cross-city endurance drive touching all four corners of the 5.76 km² map.',
    startPos: { x: -300, z: -900 },
    reward: 2000,
    spawnVehicle: { type: 'offroad_suv', x: -286, z: -890, yaw: -Math.PI / 2 },
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Enter the 4x4 Off-Roader or any vehicle' },
      { type: 'reach', x: -900, z: -600, radius: 30, requireAnyVehicle: true, label: 'Corner 1: Mirpur West' },
      { type: 'reach', x: -600, z: 1085, radius: 30, requireAnyVehicle: true, label: 'Corner 2: South-West Industrial across Buriganga' },
      { type: 'reach', x: 600, z: 1085, radius: 30, requireAnyVehicle: true, label: 'Corner 3: South-East Industrial' },
      { type: 'reach', x: 600, z: -900, radius: 30, requireAnyVehicle: true, label: 'Corner 4: Bashundhara Residential Area' }
    ]
  },
  {
    id: 'side_17',
    category: 'Skill',
    title: 'Zero-Scratch Traffic Challenge',
    description: 'Weave through busy central Dhaka from Farmgate to Motijheel with at most 2 collisions.',
    startPos: { x: -300, z: -295 },
    reward: 1250,
    timeLimit: 115,
    maxCollisions: 2,
    spawnVehicle: { type: 'muscle_car', x: -288, z: -285, yaw: Math.PI / 2 },
    steps: [
      { type: 'enter_vehicle', anyVehicle: true, label: 'Board the V8 Muscle Car' },
      { type: 'reach', x: 0, z: -140, radius: 22, requireAnyVehicle: true, label: 'Pass Karwan Bazar without scratching paint' },
      { type: 'reach', x: 300, z: 300, radius: 24, requireAnyVehicle: true, label: 'Thread through Gulistan traffic' },
      { type: 'reach', x: 600, z: 340, radius: 24, requireAnyVehicle: true, label: 'Finish cleanly at Motijheel' }
    ]
  },
  {
    id: 'side_18',
    category: 'Collection',
    title: 'Dhaka Vehicle Collection Challenge',
    description: 'Test-drive 4 different vehicle types anywhere around Dhaka (rickshaw, CNG, car, bus, bike, etc.).',
    startPos: { x: -10, z: 288 },
    reward: 1100,
    steps: [
      { type: 'collect_vehicles', targetCount: 4, label: 'Drive 4 distinct vehicle models across Dhaka' }
    ]
  },
  {
    id: 'side_19',
    category: 'Exploration',
    title: '18-District City Explorer',
    description: 'Explore and discover at least 6 different Dhaka districts in free roam.',
    startPos: { x: 0, z: 0 },
    reward: 1300,
    steps: [
      { type: 'explore_districts', targetCount: 6, label: 'Visit 6 different districts of Dhaka' }
    ]
  },
  {
    id: 'side_20',
    category: 'Racing',
    title: 'Rickshaw Dash & Driving Skill',
    description: 'Master tight handling in a fun Motorized Rickshaw race from TSC to Curzon Hall, Ramna, and Shaheed Minar!',
    startPos: { x: -12, z: 332 },
    reward: 1050,
    timeLimit: 105,
    maxCollisions: 3,
    spawnVehicle: { type: 'motor_rickshaw', x: -12, z: 325, yaw: Math.PI / 2 },
    steps: [
      { type: 'enter_vehicle', allowedTypes: ['motor_rickshaw', 'cycle_rickshaw', 'cng', 'easy_bike'], label: 'Board the Motorized Rickshaw' },
      { type: 'reach', x: 115, z: 340, radius: 20, requireAnyVehicle: true, label: 'Gate 1: Curzon Hall Curve' },
      { type: 'reach', x: 15, z: 145, radius: 22, requireAnyVehicle: true, label: 'Gate 2: Ramna Park Turn' },
      { type: 'reach', x: -95, z: 185, radius: 22, requireAnyVehicle: true, label: 'Gate 3: National Museum Chicane' },
      { type: 'reach', x: -35, z: 355, radius: 22, requireAnyVehicle: true, label: 'Finish: Central Shaheed Minar' }
    ]
  }
];

export const ALL_MISSIONS = [...MAIN_STORY_MISSIONS, ...SIDE_MISSIONS];

export class MissionSystem {
  constructor(graphics, physics, world, vehicleManager, environment, audio) {
    this.graphics = graphics;
    this.physics = physics;
    this.world = world;
    this.vehicleManager = vehicleManager;
    this.environment = environment;
    this.audio = audio;
    this.scene = graphics.scene;

    // Persistent progress state
    this.unlockedMainIndex = 0;
    this.completedMainIds = new Set();
    this.completedSideIds = new Set();
    this.visitedDistricts = new Set(['university']);
    this.visitedLandmarks = new Set();
    this.drivenVehicleTypes = new Set();
    this.photosTaken = new Set();

    // Active runtime mission state
    this.activeMission = null;
    this.stepIndex = 0;
    this.timerRemaining = 0;
    this.startCollisions = 0;
    this.trackedVehicle = null;
    this.spawnedMissionVehicles = [];

    // Chase state
    this.chaseVehicle = null;
    this.chaseWaypointIdx = 0;
    this.chaseLoseTimer = 0;
    this.chaseDistance = 0;

    // Rescue / Passenger NPC visual
    this.pickupNpcMesh = null;

    // Callbacks wired by main.js
    this.onReward = null;
    this.onNotify = null;
    this.onDialogue = null;
    this.onStateChange = null;

    this._create3DMarkers();
  }

  _create3DMarkers() {
    // Active objective golden pulsing beacon + ring
    this.objectiveBeacon = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xf5b942,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 52, 16, 1, true), beamMat);
    beam.position.y = 26;
    this.objectiveBeacon.add(beam);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    this.objRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.32, 8, 24), ringMat);
    this.objRing.rotation.x = Math.PI / 2;
    this.objRing.position.y = 0.6;
    this.objectiveBeacon.add(this.objRing);
    this.objectiveBeacon.visible = false;
    this.scene.add(this.objectiveBeacon);

    // Next Main Story World Start Marker (crimson glow)
    this.storyStartBeacon = new THREE.Group();
    const sBeamMat = new THREE.MeshBasicMaterial({
      color: 0xf42a41,
      transparent: true,
      opacity: 0.25,
      depthWrite: false
    });
    const sBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.0, 38, 16, 1, true), sBeamMat);
    sBeam.position.y = 19;
    this.storyStartBeacon.add(sBeam);

    const sRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.28, 8, 22), new THREE.MeshBasicMaterial({ color: 0xff4b5c }));
    sRing.rotation.x = Math.PI / 2;
    sRing.position.y = 0.5;
    this.storyStartBeacon.add(sRing);
    this.storyStartBeacon.visible = false;
    this.scene.add(this.storyStartBeacon);

    // Reusable Passenger / Rescue NPC Marker
    this.pickupNpcMesh = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.78, 0.3), new THREE.MeshLambertMaterial({ color: 0xf59e0b }));
    body.position.y = 1.1;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), new THREE.MeshLambertMaterial({ color: 0xc68e68 }));
    head.position.y = 1.68;
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, 0.26), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    legs.position.y = 0.36;
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.0, 6), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    arrow.rotation.x = Math.PI;
    arrow.position.y = 2.75;
    this.pickupNpcMesh.add(body, head, legs, arrow);
    this.pickupNpcMesh.visible = false;
    this.scene.add(this.pickupNpcMesh);
  }

  loadProgress(saveData) {
    if (!saveData) return;
    this.unlockedMainIndex = Math.max(0, Math.min(MAIN_STORY_MISSIONS.length - 1, saveData.unlockedMainIndex || 0));
    this.completedMainIds = new Set(saveData.completedMainIds || []);
    this.completedSideIds = new Set(saveData.completedSideIds || []);
    this.visitedDistricts = new Set(saveData.visitedDistricts || ['university']);
    this.visitedLandmarks = new Set(saveData.visitedLandmarks || []);
    this.drivenVehicleTypes = new Set(saveData.drivenVehicleTypes || []);
    this.photosTaken = new Set(saveData.photosTaken || []);
    this._refreshStoryStartMarker();
  }

  getProgressForSave() {
    return {
      unlockedMainIndex: this.unlockedMainIndex,
      completedMainIds: Array.from(this.completedMainIds),
      completedSideIds: Array.from(this.completedSideIds),
      visitedDistricts: Array.from(this.visitedDistricts),
      visitedLandmarks: Array.from(this.visitedLandmarks),
      drivenVehicleTypes: Array.from(this.drivenVehicleTypes),
      photosTaken: Array.from(this.photosTaken)
    };
  }

  registerVehicleDriven(typeKey) {
    if (typeKey) {
      this.drivenVehicleTypes.add(typeKey);
    }
  }

  getNextMainMission() {
    for (let i = 0; i <= this.unlockedMainIndex && i < MAIN_STORY_MISSIONS.length; i++) {
      const m = MAIN_STORY_MISSIONS[i];
      if (!this.completedMainIds.has(m.id)) return m;
    }
    return null;
  }

  _refreshStoryStartMarker() {
    if (this.activeMission) {
      this.storyStartBeacon.visible = false;
      return;
    }
    const nextMain = this.getNextMainMission();
    if (nextMain && nextMain.startPos) {
      const y = this.physics.getGroundHeight(nextMain.startPos.x, nextMain.startPos.z, 0);
      this.storyStartBeacon.position.set(nextMain.startPos.x, y, nextMain.startPos.z);
      this.storyStartBeacon.visible = true;
    } else {
      this.storyStartBeacon.visible = false;
    }
  }

  getStartMarkerNear(x, z, maxRange = 7.0) {
    if (this.activeMission) return null;
    const nextMain = this.getNextMainMission();
    if (!nextMain || !nextMain.startPos) return null;
    const d = Math.hypot(x - nextMain.startPos.x, z - nextMain.startPos.z);
    return d <= maxRange ? nextMain : null;
  }

  isMainMissionUnlocked(index) {
    return index <= this.unlockedMainIndex;
  }

  getMissionLists() {
    const main = MAIN_STORY_MISSIONS.map((m, idx) => ({
      ...m,
      isMain: true,
      unlocked: this.isMainMissionUnlocked(idx),
      completed: this.completedMainIds.has(m.id),
      active: this.activeMission && this.activeMission.id === m.id
    }));

    const side = SIDE_MISSIONS.map((m) => ({
      ...m,
      isMain: false,
      unlocked: true,
      completed: this.completedSideIds.has(m.id),
      active: this.activeMission && this.activeMission.id === m.id
    }));

    return { main, side };
  }

  _cleanupMissionEntities() {
    if (this.chaseVehicle) {
      this.vehicleManager.removeVehicle(this.chaseVehicle);
      this.chaseVehicle = null;
    }
    for (let i = 0; i < this.spawnedMissionVehicles.length; i++) {
      const v = this.spawnedMissionVehicles[i];
      if (!v.isPlayerControlled) {
        this.vehicleManager.removeVehicle(v);
      } else {
        v.isMissionVehicle = false;
      }
    }
    this.spawnedMissionVehicles = [];
    this.objectiveBeacon.visible = false;
    this.pickupNpcMesh.visible = false;
    this.trackedVehicle = null;
    this.chaseWaypointIdx = 0;
    this.chaseLoseTimer = 0;
  }

  startMission(missionId, player) {
    const mainIdx = MAIN_STORY_MISSIONS.findIndex((m) => m.id === missionId);
    if (mainIdx !== -1 && !this.isMainMissionUnlocked(mainIdx)) {
      if (this.onNotify) this.onNotify('Complete the previous Story Mission to unlock this chapter.', 'warn');
      return false;
    }

    const mission = ALL_MISSIONS.find((m) => m.id === missionId);
    if (!mission) return false;

    this._cleanupMissionEntities();

    this.activeMission = mission;
    this.stepIndex = 0;
    this.timerRemaining = mission.timeLimit || 0;
    this.startCollisions = player.currentVehicle ? player.currentVehicle.collisionCount : 0;
    this.trackedVehicle = player.currentVehicle || null;

    // Optional mission time-of-day shift (e.g., Busy Evening, Night Mission)
    if (typeof mission.setTimeOfDay === 'number') {
      this.environment.setTime(mission.setTimeOfDay);
    }

    // Spawn mission-specific vehicle near player or mission start so player is never stranded
    if (mission.spawnVehicle) {
      const sv = mission.spawnVehicle;
      const distToStart = Math.hypot(player.x - sv.x, player.z - sv.z);
      let sx = sv.x;
      let sz = sv.z;
      // If player starts the mission from Mission Board far away, place the supplied vehicle right nearby on safe ground!
      if (distToStart > 85) {
        const candidateX = player.x + Math.sin(player.yaw + 0.5) * 9;
        const candidateZ = player.z + Math.cos(player.yaw + 0.5) * 9;
        if (!this.physics.isWater(candidateX, candidateZ) && !this.physics.isPointBlocked(candidateX, candidateZ, 3.0)) {
          sx = candidateX;
          sz = candidateZ;
        }
      }
      const veh = this.vehicleManager.spawnVehicle(sv.type, sx, sz, sv.yaw || 0, true);
      this.spawnedMissionVehicles.push(veh);
    }

    this._setupCurrentStep(player);
    this._refreshStoryStartMarker();

    if (this.onNotify) {
      this.onNotify(`Mission Started: ${mission.title}`, 'info');
    }
    if (mission.introDialogue && this.onDialogue) {
      this.onDialogue(mission.giver || 'Mission Control', mission.introDialogue, 7.5);
    }
    if (this.onStateChange) this.onStateChange();
    return true;
  }

  restartActiveMission(player) {
    if (!this.activeMission) return false;
    const id = this.activeMission.id;
    return this.startMission(id, player);
  }

  abandonMission() {
    this._cleanupMissionEntities();
    this.activeMission = null;
    this.stepIndex = 0;
    this.timerRemaining = 0;
    this._refreshStoryStartMarker();
    if (this.onStateChange) this.onStateChange();
  }

  _setupCurrentStep(player) {
    if (!this.activeMission) return;
    const step = this.activeMission.steps[this.stepIndex];
    if (!step) return;

    this.pickupNpcMesh.visible = false;

    if (step.type === 'chase') {
      if (this.chaseVehicle) {
        this.vehicleManager.removeVehicle(this.chaseVehicle);
      }
      const sp = step.startPos;
      this.chaseVehicle = this.vehicleManager.spawnVehicle(
        step.targetType || 'sedan',
        sp.x,
        sp.z,
        0,
        true,
        step.targetColor || null
      );
      this.chaseWaypointIdx = 0;
      this.chaseLoseTimer = 0;
    } else if (step.type === 'pickup_npc') {
      const y = this.physics.getGroundHeight(step.x, step.z, 0);
      this.pickupNpcMesh.position.set(step.x, y, step.z);
      this.pickupNpcMesh.visible = true;
    }

    // Immediate auto-check if player is already inside required vehicle for enter_vehicle step
    if (step.type === 'enter_vehicle' && player.inVehicle && player.currentVehicle) {
      if (this._matchesVehicleRequirement(player.currentVehicle, step)) {
        this._advanceStep(player);
      }
    }
  }

  _matchesVehicleRequirement(vehicle, step) {
    if (!vehicle) return false;
    if (step.anyVehicle || step.requireAnyVehicle) return true;
    const allowed = step.allowedTypes || step.requireVehicle;
    if (!allowed || allowed.length === 0) return true;
    return allowed.includes(vehicle.type);
  }

  _advanceStep(player) {
    if (!this.activeMission) return;
    this.stepIndex += 1;

    if (this.stepIndex >= this.activeMission.steps.length) {
      this._completeMission();
    } else {
      if (this.audio) this.audio.playCheckpoint();
      const nextStep = this.activeMission.steps[this.stepIndex];
      if (this.onNotify && nextStep) {
        this.onNotify(`Objective Updated: ${nextStep.label}`, 'info');
      }
      this._setupCurrentStep(player);
    }
  }

  _completeMission() {
    const m = this.activeMission;
    if (!m) return;

    const mainIdx = MAIN_STORY_MISSIONS.findIndex((item) => item.id === m.id);
    if (mainIdx !== -1) {
      this.completedMainIds.add(m.id);
      if (mainIdx >= this.unlockedMainIndex && mainIdx + 1 < MAIN_STORY_MISSIONS.length) {
        this.unlockedMainIndex = mainIdx + 1;
      }
    } else {
      this.completedSideIds.add(m.id);
    }

    this._cleanupMissionEntities();
    this.activeMission = null;
    this.stepIndex = 0;
    this.timerRemaining = 0;
    this._refreshStoryStartMarker();

    if (this.audio) this.audio.playMissionComplete();
    if (this.onReward) this.onReward(m.reward, `Mission Complete: ${m.title} (+৳ ${m.reward})`);
    if (m.completeDialogue && this.onDialogue) {
      this.onDialogue(m.giver || 'Mission Control', m.completeDialogue, 7.0);
    }
    if (this.onStateChange) this.onStateChange();
  }

  _failMission(reason) {
    const m = this.activeMission;
    if (!m) return;
    this._cleanupMissionEntities();
    this.activeMission = null;
    this.stepIndex = 0;
    this.timerRemaining = 0;
    this._refreshStoryStartMarker();

    if (this.audio) this.audio.playMissionFail();
    if (this.onNotify) this.onNotify(`Mission Failed: ${reason} — Open [J] or Pause to retry.`, 'warn');
    if (this.onStateChange) this.onStateChange();
  }

  handlePhotoCapture(player) {
    if (this.audio) this.audio.playShutter();

    // Check if active mission has a photo step
    if (this.activeMission) {
      const step = this.activeMission.steps[this.stepIndex];
      if (step && step.type === 'photo') {
        const d = Math.hypot(player.x - step.x, player.z - step.z);
        if (d <= step.radius) {
          this.photosTaken.add(step.landmarkName);
          if (this.onNotify) this.onNotify(`Photo captured: ${step.landmarkName}!`, 'reward');
          this._advanceStep(player);
          return true;
        }
      }
    }

    // Free-roam Street Photography landmark bonus
    const nearest = this.world.getNearestLandmark(player.x, player.z);
    if (nearest.distance <= nearest.landmark.radius + 35) {
      const lm = nearest.landmark;
      if (!this.photosTaken.has(lm.id)) {
        this.photosTaken.add(lm.id);
        if (this.onReward) this.onReward(150, `Street Photo Saved: ${lm.name} (+৳ 150)`);
      } else if (this.onNotify) {
        this.onNotify(`Captured photo of ${lm.name}!`, 'info');
      }
      return true;
    }

    if (this.onNotify) this.onNotify('Photo snapped! Visit a Dhaka landmark for a photography bonus.', 'info');
    return false;
  }

  getActiveObjectivePosition() {
    if (!this.activeMission) return null;
    const step = this.activeMission.steps[this.stepIndex];
    if (!step) return null;

    if (step.type === 'chase' && this.chaseVehicle) {
      return { x: this.chaseVehicle.x, z: this.chaseVehicle.z, label: step.label };
    }
    if (typeof step.x === 'number' && typeof step.z === 'number') {
      return { x: step.x, z: step.z, label: step.label };
    }
    if (step.type === 'enter_vehicle' && this.spawnedMissionVehicles.length > 0) {
      const v = this.spawnedMissionVehicles[0];
      return { x: v.x, z: v.z, label: step.label };
    }
    return null;
  }

  getHudState() {
    if (!this.activeMission) {
      const nextMain = this.getNextMainMission();
      if (nextMain) {
        return {
          active: false,
          tag: 'NEXT STORY MISSION',
          title: nextMain.title,
          desc: `Go to the crimson beacon or press [J] to start (${nextMain.chapter}).`,
          progressText: `Story Progress: ${this.completedMainIds.size} / ${MAIN_STORY_MISSIONS.length} • Side: ${this.completedSideIds.size} / ${SIDE_MISSIONS.length}`,
          timerSec: null,
          meterLabel: null,
          meterRatio: null
        };
      }
      return {
        active: false,
        tag: 'CITY LEGEND — FREE ROAM',
        title: 'All Story Chapters Complete!',
        desc: 'Press [J] to replay Story Missions or complete remaining Side Activities.',
        progressText: `Story: ${this.completedMainIds.size}/${MAIN_STORY_MISSIONS.length} • Side: ${this.completedSideIds.size}/${SIDE_MISSIONS.length}`,
        timerSec: null,
        meterLabel: null,
        meterRatio: null
      };
    }

    const m = this.activeMission;
    const step = m.steps[this.stepIndex];
    let progressText = `Step ${this.stepIndex + 1} / ${m.steps.length}`;
    let meterLabel = null;
    let meterRatio = null;

    if (step) {
      if (step.type === 'collect_vehicles') {
        progressText = `Vehicles Driven: ${this.drivenVehicleTypes.size} / ${step.targetCount}`;
      } else if (step.type === 'explore_districts') {
        progressText = `Districts Visited: ${this.visitedDistricts.size} / ${step.targetCount}`;
      } else if (step.type === 'chase' && this.chaseVehicle) {
        progressText = `Chase Distance: ${Math.round(this.chaseDistance)}m (Max ${step.maxDistance}m)`;
        meterLabel = this.chaseLoseTimer > 0 ? `Losing Target! (${Math.ceil(step.loseTime - this.chaseLoseTimer)}s)` : 'Pursuit Range';
        meterRatio = Math.max(0, Math.min(1, 1 - this.chaseDistance / step.maxDistance));
      } else if (typeof m.maxCollisions === 'number' && this.trackedVehicle) {
        const used = Math.max(0, this.trackedVehicle.collisionCount - this.startCollisions);
        progressText += ` • Collisions: ${used} / ${m.maxCollisions}`;
      } else if (typeof m.minVehicleHpPct === 'number' && this.trackedVehicle) {
        const pct = Math.round((this.trackedVehicle.hp / this.trackedVehicle.maxHp) * 100);
        progressText += ` • Condition: ${pct}% (Min ${Math.round(m.minVehicleHpPct * 100)}%)`;
      }
    }

    return {
      active: true,
      tag: m.chapter ? m.chapter.toUpperCase() : `SIDE: ${(m.category || 'ACTIVITY').toUpperCase()}`,
      title: m.title,
      desc: step ? step.label : m.description,
      progressText,
      timerSec: m.timeLimit ? Math.max(0, this.timerRemaining) : null,
      meterLabel,
      meterRatio
    };
  }

  update(dt, player, elapsedSec) {
    // Always track free-roam district & landmark discovery
    const currentDistrict = this.world.getDistrictAt(player.x, player.z);
    if (currentDistrict && !this.visitedDistricts.has(currentDistrict.id)) {
      this.visitedDistricts.add(currentDistrict.id);
      if (this.onNotify) this.onNotify(`Discovered District: ${currentDistrict.name} (${currentDistrict.bn})`, 'info');
    }

    const nearestLm = this.world.getNearestLandmark(player.x, player.z);
    if (nearestLm.distance < nearestLm.landmark.radius + 10 && !this.visitedLandmarks.has(nearestLm.landmark.id)) {
      this.visitedLandmarks.add(nearestLm.landmark.id);
      if (this.onReward) this.onReward(100, `Landmark Discovered: ${nearestLm.landmark.name} (+৳ 100)`);
    }

    // Pulse beacons
    if (this.storyStartBeacon.visible) {
      const s = 1 + Math.sin(elapsedSec * 4) * 0.12;
      this.storyStartBeacon.scale.set(s, 1, s);
    }

    if (!this.activeMission) {
      this.objectiveBeacon.visible = false;
      return;
    }

    const m = this.activeMission;
    const step = m.steps[this.stepIndex];
    if (!step) return;

    // Track current vehicle for collision & health checks
    if (player.inVehicle && player.currentVehicle && this.trackedVehicle !== player.currentVehicle) {
      this.trackedVehicle = player.currentVehicle;
      this.startCollisions = player.currentVehicle.collisionCount;
    }

    // Timer check
    if (m.timeLimit) {
      this.timerRemaining -= dt;
      if (this.timerRemaining <= 0) {
        this._failMission('Time ran out!');
        return;
      }
    }

    // Max collisions check
    if (typeof m.maxCollisions === 'number' && this.trackedVehicle) {
      const hits = this.trackedVehicle.collisionCount - this.startCollisions;
      if (hits > m.maxCollisions) {
        this._failMission('Too many collisions damaged the cargo!');
        return;
      }
    }

    // Min vehicle condition check
    if (typeof m.minVehicleHpPct === 'number' && this.trackedVehicle) {
      if (this.trackedVehicle.hp / this.trackedVehicle.maxHp < m.minVehicleHpPct) {
        this._failMission('Vehicle condition dropped too low!');
        return;
      }
    }

    // Update 3D objective beacon
    const objPos = this.getActiveObjectivePosition();
    if (objPos) {
      const gy = this.physics.getGroundHeight(objPos.x, objPos.z, 0);
      this.objectiveBeacon.position.set(objPos.x, gy, objPos.z);
      this.objectiveBeacon.visible = true;
      this.objRing.rotation.z = elapsedSec * 2.2;
      const pulse = 1 + Math.sin(elapsedSec * 5) * 0.1;
      this.objRing.scale.set(pulse, pulse, 1);
    } else {
      this.objectiveBeacon.visible = false;
    }

    // Step-specific evaluation
    if (step.type === 'enter_vehicle') {
      if (player.inVehicle && this._matchesVehicleRequirement(player.currentVehicle, step)) {
        this._advanceStep(player);
      }
    } else if (step.type === 'reach' || step.type === 'pickup_npc' || step.type === 'dropoff_npc') {
      const d = Math.hypot(player.x - step.x, player.z - step.z);
      if (d <= step.radius) {
        if ((step.requireAnyVehicle || step.requireVehicle) && (!player.inVehicle || !this._matchesVehicleRequirement(player.currentVehicle, step))) {
          return;
        }
        if (step.type === 'pickup_npc' && this.onNotify) {
          this.onNotify(`${step.npcName || 'Passenger'} boarded safely!`, 'info');
        }
        this._advanceStep(player);
      }
    } else if (step.type === 'park') {
      const d = Math.hypot(player.x - step.x, player.z - step.z);
      if (d <= step.radius && player.inVehicle && player.currentVehicle && player.currentVehicle.getSpeedKmh() <= 3) {
        if (this.onNotify) this.onNotify('Perfect park!', 'info');
        this._advanceStep(player);
      }
    } else if (step.type === 'collect_vehicles') {
      if (this.drivenVehicleTypes.size >= step.targetCount) {
        this._advanceStep(player);
      }
    } else if (step.type === 'explore_districts') {
      if (this.visitedDistricts.size >= step.targetCount) {
        this._advanceStep(player);
      }
    } else if (step.type === 'chase') {
      this._updateChaseStep(dt, player, step, elapsedSec);
    }
  }

  _updateChaseStep(dt, player, step, elapsedSec) {
    const target = this.chaseVehicle;
    if (!target) return;

    const wp = step.waypoints[this.chaseWaypointIdx];
    if (!wp) {
      this._advanceStep(player);
      return;
    }

    const dx = wp.x - target.x;
    const dz = wp.z - target.z;
    const distToWp = Math.hypot(dx, dz);

    if (distToWp < 12) {
      this.chaseWaypointIdx += 1;
      if (this.chaseWaypointIdx >= step.waypoints.length) {
        // Suspect reached final corner — if player is close enough, mission succeeds!
        this.chaseDistance = Math.hypot(player.x - target.x, player.z - target.z);
        if (this.chaseDistance <= step.maxDistance) {
          this._advanceStep(player);
        } else {
          this._failMission('The target escaped before you arrived!');
        }
        return;
      }
    } else {
      // Smooth rubber-banding so chase feels exciting and fair on Dhaka streets
      this.chaseDistance = Math.hypot(player.x - target.x, player.z - target.z);
      let spd = step.targetSpeed || 19;
      if (this.chaseDistance > 105) spd *= 0.72;
      else if (this.chaseDistance < 35) spd *= 1.15;

      const dirX = dx / distToWp;
      const dirZ = dz / distToWp;
      target.yaw = Math.atan2(dirX, dirZ);
      target.speed = spd;
      target.x += dirX * spd * dt;
      target.z += dirZ * spd * dt;
      target.y = this.physics.getGroundHeight(target.x, target.z, target.y);
      target.updateVisuals(dt, elapsedSec);
    }

    // Distance fail-safe check
    if (this.chaseDistance > step.maxDistance) {
      this.chaseLoseTimer += dt;
      if (this.chaseLoseTimer >= (step.loseTime || 10)) {
        this._failMission('You lost sight of the target vehicle!');
      }
    } else {
      this.chaseLoseTimer = Math.max(0, this.chaseLoseTimer - dt * 2);
    }
  }
}