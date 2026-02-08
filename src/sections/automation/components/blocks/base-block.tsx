'use client';

import { memo, ReactNode } from 'react';
import { Handle, Position, useReactFlow } from '@xyflow/react';
import { Box, Typography, Paper, IconButton } from '@mui/material';
import { Icon } from '@iconify/react';

// ========== Block Base Types ==========

export interface BlockConfig {
  [key: string]: any;
}

export interface BaseBlockData extends Record<string, unknown> {
  label: string;
  type: string;
  config?: BlockConfig;
  description?: string;
}

export interface BaseBlockProps {
  data: BaseBlockData;
  selected?: boolean;
  icon?: ReactNode;
  color?: string;
  inputs?: number;
  outputs?: number;
  id?: string;
  configSummary?: string;
}

// ========== Base Block Component ==========

export const BaseBlock = memo(({
  data,
  icon,
  inputs = 1,
  outputs = 1,
  selected,
  id,
  configSummary,
}: BaseBlockProps) => {
  const { setNodes } = useReactFlow();

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (id) {
      setNodes((nodes) => nodes.filter((node) => node.id !== id));
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        position: 'relative',
        width: 200,
        height: 160,
        borderRadius: 0,
        border: selected ? '2px solid #0071e3' : '1px solid #d2d2d7',
        backgroundColor: '#ffffff',
        transition: 'border-color 0.15s ease',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        '&:hover': {
          borderColor: selected ? '#0071e3' : '#1d1d1f',
          '& .delete-button': {
            opacity: 1,
          },
        },
      }}
    >
      {/* Delete Button */}
      <IconButton
        className="delete-button"
        onClick={handleDelete}
        sx={{
          position: 'absolute',
          top: 4,
          right: 4,
          zIndex: 10,
          padding: '4px',
          opacity: 0,
          transition: 'opacity 0.2s ease',
          background: '#ff3b30',
          '&:hover': { background: '#d32f2f' },
        }}
        size="small"
      >
        <Icon icon="mdi:close" width={16} height={16} style={{ color: 'white' }} />
      </IconButton>

      {/* Input Handles */}
      {inputs > 0 && (
        <Handle
          type="target"
          position={Position.Top}
          style={{
            background: '#1d1d1f',
            width: 10,
            height: 10,
            border: '2px solid #ffffff',
            borderRadius: 0,
          }}
        />
      )}

      {/* Block Content */}
      <Box sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            {icon && (
              <Box sx={{ color: '#1d1d1f', display: 'flex', alignItems: 'center' }}>
                {icon}
              </Box>
            )}
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1d1d1f', fontSize: '0.9rem' }}>
              {data.label}
            </Typography>
          </Box>
        </Box>

        {/* Config Info */}
        {configSummary && (
          <Box sx={{ mt: 'auto' }}>
            <Typography variant="caption" sx={{ color: '#6e6e73', fontSize: '0.7rem', lineHeight: 1.4 }}>
              {configSummary}
            </Typography>
          </Box>
        )}
      </Box>

      {/* Output Handles */}
      {outputs > 0 && (
        <Handle
          type="source"
          position={Position.Bottom}
          style={{
            background: '#1d1d1f',
            width: 10,
            height: 10,
            border: '2px solid #ffffff',
            borderRadius: 0,
          }}
        />
      )}
    </Paper>
  );
});

BaseBlock.displayName = 'BaseBlock';
