'use client';

import { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { Icon } from '@iconify/react';
import { BaseBlock, BaseBlockData } from './base-block';

const ImageIcon = () => <Icon icon="mdi:image" width={20} height={20} />;

// ========== Image Generator Block Types ==========

export interface ImageGeneratorConfig {
  structuredInput: {
    prompt?: string;
    negativePrompt?: string;
    width?: number;
    height?: number;
    steps?: number;
    seed?: number;
  };
}

export interface ImageGeneratorBlockData extends BaseBlockData {
  type: 'image-generator';
  config: ImageGeneratorConfig;
}

// ========== Image Generator Block Component ==========

export const ImageGeneratorBlock = memo(({ data, selected }: NodeProps) => {
  return (
    <BaseBlock
      data={data as ImageGeneratorBlockData}
      selected={selected}
      icon={<ImageIcon />}
      color="#ffffff" // White color
      inputs={1}
      outputs={1}
    />
  );
});

ImageGeneratorBlock.displayName = 'ImageGeneratorBlock';

// ========== Default Config ==========

export const defaultImageGeneratorConfig: ImageGeneratorConfig = {
  structuredInput: {
    prompt: '',
    negativePrompt: '',
    width: 512,
    height: 512,
    steps: 20,
    seed: -1,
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
