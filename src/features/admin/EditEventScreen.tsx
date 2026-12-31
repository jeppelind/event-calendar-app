import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { findEvent } from '@/data/changes';

import { EventForm } from './EventForm';

export const EditEventScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  // As it was when the form opened, so that new data doesn't change what is being edited.
  const [event] = useState(() => findEvent(id));
  return event ? <EventForm event={event} /> : <Redirect href="/" />;
};
