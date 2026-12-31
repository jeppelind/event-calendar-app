import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';

export const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

// Fetches again when the app is reopened.
AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));
