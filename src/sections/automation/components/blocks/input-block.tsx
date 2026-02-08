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
  return (
    <BaseBlock
      id={id}
      data={data as InputBlockData}
      selected={selected}
      icon={<InputIcon />}
      color="#ffffff" // White color
      inputs={0}  // No input handles
      outputs={1}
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
  type: 'input',
  position,
  data: {
    label: 'Input',
    type: 'input',
    description: 'Veri girişi',
    config: defaultInputConfig,
  } as InputBlockData,
});
