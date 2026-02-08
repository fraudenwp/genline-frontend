'use client';

import { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { Icon } from '@iconify/react';
import { BaseBlock, BaseBlockData } from './base-block';

const ImageIcon = () => <Icon icon="mdi:image" width={20} height={20} />;

// ========== Image Generator Block Types ==========

export interface ImageGeneratorConfig {
  structuredInput: {
    model?: 'qwen' | 'nano-banana-pro';
  };
}

export interface ImageGeneratorBlockData extends BaseBlockData {
  type: 'image-generator';
  config: ImageGeneratorConfig;
}

// ========== Image Generator Block Component ==========

export const ImageGeneratorBlock = memo(({ id, data, selected }: NodeProps) => {
  const config = (data as ImageGeneratorBlockData).config;
  const s = config?.structuredInput;
  const modelLabel = s?.model === 'nano-banana-pro' ? 'Google Nano' : 'Qwen Image';
  const summary = s ? modelLabel : undefined;

  return (
    <BaseBlock
      id={id}
      data={data as ImageGeneratorBlockData}
      selected={selected}
      icon={<ImageIcon />}
      inputs={1}
      outputs={1}
      configSummary={summary}
    />
  );
});

ImageGeneratorBlock.displayName = 'ImageGeneratorBlock';

// ========== Default Config ==========

export const defaultImageGeneratorConfig: ImageGeneratorConfig = {
  structuredInput: {
    model: 'qwen',
  },
};

// ========== Helper Function ==========

export const createImageGeneratorNode = (id: string, position: { x: number; y: number }) => ({
  id,
  type: 'imageGenerator',
  position,
  data: {
    label: 'Image Generator',
    type: 'image-generator',
    description: 'AI görsel oluşturucu',
    config: defaultImageGeneratorConfig,
  } as ImageGeneratorBlockData,
});
