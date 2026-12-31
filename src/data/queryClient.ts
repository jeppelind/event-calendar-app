import { focusManager, QueryCache, QueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';

import { save } from './saved';

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
  queryCache: new QueryCache({
    // Only a fetch that worked gets here, so a failed one never replaces what is saved.
    onSuccess: (data, { meta }) => {
      if (typeof meta?.savedAs === 'string') save(meta.savedAs, data);
    },
  }),
});

// Fetches again when the app is reopened.
AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));
