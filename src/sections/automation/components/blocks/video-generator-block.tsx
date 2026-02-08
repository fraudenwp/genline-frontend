'use client';

import { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { Icon } from '@iconify/react';
import { BaseBlock, BaseBlockData } from './base-block';

const VideoIcon = () => <Icon icon="mdi:video-outline" width={20} height={20} />;

// ========== Video Generator Block Types ==========

export interface VideoGeneratorConfig {
  structuredInput: {
    model?: 'kling' | 'veo3';
    promptOverride?: string;
    // Kling
    duration?: '5' | '10';
    ratio?: '16:9' | '9:16' | '1:1';
    sound?: 'on' | 'off';
    // Veo
    aspectRatio?: '16:9' | '9:16' | 'match_input_image';
    resolution?: '720p' | '1080p';
    durationSeconds?: 4 | 6 | 8;
    generateAudio?: boolean;
    // Common
    negativePrompt?: string;
  };
}

export interface VideoGeneratorBlockData extends BaseBlockData {
  type: 'video-generator';
  config: VideoGeneratorConfig;
}

// ========== Video Generator Block Component ==========

export const VideoGeneratorBlock = memo(({ id, data, selected }: NodeProps) => {
  const config = (data as VideoGeneratorBlockData).config;
  const s = config?.structuredInput;
  const modelLabel = s?.model === 'veo3' ? 'Veo 3.1' : 'Kling V2.6';

  return (
    <BaseBlock
      id={id}
      data={data as VideoGeneratorBlockData}
      selected={selected}
      icon={<VideoIcon />}
      inputs={1}
      outputs={1}
      configSummary={modelLabel}
    />
  );
});

VideoGeneratorBlock.displayName = 'VideoGeneratorBlock';

// ========== Default Config ==========

export const defaultVideoGeneratorConfig: VideoGeneratorConfig = {
  structuredInput: {
    model: 'kling',
    promptOverride: '',
    duration: '5',
    ratio: '16:9',
    sound: 'off',
    aspectRatio: '16:9',
    resolution: '720p',
    durationSeconds: 8,
    generateAudio: false,
    negativePrompt: '',
  },
};

// ========== Helper Function ==========

export const createVideoGeneratorNode = (id: string, position: { x: number; y: number }) => ({
  id,
  type: 'videoGenerator',
  position,
  data: {
    label: 'Video Generator',
    type: 'video-generator',
    description: 'AI video oluşturucu',
    config: defaultVideoGeneratorConfig,
  } as VideoGeneratorBlockData,
});
