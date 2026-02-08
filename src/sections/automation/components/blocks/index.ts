// Base Block
export { BaseBlock } from './base-block';
export type { BaseBlockData, BaseBlockProps, BlockConfig } from './base-block';

// Image Generator Block
export { ImageGeneratorBlock, createImageGeneratorNode, defaultImageGeneratorConfig } from './image-generator-block';
export type { ImageGeneratorBlockData, ImageGeneratorConfig } from './image-generator-block';

// Block Type Registry
export const BLOCK_TYPES = {
  IMAGE_GENERATOR: 'image-generator',
} as const;

export type BlockType = typeof BLOCK_TYPES[keyof typeof BLOCK_TYPES];
