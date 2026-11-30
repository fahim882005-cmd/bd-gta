import  as THREE from 'three';


  BANGLADESH OPEN WORLD — 5.76 km² (2400m x 2400m) Sector-Streamed Dhaka City Builder
  Includes
  - 18 Distinct Dhaka Districts
  - 13 Recognizable Historical & Modern Landmarks
  - Buriganga River, Hatirjheel Lake, Bridges, Roundabouts & Elevated Flyover
  - 16x16 Deterministic Sector Streaming (150m x 150m sectors) + Distant LOD Skyline
  - Interactive Street Shops, Tea Stalls, Markets & Bangla Signage
 

export const WORLD_SIZE = 2400;
export const WORLD_HALF = 1200;
export const SECTOR_SIZE = 150;
export const SECTORS_PER_AXIS = 16;  16  150 = 2400m

export const MAJOR_ROADS = [-900, -600, -300, 0, 300, 600, 900];
export const MINOR_ROADS = [-1050, -750, -450, -150, 150, 450, 750, 1050];

export const DISTRICTS = [
  { id 'uttara', name 'Uttara', bn 'উত্তরা', minX -600, maxX 300, minZ -1200, maxZ -750, color '#457b9d', style 'modern_res', trafficDensity 0.7 },
  { id 'bashundhara', name 'Bashundhara RA', bn 'বসুন্ধরা আবাসিক', minX 300, maxX 1200, minZ -1200, maxZ -750, color '#3a86ff', style 'upscale', trafficDensity 0.65 },
  { id 'mirpur', name 'Mirpur', bn 'মিরপুর', minX -1200, maxX -600, minZ -1200, maxZ -450, color '#5c8001', style 'dense_res', trafficDensity 0.9 },
  { id 'banani', name 'Banani', bn 'বনানী', minX -150, maxX 300, minZ -750, maxZ -300, color '#2a9d8f', style 'upscale', trafficDensity 0.95 },
  { id 'gulshan', name 'Gulshan', bn 'গুলশান', minX 300, maxX 1200, minZ -750, maxZ -300, color '#00b4d8', style 'glass_tower', trafficDensity 0.9 },
  { id 'mohammadpur', name 'Mohammadpur', bn 'মোহাম্মদপুর', minX -1200, maxX -600, minZ -450, maxZ 150, color '#8d99ae', style 'dense_res', trafficDensity 0.85 },
  { id 'farmgate', name 'Farmgate', bn 'ফার্মগেট', minX -600, maxX -150, minZ -450, maxZ -100, color '#e76f51', style 'commercial', trafficDensity 1.0 },
  { id 'karwan_bazar', name 'Karwan Bazar', bn 'কারওয়ান বাজার', minX -150, maxX 150, minZ -300, maxZ 20, color '#f4a261', style 'commercial', trafficDensity 1.0 },
  { id 'hatirjheel', name 'Hatirjheel', bn 'হাতিরঝিল', minX 150, maxX 750, minZ -300, maxZ 150, color '#219ebc', style 'waterfront_mod', trafficDensity 0.75 },
  { id 'dhanmondi', name 'Dhanmondi', bn 'ধানমন্ডি', minX -600, maxX -150, minZ -100, maxZ 260, color '#52b788', style 'modern_res', trafficDensity 0.85 },
  { id 'new_market', name 'New Market', bn 'নিউ মার্কেট', minX -600, maxX -150, minZ 260, maxZ 540, color '#e9c46a', style 'market', trafficDensity 1.0 },
  { id 'university', name 'University District', bn 'ঢাকা বিশ্ববিদ্যালয়', minX -150, maxX 260, minZ 20, maxZ 480, color '#40916c', style 'campus', trafficDensity 0.7 },
  { id 'motijheel', name 'Motijheel', bn 'মতিঝিল', minX 260, maxX 1200, minZ 150, maxZ 620, color '#4361ee', style 'glass_tower', trafficDensity 1.0 },
  { id 'lalbagh', name 'Lalbagh', bn 'লালবাগ', minX -1200, maxX -450, minZ 150, maxZ 840, color '#bc6c25', style 'heritage', trafficDensity 0.85 },
  { id 'old_dhaka', name 'Old Dhaka', bn 'পুরান ঢাকা', minX -450, maxX 260, minZ 480, maxZ 760, color '#d62828', style 'heritage', trafficDensity 0.95 },
  { id 'sadarghat', name 'Sadarghat', bn 'সদরঘাট', minX -450, maxX 260, minZ 760, maxZ 860, color '#fb8500', style 'port', trafficDensity 0.9 },
  { id 'riverfront', name 'Riverfront District', bn 'বুড়িগঙ্গা নদীতীর', minX -1200, maxX 1200, minZ 840, maxZ 1040, color '#0077b6', style 'port', trafficDensity 0.5 },
  { id 'industrial', name 'Industrial & Warehouse', bn 'শিল্প ও গুদাম এলাকা', minX -1200, maxX 1200, minZ 1040, maxZ 1200, color '#6c757d', style 'industrial', trafficDensity 0.75 }
];

export const LANDMARKS = [
  { id 'lalbagh_fort', name 'Lalbagh Fort', bn 'লালবাগ কেল্লা', district 'lalbagh', x -720, z 540, radius 58 },
  { id 'ahsan_manzil', name 'Ahsan Manzil', bn 'আহসান মঞ্জিল', district 'sadarghat', x -220, z 785, radius 46 },
  { id 'parliament', name 'National Parliament Building', bn 'জাতীয় সংসদ ভবন', district 'farmgate', x -375, z -245, radius 68 },
  { id 'dhaka_university', name 'Dhaka University (TSC)', bn 'ঢাকা বিশ্ববিদ্যালয়', district 'university', x -55, z 270, radius 48 },
  { id 'curzon_hall', name 'Curzon Hall', bn 'কার্জন হল', district 'university', x 115, z 365, radius 46 },
  { id 'shaheed_minar', name 'Shaheed Minar', bn 'শহীদ মিনার', district 'university', x -35, z 375, radius 34 },
  { id 'national_museum', name 'National Museum', bn 'জাতীয় জাদুঘর', district 'university', x -95, z 155, radius 42 },
  { id 'sadarghat_terminal', name 'Sadarghat River Terminal', bn 'সদরঘাট লঞ্চ টার্মিনাল', district 'sadarghat', x 55, z 815, radius 52 },
  { id 'dhakeshwari_temple', name 'Dhakeshwari Temple', bn 'ঢাকেশ্বরী মন্দির', district 'lalbagh', x -515, z 425, radius 40 },
  { id 'star_mosque', name 'Star Mosque (Tara Masjid)', bn 'তারা মসজিদ', district 'old_dhaka', x -320, z 645, radius 36 },
  { id 'ramna_park', name 'Ramna Park', bn 'রমনা পার্ক', district 'university', x 45, z 145, radius 72 },
  { id 'hatirjheel_bridge', name 'Hatirjheel Lake & Bridge', bn 'হাতিরঝিল', district 'hatirjheel', x 300, z -110, radius 64 },
  { id 'buriganga_riverfront', name 'Buriganga Riverfront', bn 'বুড়িগঙ্গা নদী', district 'riverfront', x -75, z 840, radius 55 }
];

const BANGLA_SIGNS = [
  { bn 'চা ও নাস্তা কর্নার', en 'DHAKA TEA STALL', bg '#0c5c43' },
  { bn 'হাজী বিরিয়ানি হাউস', en 'OLD DHAKA BIRYANI', bg '#8a1c28' },
  { bn 'নিউ মার্কেট শপিং মল', en 'NEW MARKET ARCADE', bg '#1d4c7a' },
  { bn 'গুলশান সুপার শপ', en 'GULSHAN MART', bg '#155e63' },
  { bn 'ঢাকা মোটরস ও সার্ভিস', en 'AUTO REPAIR & FUEL', bg '#7c4d0f' },
  { bn 'বাংলাদেশ বইঘর', en 'NILKHET BOOKSTORE', bg '#2f4b7c' },
  { bn 'ফুচকা ও চটপটি', en 'STREET FOOD CORNER', bg '#9b2c2c' },
  { bn 'সিটি ফার্মেসি', en '247 PHARMACY', bg '#0b6e4f' },
  { bn 'সদরঘাট বস্ত্রালয়', en 'DHAKA CLOTHING', bg '#5a2d82' },
  { bn 'উত্তরা ক্যাফে', en 'CAFE & BAKERY', bg '#3e4e50' }
];

function seededRandom(seed) {
  let s = seed  0;
  return () = {
    s = (s  1664525 + 1013904223)  0;
    return s  4294967296;
  };
}

export class DhakaWorld {
  constructor(graphics, physics) {
    this.graphics = graphics;
    this.physics = physics;
    this.scene = graphics.scene;

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

     Sector Streaming State
    this.loadedSectors = new Map();  sx,sz - THREE.Group
    this.lastPlayerSector = { sx -999, sz -999 };
    this.activeSectorCount = 0;

     Interactive world points
    this.shops = [];
    this.trafficLights = [];
    this.riverVessels = [];
    this.waterMeshes = [];

    this._initSharedMaterials();
    this._buildBaseTerrainAndWater();
    this._buildRoadNetworkAndBridges();
    this._buildAllLandmarks();
    this._buildInteractiveShops();
    this._buildDistantLODSkyline();
  }

  _initSharedMaterials() {
    this.bldgMaterials = {
      modern_res [
        this.graphics.createBuildingMaterial('mres1', '#d8d2c5', '#2a4556', '#b8b0a0'),
        this.graphics.createBuildingMaterial('mres2', '#c9d1d3', '#233b4a', '#9ea9ac')
      ],
      upscale [
        this.graphics.createBuildingMaterial('up1', '#cfdce3', '#1f4e6b', '#8ca4b3', true),
        this.graphics.createBuildingMaterial('up2', '#e0ddd5', '#264f68', '#b7b2a6')
      ],
      glass_tower [
        this.graphics.createBuildingMaterial('gl1', '#1f3f54', '#5fa4c7', '#132836', true),
        this.graphics.createBuildingMaterial('gl2', '#264c59', '#6ab7c9', '#17313b', true)
      ],
      dense_res [
        this.graphics.createBuildingMaterial('dres1', '#c4a992', '#2b363e', '#9e846e'),
        this.graphics.createBuildingMaterial('dres2', '#b9b4a8', '#2a343b', '#8f8b80')
      ],
      commercial [
        this.graphics.createBuildingMaterial('com1', '#c7c2b6', '#244559', '#999284'),
        this.graphics.createBuildingMaterial('com2', '#aebcc4', '#1d3c52', '#7d8d96', true)
      ],
      market [
        this.graphics.createBuildingMaterial('mkt1', '#d6b289', '#3b2e26', '#ad8a62'),
        this.graphics.createBuildingMaterial('mkt2', '#c9936d', '#34261f', '#9c6e4d')
      ],
      campus [
        this.graphics.createBuildingMaterial('cmp1', '#a64b3b', '#262d33', '#7d3428'),
        this.graphics.createBuildingMaterial('cmp2', '#dfd8c8', '#2c414d', '#b8b09e')
      ],
      heritage [
        this.graphics.createBuildingMaterial('her1', '#b55d47', '#2b2421', '#87402e'),
        this.graphics.createBuildingMaterial('her2', '#c89b6e', '#302923', '#9e754c'),
        this.graphics.createBuildingMaterial('her3', '#cc7a67', '#2e2724', '#9e5746')
      ],
      port [
        this.graphics.createBuildingMaterial('prt1', '#a89f91', '#2b353c', '#7f7668'),
        this.graphics.createBuildingMaterial('prt2', '#8f9ba3', '#23303a', '#68737a')
      ],
      waterfront_mod [
        this.graphics.createBuildingMaterial('wfm1', '#d2dce0', '#2b5972', '#9fb0b8', true)
      ],
      industrial [
        this.graphics.createBuildingMaterial('ind1', '#6f777d', '#24292d', '#50575c'),
        this.graphics.createBuildingMaterial('ind2', '#7d6e61', '#262320', '#5c5046')
      ]
    };

    this.matTrunk = this.graphics.getMaterial('tree_trunk', () = new THREE.MeshLambertMaterial({ color 0x5c4028 }));
    this.matFoliage = this.graphics.getMaterial('tree_leaf', () = new THREE.MeshLambertMaterial({ color 0x2d6b34 }));
    this.matPole = this.graphics.getMaterial('lamp_pole', () = new THREE.MeshLambertMaterial({ color 0x3b4248 }));
    this.matBulb = this.graphics.getMaterial('lamp_bulb', () = new THREE.MeshLambertMaterial({
      color 0xfff0c2,
      emissive new THREE.Color(0xffd27a),
      emissiveIntensity 0.25
    }));
    this.matRoof = this.graphics.getMaterial('roof_concrete', () = new THREE.MeshLambertMaterial({ color 0x676b70 }));
    this.matTinRed = this.graphics.getMaterial('tin_red', () = new THREE.MeshLambertMaterial({ color 0xa63a32 }));
    this.matTinBlue = this.graphics.getMaterial('tin_blue', () = new THREE.MeshLambertMaterial({ color 0x2a6691 }));
    this.matTinGreen = this.graphics.getMaterial('tin_green', () = new THREE.MeshLambertMaterial({ color 0x167855 }));
  }

  _buildBaseTerrainAndWater() {
     Ground Plane (2400 x 2400 = 5.76 km²)
    const groundGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE);
    const groundMat = new THREE.MeshLambertMaterial({ color 0x6b7068 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI  2;
    ground.position.y = -0.04;
    ground.receiveShadow = true;
    this.rootGroup.add(ground);

     Grass Park Patches (Ramna Park, Parliament Lawn, Dhanmondi Green, Uttara Green)
    const grassTex = this.graphics.createGrassTexture();
    const grassMat = new THREE.MeshLambertMaterial({ map grassTex });
    const parkRects = [
      { x 45, z 145, w 230, d 210 },      Ramna Park
      { x -375, z -245, w 210, d 190 },   Parliament Complex Lawn
      { x -420, z 75, w 170, d 160 },     Dhanmondi Green
      { x -160, z -960, w 210, d 170 },   Uttara Sector Park
      { x 520, z -520, w 180, d 170 }     Gulshan Park
    ];
    parkRects.forEach((p) = {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d), grassMat);
      mesh.rotation.x = -Math.PI  2;
      mesh.position.set(p.x, 0.01, p.z);
      mesh.receiveShadow = true;
      this.rootGroup.add(mesh);
    });

     Buriganga River (East-West across south city, z 850..1030)
    const waterTex = this.graphics.createWaterTexture();
    const waterMat = new THREE.MeshLambertMaterial({ map waterTex });
    const riverMesh = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_SIZE, 180), waterMat);
    riverMesh.rotation.x = -Math.PI  2;
    riverMesh.position.set(0, 0.04, 940);
    this.rootGroup.add(riverMesh);
    this.waterMeshes.push({ mesh riverMesh, tex waterTex });
    this.physics.addWaterZone(-WORLD_HALF, WORLD_HALF, 852, 1028);

     Concrete River Embankment Walkways (North & South banks)
    const embMat = new THREE.MeshLambertMaterial({ map this.graphics.createSidewalkTexture() });
    const northBank = new THREE.Mesh(new THREE.BoxGeometry(WORLD_SIZE, 1.1, 20), embMat);
    northBank.position.set(0, 0.45, 842);
    northBank.receiveShadow = true;
    this.rootGroup.add(northBank);

    const southBank = new THREE.Mesh(new THREE.BoxGeometry(WORLD_SIZE, 1.1, 20), embMat);
    southBank.position.set(0, 0.45, 1038);
    southBank.receiveShadow = true;
    this.rootGroup.add(southBank);

     Hatirjheel Lake (x 175..565, z -245..25)
    const lakeMat = new THREE.MeshLambertMaterial({ map waterTex, color 0x86d5e0 });
    const lakeMesh = new THREE.Mesh(new THREE.PlaneGeometry(390, 270), lakeMat);
    lakeMesh.rotation.x = -Math.PI  2;
    lakeMesh.position.set(370, 0.04, -110);
    this.rootGroup.add(lakeMesh);
    this.physics.addWaterZone(178, 562, -242, 22);

     Build Animated Buriganga Passenger Launches & Country Boats
    this._buildBurigangaVessels();
  }

  _buildBurigangaVessels() {
    const hullWhite = new THREE.MeshLambertMaterial({ color 0xeff2f5 });
    const trimGreen = new THREE.MeshLambertMaterial({ color 0x0b6e4f });
    const trimRed = new THREE.MeshLambertMaterial({ color 0xc92a3b });
    const woodMat = new THREE.MeshLambertMaterial({ color 0x6b4423 });
    const cargoMat = new THREE.MeshLambertMaterial({ color 0x4b5563 });

     Multi-deck Dhaka Passenger Launches (Sadarghat Iconic Vessels)
    for (let i = 0; i  8; i++) {
      const launch = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(34, 3.2, 10), i % 2 === 0  trimGreen  trimRed);
      hull.position.y = 1.6;
      launch.add(hull);

      const deck1 = new THREE.Mesh(new THREE.BoxGeometry(28, 3.4, 9.2), hullWhite);
      deck1.position.y = 4.9;
      launch.add(deck1);

      const deck2 = new THREE.Mesh(new THREE.BoxGeometry(22, 3.0, 8.4), hullWhite);
      deck2.position.y = 8.1;
      launch.add(deck2);

      const bridge = new THREE.Mesh(new THREE.BoxGeometry(8, 2.4, 6.2), i % 2 === 0  trimRed  trimGreen);
      bridge.position.set(8, 10.6, 0);
      launch.add(bridge);

      const moored = i  4;
      const x = moored  -70 + i  52  -900 + i  320;
      const z = moored  865  (i % 2 === 0  920  975);
      launch.position.set(x, 0, z);
      if (moored) launch.rotation.y = Math.PI  2;
      this.rootGroup.add(launch);

      this.riverVessels.push({
        mesh launch,
        moored,
        speed moored  0  (i % 2 === 0  7.5  -6.5),
        baseY 0,
        phase i  1.1
      });
    }

     Small Country Boats (Nouka) & Cargo Barges
    for (let i = 0; i  14; i++) {
      const boat = new THREE.Group();
      const isCargo = i % 3 === 0;
      if (isCargo) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(20, 2.4, 6.5), cargoMat);
        b.position.y = 1.1;
        boat.add(b);
        const sand = new THREE.Mesh(new THREE.BoxGeometry(12, 1.8, 5.2), new THREE.MeshLambertMaterial({ color 0xc7a77b }));
        sand.position.set(-1, 2.8, 0);
        boat.add(sand);
      } else {
        const b = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.0, 2.4), woodMat);
        b.position.y = 0.5;
        boat.add(b);
        const canopy = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 3.6, 6, 1, false, 0, Math.PI), this.matTinBlue);
        canopy.rotation.z = Math.PI  2;
        canopy.position.set(-0.5, 1.3, 0);
        boat.add(canopy);
      }

      const x = -1050 + i  165;
      const z = 895 + (i % 4)  28;
      boat.position.set(x, 0, z);
      this.rootGroup.add(boat);
      this.riverVessels.push({
        mesh boat,
        moored false,
        speed (i % 2 === 0  1  -1)  (isCargo  4.2  5.8),
        baseY 0,
        phase i  0.7
      });
    }
  }

  _buildRoadNetworkAndBridges() {
    const roadTex = this.graphics.createRoadTexture();

     Major North-South Arterials (width = 24m)
    MAJOR_ROADS.forEach((rx) = {
      const texNS = roadTex.clone();
      texNS.needsUpdate = true;
      texNS.repeat.set(1, 95);
      const mat = new THREE.MeshLambertMaterial({ map texNS });
      const road = new THREE.Mesh(new THREE.PlaneGeometry(24, WORLD_SIZE), mat);
      road.rotation.x = -Math.PI  2;
      road.position.set(rx, 0.06, 0);
      road.receiveShadow = true;
      this.rootGroup.add(road);
    });

     Major East-West Arterials (skip z=900 inside Buriganga River; z=900 is water)
    MAJOR_ROADS.forEach((rz) = {
      if (rz === 900) return;
      const texEW = roadTex.clone();
      texEW.needsUpdate = true;
      texEW.repeat.set(1, 95);
      const mat = new THREE.MeshLambertMaterial({ map texEW });
      const road = new THREE.Mesh(new THREE.PlaneGeometry(24, WORLD_SIZE), mat);
      road.rotation.x = -Math.PI  2;
      road.rotation.z = Math.PI  2;
      road.position.set(0, 0.07, rz);
      road.receiveShadow = true;
      this.rootGroup.add(road);
    });

     Secondary Connector Streets (width = 14m)
    const minorMat = new THREE.MeshLambertMaterial({ color 0x3b3f45 });
    MINOR_ROADS.forEach((pos) = {
       North-South minor (split around Buriganga so they end cleanly at embankments)
      const nsNorth = new THREE.Mesh(new THREE.PlaneGeometry(14, 2040), minorMat);
      nsNorth.rotation.x = -Math.PI  2;
      nsNorth.position.set(pos, 0.045, -180);
      this.rootGroup.add(nsNorth);

      const nsSouth = new THREE.Mesh(new THREE.PlaneGeometry(14, 160), minorMat);
      nsSouth.rotation.x = -Math.PI  2;
      nsSouth.position.set(pos, 0.045, 1120);
      this.rootGroup.add(nsSouth);

       East-West minor (skip inside Buriganga)
      if (pos  840  pos  1040) {
        const ew = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_SIZE, 14), minorMat);
        ew.rotation.x = -Math.PI  2;
        ew.position.set(0, 0.048, pos);
        this.rootGroup.add(ew);
      }
    });

     Iconic Dhaka Roundabouts (Gulshan Circle, Shapla Chattar Motijheel, Farmgate Circle)
    this._buildRoundabout(600, -600, 'গুলশান চত্বর', 'GULSHAN CIRCLE', 0x0f8a65);
    this._buildRoundabout(600, 300, 'শাপলা চত্বর', 'SHAPLA CHATTAR', 0xe8b93c);
    this._buildRoundabout(-300, -300, 'বিজয় সরণি', 'BIJOY SARANI', 0x2b6cb0);

     3 Buriganga River Bridges at x = -600, 0, 600 (z 830..1050)
    [-600, 0, 600].forEach((bx) = {
      this._buildArchBridge(bx, 940, 220, 26, 7.5, 0xd8dee4);
    });

     Hatirjheel Iconic White Bowstring Arch Bridge at x = 300 (z -250..30)
    this._buildArchBridge(300, -110, 280, 26, 6.5, 0xf4f7fa);

     Elevated Expressway Flyover along x = 0 (z -740..-160) with accessible ramps
    this._buildElevatedFlyover(0, -740, -160, 14, 8.0);

     Traffic Lights at Major Intersections
    this._buildTrafficLights();
  }

  _buildRoundabout(cx, cz, titleBn, titleEn, accentHex) {
    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 12, 1.0, 20),
      new THREE.MeshLambertMaterial({ color 0x3b7a45 })
    );
    island.position.set(cx, 0.5, cz);
    this.rootGroup.add(island);

    const monument = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 4.2, 8.5, 8),
      new THREE.MeshLambertMaterial({ color accentHex })
    );
    monument.position.set(cx, 5.2, cz);
    this.rootGroup.add(monument);

    const signMat = new THREE.MeshBasicMaterial({
      map this.graphics.createSignTexture(titleBn, titleEn, '#0d4a38')
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(10, 2.8, 0.4), signMat);
    sign.position.set(cx, 10.6, cz);
    this.rootGroup.add(sign);

    this.physics.addBoxCollider(cx - 10, cx + 10, cz - 10, cz + 10, 12, 'static');
  }

  _buildArchBridge(cx, cz, length, width, peakHeight, archColor) {
    const halfLen = length  2;
    const rampLen = 45;
    const deckMat = new THREE.MeshLambertMaterial({ color 0x3d4248 });
    const railMat = new THREE.MeshLambertMaterial({ color archColor });

     3-segment deck (North ramp, center span, South ramp)
    const centerLen = length - rampLen  2;
    const centerDeck = new THREE.Mesh(new THREE.BoxGeometry(width, 1.2, centerLen), deckMat);
    centerDeck.position.set(cx, peakHeight - 0.6, cz);
    centerDeck.receiveShadow = true;
    this.rootGroup.add(centerDeck);

    const rampSlopeAngle = Math.atan2(peakHeight, rampLen);
    const rampHyp = Math.hypot(rampLen, peakHeight);

    const northRamp = new THREE.Mesh(new THREE.BoxGeometry(width, 1.2, rampHyp), deckMat);
    northRamp.position.set(cx, peakHeight  2 - 0.6, cz - halfLen + rampLen  2);
    northRamp.rotation.x = -rampSlopeAngle;
    this.rootGroup.add(northRamp);

    const southRamp = new THREE.Mesh(new THREE.BoxGeometry(width, 1.2, rampHyp), deckMat);
    southRamp.position.set(cx, peakHeight  2 - 0.6, cz + halfLen - rampLen  2);
    southRamp.rotation.x = rampSlopeAngle;
    this.rootGroup.add(southRamp);

     Arches on both sides
    [-width  2 + 1.2, width  2 - 1.2].forEach((sideOffset) = {
      const archGeo = new THREE.TorusGeometry(centerLen  0.42, 0.9, 6, 20, Math.PI);
      const arch = new THREE.Mesh(archGeo, railMat);
      arch.rotation.y = Math.PI  2;
      arch.position.set(cx + sideOffset, peakHeight, cz);
      this.rootGroup.add(arch);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.3, centerLen), railMat);
      rail.position.set(cx + sideOffset, peakHeight + 0.65, cz);
      this.rootGroup.add(rail);
    });

     Support piers
    const pierMat = new THREE.MeshLambertMaterial({ color 0x767c82 });
    [-centerLen  0.38, 0, centerLen  0.38].forEach((zOff) = {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(width - 4, peakHeight, 4), pierMat);
      pier.position.set(cx, peakHeight  2, cz + zOff);
      this.rootGroup.add(pier);
    });

     Register smooth height function in PhysicsSystem
    this.physics.addElevatedSurface(
      cx - width  2,
      cx + width  2,
      cz - halfLen,
      cz + halfLen,
      (_x, z) = {
        const dz = Math.abs(z - cz);
        if (dz = centerLen  2) return peakHeight;
        const distFromEnd = Math.max(0, halfLen - dz);
        return (distFromEnd  rampLen)  peakHeight;
      }
    );
  }

  _buildElevatedFlyover(cx, zStart, zEnd, width, height) {
    const length = zEnd - zStart;
    const cz = (zStart + zEnd)  2;
    const rampLen = 70;
    const flatLen = length - rampLen  2;

    const deckMat = new THREE.MeshLambertMaterial({ color 0x454a52 });
    const concreteMat = new THREE.MeshLambertMaterial({ color 0x8f949a });

    const flat = new THREE.Mesh(new THREE.BoxGeometry(width, 1.4, flatLen), deckMat);
    flat.position.set(cx, height - 0.7, cz);
    this.rootGroup.add(flat);

    const angle = Math.atan2(height, rampLen);
    const hyp = Math.hypot(rampLen, height);

    const nRamp = new THREE.Mesh(new THREE.BoxGeometry(width, 1.4, hyp), deckMat);
    nRamp.position.set(cx, height  2 - 0.7, zStart + rampLen  2);
    nRamp.rotation.x = -angle;
    this.rootGroup.add(nRamp);

    const sRamp = new THREE.Mesh(new THREE.BoxGeometry(width, 1.4, hyp), deckMat);
    sRamp.position.set(cx, height  2 - 0.7, zEnd - rampLen  2);
    sRamp.rotation.x = angle;
    this.rootGroup.add(sRamp);

     Flyover Concrete Pillars (placed neatly on center median)
    for (let pz = zStart + rampLen + 25; pz  zEnd - rampLen; pz += 55) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(3.2, height, 3.2), concreteMat);
      pillar.position.set(cx, height  2, pz);
      this.rootGroup.add(pillar);
    }

     Side concrete guardrails
    [-width  2 + 0.4, width  2 - 0.4].forEach((side) = {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, flatLen), concreteMat);
      wall.position.set(cx + side, height + 0.5, cz);
      this.rootGroup.add(wall);
    });

    this.physics.addElevatedSurface(
      cx - width  2,
      cx + width  2,
      zStart,
      zEnd,
      (_x, z) = {
        if (z  zStart + rampLen) return ((z - zStart)  rampLen)  height;
        if (z  zEnd - rampLen) return ((zEnd - z)  rampLen)  height;
        return height;
      }
    );
  }

  _buildTrafficLights() {
    const poleGeo = new THREE.CylinderGeometry(0.18, 0.22, 6.2, 6);
    const boxGeo = new THREE.BoxGeometry(0.65, 1.8, 0.65);
    const redMatOn = new THREE.MeshBasicMaterial({ color 0xff3b3b });
    const greenMatOn = new THREE.MeshBasicMaterial({ color 0x22e584 });
    const darkMat = new THREE.MeshBasicMaterial({ color 0x26292e });
    const bulbGeo = new THREE.BoxGeometry(0.45, 0.45, 0.72);

     Place signal intersections along major grid intersections (excluding water)
    for (let ix = 0; ix  MAJOR_ROADS.length; ix++) {
      for (let iz = 0; iz  MAJOR_ROADS.length; iz++) {
        const x = MAJOR_ROADS[ix];
        const z = MAJOR_ROADS[iz];
        if (z === 900) continue;
         Skip inside Hatirjheel water
        if (x === 300 && z === 0) continue;

        const g = new THREE.Group();
        const px = x + 13.5;
        const pz = z + 13.5;

        const pole = new THREE.Mesh(poleGeo, this.matPole);
        pole.position.set(px, 3.1, pz);
        g.add(pole);

        const housing = new THREE.Mesh(boxGeo, this.matPole);
        housing.position.set(px, 5.6, pz);
        g.add(housing);

        const nsLamp = new THREE.Mesh(bulbGeo, greenMatOn);
        nsLamp.position.set(px, 5.9, pz);
        g.add(nsLamp);

        const ewLamp = new THREE.Mesh(bulbGeo, redMatOn);
        ewLamp.position.set(px, 5.2, pz);
        g.add(ewLamp);

        this.rootGroup.add(g);
        this.trafficLights.push({
          x,
          z,
          nsLamp,
          ewLamp,
          nsGreen (ix + iz) % 2 === 0,
          timer ((ix  3 + iz  5) % 10),
          redMatOn,
          greenMatOn,
          darkMat
        });
      }
    }
  }

  _buildAllLandmarks() {
    this._buildLalbaghFort(-720, 540);
    this._buildAhsanManzil(-220, 785);
    this._buildParliamentBuilding(-375, -245);
    this._buildDhakaUniversity(-55, 270);
    this._buildCurzonHall(115, 365);
    this._buildShaheedMinar(-35, 375);
    this._buildNationalMuseum(-95, 155);
    this._buildSadarghatTerminal(55, 815);
    this._buildDhakeshwariTemple(-515, 425);
    this._buildStarMosque(-320, 645);
    this._buildRamnaParkMonument(45, 145);
  }

  _addLandmarkSign(x, y, z, bn, en, bg = '#005940') {
    const mat = new THREE.MeshBasicMaterial({ map this.graphics.createSignTexture(bn, en, bg) });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(11, 3.2, 0.35), mat);
    mesh.position.set(x, y, z);
    this.rootGroup.add(mesh);
  }

  _buildLalbaghFort(x, z) {
    const g = new THREE.Group();
    const redBrick = new THREE.MeshLambertMaterial({ color 0xa64636 });
    const marble = new THREE.MeshLambertMaterial({ color 0xebe6dc });
    const domeGreen = new THREE.MeshLambertMaterial({ color 0x2c6e58 });

     Fort Perimeter Walls with South Gate opening
    const wallN = new THREE.Mesh(new THREE.BoxGeometry(76, 6.5, 3.5), redBrick);
    wallN.position.set(0, 3.25, -36);
    g.add(wallN);

    const wallW = new THREE.Mesh(new THREE.BoxGeometry(3.5, 6.5, 74), redBrick);
    wallW.position.set(-38, 3.25, 0);
    g.add(wallW);

    const wallE = new THREE.Mesh(new THREE.BoxGeometry(3.5, 6.5, 74), redBrick);
    wallE.position.set(38, 3.25, 0);
    g.add(wallE);

     Gatehouse towers
    [-12, 12].forEach((gx) = {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 10, 8), redBrick);
      tower.position.set(gx, 5, 36);
      g.add(tower);
    });

     Tomb of Pari Bibi (Center Monument)
    const base = new THREE.Mesh(new THREE.BoxGeometry(20, 7.5, 20), marble);
    base.position.set(0, 3.75, 0);
    base.castShadow = true;
    g.add(base);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(6.5, 14, 10, 0, Math.PI  2, 0, Math.PI  2), domeGreen);
    dome.position.set(0, 7.5, 0);
    g.add(dome);

     Diwan-i-Aam Hall
    const hall = new THREE.Mesh(new THREE.BoxGeometry(26, 8, 12), redBrick);
    hall.position.set(-14, 4, -18);
    g.add(hall);

    g.position.set(x, 0, z);
    this.rootGroup.add(g);
    this._addLandmarkSign(x, 12.5, z + 37, 'লালবাগ কেল্লা', 'LALBAGH FORT (1678)', '#7c2d23');
    this.physics.addBoxCollider(x - 10, x + 10, z - 10, z + 10, 14, 'static');
    this.physics.addBoxCollider(x - 39, x - 36, z - 37, z + 37, 8, 'static');
    this.physics.addBoxCollider(x + 36, x + 39, z - 37, z + 37, 8, 'static');
  }

  _buildAhsanManzil(x, z) {
    const g = new THREE.Group();
    const pinkMat = new THREE.MeshLambertMaterial({ color 0xd96b7c });
    const trimMat = new THREE.MeshLambertMaterial({ color 0xf7e6e9 });

     Main Pink Palace Wing
    const body = new THREE.Mesh(new THREE.BoxGeometry(56, 12, 22), pinkMat);
    body.position.set(0, 6, 0);
    body.castShadow = true;
    g.add(body);

     Grand Dome
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 5.5, 16), trimMat);
    drum.position.set(0, 14.5, 0);
    g.add(drum);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(7.3, 16, 12, 0, Math.PI  2, 0, Math.PI  2), pinkMat);
    dome.position.set(0, 17, 0);
    g.add(dome);

     Grand Front Staircase facing Buriganga
    const stairs = new THREE.Mesh(new THREE.BoxGeometry(16, 4.5, 10), trimMat);
    stairs.position.set(0, 2.25, 14);
    g.add(stairs);

    g.position.set(x, 0, z);
    this.rootGroup.add(g);
    this._addLandmarkSign(x, 15, z + 14, 'আহসান মঞ্জিল', 'AHSAN MANZIL PALACE', '#9e2a47');
    this.physics.addBoxCollider(x - 28, x + 28, z - 11, z + 11, 20, 'static');
  }

  _buildParliamentBuilding(x, z) {
    const g = new THREE.Group();
    const concrete = new THREE.MeshLambertMaterial({ color 0xc2c5c8 });
    const darkCutout = new THREE.MeshLambertMaterial({ color 0x2b3137 });
    const waterPool = new THREE.MeshLambertMaterial({ color 0x2a7d91 });

     Crescent Reflecting Lake around Complex
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(118, 104), waterPool);
    pool.rotation.x = -Math.PI  2;
    pool.position.y = 0.08;
    g.add(pool);

     Central Octagonal Concrete Assembly Chamber
    const center = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 34, 8), concrete);
    center.position.set(0, 17, 0);
    center.castShadow = true;
    g.add(center);

     Outer Architectural Blocks with Geometric Cutouts (Louis Kahn motif)
    const angles = [0, Math.PI  2, Math.PI, (3  Math.PI)  2];
    angles.forEach((a) = {
      const bx = Math.cos(a)  26;
      const bz = Math.sin(a)  26;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(20, 26, 20), concrete);
      wing.position.set(bx, 13, bz);
      g.add(wing);

      const cutout = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 1.5, 3), darkCutout);
      cutout.rotation.x = Math.PI  2;
      cutout.position.set(bx  1.38, 14, bz  1.38);
      cutout.lookAt(bx  2, 14, bz  2);
      g.add(cutout);
    });

     Entry Plaza Causeway
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 46), concrete);
    plaza.position.set(0, 0.6, 38);
    g.add(plaza);

    g.position.set(x, 0, z);
    this.rootGroup.add(g);
    this._addLandmarkSign(x, 12, z + 56, 'জাতীয় সংসদ ভবন', 'NATIONAL PARLIAMENT HOUSE', '#1c445c');
    this.physics.addBoxCollider(x - 36, x + 36, z - 36, z + 36, 36, 'static');
  }

  _buildDhakaUniversity(x, z) {
    const g = new THREE.Group();
    const cream = new THREE.MeshLambertMaterial({ color 0xe3dccb });
    const accent = new THREE.MeshLambertMaterial({ color 0x0b6e4f });

     Arts Faculty & TSC Complex
    const main = new THREE.Mesh(new THREE.BoxGeometry(46, 15, 22), cream);
    main.position.set(0, 7.5, 0);
    main.castShadow = true;
    g.add(main);

    const portico = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 8), accent);
    portico.position.set(0, 3, 13);
    g.add(portico);

     Raju Memorial Sculpture Pedestal
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(5, 6, 2.2, 12), new THREE.MeshLambertMaterial({ color 0x8a8f94 }));
    ped.position.set(28, 1.1, 14);
    g.add(ped);

    g.position.set(x, 0, z);
    this.rootGroup.add(g);
    this._addLandmarkSign(x, 17, z + 12, 'ঢাকা বিশ্ববিদ্যালয়', 'DHAKA UNIVERSITY (TSC)', '#005e44');
    this.physics.addBoxCollider(x - 23, x + 23, z - 11, z + 11, 16, 'static');
  }

  _buildCurzonHall(x, z) {
    const g = new THREE.Group();
    const redBrick = new THREE.MeshLambertMaterial({ color 0x9e362b });
    const whiteTrim = new THREE.MeshLambertMaterial({ color 0xf4ece4 });

    const hall = new THREE.Mesh(new THREE.BoxGeometry(50, 14, 22), redBrick);
    hall.position.set(0, 7, 0);
    hall.castShadow = true;
    g.add(hall);

     Indo-Saracenic Domes along roofline
    [-18, 0, 18].forEach((dx, i) = {
      const r = i === 1  5.2  3.2;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10, 0, Math.PI  2, 0, Math.PI  2), whiteTrim);
      dome.position.set(dx, 14, 0);
      g.add(dome);
    });

    g.position.set(x, 0, z);
    this.rootGroup.add(g);
    this._addLandmarkSign(x, 18.5, z + 12, 'কার্জন হল', 'CURZON HALL (1904)', '#7d241c');
    this.physics.addBoxCollider(x - 25, x + 25, z - 11, z + 11, 16, 'static');
  }

  _buildShaheedMinar(x, z) {
    const g = new THREE.Group();
    const whiteMarble = new THREE.MeshLambertMaterial({ color 0xf5f7f8 });
    const redSun = new THREE.MeshLambertMaterial({ color 0xe6293d });

     Elevated Platform
    const base = new THREE.Mesh(new THREE.BoxGeometry(24, 1.4, 16), whiteMarble);
    base.position.set(0, 0.7, 0);
    g.add(base);

     Iconic Crimson Sun Disc behind pillars
    const sun = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.5, 24), redSun);
    sun.rotation.x = Math.PI  2;
    sun.position.set(0, 7.6, -2.5);
    g.add(sun);

     Central bent tall pillar + 4 flanking white columns
    const centerPillar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 13.5, 0.9), whiteMarble);
    centerPillar.position.set(0, 8.0, 0);
    centerPillar.castShadow = true;
    g.add(centerPillar);

    const bentTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.2, 0.9), whiteMarble);
    bentTop.position.set(0, 15.2, 1.4);
    bentTop.rotation.x = 0.58;
    g.add(bentTop);

    [-6.4, -3.5, 3.5, 6.4].forEach((px, idx) = {
      const h = (idx === 1  idx === 2)  10.5  8.2;
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.7, h, 0.8), whiteMarble);
      col.position.set(px, 1.4 + h  2, 0.4);
      g.add(col);
    });

    g.position.set(x, 0, z);
    this.rootGroup.add(g);
    this._addLandmarkSign(x, 19.5, z - 3, 'কেন্দ্রীয় শহীদ মিনার', 'CENTRAL SHAHEED MINAR', '#8c1622');
    this.physics.addBoxCollider(x - 10, x + 10, z - 6, z + 4, 15, 'static');
  }

  _buildNationalMuseum(x, z) {
    const g = new THREE.Group();
    const stone = new THREE.MeshLambertMaterial({ color 0xd8d2c7 });
    const glass = new THREE.MeshLambertMaterial({ color 0x355c70 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(44, 16, 26), stone);
    body.position.set(0, 8, 0);
    g.add(body);

    const facade = new THREE.Mesh(new THREE.BoxGeometry(34, 9, 1.2), glass);
    facade.position.set(0, 8.5, 13.2);
    g.add(facade);

    g.position.set(x, 0, z);
    this.rootGroup.add(g);
    this._addLandmarkSign(x, 18.5, z + 13.5, 'বাংলাদেশ জাতীয় জাদুঘর', 'NATIONAL MUSEUM', '#284a63');
    this.physics.addBoxCollider(x - 22, x + 22, z - 13, z + 13, 18, 'static');
  }

  _buildSadarghatTerminal(x, z) {
    const g = new THREE.Group();
    const conc = new THREE.MeshLambertMaterial({ color 0xd1cec6 });
    const roofBlue = new THREE.MeshLambertMaterial({ color 0x165b7d });

    const terminal = new THREE.Mesh(new THREE.BoxGeometry(72, 11, 20), conc);
    terminal.position.set(0, 5.5, 0);
    g.add(terminal);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(76, 1.8, 24), roofBlue);
    canopy.position.set(0, 11.8, 1);
    g.add(canopy);

     Pontoon Gangways reaching into Buriganga
    [-22, 0, 22].forEach((px) = {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(6, 1.2, 26), this.matRoof);
      pier.position.set(px, 0.7, 22);
      g.add(pier);
    });

    g.position.set(x, 0, z);
    this.rootGroup.add(g);
    this._addLandmarkSign(x, 15.5, z - 11, 'সদরঘাট লঞ্চ টার্মিনাল', 'SADARGHAT RIVER PORT', '#0d4e6b');
    this.physics.addBoxCollider(x - 36, x + 36, z - 10, z + 10, 14, 'static');
  }

  _buildDhakeshwariTemple(x, z) {
    const g = new THREE.Group();
    const ochre = new THREE.MeshLambertMaterial({ color 0xe6a15c });
    const redAccent = new THREE.MeshLambertMaterial({ color 0xb8332a });

    const sanctum = new THREE.Mesh(new THREE.BoxGeometry(28, 7, 16), ochre);
    sanctum.position.set(0, 3.5, 0);
    g.add(sanctum);

     Iconic Triple Shikhara Spires
    [-8, 0, 8].forEach((sx, i) = {
      const h = i === 1  11  8;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(3.4, h, 8), redAccent);
      spire.position.set(sx, 7 + h  2, 0);
      g.add(spire);
    });

    g.position.set(x, 0, z);
    this.rootGroup.add(g);
    this._addLandmarkSign(x, 19.5, z + 9, 'ঢাকেশ্বরী জাতীয় মন্দির', 'DHAKESHWARI TEMPLE', '#9c3621');
    this.physics.addBoxCollider(x - 14, x + 14, z - 8, z + 8, 15, 'static');
  }

  _buildStarMosque(x, z) {
    const g = new THREE.Group();
    const marble = new THREE.MeshLambertMaterial({ color 0xf0f4f8 });
    const starBlue = new THREE.MeshLambertMaterial({ color 0x1d5fa7 });

    const hall = new THREE.Mesh(new THREE.BoxGeometry(28, 9, 18), marble);
    hall.position.set(0, 4.5, 0);
    g.add(hall);

     5 White & Blue-Star Domes
    [-9, -4.5, 0, 4.5, 9].forEach((dx, i) = {
      const r = i === 2  4.2  2.6;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10, 0, Math.PI  2, 0, Math.PI  2), i % 2 === 0  marble  starBlue);
      dome.position.set(dx, 9, 0);
      g.add(dome);
    });

    g.position.set(x, 0, z);
    this.rootGroup.add(g);
    this._addLandmarkSign(x, 15.5, z + 10, 'তারা মসজিদ', 'STAR MOSQUE (OLD DHAKA)', '#184b85');
    this.physics.addBoxCollider(x - 14, x + 14, z - 9, z + 9, 14, 'static');
  }

  _buildRamnaParkMonument(x, z) {
    const g = new THREE.Group();
     Ramna Pond + Ramna Batamul Banyan Tree Canopy
    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(28, 20),
      new THREE.MeshLambertMaterial({ color 0x267580 })
    );
    pond.rotation.x = -Math.PI  2;
    pond.position.set(-18, 0.06, 0);
    g.add(pond);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.8, 8, 8), this.matTrunk);
    trunk.position.set(24, 4, 8);
    g.add(trunk);

    const crown = new THREE.Mesh(new THREE.SphereGeometry(11, 10, 8), this.matFoliage);
    crown.scale.set(1.2, 0.7, 1.2);
    crown.position.set(24, 10.5, 8);
    g.add(crown);

    g.position.set(x, 0, z);
    this.rootGroup.add(g);
    this._addLandmarkSign(x + 24, 18.5, z + 18, 'রমনা পার্ক ও বটমূল', 'RAMNA PARK', '#1b633c');
  }

  _buildInteractiveShops() {
    const shopDefs = [
      { id 'tea_tsc', name 'TSC Mama Cha Stall (মামার চায়ের দোকান)', type 'tea', x -18, z 312, district 'university' },
      { id 'biryani_old', name 'Old Dhaka Kacchi & Biryani House', type 'food', x -245, z 612, district 'old_dhaka' },
      { id 'new_market_cloth', name 'New Market Fashion & Gear', type 'market', x -338, z 332, district 'new_market' },
      { id 'fuel_farmgate', name 'Padma Petrol & Auto Repair', type 'repair', x -332, z -280, district 'farmgate' },
      { id 'gulshan_cafe', name 'Gulshan Coffee & Snacks', type 'tea', x 562, z -565, district 'gulshan' },
      { id 'motijheel_auto', name 'Motijheel Express Auto Service', type 'repair', x 565, z 335, district 'motijheel' },
      { id 'sadarghat_food', name 'Sadarghat Riverfront Hotel', type 'food', x 18, z 790, district 'sadarghat' },
      { id 'uttara_mart', name 'Uttara Sector 7 Super Mart', type 'market', x -265, z -870, district 'uttara' },
      { id 'mirpur_repair', name 'Mirpur 10 Mechanics & Fuel', type 'repair', x -870, z -565, district 'mirpur' },
      { id 'dhanmondi_food', name 'Dhanmondi Fuchka & Chotpoti', type 'food', x -332, z 32, district 'dhanmondi' }
    ];

    const stallGeo = new THREE.BoxGeometry(8, 3.8, 5);
    const awningGeo = new THREE.BoxGeometry(8.8, 0.5, 6.2);
    const markerGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.16, 16);
    const markerMat = new THREE.MeshBasicMaterial({ color 0xfb923c, transparent true, opacity 0.78 });

    shopDefs.forEach((s) = {
      const g = new THREE.Group();
      const bodyMat = s.type === 'repair'  this.matTinBlue  (s.type === 'food'  this.matTinRed  this.matTinGreen);
      const body = new THREE.Mesh(stallGeo, bodyMat);
      body.position.y = 1.9;
      g.add(body);

      const awning = new THREE.Mesh(awningGeo, new THREE.MeshLambertMaterial({ color 0xf5b942 }));
      awning.position.set(0, 3.9, 0.5);
      g.add(awning);

      const signMat = new THREE.MeshBasicMaterial({
        map this.graphics.createSignTexture(
          s.type === 'tea'  'চা ও নাস্তা'  s.type === 'repair'  'পেট্রোল ও সার্ভিস'  s.type === 'food'  'বিরিয়ানি ও খাবার'  'ঢাকা মার্কেট',
          s.name.slice(0, 26).toUpperCase(),
          '#114b3a'
        )
      });
      const sign = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.8, 0.25), signMat);
      sign.position.set(0, 5.1, 2.5);
      g.add(sign);

      const ring = new THREE.Mesh(markerGeo, markerMat);
      ring.position.set(0, 0.1, 4.4);
      g.add(ring);

      g.position.set(s.x, 0, s.z);
      this.rootGroup.add(g);
      this.physics.addBoxCollider(s.x - 4.2, s.x + 4.2, s.z - 2.6, s.z + 2.6, 5, 'static');

      this.shops.push({
        ...s,
        interactX s.x,
        interactZ s.z + 4.4
      });
    });
  }

  _buildDistantLODSkyline() {
     Ultra-fast single-draw-call InstancedMesh representing distant city skyline across all 5.76 km²
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const lodMat = new THREE.MeshLambertMaterial({ color 0x7d8a92 });
    const samples = [];

    for (let sx = 0; sx  SECTORS_PER_AXIS; sx++) {
      for (let sz = 0; sz  SECTORS_PER_AXIS; sz++) {
        const cx = -WORLD_HALF + (sx + 0.5)  SECTOR_SIZE;
        const cz = -WORLD_HALF + (sz + 0.5)  SECTOR_SIZE;
        if (cz  820 && cz  1050) continue;  Buriganga
        if (cx  160 && cx  580 && cz  -260 && cz  40) continue;  Hatirjheel

        const district = this.getDistrictAt(cx, cz);
        const rng = seededRandom(sx  73856093 ^ sz  19349663);
        const tall = district.style === 'glass_tower'  district.style === 'commercial';
        const count = tall  2  1;

        for (let i = 0; i  count; i++) {
          const ox = cx + (rng() - 0.5)  90;
          const oz = cz + (rng() - 0.5)  90;
          if (this._isNearRoadOrLandmark(ox, oz, 28)) continue;
          const w = 18 + rng()  14;
          const d = 18 + rng()  14;
          const h = tall  26 + rng()  34  12 + rng()  16;
          samples.push({ x ox, z oz, w, d, h });
        }
      }
    }

    const inst = new THREE.InstancedMesh(boxGeo, lodMat, samples.length);
    const dummy = new THREE.Object3D();
    samples.forEach((s, i) = {
      dummy.position.set(s.x, s.h  2, s.z);
      dummy.scale.set(s.w, s.h, s.d);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.frustumCulled = false;
    this.lodSkyline = inst;
    this.rootGroup.add(inst);
  }

  _isNearRoadOrLandmark(x, z, margin = 20) {
     Major roads
    for (let i = 0; i  MAJOR_ROADS.length; i++) {
      if (Math.abs(x - MAJOR_ROADS[i])  15 + margin  0.5) return true;
      if (MAJOR_ROADS[i] !== 900 && Math.abs(z - MAJOR_ROADS[i])  15 + margin  0.5) return true;
    }
     Minor roads
    for (let i = 0; i  MINOR_ROADS.length; i++) {
      if (Math.abs(x - MINOR_ROADS[i])  9 + margin  0.4) return true;
      if (Math.abs(z - MINOR_ROADS[i])  9 + margin  0.4) return true;
    }
     Buriganga & Hatirjheel & Ramna Park
    if (z  820 && z  1060) return true;
    if (x  160 && x  580 && z  -265 && z  45) return true;
    if (x  -80 && x  170 && z  35 && z  255) return true;

     Landmarks clearance
    for (let i = 0; i  LANDMARKS.length; i++) {
      const lm = LANDMARKS[i];
      if (Math.hypot(x - lm.x, z - lm.z)  lm.radius + margin) return true;
    }
     Shops clearance
    for (let i = 0; i  this.shops.length; i++) {
      const sh = this.shops[i];
      if (Math.hypot(x - sh.x, z - sh.z)  16 + margin  0.3) return true;
    }
    return false;
  }

  _buildSector(sx, sz) {
    const key = `${sx},${sz}`;
    const group = new THREE.Group();
    const minX = -WORLD_HALF + sx  SECTOR_SIZE;
    const minZ = -WORLD_HALF + sz  SECTOR_SIZE;
    const cx = minX + SECTOR_SIZE  2;
    const cz = minZ + SECTOR_SIZE  2;
    const district = this.getDistrictAt(cx, cz);
    const rng = seededRandom((sx + 1)  928371 ^ (sz + 1)  689287);

    const styleMats = this.bldgMaterials[district.style]  this.bldgMaterials.modern_res;
    const isWaterSector = cz  840 && cz  1040;

    if (!isWaterSector) {
       Deterministic grid of urban lots inside the 150m x 150m sector
      const lotsPerRow = district.style === 'heritage'  district.style === 'market'  4  3;
      const step = SECTOR_SIZE  lotsPerRow;

      for (let gx = 0; gx  lotsPerRow; gx++) {
        for (let gz = 0; gz  lotsPerRow; gz++) {
          const bx = minX + (gx + 0.5)  step + (rng() - 0.5)  6;
          const bz = minZ + (gz + 0.5)  step + (rng() - 0.5)  6;

          if (this._isNearRoadOrLandmark(bx, bz, 14)) continue;

           Height & footprint tuned per Dhaka district identity
          let w = 15 + rng()  11;
          let d = 15 + rng()  11;
          let h = 11 + rng()  16;

          if (district.style === 'glass_tower') {
            h = 26 + rng()  40;
            w = 18 + rng()  10;
            d = 18 + rng()  10;
          } else if (district.style === 'upscale'  district.style === 'commercial') {
            h = 18 + rng()  26;
          } else if (district.style === 'heritage'  district.style === 'market') {
            w = 12 + rng()  8;
            d = 12 + rng()  8;
            h = 9 + rng()  12;
          } else if (district.style === 'industrial') {
            w = 22 + rng()  14;
            d = 18 + rng()  10;
            h = 8 + rng()  6;
          } else if (district.style === 'campus') {
            h = 10 + rng()  10;
          }

          const mat = styleMats[Math.floor(rng()  styleMats.length)];
          const geo = this.graphics.getGeometry('unit_box', () = new THREE.BoxGeometry(1, 1, 1));
          const mesh = new THREE.Mesh(geo, mat);
          mesh.scale.set(w, h, d);
          mesh.position.set(bx, h  2, bz);
          mesh.castShadow = h  14;
          mesh.receiveShadow = true;
          group.add(mesh);

           Rooftop Dhaka Water Tank  Shed detail on residentialheritage buildings
          if (rng()  0.55 && district.style !== 'glass_tower') {
            const tank = new THREE.Mesh(
              this.graphics.getGeometry('unit_cyl', () = new THREE.CylinderGeometry(1, 1, 1, 8)),
              this.matRoof
            );
            tank.scale.set(1.6, 2.2, 1.6);
            tank.position.set(bx + w  0.2, h + 1.1, bz - d  0.2);
            group.add(tank);
          }

           Bangla street shop signboard on ground floor facing nearest road
          if (rng()  0.36 && (district.style === 'market'  district.style === 'commercial'  district.style === 'heritage'  district.style === 'dense_res')) {
            const signDef = BANGLA_SIGNS[Math.floor(rng()  BANGLA_SIGNS.length)];
            const signMat = this.graphics.getMaterial(`sign_m_${signDef.en}`, () = new THREE.MeshBasicMaterial({
              map this.graphics.createSignTexture(signDef.bn, signDef.en, signDef.bg)
            }));
            const signMesh = new THREE.Mesh(
              this.graphics.getGeometry('sign_board', () = new THREE.BoxGeometry(6.8, 1.9, 0.28)),
              signMat
            );
            signMesh.position.set(bx, 4.0, bz + d  2 + 0.25);
            group.add(signMesh);
          }

           Register sector building collider in PhysicsSystem
          this.physics.addBoxCollider(
            bx - w  2,
            bx + w  2,
            bz - d  2,
            bz + d  2,
            h,
            key
          );
        }
      }

       Roadside Trees & Streetlamps inside sector (low poly, shared geometries)
      const trunkGeo = this.graphics.getGeometry('trunk_geo', () = new THREE.CylinderGeometry(0.28, 0.42, 3.8, 6));
      const leafGeo = this.graphics.getGeometry('leaf_geo', () = new THREE.SphereGeometry(2.6, 7, 6));
      const poleGeo = this.graphics.getGeometry('lamp_pole_geo', () = new THREE.CylinderGeometry(0.12, 0.16, 6.8, 5));
      const bulbGeo = this.graphics.getGeometry('lamp_bulb_geo', () = new THREE.BoxGeometry(0.7, 0.26, 0.4));

      for (let i = 0; i  6; i++) {
        const tx = minX + 12 + rng()  (SECTOR_SIZE - 24);
        const tz = minZ + 12 + rng()  (SECTOR_SIZE - 24);
        if (this.physics.isPointBlocked(tx, tz, 3.5)) continue;
         Skip directly on road asphalt
        let onRoad = false;
        for (let r = 0; r  MAJOR_ROADS.length; r++) {
          if (Math.abs(tx - MAJOR_ROADS[r])  13  Math.abs(tz - MAJOR_ROADS[r])  13) onRoad = true;
        }
        if (onRoad) continue;

        const trunk = new THREE.Mesh(trunkGeo, this.matTrunk);
        trunk.position.set(tx, 1.9, tz);
        group.add(trunk);

        const leaves = new THREE.Mesh(leafGeo, this.matFoliage);
        leaves.position.set(tx, 4.9, tz);
        group.add(leaves);
      }

       3 Streetlights per sector along nearest major arterial shoulder
      for (let r = 0; r  MAJOR_ROADS.length; r++) {
        const roadX = MAJOR_ROADS[r];
        if (roadX = minX && roadX = minX + SECTOR_SIZE) {
          for (let lz = minZ + 25; lz  minZ + SECTOR_SIZE; lz += 55) {
            if (lz  830 && lz  1050) continue;
            const pole = new THREE.Mesh(poleGeo, this.matPole);
            pole.position.set(roadX + 13.4, 3.4, lz);
            group.add(pole);

            const bulb = new THREE.Mesh(bulbGeo, this.matBulb);
            bulb.position.set(roadX + 12.6, 6.75, lz);
            group.add(bulb);
          }
        }
      }
    }

    this.rootGroup.add(group);
    this.loadedSectors.set(key, group);
  }

  _unloadSector(key) {
    const group = this.loadedSectors.get(key);
    if (!group) return;
    this.rootGroup.remove(group);
    this.loadedSectors.delete(key);
    this.physics.removeGroup(key);
  }

  updateStreaming(playerX, playerZ, force = false) {
    const sx = Math.max(0, Math.min(SECTORS_PER_AXIS - 1, Math.floor((playerX + WORLD_HALF)  SECTOR_SIZE)));
    const sz = Math.max(0, Math.min(SECTORS_PER_AXIS - 1, Math.floor((playerZ + WORLD_HALF)  SECTOR_SIZE)));

    if (!force && sx === this.lastPlayerSector.sx && sz === this.lastPlayerSector.sz) {
      return;
    }
    this.lastPlayerSector.sx = sx;
    this.lastPlayerSector.sz = sz;

    const radius = this.graphics.streamRadius  3;
    const needed = new Set();

    for (let dx = -radius; dx = radius; dx++) {
      for (let dz = -radius; dz = radius; dz++) {
        const nx = sx + dx;
        const nz = sz + dz;
        if (nx  0  nx = SECTORS_PER_AXIS  nz  0  nz = SECTORS_PER_AXIS) continue;
        const key = `${nx},${nz}`;
        needed.add(key);
        if (!this.loadedSectors.has(key)) {
          this._buildSector(nx, nz);
        }
      }
    }

     Unload sectors outside radius to keep memory flat
    for (const key of this.loadedSectors.keys()) {
      if (!needed.has(key)) {
        this._unloadSector(key);
      }
    }

    this.activeSectorCount = this.loadedSectors.size;
  }

  update(dt, playerX, playerZ) {
     Stream sectors seamlessly around player
    this.updateStreaming(playerX, playerZ, false);

     Animate water drift
    for (let i = 0; i  this.waterMeshes.length; i++) {
      this.waterMeshes[i].tex.offset.x = (this.waterMeshes[i].tex.offset.x + dt  0.04) % 1;
    }

     Animate Buriganga passenger launches & country boats
    const t = performance.now()  0.002;
    for (let i = 0; i  this.riverVessels.length; i++) {
      const v = this.riverVessels[i];
      v.mesh.position.y = v.baseY + Math.sin(t + v.phase)  0.16;
      if (!v.moored) {
        v.mesh.position.x += v.speed  dt;
        if (v.mesh.position.x  1140) v.mesh.position.x = -1140;
        if (v.mesh.position.x  -1140) v.mesh.position.x = 1140;
      }
    }

     Cycle Traffic Signals every 10 seconds
    for (let i = 0; i  this.trafficLights.length; i++) {
      const tl = this.trafficLights[i];
      tl.timer += dt;
      if (tl.timer = 10) {
        tl.timer = 0;
        tl.nsGreen = !tl.nsGreen;
        tl.nsLamp.material = tl.nsGreen  tl.greenMatOn  tl.redMatOn;
        tl.ewLamp.material = tl.nsGreen  tl.redMatOn  tl.greenMatOn;
      }
    }
  }

  isSignalRedForAxis(x, z, axis) {
    for (let i = 0; i  this.trafficLights.length; i++) {
      const tl = this.trafficLights[i];
      if (Math.abs(tl.x - x)  26 && Math.abs(tl.z - z)  26) {
        return axis === 'NS'  !tl.nsGreen  tl.nsGreen;
      }
    }
    return false;
  }

  getDistrictAt(x, z) {
     Check specific districts before broad riverfrontindustrial fallbacks
    for (let i = 0; i  DISTRICTS.length; i++) {
      const d = DISTRICTS[i];
      if (x = d.minX && x = d.maxX && z = d.minZ && z = d.maxZ) {
        return d;
      }
    }
    return DISTRICTS[11];  University District fallback
  }

  getNearestLandmark(x, z) {
    let best = LANDMARKS[0];
    let bestDist = Infinity;
    for (let i = 0; i  LANDMARKS.length; i++) {
      const lm = LANDMARKS[i];
      const dist = Math.hypot(x - lm.x, z - lm.z);
      if (dist  bestDist) {
        bestDist = dist;
        best = lm;
      }
    }
    return { landmark best, distance bestDist };
  }

  getNearestShop(x, z, maxRange = 7.5) {
    let best = null;
    let bestDist = maxRange;
    for (let i = 0; i  this.shops.length; i++) {
      const s = this.shops[i];
      const dist = Math.hypot(x - s.interactX, z - s.interactZ);
      if (dist  bestDist) {
        bestDist = dist;
        best = s;
      }
    }
    return best;
  }
}