// Base Block
export { BaseBlock } from './base-block';
export type { BaseBlockData, BaseBlockProps, BlockConfig } from './base-block';

// Image Generator Block
export { ImageGeneratorBlock, createImageGeneratorNode, defaultImageGeneratorConfig } from './image-generator-block';
export type { ImageGeneratorBlockData, ImageGeneratorConfig } from './image-generator-block';

// Input Block
export { InputBlock, createInputNode, defaultInputConfig } from './input-block';
export type { InputBlockData, InputConfig } from './input-block';

// Style Block
export { StyleBlock, createStyleNode, defaultStyleConfig } from './style-block';
export type { StyleBlockData, StyleConfig } from './style-block';

// Block Type Registry
export const BLOCK_TYPES = {
  IMAGE_GENERATOR: 'image-generator',
  INPUT: 'input',
  STYLE: 'style',
} as const;

export type BlockType = typeof BLOCK_TYPES[keyof typeof BLOCK_TYPES];
