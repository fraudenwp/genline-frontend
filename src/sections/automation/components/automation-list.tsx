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
import { toast } from 'sonner';
import { Icon } from '@iconify/react';
import { Automation } from '../../../types/automation';
import { fetchAutomations, deleteAutomation, createAutomation, updateAutomation, executeAutomation } from '../../../actions/automation';

// ========== Automation Card Component ==========

interface AutomationCardProps {
  automation: Automation;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

function AutomationCard({ automation, onEdit, onDelete }: AutomationCardProps) {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [executeDialogOpen, setExecuteDialogOpen] = useState(false);
  const [runtimePrompt, setRuntimePrompt] = useState('');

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

  const handleExecuteClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    setRuntimePrompt('');
    setExecuteDialogOpen(true);
  };

  const handleExecuteConfirm = async () => {
    setExecuteDialogOpen(false);
    try {
      await executeAutomation(automation.id, undefined, { prompt: runtimePrompt });
      toast.success('Otomasyon başarıyla çalıştırıldı! Arka planda işleniyor...');
    } catch (err) {
      console.error('Error executing automation:', err);
      toast.error('Otomasyon çalıştırılırken bir hata oluştu');
    }
  };

  const handleCardClick = () => {
    router.push(`/dashboard/automation/${automation.id}`);
  };

  return (
    <Card
      sx={{
        height: '100%',
        background: '#ffffff',
        border: '1px solid #d2d2d7',
        boxShadow: 'none',
        transition: 'border-color 0.15s',
        '&:hover': {
          borderColor: '#1d1d1f',
          boxShadow: 'none',
        },
      }}
    >
      <CardActionArea onClick={handleCardClick} sx={{ height: '100%' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Icon icon="mdi:robot" width={24} height={24} color="#1d1d1f" />
              <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
                {automation.name}
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={handleMenuOpen}
              sx={{ color: '#6e6e73' }}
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

          <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid #d2d2d7' }}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleExecuteClick}
              startIcon={<Icon icon="mdi:play" width={20} height={20} />}
              sx={{ background: '#34c759', color: '#ffffff', '&:hover': { background: '#28a745' } }}
            >
              Çalıştır
            </Button>
          </Box>
        </CardContent>
      </CardActionArea>

      {/* Execute Dialog */}
      <Dialog
        open={executeDialogOpen}
        onClose={() => setExecuteDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        onClick={(e) => e.stopPropagation()}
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
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
      toast.error('Otomasyon adı gereklidir');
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
      toast.error('Otomasyon oluşturulurken bir hata oluştu');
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
      toast.error('Otomasyon adı gereklidir');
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
      toast.error('Otomasyon güncellenirken bir hata oluştu');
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


  const handleDelete = (id: string) => {
    setDeletingId(id);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    setDeleteConfirmOpen(false);
    try {
      await deleteAutomation(deletingId);
      setAutomations(automations.filter(a => a.id !== deletingId));
    } catch (err) {
      console.error('Error deleting automation:', err);
      toast.error('Otomasyon silinirken bir hata oluştu');
    } finally {
      setDeletingId(null);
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
            background: '#0071e3',
            color: '#ffffff',
            '&:hover': { background: '#0058b0' },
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
          <Icon icon="mdi:robot-outline" width={80} height={80} color="#d2d2d7" />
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
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={automation.id}>
              <AutomationCard
                automation={automation}
                onEdit={handleEdit}
                onDelete={handleDelete}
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
            background: '#ffffff',
            border: '1px solid #d2d2d7',
            boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon icon="mdi:robot" width={28} height={28} color="#1d1d1f" />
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
                    borderColor: '#1d1d1f',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#0071e3',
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
                    borderColor: '#1d1d1f',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#0071e3',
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
              background: '#0071e3',
              color: '#ffffff',
              '&:hover': { background: '#0058b0' },
            }}
          >
            {creating ? 'Oluşturuluyor...' : 'Oluştur'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { background: '#ffffff', border: '1px solid #d2d2d7' } }}
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Otomasyonu Sil</DialogTitle>
        <DialogContent>
          <Typography variant="body2">Bu otomasyonu silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setDeleteConfirmOpen(false)} sx={{ color: 'text.secondary' }}>
            İptal
          </Button>
          <Button
            variant="contained"
            onClick={handleDeleteConfirm}
            sx={{ background: '#ff3b30', '&:hover': { background: '#d32f2f' } }}
          >
            Sil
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
            background: '#ffffff',
            border: '1px solid #d2d2d7',
            boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon icon="mdi:pencil" width={28} height={28} color="#1d1d1f" />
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
                    borderColor: '#1d1d1f',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#0071e3',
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
                    borderColor: '#1d1d1f',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#0071e3',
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
              background: '#0071e3',
              color: '#ffffff',
              '&:hover': { background: '#0058b0' },
            }}
          >
            {updating ? 'Güncelleniyor...' : 'Güncelle'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
