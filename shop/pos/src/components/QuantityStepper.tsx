import { StyleSheet, Text, View } from "react-native";
import { useRepeat } from "@/lib/use-repeat";
import { colors, fonts, spacing } from "@/theme/tokens";
import { Button } from "./Button";

function StepButton({
  label,
  sign,
  disabled,
  onStep,
}: {
  label: string;
  sign: string;
  disabled: boolean;
  onStep: () => void;
}) {
  const repeat = useRepeat(onStep);

  return (
    <Button
      {...repeat}
      accessibilityLabel={label}
      disabled={disabled}
      label={sign}
      size="compact"
      variant="ghost"
    />
  );
}

export function QuantityStepper({
  quantity,
  max = null,
  onDecrease,
  onIncrease,
}: {
  quantity: number;
  /** Units on hand; the increase control stops at it. `null` means no cap. */
  max?: number | null;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <View style={styles.row}>
      <StepButton disabled={quantity <= 1} label="Decrease quantity" onStep={onDecrease} sign="−" />
      <Text style={styles.quantity}>{quantity}</Text>
      <StepButton
        disabled={max !== null && quantity >= max}
        label="Increase quantity"
        onStep={onIncrease}
        sign="+"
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
