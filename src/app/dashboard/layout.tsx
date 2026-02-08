import { Box } from '@mui/material';
import DashboardSidebar from 'src/sections/dashboard/sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex' }}>
      <DashboardSidebar />
      <Box sx={{ flex: 1, ml: '240px' }}>{children}</Box>
    </Box>
  );
}
