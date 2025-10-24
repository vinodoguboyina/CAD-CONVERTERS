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

const styles = {
  card: { marginBottom: 20, borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)' },
  cardHeader: { background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', borderRadius: '12px 12px 0 0', padding: '16px 20px' },
  iconBadge: { width: 36, height: 36, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  sliderTrack: { background: 'linear-gradient(90deg, #10b981, #059669)' },
  sliderHandle: { borderColor: '#10b981' }
};

const SectionTitle = ({ icon: Icon, title }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    <Icon style={{ color: '#10b981', fontSize: 16 }} />
    <Text strong style={{ color: '#111827', fontSize: 15 }}>{title}</Text>
  </div>
);

const ControlPanel = ({
  models, selectedModelIndex, lightVisualization, litSideColor, shadowSideColor, lightAngle, selectedTheme,
  lights, materialProps, handleSelectModel, setLightVisualization, setLitSideColor, setShadowSideColor,
  handleRotationStart, setLightAngle, handleThemeChange, updateLight, setMaterialProps, handleDownload, handleReset
}) => {
  return (
    <div style={{ width: '460px', background: 'linear-gradient(180deg, #fafbfc 0%, #f3f4f6 100%)', borderLeft: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '28px 24px', background: 'linear-gradient(135deg, #ffffff 0%, #f8fffe 100%)', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)' }}>
          <Title level={4} style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#111827', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={styles.iconBadge}><BgColorsOutlined style={{ color: 'white', fontSize: 18 }} /></div>
            Lighting & Material
          </Title>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '20px' }}>
          {models.length > 1 && (
            <Card title={<SectionTitle icon={FileOutlined} title={`Converted Files (${models.length})`} />} style={styles.card} headStyle={styles.cardHeader} bodyStyle={{ padding: '16px' }}>
              <List size="small" dataSource={models} renderItem={(model, index) => (
                <List.Item onClick={() => handleSelectModel(index)} style={{
                  cursor: 'pointer', padding: '14px 16px', background: selectedModelIndex === index ? 'linear-gradient(135deg, #e6f7ff 0%, #d6f0ff 100%)' : 'white',
                  border: selectedModelIndex === index ? '2px solid #10b981' : '1px solid #f0f0f0', borderRadius: '10px', marginBottom: '10px',
                  transition: 'all 0.3s ease', boxShadow: selectedModelIndex === index ? '0 4px 12px rgba(16, 185, 129, 0.15)' : 'none'
                }}>
                  <List.Item.Meta
                    avatar={<div style={{ width: 40, height: 40, background: selectedModelIndex === index ? '#10b981' : '#f0fdf4', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileOutlined style={{ fontSize: 20, color: selectedModelIndex === index ? 'white' : '#10b981' }} />
                    </div>}
                    title={<Text strong style={{ fontSize: 14 }}>{model.filename}</Text>}
                    description={<Text type="secondary" style={{ fontSize: 12 }}>{model.conversion_time}</Text>}
                  />
                  {selectedModelIndex === index && <CheckCircleFilled style={{ color: '#10b981', fontSize: 22 }} />}
                </List.Item>
              )} />
            </Card>
          )}
          
          <Card title={<SectionTitle icon={BulbOutlined} title="Light Direction" />} style={styles.card} headStyle={styles.cardHeader} bodyStyle={{ padding: '20px' }}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'white', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
                <Switch checked={lightVisualization} onChange={setLightVisualization} style={{ background: lightVisualization ? '#10b981' : undefined }} />
                <Text style={{ fontWeight: 500 }}>Show Light Direction</Text>
              </div>
              {lightVisualization && (
                <>
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>Lit Side Color</Text>
                    <ColorPicker value={litSideColor} onChange={(color) => setLitSideColor(color.toHexString())} showText size="large" style={{ width: '100%' }} />
                  </Space>
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>Shadow Side Color</Text>
                    <ColorPicker value={shadowSideColor} onChange={(color) => setShadowSideColor(color.toHexString())} showText size="large" style={{ width: '100%' }} />
                  </Space>
                </>
              )}
            </Space>
          </Card>

<Card title={<SectionTitle icon={ThunderboltOutlined} title="Light Rotation" />} style={styles.card} headStyle={styles.cardHeader} bodyStyle={{ padding: '20px' }}>
  <Space direction="vertical" style={{ width: '100%' }} size="large">
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px', background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
      <div onMouseDown={handleRotationStart} style={{ position: 'relative', width: '180px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'grab', userSelect: 'none', marginBottom: '20px' }}>
        <div style={{ position: 'absolute', width: '160px', height: '160px', border: '3px solid #d1d5db', borderRadius: '50%', boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.05)' }}></div>
        <div style={{ position: 'absolute', width: '100%', height: '100%', transformOrigin: 'center', transform: `rotate(${-lightAngle}deg)`, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', fontSize: '36px', filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))' }}>☀️</div>
        </div>
        <div style={{ position: 'absolute', width: '72px', height: '72px', background: 'linear-gradient(135deg, #10b981, #059669)', borderRadius: '50%', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)' }}></div>
      </div>
      <Tag color="success" style={{ fontSize: '16px', padding: '10px 24px', fontWeight: 600, borderRadius: '20px', border: 'none' }}>{lightAngle}°</Tag>
    </div>
    <Space direction="vertical" style={{ width: '100%' }}>
      <Text type="secondary" style={{ fontSize: 14, fontWeight: 500 }}>Angle: {lightAngle}°</Text>
      <Slider min={0} max={360} value={lightAngle} onChange={setLightAngle} tooltip={{ formatter: (v) => `${v}°` }} trackStyle={styles.sliderTrack} handleStyle={styles.sliderHandle} />
    </Space>
  </Space>
</Card>


          <Card title={<SectionTitle icon={BgColorsOutlined} title="Lighting Themes" />} style={styles.card} headStyle={styles.cardHeader} bodyStyle={{ padding: '16px' }}>
            <Row gutter={[10, 10]}>
              {LIGHTING_THEMES.map(theme => (
                <Col span={8} key={theme.id}>
                  <Card hoverable onClick={() => handleThemeChange(theme)} style={{
                    textAlign: 'center', border: selectedTheme === theme.id ? '2px solid #10b981' : '1px solid #e5e7eb',
                    background: selectedTheme === theme.id ? 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)' : 'white',
                    boxShadow: selectedTheme === theme.id ? '0 4px 12px rgba(16, 185, 129, 0.2)' : 'none', borderRadius: '10px', transition: 'all 0.3s ease'
                  }} bodyStyle={{ padding: '12px' }}>
                    <Space direction="vertical" align="center" style={{ width: '100%' }} size={6}>
                      <Space size={4}>
                        {[theme.keyColor, theme.fillColor, theme.rimColor].map((color, i) => (
                          <div key={i} style={{ width: '18px', height: '18px', borderRadius: '4px', background: color, border: '2px solid white', boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' }} />
                        ))}
                      </Space>
                      <Text style={{ fontSize: 12, fontWeight: 600 }}>{theme.name}</Text>
                    </Space>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>

          <Card title={<SectionTitle icon={BulbOutlined} title="Light Controls" />} style={styles.card} headStyle={styles.cardHeader} bodyStyle={{ padding: '16px' }}>
            <Space direction="vertical" style={{ width: '100%' }} size={12}>
              {lights.map((light) => (
                <div key={light.id} style={{ padding: '16px', background: 'white', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
                  <Space direction="vertical" style={{ width: '100%' }} size={12}>
                    <Space align="center">
                      <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: light.color, border: '3px solid white', boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)' }} />
                      <Text strong style={{ fontSize: 15 }}>{light.name}</Text>
                    </Space>
                    <div>
                      <Text type="secondary" style={{ fontSize: 14, fontWeight: 500 }}>Intensity: {Math.round(light.intensity * 100)}%</Text>
                      <Slider min={0} max={300} value={light.intensity * 100} onChange={(v) => updateLight(light.id, 'intensity', v / 100)} 
                        tooltip={{ formatter: (v) => `${Math.round(v)}%` }} trackStyle={styles.sliderTrack} handleStyle={styles.sliderHandle} />
                    </div>
                  </Space>
                </div>
              ))}
            </Space>
          </Card>

          <Card title={<SectionTitle icon={BgColorsOutlined} title="Surface Properties" />} style={styles.card} headStyle={styles.cardHeader} bodyStyle={{ padding: '20px' }}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {[
                { key: 'roughness', label: 'Surface Roughness' },
                { key: 'metalness', label: 'Metallic Reflection' }
              ].map(prop => (
                <Space key={prop.key} direction="vertical" style={{ width: '100%' }}>
                  <Text type="secondary" style={{ fontSize: 14, fontWeight: 500 }}>{prop.label}: {Math.round(materialProps[prop.key] * 100)}%</Text>
                  <Slider min={0} max={100} value={materialProps[prop.key] * 100} onChange={(v) => setMaterialProps(prev => ({ ...prev, [prop.key]: v / 100 }))}
                    tooltip={{ formatter: (v) => `${Math.round(v)}%` }} trackStyle={styles.sliderTrack} handleStyle={styles.sliderHandle} />
                </Space>
              ))}
            </Space>
          </Card>
        </div>
      </div>

      <div style={{ padding: '20px 24px', borderTop: '1px solid #e5e7eb', background: 'linear-gradient(135deg, #ffffff 0%, #f8fffe 100%)', boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.06)' }}>
        <Space direction="vertical" style={{ width: '100%' }} size={12}>
          {[
            { icon: DownloadOutlined, text: 'Download GLB', onClick: handleDownload, primary: true },
            { icon: ReloadOutlined, text: 'Convert Another', onClick: handleReset, primary: false }
          ].map((btn, i) => (
            <Button key={i} type={btn.primary ? 'primary' : 'default'} size="large" block icon={<btn.icon style={{ fontSize: 18 }} />} onClick={btn.onClick}
              style={{
                height: '52px', fontSize: '16px', fontWeight: 600, borderRadius: '12px', transition: 'all 0.3s ease',
                ...(btn.primary ? { background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', border: 'none', boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)' }
                  : { color: '#10b981', borderColor: '#10b981', borderWidth: '2px', background: 'white' })
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = btn.primary ? '0 12px 28px rgba(16, 185, 129, 0.4)' : 'none';
                if (!btn.primary) e.currentTarget.style.background = '#ecfdf5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = btn.primary ? '0 8px 20px rgba(16, 185, 129, 0.3)' : 'none';
                if (!btn.primary) e.currentTarget.style.background = 'white';
              }}
            >
              {btn.text}
            </Button>
          ))}
        </Space>
      </div>
    </div>
  );
};

export default ControlPanel;