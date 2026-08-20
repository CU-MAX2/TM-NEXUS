/**
 * High-Fidelity Anatomical 3D Mannequin & RPG Life Evolution Engine (Three.js WebGL)
 * Exactly reproduces the Sleek Matte-White Human Mannequin standing in a Studio Environment,
 * combined with interactive 360° inspection, body-part raycasting hotspots, and layered 
 * RPG Skill Evolutions (5 Dimensions).
 *
 * 5 Skill Dimensions:
 * 1. Physical (ශාරීරික) -> Muscular Fit Stance Scaling, Broad Shoulders & Kinetic Ground Aura
 * 2. Learning (ඉගෙනීම) -> Neural Synaptic Nodes & Holographic Orbiting Constellation Ring
 * 3. Mental (මානසික) -> Radiant Internal Chest Chakra Core & Luminous Zen Halo Ring
 * 4. Health (සෞඛ්‍ය) -> Translucent Vital Emerald Bio-Shield Dome
 * 5. Productivity (කාර්යක්ෂමතාව) -> Swirling Solar Energy Shroud Ribbons
 */

class Avatar3DManager {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.avatarGroup = null;
    this.mannequinGroup = null;
    this.bodyMeshes = [];
    
    // Skill Visuals
    this.neuralNodes = null;
    this.hologramRing = null;
    this.heartChakraGroup = null;
    this.haloMesh = null;
    this.healthShield = null;
    this.shroudGroup = null;
    this.groundPulseRing = null;
    this.groundShadow = null;
    
    // Interaction & Animation State
    this.isDragging = false;
    this.prevMousePos = { x: 0, y: 0 };
    this.targetRotationY = 0;
    this.targetRotationX = 0;
    this.currentRotationY = 0;
    this.currentRotationX = 0;
    this.autoRotate = true;
    this.rotationSpeed = 0.006;
    this.clock = null;
    this.raycaster = new THREE.Raycaster();
    this.mouseVec = new THREE.Vector2(-1000, -1000);
    this.hoveredPart = null;
    this.studioTheme = 'studio'; // 'studio' | 'cosmic'

    // Evolution Stats
    this.level = 2;
    this.categoryLevels = {
      mental: 2,
      learning: 3,
      physical: 1,
      health: 2,
      work: 3
    };
  }

  init() {
    if (!this.container || typeof THREE === 'undefined') return;

    const width = this.container.clientWidth || 420;
    const height = this.container.clientHeight || 460;

    this.container.innerHTML = '';
    this.container.style.position = 'relative';
    this.container.style.overflow = 'hidden';

    // 1. Scene Setup
    this.scene = new THREE.Scene();

    // 2. Camera Setup (Positioned for full-body view matching the reference photo)
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
    this.camera.position.set(0, 0.5, 3.8);
    this.camera.lookAt(0, 0.45, 0);

    // 3. WebGL Renderer with High-End Color & Shading
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();

    // 4. Create Studio Lighting & Environment
    this.setupStudioLighting();

    // 5. Build Anatomically Sculpted White Mannequin
    this.buildSleekMannequin();

    // 6. Build Ground Contact Shadow & Studio Pedestal
    this.buildStudioGround();

    // 7. Build RPG Skill Evolution Layers
    this.buildRPGEvolutionLayers();

    // 8. Bind Interactive Events (Orbit, Drag, Raycasting Hover, Touch)
    this.bindEvents();

    // 9. Initial Evolution Sync
    this.updateEvolution(this.categoryLevels, this.level);

    // 10. Start Animation Loop
    this.animate();
  }

  setupStudioLighting() {
    // Ambient Light (Soft base illumination)
    this.ambientLight = new THREE.AmbientLight(0xf8fafc, 0.75);
    this.scene.add(this.ambientLight);

    // Key Light (Main soft directional light from upper front-left)
    this.keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    this.keyLight.position.set(2.8, 4.5, 3.2);
    this.scene.add(this.keyLight);

    // Fill Light (Soft cool light from upper front-right to soften shadows)
    this.fillLight = new THREE.DirectionalLight(0xe0e7ff, 0.65);
    this.fillLight.position.set(-2.6, 2.8, 2.4);
    this.scene.add(this.fillLight);

    // Rim / Hair Light (Crisp back-light giving edge definition like studio photography)
    this.rimLight = new THREE.DirectionalLight(0xffffff, 0.95);
    this.rimLight.position.set(0, 3.5, -3.2);
    this.scene.add(this.rimLight);

    // Chest Internal Glow Light (for Mental / Heart chakra)
    this.heartLight = new THREE.PointLight(0xf59e0b, 0, 4);
    this.heartLight.position.set(0, 0.95, 0.2);
    this.scene.add(this.heartLight);
  }

  buildStudioGround() {
    // Studio Ground Shadow Plane (Smooth radial contact shadow beneath mannequin feet)
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 120);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
    grad.addColorStop(0.35, 'rgba(0, 0, 0, 0.25)');
    grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.08)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(canvas);
    const shadowGeo = new THREE.PlaneGeometry(1.9, 1.9);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    this.groundShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.groundShadow.rotation.x = -Math.PI / 2;
    this.groundShadow.position.set(0, -0.68, 0);
    this.scene.add(this.groundShadow);

    // Ground Studio Pedestal Ring (Subtle clean studio ring)
    const ringGeo = new THREE.RingGeometry(0.85, 0.88, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide
    });
    this.groundPedestal = new THREE.Mesh(ringGeo, ringMat);
    this.groundPedestal.rotation.x = -Math.PI / 2;
    this.groundPedestal.position.set(0, -0.679, 0);
    this.scene.add(this.groundPedestal);

    // Kinetic Physical Ground Pulse Ring
    const pulseGeo = new THREE.RingGeometry(0.95, 1.02, 64);
    this.pulseMat = new THREE.MeshBasicMaterial({
      color: 0xfb923c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    this.groundPulseRing = new THREE.Mesh(pulseGeo, this.pulseMat);
    this.groundPulseRing.rotation.x = -Math.PI / 2;
    this.groundPulseRing.position.set(0, -0.678, 0);
    this.scene.add(this.groundPulseRing);
  }

  buildSleekMannequin() {
    this.avatarGroup = new THREE.Group();
    this.mannequinGroup = new THREE.Group();
    this.avatarGroup.add(this.mannequinGroup);
    this.scene.add(this.avatarGroup);

    // Premium Matte-White Porcelain/Clay Material (Faithfully matches the reference image)
    this.mannequinMaterial = new THREE.MeshStandardMaterial({
      color: 0xf4f5f7,
      roughness: 0.44,
      metalness: 0.04,
      flatShading: false
    });

    this.bodyMeshes = [];

    // Helper to create & register smooth anatomical body parts
    const createPart = (geometry, pos, rot = [0, 0, 0], scale = [1, 1, 1], category = 'physical', name = 'Body Part') => {
      const mesh = new THREE.Mesh(geometry, this.mannequinMaterial.clone());
      mesh.position.set(...pos);
      mesh.rotation.set(...rot);
      mesh.scale.set(...scale);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { category, name, baseColor: 0xf4f5f7 };
      this.mannequinGroup.add(mesh);
      this.bodyMeshes.push(mesh);
      return mesh;
    };

    // =========================================================================
    // 1. HEAD & NECK (Anatomical Mannequin Cranium, Jaw & Neck)
    // =========================================================================
    // Cranium & Face (Smooth featureless oval mannequin head)
    const headGeo = new THREE.SphereGeometry(0.165, 32, 28);
    createPart(headGeo, [0, 1.54, 0], [0, 0, 0], [0.88, 1.2, 0.98], 'mental', 'Head (Mental & Mindfulness)');

    // Jaw / Chin Contour
    const chinGeo = new THREE.SphereGeometry(0.09, 20, 18);
    createPart(chinGeo, [0, 1.41, 0.045], [0.15, 0, 0], [0.8, 1.0, 0.85], 'mental', 'Jaw & Focus Core');

    // Neck (Natural anatomical taper from collar to cranium)
    const neckGeo = new THREE.CylinderGeometry(0.062, 0.082, 0.16, 24);
    createPart(neckGeo, [0, 1.32, 0.005], [0.05, 0, 0], [1, 1, 1], 'mental', 'Neck & Throat Chakra');

    // Trapezius / Collar Base
    const trapGeo = new THREE.CylinderGeometry(0.085, 0.16, 0.08, 24);
    createPart(trapGeo, [0, 1.23, 0], [0, 0, 0], [1.35, 1, 0.85], 'physical', 'Trapezius & Clavicle');

    // =========================================================================
    // 2. TORSO (Broad Athletic Pectorals, Tapered Waist, Pelvis)
    // =========================================================================
    // Upper Chest / Pectorals (Broad athletic shape)
    const chestGeo = new THREE.CylinderGeometry(0.245, 0.20, 0.32, 28);
    createPart(chestGeo, [0, 1.08, 0], [0, 0, 0], [1.1, 1, 0.78], 'work', 'Chest (Work & Execution)');

    // Pectoral Sculpting Accents (Left & Right chest volume)
    const pecGeo = new THREE.SphereGeometry(0.11, 20, 18);
    createPart(pecGeo, [-0.10, 1.08, 0.06], [0, 0, -0.15], [1.1, 0.85, 0.65], 'work', 'Left Pectoral');
    createPart(pecGeo, [0.10, 1.08, 0.06], [0, 0, 0.15], [1.1, 0.85, 0.65], 'work', 'Right Pectoral');

    // Mid-Torso / Ribcage (Athletic V-Taper)
    const ribGeo = new THREE.CylinderGeometry(0.19, 0.155, 0.25, 24);
    createPart(ribGeo, [0, 0.82, 0], [0, 0, 0], [1.02, 1, 0.74], 'health', 'Core (Health & Nutrition)');

    // Lower Torso / Pelvic Girdle
    const pelvisGeo = new THREE.CylinderGeometry(0.155, 0.175, 0.22, 24);
    createPart(pelvisGeo, [0, 0.61, 0], [0, 0, 0], [1.05, 1, 0.82], 'health', 'Pelvis & Vitality');

    // =========================================================================
    // 3. SHOULDERS & ARMS (Deltoids, Biceps, Forearms, Relaxed Hands)
    // =========================================================================
    // Shoulders (Deltoids)
    const shoulderGeo = new THREE.SphereGeometry(0.088, 20, 20);
    createPart(shoulderGeo, [-0.27, 1.18, 0], [0, 0, 0.1], [1.1, 1.15, 1.0], 'learning', 'Left Shoulder (Learning & Skills)');
    createPart(shoulderGeo, [0.27, 1.18, 0], [0, 0, -0.1], [1.1, 1.15, 1.0], 'learning', 'Right Shoulder (Learning & Skills)');

    // Upper Arms (Biceps & Triceps contour)
    const upperArmGeo = new THREE.CylinderGeometry(0.056, 0.048, 0.32, 20);
    createPart(upperArmGeo, [-0.30, 0.96, 0.01], [0, 0, 0.07], [1, 1, 1], 'learning', 'Left Upper Arm');
    createPart(upperArmGeo, [0.30, 0.96, 0.01], [0, 0, -0.07], [1, 1, 1], 'learning', 'Right Upper Arm');

    // Elbows
    const elbowGeo = new THREE.SphereGeometry(0.046, 16, 16);
    createPart(elbowGeo, [-0.315, 0.78, 0.01], [0, 0, 0], [1, 1, 1], 'learning', 'Left Elbow');
    createPart(elbowGeo, [0.315, 0.78, 0.01], [0, 0, 0], [1, 1, 1], 'learning', 'Right Elbow');

    // Forearms (Tapering naturally towards wrists)
    const forearmGeo = new THREE.CylinderGeometry(0.047, 0.036, 0.32, 20);
    createPart(forearmGeo, [-0.325, 0.59, 0.02], [0.04, 0, 0.06], [1, 1, 1], 'learning', 'Left Forearm');
    createPart(forearmGeo, [0.325, 0.59, 0.02], [0.04, 0, -0.06], [1, 1, 1], 'learning', 'Right Forearm');

    // Wrists
    const wristGeo = new THREE.SphereGeometry(0.035, 14, 14);
    createPart(wristGeo, [-0.335, 0.41, 0.03], [0, 0, 0], [1, 1, 1], 'learning', 'Left Wrist');
    createPart(wristGeo, [0.335, 0.41, 0.03], [0, 0, 0], [1, 1, 1], 'learning', 'Right Wrist');

    // Hands (Relaxed fingers hanging naturally, exactly like reference photo)
    const handGeo = new THREE.SphereGeometry(0.045, 16, 16);
    // Left Hand Palm & Fingers
    createPart(handGeo, [-0.34, 0.32, 0.035], [0.1, 0, 0.08], [0.55, 1.45, 0.75], 'learning', 'Left Hand');
    // Right Hand Palm & Fingers
    createPart(handGeo, [0.34, 0.32, 0.035], [0.1, 0, -0.08], [0.55, 1.45, 0.75], 'learning', 'Right Hand');

    // =========================================================================
    // 4. LEGS & FEET (Sculpted Quads, Knees, Calves, Arched Feet)
    // =========================================================================
    // Thighs (Sculpted Quadriceps)
    const thighGeo = new THREE.CylinderGeometry(0.098, 0.072, 0.44, 24);
    createPart(thighGeo, [-0.115, 0.33, 0.005], [0.02, 0, -0.02], [1, 1, 1.05], 'physical', 'Left Thigh (Physical & Fitness)');
    createPart(thighGeo, [0.115, 0.33, 0.005], [0.02, 0, 0.02], [1, 1, 1.05], 'physical', 'Right Thigh (Physical & Fitness)');

    // Knees (Patella definition)
    const kneeGeo = new THREE.SphereGeometry(0.066, 18, 18);
    createPart(kneeGeo, [-0.115, 0.08, 0.015], [0, 0, 0], [0.95, 1.1, 1.0], 'physical', 'Left Knee');
    createPart(kneeGeo, [0.115, 0.08, 0.015], [0, 0, 0], [0.95, 1.1, 1.0], 'physical', 'Right Knee');

    // Calves / Lower Legs (Contoured gastrocnemius muscle tapering to ankle)
    const calfGeo = new THREE.CylinderGeometry(0.068, 0.044, 0.46, 24);
    createPart(calfGeo, [-0.115, -0.18, 0.008], [-0.02, 0, 0], [1, 1, 1.08], 'physical', 'Left Calf');
    createPart(calfGeo, [0.115, -0.18, 0.008], [-0.02, 0, 0], [1, 1, 1.08], 'physical', 'Right Calf');

    // Ankles
    const ankleGeo = new THREE.SphereGeometry(0.042, 16, 16);
    createPart(ankleGeo, [-0.115, -0.43, 0.01], [0, 0, 0], [1, 1, 1], 'physical', 'Left Ankle');
    createPart(ankleGeo, [0.115, -0.43, 0.01], [0, 0, 0], [1, 1, 1], 'physical', 'Right Ankle');

    // Feet (Natural arched feet resting flat on ground plane)
    const footGeo = new THREE.CylinderGeometry(0.038, 0.048, 0.16, 16);
    createPart(footGeo, [-0.115, -0.49, 0.05], [Math.PI / 2 - 0.1, 0, 0], [0.9, 1.4, 0.7], 'physical', 'Left Foot');
    createPart(footGeo, [0.115, -0.49, 0.05], [Math.PI / 2 - 0.1, 0, 0], [0.9, 1.4, 0.7], 'physical', 'Right Foot');
  }

  buildRPGEvolutionLayers() {
    // =========================================================================
    // LAYER 1: [LEARNING] Neural Synaptic Nodes & Constellation Orbit Ring
    // =========================================================================
    const nodeCount = 38;
    const nodeGeo = new THREE.BufferGeometry();
    const nodePos = new Float32Array(nodeCount * 3);
    const keyJoints = [
      [0, 1.54, 0.12], [-0.08, 1.52, 0.09], [0.08, 1.52, 0.09],
      [0, 1.34, 0.06], [-0.27, 1.18, 0.05], [0.27, 1.18, 0.05],
      [0, 1.15, 0.18], [-0.11, 1.08, 0.16], [0.11, 1.08, 0.16],
      [0, 0.95, 0.16], [0, 0.82, 0.14], [0, 0.65, 0.15],
      [-0.30, 0.96, 0.06], [0.30, 0.96, 0.06],
      [-0.315, 0.78, 0.05], [0.315, 0.78, 0.05],
      [-0.325, 0.59, 0.06], [0.325, 0.59, 0.06],
      [-0.34, 0.32, 0.06], [0.34, 0.32, 0.06],
      [-0.115, 0.33, 0.09], [0.115, 0.33, 0.09],
      [-0.115, 0.08, 0.07], [0.115, 0.08, 0.07],
      [-0.115, -0.18, 0.06], [0.115, -0.18, 0.06],
      [-0.115, -0.48, 0.12], [0.115, -0.48, 0.12]
    ];

    for (let i = 0; i < nodeCount; i++) {
      const pt = keyJoints[i % keyJoints.length];
      nodePos[i * 3] = pt[0] + (Math.random() - 0.5) * 0.02;
      nodePos[i * 3 + 1] = pt[1] + (Math.random() - 0.5) * 0.02;
      nodePos[i * 3 + 2] = pt[2] + 0.01;
    }
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3));

    this.neuralNodeMat = new THREE.PointsMaterial({
      color: 0x818cf8,
      size: 0.038,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending
    });
    this.neuralNodes = new THREE.Points(nodeGeo, this.neuralNodeMat);
    this.mannequinGroup.add(this.neuralNodes);

    // Holographic Orbiting Data Ring (Around Upper Torso)
    const holoRingGeo = new THREE.TorusGeometry(0.48, 0.012, 16, 64);
    this.holoRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      wireframe: true,
      blending: THREE.AdditiveBlending
    });
    this.hologramRing = new THREE.Mesh(holoRingGeo, this.holoRingMat);
    this.hologramRing.rotation.x = Math.PI / 3;
    this.hologramRing.position.set(0, 1.05, 0);
    this.mannequinGroup.add(this.hologramRing);

    // =========================================================================
    // LAYER 2: [MENTAL] Internal Radiant Chest Chakra Starburst & Zen Halo
    // =========================================================================
    this.heartChakraGroup = new THREE.Group();
    this.heartChakraGroup.position.set(0, 1.06, 0.08);

    const coreGeo = new THREE.OctahedronGeometry(0.09, 0);
    this.heartCoreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      wireframe: true,
      blending: THREE.AdditiveBlending
    });
    this.heartCoreMesh = new THREE.Mesh(coreGeo, this.heartCoreMat);
    this.heartChakraGroup.add(this.heartCoreMesh);

    const coronaGeo = new THREE.OctahedronGeometry(0.16, 1);
    this.heartCoronaMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0,
      wireframe: true,
      blending: THREE.AdditiveBlending
    });
    this.heartCoronaMesh = new THREE.Mesh(coronaGeo, this.heartCoronaMat);
    this.heartChakraGroup.add(this.heartCoronaMesh);

    this.mannequinGroup.add(this.heartChakraGroup);

    // Luminous Zen Halo Ring (Above Head)
    const haloGeo = new THREE.TorusGeometry(0.32, 0.014, 16, 64);
    this.haloMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0,
      wireframe: true,
      blending: THREE.AdditiveBlending
    });
    this.haloMesh = new THREE.Mesh(haloGeo, this.haloMat);
    this.haloMesh.rotation.x = Math.PI / 2;
    this.haloMesh.position.set(0, 1.82, 0);
    this.mannequinGroup.add(this.haloMesh);

    // =========================================================================
    // LAYER 3: [HEALTH] Vital Emerald Bio-Shield Dome
    // =========================================================================
    const shieldGeo = new THREE.SphereGeometry(1.28, 24, 24);
    this.shieldMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0,
      wireframe: true,
      blending: THREE.AdditiveBlending
    });
    this.healthShield = new THREE.Mesh(shieldGeo, this.shieldMat);
    this.healthShield.position.set(0, 0.5, 0);
    this.mannequinGroup.add(this.healthShield);

    // =========================================================================
    // LAYER 4: [PRODUCTIVITY / WORK] Swirling Solar Energy Shroud Ribbons
    // =========================================================================
    this.shroudGroup = new THREE.Group();
    this.shroudGroup.position.set(0, 1.05, 0);

    const curve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.55, 0.35, 0.1),
      new THREE.Vector3(-0.25, 0.55, 0.3),
      new THREE.Vector3(0.3, 0.45, 0.2),
      new THREE.Vector3(0.55, 0.3, -0.1),
      new THREE.Vector3(0.2, 0.05, -0.3),
      new THREE.Vector3(-0.4, 0.1, -0.2),
      new THREE.Vector3(-0.55, 0.35, 0.1)
    ]);
    const tubeGeo1 = new THREE.TubeGeometry(curve1, 50, 0.02, 8, true);
    this.shroudMat1 = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0,
      wireframe: true,
      blending: THREE.AdditiveBlending
    });
    this.shroudTube1 = new THREE.Mesh(tubeGeo1, this.shroudMat1);
    this.shroudGroup.add(this.shroudTube1);

    const curve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.7, 0.5, -0.2),
      new THREE.Vector3(-0.35, 0.7, 0.1),
      new THREE.Vector3(0.0, 0.6, 0.3),
      new THREE.Vector3(0.45, 0.65, 0.1),
      new THREE.Vector3(0.7, 0.45, -0.2),
      new THREE.Vector3(0.3, 0.15, -0.35),
      new THREE.Vector3(-0.4, 0.2, -0.35)
    ]);
    const tubeGeo2 = new THREE.TubeGeometry(curve2, 50, 0.024, 8, false);
    this.shroudMat2 = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0,
      wireframe: true,
      blending: THREE.AdditiveBlending
    });
    this.shroudTube2 = new THREE.Mesh(tubeGeo2, this.shroudMat2);
    this.shroudGroup.add(this.shroudTube2);

    this.mannequinGroup.add(this.shroudGroup);
  }

  updateEvolution(categoryLevels, totalLevel) {
    this.level = totalLevel;
    this.categoryLevels = categoryLevels;

    const physLvl = categoryLevels.physical || 1;
    const healthLvl = categoryLevels.health || 1;
    const learnLvl = categoryLevels.learning || 1;
    const mentalLvl = categoryLevels.mental || 1;
    const workLvl = categoryLevels.work || 1;

    // 1. [PHYSICAL] -> Stance Scaling & Kinetic Ground Pulse
    const muscleWidth = 1.0 + Math.min(physLvl * 0.045, 0.35);
    if (this.mannequinGroup) {
      this.mannequinGroup.scale.set(muscleWidth, 1.0 + totalLevel * 0.006, muscleWidth);
    }
    if (this.pulseMat) {
      this.pulseMat.opacity = physLvl >= 3 ? 0.25 + (physLvl / 10) * 0.5 : 0;
    }

    // 2. [LEARNING] -> Neural Synaptic Nodes & Holographic Orbit Ring
    const learnRatio = Math.min(learnLvl / 10, 1.0);
    if (this.neuralNodeMat) {
      this.neuralNodeMat.opacity = learnLvl >= 2 ? 0.2 + learnRatio * 0.8 : 0;
      this.neuralNodeMat.size = 0.028 + learnRatio * 0.025;
      this.neuralNodeMat.color = learnLvl >= 6 ? new THREE.Color(0x38bdf8) : new THREE.Color(0x818cf8);
    }
    if (this.holoRingMat) {
      this.holoRingMat.opacity = learnLvl >= 4 ? 0.3 + learnRatio * 0.6 : 0;
    }

    // 3. [MENTAL] -> Internal Chest Chakra Core & Zen Halo
    const mentalRatio = Math.min(mentalLvl / 10, 1.0);
    if (this.heartCoreMat) {
      this.heartCoreMat.opacity = mentalLvl >= 2 ? 0.25 + mentalRatio * 0.75 : 0;
    }
    if (this.heartCoronaMat) {
      this.heartCoronaMat.opacity = mentalLvl >= 3 ? 0.2 + mentalRatio * 0.6 : 0;
    }
    if (this.haloMat) {
      this.haloMat.opacity = mentalLvl >= 3 ? 0.3 + mentalRatio * 0.7 : 0;
    }
    if (this.heartLight) {
      this.heartLight.intensity = mentalLvl >= 2 ? 0.5 + mentalRatio * 3.5 : 0;
    }

    // 4. [HEALTH] -> Vital Emerald Bio-Shield Dome
    if (this.shieldMat) {
      this.shieldMat.opacity = healthLvl >= 3 ? 0.08 + (healthLvl / 10) * 0.28 : 0;
    }

    // 5. [WORK / PRODUCTIVITY] -> Swirling Solar Energy Shroud
    const workRatio = Math.min(workLvl / 10, 1.0);
    if (this.shroudMat1) {
      this.shroudMat1.opacity = workLvl >= 4 ? Math.max((workRatio - 0.2) * 0.9, 0) : 0;
    }
    if (this.shroudMat2) {
      this.shroudMat2.opacity = workLvl >= 6 ? Math.max((workRatio - 0.4) * 0.9, 0) : 0;
    }

    // Update Status Badge Pills
    this.updateStatusPills(totalLevel, categoryLevels);
  }

  updateStatusPills(totalLevel, categoryLevels) {
    const setPill = (id, active, label) => {
      const el = document.getElementById(id);
      if (el) {
        el.className = `status-pill ${active ? 'unlocked' : ''}`;
        el.textContent = label;
      }
    };

    const physLvl = categoryLevels.physical || 1;
    const learnLvl = categoryLevels.learning || 1;
    const mentalLvl = categoryLevels.mental || 1;
    const healthLvl = categoryLevels.health || 1;
    const workLvl = categoryLevels.work || 1;

    setPill('pill-cosmic-glow', learnLvl >= 2, learnLvl >= 2 ? '⚡ Neural Plexus (Active)' : '🔒 Neural Plexus (Learn Lvl 2)');
    setPill('pill-halo', mentalLvl >= 3, mentalLvl >= 3 ? '🧘 Zen Halo & Heart Core (Active)' : '🔒 Zen Halo (Mental Lvl 3)');
    setPill('pill-shield', healthLvl >= 3, healthLvl >= 3 ? '🥗 Vital Bio-Shield (Active)' : '🔒 Bio-Shield (Health Lvl 3)');
    setPill('pill-book', physLvl >= 3, physLvl >= 3 ? '💪 Athletic Stance (Active)' : '🔒 Athletic Stance (Phys Lvl 3)');
    setPill('pill-wings', workLvl >= 4, workLvl >= 4 ? '👑 Solar Aura Shroud (Active)' : '🔒 Solar Shroud (Work Lvl 4)');
  }

  resetView() {
    this.targetRotationY = 0;
    this.targetRotationX = 0;
    this.currentRotationY = 0;
    this.currentRotationX = 0;
    if (this.avatarGroup) {
      this.avatarGroup.rotation.set(0, 0, 0);
    }
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  setThemeMode(theme) {
    this.studioTheme = theme;
    if (theme === 'cosmic') {
      this.ambientLight.color.setHex(0x1e1b4b);
      this.ambientLight.intensity = 0.5;
      this.keyLight.color.setHex(0xf59e0b);
      this.rimLight.color.setHex(0x38bdf8);
      this.container.style.background = 'transparent';
    } else {
      // Clean Studio Mode (Default)
      this.ambientLight.color.setHex(0xf8fafc);
      this.ambientLight.intensity = 0.75;
      this.keyLight.color.setHex(0xffffff);
      this.rimLight.color.setHex(0xffffff);
      this.container.style.background = 'transparent';
    }
  }

  bindEvents() {
    const dom = this.renderer.domElement;

    // Mouse drag rotation
    dom.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.autoRotate = false;
      this.prevMousePos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      // Raycasting for body part hover
      const rect = dom.getBoundingClientRect();
      this.mouseVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouseVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (!this.isDragging) {
        this.checkRaycastHover();
      }

      if (!this.isDragging || !this.avatarGroup) return;
      const deltaX = e.clientX - this.prevMousePos.x;
      const deltaY = e.clientY - this.prevMousePos.y;

      this.targetRotationY += deltaX * this.rotationSpeed;
      this.targetRotationX = Math.max(Math.min(this.targetRotationX + deltaY * (this.rotationSpeed * 0.5), 0.35), -0.35);

      this.prevMousePos = { x: e.clientX, y: e.clientY };
    });

    // Touch support
    dom.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.autoRotate = false;
        this.prevMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    });

    window.addEventListener('touchend', () => {
      this.isDragging = false;
    });

    window.addEventListener('touchmove', (e) => {
      if (!this.isDragging || !this.avatarGroup || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - this.prevMousePos.x;
      const deltaY = e.touches[0].clientY - this.prevMousePos.y;

      this.targetRotationY += deltaX * this.rotationSpeed;
      this.targetRotationX = Math.max(Math.min(this.targetRotationX + deltaY * (this.rotationSpeed * 0.5), 0.35), -0.35);

      this.prevMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    });

    // Body part click to inspect category
    dom.addEventListener('click', () => {
      if (this.hoveredPart && this.hoveredPart.userData.category) {
        const cat = this.hoveredPart.userData.category;
        if (window.appState && window.appState.openSkillBranchModal) {
          window.appState.openSkillBranchModal(cat);
        }
      }
    });

    // Resize handling
    window.addEventListener('resize', () => {
      if (!this.container || !this.camera || !this.renderer) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });

    // Listen to theme toggle
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        setTimeout(() => this.setThemeMode(this.studioTheme), 50);
      });
    }
  }

  checkRaycastHover() {
    if (!this.camera || !this.bodyMeshes.length) return;

    this.raycaster.setFromCamera(this.mouseVec, this.camera);
    const intersects = this.raycaster.intersectObjects(this.bodyMeshes, false);

    if (intersects.length > 0) {
      const hitMesh = intersects[0].object;
      if (this.hoveredPart !== hitMesh) {
        this.resetHoverHighlight();
        this.hoveredPart = hitMesh;
        // Subtle highlight tint
        hitMesh.material.color.setHex(0xe2e8f0);
        hitMesh.material.emissive.setHex(this.getCategoryColor(hitMesh.userData.category));
        hitMesh.material.emissiveIntensity = 0.25;
        this.showHotspotTooltip(hitMesh.userData.name, hitMesh.userData.category);
      }
    } else {
      if (this.hoveredPart) {
        this.resetHoverHighlight();
        this.hoveredPart = null;
        this.hideHotspotTooltip();
      }
    }
  }

  resetHoverHighlight() {
    if (this.hoveredPart) {
      this.hoveredPart.material.color.setHex(0xf4f5f7);
      this.hoveredPart.material.emissive.setHex(0x000000);
      this.hoveredPart.material.emissiveIntensity = 0;
    }
  }

  getCategoryColor(cat) {
    switch (cat) {
      case 'mental': return 0xc084fc;
      case 'learning': return 0x818cf8;
      case 'work': return 0x38bdf8;
      case 'health': return 0x34d399;
      case 'physical': return 0xfb923c;
      default: return 0x6366f1;
    }
  }

  showHotspotTooltip(name, category) {
    let tooltip = document.getElementById('avatar-hotspot-tooltip');
    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.id = 'avatar-hotspot-tooltip';
      tooltip.className = 'avatar-hotspot-tooltip';
      this.container.appendChild(tooltip);
    }
    const catLvl = this.categoryLevels[category] || 1;
    tooltip.innerHTML = `<span class="hotspot-badge" style="background: ${this.getCategoryHex(category)};">Lvl ${catLvl}</span> <strong>${name}</strong>`;
    tooltip.style.display = 'block';
  }

  getCategoryHex(cat) {
    switch (cat) {
      case 'mental': return '#c084fc';
      case 'learning': return '#818cf8';
      case 'work': return '#38bdf8';
      case 'health': return '#34d399';
      case 'physical': return '#fb923c';
      default: return '#6366f1';
    }
  }

  hideHotspotTooltip() {
    const tooltip = document.getElementById('avatar-hotspot-tooltip');
    if (tooltip) tooltip.style.display = 'none';
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const elapsed = this.clock ? this.clock.getElapsedTime() : 0;

    // 1. Smooth Inertial Orbit / Rotation Damping
    if (this.avatarGroup) {
      if (this.autoRotate && !this.isDragging) {
        this.targetRotationY += 0.0035;
      }
      this.currentRotationY += (this.targetRotationY - this.currentRotationY) * 0.08;
      this.currentRotationX += (this.targetRotationX - this.currentRotationX) * 0.08;

      this.avatarGroup.rotation.y = this.currentRotationY;
      this.avatarGroup.rotation.x = this.currentRotationX;

      // Subtle breathing / micro-hover motion
      this.avatarGroup.position.y = Math.sin(elapsed * 1.6) * 0.02;
    }

    // 2. Ground Pulse Ring Animation
    if (this.groundPulseRing && this.pulseMat.opacity > 0) {
      const pulseScale = 1.0 + (Math.sin(elapsed * 2.5) * 0.5 + 0.5) * 0.15;
      this.groundPulseRing.scale.set(pulseScale, pulseScale, pulseScale);
    }

    // 3. Neural Synaptic Nodes Pulsing (Learning Dimension)
    if (this.neuralNodes && this.neuralNodeMat.opacity > 0) {
      this.neuralNodeMat.size = 0.032 + Math.sin(elapsed * 4.0) * 0.008;
    }
    if (this.hologramRing && this.holoRingMat.opacity > 0) {
      this.hologramRing.rotation.z += 0.012;
      this.hologramRing.rotation.y += 0.008;
    }

    // 4. Heart Chakra Starburst Rotation (Mental Dimension)
    if (this.heartChakraGroup && this.heartCoreMat.opacity > 0) {
      const pulse = 1.0 + Math.sin(elapsed * 4.2) * 0.14;
      this.heartChakraGroup.scale.set(pulse, pulse, pulse);
      if (this.heartCoreMesh) {
        this.heartCoreMesh.rotation.y += 0.025;
        this.heartCoreMesh.rotation.z += 0.015;
      }
      if (this.heartCoronaMesh) {
        this.heartCoronaMesh.rotation.y -= 0.018;
        this.heartCoronaMesh.rotation.x += 0.012;
      }
    }

    // 5. Zen Halo Rotation (Mental Dimension)
    if (this.haloMesh && this.haloMat.opacity > 0) {
      this.haloMesh.rotation.z += 0.016;
    }

    // 6. Bio-Shield Vital Pulse (Health Dimension)
    if (this.healthShield && this.shieldMat.opacity > 0) {
      this.healthShield.rotation.y += 0.004;
    }

    // 7. Solar Shroud Ribbons (Productivity Dimension)
    if (this.shroudTube1 && this.shroudMat1.opacity > 0) {
      this.shroudTube1.rotation.y += 0.009;
      this.shroudTube1.rotation.z += 0.006;
    }
    if (this.shroudTube2 && this.shroudMat2.opacity > 0) {
      this.shroudTube2.rotation.y -= 0.007;
      this.shroudTube2.rotation.x += 0.005;
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }
}

window.Avatar3DManager = Avatar3DManager;
