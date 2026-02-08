'use client';

import { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { Icon } from '@iconify/react';
import { BaseBlock, BaseBlockData } from './base-block';

const PromptEnhancerIcon = () => <Icon icon="mdi:magic-staff" width={20} height={20} />;

// ========== Prompt Enhancer Block Types ==========

export interface PromptEnhancerConfig {
  structuredInput: Record<string, never>;
}

export interface PromptEnhancerBlockData extends BaseBlockData {
  type: 'prompt-enhancer';
  config: PromptEnhancerConfig;
}

// ========== Prompt Enhancer Block Component ==========

export const PromptEnhancerBlock = memo(({ id, data, selected }: NodeProps) => (
  <BaseBlock
    id={id}
    data={data as PromptEnhancerBlockData}
    selected={selected}
    icon={<PromptEnhancerIcon />}
    inputs={1}
    outputs={1}
    configSummary="GPT-5 Nano"
  />
));

PromptEnhancerBlock.displayName = 'PromptEnhancerBlock';

// ========== Default Config ==========

export const defaultPromptEnhancerConfig: PromptEnhancerConfig = {
  structuredInput: {},
};

// ========== Helper Function ==========

export const createPromptEnhancerNode = (id: string, position: { x: number; y: number }) => ({
  id,
  type: 'promptEnhancer',
  position,
  data: {
    label: 'Prompt Enhancer',
    type: 'prompt-enhancer',
    description: 'Prompt güzelleştirici',
    config: defaultPromptEnhancerConfig,
  } as PromptEnhancerBlockData,
});
