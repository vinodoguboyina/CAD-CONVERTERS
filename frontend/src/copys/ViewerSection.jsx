import React from 'react';
import { Button, Space } from 'antd';

const ViewerSection = ({
  cubeCanvasRef,
  handleCubeClick,
  cameraRef,
  controlsRef,
}) => {
  return (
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

      <div style={{
        position: 'absolute',
        bottom: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 100
      }}>
        <Space>
          <Button 
            onClick={() => handleCubeClick('front')}
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(0, 0, 0, 0.08)',
              borderRadius: 10,
              padding: '12px 18px',
              height: 'auto',
              fontWeight: 700,
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)'
            }}
          >
            Front
          </Button>
          <Button 
            onClick={() => handleCubeClick('top')}
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(0, 0, 0, 0.08)',
              borderRadius: 10,
              padding: '12px 18px',
              height: 'auto',
              fontWeight: 700,
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)'
            }}
          >
            Top
          </Button>
          <Button 
            onClick={() => handleCubeClick('right')}
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(0, 0, 0, 0.08)',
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
              border: '1px solid rgba(0, 0, 0, 0.08)',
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
    </>
  );
};

export default ViewerSection;
