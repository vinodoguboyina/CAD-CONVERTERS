import React from 'react';
import { Button, Space } from 'antd';

const ViewerSection = ({
  cubeCanvasRef,
  handleCubeClick,
  cameraRef,
  controlsRef,
}) => {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      border: '2px solid #059669',
      borderRadius: '12px',
      pointerEvents: 'none',
      boxShadow: 'inset 0 0 0 1px rgba(5, 150, 105, 0.1)'
    }}>
      <div className="nav-cube-container" style={{
        border: '1.5px solid #059669',
        borderRadius: '8px',
        pointerEvents: 'auto',
        boxShadow: '0 2px 8px rgba(5, 150, 105, 0.15)'
      }}>
        <canvas ref={cubeCanvasRef} className="nav-cube-canvas" />
        <div className="nav-cube-overlay">
          <div onClick={() => handleCubeClick('top')} style={{ gridColumn: 2, gridRow: 1 }} />
          <div onClick={() => handleCubeClick('left')} style={{ gridColumn: 1, gridRow: 2 }} />
          <div onClick={() => handleCubeClick('front')} style={{ gridColumn: 2, gridRow: 2 }} />
          <div onClick={() => handleCubeClick('right')} style={{ gridColumn: 3, gridRow: 2 }} />
          <div onClick={() => handleCubeClick('bottom')} style={{ gridColumn: 2, gridRow: 3 }} />
        </div>
      </div>

      <div style={{
        position: 'absolute',
        bottom: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 100,
        pointerEvents: 'auto'
      }}>
        <Space>
          <Button 
            onClick={() => handleCubeClick('front')}
            style={{
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(10px)',
              border: '1.5px solid #059669',
              borderRadius: 12,
              padding: '10px 20px',
              height: 'auto',
              fontWeight: 600,
              boxShadow: '0 2px 12px rgba(5, 150, 105, 0.12)',
              transition: 'all 0.2s ease'
            }}
          >
            Front
          </Button>
          <Button 
            onClick={() => handleCubeClick('top')}
            style={{
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(10px)',
              border: '1.5px solid #059669',
              borderRadius: 12,
              padding: '10px 20px',
              height: 'auto',
              fontWeight: 600,
              boxShadow: '0 2px 12px rgba(5, 150, 105, 0.12)',
              transition: 'all 0.2s ease'
            }}
          >
            Top
          </Button>
          <Button 
            onClick={() => handleCubeClick('right')}
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '2px solid #059669',
              borderRadius: 10,
              padding: '12px 18px',
              height: 'auto',
              fontWeight: 700,
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)'
            }}
          >
            Right
          </Button>
          <Button 
            onClick={() => {
              if (cameraRef.current) {
                cameraRef.current.position.set(6, 6, 6);
                cameraRef.current.lookAt(0, 0, 0);
                controlsRef.current?.update();
              }
            }}
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '2px solid #059669',
              borderRadius: 10,
              padding: '12px 18px',
              height: 'auto',
              fontWeight: 700,
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)'
            }}
          >
            Isometric
          </Button>
        </Space>
      </div>
    </div>
  );
};

export default ViewerSection;