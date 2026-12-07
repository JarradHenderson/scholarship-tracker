import { createContext, useContext } from 'react';
import { settingsMap } from './lib/ledger.js';

export const Store = createContext(null);
export const useStore = () => useContext(Store);
export const useSettings = () => settingsMap(useStore().data.settings);
