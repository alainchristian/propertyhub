import React, {
  createContext, useContext, useReducer, useEffect,
  useState, useCallback, useRef,
} from 'react';
import { reducer, initialState } from './reducer';
import { buildSampleData } from './sampleData';
import { DEFAULT_SETTINGS } from '../constants';
import storage from '../utils/storage';

const AppContext = createContext(null);

export function useApp() {
  return useContext(AppContext);
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [nav,   setNav]   = useState({ page: 'dashboard', params: {} });
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const saveTimer = useRef(null);

  // ── Load from storage on mount ─────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const keys = ['properties', 'units', 'tenants', 'leases', 'payments', 'maintenance', 'settings'];
      const loaded = {};
      for (const k of keys) {
        const val = await storage.get(`pm:${k}`);
        if (val !== null) loaded[k] = val;
      }

      if (Object.keys(loaded).length === 0) {
        // First launch — populate with sample data
        const sample = buildSampleData();
        dispatch({ type: 'LOAD_DATA', payload: sample });
        showToast('Sample data loaded. Welcome to PropertyHub!', 'success');
      } else {
        dispatch({
          type: 'LOAD_DATA',
          payload: { ...loaded, settings: loaded.settings ?? DEFAULT_SETTINGS },
        });
      }
    })();
  }, []);

  // ── Debounced save on every state change ───────────────────────────────────
  useEffect(() => {
    if (!state.loaded) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      await Promise.all([
        storage.set('pm:properties',  state.properties),
        storage.set('pm:units',        state.units),
        storage.set('pm:tenants',      state.tenants),
        storage.set('pm:leases',       state.leases),
        storage.set('pm:payments',     state.payments),
        storage.set('pm:maintenance',  state.maintenance),
        storage.set('pm:settings',     state.settings),
      ]);
    }, 300);
  }, [state]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const navigate   = useCallback((page, params = {}) => setNav({ page, params }), []);
  const openModal  = useCallback((type, data = {})   => setModal({ type, data }), []);
  const closeModal = useCallback(() => setModal(null), []);

  return (
    <AppContext.Provider value={{ state, dispatch, nav, navigate, modal, openModal, closeModal, showToast, toast }}>
      {children}
    </AppContext.Provider>
  );
}
