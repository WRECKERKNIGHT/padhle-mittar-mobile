import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import type { ComponentProps, ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radius, spacing } from "@/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

export function Screen({ children, style, scroll = false }: { children: ReactNode; style?: StyleProp<ViewStyle>; scroll?: boolean }) {
  return (
    <SafeAreaView style={[styles.screen, style]} edges={["top", "left", "right"]}>
      {children}
    </SafeAreaView>
  );
}

export function AppHeader({
  eyebrow,
  title,
  subtitle,
  right,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <Image source={require("../../assets/app-logo.png")} style={styles.headerLogo} />
      <View style={styles.headerCopy}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Card({
  children,
  style,
  tone = "ink",
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: "ink" | "paper" | "lime";
}) {
  return <View style={[styles.card, tone === "paper" && styles.cardPaper, tone === "lime" && styles.cardLime, style]}>{children}</View>;
}

export function Pill({ label, tone = "muted" }: { label: string; tone?: "muted" | "lime" | "ocean" | "violet" | "tangerine" }) {
  const background =
    tone === "lime"
      ? colors.lime
      : tone === "ocean"
        ? colors.ocean
        : tone === "violet"
          ? colors.violet
          : tone === "tangerine"
            ? colors.tangerine
            : colors.ink4;
  const foreground = tone === "lime" || tone === "ocean" ? colors.ink : colors.paper;
  return (
    <View style={[styles.pill, { backgroundColor: background }]}>
      <Text style={[styles.pillText, { color: foreground }]}>{label}</Text>
    </View>
  );
}

export function ActionButton({
  label,
  onPress,
  icon,
  variant = "primary",
  disabled = false,
  compact = false,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
  compact?: boolean;
}) {
  const background =
    variant === "primary" ? colors.lime : variant === "secondary" ? colors.ink3 : "transparent";
  const foreground = variant === "primary" ? colors.ink : colors.paper;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => {
        if (disabled) return;
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      hitSlop={6}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        { backgroundColor: background, opacity: disabled ? 0.4 : pressed ? 0.82 : 1 },
        variant === "ghost" && styles.buttonGhost,
      ]}
    >
      {icon ? <Ionicons name={icon} size={compact ? 16 : 18} color={foreground} /> : null}
      <Text style={[styles.buttonText, { color: foreground }]}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.segmented}>
      {options.map((option) => {
        const active = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => {
              void Haptics.selectionAsync();
              onChange(option);
            }}
            style={({ pressed }) => [styles.segment, active && styles.segmentActive, pressed && styles.segmentPressed]}
          >
            <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ProgressTrack({ value, color = colors.lime }: { value: number; color?: string }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <View style={styles.track}>
      <View style={[styles.trackFill, { width: `${safe}%`, backgroundColor: color }]} />
    </View>
  );
}

export function Metric({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
      {note ? <Text style={styles.metricNote}>{note}</Text> : null}
    </View>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <Ionicons name="sparkles-outline" size={30} color={colors.lime} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {action}
    </View>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionTitleText}>{title}</Text>
      {action}
    </View>
  );
}

export function IconBadge({ name, color = colors.lime }: { name: IconName; color?: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: `${color}22` }]}>
      <Ionicons name={name} size={18} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ink,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  headerLogo: {
    width: 34,
    height: 34,
    borderRadius: 10,
  },
  headerCopy: {
    flex: 1,
  },
  eyebrow: {
    color: colors.lime,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.6,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  title: {
    color: colors.paper,
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
    color: colors.paper3,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  card: {
    backgroundColor: colors.ink2,
    borderWidth: 1,
    borderColor: "rgba(242,237,228,0.10)",
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  cardPaper: {
    backgroundColor: colors.paper,
    borderColor: "transparent",
  },
  cardLime: {
    backgroundColor: colors.lime,
    borderColor: "transparent",
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  button: {
    minHeight: 46,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonCompact: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
  },
  buttonGhost: {
    borderWidth: 1,
    borderColor: colors.ink4,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "800",
  },
  segmented: {
    flexDirection: "row",
    backgroundColor: colors.ink3,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    minHeight: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  segmentActive: {
    backgroundColor: colors.lime,
  },
  segmentPressed: {
    opacity: 0.7,
  },
  segmentText: {
    color: colors.paper3,
    fontSize: 12,
    fontWeight: "700",
  },
  segmentTextActive: {
    color: colors.ink,
    fontWeight: "900",
  },
  track: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.ink4,
    overflow: "hidden",
  },
  trackFill: {
    height: "100%",
    borderRadius: 999,
  },
  metric: {
    flex: 1,
    gap: 3,
  },
  metricValue: {
    color: colors.paper,
    fontSize: 24,
    fontWeight: "900",
  },
  metricLabel: {
    color: colors.paper3,
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  metricNote: {
    color: colors.paper2,
    fontSize: 12,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xxl,
    gap: 10,
  },
  emptyTitle: {
    color: colors.paper,
    fontSize: 17,
    fontWeight: "800",
  },
  emptyBody: {
    color: colors.paper3,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    maxWidth: 280,
  },
  sectionTitle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  sectionTitleText: {
    color: colors.paper,
    fontSize: 17,
    fontWeight: "800",
  },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
