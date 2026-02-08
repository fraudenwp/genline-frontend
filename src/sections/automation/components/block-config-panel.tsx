'use client';

import { useState, useEffect } from 'react';
import { Box, TextField, Typography, IconButton, Drawer, Divider, Button } from '@mui/material';
import { Icon } from '@iconify/react';
import { Node } from '@xyflow/react';
import { ImageGeneratorConfig } from './blocks';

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

  const renderImageGeneratorConfig = () => {
    const imgConfig = config as ImageGeneratorConfig;
    const structuredInput = imgConfig.structuredInput || {};

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 1 }}>
          Structured Input
        </Typography>

        <TextField
          label="Prompt"
          placeholder="Görseli tanımlayan metin"
          value={structuredInput.prompt || ''}
          onChange={(e) =>
            setConfig({
              ...config,
              structuredInput: { ...structuredInput, prompt: e.target.value },
            })
          }
          multiline
          rows={3}
          fullWidth
          variant="outlined"
          sx={{
            '& .MuiInputBase-root': { color: 'white' },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
            '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
          }}
        />

        <TextField
          label="Negative Prompt"
          placeholder="İstenmeyen öğeler"
          value={structuredInput.negativePrompt || ''}
          onChange={(e) =>
            setConfig({
              ...config,
              structuredInput: { ...structuredInput, negativePrompt: e.target.value },
            })
          }
          multiline
          rows={2}
          fullWidth
          variant="outlined"
          sx={{
            '& .MuiInputBase-root': { color: 'white' },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
            '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
          }}
        />

        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            label="Width"
            type="number"
            value={structuredInput.width || 512}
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
            value={structuredInput.height || 512}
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

        <TextField
          label="Steps"
          type="number"
          value={structuredInput.steps || 20}
          onChange={(e) =>
            setConfig({
              ...config,
              structuredInput: { ...structuredInput, steps: parseInt(e.target.value) },
            })
          }
          fullWidth
          variant="outlined"
          helperText="Daha fazla adım = daha kaliteli görsel (yavaş)"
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
          value={structuredInput.seed || -1}
          onChange={(e) =>
            setConfig({
              ...config,
              structuredInput: { ...structuredInput, seed: parseInt(e.target.value) },
            })
          }
          fullWidth
          variant="outlined"
          helperText="-1 = rastgele seed"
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

  const renderConfigForm = () => {
    const nodeType = selectedNode.data.type as string;

    switch (nodeType) {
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
