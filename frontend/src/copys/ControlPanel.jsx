import React from 'react';
import { 
  Card, 
  Typography, 
  Space, 
  Slider, 
  Switch, 
  Button, 
  List, 
  Tag, 
  Divider,
  ColorPicker,
  Row,
  Col
} from 'antd';
import { 
  DownloadOutlined, 
  ReloadOutlined, 
  FileOutlined,
  CheckCircleFilled,
  BulbOutlined,
  ThunderboltOutlined,
  BgColorsOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const LIGHTING_THEMES = [
  { id: 'studio', name: 'Studio', keyColor: '#ffffff', fillColor: '#ffffff', rimColor: '#ffffff' },
  { id: 'warm', name: 'Warm', keyColor: '#ff6b35', fillColor: '#f7931e', rimColor: '#fdc830' },
  { id: 'cool', name: 'Cool', keyColor: '#4facfe', fillColor: '#00f2fe', rimColor: '#43e97b' },
  { id: 'sunset', name: 'Sunset', keyColor: '#ff6b35', fillColor: '#f093fb', rimColor: '#feca57' },
  { id: 'ocean', name: 'Ocean', keyColor: '#06b6d4', fillColor: '#0891b2', rimColor: '#a8c0ff' },
  { id: 'vibrant', name: 'Vibrant', keyColor: '#f72585', fillColor: '#7209b7', rimColor: '#3a0ca3' },
];

const ControlPanel = ({
  models,
  selectedModelIndex,
  lightVisualization,
  litSideColor,
  shadowSideColor,
  lightAngle,
  selectedTheme,
  lights,
  materialProps,
  shadows,
  handleSelectModel,
  setLightVisualization,
  setLitSideColor,
  setShadowSideColor,
  handleRotationStart,
  setLightAngle,
  handleThemeChange,
  updateLight,
  setMaterialProps,
  setShadows,
  handleDownload,
  handleReset,
}) => {
  return (
    <div style={{ 
      width: '420px', 
      background: 'linear-gradient(180deg, #fafbfc 0%, #f3f4f6 100%)', 
      borderLeft: '1px solid #e5e7eb', 
      display: 'flex', 
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden'
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ 
          padding: '28px 24px', 
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fffe 100%)',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
        }}>
          <Title level={4} style={{ 
            margin: 0, 
            fontSize: '20px',
            fontWeight: 700,
            color: '#111827',
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}>
            <div style={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <BgColorsOutlined style={{ color: 'white', fontSize: 18 }} />
            </div>
            Lighting & Material
          </Title>
        </div>

        <div style={{ 
          flex: 1, 
          overflowY: 'auto', 
          overflowX: 'hidden', 
          padding: '20px',
        }}>
          {models.length > 1 && (
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileOutlined style={{ color: '#10b981' }} />
                  <Text strong style={{ color: '#111827' }}>Converted Files ({models.length})</Text>
                </div>
              }
              style={{ 
                marginBottom: 20,
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
              }}
              headStyle={{ 
                background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                borderRadius: '12px 12px 0 0',
                padding: '16px 20px'
              }}
              bodyStyle={{ padding: '16px' }}
            >
              <List
                size="small"
                dataSource={models}
                renderItem={(model, index) => (
                  <List.Item
                    onClick={() => handleSelectModel(index)}
                    style={{
                      cursor: 'pointer',
                      padding: '14px 16px',
                      background: selectedModelIndex === index ? 'linear-gradient(135deg, #e6f7ff 0%, #d6f0ff 100%)' : 'white',
                      border: selectedModelIndex === index ? '2px solid #10b981' : '1px solid #f0f0f0',
                      borderRadius: '10px',
                      marginBottom: '10px',
                      transition: 'all 0.3s ease',
                      boxShadow: selectedModelIndex === index ? '0 4px 12px rgba(16, 185, 129, 0.15)' : 'none'
                    }}
                  >
                    <List.Item.Meta
                      avatar={
                        <div style={{
                          width: 40,
                          height: 40,
                          background: selectedModelIndex === index ? '#10b981' : '#f0fdf4',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <FileOutlined style={{ 
                            fontSize: 20,
                            color: selectedModelIndex === index ? 'white' : '#10b981'
                          }} />
                        </div>
                      }
                      title={<Text strong style={{ fontSize: 14 }}>{model.filename}</Text>}
                      description={<Text type="secondary" style={{ fontSize: 12 }}>{model.conversion_time}</Text>}
                    />
                    {selectedModelIndex === index && (
                      <CheckCircleFilled style={{ color: '#10b981', fontSize: 22 }} />
                    )}
                  </List.Item>
                )}
              />
            </Card>
          )}
          
          <Card 
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BulbOutlined style={{ color: '#10b981' }} />
                <Text strong style={{ color: '#111827' }}>Light Direction</Text>
              </div>
            }
            style={{ 
              marginBottom: 20,
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
            }}
            headStyle={{ 
              background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
              borderRadius: '12px 12px 0 0',
              padding: '16px 20px'
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 16px',
                background: 'white',
                borderRadius: '10px',
                border: '1px solid #e5e7eb'
              }}>
                <Switch 
                  checked={lightVisualization}
                  onChange={setLightVisualization}
                  style={{
                    background: lightVisualization ? '#10b981' : undefined
                  }}
                />
                <Text style={{ fontWeight: 500 }}>Show Light Direction</Text>
              </div>
              {lightVisualization && (
                <>
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>Lit Side Color</Text>
                    <ColorPicker
                      value={litSideColor}
                      onChange={(color) => setLitSideColor(color.toHexString())}
                      showText
                      size="large"
                      style={{ width: '100%' }}
                    />
                  </Space>
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>Shadow Side Color</Text>
                    <ColorPicker
                      value={shadowSideColor}
                      onChange={(color) => setShadowSideColor(color.toHexString())}
                      showText
                      size="large"
                      style={{ width: '100%' }}
                    />
                  </Space>
                </>
              )}
            </Space>
          </Card>

          <Card 
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ThunderboltOutlined style={{ color: '#10b981' }} />
                <Text strong style={{ color: '#111827' }}>Light Rotation</Text>
              </div>
            }
            style={{ 
              marginBottom: 20,
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
            }}
            headStyle={{ 
              background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
              borderRadius: '12px 12px 0 0',
              padding: '16px 20px'
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                padding: '24px',
                background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
                borderRadius: '12px',
                border: '1px solid #e5e7eb'
              }}>
                <div 
                  onMouseDown={handleRotationStart}
                  style={{
                    position: 'relative',
                    width: '160px',
                    height: '160px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'grab',
                    userSelect: 'none',
                    marginBottom: '20px'
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    width: '140px',
                    height: '140px',
                    border: '3px solid #d1d5db',
                    borderRadius: '50%',
                    boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.05)'
                  }}></div>
                  <div 
                    style={{ 
                      position: 'absolute',
                      width: '100%',
                      height: '100%',
                      transformOrigin: 'center',
                      transform: `rotate(${-lightAngle}deg)`,
                      pointerEvents: 'none'
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontSize: '32px',
                      filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))'
                    }}>☀️</div>
                  </div>
                  <div style={{
                    position: 'absolute',
                    width: '60px',
                    height: '60px',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    borderRadius: '50%',
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                  }}></div>
                </div>
                <Tag 
                  color="success" 
                  style={{ 
                    fontSize: '16px', 
                    padding: '8px 20px',
                    fontWeight: 600,
                    borderRadius: '20px',
                    border: 'none'
                  }}
                >
                  {lightAngle}°
                </Tag>
              </div>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>Angle: {lightAngle}°</Text>
                <Slider
                  min={0}
                  max={360}
                  value={lightAngle}
                  onChange={setLightAngle}
                  tooltip={{ formatter: (value) => `${value}°` }}
                  trackStyle={{ background: 'linear-gradient(90deg, #10b981, #059669)' }}
                  handleStyle={{ borderColor: '#10b981' }}
                />
              </Space>
            </Space>
          </Card>

          <Card 
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BgColorsOutlined style={{ color: '#10b981' }} />
                <Text strong style={{ color: '#111827' }}>Lighting Themes</Text>
              </div>
            }
            style={{ 
              marginBottom: 20,
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
            }}
            headStyle={{ 
              background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
              borderRadius: '12px 12px 0 0',
              padding: '16px 20px'
            }}
            bodyStyle={{ padding: '16px' }}
          >
            <Row gutter={[10, 10]}>
              {LIGHTING_THEMES.map(theme => (
                <Col span={8} key={theme.id}>
                  <Card
                    hoverable
                    onClick={() => handleThemeChange(theme)}
                    style={{
                      textAlign: 'center',
                      border: selectedTheme === theme.id ? '2px solid #10b981' : '1px solid #e5e7eb',
                      background: selectedTheme === theme.id ? 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)' : 'white',
                      boxShadow: selectedTheme === theme.id ? '0 4px 12px rgba(16, 185, 129, 0.2)' : 'none',
                      borderRadius: '10px',
                      transition: 'all 0.3s ease'
                    }}
                    bodyStyle={{ padding: '12px' }}
                  >
                    <Space direction="vertical" align="center" style={{ width: '100%' }} size={6}>
                      <Space size={4}>
                        <div style={{ 
                          width: '18px', 
                          height: '18px', 
                          borderRadius: '4px',
                          background: theme.keyColor,
                          border: '2px solid white',
                          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                        }} />
                        <div style={{ 
                          width: '18px', 
                          height: '18px', 
                          borderRadius: '4px',
                          background: theme.fillColor,
                          border: '2px solid white',
                          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                        }} />
                        <div style={{ 
                          width: '18px', 
                          height: '18px', 
                          borderRadius: '4px',
                          background: theme.rimColor,
                          border: '2px solid white',
                          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                        }} />
                      </Space>
                      <Text style={{ fontSize: 12, fontWeight: 600 }}>{theme.name}</Text>
                    </Space>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>

          <Card 
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BulbOutlined style={{ color: '#10b981' }} />
                <Text strong style={{ color: '#111827' }}>Light Controls</Text>
              </div>
            }
            style={{ 
              marginBottom: 20,
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
            }}
            headStyle={{ 
              background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
              borderRadius: '12px 12px 0 0',
              padding: '16px 20px'
            }}
            bodyStyle={{ padding: '16px' }}
          >
            <Space direction="vertical" style={{ width: '100%' }} size={12}>
              {lights.map((light) => (
                <div
                  key={light.id}
                  style={{
                    padding: '16px',
                    background: 'white',
                    borderRadius: '10px',
                    border: '1px solid #e5e7eb'
                  }}
                >
                  <Space direction="vertical" style={{ width: '100%' }} size={12}>
                    <Space align="center">
                      <div style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        background: light.color,
                        border: '3px solid white',
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)'
                      }} />
                      <Text strong style={{ fontSize: 14 }}>{light.name}</Text>
                    </Space>
                    <div>
                      <Text type="secondary" style={{ fontSize: 12, fontWeight: 500 }}>
                        Intensity: {Math.round(light.intensity * 100)}%
                      </Text>
                      <Slider
                        min={0}
                        max={300}
                        value={light.intensity * 100}
                        onChange={(value) => updateLight(light.id, 'intensity', value / 100)}
                        tooltip={{ formatter: (value) => `${Math.round(value)}%` }}
                        trackStyle={{ background: 'linear-gradient(90deg, #10b981, #059669)' }}
                        handleStyle={{ borderColor: '#10b981' }}
                      />
                    </div>
                  </Space>
                </div>
              ))}
            </Space>
          </Card>

          <Card 
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BgColorsOutlined style={{ color: '#10b981' }} />
                <Text strong style={{ color: '#111827' }}>Material Properties</Text>
              </div>
            }
            style={{ 
              marginBottom: 20,
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
            }}
            headStyle={{ 
              background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
              borderRadius: '12px 12px 0 0',
              padding: '16px 20px'
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>
                  Roughness: {Math.round(materialProps.roughness * 100)}%
                </Text>
                <Slider
                  min={0}
                  max={100}
                  value={materialProps.roughness * 100}
                  onChange={(value) => setMaterialProps(prev => ({ ...prev, roughness: value / 100 }))}
                  tooltip={{ formatter: (value) => `${Math.round(value)}%` }}
                  trackStyle={{ background: 'linear-gradient(90deg, #10b981, #059669)' }}
                  handleStyle={{ borderColor: '#10b981' }}
                />
              </Space>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>
                  Metalness: {Math.round(materialProps.metalness * 100)}%
                </Text>
                <Slider
                  min={0}
                  max={100}
                  value={materialProps.metalness * 100}
                  onChange={(value) => setMaterialProps(prev => ({ ...prev, metalness: value / 100 }))}
                  tooltip={{ formatter: (value) => `${Math.round(value)}%` }}
                  trackStyle={{ background: 'linear-gradient(90deg, #10b981, #059669)' }}
                  handleStyle={{ borderColor: '#10b981' }}
                />
              </Space>
            </Space>
          </Card>
        </div>
      </div>

      <div style={{
        padding: '20px 24px',
        borderTop: '1px solid #e5e7eb',
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fffe 100%)',
        boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.06)'
      }}>
        <Space direction="vertical" style={{ width: '100%' }} size={12}>
          <Button 
            type="primary" 
            size="large"
            block
            icon={<DownloadOutlined style={{ fontSize: 18 }} />}
            onClick={handleDownload}
            style={{
              height: '52px',
              fontSize: '16px',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              border: 'none',
              borderRadius: '12px',
              boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 12px 28px rgba(16, 185, 129, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.3)';
            }}
          >
            Download GLB
          </Button>
          <Button 
            size="large"
            block
            icon={<ReloadOutlined style={{ fontSize: 18 }} />}
            onClick={handleReset}
            style={{
              height: '52px',
              fontSize: '16px',
              fontWeight: 600,
              color: '#10b981',
              borderColor: '#10b981',
              borderWidth: '2px',
              borderRadius: '12px',
              background: 'white',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#ecfdf5';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'white';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            Convert Another
          </Button>
        </Space>
      </div>
    </div>
  );
};

export default ControlPanel;