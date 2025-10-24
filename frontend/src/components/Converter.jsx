import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Layout, Typography } from 'antd';
import { CloudUploadOutlined } from '@ant-design/icons';
import * as THREE from 'three';
import '../App.css';

const { Header, Content } = Layout;
const { Title } = Typography;
import {
  initCubeScene,
  initMainScene,
  loadModel as loadModelHelper,
  handleCubeClick as handleCubeClickHelper,
  updateLightPosition,
  updateLights,
  updateMaterialProps,
} from './ThreeSceneSetup';
import {
  getUploadProps,
  handleFileInputChange as handleFileInputChangeHelper,
  addFilesToQueue as addFilesToQueueHelper,
  removeFileFromQueue as removeFileFromQueueHelper,
  clearQueue as clearQueueHelper,
  handleConvertFiles as handleConvertFilesHelper,
  handleDownload as handleDownloadHelper,
  handleSelectModel as handleSelectModelHelper,
  handleReset as handleResetHelper,
  API_BASE_URL,
} from './FileHandlers';
import UploadSection from './UploadSection';
import ViewerSection from './ViewerSection';
import ControlPanel from './ControlPanel';

const Converter = () => {
  const [uploading, setUploading] = useState(false);
  const [converting, setConverting] = useState(false);
  const [models, setModels] = useState(() => {
    // Load models from localStorage on initial mount
    try {
      const savedModels = localStorage.getItem('converterModels');
      return savedModels ? JSON.parse(savedModels) : [];
    } catch (error) {
      console.error('Error loading models from localStorage:', error);
      return [];
    }
  });
  const [selectedModelIndex, setSelectedModelIndex] = useState(() => {
    // Load selected index from localStorage on initial mount
    try {
      const savedIndex = localStorage.getItem('converterSelectedIndex');
      return savedIndex ? parseInt(savedIndex, 10) : 0;
    } catch (error) {
      console.error('Error loading selected index from localStorage:', error);
      return 0;
    }
  });
  const [progress, setProgress] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [queuedFiles, setQueuedFiles] = useState([]);
  const fileInputRef = useRef(null);
  const [selectedTheme, setSelectedTheme] = useState('studio');
  const [lightAngle, setLightAngle] = useState(0); // Rotation angle in degrees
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
  const [shadows, setShadows] = useState(false);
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

  // Initialize cube navigation
  const initCubeSceneCallback = useCallback(() => {
    return initCubeScene(cubeCanvasRef);
  }, []);

  // Initialize main scene
  const initScene = useCallback(() => {
    if (!containerRef.current) return;

    // Use current state values for initial setup
    const result = initMainScene(
      containerRef,
      lights,
      lightRefs,
      groundPlaneRef,
      ambientLightRef,
      shadows
    );

    if (!result) return;

    const { scene, camera, renderer, controls } = result;
    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    controlsRef.current = controls;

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
  }, []);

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
    updateLightPosition(lightAngle, lightRefs, lightVisualization, currentModelRef);
  }, [lightAngle, lightVisualization]);

  // Update lights when settings change
  useEffect(() => {
    if (!sceneRef.current) return;
    updateLights(lights, lightRefs, shadows, groundPlaneRef, rendererRef);
  }, [lights, shadows]);

  // Update material when props change
  useEffect(() => {
    updateMaterialProps(
      currentModelRef,
      materialProps,
      shadows,
      lightVisualization,
      litSideColor,
      shadowSideColor
    );
  }, [materialProps, shadows, lightVisualization, litSideColor, shadowSideColor]);

  // Persist models to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('converterModels', JSON.stringify(models));
    } catch (error) {
      console.error('Error saving models to localStorage:', error);
    }
  }, [models]);

  // Persist selectedModelIndex to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('converterSelectedIndex', selectedModelIndex.toString());
    } catch (error) {
      console.error('Error saving selected index to localStorage:', error);
    }
  }, [selectedModelIndex]);

  // Load the saved model when component mounts and models exist
  useEffect(() => {
    if (models.length > 0 && sceneReady) {
      const modelToLoad = models[selectedModelIndex];
      if (modelToLoad && modelToLoad.model_id) {
        loadModel(`${API_BASE_URL}/view/${modelToLoad.model_id}`);
      }
    }
  }, [sceneReady]); // Only run when scene is ready

  // Initialize cube scene when model is loaded
  useEffect(() => {
    if (models.length > 0 && !cubeSceneRef.current) {
      const cubeScene = initCubeSceneCallback();
      cubeSceneRef.current = cubeScene;
    }
  }, [models, initCubeSceneCallback]);

  // Load model
  const loadModel = useCallback((modelUrl) => {
    if (!sceneRef.current || !sceneReady) {
      setTimeout(() => loadModel(modelUrl), 500);
      return;
    }

    loadModelHelper(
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
    );
  }, [sceneReady, materialProps, lightVisualization, litSideColor, shadowSideColor, shadows]);

  // Add files to queue
  const addFilesToQueue = (newFiles) => {
    addFilesToQueueHelper(newFiles, queuedFiles, setQueuedFiles);
  };

  // Handle file input change
  const handleFileInputChange = (e) => {
    handleFileInputChangeHelper(e, queuedFiles, setQueuedFiles);
  };

  // Handle drag and drop
  const uploadProps = getUploadProps(queuedFiles, setQueuedFiles);

  // Remove file from queue
  const removeFileFromQueue = (index) => {
    removeFileFromQueueHelper(index, setQueuedFiles);
  };

  // Clear all queued files
  const clearQueue = () => {
    clearQueueHelper(setQueuedFiles);
  };

  // Convert queued files
  const handleConvertFiles = async () => {
    await handleConvertFilesHelper(
      queuedFiles,
      setUploading,
      setConverting,
      setProgress,
      setModels,
      setSelectedModelIndex,
      setQueuedFiles,
      loadModel,
      () => setLightAngle(0) // Reset light angle to 0 on new upload
    );
  };

  const handleDownload = () => {
    handleDownloadHelper(models, selectedModelIndex);
  };

  const handleSelectModel = (index) => {
    handleSelectModelHelper(index, setSelectedModelIndex, models, loadModel);
  };

  const handleReset = () => {
    handleResetHelper(
      setModels,
      setSelectedModelIndex,
      setProgress,
      setQueuedFiles,
      currentModelRef,
      sceneRef,
      cubeSceneRef
    );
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
    handleCubeClickHelper(face, cameraRef, controlsRef);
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
      
      // Update the current angle by the delta
      currentAngle = (currentAngle + angleDelta + 360) % 360;
      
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
    <Layout style={{ height: '100vh', background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)' }}>
      

      <Content style={{ display: 'flex', background: '#f5f5f5', overflow: 'hidden' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#f5f5f5', position: 'relative', overflow: 'hidden' }}>
          <div style={{ flex: 1, position: 'relative', background: '#2a2a2a', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }} />

            {models.length === 0 && (
              <UploadSection
                fileInputRef={fileInputRef}
                uploading={uploading}
                converting={converting}
                queuedFiles={queuedFiles}
                progress={progress}
                uploadProps={uploadProps}
                handleFileInputChange={handleFileInputChange}
                clearQueue={clearQueue}
                removeFileFromQueue={removeFileFromQueue}
                handleConvertFiles={handleConvertFiles}
              />
            )}

            {models.length > 0 && (
              <ViewerSection
                cubeCanvasRef={cubeCanvasRef}
                handleCubeClick={handleCubeClick}
                cameraRef={cameraRef}
                controlsRef={controlsRef}
              />
            )}
          </div>
        </div>

        {models.length > 0 && (
          <ControlPanel
            models={models}
            selectedModelIndex={selectedModelIndex}
            lightVisualization={lightVisualization}
            litSideColor={litSideColor}
            shadowSideColor={shadowSideColor}
            lightAngle={lightAngle}
            selectedTheme={selectedTheme}
            lights={lights}
            materialProps={materialProps}
            shadows={shadows}
            handleSelectModel={handleSelectModel}
            setLightVisualization={setLightVisualization}
            setLitSideColor={setLitSideColor}
            setShadowSideColor={setShadowSideColor}
            handleRotationStart={handleRotationStart}
            setLightAngle={setLightAngle}
            handleThemeChange={handleThemeChange}
            updateLight={updateLight}
            setMaterialProps={setMaterialProps}
            setShadows={setShadows}
            handleDownload={handleDownload}
            handleReset={handleReset}
          />
        )}
      </Content>
    </Layout>
  );
};

export default Converter;