import { useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Alert, Box, Button, CircularProgress, CssBaseline, IconButton, Paper,
  TextField, ThemeProvider, Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import { DEFAULT_REGIONS, InvalidRegionsError, loadRegions, normalizeRegions, validateRegions, type Region } from './regions';
import { theme } from './theme';
import './styles.css';

function Options() {
  const [regions, setRegions] = useState<Region[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [canRestore, setCanRestore] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadRegions()
      .then(setRegions)
      .catch((reason: unknown) => {
        setLoadError(`Could not load regions: ${errorMessage(reason)}`);
        setCanRestore(reason instanceof InvalidRegionsError);
      })
      .finally(() => setLoading(false));
  }, []);

  function updateRegion(index: number, patch: Partial<Region>) {
    setRegions((current) => current.map((region, i) => i === index ? { ...region, ...patch } : region));
    setSaved(false);
    setError('');
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    const validationError = validateRegions(regions);
    if (validationError) {
      setError(validationError);
      return;
    }
    const normalized = normalizeRegions(regions);
    try {
      await chrome.storage.sync.set({ regions: normalized });
      setRegions(normalized);
      setError('');
      setSaved(true);
    } catch (reason) {
      setError(`Could not save regions: ${errorMessage(reason)}`);
    }
  }

  return (
    <Box className="options-page">
      <Box className="options-topbar">
        <Box className="brand-mark"><PublicRoundedIcon fontSize="small" /></Box>
        <Typography className="brand-title">Region Search</Typography>
        <Typography className="topbar-label">SETTINGS</Typography>
      </Box>
      <Box component="main" className="options-main">
        <Typography className="eyebrow">MAKE IT YOURS</Typography>
        <Typography component="h1" variant="h4" className="options-title">Your search regions</Typography>
        <Typography color="text.secondary" className="options-intro">
          Choose which regions are available when you search. Use two-letter country codes, such as IT or PT.
        </Typography>
        <Paper component="form" onSubmit={save} className="settings-card" elevation={0}>
          <Box className="card-heading">
            <Box>
              <Typography variant="h6" fontWeight={700}>Available regions</Typography>
              <Typography variant="body2" color="text.secondary">The first region is selected by default.</Typography>
            </Box>
            <Box className="count-badge">{regions.length} {regions.length === 1 ? 'REGION' : 'REGIONS'}</Box>
          </Box>
          {loading && <Box className="loading"><CircularProgress size={24} aria-label="Loading regions" /></Box>}
          {loadError && <Alert severity="error" className="notice">{loadError}</Alert>}
          {canRestore && (
            <Button className="notice" onClick={() => {
              setRegions(DEFAULT_REGIONS.map((region) => ({ ...region })));
              setLoadError('');
              setCanRestore(false);
            }}>Restore defaults</Button>
          )}
          {!loading && !loadError && (
            <>
              <Box className="region-list">
                {regions.map((region, index) => (
                  <Box className="region-row" key={index}>
                    <Box className="region-number">{String(index + 1).padStart(2, '0')}</Box>
                    <TextField label="Region name" value={region.name}
                      onChange={(event) => updateRegion(index, { name: event.target.value })} />
                    <TextField label="Country code" value={region.code} className="code-field"
                      inputProps={{ maxLength: 2 }}
                      onChange={(event) => updateRegion(index, { code: event.target.value })} />
                    <IconButton aria-label={`Remove ${region.name || `region ${index + 1}`}`}
                      onClick={() => {
                        setRegions((current) => current.filter((_, i) => i !== index));
                        setSaved(false);
                        setError('');
                      }}>
                      <DeleteOutlineRoundedIcon />
                    </IconButton>
                  </Box>
                ))}
              </Box>
              <Button startIcon={<AddRoundedIcon />} onClick={() => {
                setRegions((current) => [...current, { name: '', code: '' }]);
                setSaved(false);
                setError('');
              }}>Add region</Button>
              {error && <Alert severity="error" className="notice">{error}</Alert>}
              {saved && <Alert severity="success" className="notice">Regions saved.</Alert>}
              <Box className="card-footer">
                <Typography variant="body2" color="text.secondary">Changes apply the next time you open the popup.</Typography>
                <Button type="submit" variant="contained">Save changes</Button>
              </Box>
            </>
          )}
        </Paper>
        <Typography className="options-note">
          Google uses your selected region to tailor results; it does not guarantee results are restricted to that country.
        </Typography>
      </Box>
    </Box>
  );
}

function errorMessage(reason: unknown): string {
  return reason instanceof Error ? reason.message : String(reason);
}

createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={theme}><CssBaseline /><Options /></ThemeProvider>,
);
