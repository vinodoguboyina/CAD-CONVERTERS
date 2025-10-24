import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Upload, message, Modal } from 'antd';
import { InboxOutlined, DownloadOutlined, ReloadOutlined, CloudUploadOutlined } from '@ant-design/icons';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import '../App.css';

const { Dragger } = Upload;

// Lighting themes - colors apply to lights, not background
const LIGHTING_THEMES = [
  { id: 'studio', name: 'Studio', keyColor: '#ffffff', fillColor: '#ffffff', rimColor: '#ffffff' },
  { id: 'warm', name: 'Warm', keyColor: '#ff6b35', fillColor: '#f7931e', rimColor: '#fdc830' },
  { id: 'cool', name: 'Cool', keyColor: '#4facfe', fillColor: '#00f2fe', rimColor: '#43e97b' },
  { id: 'sunset', name: 'Sunset', keyColor: '#ff6b35', fillColor: '#f093fb', rimColor: '#feca57' },
  { id: 'ocean', name: 'Ocean', keyColor: '#06b6d4', fillColor: '#0891b2', rimColor: '#a8c0ff' },
  { id: 'vibrant', name: 'Vibrant', keyColor: '#f72585', fillColor: '#7209b7', rimColor: '#3a0ca3' },
];

const IgesConverter = () => {
  const [uploading, setUploading] = useState(false);
  const [converting, setConverting] = useState(false);
  const [modelId, setModelId] = useState(null);
  const [fileName, setFileName] = useState('');
  const [progress, setProgress] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('studio');
  const [lightAngle, setLightAngle] = useState(149); // Rotation angle in degrees
   const [lights, setLights] = useState([
    { id: 'light1', name: 'Key Light', color: '#ffffff', intensity: 1.5, position: [5, 5, 5] },
    { id: 'light2', name: 'Fill Light', color: '#ffffff', intensity: 0.8, position: [-3, 3, 2] },
    { id: 'light3', name: 'Rim Light', color: '#ffffff', intensity: 1.0, position: [0, 3, -5] },
  ]);
  const [materialProps, setMaterialProps] = useState({
    roughness: 0.5,
    metalness: 0.5,
    color: '#cccccc'
  });
  const [shadows, setShadows] = useState(true);
  const [lightVisualization, setLightVisualization] = useState(false);
  const [litSideColor, setLitSideColor] = useState('#ff9800');
  const [shadowSideColor, setShadowSideColor] = useState('#2196f3');
  
  const containerRef = useRef(null);
  const cubeCanvasRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const animationFrameRef = useRef(null);
  const currentModelRef = useRef(null);
  const cubeSceneRef = useRef(null);
  const lightRefs = useRef({});
  const groundPlaneRef = useRef(null);
  const ambientLightRef = useRef(null);

  const API_BASE_URL = 'http://localhost:5000';

  // Initialize cube navigation
  const initCubeScene = useCallback(() => {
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
  }, []);

  // Initialize main scene
  const initScene = useCallback(() => {
    if (!containerRef.current) return;

    if (rendererRef.current) {
      containerRef.current.innerHTML = '';
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#e8e8e8');
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(6, 6, 6);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: false,
    });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.zoomSpeed = 1.2;
    controls.enablePan = true;
    controlsRef.current = controls;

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
        dirLight.castShadow = true;
        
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
    scene.add(plane);
    groundPlaneRef.current = plane;

    // Animation loop
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);
      
      if (cubeSceneRef.current && cubeSceneRef.current.cube && cameraRef.current) {
        const cubeScene = cubeSceneRef.current;
        const mainCam = cameraRef.current;
        const cubeCamPos = mainCam.position.clone().normalize().multiplyScalar(4);
        cubeScene.camera.position.copy(cubeCamPos);
        cubeScene.camera.lookAt(0, 0, 0);
        cubeScene.renderer.render(cubeScene.scene, cubeScene.camera);
      }
      
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    setSceneReady(true);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [initCubeScene]);

  useEffect(() => {
    let cleanup;
    const timer = setTimeout(() => {
      if (containerRef.current) {
        cleanup = initScene();
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (cleanup) cleanup();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      if (cubeSceneRef.current?.renderer) {
        cubeSceneRef.current.renderer.dispose();
      }
    };
  }, [initScene]);

  // Update light position based on angle
  useEffect(() => {
    if (!sceneRef.current || !lightRefs.current['light1']) return;

    const radius = 10;
    // Negate the angle to match the visual control direction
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
  }, [lightAngle, lightVisualization]);

  // Update lights when settings change
  useEffect(() => {
    if (!sceneRef.current) return;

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
  }, [lights, shadows]);

  // Update material when props change
  useEffect(() => {
    if (currentModelRef.current) {
      currentModelRef.current.traverse((child) => {
        if (child.isMesh) {
          if (lightVisualization) {
            // Create shader material for visualization
            const shaderMaterial = new THREE.ShaderMaterial({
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
  }, [materialProps, shadows, lightVisualization, litSideColor, shadowSideColor]);

  // Initialize cube scene when model is loaded
  useEffect(() => {
    if (modelId && !cubeSceneRef.current) {
      const cubeScene = initCubeScene();
      cubeSceneRef.current = cubeScene;
    }
  }, [modelId, initCubeScene]);

  // Load model
  const loadModel = useCallback((modelUrl) => {
    if (!sceneRef.current || !sceneReady) {
      setTimeout(() => loadModel(modelUrl), 500);
      return;
    }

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
            // Custom shader material for light direction visualization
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
            child.castShadow = true;
            child.receiveShadow = true;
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
  }, [sceneReady, materialProps, lightVisualization, litSideColor, shadowSideColor]);

  // Handle file upload
  const uploadProps = {
    name: 'file',
    multiple: false,
    accept: '.igs,.iges,.step,.stp,.stl,.sldprt,.dxf',
    beforeUpload: (file) => {
      const isValid = /\.(igs|iges|step|stp|stl|sldprt|dxf)$/i.test(file.name);
      if (!isValid) {
        message.error('Only IGES/STEP/STL/SLDPRT/DXF files allowed!');
        return false;
      }
      const isLt100M = file.size / 1024 / 1024 < 100;
      if (!isLt100M) {
        message.error('File must be smaller than 100MB!');
        return false;
      }
      handleUpload(file);
      return false;
    },
    showUploadList: false,
  };

  const handleUpload = async (file) => {
    setUploading(true);
    setConverting(true);
    setProgress(0);
    setFileName(file.name);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const progressInterval = setInterval(() => {
        setProgress(p => (p < 90 ? p + 10 : p));
      }, 500);

      const response = await fetch(`${API_BASE_URL}/convert`, {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setProgress(100);

      const data = await response.json();

      if (response.ok && data.success) {
        message.success('Converted successfully!');
        setModelId(data.model_id);
        
        setTimeout(() => {
          loadModel(`${API_BASE_URL}/view/${data.model_id}`);
        }, 300);
      } else {
        throw new Error(data.message || data.error || 'Conversion failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      message.error(`Upload failed: ${error.message}`);
    } finally {
      setUploading(false);
      setConverting(false);
    }
  };

  const handleDownload = () => {
    if (modelId) {
      window.open(`${API_BASE_URL}/download/${modelId}`, '_blank');
      message.success('Download started!');
    }
  };

  const handleReset = () => {
    setModelId(null);
    setFileName('');
    setProgress(0);
    if (currentModelRef.current && sceneRef.current) {
      sceneRef.current.remove(currentModelRef.current);
      currentModelRef.current = null;
    }
    if (cubeSceneRef.current?.renderer) {
      cubeSceneRef.current.renderer.dispose();
      cubeSceneRef.current = null;
    }
  };

  const handleThemeChange = (theme) => {
    setSelectedTheme(theme.id);
    const updatedLights = [
      { ...lights[0], color: theme.keyColor, intensity: 2.5 },
      { ...lights[1], color: theme.fillColor, intensity: 0.4 },
      { ...lights[2], color: theme.rimColor, intensity: 0.6 },
    ];
    setLights(updatedLights);
  };

  const updateLight = (lightId, property, value) => {
    setLights(prev => prev.map(light => 
      light.id === lightId ? { ...light, [property]: value } : light
    ));
  };

  const handleCubeClick = (face) => {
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

  const handleRotationStart = useCallback((e) => {
    e.preventDefault();
    const circle = e.currentTarget;
    const rect = circle.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    let lastX = e.clientX;
    let lastY = e.clientY;
    let currentAngle = lightAngle;
    
    // Calculate initial angle from center
    const getAngleFromCenter = (clientX, clientY) => {
      const dx = clientX - centerX;
      const dy = clientY - centerY;
      return Math.atan2(dx, dy) * (180 / Math.PI);
    };
    
    let lastMouseAngle = getAngleFromCenter(e.clientX, e.clientY);

    const handleRotationMove = (moveEvent) => {
      moveEvent.preventDefault();
      
      const currentMouseAngle = getAngleFromCenter(moveEvent.clientX, moveEvent.clientY);
      
      // Calculate the angle difference (delta)
      let angleDelta = currentMouseAngle - lastMouseAngle;
      
      // Handle wrap-around (crossing 0/360 boundary)
      if (angleDelta > 180) {
        angleDelta -= 360;
      } else if (angleDelta < -180) {
        angleDelta += 360;
      }
      
      // Update the current angle by the delta (negated to match natural rotation)
      currentAngle = (currentAngle - angleDelta + 360) % 360;
      
      // Update state
      setLightAngle(Math.round(currentAngle));
      
      // Store current mouse angle for next movement
      lastMouseAngle = currentMouseAngle;
    };

    const handleRotationEnd = () => {
      document.removeEventListener('mousemove', handleRotationMove);
      document.removeEventListener('mouseup', handleRotationEnd);
    };

    document.addEventListener('mousemove', handleRotationMove);
    document.addEventListener('mouseup', handleRotationEnd);
  }, [lightAngle]);

  return (
    <div className="converter-container">
      <div className="converter-header">
        <h1>
          <CloudUploadOutlined /> IGES to GLB Converter
        </h1>
      </div>

      <div className="converter-main">
        <div className="viewer-section">
          <div className="viewer-canvas-wrapper">
            <div ref={containerRef} className="viewer-canvas" />

            {!modelId && (
              <div className="upload-overlay">
                <div className="upload-card">
                  <div className="upload-icon">
                    <InboxOutlined />
                  </div>
                  <h2 className="upload-title">Upload Your 3D Model</h2>
                  <p className="upload-subtitle">
                    Supports IGES, STEP, STP, STL, DXF files (Max 100MB)
                  </p>
                  <Dragger {...uploadProps} className="upload-dragger">
                    <p style={{ fontSize: '16px', margin: '12px 0' }}>
                      Click or drag file here to upload
                    </p>
                  </Dragger>

                  {converting && (
                    <div className="progress-bar-container">
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                      </div>
                      <p className="progress-text">
                        Converting {fileName}... {progress}%
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {modelId && (
              <>
                <div className="nav-cube-container">
                  <canvas ref={cubeCanvasRef} className="nav-cube-canvas" />
                  <div className="nav-cube-overlay">
                    <div onClick={() => handleCubeClick('top')} style={{ gridColumn: 2, gridRow: 1 }} />
                    <div onClick={() => handleCubeClick('left')} style={{ gridColumn: 1, gridRow: 2 }} />
                    <div onClick={() => handleCubeClick('front')} style={{ gridColumn: 2, gridRow: 2 }} />
                    <div onClick={() => handleCubeClick('right')} style={{ gridColumn: 3, gridRow: 2 }} />
                    <div onClick={() => handleCubeClick('bottom')} style={{ gridColumn: 2, gridRow: 3 }} />
                  </div>
                </div>

                <div className="view-controls">
                  <button className="view-btn" onClick={() => handleCubeClick('front')}>Front</button>
                  <button className="view-btn" onClick={() => handleCubeClick('top')}>Top</button>
                  <button className="view-btn" onClick={() => handleCubeClick('right')}>Right</button>
                  <button className="view-btn" onClick={() => {
                    if (cameraRef.current) {
                      cameraRef.current.position.set(6, 6, 6);
                      cameraRef.current.lookAt(0, 0, 0);
                      controlsRef.current?.update();
                    }
                  }}>Isometric</button>
                </div>
              </>
            )}
          </div>
        </div>

        {modelId && (
          <div className="sidebar-panel">
            <div className="sidebar-content-wrapper">
              <div className="sidebar-header">
                <h2 className="sidebar-title">Lighting & Material</h2>
              </div>

              <div className="sidebar-scroll">
                <div className="control-section">
                  <h3 className="section-title">Light Direction Visualization</h3>
                  <div className="control-row">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={lightVisualization}
                        onChange={(e) => setLightVisualization(e.target.checked)}
                      />
                      <span>Show Light Direction</span>
                    </label>
                  </div>
                  {lightVisualization && (
                    <>
                      <div className="control-row">
                        <label>Lit Side Color</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input
                            type="color"
                            value={litSideColor}
                            onChange={(e) => setLitSideColor(e.target.value)}
                            style={{ width: '40px', height: '30px', cursor: 'pointer', border: 'none', borderRadius: '4px' }}
                          />
                          <span style={{ fontSize: '12px', color: '#666' }}>{litSideColor}</span>
                        </div>
                      </div>
                      <div className="control-row">
                        <label>Shadow Side Color</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input
                            type="color"
                            value={shadowSideColor}
                            onChange={(e) => setShadowSideColor(e.target.value)}
                            style={{ width: '40px', height: '30px', cursor: 'pointer', border: 'none', borderRadius: '4px' }}
                          />
                          <span style={{ fontSize: '12px', color: '#666' }}>{shadowSideColor}</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="control-section">
                  <h3 className="section-title">Light Rotation</h3>
                  <div className="light-rotation-control">
                    <div 
                      className="rotation-circle"
                      onMouseDown={handleRotationStart}
                    >
                      <div className="rotation-track"></div>
                      <div 
                        className="rotation-indicator"
                        style={{ 
                          transform: `rotate(${lightAngle}deg)`
                        }}
                      >
                        <div className="light-icon">☀️</div>
                      </div>
                      <div className="rotation-center"></div>
                    </div>
                    <div className="angle-display">{lightAngle}°</div>
                    <div className="control-row" style={{ marginTop: '16px' }}>
                      <label>Angle: {lightAngle}°</label>
                      <input
                        type="range"
                        min="0"
                        max="360"
                        value={lightAngle}
                        onChange={(e) => setLightAngle(Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>

                <div className="control-section">
                  <h3 className="section-title">Lighting Themes</h3>
                  <div className="theme-grid">
                    {LIGHTING_THEMES.map(theme => (
                      <div
                        key={theme.id}
                        className={`theme-item ${selectedTheme === theme.id ? 'active' : ''}`}
                        onClick={() => handleThemeChange(theme)}
                        title={theme.name}
                      >
                        <div className="theme-colors">
                          <div style={{ background: theme.keyColor }} />
                          <div style={{ background: theme.fillColor }} />
                          <div style={{ background: theme.rimColor }} />
                        </div>
                        <span>{theme.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="control-section">
                  <h3 className="section-title">Light Controls</h3>
                  {lights.map((light, index) => (
                    <div key={light.id} className="light-item">
                      <div className="light-item-header">
                        <div className="light-color-dot" style={{ background: light.color }} />
                        <span>{light.name}</span>
                      </div>
                      <div className="light-controls">
                        <div className="control-row">
                          <label>Intensity: {Math.round(light.intensity * 100)}%</label>
                          <input
                            type="range"
                            min="0"
                            max="300"
                            value={light.intensity * 100}
                            onChange={(e) => updateLight(light.id, 'intensity', e.target.value / 100)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="control-section">
                  <h3 className="section-title">Material Properties</h3>
                  <div className="control-row">
                    <label>Roughness: {Math.round(materialProps.roughness * 100)}%</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={materialProps.roughness * 100}
                      onChange={(e) => setMaterialProps(prev => ({ ...prev, roughness: e.target.value / 100 }))}
                    />
                  </div>
                  <div className="control-row">
                    <label>Metalness: {Math.round(materialProps.metalness * 100)}%</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={materialProps.metalness * 100}
                      onChange={(e) => setMaterialProps(prev => ({ ...prev, metalness: e.target.value / 100 }))}
                    />
                  </div>
                  <div className="control-row">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={shadows}
                        onChange={(e) => setShadows(e.target.checked)}
                      />
                      <span>Enable Shadows</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="action-buttons">
              <button className="btn-primary" onClick={handleDownload}>
                <DownloadOutlined /> Download GLB
              </button>
              <button className="btn-secondary" onClick={handleReset}>
                <ReloadOutlined /> Convert Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IgesConverter;