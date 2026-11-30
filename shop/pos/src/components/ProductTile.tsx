import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { imageUrl } from "@/lib/catalogue";
import { formatMoney } from "@/lib/format";
import { colors, radius, spacing, typography } from "@/theme/tokens";
import type { CatalogueBadge, CatalogueItem } from "@/types/catalogue";

const badges: Record<CatalogueBadge, { label: string; color: string; background: string }> = {
  "sold-out": { label: "Sold out", color: colors.danger, background: colors.dangerSoft },
  restock: { label: "Soon re-stock", color: colors.warning, background: colors.warningSoft },
  "last-units": { label: "Last units", color: colors.caution, background: colors.cautionSoft },
  "new-arrival": { label: "New arrival", color: colors.accent, background: colors.accentSoft },
};

function actionLabel(item: CatalogueItem): string {
  if (item.badge === "restock") {
    return `${item.title} is out of stock, re-stock soon`;
  }

  return item.soldOut ? `${item.title} is sold out` : `Add ${item.title} to cart`;
}

export function ProductTile({ item, onAdd }: { item: CatalogueItem; onAdd: () => void }) {
  const photo = imageUrl(item.thumbnail);
  const badge = item.badge ? badges[item.badge] : null;

  return (
    <Pressable
      accessibilityHint={item.soldOut ? undefined : "Adds one to the current sale"}
      accessibilityLabel={actionLabel(item)}
      accessibilityRole="button"
      accessibilityState={{ disabled: item.soldOut }}
      disabled={item.soldOut}
      onPress={item.soldOut ? undefined : onAdd}
      style={({ pressed }) => [
        styles.tile,
        item.badge === "sold-out" ? styles.soldOutTile : null,
        pressed && !item.soldOut ? styles.pressed : null,
      ]}
    >
      <View style={styles.media}>
        {photo ? (
          <Image
            accessibilityLabel={`${item.title} photo`}
            resizeMode="contain"
            source={{ uri: photo }}
            style={styles.photo}
          />
        ) : (
          <Text style={typography.eyebrow}>No photo</Text>
        )}
      </View>
      <View style={styles.body}>
        {badge ? (
          <View
            style={[styles.badge, { backgroundColor: badge.background, borderColor: badge.color }]}
          >
            <Text style={[styles.badgeLabel, { color: badge.color }]}>{badge.label}</Text>
          </View>
        ) : null}
        <Text numberOfLines={2} style={styles.title}>
          {item.title}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.price}>{formatMoney(item.unitAmount, item.currency)}</Text>
          {item.soldOut ? null : (
            <View style={styles.add}>
              <Text style={styles.addLabel}>+</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexBasis: 200,
    flexGrow: 1,
    maxWidth: 360,
    overflow: "hidden",
  },
  pressed: { backgroundColor: colors.cardPressed, borderColor: colors.borderStrong },
  soldOutTile: { opacity: 0.55 },
  media: {
    alignItems: "center",
    aspectRatio: 4 / 3,
    backgroundColor: "rgba(255, 255, 255, 0.02)",
    justifyContent: "center",
    padding: spacing.md,
    width: "100%",
  },
  photo: { height: "100%", width: "100%" },
  body: { gap: spacing.sm, padding: spacing.md },
  badge: {
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeLabel: {
    fontFamily: typography.eyebrow.fontFamily,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  title: {
    color: colors.text,
    fontFamily: typography.body.fontFamily,
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 19,
  },
  footer: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  price: { color: colors.text, fontFamily: typography.mono.fontFamily, fontSize: 13 },
  add: {
    alignItems: "center",
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 30,
    justifyContent: "center",
    width: 30,
  },
  addLabel: { color: colors.accent, fontFamily: typography.mono.fontFamily, fontSize: 15 },
});
