import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { message } from 'antd';

// Initialize cube navigation scene
export const initCubeScene = (cubeCanvasRef) => {
  if (!cubeCanvasRef.current) return null;

  const width = 120;
  const height = 120;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
  camera.position.set(3, 3, 3);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas: cubeCanvasRef.current,
    antialias: true,
    alpha: true,
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const geometry = new THREE.BoxGeometry(2, 2, 2);
  const materials = [
    new THREE.MeshBasicMaterial({ color: 0xB0B0B0, transparent: true, opacity: 0.8 }),
    new THREE.MeshBasicMaterial({ color: 0x888888, transparent: true, opacity: 0.8 }),
    new THREE.MeshBasicMaterial({ color: 0xD3D3D3, transparent: true, opacity: 0.8 }),
    new THREE.MeshBasicMaterial({ color: 0x6E6E6E, transparent: true, opacity: 0.8 }),
    new THREE.MeshBasicMaterial({ color: 0xA9A9A9, transparent: true, opacity: 0.8 }),
    new THREE.MeshBasicMaterial({ color: 0x505050, transparent: true, opacity: 0.8 }),
  ];

  const cube = new THREE.Mesh(geometry, materials);
  
  const edges = new THREE.EdgesGeometry(geometry);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x333333 }));
  cube.add(line);
  
  scene.add(cube);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambientLight);

  return { scene, camera, cube, renderer };
};

// Initialize main THREE.js scene
export const initMainScene = (containerRef, lights, lightRefs, groundPlaneRef, ambientLightRef, shadows) => {
  if (!containerRef.current) return null;

  if (containerRef.current.firstChild) {
    containerRef.current.innerHTML = '';
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e8e8e8');

  const camera = new THREE.PerspectiveCamera(
    45,
    containerRef.current.clientWidth / containerRef.current.clientHeight,
    0.1,
    1000
  );
  camera.position.set(6, 6, 6);

  const renderer = new THREE.WebGLRenderer({ 
    antialias: true,
    alpha: false,
  });
  renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  containerRef.current.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.zoomSpeed = 1.2;
  controls.enablePan = true;

  // Reduced ambient light for better contrast
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.15);
  scene.add(ambientLight);
  ambientLightRef.current = ambientLight;

  // Add directional lights with stronger settings
  lights.forEach((light, index) => {
    const dirLight = new THREE.DirectionalLight(light.color, light.intensity);
    dirLight.position.set(...light.position);
    
    // Key light (light1) - main light source with shadows
    if (light.id === 'light1') {
      dirLight.castShadow = shadows;
      
      const target = new THREE.Object3D();
      target.position.set(0, 0, 0);
      scene.add(target);
      dirLight.target = target;
      
      // Enhanced shadow settings
      dirLight.shadow.mapSize.width = 4096;
      dirLight.shadow.mapSize.height = 4096;
      dirLight.shadow.camera.near = 0.5;
      dirLight.shadow.camera.far = 50;
      dirLight.shadow.camera.left = -15;
      dirLight.shadow.camera.right = 15;
      dirLight.shadow.camera.top = 15;
      dirLight.shadow.camera.bottom = -15;
      dirLight.shadow.bias = -0.0005;
      dirLight.shadow.normalBias = 0.02;
    }
    
    scene.add(dirLight);
    lightRefs.current[light.id] = dirLight;
  });

  // Enhanced ground plane for shadows
  const planeGeometry = new THREE.PlaneGeometry(40, 40);
  const planeMaterial = new THREE.ShadowMaterial({ 
    opacity: 0.4,
    color: 0x000000
  });
  const plane = new THREE.Mesh(planeGeometry, planeMaterial);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = -2.5;
  plane.receiveShadow = true;
  plane.visible = shadows;
  scene.add(plane);
  groundPlaneRef.current = plane;

  return { scene, camera, renderer, controls };
};

// Create shader material for light visualization
export const createShaderMaterial = (litSideColor, shadowSideColor) => {
  return new THREE.ShaderMaterial({
    uniforms: {
      lightDirection: { value: new THREE.Vector3(1, 0, 0) },
      litColor: { value: new THREE.Color(litSideColor) },
      shadowColor: { value: new THREE.Color(shadowSideColor) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 lightDirection;
      uniform vec3 litColor;
      uniform vec3 shadowColor;
      varying vec3 vNormal;
      varying vec3 vPosition;
      
      void main() {
        vec3 normalizedLightDir = normalize(lightDirection);
        float lightDot = dot(vNormal, normalizedLightDir);
        
        // Smooth transition between lit and shadow sides
        float mixFactor = smoothstep(-0.3, 0.3, lightDot);
        
        vec3 finalColor = mix(shadowColor, litColor, mixFactor);
        
        // Add subtle shading for depth
        float shading = max(0.3, lightDot * 0.5 + 0.5);
        finalColor *= shading;
        
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
  });
};

// Load 3D model
export const loadModel = (
  modelUrl,
  sceneRef,
  cameraRef,
  controlsRef,
  currentModelRef,
  materialProps,
  lightVisualization,
  litSideColor,
  shadowSideColor,
  shadows
) => {
  if (!sceneRef.current) return;

  if (currentModelRef.current) {
    sceneRef.current.remove(currentModelRef.current);
  }

  const loader = new GLTFLoader();
  message.loading({ content: 'Loading model...', key: 'load' });

  loader.load(
    modelUrl,
    (gltf) => {
      const model = gltf.scene;

      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      const modelGroup = new THREE.Group();
      
      model.position.sub(center);
      modelGroup.add(model);

      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = 5 / maxDim;
      modelGroup.scale.setScalar(scale);

      const distance = Math.max(size.x, size.y, size.z) * 2;
      cameraRef.current.position.set(distance, distance, distance);
      cameraRef.current.lookAt(0, 0, 0);

      // Enhanced material for better light response
      const createMaterial = () => {
        if (lightVisualization) {
          return createShaderMaterial(litSideColor, shadowSideColor);
        } else {
          return new THREE.MeshStandardMaterial({
            color: materialProps.color,
            roughness: materialProps.roughness,
            metalness: materialProps.metalness,
            envMapIntensity: 1.0,
          });
        }
      };
      
      const sharedMaterial = createMaterial();

      model.traverse((child) => {
        if (child.isMesh) {
          if (!child.geometry.attributes.normal) {
            child.geometry.computeVertexNormals();
          }
          child.material = sharedMaterial;
          child.castShadow = shadows;
          child.receiveShadow = shadows;
        }
      });

      sceneRef.current.add(modelGroup);
      currentModelRef.current = modelGroup;

      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();

      const initialCameraPos = new THREE.Vector3(6, 6, 6);
      const startPos = cameraRef.current.position.clone();
      const duration = 1000;
      const startTime = performance.now();

      const animateCamera = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeProgress = progress < 0.5 
          ? 2 * progress * progress 
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        
        cameraRef.current.position.lerpVectors(startPos, initialCameraPos, easeProgress);
        controlsRef.current.update();
        
        if (progress < 1) {
          requestAnimationFrame(animateCamera);
        }
      };

      requestAnimationFrame(animateCamera);

      message.success({ content: 'Model loaded!', key: 'load' });
    },
    undefined,
    (error) => {
      console.error('Load error:', error);
      message.error({ content: 'Failed to load model', key: 'load' });
    }
  );
};

// Handle camera navigation to specific views
export const handleCubeClick = (face, cameraRef, controlsRef) => {
  if (!controlsRef.current || !cameraRef.current) return;
  
  const cam = cameraRef.current;
  const controls = controlsRef.current;
  const distance = 6;
  
  let targetPosition = new THREE.Vector3();
  
  switch (face) {
    case 'front': targetPosition.set(0, 0, distance); break;
    case 'back': targetPosition.set(0, 0, -distance); break;
    case 'right': targetPosition.set(distance, 0, 0); break;
    case 'left': targetPosition.set(-distance, 0, 0); break;
    case 'top': targetPosition.set(0, distance, 0); break;
    case 'bottom': targetPosition.set(0, -distance, 0); break;
    default: return;
  }
  
  const startPos = cam.position.clone();
  const duration = 500;
  const startTime = performance.now();
  
  const animateCamera = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeProgress = progress < 0.5 
      ? 2 * progress * progress 
      : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    
    cam.position.lerpVectors(startPos, targetPosition, easeProgress);
    cam.lookAt(0, 0, 0);
    controls.update();
    
    if (progress < 1) {
      requestAnimationFrame(animateCamera);
    }
  };
  
  requestAnimationFrame(animateCamera);
};

// Update light position based on angle
export const updateLightPosition = (lightAngle, lightRefs, lightVisualization, currentModelRef) => {
  if (!lightRefs.current['light1']) return;

  const radius = 10;
  const angleRad = (-lightAngle * Math.PI) / 180;
  
  const x = radius * Math.cos(angleRad);
  const z = radius * Math.sin(angleRad);
  const y = 6;
  
  const keyLight = lightRefs.current['light1'];
  keyLight.position.set(x, y, z);
  keyLight.target.position.set(0, 0, 0);
  keyLight.target.updateMatrixWorld();
  
  // Update shader uniform if using light visualization
  if (lightVisualization && currentModelRef.current) {
    const lightDir = new THREE.Vector3(x, y, z).normalize();
    currentModelRef.current.traverse((child) => {
      if (child.isMesh && child.material.isShaderMaterial) {
        child.material.uniforms.lightDirection.value = lightDir;
      }
    });
  }
};

// Update lights when settings change
export const updateLights = (lights, lightRefs, shadows, groundPlaneRef, rendererRef) => {
  Object.keys(lightRefs.current).forEach(lightId => {
    const light = lights.find(l => l.id === lightId);
    const lightObj = lightRefs.current[lightId];
    if (light && lightObj && lightId !== 'light1') {
      lightObj.color.set(light.color);
      lightObj.intensity = light.intensity;
      lightObj.position.set(...light.position);
    } else if (light && lightObj && lightId === 'light1') {
      lightObj.color.set(light.color);
      lightObj.intensity = light.intensity;
      lightObj.castShadow = shadows;
    }
  });

  if (groundPlaneRef.current) {
    groundPlaneRef.current.visible = shadows;
  }

  // Toggle renderer shadow map
  if (rendererRef && rendererRef.current) {
    rendererRef.current.shadowMap.enabled = shadows;
    rendererRef.current.shadowMap.needsUpdate = true;
  }
};

// Update material properties
export const updateMaterialProps = (
  currentModelRef,
  materialProps,
  shadows,
  lightVisualization,
  litSideColor,
  shadowSideColor
) => {
  if (currentModelRef.current) {
    currentModelRef.current.traverse((child) => {
      if (child.isMesh) {
        if (lightVisualization) {
          // Create shader material for visualization
          const shaderMaterial = createShaderMaterial(litSideColor, shadowSideColor);
          child.material = shaderMaterial;
        } else {
          // Use standard material
          if (!child.material.isShaderMaterial) {
            child.material.roughness = materialProps.roughness;
            child.material.metalness = materialProps.metalness;
            child.material.color.set(materialProps.color);
          } else {
            // Switch back from shader material to standard material
            child.material = new THREE.MeshStandardMaterial({
              color: materialProps.color,
              roughness: materialProps.roughness,
              metalness: materialProps.metalness,
              envMapIntensity: 1.0,
            });
          }
        }
        child.material.needsUpdate = true;
        child.castShadow = shadows;
        child.receiveShadow = shadows;
      }
    });
  }
};
