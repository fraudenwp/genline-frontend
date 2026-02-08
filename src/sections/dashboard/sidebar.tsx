'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Divider,
  IconButton,
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useAuthContext } from 'src/auth/hooks';
import { signOut } from 'src/auth/context/jwt/action';
import { toast } from 'sonner';

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuthContext();

  const automationMatch = pathname.match(/\/dashboard\/automation\/([^/]+)/);
  const automationId = automationMatch ? automationMatch[1] : null;
  const isNewAutomation = automationId === 'new';

  const isAutomationsActive =
    pathname === '/dashboard/automation' || pathname.startsWith('/dashboard/automation');
  const isGalleryActive = pathname === '/dashboard/gallery';

  return (
    <Box
      sx={{
        width: 240,
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        background: '#ffffff',
        borderRight: '1px solid #d2d2d7',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1200,
      }}
    >
      {/* Brand */}
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          component="img"
          src="/genline-logo-1.png"
          alt="Genline"
          sx={{
            width: 64,
            height: 64,
            objectFit: 'contain',
            scale:2.3,
          }}
        />
        <Typography variant="h4" sx={{ color: '#1d1d1f', fontWeight: 600, fontSize: 18 }}>
          Genline
        </Typography>
      </Box>

      <Divider sx={{ borderColor: '#d2d2d7' }} />

      {/* Navigation */}
      <List sx={{ flex: 1, p: 1.5, pt: 2 }}>
        <ListItemButton
          onClick={() => router.push('/dashboard/automation')}
          sx={{
            mb: 0.5,
            color: isAutomationsActive ? '#0071e3' : '#1d1d1f',
            background: isAutomationsActive ? 'rgba(0, 113, 227, 0.08)' : 'transparent',
            '&:hover': { background: 'rgba(0, 0, 0, 0.04)' },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
            <Icon icon="mdi:robot-outline" width={20} />
          </ListItemIcon>
          <ListItemText
            primary="Otomasyonlar"
            primaryTypographyProps={{ fontSize: 14, fontWeight: isAutomationsActive ? 600 : 400 }}
          />
        </ListItemButton>

        <ListItemButton
          onClick={() => router.push('/dashboard/gallery')}
          sx={{
            mb: 0.5,
            color: isGalleryActive ? '#0071e3' : '#1d1d1f',
            background: isGalleryActive ? 'rgba(0, 113, 227, 0.08)' : 'transparent',
            '&:hover': { background: 'rgba(0, 0, 0, 0.04)' },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
            <Icon icon="mdi:image-multiple-outline" width={20} />
          </ListItemIcon>
          <ListItemText
            primary="Galeri"
            primaryTypographyProps={{ fontSize: 14, fontWeight: isGalleryActive ? 600 : 400 }}
          />
        </ListItemButton>

        {/* Contextual sub-nav when inside a specific automation */}
        {automationId && !isNewAutomation && (
          <Box sx={{ mt: 1.5 }}>
            <Typography
              variant="caption"
              sx={{
                color: '#6e6e73',
                px: 2,
                display: 'block',
                mb: 0.5,
                textTransform: 'uppercase',
                letterSpacing: 0.8,
                fontSize: 10,
                fontWeight: 500,
              }}
            >
              Otomasyon
            </Typography>

            <ListItemButton
              onClick={() => router.push(`/dashboard/automation/${automationId}`)}
              sx={{
                mb: 0.5,
                color:
                  pathname === `/dashboard/automation/${automationId}` ? '#0071e3' : '#1d1d1f',
                background:
                  pathname === `/dashboard/automation/${automationId}`
                    ? 'rgba(0, 113, 227, 0.08)'
                    : 'transparent',
                '&:hover': { background: 'rgba(0, 0, 0, 0.04)' },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                <Icon icon="mdi:sitemap" width={20} />
              </ListItemIcon>
              <ListItemText primary="Canvas" primaryTypographyProps={{ fontSize: 14 }} />
            </ListItemButton>

            <ListItemButton
              onClick={() => router.push(`/dashboard/automation/${automationId}/executions`)}
              sx={{
                color: pathname.includes('/executions') ? '#0071e3' : '#1d1d1f',
                background: pathname.includes('/executions')
                  ? 'rgba(0, 113, 227, 0.08)'
                  : 'transparent',
                '&:hover': { background: 'rgba(0, 0, 0, 0.04)' },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                <Icon icon="mdi:history" width={20} />
              </ListItemIcon>
              <ListItemText primary="Çalıştırmalar" primaryTypographyProps={{ fontSize: 14 }} />
            </ListItemButton>
          </Box>
        )}
      </List>

      {/* User info at bottom */}
      {user && (
        <>
          <Divider sx={{ borderColor: '#d2d2d7' }} />
          <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              sx={{
                width: 28,
                height: 28,
                background: '#1d1d1f',
                fontSize: 12,
              }}
            >
              {user.username?.[0]?.toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1, overflow: 'hidden' }}>
              <Typography
                variant="caption"
                sx={{
                  color: '#1d1d1f',
                  display: 'block',
                  fontWeight: 500,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user.username}
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={() => {
                signOut();
                toast.success('Çıkış yapıldı');
                window.location.reload();
              }}
              sx={{
                color: '#6e6e73',
                '&:hover': { color: '#ff3b30', background: 'rgba(255, 59, 48, 0.08)' },
              }}
            >
              <Icon icon="mdi:logout" width={18} />
            </IconButton>
          </Box>
        </>
      )}
    </Box>
  );
}
