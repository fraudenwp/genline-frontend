'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Button,
  Grid,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { Icon } from '@iconify/react';
import { Automation } from '../../../types/automation';
import { fetchAutomations, deleteAutomation, createAutomation, updateAutomation, executeAutomation } from '../../../actions/automation';

// ========== Automation Card Component ==========

interface AutomationCardProps {
  automation: Automation;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onExecute: (id: string) => void;
}

function AutomationCard({ automation, onEdit, onDelete, onExecute }: AutomationCardProps) {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = (event: React.MouseEvent) => {
    event.stopPropagation();
    handleMenuClose();
    onEdit(automation.id);
  };

  const handleDelete = (event: React.MouseEvent) => {
    event.stopPropagation();
    handleMenuClose();
    onDelete(automation.id);
  };

  const handleExecute = (event: React.MouseEvent) => {
    event.stopPropagation();
    onExecute(automation.id);
  };

  const handleCardClick = () => {
    router.push(`/dashboard/automation/${automation.id}`);
  };

  return (
    <Card
      sx={{
        height: '100%',
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
        border: '1px solid rgba(139, 92, 246, 0.3)',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 8px 24px rgba(139, 92, 246, 0.3)',
          border: '1px solid rgba(139, 92, 246, 0.6)',
        },
      }}
    >
      <CardActionArea onClick={handleCardClick} sx={{ height: '100%' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Icon icon="mdi:robot" width={24} height={24} color="#8b5cf6" />
              <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
                {automation.name}
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={handleMenuOpen}
              sx={{ color: 'rgba(255,255,255,0.7)' }}
            >
              <Icon icon="mdi:dots-vertical" width={20} height={20} />
            </IconButton>
          </Box>

          {automation.description && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {automation.description}
            </Typography>
          )}

          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Oluşturulma
              </Typography>
              <Typography variant="body2">
                {new Date(automation.created_at).toLocaleDateString('tr-TR')}
              </Typography>
            </Box>
            {automation.updated_at && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Son Güncelleme
                </Typography>
                <Typography variant="body2">
                  {new Date(automation.updated_at).toLocaleDateString('tr-TR')}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Execute Button */}
          <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid rgba(139, 92, 246, 0.2)' }}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleExecute}
              startIcon={<Icon icon="mdi:play" width={20} height={20} />}
              sx={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                },
              }}
            >
              Çalıştır
            </Button>
          </Box>
        </CardContent>
      </CardActionArea>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEdit}>
          <Icon icon="mdi:pencil" width={20} height={20} style={{ marginRight: 8 }} />
          Düzenle
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <Icon icon="mdi:delete" width={20} height={20} style={{ marginRight: 8 }} />
          Sil
        </MenuItem>
      </Menu>
    </Card>
  );
}

// ========== Automation List Component ==========

export default function AutomationList() {
  const router = useRouter();
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newAutomationName, setNewAutomationName] = useState('');
  const [newAutomationDescription, setNewAutomationDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingAutomation, setEditingAutomation] = useState<Automation | null>(null);
  const [editAutomationName, setEditAutomationName] = useState('');
  const [editAutomationDescription, setEditAutomationDescription] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadAutomations();
  }, []);

  const loadAutomations = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchAutomations();
      setAutomations(data);
    } catch (err) {
      setError('Otomasyonlar yüklenirken bir hata oluştu');
      console.error('Error loading automations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setCreateModalOpen(true);
  };

  const handleCreateConfirm = async () => {
    if (!newAutomationName.trim()) {
      alert('Otomasyon adı gereklidir');
      return;
    }

    try {
      setCreating(true);
      const newAutomation = await createAutomation({
        name: newAutomationName,
        description: newAutomationDescription,
      });

      setCreateModalOpen(false);
      setNewAutomationName('');
      setNewAutomationDescription('');

      // Redirect to canvas page
      router.push(`/dashboard/automation/${newAutomation.id}`);
    } catch (err) {
      console.error('Error creating automation:', err);
      alert('Otomasyon oluşturulurken bir hata oluştu');
    } finally {
      setCreating(false);
    }
  };

  const handleCreateCancel = () => {
    setCreateModalOpen(false);
    setNewAutomationName('');
    setNewAutomationDescription('');
  };

  const handleEdit = (id: string) => {
    const automation = automations.find(a => a.id === id);
    if (automation) {
      setEditingAutomation(automation);
      setEditAutomationName(automation.name);
      setEditAutomationDescription(automation.description || '');
      setEditModalOpen(true);
    }
  };

  const handleEditConfirm = async () => {
    if (!editingAutomation || !editAutomationName.trim()) {
      alert('Otomasyon adı gereklidir');
      return;
    }

    try {
      setUpdating(true);
      await updateAutomation(editingAutomation.id, {
        name: editAutomationName,
        description: editAutomationDescription,
      });

      // Update local state
      setAutomations(automations.map(a =>
        a.id === editingAutomation.id
          ? { ...a, name: editAutomationName, description: editAutomationDescription }
          : a
      ));

      setEditModalOpen(false);
      setEditingAutomation(null);
      setEditAutomationName('');
      setEditAutomationDescription('');
    } catch (err) {
      console.error('Error updating automation:', err);
      alert('Otomasyon güncellenirken bir hata oluştu');
    } finally {
      setUpdating(false);
    }
  };

  const handleEditCancel = () => {
    setEditModalOpen(false);
    setEditingAutomation(null);
    setEditAutomationName('');
    setEditAutomationDescription('');
  };

  const handleExecute = async (id: string) => {
    try {
      await executeAutomation(id);
      alert('Otomasyon başarıyla çalıştırıldı! Arka planda işleniyor...');
    } catch (err) {
      console.error('Error executing automation:', err);
      alert('Otomasyon çalıştırılırken bir hata oluştu');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu otomasyonu silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await deleteAutomation(id);
      setAutomations(automations.filter(a => a.id !== id));
    } catch (err) {
      console.error('Error deleting automation:', err);
      alert('Otomasyon silinirken bir hata oluştu');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 1 }}>
            Otomasyonlar
          </Typography>
          <Typography variant="body2" color="text.secondary">
            AI destekli otomasyon iş akışlarınızı yönetin
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Icon icon="mdi:plus" width={20} height={20} />}
          onClick={handleCreate}
          sx={{
            background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
            },
          }}
        >
          Yeni Otomasyon
        </Button>
      </Box>

      {/* Empty State */}
      {automations.length === 0 ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '400px',
            textAlign: 'center',
          }}
        >
          <Icon icon="mdi:robot-outline" width={80} height={80} color="rgba(139, 92, 246, 0.5)" />
          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            Henüz otomasyon yok
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            İlk otomasyonunuzu oluşturarak başlayın
          </Typography>
          <Button
            variant="outlined"
            startIcon={<Icon icon="mdi:plus" width={20} height={20} />}
            onClick={handleCreate}
          >
            Otomasyon Oluştur
          </Button>
        </Box>
      ) : (
        /* Automation Grid */
        <Grid container spacing={3}>
          {automations.map((automation) => (
            <Grid item xs={12} sm={6} md={4} key={automation.id}>
              <AutomationCard
                automation={automation}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onExecute={handleExecute}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create Automation Modal */}
      <Dialog
        open={createModalOpen}
        onClose={handleCreateCancel}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon icon="mdi:robot" width={28} height={28} color="#8b5cf6" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Yeni Otomasyon Oluştur
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Otomasyon Adı"
              placeholder="Örn: Email Gönderme Otomasyonu"
              value={newAutomationName}
              onChange={(e) => setNewAutomationName(e.target.value)}
              fullWidth
              required
              autoFocus
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': {
                    borderColor: '#8b5cf6',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8b5cf6',
                  },
                },
              }}
            />

            <TextField
              label="Açıklama (Opsiyonel)"
              placeholder="Bu otomasyonun ne yaptığını açıklayın"
              value={newAutomationDescription}
              onChange={(e) => setNewAutomationDescription(e.target.value)}
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': {
                    borderColor: '#8b5cf6',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8b5cf6',
                  },
                },
              }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={handleCreateCancel}
            disabled={creating}
            sx={{ color: 'text.secondary' }}
          >
            İptal
          </Button>
          <Button
            onClick={handleCreateConfirm}
            variant="contained"
            disabled={creating || !newAutomationName.trim()}
            startIcon={
              creating ? (
                <CircularProgress size={16} />
              ) : (
                <Icon icon="mdi:check" width={20} height={20} />
              )
            }
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
              },
              '&:disabled': {
                background: 'rgba(139, 92, 246, 0.3)',
              },
            }}
          >
            {creating ? 'Oluşturuluyor...' : 'Oluştur'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Automation Modal */}
      <Dialog
        open={editModalOpen}
        onClose={handleEditCancel}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon icon="mdi:pencil" width={28} height={28} color="#8b5cf6" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Otomasyonu Düzenle
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Otomasyon Adı"
              placeholder="Örn: Email Gönderme Otomasyonu"
              value={editAutomationName}
              onChange={(e) => setEditAutomationName(e.target.value)}
              fullWidth
              required
              autoFocus
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': {
                    borderColor: '#8b5cf6',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8b5cf6',
                  },
                },
              }}
            />

            <TextField
              label="Açıklama (Opsiyonel)"
              placeholder="Bu otomasyonun ne yaptığını açıklayın"
              value={editAutomationDescription}
              onChange={(e) => setEditAutomationDescription(e.target.value)}
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': {
                    borderColor: '#8b5cf6',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8b5cf6',
                  },
                },
              }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={handleEditCancel}
            disabled={updating}
            sx={{ color: 'text.secondary' }}
          >
            İptal
          </Button>
          <Button
            onClick={handleEditConfirm}
            variant="contained"
            disabled={updating || !editAutomationName.trim()}
            startIcon={
              updating ? (
                <CircularProgress size={16} />
              ) : (
                <Icon icon="mdi:check" width={20} height={20} />
              )
            }
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
              },
              '&:disabled': {
                background: 'rgba(139, 92, 246, 0.3)',
              },
            }}
          >
            {updating ? 'Güncelleniyor...' : 'Güncelle'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
