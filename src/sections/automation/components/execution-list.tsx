'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  Card,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  Collapse,
} from '@mui/material';
import { Icon } from '@iconify/react';
import { fetchAutomationExecutions, fetchBlockExecutions } from '../../../actions/automation';
import type { AutomationExecution, AutomationBlockExecution } from '../../../types/automation';

interface ExecutionListProps {
  automationId: string;
  automationName?: string;
}

const STATUS_CONFIG = {
  running: { color: 'warning' as const, icon: 'mdi:loading', label: 'Çalışıyor' },
  completed: { color: 'success' as const, icon: 'mdi:check-circle', label: 'Tamamlandı' },
  failed: { color: 'error' as const, icon: 'mdi:close-circle', label: 'Başarısız' },
};

const BLOCK_TYPE_LABELS: Record<string, string> = {
  input: 'Input',
  style: 'Style',
  'image-generator': 'Image Generator',
};

function BlockExecutionCard({ blockExecution }: { blockExecution: AutomationBlockExecution }) {
  const status = STATUS_CONFIG[blockExecution.status] || STATUS_CONFIG.failed;
  const outputData = blockExecution.output_data;
  const imageUrl = outputData?.data?.url;

  return (
    <Box
      sx={{
        p: 2,
        background: '#f5f5f7',
        border: '1px solid #d2d2d7',
        mb: 1,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="body2" sx={{ color: '#1d1d1f', fontWeight: 500 }}>
          {BLOCK_TYPE_LABELS[outputData?.output_type === 'image_url' ? 'image-generator' : outputData?.output_type === 'styled_prompt' ? 'style' : 'input'] || 'Block'}
        </Typography>
        <Chip
          size="small"
          label={status.label}
          color={status.color}
          icon={<Icon icon={status.icon} width={14} />}
        />
      </Box>

      {blockExecution.error_message && (
        <Typography variant="caption" sx={{ color: 'error.main' }}>
          {blockExecution.error_message}
        </Typography>
      )}

      {imageUrl && (
        <Box sx={{ mt: 1 }}>
          <img
            src={imageUrl}
            alt="Generated"
            style={{
              width: '100%',
              maxWidth: 400,
              borderRadius: 8,
              display: 'block',
            }}
          />
          <Typography variant="caption" sx={{ color: '#6e6e73', mt: 0.5, display: 'block' }}>
            {outputData?.data?.prompt}
          </Typography>
        </Box>
      )}

      {outputData?.output_type === 'styled_prompt' && (
        <Typography variant="caption" sx={{ color: '#6e6e73' }}>
          {outputData?.data?.text}
        </Typography>
      )}
    </Box>
  );
}

function ExecutionCard({ execution }: { execution: AutomationExecution }) {
  const [expanded, setExpanded] = useState(false);
  const [blockExecutions, setBlockExecutions] = useState<AutomationBlockExecution[]>([]);
  const [loading, setLoading] = useState(false);

  const status = STATUS_CONFIG[execution.status] || STATUS_CONFIG.failed;

  const duration =
    execution.completed_at && execution.started_at
      ? Math.round(
          (new Date(execution.completed_at).getTime() - new Date(execution.started_at).getTime()) /
            1000
        )
      : null;

  const handleExpand = async () => {
    if (!expanded && blockExecutions.length === 0) {
      setLoading(true);
      try {
        const data = await fetchBlockExecutions(execution.id);
        setBlockExecutions(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    setExpanded((prev) => !prev);
  };

  return (
    <Card
      sx={{
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(59, 130, 246, 0.05) 100%)',
        border: '1px solid rgba(139, 92, 246, 0.2)',
        mb: 2,
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': { borderColor: 'rgba(139, 92, 246, 0.4)' },
      }}
      onClick={handleExpand}
    >
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              size="small"
              label={status.label}
              color={status.color}
              icon={<Icon icon={status.icon} width={14} />}
            />
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>
              {new Date(execution.started_at).toLocaleString('tr-TR')}
            </Typography>
            {duration !== null && (
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                ({duration}s)
              </Typography>
            )}
          </Box>
          <Icon
            icon={expanded ? 'mdi:chevron-up' : 'mdi:chevron-down'}
            width={20}
            color="rgba(255,255,255,0.5)"
          />
        </Box>

        {execution.error_message && (
          <Typography variant="caption" sx={{ color: 'error.main', mt: 1, display: 'block' }}>
            {execution.error_message}
          </Typography>
        )}
      </Box>

      <Collapse in={expanded}>
        <Box sx={{ px: 2, pb: 2, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <Box sx={{ mt: 2 }}>
              {blockExecutions.map((be) => (
                <BlockExecutionCard key={be.id} blockExecution={be} />
              ))}
              {blockExecutions.length === 0 && (
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                  Block execution verisi bulunamadı
                </Typography>
              )}
            </Box>
          )}
        </Box>
      </Collapse>
    </Card>
  );
}

export default function ExecutionList({ automationId, automationName }: ExecutionListProps) {
  const router = useRouter();
  const [executions, setExecutions] = useState<AutomationExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadExecutions = useCallback(async () => {
    try {
      const data = await fetchAutomationExecutions(automationId);
      setExecutions(data);
    } catch (e) {
      setError('Execution verileri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  }, [automationId]);

  useEffect(() => {
    loadExecutions();
  }, [loadExecutions]);

  // Auto-refresh if any execution is running
  useEffect(() => {
    const hasRunning = executions.some((e) => e.status === 'running');
    if (!hasRunning) return;

    const interval = setInterval(loadExecutions, 3000);
    return () => clearInterval(interval);
  }, [executions, loadExecutions]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 50%, #0a0a1a 100%)',
        p: 3,
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <IconButton
          onClick={() => router.push(`/dashboard/automation/${automationId}`)}
          sx={{
            background: 'rgba(0,0,0,0.5)',
            color: 'white',
            '&:hover': { background: 'rgba(0,0,0,0.7)' },
          }}
        >
          <Icon icon="mdi:arrow-left" width={24} />
        </IconButton>
        <Box>
          <Typography variant="h5" sx={{ color: 'white', fontWeight: 700 }}>
            Çalıştırma Sonuçları
          </Typography>
          {automationName && (
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              {automationName}
            </Typography>
          )}
        </Box>
        <Box sx={{ flex: 1 }} />
        <IconButton
          onClick={loadExecutions}
          sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: 'white' } }}
        >
          <Icon icon="mdi:refresh" width={20} />
        </IconButton>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : executions.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Icon icon="mdi:history" width={64} color="rgba(255,255,255,0.2)" />
          <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.4)', mt: 2 }}>
            Henüz çalıştırma yok
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.3)' }}>
            Canvas'ta "Çalıştır" butonuna basarak başlat
          </Typography>
        </Box>
      ) : (
        <Box>
          {executions.map((execution) => (
            <ExecutionCard key={execution.id} execution={execution} />
          ))}
        </Box>
      )}
    </Box>
  );
}
