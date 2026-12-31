import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type TextInputInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { saveEvent } from '@/data/changes';
import { useToday } from '@/data/useToday';
import { categoryOf } from '@/domain/category';
import { withStart, type CalendarEvent } from '@/domain/event';
import { RowFace, useRowDetails } from '@/features/event/RowFace';
import { categoryNames } from '@/i18n/categoryNames';
import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { CategoryButtons } from '@/ui/CategoryButtons';
import { IconButton } from '@/ui/IconButton';
import { ProblemBox } from '@/ui/ProblemBox';
import { ScreenTitle } from '@/ui/ScreenTitle';
import { TextField } from '@/ui/TextField';

import { DateField } from './DateField';

const problems = {
  failed: ['save_failed', 'text_kept'],
  signedOut: ['signed_out_title', 'signed_out_text'],
  gone: ['event_gone', 'event_gone_text'],
} as const;

/** Adds an event, or changes the one it is given (spec 8.3). */
export const EventForm = ({ event }: { event?: CalendarEvent }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const today = useToday();
  const nameField = useRef<TextInputInstance>(null);

  const [name, setName] = useState(event?.name ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [days, setDays] = useState({
    startDay: event?.startDay ?? today,
    endDay: event?.endDay ?? today,
  });
  const oldCategory = event ? categoryOf(event) : 'ovrigt';
  const [category, setCategory] = useState(oldCategory);
  const [nameMissing, setNameMissing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<keyof typeof problems>();

  const hasName = name.trim() !== '';
  const preview = { id: '', name, description, ...days, category };
  const previewDetails = useRowDetails(preview, today, false);

  const submit = async () => {
    setNameMissing(!hasName);
    if (!hasName) return nameField.current?.focus();
    setBusy(true);
    setProblem(undefined);
    const result = await saveEvent(
      {
        name: name.trim(),
        description: description.trim(),
        startDate: days.startDay,
        endDate: days.endDay,
        // Only when it was changed, so that a category this version doesn't know isn't removed.
        ...(category !== oldCategory && { category: category === 'ovrigt' ? null : category }),
      },
      event?.id,
    );
    setBusy(false);
    if (result === 'saved') router.back();
    else setProblem(result);
  };

  const submitLabel = event ? 'save_changes' : 'add';

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: top }]}>
      <View style={styles.header}>
        <ScreenTitle style={styles.title}>{t(event ? 'event_edit' : 'event_new')}</ScreenTitle>
        <IconButton
          icon="close"
          size={24}
          label={t('close')}
          onPress={() => router.back()}
          style={[styles.round, { backgroundColor: colors.quiet }]}
        />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.fields}
        contentContainerStyle={styles.content}
      >
        <View style={styles.margins}>
          <TextField
            ref={nameField}
            label={t('field_name')}
            value={name}
            onChangeText={setName}
            problem={nameMissing && !hasName ? t('name_missing') : undefined}
          />
          <View style={styles.description}>
            <TextField
              multiline
              label={t('field_description')}
              value={description}
              onChangeText={setDescription}
            />
          </View>
          <View style={styles.dates}>
            <DateField
              position="first"
              label={t('field_start')}
              day={days.startDay}
              onChange={(day) => setDays(withStart(days, day))}
            />
            <DateField
              position="last"
              label={t('field_end')}
              day={days.endDay}
              earliest={days.startDay}
              onChange={(endDay) => setDays({ ...days, endDay })}
            />
          </View>
          <AppText variant="fieldLabel" style={styles.label}>
            {t('field_category')}
          </AppText>
        </View>
        <CategoryButtons
          kind="choice"
          purpose={t('field_category')}
          label={(key) => t(categoryNames[key] ?? 'cat_other_plural')}
          selected={category}
          onPress={setCategory}
        />
        <AppText variant="fieldLabel" style={[styles.margins, styles.label]}>
          {t('event_preview')}
        </AppText>
        <View accessible style={{ backgroundColor: colors.category[category].row }}>
          <RowFace
            name={hasName ? name.trim() : t('field_name')}
            details={previewDetails}
            day={days.startDay}
          />
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: bottom + 12 }]}>
        {problem && (
          <ProblemBox title={t(problems[problem][0])} text={t(problems[problem][1])} />
        )}
        {problem === 'signedOut' && (
          <Button size="large" outlined label={t('sign_in')} onPress={() => { setProblem(undefined); router.push('/sign-in'); }} />
        )}
        {problem !== 'gone' && (
          <Button
            size="large"
            label={t(problem ? 'retry' : submitLabel)}
            busy={busy}
            onPress={submit}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    minHeight: layout.headerContent,
    paddingHorizontal: layout.sideMargin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: { flex: 1, paddingVertical: 10 },
  round: { borderRadius: 24 },
  fields: { flex: 1 },
  content: { paddingTop: 14, paddingBottom: 20 },
  margins: { marginHorizontal: layout.sideMargin },
  description: { marginTop: 16 },
  dates: { marginTop: 18, gap: 3 },
  label: { marginTop: 18, marginBottom: 6 },
  footer: { paddingTop: 12, paddingHorizontal: layout.sideMargin, gap: 10 },
});
