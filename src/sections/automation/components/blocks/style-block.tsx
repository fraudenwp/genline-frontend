'use client';

import { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { Icon } from '@iconify/react';
import { BaseBlock, BaseBlockData } from './base-block';

const StyleIcon = () => <Icon icon="mdi:palette" width={20} height={20} />;

// ========== Style Block Types ==========

export interface StyleConfig {
  structuredInput: {
    width?: number;
    height?: number;
    aspectRatio?: '1:1' | '16:9' | '9:16' | '4:3' | '3:4' | '2:3' | '3:2';
    style?: 'photorealistic' | 'anime' | 'oil-painting' | 'digital-art' | 'watercolor' | 'sketch' | '3d-render' | 'pixel-art';
    quality?: 'draft' | 'standard' | 'high' | 'ultra';
  };
}

export interface StyleBlockData extends BaseBlockData {
  type: 'style';
  config: StyleConfig;
}

// ========== Style Block Component ==========

export const StyleBlock = memo(({ id, data, selected }: NodeProps) => {
  return (
    <BaseBlock
      id={id}
      data={data as StyleBlockData}
      selected={selected}
      icon={<StyleIcon />}
      color="#ffffff"
      inputs={1}
      outputs={1}
    />
  );
});

StyleBlock.displayName = 'StyleBlock';

// ========== Default Config ==========

export const defaultStyleConfig: StyleConfig = {
  structuredInput: {
    width: 1024,
    height: 1024,
    aspectRatio: '1:1',
    style: 'photorealistic',
    quality: 'high',
  },
};

// ========== Helper Function ==========

export const createStyleNode = (id: string, position: { x: number; y: number }) => ({
  id,
  type: 'style',
  position,
  data: {
    label: 'Style',
    type: 'style',
    description: 'Stil ve kısıtlamalar',
    config: defaultStyleConfig,
  } as StyleBlockData,
});
