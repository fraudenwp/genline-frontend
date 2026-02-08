import { z } from 'zod';

// ========== Automation Types ==========

export interface AutomationBase {
  name: string;
  description?: string | null;
}

export interface AutomationCreate extends AutomationBase {}

export interface AutomationUpdate extends AutomationBase {}

export interface Automation extends AutomationBase {
  id: string;
  webhook_secret: string;
  created_at: string;
  user_id: string;
  updated_at?: string | null;
}

// ========== Automation Block Types ==========

export interface AutomationBlockBase {
  type: string; // e.g., 'trigger', 'action', 'condition'
  config: Record<string, any>; // JSON config
  automation_id: string;
}

export interface AutomationBlockCreate extends AutomationBlockBase {}

export interface AutomationBlockUpdate {
  type?: string;
  config?: Record<string, any>;
}

export interface AutomationBlock extends AutomationBlockBase {
  id: string;
  created_at: string;
  updated_at?: string | null;
}

// ========== Automation Block Connection Types ==========

export interface AutomationBlockConnectionBase {
  from_block_id: string;
  to_block_id: string;
}

export interface AutomationBlockConnectionCreate extends AutomationBlockConnectionBase {}

export interface AutomationBlockConnectionUpdate {
  from_block_id?: string;
  to_block_id?: string;
}

export interface AutomationBlockConnection extends AutomationBlockConnectionBase {
  id: string;
  created_at: string;
  updated_at?: string | null;
}

// ========== Execution Types ==========

export interface AutomationExecution {
  id: string;
  automation_id: string;
  user_id: string;
  status: 'running' | 'completed' | 'failed';
  started_at: string;
  completed_at?: string | null;
  error_message?: string | null;
}

export interface AutomationBlockExecution {
  id: string;
  execution_id: string;
  block_id: string;
  status: 'running' | 'completed' | 'failed';
  input_data?: Record<string, any> | null;
  output_data?: Record<string, any> | null;
  error_message?: string | null;
  started_at: string;
  completed_at?: string | null;
}

// ========== Zod Schemas ==========

// Automation Schemas
export const automationCreateSchema = z.object({
  name: z
    .string()
    .min(1, 'Otomasyon adı gereklidir')
    .max(255, 'Otomasyon adı en fazla 255 karakter olabilir'),
  description: z
    .string()
    .max(1000, 'Açıklama en fazla 1000 karakter olabilir')
    .optional()
    .nullable(),
});

export const automationUpdateSchema = z.object({
  name: z
    .string()
    .min(1, 'Otomasyon adı gereklidir')
    .max(255, 'Otomasyon adı en fazla 255 karakter olabilir'),
  description: z
    .string()
    .max(1000, 'Açıklama en fazla 1000 karakter olabilir')
    .optional()
    .nullable(),
});

export type AutomationCreateData = z.infer<typeof automationCreateSchema>;
export type AutomationUpdateData = z.infer<typeof automationUpdateSchema>;

// Automation Block Schemas
export const automationBlockCreateSchema = z.object({
  type: z
    .string()
    .min(1, 'Blok tipi gereklidir')
    .max(100, 'Blok tipi en fazla 100 karakter olabilir'),
  config: z.record(z.string(), z.any()),
  automation_id: z.string().uuid('Geçerli bir otomasyon ID gereklidir'),
});

export const automationBlockUpdateSchema = z.object({
  type: z
    .string()
    .min(1, 'Blok tipi gereklidir')
    .max(100, 'Blok tipi en fazla 100 karakter olabilir')
    .optional(),
  config: z.record(z.string(), z.any()).optional(),
});

export type AutomationBlockCreateData = z.infer<typeof automationBlockCreateSchema>;
export type AutomationBlockUpdateData = z.infer<typeof automationBlockUpdateSchema>;

// Automation Block Connection Schemas
export const automationBlockConnectionCreateSchema = z.object({
  from_block_id: z.string().uuid('Geçerli bir kaynak blok ID gereklidir'),
  to_block_id: z.string().uuid('Geçerli bir hedef blok ID gereklidir'),
});

export const automationBlockConnectionUpdateSchema = z.object({
  from_block_id: z.string().uuid('Geçerli bir kaynak blok ID gereklidir').optional(),
  to_block_id: z.string().uuid('Geçerli bir hedef blok ID gereklidir').optional(),
});

export type AutomationBlockConnectionCreateData = z.infer<typeof automationBlockConnectionCreateSchema>;
export type AutomationBlockConnectionUpdateData = z.infer<typeof automationBlockConnectionUpdateSchema>;

// ========== Block Type Enums ==========

export enum AutomationBlockType {
  TRIGGER = 'trigger',
  ACTION = 'action',
  CONDITION = 'condition',
}

// ========== Helper Types ==========

// Complete automation with blocks and connections
export interface AutomationWithBlocks extends Automation {
  blocks: AutomationBlock[];
  connections: AutomationBlockConnection[];
}
