"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import Lenis from "lenis";
import { POSTERS, PosterItem } from "@/data/posters";
import {
  createPosterBackTexture,
  createPosterTextureSet,
} from "@/lib/posterTextures";
import { createStreetTextureBundle } from "@/lib/streetTextures";

export const STREET_SPACING = 3.2;

export interface HoverState {
  poster: PosterItem | null;
  x: number;
  y: number;
}

interface StreetSceneProps {
  onActiveIndexChange: (index: number) => void;
  onFirstScroll: () => void;
  onHoverChange: (hover: HoverState) => void;
  onPickPoster: (poster: PosterItem) => void;
  onTexturesReady: (previews: Record<string, string>) => void;
  onIntroComplete: () => void;
  pickedPoster: PosterItem | null;
  isDayMode: boolean;
  scrollTargetRef: React.MutableRefObject<((index: number) => void) | null>;
}

interface ClusterFlyerEntry {
  group: THREE.Group;
  frontMesh: THREE.Mesh;
  backMesh: THREE.Mesh;
  geo: THREE.PlaneGeometry;
  basePositions: Float32Array;
  baseX: number;
  baseY: number;
  baseZ: number;
  baseRot: number;
  phaseOffset: number;
  airDrag: {
    driftX: number;
    swayAmp: number;
    tumbleZ: number;
    tumbleY: number;
  };
}

interface PosterMeshEntry {
  poster: PosterItem;
  group: THREE.Group;
  frontMesh: THREE.Mesh;
  backMesh: THREE.Mesh;
  baseGeo: THREE.PlaneGeometry;
  basePositions: Float32Array;
  hoverAmount: number;
  isCluster: boolean;
  clusterFlyers?: ClusterFlyerEntry[];
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function StreetScene({
  onActiveIndexChange,
  onFirstScroll,
  onHoverChange,
  onPickPoster,
  onTexturesReady,
  onIntroComplete,
  pickedPoster,
  isDayMode,
  scrollTargetRef,
}: StreetSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pickedRef = useRef<PosterItem | null>(pickedPoster);
  pickedRef.current = pickedPoster;

  const isDayRef = useRef<boolean>(isDayMode);
  isDayRef.current = isDayMode;

  const callbacksRef = useRef({
    onActiveIndexChange,
    onFirstScroll,
    onHoverChange,
    onPickPoster,
    onTexturesReady,
    onIntroComplete,
  });
  callbacksRef.current = {
    onActiveIndexChange,
    onFirstScroll,
    onHoverChange,
    onPickPoster,
    onTexturesReady,
    onIntroComplete,
  };

  // Refs for imperative lighting/modal animations
  const sceneStateRef = useRef<{
    lenis: Lenis | null;
    inspectedMesh: THREE.Mesh | null;
    inspectedBack: THREE.Mesh | null;
    inspectedGroup: THREE.Group | null;
    modalLight: THREE.SpotLight | null;
    mainSpot: THREE.SpotLight | null;
    ambientLight: THREE.AmbientLight | null;
    hemiLight: THREE.HemisphereLight | null;
    entries: PosterMeshEntry[];
    camY: number;
    camera: THREE.PerspectiveCamera | null;
    inspectedProgress: { t: number };
    sourceWorldPose: {
      x: number;
      y: number;
      z: number;
      rotZ: number;
      scale: number;
    };
  }>({
    lenis: null,
    inspectedMesh: null,
    inspectedBack: null,
    inspectedGroup: null,
    modalLight: null,
    mainSpot: null,
    ambientLight: null,
    hemiLight: null,
    entries: [],
    camY: 0,
    camera: null,
    inspectedProgress: { t: 0 },
    sourceWorldPose: { x: 0, y: 0, z: 0.01, rotZ: 0, scale: 1 },
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.86;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060605);
    scene.fog = new THREE.FogExp2(0x070706, 0.068);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(0, -0.58, 4.65);
    camera.lookAt(0, 0.06, 0);
    sceneStateRef.current.camera = camera;

    // Lights
    const ambient = new THREE.AmbientLight(0x282520, 0.16);
    scene.add(ambient);
    sceneStateRef.current.ambientLight = ambient;

    const hemi = new THREE.HemisphereLight(0xc8bca4, 0x0e0d0b, 0.14);
    scene.add(hemi);
    sceneStateRef.current.hemiLight = hemi;

    // Main warm overhead streetlight cone (starts at 0 and ramps up on intro!)
    const mainSpot = new THREE.SpotLight(0xffdfb8, 0, 18, 0.45, 0.92, 1.55);
    mainSpot.position.set(0.24, -0.22, 4.85);
    mainSpot.castShadow = true;
    mainSpot.shadow.mapSize.set(2048, 2048);
    mainSpot.shadow.camera.near = 1.0;
    mainSpot.shadow.camera.far = 10.0;
    mainSpot.shadow.bias = -0.0004;
    scene.add(mainSpot);
    scene.add(mainSpot.target);
    sceneStateRef.current.mainSpot = mainSpot;

    // Street textures & zones
    const streetTex = createStreetTextureBundle();

    // Dappled tree-leaf gobo SpotLight (active over Plain Matter & Opening Soon)
    const goboSpot = new THREE.SpotLight(0xfff0d6, 0, 14, 0.62, 0.65, 1.2);
    goboSpot.map = streetTex.dappledGobo;
    goboSpot.position.set(0.15, 3.5 * STREET_SPACING, 4.6);
    goboSpot.target.position.set(0, 3.5 * STREET_SPACING, 0);
    goboSpot.castShadow = true;
    goboSpot.shadow.mapSize.set(1024, 1024);
    scene.add(goboSpot);
    scene.add(goboSpot.target);

    // Diagonal architectural light beam for Stop 09 (7 km de nuit)
    const beamSpot = new THREE.SpotLight(0xffddb0, 0, 14, 0.52, 0.3, 1.1);
    beamSpot.map = streetTex.beamGobo;
    beamSpot.position.set(0.2, 8 * STREET_SPACING - 0.1, 4.6);
    beamSpot.target.position.set(0, 8 * STREET_SPACING, 0);
    scene.add(beamSpot);
    scene.add(beamSpot.target);

    // Inspection modal light
    const modalLight = new THREE.SpotLight(0xfff3de, 0, 12, 0.72, 0.65, 1.0);
    scene.add(modalLight);
    scene.add(modalLight.target);
    sceneStateRef.current.modalLight = modalLight;

    // Build continuous 4-zone street floor
    const floorGroup = new THREE.Group();
    scene.add(floorGroup);

    const makeZonePlane = (
      yStart: number,
      yEnd: number,
      mat: THREE.MeshStandardMaterial
    ) => {
      const len = yEnd - yStart;
      const geo = new THREE.PlaneGeometry(11.5, len);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, (yStart + yEnd) / 2, 0);
      mesh.receiveShadow = true;
      floorGroup.add(mesh);
      return mesh;
    };

    const concreteMat = new THREE.MeshStandardMaterial({
      map: streetTex.concreteMap,
      normalMap: streetTex.concreteNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: streetTex.concreteRoughness,
      roughness: 0.84,
      metalness: 0.04,
    });
    const asphaltMat = new THREE.MeshStandardMaterial({
      map: streetTex.asphaltMap,
      normalMap: streetTex.asphaltNormal,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: streetTex.asphaltRoughness,
      roughness: 0.96,
      metalness: 0.02,
    });
    const crosswalkMat = new THREE.MeshStandardMaterial({
      map: streetTex.crosswalkMap,
      normalMap: streetTex.crosswalkNormal,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: streetTex.asphaltRoughness,
      roughness: 0.92,
      metalness: 0.02,
    });

    // Zone A: Concrete (01-03) -> y: -4.0 to 2.55 * STREET_SPACING
    const z1End = 2.55 * STREET_SPACING;
    makeZonePlane(-4.5, z1End, concreteMat);

    // Zone B: Asphalt + dappled shadows (04-05) -> y: 2.55 to 4.55 * STREET_SPACING
    const z2End = 4.55 * STREET_SPACING;
    makeZonePlane(z1End, z2End, asphaltMat);

    // Zone C: Zebra Crosswalk (06-07) -> y: 4.55 to 6.55 * STREET_SPACING
    const z3End = 6.55 * STREET_SPACING;
    makeZonePlane(z2End, z3End, crosswalkMat);

    // Zone D: Concrete (08-10) -> y: 6.55 to 11.2 * STREET_SPACING
    makeZonePlane(z3End, 11.2 * STREET_SPACING, concreteMat);

    // 3D Orange Street Bollard between Stop 04 (Plain Matter) and Stop 05 (Opening Soon)
    const bollardGroup = new THREE.Group();
    const baseMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.11, 28),
      new THREE.MeshStandardMaterial({ color: 0x181816, roughness: 0.9 })
    );
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.position.z = 0.055;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;

    const postMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.072, 1.18, 24),
      new THREE.MeshStandardMaterial({ color: 0xc84e1b, roughness: 0.52 })
    );
    postMesh.rotation.x = Math.PI / 2;
    postMesh.position.z = 0.62;
    postMesh.castShadow = true;

    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xd8d3c8,
      roughness: 0.45,
    });
    const band1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.066, 0.12, 24),
      stripeMat
    );
    band1.rotation.x = Math.PI / 2;
    band1.position.z = 0.96;
    const band2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.067, 0.068, 0.1, 24),
      stripeMat
    );
    band2.rotation.x = Math.PI / 2;
    band2.position.z = 0.78;

    bollardGroup.add(baseMesh, postMesh, band1, band2);
    bollardGroup.position.set(1.42, 3.55 * STREET_SPACING, 0);
    scene.add(bollardGroup);

    // Create poster textures + meshes
    const backTex = createPosterBackTexture();
    const backMat = new THREE.MeshStandardMaterial({
      map: backTex,
      roughness: 0.9,
      color: 0x8e897f,
      side: THREE.BackSide,
      shadowSide: THREE.DoubleSide,
    });

    const previews: Record<string, string> = {};
    const entries: PosterMeshEntry[] = [];
    const pickableTargets: THREE.Object3D[] = [];

    const flyerOffsets = [
      [-0.58, 0.44, 0.28],
      [-0.12, 0.56, -0.34],
      [0.44, 0.48, 0.12],
      [-0.72, -0.04, -0.48],
      [-0.26, 0.08, 0.06],
      [0.24, 0.14, 1.48],
      [0.68, -0.10, -0.22],
      [-0.45, -0.48, 0.52],
      [0.08, -0.44, -0.18],
      [0.54, -0.52, 0.42],
    ];

    POSTERS.forEach((poster) => {
      const { texture, previewUrl } = createPosterTextureSet(poster.id);
      previews[poster.id] = previewUrl;

      const group = new THREE.Group();
      group.position.set(
        poster.restOffsetX,
        poster.streetIndex * STREET_SPACING,
        0.008
      );
      group.rotation.z = poster.restAngle;
      scene.add(group);

      if (poster.isCluster) {
        const flyerMat = new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.82,
          metalness: 0.01,
          side: THREE.FrontSide,
          shadowSide: THREE.DoubleSide,
        });
        const clusterFlyers: ClusterFlyerEntry[] = [];
        flyerOffsets.forEach(([fx, fy, frot], idx) => {
          const flyerGroup = new THREE.Group();
          const fz = 0.01 + idx * 0.0025;
          flyerGroup.position.set(fx, fy, fz);
          flyerGroup.rotation.z = frot;
          group.add(flyerGroup);

          const geo = new THREE.PlaneGeometry(0.46, 0.46, 12, 12);
          const basePos = new Float32Array(
            (geo.attributes.position as THREE.BufferAttribute).array
          );
          const fMesh = new THREE.Mesh(geo, flyerMat);
          fMesh.castShadow = true;
          fMesh.receiveShadow = true;
          fMesh.userData.posterId = poster.id;

          const bMesh = new THREE.Mesh(geo, backMat);
          bMesh.castShadow = true;
          bMesh.userData.posterId = poster.id;

          flyerGroup.add(fMesh, bMesh);
          pickableTargets.push(fMesh);

          const sign = idx % 2 === 0 ? 1 : -1;
          clusterFlyers.push({
            group: flyerGroup,
            frontMesh: fMesh,
            backMesh: bMesh,
            geo,
            basePositions: basePos,
            baseX: fx,
            baseY: fy,
            baseZ: fz,
            baseRot: frot,
            phaseOffset: -0.06 + (idx / flyerOffsets.length) * 0.24,
            airDrag: {
              driftX: sign * (0.65 + (idx % 3) * 0.35),
              swayAmp: -sign * (0.18 + (idx % 2) * 0.16),
              tumbleZ: sign * (0.45 + (idx % 3) * 0.25),
              tumbleY: -sign * (0.35 + (idx % 2) * 0.25),
            },
          });
        });

        const dummyGeo = new THREE.PlaneGeometry(0.1, 0.1);
        const dummyMesh = new THREE.Mesh(dummyGeo);
        entries.push({
          poster,
          group,
          frontMesh: clusterFlyers[0].frontMesh,
          backMesh: dummyMesh,
          baseGeo: dummyGeo,
          basePositions: new Float32Array(0),
          hoverAmount: 0,
          isCluster: true,
          clusterFlyers,
        });
      } else {
        const pw = 1.38;
        const ph = 1.95;
        const geo = new THREE.PlaneGeometry(pw, ph, 26, 36);
        const basePos = new Float32Array(
          (geo.attributes.position as THREE.BufferAttribute).array
        );

        const frontMat = new THREE.MeshStandardMaterial({
          map: texture,
          roughness: poster.id === "keep-the-light" ? 0.62 : 0.84,
          metalness: 0.01,
          side: THREE.FrontSide,
          shadowSide: THREE.DoubleSide,
        });

        const frontMesh = new THREE.Mesh(geo, frontMat);
        frontMesh.castShadow = true;
        frontMesh.receiveShadow = true;
        frontMesh.userData.posterId = poster.id;

        const backMesh = new THREE.Mesh(geo, backMat);
        backMesh.castShadow = true;
        backMesh.userData.posterId = poster.id;

        group.add(frontMesh);
        group.add(backMesh);
        pickableTargets.push(frontMesh);

        entries.push({
          poster,
          group,
          frontMesh,
          backMesh,
          baseGeo: geo,
          basePositions: basePos,
          hoverAmount: 0,
          isCluster: false,
        });
      }
    });

    sceneStateRef.current.entries = entries;
    callbacksRef.current.onTexturesReady(previews);

    // Inspection group attached in camera-aligned space
    const inspectedGroup = new THREE.Group();
    inspectedGroup.visible = false;
    scene.add(inspectedGroup);
    sceneStateRef.current.inspectedGroup = inspectedGroup;

    // GSAP Intro Spotlight Ramp (matching F0008..F0032 -> F0060)
    const introState = { lightMul: 0 };
    gsap.to(introState, {
      lightMul: 1,
      duration: 0.65,
      delay: 0.1,
      ease: "power2.out",
      onComplete: () => callbacksRef.current.onIntroComplete(),
    });

    // Setup Lenis Smooth Scroll
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    sceneStateRef.current.lenis = lenis;

    let targetProgress = 0;
    let currentProgress = 0;
    let hasScrolledOnce = false;
    let lastActiveIdx = 0;

    lenis.on("scroll", ({ progress }: { progress: number }) => {
      targetProgress = progress;
      if (!hasScrolledOnce && progress > 0.002) {
        hasScrolledOnce = true;
        callbacksRef.current.onFirstScroll();
      }
    });

    scrollTargetRef.current = (index: number) => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const targetPx = (index / 9.18) * maxScroll;
      lenis.scrollTo(targetPx, { duration: 1.25 });
    };

    // Pointer parallax + Raycaster hover
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-10, -10);
    let pointerScreen = { x: 0, y: 0 };
    let targetParallax = { x: 0, y: 0 };
    let currentParallax = { x: 0, y: 0 };
    let hoveredPosterId: string | null = null;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerNdc.set(nx, ny);
      pointerScreen = { x: e.clientX, y: e.clientY };
      targetParallax = { x: nx * 0.14, y: ny * 0.09 };
    };

    const onClick = (e: MouseEvent) => {
      if (pickedRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(pickableTargets, false);
      if (hits.length > 0) {
        const pid = hits[0].object.userData.posterId as string;
        const found = POSTERS.find((p) => p.id === pid);
        if (found) {
          callbacksRef.current.onPickPoster(found);
        }
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("click", onClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Shared aerodynamic peel, over-the-top flip & air-drag flight helper for any sheet/flyer
    // Mathematically guarantees zero intersection with the floor or neighboring posters.
    const applySheetAirDrag = (
      geo: THREE.PlaneGeometry,
      base: Float32Array,
      sheetGroup: THREE.Group,
      pw: number,
      ph: number,
      baseX: number,
      baseY: number,
      baseZ: number,
      baseRot: number,
      corner: "br" | "bl" | "tr",
      airDrag: { driftX: number; swayAmp: number; tumbleZ: number; tumbleY: number },
      scrollDelta: number,
      hoverAmt: number,
      isWorldAbsoluteY: boolean,
      layerIndex = 0
    ) => {
      const u = smoothstep(0.08, 1.22, scrollDelta);

      if (u >= 0.995) {
        sheetGroup.visible = false;
        return;
      }
      if (!pickedRef.current && !inspectedGroup.visible) {
        sheetGroup.visible = true;
      }

      const drag = smoothstep(0.24, 1.0, u);
      const { driftX, swayAmp, tumbleZ, tumbleY } = airDrag;

      const flipAngle = smoothstep(0.0, 0.48, u) * Math.PI * 1.1;
      const rotY = Math.sin(u * Math.PI) * 0.26 + drag * tumbleY;
      const rotZ = baseRot + drag * tumbleZ;

      // Shrink smoothly on air drag
      const airScale = 1.0 - 0.72 * Math.pow(drag, 1.22);
      sheetGroup.scale.setScalar(airScale);

      const archAmp =
        Math.sin(Math.min(1, u * 1.55) * Math.PI) * 0.26 * (ph / 1.95);
      const flutterAmp = smoothstep(0.35, 1.0, u) * 0.09 * (ph / 1.95);
      const maxLocalBow = (archAmp + flutterAmp) * airScale;

      // Exact worst-case downward drop of any vertex under 3D rotation + bow,
      // plus dedicated altitude lift BEFORE sweeping across the next poster in +Y
      const worstDrop =
        ph * 0.5 * airScale * Math.abs(Math.sin(flipAngle)) +
        pw * 0.5 * airScale * Math.abs(Math.sin(rotY)) +
        maxLocalBow;
      const airAltitude =
        smoothstep(0.02, 0.34, u) * (0.95 + layerIndex * 0.08) +
        Math.sin(drag * 5.5) * 0.04 * drag;

      sheetGroup.position.z =
        baseZ + worstDrop + airAltitude + hoverAmt * 0.025;

      // Wait until sheet clears ground in Z before sweeping forward over the next poster
      const forwardSweep = smoothstep(0.18, 0.58, u);
      sheetGroup.position.y =
        baseY +
        (isWorldAbsoluteY
          ? Math.max(0, scrollDelta) * STREET_SPACING * 0.68 * forwardSweep
          : Math.max(0, scrollDelta) * STREET_SPACING * 0.58 * forwardSweep) +
        Math.pow(drag, 1.22) * 1.62;

      sheetGroup.position.x =
        baseX +
        driftX * Math.pow(drag, 1.28) +
        Math.sin(drag * Math.PI * 1.65) * swayAmp;

      sheetGroup.rotation.x = -flipAngle - Math.sin(drag * 4.5) * 0.28 * drag;
      sheetGroup.rotation.y = rotY;
      sheetGroup.rotation.z = rotZ;

      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const restLift =
        (0.042 + hoverAmt * 0.032) * (1 - smoothstep(0, 0.2, u)) * (pw / 1.38);

      for (let i = 0; i < arr.length; i += 3) {
        const bx = base[i];
        const by = base[i + 1];
        const nx = (bx + pw / 2) / pw;
        const ny = (by + ph / 2) / ph;

        const cx = corner === "bl" ? 1 - nx : nx;
        const cy = corner === "tr" ? ny : 1 - ny;
        const cornerFactor = Math.max(0, cx * cy * 1.25 - 0.18);
        let z = restLift * Math.pow(cornerFactor, 2.2);
        let y = by;

        if (u > 0.001) {
          const bow = Math.sin(ny * Math.PI) * archAmp;
          const cornerBias = (nx - 0.5) * (1 - ny) * archAmp * 0.68;
          const flutter =
            Math.sin(ny * Math.PI * 2.2 + drag * 7.5) * flutterAmp;
          z += bow + cornerBias + flutter;
          y += (1 - ny) * archAmp * 0.18;
        }

        arr[i] = bx;
        arr[i + 1] = y;
        arr[i + 2] = z;
      }

      posAttr.needsUpdate = true;
      geo.computeVertexNormals();
    };

    // Deform paper mesh vertices for resting corner curl, full flip & air-drag flight
    const deformPoster = (
      entry: PosterMeshEntry,
      scrollDelta: number,
      hoverAmt: number
    ) => {
      // While a poster is lifted into the Pick-Up view (or animating back down),
      // keep all resting street posters hidden so only the floating poster is visible.
      if (pickedRef.current || inspectedGroup.visible) {
        entry.group.visible = false;
        return;
      }

      if (entry.isCluster && entry.clusterFlyers) {
        entry.group.visible = true;
        entry.clusterFlyers.forEach((cf, idx) => {
          applySheetAirDrag(
            cf.geo,
            cf.basePositions,
            cf.group,
            0.46,
            0.46,
            cf.baseX,
            cf.baseY,
            cf.baseZ,
            cf.baseRot,
            "tr",
            cf.airDrag,
            scrollDelta + cf.phaseOffset,
            hoverAmt,
            false,
            idx
          );
        });
        return;
      }

      entry.group.visible = true;
      applySheetAirDrag(
        entry.baseGeo,
        entry.basePositions,
        entry.group,
        1.38,
        1.95,
        entry.poster.restOffsetX,
        entry.poster.streetIndex * STREET_SPACING,
        0.012,
        entry.poster.restAngle,
        entry.poster.restCurlCorner,
        entry.poster.airDrag,
        entry.poster.curlExit ? scrollDelta : 0,
        hoverAmt,
        true,
        0
      );
    };

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = (timeMs: number) => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      lenis.raf(timeMs);
      currentProgress += (targetProgress - currentProgress) * 0.1;

      const camY = currentProgress * 9.18 * STREET_SPACING;
      sceneStateRef.current.camY = camY;

      // Active index readout
      const activeIdx = Math.max(
        0,
        Math.min(POSTERS.length - 1, Math.round(camY / STREET_SPACING))
      );
      if (activeIdx !== lastActiveIdx) {
        lastActiveIdx = activeIdx;
        callbacksRef.current.onActiveIndexChange(activeIdx);
      }

      // Pointer parallax smoothing
      currentParallax.x += (targetParallax.x - currentParallax.x) * 0.07;
      currentParallax.y += (targetParallax.y - currentParallax.y) * 0.07;

      const px = pickedRef.current ? 0 : currentParallax.x;
      const py = pickedRef.current ? 0 : currentParallax.y;

      camera.position.set(px, camY - 0.56 + py, 4.65);
      camera.lookAt(px * 0.35, camY + 0.06 + py * 0.35, 0);

      // Lighting zones blending (calibrated to avoid white blowout; dim floor cleanly in modal view)
      const dayBoost = isDayRef.current ? 1.28 : 1.0;
      const modalDim = pickedRef.current ? 0.24 : 1.0;
      const baseMul = introState.lightMul * modalDim;

      // Dappled zone intensity around Stops 04-05 (camY ~ 2.7..4.5 * spacing)
      const dappledWeight =
        smoothstep(2.2 * STREET_SPACING, 3.0 * STREET_SPACING, camY) *
        (1 - smoothstep(4.2 * STREET_SPACING, 4.9 * STREET_SPACING, camY));

      // Diagonal beam around Stop 09 (7 km de nuit, camY ~ 7.3..8.7 * spacing)
      const beamWeight =
        smoothstep(7.2 * STREET_SPACING, 7.8 * STREET_SPACING, camY) *
        (1 - smoothstep(8.3 * STREET_SPACING, 8.9 * STREET_SPACING, camY));

      mainSpot.position.set(0.24 + px * 0.9, camY - 0.18 + py * 0.7, 4.85);
      mainSpot.target.position.set(px * 0.2, camY + 0.05, 0);
      mainSpot.intensity =
        (25 * (1 - 0.92 * dappledWeight) * dayBoost) * baseMul;

      goboSpot.position.set(
        0.18 + Math.sin(t * 0.55) * 0.18,
        camY + Math.cos(t * 0.42) * 0.14,
        4.6
      );
      goboSpot.target.position.set(
        Math.sin(t * 0.55) * 0.1,
        camY + 0.04,
        0
      );
      goboSpot.intensity = 46 * dappledWeight * dayBoost * baseMul;

      beamSpot.position.set(0.25, 8 * STREET_SPACING - 0.15, 4.55);
      beamSpot.target.position.set(0, 8 * STREET_SPACING, 0);
      beamSpot.intensity = 24 * beamWeight * dayBoost * baseMul;

      ambient.intensity = (isDayRef.current ? 0.55 : 0.16) * baseMul;
      hemi.intensity = (isDayRef.current ? 0.42 : 0.14) * baseMul;

      // Update poster curl deformations & raycast hover
      if (!pickedRef.current) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(pickableTargets, false);
        const hitId =
          hits.length > 0 ? (hits[0].object.userData.posterId as string) : null;

        if (hitId !== hoveredPosterId) {
          hoveredPosterId = hitId;
          renderer.domElement.style.cursor = hitId ? "pointer" : "default";
        }
        const hitPoster = hitId
          ? POSTERS.find((p) => p.id === hitId) ?? null
          : null;
        callbacksRef.current.onHoverChange({
          poster: hitPoster,
          x: pointerScreen.x,
          y: pointerScreen.y,
        });
      } else if (hoveredPosterId !== null) {
        hoveredPosterId = null;
        renderer.domElement.style.cursor = "default";
        callbacksRef.current.onHoverChange({ poster: null, x: 0, y: 0 });
      }

      for (const entry of entries) {
        const posterWorldY = entry.poster.streetIndex * STREET_SPACING;
        const delta = (camY - posterWorldY) / STREET_SPACING;
        // Skip heavy vertex updates if far offscreen, and ensure culled flipped sheets hide cleanly
        if (Math.abs(delta) < 2.2) {
          const isHovered = hoveredPosterId === entry.poster.id;
          entry.hoverAmount += ((isHovered ? 1 : 0) - entry.hoverAmount) * 0.15;
          deformPoster(entry, delta, entry.hoverAmount);
        } else if (delta >= 2.2 && entry.poster.curlExit) {
          entry.group.visible = false;
        } else if (
          delta <= -2.2 &&
          !inspectedGroup.visible &&
          pickedRef.current?.id !== entry.poster.id
        ) {
          entry.group.visible = true;
          entry.group.scale.setScalar(1);
        }
      }

      // Position inspected modal poster in camera-aligned left stage if open
      if (inspectedGroup.visible && sceneStateRef.current.inspectedMesh) {
        const p = sceneStateRef.current.inspectedProgress.t;
        const src = sceneStateRef.current.sourceWorldPose;
        const aspect = camera.aspect;
        const targetX = -Math.min(0.95, aspect * 0.42);
        const targetY = camY - 0.02;
        const targetZ = 1.38;

        inspectedGroup.position.set(
          THREE.MathUtils.lerp(src.x, targetX, p),
          THREE.MathUtils.lerp(src.y, targetY, p),
          THREE.MathUtils.lerp(src.z, targetZ, p)
        );
        inspectedGroup.rotation.set(
          THREE.MathUtils.lerp(0, 0.11, p), // aligns perpendicular to camera tilt
          0,
          THREE.MathUtils.lerp(src.rotZ, 0, p)
        );
        const sc = THREE.MathUtils.lerp(src.scale, 0.74, p);
        inspectedGroup.scale.set(sc, sc, sc);

        modalLight.position.set(targetX - 0.1, targetY - 0.2, 4.7);
        modalLight.target.position.set(targetX, targetY, targetZ);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("click", onClick);
      lenis.destroy();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollTargetRef]);

  // Handle Pick-Up Modal open/close 3D lift animation via GSAP
  useEffect(() => {
    const st = sceneStateRef.current;
    const { inspectedGroup, modalLight, entries, lenis } = st;
    if (!inspectedGroup || !modalLight) return;

    if (pickedPoster) {
      lenis?.stop();

      // Clear previous children
      while (inspectedGroup.children.length > 0) {
        const ch = inspectedGroup.children[0] as THREE.Mesh;
        ch.geometry.dispose();
        inspectedGroup.remove(ch);
      }

      entries.forEach((e) => {
        e.group.visible = false;
      });
      const sourceEntry = entries.find((e) => e.poster.id === pickedPoster.id);

      const isSquare = pickedPoster.isCluster;
      const w = isSquare ? 1.45 : 1.38;
      const h = isSquare ? 1.45 : 1.95;
      const existingTex = sourceEntry
        ? ((sourceEntry.frontMesh.material as THREE.MeshStandardMaterial).map ??
          createPosterTextureSet(pickedPoster.id).texture)
        : createPosterTextureSet(pickedPoster.id).texture;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h, 1, 1),
        new THREE.MeshStandardMaterial({
          map: existingTex,
          roughness: 0.72,
          metalness: 0.01,
        })
      );
      mesh.castShadow = true;
      inspectedGroup.add(mesh);
      st.inspectedMesh = mesh;

      st.sourceWorldPose = sourceEntry
        ? {
            x: sourceEntry.group.position.x,
            y: sourceEntry.group.position.y,
            z: sourceEntry.group.position.z,
            rotZ: sourceEntry.group.rotation.z,
            scale: sourceEntry.group.scale.x || 1,
          }
        : { x: 0, y: st.camY, z: 0.01, rotZ: 0, scale: 1 };

      inspectedGroup.visible = true;
      st.inspectedProgress.t = 0;

      gsap.killTweensOf(st.inspectedProgress);
      gsap.killTweensOf(modalLight);
      gsap.to(st.inspectedProgress, {
        t: 1,
        duration: 0.56,
        ease: "power3.out",
      });
      gsap.to(modalLight, {
        intensity: 17,
        duration: 0.45,
        ease: "power2.out",
      });
    } else if (inspectedGroup.visible) {
      gsap.killTweensOf(st.inspectedProgress);
      gsap.killTweensOf(modalLight);
      gsap.to(modalLight, { intensity: 0, duration: 0.3 });
      gsap.to(st.inspectedProgress, {
        t: 0,
        duration: 0.42,
        ease: "power3.inOut",
        onComplete: () => {
          inspectedGroup.visible = false;
          entries.forEach((e) => {
            e.group.visible = true;
          });
          lenis?.start();
        },
      });
    }
  }, [pickedPoster]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 h-screen w-screen overflow-hidden"
      aria-label="3D interactive poster street"
    />
  );
}
