import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { examBySlug, exams } from "@/lib/content";
import type { Note } from "@/lib/types";
import { useApp } from "@/state/app-store";
import { colors, radius, spacing } from "@/theme";
import { ActionButton, Card, EmptyState, Pill, Screen, SectionTitle } from "@/components/ui";

const newId = () => `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export default function NotesScreen() {
  const { profile, notes, upsertNote, deleteNote } = useApp();
  const exam = profile ? examBySlug(profile.exam) : exams[0];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [subject, setSubject] = useState(exam?.subjects[0] ?? "General");
  const [chapter, setChapter] = useState("");
  const [tags, setTags] = useState("");

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setBody("");
    setChapter("");
    setTags("");
  };

  const save = () => {
    if (!title.trim() && !body.trim()) return;
    const existing = notes.find((note) => note.id === editingId);
    const note: Note = {
      id: editingId ?? newId(),
      title: title.trim() || "Untitled note",
      body: body.trim(),
      subject,
      chapter: chapter.trim(),
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 6),
      updatedAt: new Date().toISOString(),
      kind: body.trim().length > 400 ? "long" : "short",
      pinned: existing?.pinned ?? false,
    };
    upsertNote(note);
    reset();
  };

  const edit = (note: Note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setBody(note.body);
    setSubject(note.subject);
    setChapter(note.chapter);
    setTags(note.tags.join(", "));
  };

  const remove = (note: Note) => {
    Alert.alert("Delete note?", `"${note.title}" will be removed from this device.`, [
      { text: "Keep", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteNote(note.id) },
    ]);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card>
          <SectionTitle title={editingId ? "Edit note" : "New note"} action={editingId ? <Pill label="Editing" tone="tangerine" /> : <Pill label="Local only" tone="lime" />} />
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Note title"
            placeholderTextColor={colors.paper3}
            style={styles.input}
            accessibilityLabel="Note title"
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectStrip}>
            <View style={styles.subjectRow}>
              {(exam?.subjects ?? ["General"]).map((item) => (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected: subject === item }}
                  onPress={() => setSubject(item)}
                  style={({ pressed }) => [styles.chip, subject === item && styles.chipActive, pressed && styles.chipPressed]}
                >
                  <Text style={[styles.chipText, subject === item && styles.chipTextActive]}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
          <TextInput
            value={chapter}
            onChangeText={setChapter}
            placeholder="Chapter (optional)"
            placeholderTextColor={colors.paper3}
            style={styles.input}
            accessibilityLabel="Chapter"
          />
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Write the recall line, formula, or revision note…"
            placeholderTextColor={colors.paper3}
            multiline
            numberOfLines={6}
            style={[styles.input, styles.body]}
            accessibilityLabel="Note body"
          />
          <TextInput
            value={tags}
            onChangeText={setTags}
            placeholder="Tags, separated by commas"
            placeholderTextColor={colors.paper3}
            style={styles.input}
            accessibilityLabel="Tags"
          />
          <View style={styles.actions}>
            <ActionButton label={editingId ? "Save changes" : "Save note"} icon="save-outline" onPress={save} disabled={!title.trim() && !body.trim()} />
            {editingId ? <ActionButton label="Cancel" icon="close-outline" variant="secondary" onPress={reset} /> : null}
          </View>
        </Card>

        <Card>
          <SectionTitle title="Saved notes" action={<Pill label={`${notes.length}`} />} />
          {notes.length ? (
            <View style={styles.list}>
              {notes.map((note) => (
                <View key={note.id} style={styles.note}>
                  <View style={styles.noteTop}>
                    <View style={styles.noteTitleWrap}>
                      <Text style={styles.noteTitle}>{note.title}</Text>
                      <Text style={styles.noteMeta}>{note.subject}{note.chapter ? ` · ${note.chapter}` : ""}</Text>
                    </View>
                    <Pill label={note.kind === "long" ? "Long" : "Short"} tone={note.kind === "long" ? "violet" : "muted"} />
                  </View>
                  <Text style={styles.noteBody} numberOfLines={4}>{note.body || "No body text."}</Text>
                  {note.tags.length ? <Text style={styles.tags}>#{note.tags.join(" #")}</Text> : null}
                  <View style={styles.noteActions}>
                    <ActionButton label="Edit" icon="create-outline" variant="ghost" compact onPress={() => edit(note)} />
                    <ActionButton label="Delete" icon="trash-outline" variant="ghost" compact onPress={() => remove(note)} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <EmptyState title="No notes yet" body="Save one short note from today's chapter. It stays on this device." />
          )}
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: spacing.md,
  },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    backgroundColor: colors.ink3,
    borderWidth: 1,
    borderColor: colors.ink4,
    color: colors.paper,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    marginBottom: spacing.sm,
  },
  body: {
    minHeight: 140,
    paddingTop: 12,
    textAlignVertical: "top",
    lineHeight: 21,
  },
  subjectStrip: {
    marginBottom: spacing.sm,
  },
  subjectRow: {
    flexDirection: "row",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.ink4,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: colors.ink3,
  },
  chipActive: {
    backgroundColor: colors.lime,
    borderColor: colors.lime,
  },
  chipPressed: {
    opacity: 0.7,
  },
  chipText: {
    color: colors.paper2,
    fontSize: 12,
    fontWeight: "700",
  },
  chipTextActive: {
    color: colors.ink,
    fontWeight: "900",
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  list: {
    gap: 10,
  },
  note: {
    backgroundColor: colors.ink3,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 8,
  },
  noteTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    alignItems: "flex-start",
  },
  noteTitleWrap: {
    flex: 1,
    gap: 3,
  },
  noteTitle: {
    color: colors.paper,
    fontSize: 15,
    fontWeight: "800",
  },
  noteMeta: {
    color: colors.lime,
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  noteBody: {
    color: colors.paper2,
    fontSize: 12,
    lineHeight: 18,
  },
  tags: {
    color: colors.violet,
    fontSize: 11,
    fontWeight: "700",
  },
  noteActions: {
    flexDirection: "row",
    gap: 8,
  },
});
