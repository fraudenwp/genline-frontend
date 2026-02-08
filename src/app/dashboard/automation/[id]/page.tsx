'use client';

import { useParams } from 'next/navigation';
import { AuthGuard } from "src/auth/guard";
import Canvas from "src/sections/automation/canvas";
import { Box, Typography, CircularProgress } from '@mui/material';

export default function AutomationDetailPage() {
  const params = useParams();
  const automationId = params.id as string;

  // Check if this is a new automation
  const isNew = automationId === 'new';

  if (!automationId) {
    return (
      <AuthGuard>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
          <CircularProgress />
        </Box>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <Box sx={{ width: '100%', height: '100vh' }}>
        {/* Header with automation info can be added here */}
        {isNew && (
          <Box sx={{
            position: 'absolute',
            top: 20,
            left: 20,
            zIndex: 1000,
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(10px)',
            p: 2,
            borderRadius: 2,
          }}>
            <Typography variant="h6" sx={{ color: 'white' }}>
              Yeni Otomasyon
            </Typography>
          </Box>
        )}
        <Canvas />
      </Box>
    </AuthGuard>
  );
}
