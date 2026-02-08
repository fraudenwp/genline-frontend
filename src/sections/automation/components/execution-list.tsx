'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Typography, CircularProgress, IconButton } from '@mui/material';
import { Icon } from '@iconify/react';
import { fetchAutomationExecutions, fetchBlockExecutions } from '../../../actions/automation';
import type { AutomationExecution, AutomationBlockExecution } from '../../../types/automation';

const PAGE_SIZE = 10;

const STATUS_CONFIG = {
  running: { color: '#ff9500', label: 'Çalışıyor' },
  completed: { color: '#34c759', label: 'Tamamlandı' },
  failed: { color: '#ff3b30', label: 'Başarısız' },
};

function toUtc(dateStr: string): Date {
  // Backend returns timestamps without 'Z'; append it so JS parses as UTC
  return new Date(dateStr.endsWith('Z') ? dateStr : `${dateStr}Z`);
}

function relativeTime(dateStr: string): string {
  const diffSec = Math.floor((Date.now() - toUtc(dateStr).getTime()) / 1000);
  if (diffSec < 60) return `${diffSec}s önce`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}dk önce`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}sa önce`;
  return `${Math.floor(diffHour / 24)}g önce`;
}

function blockLabel(be: AutomationBlockExecution): string {
  // For successful blocks, infer from output_data
  const outType = be.output_data?.output_type;
  if (outType === 'video_url') return 'Video Generator';
  if (outType === 'image_url') {
    // Both Image Generator and Background Remove output image_url;
    // distinguish by checking what they received as input
    return be.input_data?.output_type === 'image_url' ? 'Background Remove' : 'Image Generator';
  }
  if (outType === 'styled_prompt') return 'Style';
  if (outType === 'text') {
    // Both Input and Prompt Enhancer output text;
    // Prompt Enhancer stores original_text in output_data
    return be.output_data?.data?.original_text !== undefined ? 'Prompt Enhancer' : 'Input';
  }

  // For failed blocks output_data is null — infer from input_data instead
  const inType = be.input_data?.output_type;
  if (inType === 'image_url') return 'Background Remove';
  if (inType === 'styled_prompt') return 'Image Generator';
  if (inType === 'text') {
    // Both Style and Prompt Enhancer receive text;
    // if input has original_text it came from Prompt Enhancer → this block is Style
    // otherwise ambiguous, default to Style
    return 'Style';
  }

  return 'Input';
}

function ExecutionDetail({ execution }: { execution: AutomationExecution }) {
  const [blocks, setBlocks] = useState<AutomationBlockExecution[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchBlockExecutions(execution.id)
      .then(setBlocks)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [execution.id]);

  const s = STATUS_CONFIG[execution.status] || STATUS_CONFIG.failed;
  const dur =
    execution.completed_at
      ? Math.round(
          (toUtc(execution.completed_at).getTime() - toUtc(execution.started_at).getTime()) /
            1000
        )
      : null;

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Detail header */}
      <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #e8e8ed', flexShrink: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{ width: 10, height: 10, borderRadius: '50%', background: s.color, flexShrink: 0 }}
          />
          <Box>
            <Typography variant="body1" sx={{ fontWeight: 600, color: '#1d1d1f', lineHeight: 1.3 }}>
              {s.label}
            </Typography>
            <Typography variant="caption" sx={{ color: '#6e6e73' }}>
              {toUtc(execution.started_at).toLocaleString('tr-TR', { timeZone: 'UTC' })}
              {dur !== null ? ` · ${dur}s` : ''}
            </Typography>
          </Box>
        </Box>
        {execution.error_message && (
          <Typography variant="caption" sx={{ color: '#ff3b30', mt: 1, display: 'block' }}>
            {execution.error_message}
          </Typography>
        )}
      </Box>

      {/* Block execution timeline */}
      <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2.5 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress size={24} />
          </Box>
        ) : blocks.length === 0 ? (
          <Typography variant="body2" sx={{ color: '#8e8e93', textAlign: 'center', py: 4 }}>
            Block verisi bulunamadı
          </Typography>
        ) : (
          blocks.map((be, idx) => {
            const bs = STATUS_CONFIG[be.status] || STATUS_CONFIG.failed;
            const isLast = idx === blocks.length - 1;
            const imageUrl = be.output_data?.output_type === 'image_url' ? be.output_data?.data?.url : undefined;
            const videoUrl = be.output_data?.output_type === 'video_url' ? be.output_data?.data?.url : undefined;

            return (
              <Box key={be.id} sx={{ display: 'flex', gap: 2 }}>
                {/* Timeline indicator */}
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    width: 20,
                    flexShrink: 0,
                    pt: 0.5,
                  }}
                >
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: bs.color,
                      flexShrink: 0,
                    }}
                  />
                  {!isLast && (
                    <Box sx={{ width: 2, flex: 1, background: '#e8e8ed', minHeight: 24 }} />
                  )}
                </Box>

                {/* Block content */}
                <Box sx={{ flex: 1, pb: isLast ? 0 : 2.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#1d1d1f' }}>
                      {blockLabel(be)}
                    </Typography>
                    <Typography variant="caption" sx={{ color: bs.color }}>
                      {bs.label}
                    </Typography>
                  </Box>

                  {be.error_message && (
                    <Typography
                      variant="caption"
                      sx={{ color: '#ff3b30', display: 'block', mt: 0.5 }}
                    >
                      {be.error_message}
                    </Typography>
                  )}

                  {imageUrl ? (
                    <Box sx={{ mt: 1.5 }}>
                      <img
                        src={imageUrl}
                        alt="Generated"
                        style={{ width: '100%', maxWidth: 480, borderRadius: 8, display: 'block' }}
                      />
                      {be.output_data?.data?.prompt && (
                        <Typography variant="caption" sx={{ color: '#6e6e73', mt: 0.5, display: 'block' }}>
                          {be.output_data.data.prompt}
                        </Typography>
                      )}
                    </Box>
                  ) : videoUrl ? (
                    <Box sx={{ mt: 1.5 }}>
                      <video
                        src={videoUrl}
                        controls
                        style={{ width: '100%', maxWidth: 480, borderRadius: 8, display: 'block' }}
                      />
                      {be.output_data?.data?.prompt && (
                        <Typography variant="caption" sx={{ color: '#6e6e73', mt: 0.5, display: 'block' }}>
                          {be.output_data.data.prompt}
                        </Typography>
                      )}
                    </Box>
                  ) : be.output_data?.output_type === 'styled_prompt' ? (
                    <Typography
                      variant="caption"
                      sx={{ color: '#6e6e73', display: 'block', mt: 0.5 }}
                    >
                      {be.output_data?.data?.text}
                    </Typography>
                  ) : null}
                </Box>
              </Box>
            );
          })
        )}
      </Box>
    </Box>
  );
}

interface ExecutionListProps {
  automationId: string;
  automationName?: string;
}

export default function ExecutionList({ automationId, automationName }: ExecutionListProps) {
  const router = useRouter();
  const [executions, setExecutions] = useState<AutomationExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedExecution = executions.find((e) => e.id === selectedId) ?? null;

  const load = useCallback(
    async (p: number, resetSelection: boolean) => {
      try {
        setLoading(true);
        const data = await fetchAutomationExecutions(automationId, p * PAGE_SIZE, PAGE_SIZE + 1);
        const hasMore = data.length > PAGE_SIZE;
        const items = hasMore ? data.slice(0, PAGE_SIZE) : data;
        setExecutions(items);
        setHasNextPage(hasMore);
        if (resetSelection) {
          setSelectedId(items[0]?.id ?? null);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    },
    [automationId]
  );

  useEffect(() => {
    load(0, true);
  }, [load]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    load(newPage, true);
  };

  return (
    <Box
      sx={{
        height: '100vh',
        background: '#f5f5f7',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2.5,
          py: 1.5,
          background: '#ffffff',
          borderBottom: '1px solid #e8e8ed',
          flexShrink: 0,
        }}
      >
        <IconButton
          onClick={() => router.push(`/dashboard/automation/${automationId}`)}
          size="small"
        >
          <Icon icon="mdi:arrow-left" width={20} />
        </IconButton>
        <Box sx={{ flex: 1 }}>
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 600, color: '#1d1d1f', lineHeight: 1.2 }}
          >
            Çalıştırma Geçmişi
          </Typography>
          {automationName && (
            <Typography variant="caption" sx={{ color: '#6e6e73' }}>
              {automationName}
            </Typography>
          )}
        </Box>
        <IconButton onClick={() => load(page, false)} size="small" sx={{ color: '#6e6e73' }}>
          <Icon icon="mdi:refresh" width={18} />
        </IconButton>
      </Box>

      {/* Two-panel layout */}
      <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
        {/* Left panel: execution list */}
        <Box
          sx={{
            width: 260,
            borderRight: '1px solid #e8e8ed',
            background: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress size={20} />
            </Box>
          ) : executions.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8, px: 2 }}>
              <Icon icon="mdi:history" width={36} color="#d2d2d7" />
              <Typography variant="body2" sx={{ color: '#8e8e93', mt: 1 }}>
                Henüz çalıştırma yok
              </Typography>
            </Box>
          ) : (
            <>
              <Box sx={{ flex: 1, overflow: 'auto' }}>
                {executions.map((e) => {
                  const s = STATUS_CONFIG[e.status] || STATUS_CONFIG.failed;
                  const isSelected = e.id === selectedId;
                  const dur = e.completed_at
                    ? Math.round(
                        (toUtc(e.completed_at).getTime() -
                          toUtc(e.started_at).getTime()) /
                          1000
                      )
                    : null;

                  return (
                    <Box
                      key={e.id}
                      onClick={() => setSelectedId(e.id)}
                      sx={{
                        px: 2,
                        py: 1.5,
                        cursor: 'pointer',
                        borderBottom: '1px solid #f0f0f5',
                        borderLeft: `3px solid ${isSelected ? '#0071e3' : 'transparent'}`,
                        background: isSelected ? '#f0f7ff' : 'transparent',
                        transition: 'background 0.1s',
                        '&:hover': { background: isSelected ? '#f0f7ff' : '#f5f5f7' },
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                          sx={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            background: s.color,
                            flexShrink: 0,
                          }}
                        />
                        <Typography
                          variant="caption"
                          sx={{ flex: 1, fontWeight: isSelected ? 600 : 400, color: '#1d1d1f' }}
                        >
                          {relativeTime(e.started_at)}
                        </Typography>
                        {dur !== null && (
                          <Typography variant="caption" sx={{ color: '#8e8e93' }}>
                            {dur}s
                          </Typography>
                        )}
                      </Box>
                      <Typography
                        variant="caption"
                        sx={{ pl: 2, color: s.color, display: 'block' }}
                      >
                        {s.label}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>

              {/* Pagination */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 2,
                  py: 1,
                  borderTop: '1px solid #e8e8ed',
                  flexShrink: 0,
                }}
              >
                <IconButton
                  size="small"
                  disabled={page === 0}
                  onClick={() => handlePageChange(page - 1)}
                >
                  <Icon icon="mdi:chevron-left" width={16} />
                </IconButton>
                <Typography variant="caption" sx={{ color: '#6e6e73' }}>
                  Sayfa {page + 1}
                </Typography>
                <IconButton
                  size="small"
                  disabled={!hasNextPage}
                  onClick={() => handlePageChange(page + 1)}
                >
                  <Icon icon="mdi:chevron-right" width={16} />
                </IconButton>
              </Box>
            </>
          )}
        </Box>

        {/* Right panel: execution detail */}
        <Box sx={{ flex: 1, overflow: 'hidden', background: '#ffffff' }}>
          {selectedExecution ? (
            <ExecutionDetail execution={selectedExecution} />
          ) : !loading ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
              }}
            >
              <Typography variant="body2" sx={{ color: '#8e8e93' }}>
                Detayları görmek için bir çalıştırma seçin
              </Typography>
            </Box>
          ) : null}
        </Box>
      </Box>
    </Box>
  );
}
