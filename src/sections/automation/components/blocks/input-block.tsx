'use client';

import { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { Icon } from '@iconify/react';
import { BaseBlock, BaseBlockData } from './base-block';

const InputIcon = () => <Icon icon="mdi:import" width={20} height={20} />;

// ========== Input Block Types ==========

export interface InputConfig {
  structuredInput: {
    prompt?: string;
  };
}

export interface InputBlockData extends BaseBlockData {
  type: 'input';
  config: InputConfig;
}

// ========== Input Block Component ==========

export const InputBlock = memo(({ id, data, selected }: NodeProps) => {
  const config = (data as InputBlockData).config;
  const prompt = config?.structuredInput?.prompt;
  const summary = prompt
    ? `"${prompt.length > 28 ? `${prompt.slice(0, 28)}…` : prompt}"`
    : 'Çalışma zamanında girilecek';

  return (
    <BaseBlock
      id={id}
      data={data as InputBlockData}
      selected={selected}
      icon={<InputIcon />}
      inputs={0}
      outputs={1}
      configSummary={summary}
    />
  );
});

InputBlock.displayName = 'InputBlock';

// ========== Default Config ==========

export const defaultInputConfig: InputConfig = {
  structuredInput: {
    prompt: '',
  },
};

// ========== Helper Function ==========

export const createInputNode = (id: string, position: { x: number; y: number }) => ({
  id,
  type: 'inputBlock',
  position,
  data: {
    label: 'Input',
    type: 'input',
    description: 'Veri girişi',
    config: defaultInputConfig,
  } as InputBlockData,
});
