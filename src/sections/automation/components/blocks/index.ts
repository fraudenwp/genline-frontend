// Base Block
export { BaseBlock } from './base-block';
export type { BaseBlockData, BaseBlockProps, BlockConfig } from './base-block';

// Background Remove Block
export { BackgroundRemoveBlock, createBackgroundRemoveNode, defaultBackgroundRemoveConfig } from './background-remove-block';
export type { BackgroundRemoveBlockData, BackgroundRemoveConfig } from './background-remove-block';

// Prompt Enhancer Block
export { PromptEnhancerBlock, createPromptEnhancerNode, defaultPromptEnhancerConfig } from './prompt-enhancer-block';
export type { PromptEnhancerBlockData, PromptEnhancerConfig } from './prompt-enhancer-block';

// Image Generator Block
export { ImageGeneratorBlock, createImageGeneratorNode, defaultImageGeneratorConfig } from './image-generator-block';
export type { ImageGeneratorBlockData, ImageGeneratorConfig } from './image-generator-block';

// Input Block
export { InputBlock, createInputNode, defaultInputConfig } from './input-block';
export type { InputBlockData, InputConfig } from './input-block';

// Video Generator Block
export { VideoGeneratorBlock, createVideoGeneratorNode, defaultVideoGeneratorConfig } from './video-generator-block';
export type { VideoGeneratorBlockData, VideoGeneratorConfig } from './video-generator-block';

// Style Block
export { StyleBlock, createStyleNode, defaultStyleConfig } from './style-block';
export type { StyleBlockData, StyleConfig } from './style-block';

// Block Type Registry
export const BLOCK_TYPES = {
  BACKGROUND_REMOVE: 'background-remove',
  IMAGE_GENERATOR: 'image-generator',
  INPUT: 'input',
  PROMPT_ENHANCER: 'prompt-enhancer',
  STYLE: 'style',
  VIDEO_GENERATOR: 'video-generator',
} as const;

export type BlockType = typeof BLOCK_TYPES[keyof typeof BLOCK_TYPES];
