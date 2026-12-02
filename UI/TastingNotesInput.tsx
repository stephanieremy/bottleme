import { Platform, StyleSheet, type TextInputProps } from "react-native";
import Input from "./Input";

type TastingNotesInputProps = Pick<TextInputProps, "value" | "onChangeText" | "editable"> & {
  optional?: boolean;
};

export default function TastingNotesInput({ optional = false, ...inputProps }: TastingNotesInputProps) {
  return (
    <Input
      label={optional ? "Commentaire de dégustation (facultatif)" : "Commentaire de dégustation"}
      inputProps={{
        ...inputProps,
        multiline: true,
        placeholder: "Ex. Arômes de cerise, tanins souples et finale légèrement épicée.",
        style: styles.control,
      }}
    />
  );
}

export const tastingNotesFont = Platform.select({
  ios: "Arial",
  web: "Arial, sans-serif",
  default: "sans-serif",
});

const styles = StyleSheet.create({
  control: { minHeight: 120, fontFamily: tastingNotesFont, fontSize: 17, lineHeight: 24 },
});
