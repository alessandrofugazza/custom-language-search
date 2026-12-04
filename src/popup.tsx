import { useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Alert, Box, Button, CircularProgress, CssBaseline, FormControl, InputLabel,
  MenuItem, Select, TextField, ThemeProvider, Typography,
} from '@mui/material';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { loadRegions, searchUrl, type Region } from './regions';
import { theme } from './theme';
import './styles.css';

function Popup() {
  const [regions, setRegions] = useState<Region[]>([]);
  const [selected, setSelected] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadRegions()
      .then((saved) => {
        if (!saved[0]) throw new Error('No regions are available.');
        setRegions(saved);
        setSelected(saved[0].code);
      })
      .catch((reason: unknown) => setError(`Could not load regions: ${errorMessage(reason)}`))
      .finally(() => setLoading(false));
  }, []);

  async function openSettings() {
    try {
      await chrome.runtime.openOptionsPage();
    } catch (reason) {
      setError(`Could not open settings: ${errorMessage(reason)}`);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!query.trim() || !selected) return;
    try {
      await chrome.tabs.create({ url: searchUrl(query.trim(), selected) });
      window.close();
    } catch (reason) {
      setError(`Could not open search: ${errorMessage(reason)}`);
    }
  }

  return (
    <Box className="popup">
      <Box className="popup-header">
        <Box className="brand-mark"><PublicRoundedIcon fontSize="small" /></Box>
        <Box>
          <Typography className="brand-title">Region Search</Typography>
          <Typography className="brand-subtitle">A different point of view</Typography>
        </Box>
      </Box>
      <Box component="main" className="popup-content">
        <Typography className="eyebrow">SEARCH THE WEB</Typography>
        <Typography component="h1" variant="h5" className="headline">Where to today?</Typography>
        <Typography variant="body2" color="text.secondary" className="intro">
          Search Google with results tailored to your chosen region.
        </Typography>
        {error && <Alert severity="error" className="notice">{error}</Alert>}
        {loading ? (
          <Box className="loading"><CircularProgress size={24} aria-label="Loading regions" /></Box>
        ) : (
          <Box component="form" onSubmit={submit} className="search-form">
            <TextField
              label="Search query"
              placeholder="What are you looking for?"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
            />
            <FormControl fullWidth size="small" disabled={!regions.length}>
              <InputLabel id="region-label">Result region</InputLabel>
              <Select
                labelId="region-label"
                label="Result region"
                value={selected}
                onChange={(event) => setSelected(event.target.value)}
              >
                {regions.map((region) => (
                  <MenuItem key={region.code} value={region.code}>
                    {region.name} ({region.code.toUpperCase()})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button type="submit" variant="contained" size="large" startIcon={<SearchRoundedIcon />}
              disabled={!query.trim() || !selected}>
              Search Google
            </Button>
          </Box>
        )}
      </Box>
      <Box className="popup-footer">
        <Typography variant="caption" color="text.secondary">YOUR SEARCH, YOUR REGION</Typography>
        <Button size="small" startIcon={<SettingsOutlinedIcon />} onClick={openSettings}>Edit regions</Button>
      </Box>
    </Box>
  );
}

function errorMessage(reason: unknown): string {
  return reason instanceof Error ? reason.message : String(reason);
}

createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={theme}><CssBaseline /><Popup /></ThemeProvider>,
);
