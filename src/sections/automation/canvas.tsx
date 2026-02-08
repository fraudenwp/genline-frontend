'use client';

import { useCallback, useRef, DragEvent } from 'react';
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
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'input',
    data: { label: 'Başlangıç' },
    position: { x: 250, y: 0 },
  },
  {
    id: '2',
    data: { label: 'İşlem 1' },
    position: { x: 100, y: 100 },
  },
  {
    id: '3',
    data: { label: 'İşlem 2' },
    position: { x: 400, y: 100 },
  },
  {
    id: '4',
    type: 'output',
    data: { label: 'Sonuç' },
    position: { x: 250, y: 200 },
  },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true },
  { id: 'e1-3', source: '1', target: '3', animated: true },
  { id: 'e2-4', source: '2', target: '4' },
  { id: 'e3-4', source: '3', target: '4' },
];

const nodeTypes = [
  { type: 'default', label: 'İşlem', color: 'bg-blue-100' },
  { type: 'input', label: 'Başlangıç', color: 'bg-green-100' },
  { type: 'output', label: 'Sonuç', color: 'bg-red-100' },
];

function Sidebar() {
  const onDragStart = (event: DragEvent<HTMLDivElement>, nodeType: string, label: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('label', label);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-64 bg-gray-900 text-white p-4 border-r border-gray-700">
      <h2 className="text-xl font-bold mb-6">Node Tipleri</h2>
      <div className="space-y-3">
        {nodeTypes.map((node) => (
          <div
            key={node.type}
            className={`${node.color} text-gray-900 p-4 rounded-lg cursor-move hover:shadow-lg transition-shadow border-2 border-gray-400`}
            draggable
            onDragStart={(e) => onDragStart(e, node.type, node.label)}
          >
            <div className="font-semibold">{node.label}</div>
            <div className="text-xs text-gray-600 mt-1">Sürükle ve bırak</div>
          </div>
        ))}
      </div>
      <div className="mt-8 p-3 bg-gray-800 rounded text-sm text-gray-300">
        <p className="font-semibold mb-2">Nasıl Kullanılır:</p>
        <ul className="text-xs space-y-1 list-disc list-inside">
          <li>Node'ları sürükle</li>
          <li>Canvas'a bırak</li>
          <li>Bağlantılar oluştur</li>
        </ul>
      </div>
    </aside>
  );
}

function FlowCanvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const onConnect = useCallback(
    (params: Connection) => {
      console.log('[Backend API] Yeni bağlantı oluşturuldu:', params);
      setEdges((eds) => addEdge(params, eds));
    },
    [setEdges]
  );

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    console.log('[Backend API] Node tıklandı:', {
      id: node.id,
      label: node.data.label,
      position: node.position,
    });
  }, []);

  const onEdgeClick = useCallback((_event: React.MouseEvent, edge: Edge) => {
    console.log('[Backend API] Edge tıklandı:', {
      id: edge.id,
      source: edge.source,
      target: edge.target,
    });
  }, []);

  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      const label = event.dataTransfer.getData('label');

      if (!type) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: `node-${Date.now()}`,
        type,
        data: { label },
        position,
      };

      console.log('[Backend API] Yeni node oluşturuldu:', newNode);
      setNodes((nds) => [...nds, newNode]);
    },
    [screenToFlowPosition, setNodes]
  );

  return (
    <div className="flex-1 h-full" ref={reactFlowWrapper}>
      <ReactFlow
        colorMode='dark'
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onDrop={onDrop}
        onDragOver={onDragOver}
        fitView
      >
        <Controls />
        <MiniMap />
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
      </ReactFlow>
    </div>
  );
}

export default function Home() {
  return (
    <ReactFlowProvider>
      <div className="flex w-screen h-screen">
        <Sidebar />
        <FlowCanvas />
      </div>
    </ReactFlowProvider>
  );
}
