import React, { useState, useLayoutEffect } from "react"; // NEW: useLayoutEffect
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useApp } from "../context/TransactionContext";
import AppButton from "../components/AppButton";
import FilterTabs from "../components/FilterTabs";
import { validateTransaction } from "../utils/validation";
import { colors, categories, formatDate } from "../utils/theme";

export default function AddTransactionScreen({ navigation, route }) {
  // NEW: route
  const { addTransaction, updateTransaction } = useApp(); // NEW: updateTransaction
  const editing = route?.params?.transaction; // NEW: has a value only when editing

  // NEW: start with the old values when editing, blank when adding
  const [title, setTitle] = useState(editing ? editing.title : "");
  const [amount, setAmount] = useState(editing ? String(editing.amount) : "");
  const [type, setType] = useState(editing ? editing.type : "Expense");
  const [category, setCategory] = useState(editing ? editing.category : "");
  const [date, setDate] = useState(
    editing ? new Date(editing.date) : new Date(),
  );
  const [showPicker, setShowPicker] = useState(false);
  const [errors, setErrors] = useState({});

  // NEW: change the screen title
  useLayoutEffect(() => {
    navigation.setOptions({
      title: editing ? "Edit Transaction" : "Add Transaction",
    });
  }, [navigation, editing]);

  const clearError = (field) =>
    setErrors((prev) => ({ ...prev, [field]: undefined }));

  const changeType = (t) => {
    setType(t);
    setCategory("");
    clearError("type");
    clearError("category");
  };

  const save = () => {
    const errs = validateTransaction({ title, amount, type, category, date });
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const data = {
      title: title.trim(),
      amount: Number(amount.trim()),
      type,
      category,
      date: date.toISOString(),
    };

    // NEW: update if editing, add if new
    if (editing) {
      updateTransaction({ ...editing, ...data }); // keeps the same id
    } else {
      addTransaction({ id: Date.now().toString(), ...data });
    }
    navigation.goBack();
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 16 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.label}>Title</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={(t) => {
          setTitle(t);
          clearError("title");
        }}
        placeholder="e.g. Groceries"
      />
      {errors.title && <Text style={styles.error}>{errors.title}</Text>}

      <Text style={styles.label}>Amount</Text>
      <TextInput
        style={styles.input}
        value={amount}
        onChangeText={(t) => {
          setAmount(t);
          clearError("amount");
        }}
        placeholder="0.00"
        keyboardType="decimal-pad"
      />
      {errors.amount && <Text style={styles.error}>{errors.amount}</Text>}

      <Text style={styles.label}>Type</Text>
      <FilterTabs
        options={["Expense", "Income"]}
        value={type}
        onChange={changeType}
      />

      <Text style={styles.label}>Category</Text>
      <View style={styles.chips}>
        {categories[type].map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => {
              setCategory(c);
              clearError("category");
            }}
            style={[styles.chip, category === c && styles.chipActive]}
          >
            <Text style={{ color: category === c ? "#fff" : colors.text }}>
              {c}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {errors.category && <Text style={styles.error}>{errors.category}</Text>}

      <Text style={styles.label}>Date</Text>
      <TouchableOpacity
        style={styles.input}
        onPress={() => setShowPicker(true)}
      >
        <Text>{formatDate(date.toISOString())}</Text>
      </TouchableOpacity>
      {showPicker && (
        <>
          <DateTimePicker
            value={date}
            mode="date"
            maximumDate={new Date()}
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(e, d) => {
              if (Platform.OS === "android") setShowPicker(false);
              if (d) {
                setDate(d);
                clearError("date");
              }
            }}
          />
          {Platform.OS === "ios" && (
            <AppButton title="Done" onPress={() => setShowPicker(false)} />
          )}
        </>
      )}

      {/* NEW: button text changes when editing */}
      <AppButton
        title={editing ? "Save Changes" : "Save Transaction"}
        onPress={save}
        style={{ marginTop: 24 }}
      />
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  label: {
    fontWeight: "600",
    color: colors.text,
    marginTop: 14,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  error: { color: colors.expense, marginTop: 4, fontSize: 13 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
});
