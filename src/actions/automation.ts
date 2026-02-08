import {
  Automation,
  AutomationCreate,
  AutomationUpdate,
  AutomationBlock,
  AutomationBlockCreate,
  AutomationBlockUpdate,
  AutomationBlockConnection,
  AutomationBlockConnectionCreate,
  AutomationBlockConnectionUpdate,
  AutomationExecution,
  AutomationBlockExecution,
} from '../types/automation';
import axios, { endpoints } from '../utils/axios';

// ----------------------------------------------------------------------
const AUTOMATION_ENDPOINT = endpoints.automation.root;
const AUTOMATION_BLOCK_ENDPOINT = endpoints.automation.block;
const AUTOMATION_CONNECTION_ENDPOINT = endpoints.automation.connection;
// ----------------------------------------------------------------------

// ========== Automation CRUD ==========

export async function createAutomation(automation: AutomationCreate): Promise<Automation> {
  const res = await axios.post(AUTOMATION_ENDPOINT, automation);
  return res.data;
}

export async function updateAutomation(
  automationId: string,
  automation: AutomationUpdate
): Promise<Automation> {
  const res = await axios.put(`${AUTOMATION_ENDPOINT}${automationId}`, automation);
  return res.data;
}

export async function deleteAutomation(automationId: string): Promise<void> {
  await axios.delete(`${AUTOMATION_ENDPOINT}${automationId}`);
}

export async function fetchAutomation(automationId: string): Promise<Automation> {
  const res = await axios.get(`${AUTOMATION_ENDPOINT}${automationId}`);
  return res.data;
}

export async function fetchAutomations(skip: number = 0, limit: number = 100): Promise<Automation[]> {
  const res = await axios.get(AUTOMATION_ENDPOINT, {
    params: { skip, limit },
  });
  return res.data;
}

// ========== Automation Block CRUD ==========

export async function createAutomationBlock(block: AutomationBlockCreate): Promise<AutomationBlock> {
  const res = await axios.post(AUTOMATION_BLOCK_ENDPOINT, block);
  return res.data;
}

export async function updateAutomationBlock(
  blockId: string,
  block: AutomationBlockUpdate
): Promise<AutomationBlock> {
  const res = await axios.put(`${AUTOMATION_BLOCK_ENDPOINT}${blockId}`, block);
  return res.data;
}

export async function deleteAutomationBlock(blockId: string): Promise<void> {
  await axios.delete(`${AUTOMATION_BLOCK_ENDPOINT}${blockId}`);
}

export async function fetchAutomationBlock(blockId: string): Promise<AutomationBlock> {
  const res = await axios.get(`${AUTOMATION_BLOCK_ENDPOINT}${blockId}`);
  return res.data;
}

export async function fetchAutomationBlocks(
  automationId: string,
  skip: number = 0,
  limit: number = 100
): Promise<AutomationBlock[]> {
  const res = await axios.get(`${AUTOMATION_ENDPOINT}${automationId}/blocks/`, {
    params: { skip, limit },
  });
  return res.data;
}

// ========== Automation Block Connection CRUD ==========

export async function createAutomationBlockConnection(
  connection: AutomationBlockConnectionCreate
): Promise<AutomationBlockConnection> {
  const res = await axios.post(AUTOMATION_CONNECTION_ENDPOINT, connection);
  return res.data;
}

export async function updateAutomationBlockConnection(
  connectionId: string,
  connection: AutomationBlockConnectionUpdate
): Promise<AutomationBlockConnection> {
  const res = await axios.put(`${AUTOMATION_CONNECTION_ENDPOINT}${connectionId}`, connection);
  return res.data;
}

export async function deleteAutomationBlockConnection(connectionId: string): Promise<void> {
  await axios.delete(`${AUTOMATION_CONNECTION_ENDPOINT}${connectionId}`);
}

export async function fetchAutomationBlockConnection(
  connectionId: string
): Promise<AutomationBlockConnection> {
  const res = await axios.get(`${AUTOMATION_CONNECTION_ENDPOINT}${connectionId}`);
  return res.data;
}

export async function fetchAutomationBlockConnections(
  automationId: string,
  skip: number = 0,
  limit: number = 100
): Promise<AutomationBlockConnection[]> {
  const res = await axios.get(`${AUTOMATION_ENDPOINT}${automationId}/connections/`, {
    params: { skip, limit },
  });
  return res.data;
}

// ========== Automation Execution ==========

export async function executeAutomation(
  automationId: string,
  startingBlockId?: string,
  runtimeInput?: { prompt: string }
): Promise<{ message: string; automation_id: string; status: string }> {
  const res = await axios.post(`${AUTOMATION_ENDPOINT}${automationId}/execute`, {
    starting_block_id: startingBlockId,
    runtime_input: runtimeInput,
  });
  return res.data;
}

export async function fetchAutomationExecutions(
  automationId: string,
  skip: number = 0,
  limit: number = 50
): Promise<AutomationExecution[]> {
  const res = await axios.get(endpoints.automation.executions(automationId), {
    params: { skip, limit },
  });
  return res.data;
}

export async function fetchBlockExecutions(
  executionId: string
): Promise<AutomationBlockExecution[]> {
  const res = await axios.get(endpoints.automation.blockExecutions(executionId));
  return res.data;
}

export async function fetchGallery(
  skip: number = 0,
  limit: number = 20
): Promise<AutomationBlockExecution[]> {
  const res = await axios.get(endpoints.automation.gallery, { params: { skip, limit } });
  return res.data;
}
