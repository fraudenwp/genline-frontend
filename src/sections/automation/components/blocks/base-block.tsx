'use client';

import { memo, ReactNode } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Box, Typography, Paper } from '@mui/material';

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
}

// ========== Base Block Component ==========

export const BaseBlock = memo(({
  data,
  icon,
  color = '#ffffff',
  inputs = 1,
  outputs = 1,
  selected
}: BaseBlockProps) => {
  return (
    <Paper
      elevation={0}
      sx={{
        width: 200,
        height: 160,
        borderRadius: 0, // Keskin köşeler
        border: selected
          ? '2px solid #ffffff'
          : '1px solid rgba(255,255,255,0.2)',
        backgroundColor: '#1a1a1a',
        transition: 'all 0.2s ease',
        '&:hover': {
          borderColor: 'rgba(255,255,255,0.4)',
          backgroundColor: '#202020',
        },
      }}
    >
      {/* Input Handles */}
      {inputs > 0 && (
        <Handle
          type="target"
          position={Position.Top}
          style={{
            background: '#ffffff',
            width: 10,
            height: 10,
            border: '2px solid #1a1a1a',
            borderRadius: 0, // Kare handle
          }}
        />
      )}

      {/* Block Content */}
      <Box
        sx={{
          p: 2,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            {icon && (
              <Box
                sx={{
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {icon}
              </Box>
            )}
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 600,
                color: '#ffffff',
                fontSize: '0.9rem',
              }}
            >
              {data.label}
            </Typography>
          </Box>
        </Box>

        {/* Config Info */}
        <Box sx={{ mt: 'auto' }}>
          {data.config && Object.keys(data.config).length > 0 && (
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(255,255,255,0.5)',
                fontSize: '0.7rem',
              }}
            >
              {Object.keys(data.config).length} ayar
            </Typography>
          )}
        </Box>
      </Box>

      {/* Output Handles */}
      {outputs > 0 && (
        <Handle
          type="source"
          position={Position.Bottom}
          style={{
            background: '#ffffff',
            width: 10,
            height: 10,
            border: '2px solid #1a1a1a',
            borderRadius: 0, // Kare handle
          }}
        />
      )}
    </Paper>
  );
});

BaseBlock.displayName = 'BaseBlock';
