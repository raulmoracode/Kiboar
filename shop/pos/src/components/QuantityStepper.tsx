import { useEffect, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { clampQuantity } from "@/lib/quantity";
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
  onSet,
}: {
  quantity: number;
  /** Units on hand; the increase control stops at it. `null` means no cap. */
  max?: number | null;
  onDecrease: () => void;
  onIncrease: () => void;
  /** Commits a quantity typed into the field, already clamped. */
  onSet: (quantity: number) => void;
}) {
  const [draft, setDraft] = useState(String(quantity));

  useEffect(() => {
    setDraft(String(quantity));
  }, [quantity]);

  function commit() {
    const capped = clampQuantity(draft, quantity, max);

    setDraft(String(capped));

    if (capped !== quantity) {
      onSet(capped);
    }
  }

  return (
    <View style={styles.row}>
      <StepButton disabled={quantity <= 1} label="Decrease quantity" onStep={onDecrease} sign="−" />
      <TextInput
        accessibilityLabel="Quantity"
        keyboardType="number-pad"
        onBlur={commit}
        onChangeText={(text) => setDraft(text.replace(/\D/g, ""))}
        onSubmitEditing={commit}
        returnKeyType="done"
        selectTextOnFocus
        style={styles.quantity}
        value={draft}
      />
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
    minWidth: 32,
    paddingVertical: 2,
    textAlign: "center",
  },
});
