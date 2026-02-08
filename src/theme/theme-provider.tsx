'use client';

import { ThemeOptions, createTheme, ThemeProvider } from '@mui/material/styles';
import { ReactNode } from 'react';

export const themeOptions: ThemeOptions = {
  palette: {
    background: {
      default: '#0a0a0f',
      paper: '#18181b',
    },
    mode: 'dark',
    primary: {
      main: '#fafafa',
      light: '#ffffff',
      dark: '#e5e5e5',
    },
    secondary: {
      main: '#a1a1aa',
      light: '#d4d4d8',
      dark: '#71717a',
    },
    text: {
      primary: '#fafafa',
      secondary: '#a1a1aa',
    },
    divider: 'rgba(255, 255, 255, 0.1)',
    action: {
      hover: 'rgba(255, 255, 255, 0.08)',
      selected: 'rgba(255, 255, 255, 0.12)',
    },
  },
  typography: {
    fontFamily: 'var(--font-jost)',
    fontSize: 15,
    allVariants: {
      color: '#fafafa',
    },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
  },
};

const theme = createTheme(themeOptions);

interface CustomThemeProviderProps {
  children: ReactNode;
}

export default function CustomThemeProvider({ children }: CustomThemeProviderProps) {
  return (
    <ThemeProvider theme={theme}>
      {children}
    </ThemeProvider>
  );
}