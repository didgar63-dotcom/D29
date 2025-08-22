\
import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { ai } from "./aiClient";
import { SymptomPicker } from "./SymptomPicker";

const PURPLE = "#C7A0FF";

function PurpleButton({ title, onPress, disabled }: any){
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={{ backgroundColor: disabled ? "#ddd" : PURPLE, padding: 14, borderRadius: 14, alignItems: "center" }}
    >
      <Text style={{ color: "#fff", fontWeight: "bold" }}>{title}</Text>
    </TouchableOpacity>
  );
}

export default function AIExampleScreen(){
  const [symKey, setSymKey] = useState("general"); // پیش‌فرض عمومی
  const [out, setOut] = useState<any>(null);
  const [price, setPrice] = useState<any>(null);
  const [err, setErr] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function runDiagnose(){
    setErr(""); setOut(null); setLoading(true);
    try {
      const resp = await ai.diagnose({
        appliance: "washing_machine",
        symptoms: "توضیح کوتاه کاربر به فارسی (اختیاری)",
        symptom_key: symKey,
      });
      setOut(resp);
    } catch(e:any) { setErr(e.message || "خطا"); } finally { setLoading(false); }
  }

  async function runPrice(){
    setErr(""); setPrice(null); setLoading(true);
    try {
      const causes: any[] = out?.top_causes || [];
      const parts: any[] = (causes[0]?.parts_implicated || []).map((n: string)=> ({ name: n }));
      const resp = await ai.estimatePrice("washing_machine", parts);
      setPrice(resp);
    } catch(e:any) { setErr(e.message || "خطا"); } finally { setLoading(false); }
  }

  function LaborBlock(p: any){
    const ld = p?.labor_details || {};
    const formulaFa = ld.formula_fa || "اجرت = (نرخ پایه × ضریب منطقه × ضریب سختی کار) + هزینهٔ ایاب‌وذهاب − تخفیف‌ها";
    const comp = ld.components || {};
    return (
      <View style={{ marginTop: 8, padding: 12, backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: "#eee" }}>
        <Text style={{ fontWeight: "bold" }}>اجرت تخمینی</Text>
        <Text style={{ marginTop: 4 }}>{formulaFa}</Text>
        {"explain_fa" in ld ? <Text style={{ marginTop: 4, opacity: 0.8 }}>{ld.explain_fa}</Text> : null}
        <View style={{ marginTop: 6 }}>
          {"base_rate_irr" in comp ? <Text>• نرخ پایه: {comp.base_rate_irr} ریال</Text> : null}
          {"region_multiplier" in comp ? <Text>• ضریب منطقه: {comp.region_multiplier}</Text> : null}
          {"complexity_multiplier" in comp ? <Text>• ضریب سختی کار: {comp.complexity_multiplier}</Text> : null}
          {"visit_fee_irr" in comp ? <Text>• ایاب‌وذهاب: {comp.visit_fee_irr} ریال</Text> : null}
          {"discounts_irr" in comp ? <Text>• تخفیف‌ها: {comp.discounts_irr} ریال</Text> : null}
        </View>
        {"labor_estimate_irr" in p ? <Text style={{ marginTop: 6, fontWeight: "600" }}>جمع اجرت: {p.labor_estimate_irr} ریال</Text> : null}
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, backgroundColor: "#FAF7FF", minHeight: "100%" }}>
      <Text style={{ fontWeight: "bold", fontSize: 18 }}>تشخیص هوشمند عیب لوازم خانگی</Text>
      <Text>ابتدا «سناریوی مشکل» را انتخاب کنید. این فقط اسم سادهٔ مشکل است تا مسیر عیب‌یابی درست انتخاب شود.</Text>

      <SymptomPicker value={symKey} onChange={setSymKey} />

      <PurpleButton title={loading ? "در حال اجرا..." : "اجرای تشخیص"} onPress={runDiagnose} disabled={loading} />

      {err ? <Text style={{ color: "red" }}>{err}</Text> : null}

      {out ? (
        <View style={{ gap: 8 }}>
          <Text style={{ fontWeight: "bold" }}>علل محتمل</Text>
          {out.top_causes?.map((c:any, i:number)=>(
            <View key={i} style={{ padding: 12, backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: "#eee" }}>
              <Text style={{ fontWeight: "600" }}>• {c.fa_title || c.cause} – {((c.prob||0)*100).toFixed(0)}%</Text>
              {c.fa_explain ? <Text style={{ marginTop: 4 }}>{c.fa_explain}</Text> : null}
              {c.check_steps_fa ? c.check_steps_fa.map((s:string, j:number)=> <Text key={j}>- {s}</Text>) : null}
            </View>
          ))}
          <PurpleButton title="برآورد قیمت قطعات و اجرت" onPress={runPrice} disabled={loading} />
        </View>
      ) : null}

      {price ? (
        <View style={{ gap: 8 }}>
          <Text style={{ fontWeight: "bold" }}>برآورد هزینه</Text>
          {price.parts_summary?.map((p:any, i:number)=>(
            <View key={i} style={{ padding: 12, backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: "#eee" }}>
              <Text style={{ fontWeight: "600" }}>قطعه: {p.name}</Text>
              <Text>میانگین: {p.mean_irr} ریال (کمینه {p.min_irr} / بیشینه {p.max_irr})</Text>
              {p.offers?.slice(0,3).map((o:any,k:number)=> <Text key={k}>• {o.source}: {o.price_irr} ریال</Text>)}
            </View>
          ))}
          {"parts_total_mean_irr" in price ? <Text style={{ fontWeight: "600" }}>جمع قطعات (میانگین): {price.parts_total_mean_irr} ریال</Text> : null}
          <LaborBlock {...price} />
          {"total_estimate_irr" in price ? <Text style={{ fontWeight: "bold" }}>جمع کل تقریبی: {price.total_estimate_irr} ریال</Text> : null}
        </View>
      ) : null}

    </ScrollView>
  );
}
