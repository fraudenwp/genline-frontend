'use client';

import { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { Icon } from '@iconify/react';
import { BaseBlock, BaseBlockData } from './base-block';

const StyleIcon = () => <Icon icon="mdi:palette" width={20} height={20} />;

// ========== Style Block Types ==========

export interface StyleConfig {
  structuredInput: {
    aspectRatio?: '1:1' | '16:9' | '9:16' | '4:3' | '3:4' | '3:2' | '2:3';
    style?: string;
    lighting?: string;
    camera?: string;
    mood?: string;
    colorPalette?: string;
    negativePrompt?: string;
  };
}

export interface StyleBlockData extends BaseBlockData {
  type: 'style';
  config: StyleConfig;
}

// ========== Style Block Component ==========

export const StyleBlock = memo(({ id, data, selected }: NodeProps) => {
  const config = (data as StyleBlockData).config;
  const s = config?.structuredInput;
  const summary = s
    ? `${s.style || 'photorealistic'} · ${s.aspectRatio || '1:1'}`
    : undefined;

  return (
    <BaseBlock
      id={id}
      data={data as StyleBlockData}
      selected={selected}
      icon={<StyleIcon />}
      inputs={1}
      outputs={1}
      configSummary={summary}
    />
  );
});

StyleBlock.displayName = 'StyleBlock';

// ========== Default Config ==========

export const defaultStyleConfig: StyleConfig = {
  structuredInput: {
    aspectRatio: '1:1',
    style: 'photorealistic',
    lighting: 'natural',
    camera: 'medium_shot',
    mood: 'vibrant',
    colorPalette: 'vivid',
    negativePrompt: '',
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
