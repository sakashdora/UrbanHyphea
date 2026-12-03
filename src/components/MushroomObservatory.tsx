import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  OYSTER_CLUSTER_SPECS,
  buildBarkSubstrateGeometry,
  buildCurvedStipeGeometry,
  buildGillLamellaeGeometry,
  buildHyphaeTendrilGeometries,
  buildOysterCapGeometry,
  evaluateSpecimenScrollPose,
  getBarkSurfaceY,
} from '../three/mushroomGeometry';
import {
  createContactShadowTexture,
  createSpecimenTextureBundle,
} from '../three/mushroomTextures';
import { getCylinderFramingDistance } from '../three/cameraFraming';
import { SITE_IMAGES } from '../data/assets';

/** Direction the camera looks from (elevated three-quarter view). */
const VIEW_DIRECTION = new THREE.Vector3(2.6, 1.35, 3.4).normalize();

interface MushroomObservatoryProps {
  tourProgress?: RefObject<number>;
  onUnavailable?: () => void;
  placeholder?: ReactNode;
}

export function MushroomObservatory({ tourProgress, onUnavailable, placeholder }: MushroomObservatoryProps = {}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const [ready, setReady] = useState(false);
  const [showPlaceholder, setShowPlaceholder] = useState(Boolean(placeholder));

  useEffect(() => {
    if (!ready || !showPlaceholder) return;
    const timer = window.setTimeout(() => setShowPlaceholder(false), 560);
    return () => window.clearTimeout(timer);
  }, [ready, showPlaceholder]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const motionPref = window.matchMedia('(prefers-reduced-motion: reduce)');

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglSupported(false);
      onUnavailable?.();
      return;
    }

    let disposed = false;
    let frameId = 0;
    let resumeTimer = 0;
    let controls: OrbitControls | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let visibilityObserver: IntersectionObserver | null = null;
    const disposables: { dispose: () => void }[] = [];

    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 320);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, tourProgress ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.setAttribute('aria-label', tourProgress
      ? '3D model of an oyster mushroom cluster growing on bark'
      : '3D model of an oyster mushroom cluster growing on bark. Drag to rotate.');
    renderer.domElement.setAttribute('role', 'img');

    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    // Compute heavy procedural noise textures off the main thread while building scene geometry.
    const textureBundlePromise = createSpecimenTextureBundle(maxAnisotropy, 384, 384);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 60);

    // Studio environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.28;
    roomEnv.dispose();
    pmremGenerator.dispose();
    disposables.push(envTarget);

    // Natural daylight for the light page canvas
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcdd6cc, 0.95));

    const keyLight = new THREE.DirectionalLight(0xfffdf7, 2.4);
    keyLight.position.set(3.2, 4.8, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(tourProgress ? 0xeaf0dc : 0xa7c957, 1.2);
    rimLight.position.set(-2.8, 2.2, -2.6);
    scene.add(rimLight);

    const gillLight = new THREE.PointLight(0xfcf2df, 1.2, 6, 1.5);
    gillLight.position.set(0.4, 0.45, 1.5);
    scene.add(gillLight);

    const shadowTex = createContactShadowTexture();
    disposables.push(shadowTex);

    // `stage` stays still (holds the ground shadow); `model` floats, sways and follows the pointer.
    const stage = new THREE.Group();
    scene.add(stage);
    const model = new THREE.Group();
    stage.add(model);

    // 1. Soft contact shadow on the floor
    const shadowGeo = new THREE.CircleGeometry(2.0, 48);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.y = 0.005;
    stage.add(shadowMesh);
    disposables.push(shadowGeo, shadowMat);

    // 2. Bark substrate (textures bound once worker resolves)
    const barkGeo = buildBarkSubstrateGeometry();
    const barkMat = new THREE.MeshStandardMaterial({
      bumpScale: 0.04,
      roughness: 0.92,
      metalness: 0.0,
    });
    const barkMesh = new THREE.Mesh(barkGeo, barkMat);
    barkMesh.castShadow = true;
    barkMesh.receiveShadow = true;
    model.add(barkMesh);
    disposables.push(barkGeo, barkMat);

    // 3. Mycelium collar & hyphae tendrils
    const collarGeo = new THREE.SphereGeometry(0.24, 24, 14);
    collarGeo.scale(1.15, 0.28, 1.15);
    const hyphaeMat = new THREE.MeshStandardMaterial({
      color: 0xe8eedd,
      roughness: 0.88,
      metalness: 0.0,
    });
    const collarMesh = new THREE.Mesh(collarGeo, hyphaeMat);
    collarMesh.position.set(0, getBarkSurfaceY(0, 0) - 0.02, 0.02);
    model.add(collarMesh);
    disposables.push(collarGeo, hyphaeMat);

    for (const geo of buildHyphaeTendrilGeometries(20)) {
      model.add(new THREE.Mesh(geo, hyphaeMat));
      disposables.push(geo);
    }

    // 4. Stipe, gill & shared cap materials
    const stipeMat = new THREE.MeshStandardMaterial({
      bumpScale: 0.028,
      roughness: 0.82,
      metalness: 0.0,
      vertexColors: true,
    });

    const gillMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5ebda,
      roughness: 0.65,
      metalness: 0.0,
      sheen: 0.35,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0xfff8ed),
      vertexColors: true,
      side: THREE.DoubleSide,
    });

    const capMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      bumpScale: 0.038,
      roughness: 0.74,
      metalness: 0.0,
      sheen: 0.45,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0xf5f1e8),
      clearcoat: 0.12,
      clearcoatRoughness: 0.58,
      vertexColors: true,
    });
    disposables.push(stipeMat, gillMat, capMat);

    // 5. Oyster fruiting bodies
    const clusterGroup = new THREE.Group();
    clusterGroup.position.y = getBarkSurfaceY(0, 0) - 0.05;
    model.add(clusterGroup);

    const capGroups: THREE.Group[] = [];
    const tintColor = new THREE.Color();

    for (const spec of OYSTER_CLUSTER_SPECS) {
      const mushroomGroup = new THREE.Group();

      const stipeGeo = buildCurvedStipeGeometry(spec);
      const stipeMesh = new THREE.Mesh(stipeGeo, stipeMat);
      stipeMesh.castShadow = true;
      stipeMesh.receiveShadow = true;
      mushroomGroup.add(stipeMesh);
      disposables.push(stipeGeo);

      const capGroup = new THREE.Group();
      const topAnchor = spec.stemControlPoints[spec.stemControlPoints.length - 1];
      capGroup.position.set(topAnchor[0], topAnchor[1] - 0.02, topAnchor[2]);
      capGroup.rotation.set(spec.capPitch, spec.capYaw, spec.capRoll, 'YXZ');
      capGroup.userData.baseY = capGroup.position.y;
      capGroup.userData.baseRotX = spec.capPitch;
      capGroup.userData.baseRotZ = spec.capRoll;

      const capGeo = buildOysterCapGeometry(spec);
      // Bake each cap's tint directly into vertex colors so all 7 caps share one MeshPhysicalMaterial.
      tintColor.setHex(spec.tintHex);
      const colorAttr = capGeo.getAttribute('color');
      if (colorAttr) {
        for (let i = 0; i < colorAttr.count; i++) {
          colorAttr.setXYZ(
            i,
            colorAttr.getX(i) * tintColor.r,
            colorAttr.getY(i) * tintColor.g,
            colorAttr.getZ(i) * tintColor.b,
          );
        }
        colorAttr.needsUpdate = true;
      }

      const capMesh = new THREE.Mesh(capGeo, capMat);
      capMesh.castShadow = true;
      capMesh.receiveShadow = true;
      capGroup.add(capMesh);

      const gillGeo = buildGillLamellaeGeometry(spec);
      const gillMesh = new THREE.Mesh(gillGeo, gillMat);
      gillMesh.receiveShadow = true;
      capGroup.add(gillMesh);

      mushroomGroup.add(capGroup);
      clusterGroup.add(mushroomGroup);
      capGroups.push(capGroup);
      disposables.push(capGeo, gillGeo);
    }

    // ---- Camera framing: fit the whole specimen for every rotation angle ----
    const rawBounds = new THREE.Box3().setFromObject(model);
    const reach = Math.max(
      Math.abs(rawBounds.min.x),
      Math.abs(rawBounds.max.x),
      Math.abs(rawBounds.min.z),
      Math.abs(rawBounds.max.z)
    );
    const fitBounds = new THREE.Box3(
      new THREE.Vector3(-reach, rawBounds.min.y, -reach),
      new THREE.Vector3(reach, rawBounds.max.y + 0.06, reach)
    );
    const target = fitBounds.getCenter(new THREE.Vector3());
    target.y -= 0.04;

    const frameCamera = () => {
      const aspect = camera.aspect;
      camera.fov = aspect < 0.9 ? 36 : 30;
      const distance = getCylinderFramingDistance(
        reach,
        fitBounds.min.y,
        fitBounds.max.y,
        target,
        VIEW_DIRECTION,
        camera.fov,
        aspect
      );
      camera.position.copy(target).addScaledVector(VIEW_DIRECTION, distance);
      camera.near = Math.max(0.05, distance - reach * 3);
      camera.far = distance + reach * 6;
      camera.updateProjectionMatrix();
      return distance;
    };

    let fitDistance = frameCamera();

    // ---- Controls: drag to orbit; no zoom/pan so page scroll is never hijacked ----
    const orbit = new OrbitControls(camera, renderer.domElement);
    controls = orbit;
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.07;
    orbit.enablePan = false;
    orbit.enableZoom = false;
    orbit.rotateSpeed = 0.7;
    orbit.minPolarAngle = Math.PI * 0.22;
    orbit.maxPolarAngle = Math.PI * 0.5;
    orbit.target.copy(target);
    orbit.enabled = !tourProgress;
    orbit.autoRotate = orbit.enabled && !motionPref.matches;
    orbit.autoRotateSpeed = 0.9;
    orbit.update();

    const syncControlDistance = () => {
      orbit.minDistance = fitDistance;
      orbit.maxDistance = fitDistance;
    };
    syncControlDistance();

    const onStart = () => {
      window.clearTimeout(resumeTimer);
      orbit.autoRotate = false;
    };
    const onEnd = () => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        orbit.autoRotate = orbit.enabled && !motionPref.matches;
      }, 2200);
    };
    orbit.addEventListener('start', onStart);
    orbit.addEventListener('end', onEnd);

    // ---- Pointer parallax (desktop) & scroll-linked motion ----
    const pointer = { x: 0, y: 0 };
    const pointerEased = { x: 0, y: 0 };
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    if (!tourProgress) window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let scrollProgress = 0;
    let scrollEased = 0;
    const handleScroll = () => {
      const rect = container.getBoundingClientRect();
      const total = rect.height + window.innerHeight;
      scrollProgress = THREE.MathUtils.clamp((window.innerHeight - rect.bottom + rect.height) / total, 0, 1);
    };
    if (!tourProgress) {
      handleScroll();
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    const tourTarget = new THREE.Vector3();
    const verticalAxis = new THREE.Vector3(0, 1, 0);
    const tourDirection = new THREE.Vector3();
    const myceliumColour = hyphaeMat.color.clone();
    const highlightedMycelium = new THREE.Color(0xfff9e9);
    let dampedTourProgress = motionPref.matches ? 0 : (tourProgress?.current ?? 0);
    let lastTourProgress = Number.NaN;
    let forceTourRender = true;

    function applyTourPose(progress: number) {
      const pose = evaluateSpecimenScrollPose(progress);
      tourTarget.fromArray(pose.target);
      const intro = Math.min(progress, 0);
      tourDirection.fromArray(pose.position).sub(tourTarget).normalize().applyAxisAngle(verticalAxis, -intro * 0.24);
      tourTarget.lerp(target, 0.55);

      const capLift = pose.explodeAmount * 0.25;
      const distance = getCylinderFramingDistance(
        reach, fitBounds.min.y, fitBounds.max.y + capLift,
        tourTarget, tourDirection, camera.fov, camera.aspect,
      );
      camera.position.copy(tourTarget).addScaledVector(tourDirection, distance);
      camera.lookAt(tourTarget);
      model.rotation.y = pose.specimenYaw + intro * 1.25;
      capGroups.forEach((cap) => {
        cap.position.y = cap.userData.baseY + capLift;
      });
      keyLight.intensity = pose.keyLightIntensity;
      rimLight.intensity = pose.rimLightIntensity;
      gillLight.intensity = pose.gillBounceIntensity;
      hyphaeMat.color.lerpColors(myceliumColour, highlightedMycelium, pose.hyphaeGlow);
    }

    const initialTime = performance.now();
    let lastFrameTime = initialTime;
    let isVisible = true;
    let firstFrame = true;
    let texturesReady = false;

    const renderScene = (now: number) => {
      frameId = 0;
      if (disposed || !texturesReady || !isVisible || document.hidden) return;

      const dt = Math.min(Math.max((now - lastFrameTime) / 1000, 0.001), 0.05);
      lastFrameTime = now;

      const reduce = motionPref.matches;
      const t = (now - initialTime) / 1000;
      const damp = 1 - Math.exp(-8 * dt);

      pointerEased.x += (pointer.x - pointerEased.x) * damp;
      pointerEased.y += (pointer.y - pointerEased.y) * damp;
      scrollEased += (scrollProgress - scrollEased) * (1 - Math.exp(-10 * dt));

      if (tourProgress) {
        const targetProgress = reduce ? 0 : tourProgress.current;
        if (reduce) {
          dampedTourProgress = 0;
        } else {
          const diff = targetProgress - dampedTourProgress;
          if (Math.abs(diff) < 0.00015) {
            dampedTourProgress = targetProgress;
          } else {
            dampedTourProgress += diff * (1 - Math.exp(-18 * dt));
          }
        }

        if (dampedTourProgress === lastTourProgress && !forceTourRender) {
          frameId = requestAnimationFrame(renderScene);
          return;
        }
        forceTourRender = false;
        lastTourProgress = dampedTourProgress;
        applyTourPose(dampedTourProgress);
      } else if (!reduce) {
        model.position.y = Math.sin(t * 1.1) * 0.035;
        model.rotation.z = Math.sin(t * 0.7) * 0.015 + pointerEased.x * -0.04;
        model.rotation.x = Math.cos(t * 0.6) * 0.012 + pointerEased.y * 0.05;
        model.rotation.y = scrollEased * Math.PI * 0.6 + pointerEased.x * 0.18;

        capGroups.forEach((cap, i) => {
          cap.rotation.x = cap.userData.baseRotX + Math.sin(t * 1.3 + i * 1.7) * 0.02;
          cap.rotation.z = cap.userData.baseRotZ + Math.cos(t * 1.1 + i * 2.3) * 0.018;
        });

        const s = 1 - model.position.y * 1.2;
        shadowMesh.scale.set(s, 1, s);
        shadowMat.opacity = 0.45 - model.position.y * 1.5;
      }

      if (!tourProgress) orbit.update();
      renderer.render(scene, camera);

      if (firstFrame) {
        firstFrame = false;
        setReady(true);
      }
      frameId = requestAnimationFrame(renderScene);
    };

    const startRendering = () => {
      if (!frameId && texturesReady && !disposed && isVisible && !document.hidden) {
        lastFrameTime = performance.now();
        frameId = requestAnimationFrame(renderScene);
      }
    };

    const stopRendering = () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? false;
        if (isVisible) startRendering();
        else stopRendering();
      },
      { rootMargin: '120px' }
    );
    visibilityObserver.observe(container);

    const handleTabVisibility = () => {
      if (document.hidden) stopRendering();
      else if (isVisible) startRendering();
    };
    document.addEventListener('visibilitychange', handleTabVisibility);

    const handleResize = () => {
      if (disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      renderer.setSize(w, h);
      if (tourProgress) {
        camera.fov = camera.aspect < 0.9 ? 36 : 30;
        camera.updateProjectionMatrix();
        lastTourProgress = Number.NaN;
        forceTourRender = true;
        return;
      }
      const dir = camera.position.clone().sub(orbit.target).normalize();
      fitDistance = frameCamera();
      camera.position.copy(orbit.target).addScaledVector(dir, fitDistance);
      syncControlDistance();
      orbit.update();
    };

    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Bind worker-computed textures, pre-compile shaders, and kick off rendering.
    void textureBundlePromise.then((bundle) => {
      if (disposed) {
        bundle.cap.albedo.dispose();
        bundle.cap.bump.dispose();
        bundle.cap.roughness.dispose();
        bundle.stipe.albedo.dispose();
        bundle.stipe.bump.dispose();
        bundle.bark.albedo.dispose();
        bundle.bark.bump.dispose();
        return;
      }

      capMat.map = bundle.cap.albedo;
      capMat.bumpMap = bundle.cap.bump;
      capMat.roughnessMap = bundle.cap.roughness;
      capMat.needsUpdate = true;

      stipeMat.map = bundle.stipe.albedo;
      stipeMat.bumpMap = bundle.stipe.bump;
      stipeMat.needsUpdate = true;

      barkMat.map = bundle.bark.albedo;
      barkMat.bumpMap = bundle.bark.bump;
      barkMat.needsUpdate = true;

      disposables.push(
        bundle.cap.albedo,
        bundle.cap.bump,
        bundle.cap.roughness,
        bundle.stipe.albedo,
        bundle.stipe.bump,
        bundle.bark.albedo,
        bundle.bark.bump,
      );

      if (tourProgress) {
        dampedTourProgress = motionPref.matches ? 0 : tourProgress.current;
        applyTourPose(dampedTourProgress);
      }
      renderer.compile(scene, camera);
      texturesReady = true;
      startRendering();
    });

    return () => {
      disposed = true;
      stopRendering();
      window.clearTimeout(resumeTimer);
      document.removeEventListener('visibilitychange', handleTabVisibility);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      visibilityObserver?.disconnect();
      resizeObserver?.disconnect();
      if (controls) {
        controls.removeEventListener('start', onStart);
        controls.removeEventListener('end', onEnd);
        controls.dispose();
      }
      for (const d of disposables) d.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onUnavailable, tourProgress]);

  return (
    <div className="specimen-viewer relative w-full aspect-square max-h-[620px] sm:aspect-[5/4] lg:aspect-square select-none">
      {showPlaceholder && webglSupported && placeholder && (
        <div className={`absolute inset-0 transition-opacity duration-500 ease-out pointer-events-none ${ready ? 'opacity-0' : 'opacity-100'}`}>
          {placeholder}
        </div>
      )}
      <div
        ref={mountRef}
        className={`absolute inset-0 transition-opacity ease-out ${tourProgress ? 'pointer-events-none duration-500' : 'cursor-grab active:cursor-grabbing duration-1000'} ${ready ? 'opacity-100' : 'opacity-0'}`}
        style={tourProgress ? undefined : {
          maskImage: 'radial-gradient(ellipse 72% 72% at 50% 50%, #000 62%, transparent 100%)',
        }}
      />

      {!webglSupported && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <img
            src={SITE_IMAGES.heroMushrooms}
            alt="Oyster mushroom cluster"
            className="w-64 h-64 rounded-full object-cover mb-4 shadow-lg"
          />
          <p className="text-xs font-mono text-[#6b7280]">Pleurotus ostreatus · cultivated cluster</p>
        </div>
      )}
    </div>
  );
}
