import { StyleSheet, Text, View } from "react-native";
import { colors, fonts, spacing } from "@/theme/tokens";
import { Button } from "./Button";

export function QuantityStepper({
  quantity,
  max = null,
  onChange,
}: {
  quantity: number;
  /** Units on hand; the increase control stops at it. `null` means no cap. */
  max?: number | null;
  onChange: (quantity: number) => void;
}) {
  const atMax = max !== null && quantity >= max;

  return (
    <View style={styles.row}>
      <Button
        accessibilityLabel="Decrease quantity"
        label="−"
        onPress={() => onChange(quantity - 1)}
        size="compact"
        variant="ghost"
      />
      <Text style={styles.quantity}>{quantity}</Text>
      <Button
        accessibilityLabel="Increase quantity"
        disabled={atMax}
        label="+"
        onPress={() => onChange(quantity + 1)}
        size="compact"
        variant="ghost"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  quantity: {
    color: colors.text,
    fontFamily: fonts.mono,
    fontSize: 14,
    minWidth: 28,
    textAlign: "center",
  },
});
