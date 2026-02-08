'use client';

import { useCallback, useRef, DragEvent, useMemo, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ReactFlow,
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  useReactFlow,
  ReactFlowProvider,
  NodeTypes,
  NodeChange,
  EdgeChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Icon } from '@iconify/react';
import { Box, Button, CircularProgress, Alert, IconButton } from '@mui/material';
import { ImageGeneratorBlock, createImageGeneratorNode, defaultImageGeneratorConfig, InputBlock, createInputNode, defaultInputConfig, StyleBlock, createStyleNode, defaultStyleConfig } from './components/blocks';
import BlockConfigPanel from './components/block-config-panel';
import {
  fetchAutomation,
  fetchAutomationBlocks,
  fetchAutomationBlockConnections,
  createAutomationBlock,
  updateAutomationBlock,
  deleteAutomationBlock,
  createAutomationBlockConnection,
  deleteAutomationBlockConnection,
  executeAutomation,
} from '../../actions/automation';
import type { Automation, AutomationBlock, AutomationBlockConnection } from '../../types/automation';

// Icon component wrappers
const ImageIcon = ({ className }: { className?: string }) => (
  <Icon icon="mdi:image" className={className} width={20} height={20} />
);

const InputIcon = ({ className }: { className?: string }) => (
  <Icon icon="mdi:import" className={className} width={20} height={20} />
);

const StyleIcon = ({ className }: { className?: string }) => (
  <Icon icon="mdi:palette" className={className} width={20} height={20} />
);

const blockTypes = [
  {
    type: 'input',
    label: 'Input',
    color: 'bg-gray-500',
    icon: InputIcon,
    description: 'Veri girişi'
  },
  {
    type: 'style',
    label: 'Style',
    color: 'bg-blue-500',
    icon: StyleIcon,
    description: 'Stil ve kısıtlamalar'
  },
  {
    type: 'imageGenerator',
    label: 'Image Generator',
    color: 'bg-purple-500',
    icon: ImageIcon,
    description: 'AI görsel oluşturucu'
  },
];

function Sidebar() {
  const onDragStart = (event: DragEvent<HTMLDivElement>, nodeType: string, label: string, description: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('label', label);
    event.dataTransfer.setData('description', description);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside style={{ width: 200, background: '#ffffff', borderRight: '1px solid #d2d2d7', padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#6e6e73', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>Bloklar</div>
      {blockTypes.map((block) => {
        const IconComponent = block.icon;
        return (
          <div
            key={block.type}
            style={{ padding: '10px 12px', cursor: 'grab', border: '1px solid #d2d2d7', background: '#f5f5f7', transition: 'border-color 0.15s' }}
            draggable
            onDragStart={(e) => onDragStart(e, block.type, block.label, block.description)}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#1d1d1f')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#d2d2d7')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
              <IconComponent />
              <div style={{ fontWeight: 500, fontSize: 13, color: '#1d1d1f' }}>{block.label}</div>
            </div>
            <div style={{ fontSize: 11, color: '#6e6e73' }}>{block.description}</div>
          </div>
        );
      })}
    </aside>
  );
}

function FlowCanvas() {
  const params = useParams();
  const router = useRouter();
  const automationId = params?.id as string;

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [automation, setAutomation] = useState<Automation | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  const blockMapRef = useRef<Map<string, AutomationBlock>>(new Map());
  const connectionMapRef = useRef<Map<string, AutomationBlockConnection>>(new Map());

  // Register custom node types
  const nodeTypesConfig: NodeTypes = useMemo(
    () => ({
      input: InputBlock,
      style: StyleBlock,
      imageGenerator: ImageGeneratorBlock,
    }),
    []
  );

  // Load automation data
  useEffect(() => {
    if (!automationId) {
      setLoading(false);
      return;
    }

    const loadAutomation = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load automation
        const automationData = await fetchAutomation(automationId);
        setAutomation(automationData);

        // Load blocks
        const blocks = await fetchAutomationBlocks(automationId);
        blocks.forEach(block => blockMapRef.current.set(block.id, block));

        // Convert blocks to nodes
        const loadedNodes: Node[] = blocks.map(block => {
          // Map backend type to frontend node type
          const nodeType = block.type === 'image-generator' ? 'imageGenerator' : block.type;

          // Extract position and label from config
          const blockConfig = block.config as any;
          const { position, label, ...actualConfig } = blockConfig || {};

          // Merge with default config based on block type
          let mergedConfig = actualConfig;
          let defaultLabel = 'Block';
          let defaultDescription = '';

          if (block.type === 'image-generator') {
            mergedConfig = {
              structuredInput: {
                ...defaultImageGeneratorConfig.structuredInput,
                ...(actualConfig.structuredInput || {}),
              },
            };
            defaultLabel = 'Image Generator';
            defaultDescription = 'AI görsel oluşturucu';
          } else if (block.type === 'input') {
            mergedConfig = {
              structuredInput: {
                ...defaultInputConfig.structuredInput,
                ...(actualConfig.structuredInput || {}),
              },
            };
            defaultLabel = 'Input';
            defaultDescription = 'Veri girişi';
          } else if (block.type === 'style') {
            mergedConfig = {
              structuredInput: {
                ...defaultStyleConfig.structuredInput,
                ...(actualConfig.structuredInput || {}),
              },
            };
            defaultLabel = 'Style';
            defaultDescription = 'Stil ve kısıtlamalar';
          }

          return {
            id: block.id,
            type: nodeType,
            position: position || { x: 0, y: 0 },
            data: {
              label: label || defaultLabel,
              type: block.type,
              description: defaultDescription,
              config: mergedConfig,
            } as Record<string, unknown>,
          };
        });
        setNodes(loadedNodes);

        // Load connections
        const connections = await fetchAutomationBlockConnections(automationId);
        connections.forEach(conn => connectionMapRef.current.set(conn.id, conn));

        // Convert connections to edges
        const loadedEdges: Edge[] = connections.map(conn => ({
          id: conn.id,
          source: conn.from_block_id,
          target: conn.to_block_id,
        }));
        setEdges(loadedEdges);

      } catch (err) {
        console.error('Error loading automation:', err);
        setError('Otomasyon yüklenirken bir hata oluştu');
      } finally {
        setLoading(false);
      }
    };

    loadAutomation();
  }, [automationId, setNodes, setEdges]);

  // Execute automation
  const handleExecute = async () => {
    if (!automation) return;

    try {
      setExecuting(true);
      setError(null);

      await executeAutomation(automation.id);

      alert('Otomasyon başarıyla çalıştırıldı! Arka planda işleniyor...');
    } catch (err) {
      console.error('Error executing automation:', err);
      setError('Otomasyon çalıştırılırken bir hata oluştu');
    } finally {
      setExecuting(false);
    }
  };

  // Save automation
  const handleSave = async () => {
    if (!automation) return;

    try {
      setSaving(true);
      setError(null);

      const currentAutomationId = automation.id;

      // Map from temp node IDs to backend block IDs
      const nodeIdMapping = new Map<string, string>();

      // Save all blocks
      for (const node of nodes) {
        const existingBlock = blockMapRef.current.get(node.id);
        const blockData = {
          type: node.data.type as string,
          config: {
            ...(typeof node.data.config === 'object' ? node.data.config : {}),
            position: node.position,
            label: node.data.label,
          },
          automation_id: currentAutomationId,
        };

        if (existingBlock) {
          await updateAutomationBlock(node.id, {
            type: blockData.type,
            config: blockData.config,
          });
        } else {
          const newBlock = await createAutomationBlock(blockData);
          blockMapRef.current.set(newBlock.id, newBlock);
          // Track the mapping from temp ID to backend UUID
          nodeIdMapping.set(node.id, newBlock.id);
        }
      }

      // Update node IDs in state to use backend UUIDs
      if (nodeIdMapping.size > 0) {
        setNodes((nds) =>
          nds.map((n) => {
            const backendId = nodeIdMapping.get(n.id);
            return backendId ? { ...n, id: backendId } : n;
          })
        );
        setEdges((eds) =>
          eds.map((e) => ({
            ...e,
            source: nodeIdMapping.get(e.source) || e.source,
            target: nodeIdMapping.get(e.target) || e.target,
          }))
        );
      }

      // Save all connections (using resolved backend IDs)
      const edgeIdMapping = new Map<string, string>(); // tempEdgeId → backendConnectionId
      for (const edge of edges) {
        const fromBlockId = nodeIdMapping.get(edge.source) || edge.source;
        const toBlockId = nodeIdMapping.get(edge.target) || edge.target;
        const existingConnection = connectionMapRef.current.get(edge.id);
        if (!existingConnection) {
          const newConnection = await createAutomationBlockConnection({
            from_block_id: fromBlockId,
            to_block_id: toBlockId,
          });
          connectionMapRef.current.set(newConnection.id, newConnection);
          edgeIdMapping.set(edge.id, newConnection.id);
        }
      }

      // Update edge IDs to use backend connection UUIDs
      if (edgeIdMapping.size > 0) {
        setEdges((eds) =>
          eds.map((e) => {
            const backendId = edgeIdMapping.get(e.id);
            return backendId ? { ...e, id: backendId } : e;
          })
        );
      }

      alert('Otomasyon başarıyla kaydedildi!');
    } catch (err) {
      console.error('Error saving automation:', err);
      setError('Otomasyon kaydedilirken bir hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  const onConnect = useCallback(
    async (params: Connection) => {
      // Validation: Check if target block already has an incoming connection
      const targetNode = nodes.find((n) => n.id === params.target);
      const sourceNode = nodes.find((n) => n.id === params.source);

      if (!targetNode || !sourceNode) return;

      // Check if target already has an incoming edge
      const existingIncomingEdge = edges.find((e) => e.target === params.target);

      if (existingIncomingEdge) {
        setError(
          `"${targetNode.data.label}" bloğu zaten bir girişe sahip. Her blok sadece bir giriş alabilir.`
        );
        return;
      }

      // Validation: Image Generator can only receive input from Style block
      if (targetNode.data.type === 'image-generator' && sourceNode.data.type !== 'style') {
        setError(
          'Image Generator bloğu sadece Style bloğundan girdi alabilir. Doğru sıralama: Input → Style → Image Generator'
        );
        return;
      }

      // Validation: Style block should receive input from Input block
      if (targetNode.data.type === 'style' && sourceNode.data.type !== 'input') {
        setError('Style bloğu sadece Input bloğundan girdi alabilir.');
        return;
      }

      const newEdge = {
        id: `edge-${Date.now()}`,
        source: params.source!,
        target: params.target!,
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges, nodes, edges, setError]
  );

  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      // Handle node deletion
      changes.forEach(async (change) => {
        if (change.type === 'remove') {
          const block = blockMapRef.current.get(change.id);
          if (block) {
            try {
              await deleteAutomationBlock(change.id);
              blockMapRef.current.delete(change.id);
            } catch (err) {
              console.error('Error deleting block:', err);
            }
          }
        }
      });
      onNodesChange(changes);
    },
    [onNodesChange]
  );

  const handleEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      // Handle edge deletion
      changes.forEach(async (change) => {
        if (change.type === 'remove') {
          const connection = connectionMapRef.current.get(change.id);
          if (connection) {
            try {
              await deleteAutomationBlockConnection(change.id);
              connectionMapRef.current.delete(change.id);
            } catch (err) {
              console.error('Error deleting connection:', err);
            }
          }
        }
      });
      onEdgesChange(changes);
    },
    [onEdgesChange]
  );

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      const label = event.dataTransfer.getData('label');
      const description = event.dataTransfer.getData('description');

      if (!type) return;

      // Validation: Image Generator cannot be the first block
      if (type === 'imageGenerator' && nodes.length === 0) {
        setError('Image Generator ilk block olamaz! Önce bir Input block ekleyin.');
        return;
      }

      let position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // Offset position if overlapping with existing nodes
      const NODE_WIDTH = 200;
      const NODE_HEIGHT = 80;
      const isOverlapping = (pos: { x: number; y: number }) =>
        nodes.some(
          (n) =>
            Math.abs(n.position.x - pos.x) < NODE_WIDTH &&
            Math.abs(n.position.y - pos.y) < NODE_HEIGHT
        );

      let offset = 0;
      while (isOverlapping(position)) {
        offset += 20;
        position = { x: position.x + offset, y: position.y + offset };
      }

      const nodeId = `node-${Date.now()}`;
      let newNode: Node;

      // Create node based on type
      switch (type) {
        case 'input':
          newNode = createInputNode(nodeId, position) as Node;
          break;
        case 'style':
          newNode = createStyleNode(nodeId, position) as Node;
          break;
        case 'imageGenerator':
          newNode = createImageGeneratorNode(nodeId, position) as Node;
          break;
        default:
          newNode = {
            id: nodeId,
            type,
            data: { label, type, description } as Record<string, unknown>,
            position,
          };
      }

      setNodes((nds) => [...nds, newNode]);
    },
    [screenToFlowPosition, setNodes, nodes.length, setError]
  );

  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const handleNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const handleConfigUpdate = useCallback(
    (nodeId: string, newConfig: any) => {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  config: newConfig,
                },
              }
            : node
        )
      );
    },
    [setNodes]
  );

  const handleCloseConfigPanel = useCallback(() => {
    setSelectedNode(null);
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <div className="flex-1 h-full relative" ref={reactFlowWrapper}>
      {/* Header */}
      <Box
        sx={{
          position: 'absolute',
          top: 20,
          left: 20,
          right: 20,
          zIndex: 1000,
          display: 'flex',
          gap: 2,
          alignItems: 'center',
        }}
      >
        <IconButton
          onClick={() => router.push('/dashboard/automation')}
          sx={{
            background: '#ffffff',
            border: '1px solid #d2d2d7',
            color: '#1d1d1f',
            '&:hover': { background: '#f5f5f7' },
          }}
        >
          <Icon icon="mdi:arrow-left" width={24} height={24} />
        </IconButton>

        <Box sx={{ flex: 1 }} />

        <Button
          variant="outlined"
          onClick={() => router.push(`/dashboard/automation/${automation?.id}/executions`)}
          startIcon={<Icon icon="mdi:history" width={20} height={20} />}
          sx={{
            borderColor: '#d2d2d7',
            color: '#1d1d1f',
            background: '#ffffff',
            '&:hover': { borderColor: '#1d1d1f', background: '#f5f5f7' },
          }}
        >
          Sonuçlar
        </Button>

        <Button
          variant="contained"
          onClick={handleExecute}
          disabled={executing}
          startIcon={executing ? <CircularProgress size={16} /> : <Icon icon="mdi:play" width={20} height={20} />}
          sx={{
            background: '#34c759',
            color: '#ffffff',
            '&:hover': { background: '#28a745' },
          }}
        >
          {executing ? 'Çalıştırılıyor...' : 'Çalıştır'}
        </Button>

        <Button
          variant="contained"
          onClick={handleSave}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} /> : <Icon icon="mdi:content-save" width={20} height={20} />}
          sx={{
            background: '#0071e3',
            color: '#ffffff',
            '&:hover': { background: '#0058b0' },
          }}
        >
          {saving ? 'Kaydediliyor...' : 'Kaydet'}
        </Button>
      </Box>

      {/* Error Alert */}
      {error && (
        <Box sx={{ position: 'absolute', top: 100, left: 20, right: 20, zIndex: 1000 }}>
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </Box>
      )}

      <ReactFlow
        colorMode='light'
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypesConfig}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        onDrop={onDrop}
        onDragOver={onDragOver}
        elevateNodesOnSelect={false}
        nodesDraggable={true}
        snapToGrid={true}
        snapGrid={[20, 20]}
        deleteKeyCode="Delete"
        fitView
        defaultEdgeOptions={{
          style: {
            stroke: '#1d1d1f',
            strokeWidth: 1.5,
          },
        }}
      >
        <Controls />
        <MiniMap
          nodeColor={() => '#d2d2d7'}
          maskColor="rgba(245, 245, 247, 0.8)"
        />
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#d2d2d7" />
      </ReactFlow>

      {/* Block Config Panel */}
      <BlockConfigPanel
        selectedNode={selectedNode}
        onClose={handleCloseConfigPanel}
        onUpdate={handleConfigUpdate}
      />
    </div>
  );
}

export default function Canvas() {
  return (
    <ReactFlowProvider>
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#f5f5f7' }}>
        <Sidebar />
        <FlowCanvas />
      </div>
    </ReactFlowProvider>
  );
}
