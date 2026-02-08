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
  EdgeTypes,
  NodeChange,
  EdgeChange,
  EdgeProps,
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { toast } from 'sonner';
import { Icon } from '@iconify/react';
import { Box, Button, CircularProgress, Alert, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Typography } from '@mui/material';
import { BackgroundRemoveBlock, createBackgroundRemoveNode, ImageGeneratorBlock, createImageGeneratorNode, defaultImageGeneratorConfig, InputBlock, createInputNode, defaultInputConfig, PromptEnhancerBlock, createPromptEnhancerNode, StyleBlock, createStyleNode, defaultStyleConfig, VideoGeneratorBlock, createVideoGeneratorNode } from './components/blocks';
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

// Custom deletable edge with hover × button
function DeletableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
}: EdgeProps) {
  const { setEdges } = useReactFlow();
  const [edgePath, labelX, labelY] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition });

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        <div
          className="nodrag nopan"
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
        >
          <button
            onClick={() => setEdges((eds) => eds.filter((e) => e.id !== id))}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.color = '#ff3b30'; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = '0.4'; e.currentTarget.style.color = '#6e6e73'; }}
            style={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              border: '1px solid #d2d2d7',
              background: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              color: '#6e6e73',
              padding: 0,
              opacity: 0.4,
              transition: 'opacity 0.15s, color 0.15s',
            }}
          >
            ×
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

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

const BgRemoveIcon = ({ className }: { className?: string }) => (
  <Icon icon="mdi:image-off" className={className} width={20} height={20} />
);

const PromptEnhancerIcon = ({ className }: { className?: string }) => (
  <Icon icon="mdi:magic-staff" className={className} width={20} height={20} />
);

const VideoIcon = ({ className }: { className?: string }) => (
  <Icon icon="mdi:video-outline" className={className} width={20} height={20} />
);

const blockTypes = [
  {
    type: 'input',
    label: 'Input',
    color: 'bg-gray-500',
    icon: InputIcon,
    description: 'Prompt & metin girişi',
    comingSoon: false,
  },
  {
    type: 'promptEnhancer',
    label: 'Prompt Enhancer',
    color: 'bg-pink-500',
    icon: PromptEnhancerIcon,
    description: 'GPT-5 ile prompt zenginleştir',
    comingSoon: false,
  },
  {
    type: 'style',
    label: 'Style',
    color: 'bg-blue-500',
    icon: StyleIcon,
    description: 'Stil, boyut & atmosfer',
    comingSoon: false,
  },
  {
    type: 'imageGenerator',
    label: 'Image Generator',
    color: 'bg-purple-500',
    icon: ImageIcon,
    description: 'Metinden AI görsel üret',
    comingSoon: false,
  },
  {
    type: 'backgroundRemove',
    label: 'Background Remove',
    color: 'bg-orange-500',
    icon: BgRemoveIcon,
    description: 'Görselin arka planını kaldır',
    comingSoon: false,
  },
  {
    type: 'videoGenerator',
    label: 'Video Generator',
    color: 'bg-red-500',
    icon: VideoIcon,
    description: 'Kling / Veo ile video üret',
    comingSoon: false,
  },
  {
    type: 'audioGenerator',
    label: 'Audio Generator',
    color: 'bg-teal-500',
    icon: () => <Icon icon="mdi:music-note" width={20} height={20} />,
    description: 'Metinden müzik & ses üret',
    comingSoon: true,
  },
  {
    type: 'imageUpscaler',
    label: 'Image Upscaler',
    color: 'bg-indigo-500',
    icon: () => <Icon icon="mdi:arrow-expand-all" width={20} height={20} />,
    description: 'Görseli yükselt & iyileştir',
    comingSoon: true,
  },
  {
    type: 'faceSwap',
    label: 'Face Swap',
    color: 'bg-pink-600',
    icon: () => <Icon icon="mdi:face-recognition" width={20} height={20} />,
    description: 'Görselde yüz değiştir',
    comingSoon: true,
  },
  {
    type: 'textToSpeech',
    label: 'Text to Speech',
    color: 'bg-cyan-500',
    icon: () => <Icon icon="mdi:microphone" width={20} height={20} />,
    description: 'Metinden ses oluştur',
    comingSoon: true,
  },
  {
    type: 'imageEditor',
    label: 'Image Editor',
    color: 'bg-yellow-600',
    icon: () => <Icon icon="mdi:palette-outline" width={20} height={20} />,
    description: 'Görseli düzenle & efekt ekle',
    comingSoon: true,
  },
  {
    type: 'objectRemove',
    label: 'Object Remove',
    color: 'bg-rose-500',
    icon: () => <Icon icon="mdi:eraser" width={20} height={20} />,
    description: 'Görselden obje sil',
    comingSoon: true,
  },
];

function Sidebar() {
  const onDragStart = (event: DragEvent<HTMLDivElement>, nodeType: string, label: string, description: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('label', label);
    event.dataTransfer.setData('description', description);
    event.dataTransfer.effectAllowed = 'move';
  };

  const activeBlocks = blockTypes.filter(b => !b.comingSoon);
  const comingSoonBlocks = blockTypes.filter(b => b.comingSoon);

  return (
    <aside style={{ width: 200, background: '#ffffff', borderRight: '1px solid #d2d2d7', padding: 16, display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto' }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#6e6e73', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>Bloklar</div>
      {activeBlocks.map((block) => {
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

      {comingSoonBlocks.length > 0 && (
        <>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#6e6e73', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 12, marginBottom: 4 }}>Yakında</div>
          {comingSoonBlocks.map((block) => {
            const IconComponent = block.icon;
            return (
              <div
                key={block.type}
                style={{
                  padding: '10px 12px',
                  cursor: 'not-allowed',
                  border: '1px solid #e5e5ea',
                  background: '#fafafa',
                  opacity: 0.6,
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2, justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <IconComponent />
                    <div style={{ fontWeight: 500, fontSize: 13, color: '#86868b' }}>{block.label}</div>
                  </div>
                  <Icon icon="mdi:lock-outline" width={14} height={14} style={{ color: '#86868b' }} />
                </div>
                <div style={{ fontSize: 11, color: '#86868b' }}>{block.description}</div>
              </div>
            );
          })}
        </>
      )}
    </aside>
  );
}

// Force-directed layout to prevent node overlaps
function applyForceLayout(nodes: Node[], edges: Edge[]): Node[] {
  const nodeWidth = 280;
  const nodeHeight = 96;
  const padding = 50;

  // Create a copy of nodes to modify
  const layoutedNodes = nodes.map(node => ({ ...node, position: { ...node.position } }));

  // If all nodes are at (0,0), use hierarchical layout
  const allAtOrigin = layoutedNodes.every(n => n.position.x === 0 && n.position.y === 0);
  if (allAtOrigin && layoutedNodes.length > 0) {
    // Build graph structure
    const nodeMap = new Map(layoutedNodes.map(n => [n.id, n]));
    const children = new Map<string, Set<string>>();
    const parents = new Map<string, Set<string>>();

    edges.forEach(edge => {
      if (!children.has(edge.source)) children.set(edge.source, new Set());
      if (!parents.has(edge.target)) parents.set(edge.target, new Set());
      children.get(edge.source)!.add(edge.target);
      parents.get(edge.target)!.add(edge.source);
    });

    // Find root nodes (no parents)
    const roots = layoutedNodes.filter(n => !parents.has(n.id) || parents.get(n.id)!.size === 0);

    // Hierarchical layout
    const positioned = new Set<string>();
    const layers: string[][] = [];

    const queue = [...roots.map(n => n.id)];
    while (queue.length > 0) {
      const layerSize = queue.length;
      const layer: string[] = [];

      for (let i = 0; i < layerSize; i++) {
        const nodeId = queue.shift()!;
        if (positioned.has(nodeId)) continue;

        positioned.add(nodeId);
        layer.push(nodeId);

        // Add children to queue
        const nodeChildren = children.get(nodeId);
        if (nodeChildren) {
          nodeChildren.forEach(childId => {
            if (!positioned.has(childId)) {
              queue.push(childId);
            }
          });
        }
      }

      if (layer.length > 0) {
        layers.push(layer);
      }
    }

    // Position nodes in layers
    layers.forEach((layer, layerIndex) => {
      const layerWidth = layer.length * (nodeWidth + padding);
      const startX = -layerWidth / 2 + nodeWidth / 2;

      layer.forEach((nodeId, indexInLayer) => {
        const node = nodeMap.get(nodeId);
        if (node) {
          node.position = {
            x: startX + indexInLayer * (nodeWidth + padding),
            y: layerIndex * (nodeHeight + padding * 2),
          };
        }
      });
    });

    return layoutedNodes;
  }

  // Simple collision detection and resolution for nodes with existing positions
  const iterations = 50;
  const repulsionStrength = 5000;
  const minDistance = Math.sqrt(nodeWidth * nodeWidth + nodeHeight * nodeHeight) + padding;

  for (let iter = 0; iter < iterations; iter++) {
    // Apply repulsion between all node pairs
    for (let i = 0; i < layoutedNodes.length; i++) {
      for (let j = i + 1; j < layoutedNodes.length; j++) {
        const nodeA = layoutedNodes[i];
        const nodeB = layoutedNodes[j];

        const dx = nodeB.position.x - nodeA.position.x;
        const dy = nodeB.position.y - nodeA.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;

        if (distance < minDistance) {
          const force = (minDistance - distance) / distance;
          const fx = (dx / distance) * force * repulsionStrength * 0.001;
          const fy = (dy / distance) * force * repulsionStrength * 0.001;

          nodeA.position.x -= fx;
          nodeA.position.y -= fy;
          nodeB.position.x += fx;
          nodeB.position.y += fy;
        }
      }
    }
  }

  return layoutedNodes;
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
  const [executeDialogOpen, setExecuteDialogOpen] = useState(false);
  const [runtimePrompt, setRuntimePrompt] = useState('');
  const [webhookDialogOpen, setWebhookDialogOpen] = useState(false);

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  const blockMapRef = useRef<Map<string, AutomationBlock>>(new Map());
  const connectionMapRef = useRef<Map<string, AutomationBlockConnection>>(new Map());

  // Register custom node types
  const edgeTypesConfig: EdgeTypes = useMemo(() => ({ deletable: DeletableEdge }), []);

  const nodeTypesConfig: NodeTypes = useMemo(
    () => ({
      backgroundRemove: BackgroundRemoveBlock,
      inputBlock: InputBlock,
      promptEnhancer: PromptEnhancerBlock,
      style: StyleBlock,
      videoGenerator: VideoGeneratorBlock,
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
          const nodeType = block.type === 'image-generator' ? 'imageGenerator' : block.type === 'input' ? 'inputBlock' : block.type === 'background-remove' ? 'backgroundRemove' : block.type === 'prompt-enhancer' ? 'promptEnhancer' : block.type === 'video-generator' ? 'videoGenerator' : block.type;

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
          } else if (block.type === 'prompt-enhancer') {
            mergedConfig = actualConfig;
            defaultLabel = 'Prompt Enhancer';
            defaultDescription = 'Prompt güzelleştirici';
          } else if (block.type === 'video-generator') {
            mergedConfig = actualConfig;
            defaultLabel = 'Video Generator';
            defaultDescription = 'AI video oluşturucu';
          } else if (block.type === 'background-remove') {
            mergedConfig = actualConfig;
            defaultLabel = 'Background Remove';
            defaultDescription = 'Arka plan kaldırıcı';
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

        // Load connections
        const connections = await fetchAutomationBlockConnections(automationId);
        connections.forEach(conn => connectionMapRef.current.set(conn.id, conn));

        // Convert connections to edges
        const loadedEdges: Edge[] = connections.map(conn => ({
          id: conn.id,
          source: conn.from_block_id,
          target: conn.to_block_id,
        }));

        // Apply force layout to prevent overlaps
        const layoutedNodes = applyForceLayout(loadedNodes, loadedEdges);
        setNodes(layoutedNodes);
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
  const handleExecute = () => {
    if (!automation) return;
    setRuntimePrompt('');
    setExecuteDialogOpen(true);
  };

  const handleExecuteConfirm = async () => {
    if (!automation) return;
    setExecuteDialogOpen(false);

    try {
      setExecuting(true);
      setError(null);

      await executeAutomation(automation.id, undefined, { prompt: runtimePrompt });

      toast.success('Otomasyon başarıyla çalıştırıldı! Arka planda işleniyor...');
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

      toast.success('Otomasyon başarıyla kaydedildi!');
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

      // Validation: Check valid source types for each target block type
      const VALID_CONNECTIONS: Record<string, string[]> = {
        'prompt-enhancer': ['input', 'style'],
        'style': ['input', 'prompt-enhancer'],
        'image-generator': ['style', 'prompt-enhancer', 'input'],
        'background-remove': ['image-generator', 'background-remove'],
        'video-generator': ['input', 'prompt-enhancer', 'style', 'image-generator', 'background-remove'],
      };

      const TYPE_LABELS: Record<string, string> = {
        'input': 'Input',
        'prompt-enhancer': 'Prompt Enhancer',
        'style': 'Style',
        'image-generator': 'Image Generator',
        'background-remove': 'Background Remove',
        'video-generator': 'Video Generator',
      };

      const targetType = targetNode.data.type as string;
      const sourceType = sourceNode.data.type as string;
      const validSources = VALID_CONNECTIONS[targetType];

      if (validSources && !validSources.includes(sourceType)) {
        const allowed = validSources.map((t) => TYPE_LABELS[t] || t).join(', ');
        setError(`"${TYPE_LABELS[targetType] || targetType}" sadece şu bloklardan girdi alabilir: ${allowed}`);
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
      // Handle node changes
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
        } else if (change.type === 'position' && change.position && change.dragging === false) {
          // Save position when dragging ends
          const block = blockMapRef.current.get(change.id);
          if (block) {
            try {
              const updatedConfig = {
                ...block.config,
                position: change.position,
              };
              await updateAutomationBlock(change.id, {
                type: block.type,
                config: updatedConfig,
              });
              blockMapRef.current.set(change.id, { ...block, config: updatedConfig });
            } catch (err) {
              console.error('Error saving block position:', err);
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
    async (event: DragEvent<HTMLDivElement>) => {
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
        case 'backgroundRemove':
          newNode = createBackgroundRemoveNode(nodeId, position) as Node;
          break;
        case 'promptEnhancer':
          newNode = createPromptEnhancerNode(nodeId, position) as Node;
          break;
        case 'videoGenerator':
          newNode = createVideoGeneratorNode(nodeId, position) as Node;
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

      // Save block to backend immediately
      if (automation) {
        try {
          const blockData = {
            type: newNode.data.type as string,
            config: {
              ...(typeof newNode.data.config === 'object' ? newNode.data.config : {}),
              position: newNode.position,
              label: newNode.data.label,
            },
            automation_id: automation.id,
          };

          const createdBlock = await createAutomationBlock(blockData);
          blockMapRef.current.set(createdBlock.id, createdBlock);

          // Update node ID to use backend UUID
          setNodes((nds) =>
            nds.map((n) => (n.id === nodeId ? { ...n, id: createdBlock.id } : n))
          );
        } catch (err) {
          console.error('Error creating block:', err);
          setError('Block oluşturulurken bir hata oluştu');
        }
      }
    },
    [screenToFlowPosition, setNodes, nodes.length, setError, automation]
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
          onClick={() => setWebhookDialogOpen(true)}
          startIcon={<Icon icon="mdi:webhook" width={20} height={20} />}
          sx={{
            borderColor: '#d2d2d7',
            color: '#1d1d1f',
            background: '#ffffff',
            '&:hover': { borderColor: '#1d1d1f', background: '#f5f5f7' },
          }}
        >
          Webhook
        </Button>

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
        edgeTypes={edgeTypesConfig}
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
          type: 'deletable',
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
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#878787" />
      </ReactFlow>

      {/* Block Config Panel */}
      <BlockConfigPanel
        selectedNode={selectedNode}
        onClose={handleCloseConfigPanel}
        onUpdate={handleConfigUpdate}
      />

      {/* Execute Dialog */}
      <Dialog
        open={executeDialogOpen}
        onClose={() => setExecuteDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { background: '#ffffff', border: '1px solid #d2d2d7' } }}
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Otomasyonu Çalıştır</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            label="Prompt"
            placeholder="Oluşturulacak görselin açıklamasını girin..."
            value={runtimePrompt}
            onChange={(e) => setRuntimePrompt(e.target.value)}
            multiline
            rows={4}
            fullWidth
            variant="outlined"
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setExecuteDialogOpen(false)} sx={{ color: '#1d1d1f' }}>
            İptal
          </Button>
          <Button
            variant="contained"
            onClick={handleExecuteConfirm}
            disabled={!runtimePrompt.trim()}
            sx={{ background: '#34c759', '&:hover': { background: '#28a745' } }}
          >
            Çalıştır
          </Button>
        </DialogActions>
      </Dialog>

      {/* Webhook Dialog */}
      <Dialog
        open={webhookDialogOpen}
        onClose={() => setWebhookDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { background: '#ffffff', border: '1px solid #d2d2d7' } }}
      >
        <DialogTitle sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Icon icon="mdi:webhook" width={22} height={22} />
          Webhook
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: '#6e6e73', mb: 2 }}>
            Bu URL&apos;ye POST isteği göndererek otomasyonu dışarıdan tetikleyebilirsin. Secret token&apos;ı gizli tut.
          </Typography>

          <Typography variant="caption" sx={{ fontWeight: 600, color: '#1d1d1f', display: 'block', mb: 0.5 }}>
            Webhook URL
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <TextField
              value={`${process.env.NEXT_PUBLIC_SERVER_URL || ''}/automation/${automation?.id}/webhook`}
              fullWidth
              size="small"
              variant="outlined"
              slotProps={{ input: { readOnly: true, style: { fontFamily: 'monospace', fontSize: 12 } } }}
            />
            <IconButton
              size="small"
              onClick={() => {
                navigator.clipboard.writeText(`${process.env.NEXT_PUBLIC_SERVER_URL || ''}/automation/${automation?.id}/webhook`);
                toast.success('URL kopyalandı');
              }}
              sx={{ border: '1px solid #d2d2d7', borderRadius: 1 }}
            >
              <Icon icon="mdi:content-copy" width={18} height={18} />
            </IconButton>
          </Box>

          <Typography variant="caption" sx={{ fontWeight: 600, color: '#1d1d1f', display: 'block', mb: 0.5 }}>
            Secret Token
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <TextField
              value={automation?.webhook_secret || ''}
              fullWidth
              size="small"
              variant="outlined"
              slotProps={{ input: { readOnly: true, style: { fontFamily: 'monospace', fontSize: 12 } } }}
            />
            <IconButton
              size="small"
              onClick={() => {
                navigator.clipboard.writeText(automation?.webhook_secret || '');
                toast.success('Secret kopyalandı');
              }}
              sx={{ border: '1px solid #d2d2d7', borderRadius: 1 }}
            >
              <Icon icon="mdi:content-copy" width={18} height={18} />
            </IconButton>
          </Box>

          <Typography variant="caption" sx={{ fontWeight: 600, color: '#1d1d1f', display: 'block', mb: 0.5 }}>
            İstek Formatı
          </Typography>
          <Box sx={{ background: '#1d1d1f', borderRadius: 1, p: 1.5, mb: 2 }}>
            <Typography variant="caption" sx={{ fontFamily: 'monospace', color: '#f5f5f7', whiteSpace: 'pre' }}>
              {`POST /automation/{id}/webhook\nAuthorization: Bearer <secret_token>\nContent-Type: application/json\n\n{\n  "prompt": "Güneşli bir günde deniz kenarında yürüyen kedi"\n}`}
            </Typography>
          </Box>

          <Typography variant="caption" sx={{ fontWeight: 600, color: '#1d1d1f', display: 'block', mb: 0.5 }}>
            cURL Örneği
          </Typography>
          <Box sx={{ background: '#1d1d1f', borderRadius: 1, p: 1.5 }}>
            <Typography variant="caption" sx={{ fontFamily: 'monospace', color: '#f5f5f7', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
              {`curl -X POST "${process.env.NEXT_PUBLIC_SERVER_URL || ''}/automation/${automation?.id}/webhook" \\\n  -H "Authorization: Bearer ${automation?.webhook_secret || '<secret_token>'}" \\\n  -H "Content-Type: application/json" \\\n  -d '{"prompt": "your prompt here"}'`}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setWebhookDialogOpen(false)} sx={{ color: '#1d1d1f' }}>
            Kapat
          </Button>
        </DialogActions>
      </Dialog>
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
