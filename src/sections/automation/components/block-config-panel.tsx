'use client';

import { useState, useEffect } from 'react';
import { Box, TextField, Typography, IconButton, Drawer, Divider, Button, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { Icon } from '@iconify/react';
import { Node } from '@xyflow/react';
import { ImageGeneratorConfig, InputConfig, StyleConfig } from './blocks';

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
        <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 1 }}>
          Görsel Açıklaması
        </Typography>

        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mb: 1 }}>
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
          sx={{
            '& .MuiInputBase-root': { color: 'white' },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
            '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
            '& .MuiFormHelperText-root': { color: 'rgba(255,255,255,0.5)' },
          }}
        />
      </Box>
    );
  };

  const renderImageGeneratorConfig = () => {
    const imgConfig = config as ImageGeneratorConfig;
    const structuredInput = imgConfig.structuredInput || {};

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 1 }}>
          AI Model ve Ayarlar
        </Typography>

        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mb: 1 }}>
          Prompt bir önceki Input block'tan gelecek
        </Typography>

        <FormControl fullWidth variant="outlined">
          <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>AI Model</InputLabel>
          <Select
            value={structuredInput.model || 'qwen'}
            onChange={(e) =>
              setConfig({
                ...config,
                structuredInput: { ...structuredInput, model: e.target.value as 'qwen' | 'nano-banana-pro' },
              })
            }
            label="AI Model"
            sx={{
              color: 'white',
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
              '& .MuiSvgIcon-root': { color: 'white' },
            }}
          >
            <MenuItem value="qwen">Qwen Image</MenuItem>
            <MenuItem value="nano-banana-pro">Google Nano Banana Pro</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Steps"
          type="number"
          value={structuredInput.steps || 25}
          onChange={(e) =>
            setConfig({
              ...config,
              structuredInput: { ...structuredInput, steps: parseInt(e.target.value) },
            })
          }
          fullWidth
          variant="outlined"
          helperText="Inference adım sayısı"
          sx={{
            '& .MuiInputBase-root': { color: 'white' },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
            '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
            '& .MuiFormHelperText-root': { color: 'rgba(255,255,255,0.5)' },
          }}
        />

        <TextField
          label="Scale"
          type="number"
          inputProps={{ step: 0.1 }}
          value={structuredInput.scale || 3.5}
          onChange={(e) =>
            setConfig({
              ...config,
              structuredInput: { ...structuredInput, scale: parseFloat(e.target.value) },
            })
          }
          fullWidth
          variant="outlined"
          helperText="Guidance scale değeri"
          sx={{
            '& .MuiInputBase-root': { color: 'white' },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
            '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
            '& .MuiFormHelperText-root': { color: 'rgba(255,255,255,0.5)' },
          }}
        />

        <TextField
          label="Samples"
          type="number"
          value={structuredInput.samples || 1}
          onChange={(e) =>
            setConfig({
              ...config,
              structuredInput: { ...structuredInput, samples: parseInt(e.target.value) },
            })
          }
          fullWidth
          variant="outlined"
          helperText="Oluşturulacak görsel sayısı"
          sx={{
            '& .MuiInputBase-root': { color: 'white' },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
            '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
            '& .MuiFormHelperText-root': { color: 'rgba(255,255,255,0.5)' },
          }}
        />

        <TextField
          label="Seed"
          type="number"
          value={structuredInput.seed || 0}
          onChange={(e) =>
            setConfig({
              ...config,
              structuredInput: { ...structuredInput, seed: parseInt(e.target.value) },
            })
          }
          fullWidth
          variant="outlined"
          helperText="0 = rastgele"
          sx={{
            '& .MuiInputBase-root': { color: 'white' },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
            '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
            '& .MuiFormHelperText-root': { color: 'rgba(255,255,255,0.5)' },
          }}
        />
      </Box>
    );
  };

  const renderStyleConfig = () => {
    const styleConfig = config as StyleConfig;
    const structuredInput = styleConfig.structuredInput || {};

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 1 }}>
          Stil ve Boyut Ayarları
        </Typography>

        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mb: 1 }}>
          Prompt bir önceki Input block'tan gelecek ve bu ayarlarla zenginleştirilecek
        </Typography>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            label="Width"
            type="number"
            value={structuredInput.width || 1024}
            onChange={(e) =>
              setConfig({
                ...config,
                structuredInput: { ...structuredInput, width: parseInt(e.target.value) },
              })
            }
            fullWidth
            variant="outlined"
            sx={{
              '& .MuiInputBase-root': { color: 'white' },
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
              '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
            }}
          />

          <TextField
            label="Height"
            type="number"
            value={structuredInput.height || 1024}
            onChange={(e) =>
              setConfig({
                ...config,
                structuredInput: { ...structuredInput, height: parseInt(e.target.value) },
              })
            }
            fullWidth
            variant="outlined"
            sx={{
              '& .MuiInputBase-root': { color: 'white' },
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
              '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
            }}
          />
        </Box>

        <FormControl fullWidth variant="outlined">
          <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Stil</InputLabel>
          <Select
            value={structuredInput.style || 'photorealistic'}
            onChange={(e) =>
              setConfig({
                ...config,
                structuredInput: { ...structuredInput, style: e.target.value },
              })
            }
            label="Stil"
            sx={{
              color: 'white',
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
              '& .MuiSvgIcon-root': { color: 'white' },
            }}
          >
            <MenuItem value="photorealistic">Photorealistic</MenuItem>
            <MenuItem value="anime">Anime</MenuItem>
            <MenuItem value="oil-painting">Oil Painting</MenuItem>
            <MenuItem value="digital-art">Digital Art</MenuItem>
            <MenuItem value="watercolor">Watercolor</MenuItem>
            <MenuItem value="sketch">Sketch</MenuItem>
            <MenuItem value="3d-render">3D Render</MenuItem>
            <MenuItem value="pixel-art">Pixel Art</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth variant="outlined">
          <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Kalite</InputLabel>
          <Select
            value={structuredInput.quality || 'high'}
            onChange={(e) =>
              setConfig({
                ...config,
                structuredInput: { ...structuredInput, quality: e.target.value },
              })
            }
            label="Kalite"
            sx={{
              color: 'white',
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
              '& .MuiSvgIcon-root': { color: 'white' },
            }}
          >
            <MenuItem value="draft">Draft</MenuItem>
            <MenuItem value="standard">Standard</MenuItem>
            <MenuItem value="high">High</MenuItem>
            <MenuItem value="ultra">Ultra</MenuItem>
          </Select>
        </FormControl>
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
          background: 'rgba(20, 20, 20, 0.95)',
          backdropFilter: 'blur(20px)',
          borderLeft: '1px solid rgba(139, 92, 246, 0.3)',
        },
      }}
    >
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'white' }}>
              Block Ayarları
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {selectedNode.data.label as string}
            </Typography>
          </Box>
          <IconButton onClick={onClose} size="small" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            <Icon icon="mdi:close" width={24} height={24} />
          </IconButton>
        </Box>

        <Divider sx={{ mb: 3, borderColor: 'rgba(255,255,255,0.1)' }} />

        {/* Config Form */}
        <Box sx={{ mb: 3 }}>{renderConfigForm()}</Box>

        <Divider sx={{ mb: 3, borderColor: 'rgba(255,255,255,0.1)' }} />

        {/* Actions */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            onClick={onClose}
            fullWidth
            sx={{
              borderColor: 'rgba(255,255,255,0.3)',
              color: 'white',
              '&:hover': {
                borderColor: 'rgba(255,255,255,0.5)',
                background: 'rgba(255,255,255,0.05)',
              },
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
              background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
              },
            }}
          >
            Kaydet
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
}
