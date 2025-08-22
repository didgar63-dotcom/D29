\
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

// فهرست سناریوهای مشکل با برچسب فارسی برای کاربر و کلید استاندارد برای بک‌اند
export const SYMPTOMS: { key: string; fa: string; hint: string }[] = [
  { key: "no_power", fa: "دستگاه روشن نمی‌شود", hint: "هیچ نوری/نمایشی ندارد" },
  { key: "not_heating", fa: "گرم نمی‌کند", hint: "آب/هوا گرم نمی‌شود" },
  { key: "not_cooling", fa: "سرد نمی‌کند", hint: "سرما کافی نیست" },
  { key: "not_draining", fa: "آب تخلیه نمی‌شود", hint: "آب می‌ماند/صدای ویز" },
  { key: "leaking", fa: "نشتی آب دارد", hint: "آب از دستگاه بیرون می‌ریزد" },
  { key: "vibration_noise", fa: "لرزش/صدای غیرعادی", hint: "صدای تق‌تق/جیغ" },
  { key: "error_code", fa: "کُد خطا روی نمایشگر", hint: "مثلاً E24, F02..." },
  { key: "general", fa: "سایر مشکلات (عمومی)", hint: "مشکل کلی یا نامشخص" }
];

export function SymptomPicker({ value, onChange }: { value: string; onChange: (k: string)=>void }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>سناریوی مشکل چیست؟</Text>
      <Text style={styles.caption}>
        منظور از «سناریوی مشکل» همان دسته‌بندی سادهٔ مشکل شماست تا سیستم مسیر عیب‌یابی درست را انتخاب کند.
      </Text>
      <View style={{ gap: 8, marginTop: 8 }}>
        {SYMPTOMS.map((s) => (
          <TouchableOpacity key={s.key} onPress={() => onChange(s.key)} style={[styles.opt, value===s.key && styles.optActive]}>
            <Text style={styles.optText}>• {s.fa}</Text>
            <Text style={styles.hint}>{s.hint}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = {
  wrap: { paddingVertical: 8 },
  title: { fontWeight: "bold", fontSize: 16 },
  caption: { marginTop: 4, opacity: 0.8 },
  opt: {
    padding: 12, borderRadius: 12, borderWidth: 1, borderColor: "#eee", backgroundColor: "#fff"
  },
  optActive: {
    borderColor: "#A874FF", backgroundColor: "#C7A0FF33"
  },
  optText: { fontWeight: "600" },
  hint: { fontSize: 12, opacity: 0.7, marginTop: 2 }
};
