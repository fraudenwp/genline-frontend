'use client';

import { useState, useEffect, useCallback } from 'react';
import { Box, Typography, CircularProgress, IconButton } from '@mui/material';
import { Icon } from '@iconify/react';
import { fetchGallery } from '../../actions/automation';
import type { AutomationBlockExecution } from '../../types/automation';

const PAGE_SIZE = 20;

function GalleryCard({ item }: { item: AutomationBlockExecution }) {
  const url = item.output_data?.data?.url as string;
  const prompt = item.output_data?.data?.prompt as string | undefined;
  const isVideo = item.output_data?.output_type === 'video_url';

  return (
    <Box
      component="a"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      sx={{
        display: 'block',
        background: '#ffffff',
        border: '1px solid #e8e8ed',
        overflow: 'hidden',
        textDecoration: 'none',
        transition: 'transform 0.15s, box-shadow 0.15s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          paddingTop: '100%',
          background: '#f5f5f7',
          overflow: 'hidden',
        }}
      >
        {isVideo ? (
          <video
            src={url}
            controls
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : (
          <img
            src={url}
            alt={prompt || 'Generated image'}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        )}
        <Box
          sx={{
            position: 'absolute',
            bottom: 8,
            right: 8,
            background: 'rgba(0,0,0,0.5)',
            borderRadius: '50%',
            width: 28,
            height: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon icon={isVideo ? 'mdi:video' : 'mdi:download'} width={14} color="#ffffff" />
        </Box>
      </Box>
      {prompt && (
        <Box sx={{ px: 1.5, py: 1 }}>
          <Typography
            variant="caption"
            sx={{
              color: '#6e6e73',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.4,
            }}
          >
            {prompt}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

export default function GalleryView() {
  const [items, setItems] = useState<AutomationBlockExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);

  const load = useCallback(async (p: number) => {
    try {
      setLoading(true);
      const data = await fetchGallery(p * PAGE_SIZE, PAGE_SIZE + 1);
      const hasMore = data.length > PAGE_SIZE;
      setItems(hasMore ? data.slice(0, PAGE_SIZE) : data);
      setHasNextPage(hasMore);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(0);
  }, [load]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    load(newPage);
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#1d1d1f' }}>
            Galeri
          </Typography>
          <Typography variant="body2" sx={{ color: '#6e6e73' }}>
            Oluşturulan görsel ve videolar
          </Typography>
        </Box>
        <IconButton onClick={() => load(page)} size="small" sx={{ color: '#6e6e73' }}>
          <Icon icon="mdi:refresh" width={20} />
        </IconButton>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : items.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 10 }}>
          <Icon icon="mdi:image-multiple-outline" width={64} color="#d2d2d7" />
          <Typography variant="h6" sx={{ color: '#8e8e93', mt: 2 }}>
            Henüz görsel yok
          </Typography>
          <Typography variant="body2" sx={{ color: '#8e8e93' }}>
            Otomasyon çalıştırarak görsel oluşturun
          </Typography>
        </Box>
      ) : (
        <>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 2,
            }}
          >
            {items.map((item) => (
              <GalleryCard key={item.id} item={item} />
            ))}
          </Box>

          {/* Pagination */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              mt: 4,
            }}
          >
            <IconButton
              disabled={page === 0}
              onClick={() => handlePageChange(page - 1)}
              sx={{ color: page === 0 ? '#d2d2d7' : '#1d1d1f' }}
            >
              <Icon icon="mdi:chevron-left" width={20} />
            </IconButton>
            <Typography variant="body2" sx={{ color: '#6e6e73' }}>
              Sayfa {page + 1}
            </Typography>
            <IconButton
              disabled={!hasNextPage}
              onClick={() => handlePageChange(page + 1)}
              sx={{ color: hasNextPage ? '#1d1d1f' : '#d2d2d7' }}
            >
              <Icon icon="mdi:chevron-right" width={20} />
            </IconButton>
          </Box>
        </>
      )}
    </Box>
  );
}
