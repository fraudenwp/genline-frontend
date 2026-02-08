'use client';

import { useState, useEffect } from 'react';
import { Box, TextField, Typography, IconButton, Drawer, Divider, Button, Select, MenuItem, FormControl, InputLabel, Switch, FormControlLabel } from '@mui/material';
import { Icon } from '@iconify/react';
import { Node } from '@xyflow/react';
import { ImageGeneratorConfig, InputConfig, StyleConfig, VideoGeneratorConfig } from './blocks';

// ========== Block Config Panel Component ==========

interface BlockConfigPanelProps {
  selectedNode: Node | null;
  onClose: () => void;
  onUpdate: (nodeId: string, config: any) => void;
}

export default function BlockConfigPanel({ selectedNode, onClose, onUpdate }: BlockConfigPanelProps) {
  const [config, setConfig] = useState<any>({});

  useEffect(() => {
    if (selectedNode?.data?.config) {
      setConfig(selectedNode.data.config);
    } else {
      setConfig({});
    }
  }, [selectedNode]);

  const handleSave = () => {
    if (selectedNode) {
      onUpdate(selectedNode.id, config);
      onClose();
    }
  };

  if (!selectedNode) return null;

  const renderInputConfig = () => {
    const inputConfig = config as InputConfig;
    const structuredInput = inputConfig.structuredInput || {};

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="subtitle2" sx={{ color: '#1d1d1f', mb: 1 }}>
          Görsel Açıklaması
        </Typography>

        <Typography variant="caption" sx={{ color: '#6e6e73', mb: 1 }}>
          Oluşturulacak görselin detaylı açıklamasını girin
        </Typography>

        <TextField
          label="Prompt"
          placeholder="Örnek: Güneşli bir günde deniz kenarında yürüyen bir kedi"
          value={structuredInput.prompt || ''}
          onChange={(e) =>
            setConfig({
              ...config,
              structuredInput: { prompt: e.target.value },
            })
          }
          multiline
          rows={6}
          fullWidth
          variant="outlined"
          helperText="Bu metin Style bloğuna gönderilecek ve stil kurallarıyla zenginleştirilecek"
        />
      </Box>
    );
  };

  const renderImageGeneratorConfig = () => {
    const imgConfig = config as ImageGeneratorConfig;
    const structuredInput = imgConfig.structuredInput || {};

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="subtitle2" sx={{ color: '#1d1d1f', mb: 1 }}>
          AI Model
        </Typography>
        <Typography variant="caption" sx={{ color: '#6e6e73' }}>
          Görüntü kalite parametreleri otomatik optimize edilir
        </Typography>
        <FormControl fullWidth variant="outlined">
          <InputLabel>Model</InputLabel>
          <Select
            value={structuredInput.model || 'qwen'}
            onChange={(e) =>
              setConfig({
                ...config,
                structuredInput: { model: e.target.value as 'qwen' | 'nano-banana-pro' },
              })
            }
            label="Model"
          >
            <MenuItem value="qwen">Qwen Image</MenuItem>
            <MenuItem value="nano-banana-pro">Google Nano Banana Pro</MenuItem>
          </Select>
        </FormControl>
      </Box>
    );
  };

  const renderStyleConfig = () => {
    const styleConfig = config as StyleConfig;
    const s = styleConfig.structuredInput || {};
    const update = (key: string, value: string) =>
      setConfig({ ...config, structuredInput: { ...s, [key]: value } });

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Typography variant="caption" sx={{ color: '#6e6e73' }}>
          Prompt Style bloğundan geçerek zenginleştirilecek
        </Typography>

        <FormControl fullWidth variant="outlined" size="small">
          <InputLabel>Boyut</InputLabel>
          <Select value={s.aspectRatio || '1:1'} onChange={(e) => update('aspectRatio', e.target.value)} label="Boyut">
            <MenuItem value="1:1">Kare — 1:1 (1024×1024)</MenuItem>
            <MenuItem value="16:9">Yatay Geniş — 16:9 (1792×1024)</MenuItem>
            <MenuItem value="9:16">Dikey — 9:16 (1024×1792)</MenuItem>
            <MenuItem value="4:3">Yatay — 4:3 (1024×768)</MenuItem>
            <MenuItem value="3:4">Dikey — 3:4 (768×1024)</MenuItem>
            <MenuItem value="3:2">Panoramik — 3:2 (1536×1024)</MenuItem>
            <MenuItem value="2:3">Uzun — 2:3 (1024×1536)</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth variant="outlined" size="small">
          <InputLabel>Görsel Stil</InputLabel>
          <Select value={s.style || 'photorealistic'} onChange={(e) => update('style', e.target.value)} label="Görsel Stil">
            <MenuItem value="photorealistic">Gerçekçi (Photorealistic)</MenuItem>
            <MenuItem value="anime">Anime</MenuItem>
            <MenuItem value="oil-painting">Yağlı Boya</MenuItem>
            <MenuItem value="digital-art">Dijital Sanat</MenuItem>
            <MenuItem value="watercolor">Suluboya</MenuItem>
            <MenuItem value="sketch">Karakalem</MenuItem>
            <MenuItem value="3d-render">3D Render</MenuItem>
            <MenuItem value="pixel-art">Piksel Sanat</MenuItem>
            <MenuItem value="cinematic">Sinematik</MenuItem>
            <MenuItem value="comic">Çizgi Roman</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth variant="outlined" size="small">
          <InputLabel>Işıklandırma</InputLabel>
          <Select value={s.lighting || 'natural'} onChange={(e) => update('lighting', e.target.value)} label="Işıklandırma">
            <MenuItem value="natural">Doğal</MenuItem>
            <MenuItem value="golden_hour">Altın Saat</MenuItem>
            <MenuItem value="studio">Stüdyo</MenuItem>
            <MenuItem value="dramatic">Dramatik</MenuItem>
            <MenuItem value="soft">Yumuşak</MenuItem>
            <MenuItem value="neon">Neon</MenuItem>
            <MenuItem value="moody">Kasvetli</MenuItem>
            <MenuItem value="backlit">Arka Işık</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth variant="outlined" size="small">
          <InputLabel>Kamera</InputLabel>
          <Select value={s.camera || 'medium_shot'} onChange={(e) => update('camera', e.target.value)} label="Kamera">
            <MenuItem value="medium_shot">Orta Plan</MenuItem>
            <MenuItem value="close_up">Yakın Çekim</MenuItem>
            <MenuItem value="wide_angle">Geniş Açı</MenuItem>
            <MenuItem value="birds_eye">Kuş Bakışı</MenuItem>
            <MenuItem value="macro">Makro</MenuItem>
            <MenuItem value="fisheye">Balık Gözü</MenuItem>
            <MenuItem value="bokeh">Bokeh</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth variant="outlined" size="small">
          <InputLabel>Atmosfer</InputLabel>
          <Select value={s.mood || 'vibrant'} onChange={(e) => update('mood', e.target.value)} label="Atmosfer">
            <MenuItem value="vibrant">Canlı</MenuItem>
            <MenuItem value="dark">Karanlık</MenuItem>
            <MenuItem value="bright">Parlak</MenuItem>
            <MenuItem value="dramatic">Dramatik</MenuItem>
            <MenuItem value="pastel">Pastel</MenuItem>
            <MenuItem value="minimalist">Minimal</MenuItem>
            <MenuItem value="cozy">Sıcak</MenuItem>
            <MenuItem value="futuristic">Fütürist</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth variant="outlined" size="small">
          <InputLabel>Renk Paleti</InputLabel>
          <Select value={s.colorPalette || 'vivid'} onChange={(e) => update('colorPalette', e.target.value)} label="Renk Paleti">
            <MenuItem value="vivid">Canlı Renkler</MenuItem>
            <MenuItem value="warm">Sıcak Tonlar</MenuItem>
            <MenuItem value="cool">Soğuk Tonlar</MenuItem>
            <MenuItem value="monochrome">Tek Renk</MenuItem>
            <MenuItem value="pastel">Pastel</MenuItem>
            <MenuItem value="earth">Toprak Tonları</MenuItem>
            <MenuItem value="neon">Neon</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Negatif Prompt (isteğe bağlı)"
          placeholder="İstemediğiniz unsurlar: blur, watermark, cartoon..."
          value={s.negativePrompt || ''}
          onChange={(e) => update('negativePrompt', e.target.value)}
          multiline
          rows={2}
          fullWidth
          variant="outlined"
          size="small"
        />
      </Box>
    );
  };

  const renderVideoGeneratorConfig = () => {
    const vidConfig = config as VideoGeneratorConfig;
    const s = vidConfig.structuredInput || {};
    const update = (key: string, value: any) =>
      setConfig({ ...config, structuredInput: { ...s, [key]: value } });
    const isKling = s.model !== 'veo3';

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <FormControl fullWidth variant="outlined" size="small">
          <InputLabel>Model</InputLabel>
          <Select value={s.model || 'kling'} onChange={(e) => update('model', e.target.value)} label="Model">
            <MenuItem value="kling">Kling V2.6</MenuItem>
            <MenuItem value="veo3">Google Veo 3.1</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Prompt (isteğe bağlı, resim girişi için)"
          placeholder="Videonun içeriğini açıklayın..."
          value={s.promptOverride || ''}
          onChange={(e) => update('promptOverride', e.target.value)}
          multiline
          rows={3}
          fullWidth
          variant="outlined"
          size="small"
          helperText="Metin blokları bağlandığında otomatik kullanılır"
        />

        {isKling ? (
          <>
            <FormControl fullWidth variant="outlined" size="small">
              <InputLabel>Süre</InputLabel>
              <Select value={s.duration || '5'} onChange={(e) => update('duration', e.target.value)} label="Süre">
                <MenuItem value="5">5 saniye</MenuItem>
                <MenuItem value="10">10 saniye</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth variant="outlined" size="small">
              <InputLabel>Oran</InputLabel>
              <Select value={s.ratio || '16:9'} onChange={(e) => update('ratio', e.target.value)} label="Oran">
                <MenuItem value="16:9">Yatay 16:9</MenuItem>
                <MenuItem value="9:16">Dikey 9:16</MenuItem>
                <MenuItem value="1:1">Kare 1:1</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth variant="outlined" size="small">
              <InputLabel>Ses</InputLabel>
              <Select value={s.sound || 'off'} onChange={(e) => update('sound', e.target.value)} label="Ses">
                <MenuItem value="off">Kapalı</MenuItem>
                <MenuItem value="on">Açık</MenuItem>
              </Select>
            </FormControl>
          </>
        ) : (
          <>
            <FormControl fullWidth variant="outlined" size="small">
              <InputLabel>En-Boy Oranı</InputLabel>
              <Select value={s.aspectRatio || '16:9'} onChange={(e) => update('aspectRatio', e.target.value)} label="En-Boy Oranı">
                <MenuItem value="16:9">Yatay 16:9</MenuItem>
                <MenuItem value="9:16">Dikey 9:16</MenuItem>
                <MenuItem value="match_input_image">Girdi Görseline Uydur</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth variant="outlined" size="small">
              <InputLabel>Çözünürlük</InputLabel>
              <Select value={s.resolution || '720p'} onChange={(e) => update('resolution', e.target.value)} label="Çözünürlük">
                <MenuItem value="720p">720p</MenuItem>
                <MenuItem value="1080p">1080p</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth variant="outlined" size="small">
              <InputLabel>Süre</InputLabel>
              <Select value={s.durationSeconds || 8} onChange={(e) => update('durationSeconds', Number(e.target.value))} label="Süre">
                <MenuItem value={4}>4 saniye</MenuItem>
                <MenuItem value={6}>6 saniye</MenuItem>
                <MenuItem value={8}>8 saniye</MenuItem>
              </Select>
            </FormControl>
            <FormControlLabel
              control={
                <Switch
                  checked={!!s.generateAudio}
                  onChange={(e) => update('generateAudio', e.target.checked)}
                  size="small"
                />
              }
              label={<Typography variant="caption">Ses Oluştur</Typography>}
            />
          </>
        )}

        <TextField
          label="Negatif Prompt (isteğe bağlı)"
          placeholder="İstemediğiniz unsurlar..."
          value={s.negativePrompt || ''}
          onChange={(e) => update('negativePrompt', e.target.value)}
          multiline
          rows={2}
          fullWidth
          variant="outlined"
          size="small"
        />
      </Box>
    );
  };

  const renderConfigForm = () => {
    const nodeType = selectedNode.data.type as string;

    switch (nodeType) {
      case 'input':
        return renderInputConfig();
      case 'style':
        return renderStyleConfig();
      case 'prompt-enhancer':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Typography variant="subtitle2" sx={{ color: '#1d1d1f' }}>
              Prompt Güzelleştirici
            </Typography>
            <Typography variant="caption" sx={{ color: '#6e6e73' }}>
              Önceki bloktan gelen metni GPT-5 Nano kullanarak zenginleştirir. Ayar gerekmez.
            </Typography>
          </Box>
        );
      case 'video-generator':
        return renderVideoGeneratorConfig();
      case 'background-remove':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Typography variant="subtitle2" sx={{ color: '#1d1d1f' }}>
              Arka Plan Kaldırıcı
            </Typography>
            <Typography variant="caption" sx={{ color: '#6e6e73' }}>
              Önceki bloktan gelen görselin arka planını otomatik olarak kaldırır. Ayar gerekmez.
            </Typography>
          </Box>
        );
      case 'image-generator':
        return renderImageGeneratorConfig();
      default:
        return (
          <Typography variant="body2" color="text.secondary">
            Bu block tipi için henüz config arayüzü yok
          </Typography>
        );
    }
  };

  return (
    <Drawer
      anchor="right"
      open={!!selectedNode}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 400,
          background: '#ffffff',
          borderLeft: '1px solid #d2d2d7',
          boxShadow: '-4px 0 16px rgba(0,0,0,0.06)',
        },
      }}
    >
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#1d1d1f' }}>
              Block Ayarları
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {selectedNode.data.label as string}
            </Typography>
          </Box>
          <IconButton onClick={onClose} size="small" sx={{ color: '#6e6e73' }}>
            <Icon icon="mdi:close" width={24} height={24} />
          </IconButton>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* Config Form */}
        <Box sx={{ mb: 3 }}>{renderConfigForm()}</Box>

        <Divider sx={{ mb: 3 }} />

        {/* Actions */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            onClick={onClose}
            fullWidth
            sx={{
              borderColor: '#d2d2d7',
              color: '#1d1d1f',
              '&:hover': { borderColor: '#1d1d1f', background: '#f5f5f7' },
            }}
          >
            İptal
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            fullWidth
            startIcon={<Icon icon="mdi:check" width={20} height={20} />}
            sx={{
              background: '#0071e3',
              color: '#ffffff',
              '&:hover': { background: '#0058b0' },
            }}
          >
            Kaydet
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
}
