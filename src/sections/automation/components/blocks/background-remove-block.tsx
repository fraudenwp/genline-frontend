'use client';

import { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { Icon } from '@iconify/react';
import { BaseBlock, BaseBlockData } from './base-block';

const BgRemoveIcon = () => <Icon icon="mdi:image-off" width={20} height={20} />;

// ========== Background Remove Block Types ==========

export interface BackgroundRemoveConfig {
  structuredInput: Record<string, never>;
}

export interface BackgroundRemoveBlockData extends BaseBlockData {
  type: 'background-remove';
  config: BackgroundRemoveConfig;
}

// ========== Background Remove Block Component ==========

export const BackgroundRemoveBlock = memo(({ id, data, selected }: NodeProps) => (
  <BaseBlock
    id={id}
    data={data as BackgroundRemoveBlockData}
    selected={selected}
    icon={<BgRemoveIcon />}
    inputs={1}
    outputs={1}
    configSummary="Otomatik"
  />
));

BackgroundRemoveBlock.displayName = 'BackgroundRemoveBlock';

// ========== Default Config ==========

export const defaultBackgroundRemoveConfig: BackgroundRemoveConfig = {
  structuredInput: {},
};

// ========== Helper Function ==========

export const createBackgroundRemoveNode = (
  id: string,
  position: { x: number; y: number }
) => ({
  id,
  type: 'backgroundRemove',
  position,
  data: {
    label: 'Background Remove',
    type: 'background-remove',
    description: 'Arka plan kaldırıcı',
    config: defaultBackgroundRemoveConfig,
  } as BackgroundRemoveBlockData,
});
