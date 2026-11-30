import { useCallback, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { GlobalStyles } from "../constants/styles";
import BottleForm from "../components/BottleForm";
import { useBottlesService } from "../api/apiState";

const { colors } = GlobalStyles;

function ManageBottle({ navigation }) {
  const { createBottle } = useBottlesService();
  const { bottom } = useSafeAreaInsets();
  const scrollView = useRef(null);
  const submitting = useRef(false);
  const [saveError, setSaveError] = useState(false);

  const scrollToTop = useCallback(() => {
    scrollView.current?.scrollTo({ y: 0, animated: false });
  }, []);

  async function confirmBottle(bottle) {
    if (submitting.current) return;
    submitting.current = true;
    setSaveError(false);

    try {
      await createBottle.mutateAsync(bottle);
      navigation.goBack();
    } catch {
      setSaveError(true);
    } finally {
      submitting.current = false;
    }
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.brand}>VINOTHÈQUE</Text>
        <Text accessibilityRole="header" style={styles.title}>Ajouter une bouteille</Text>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.formPanel}
      >
        <ScrollView
          ref={scrollView}
          contentContainerStyle={[styles.content, { paddingBottom: bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="never"
        >
          <BottleForm
            onCancel={() => navigation.goBack()}
            onSubmit={confirmBottle}
            onStepChange={scrollToTop}
            isSubmitting={createBottle.isPending}
            saveError={saveError}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default ManageBottle;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.headerBg },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24, gap: 4 },
  brand: { color: colors.gold, fontFamily: "CormorantGaramond", fontSize: 24 },
  title: { color: colors.border, fontFamily: "PlayfairDisplayBlack", fontSize: 22 },
  formPanel: {
    flex: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "hidden",
    backgroundColor: colors.bg,
  },
  content: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 440,
    paddingTop: 24,
    paddingHorizontal: 24,
  },
});
