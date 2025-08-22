\
import 'package:flutter/material.dart';
import 'ai_client.dart';

const PURPLE = Color(0xFFC7A0FF); // light purple
const PURPLE_DARK = Color(0xFFA874FF);

const SYMPTOMS = [
  {"key":"no_power","fa":"دستگاه روشن نمی‌شود","hint":"هیچ نوری/نمایشی ندارد"},
  {"key":"not_heating","fa":"گرم نمی‌کند","hint":"آب/هوا گرم نمی‌شود"},
  {"key":"not_cooling","fa":"سرد نمی‌کند","hint":"سرما کافی نیست"},
  {"key":"not_draining","fa":"آب تخلیه نمی‌شود","hint":"آب می‌ماند/صدای ویز"},
  {"key":"leaking","fa":"نشتی آب دارد","hint":"آب از دستگاه بیرون می‌ریزد"},
  {"key":"vibration_noise","fa":"لرزش/صدای غیرعادی","hint":"صدای تق‌تق/جیغ"},
  {"key":"error_code","fa":"کُد خطا روی نمایشگر","hint":"مثلاً E24, F02..."},
  {"key":"general","fa":"سایر مشکلات (عمومی)","hint":"مشکل کلی یا نامشخص"},
];

class AIDemoPage extends StatefulWidget { const AIDemoPage({super.key}); @override State<AIDemoPage> createState() => _AIDemoPageState(); }

class _AIDemoPageState extends State<AIDemoPage> {
  final ai = ApplianceAIClient(baseUrl: "IGNORED");
  String symKey = "general"; // پیش‌فرض «عمومی»
  Map<String,dynamic>? diag;
  Map<String,dynamic>? price;
  String err = "";
  bool loading = false;

  Future<void> runDiagnose() async {
    setState((){ loading = true; err=""; diag=null; });
    try {
      final r = await ai.diagnose(appliance: "washing_machine", symptomKey: symKey, symptoms: "توضیح کاربر (اختیاری)");
      setState((){ diag = r; });
    } catch(e){ setState((){ err = e.toString(); }); } finally { setState((){ loading=false; }); }
  }

  Future<void> runPrice() async {
    if (diag==null) return;
    setState((){ loading = true; err=""; price=null; });
    try {
      final causes = (diag!['top_causes'] as List? ?? []);
      final partsImp = causes.isNotEmpty ? (causes[0]['parts_implicated'] as List? ?? []) : [];
      final parts = partsImp.map((n) => {"name": n.toString()}).toList();
      final r = await ai.estimatePrice(appliance: "washing_machine", parts: List<Map<String,String>>.from(parts));
      setState((){ price = r; });
    } catch(e){ setState((){ err = e.toString(); }); } finally { setState((){ loading=false; }); }
  }

  Widget purpleButton(String title, VoidCallback onTap, {bool disabled=false}) => InkWell(
    onTap: disabled ? null : onTap,
    child: Container(
      padding: const EdgeInsets.symmetric(vertical: 14),
      decoration: BoxDecoration(
        color: disabled ? Colors.black12 : PURPLE,
        borderRadius: BorderRadius.circular(14),
      ),
      alignment: Alignment.center,
      child: Text(title, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
    ),
  );

  @override Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("تشخیص هوشمند"), backgroundColor: PURPLE_DARK),
      body: Container(
        color: const Color(0xFFFAF7FF),
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            const Text("سناریوی مشکل چیست؟", style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
            const SizedBox(height: 4),
            const Text("«سناریوی مشکل» یعنی دسته‌بندی سادهٔ مشکل شما تا سیستم مسیر عیب‌یابی درست را انتخاب کند."),
            const SizedBox(height: 8),
            ...SYMPTOMS.map((s) {
              final active = s['key'] == symKey;
              return InkWell(
                onTap: () => setState(() => symKey = s['key'] as String),
                child: Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: active ? PURPLE.withOpacity(0.2) : Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: active ? PURPLE_DARK : const Color(0xFFEEEEEE)),
                  ),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text("• ${s['fa']}", style: const TextStyle(fontWeight: FontWeight.w600)),
                    Text(s['hint'] as String, style: const TextStyle(fontSize: 12, color: Colors.black54)),
                  ]),
                ),
              );
            }).toList(),
            const SizedBox(height: 12),
            purpleButton(loading ? "در حال اجرا..." : "اجرای تشخیص", runDiagnose, disabled: loading),
            if (err.isNotEmpty) Padding(padding: const EdgeInsets.only(top:8), child: Text(err, style: const TextStyle(color: Colors.red))),
            if (diag != null) ...[
              const SizedBox(height: 12),
              const Text("علل محتمل", style: TextStyle(fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              ...((diag!['top_causes'] as List).map((c) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12), border: Border.all(color: Color(0xFFEEEEEE))),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text("• ${c['fa_title'] ?? c['cause']} – ${(((c['prob'] ?? 0)*100)).toStringAsFixed(0)}%",
                      style: const TextStyle(fontWeight: FontWeight.w600)),
                  if (c['fa_explain'] != null) Text(c['fa_explain']),
                  if (c['check_steps_fa'] != null) ...((c['check_steps_fa'] as List).map<Widget>((s) => Text("- $s"))),
                ]),
              ))),
              purpleButton("برآورد قیمت قطعات و اجرت", runPrice, disabled: loading),
            ],
            if (price != null) ...[
              const SizedBox(height: 12),
              const Text("برآورد هزینه", style: TextStyle(fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              ...(((price!['parts_summary'] ?? []) as List).map((p) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12), border: Border.all(color: Color(0xFFEEEEEE))),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text("قطعه: ${p['name']}", style: const TextStyle(fontWeight: FontWeight.w600)),
                  Text("میانگین: ${p['mean_irr']} ریال (کمینه ${p['min_irr']} / بیشینه ${p['max_irr']})"),
                  ...(((p['offers'] ?? []) as List).take(3).map<Widget>((o) => Text("• ${o['source']}: ${o['price_irr']} ریال"))),
                ]),
              ))),
              if (price!['parts_total_mean_irr'] != null) Text("جمع قطعات (میانگین): ${price!['parts_total_mean_irr']} ریال", style: const TextStyle(fontWeight: FontWeight.w600)),
              _laborBlock(price!),
              if (price!['total_estimate_irr'] != null) Text("جمع کل تقریبی: ${price!['total_estimate_irr']} ریال", style: const TextStyle(fontWeight: FontWeight.bold)),
            ]
          ],
        ),
      ),
    );
  }

  Widget _laborBlock(Map<String,dynamic> p){
    final ld = p['labor_details'] as Map<String,dynamic>?;
    final comps = (ld?['components'] ?? {}) as Map<String,dynamic>;
    final formulaFa = ld?['formula_fa'] ?? "اجرت = (نرخ پایه × ضریب منطقه × ضریب سختی کار) + هزینهٔ ایاب‌وذهاب − تخفیف‌ها";
    return Container(
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12), border: Border.all(color: Color(0xFFEEEEEE))),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text("اجرت تخمینی", style: TextStyle(fontWeight: FontWeight.bold)),
        Text(formulaFa),
        if (ld?['explain_fa'] != null) Text(ld!['explain_fa'], style: const TextStyle(color: Colors.black54)),
        if (comps['base_rate_irr'] != null) Text("• نرخ پایه: ${comps['base_rate_irr']} ریال"),
        if (comps['region_multiplier'] != null) Text("• ضریب منطقه: ${comps['region_multiplier']}"),
        if (comps['complexity_multiplier'] != null) Text("• ضریب سختی کار: ${comps['complexity_multiplier']}"),
        if (comps['visit_fee_irr'] != null) Text("• ایاب‌وذهاب: ${comps['visit_fee_irr']} ریال"),
        if (comps['discounts_irr'] != null) Text("• تخفیف‌ها: ${comps['discounts_irr']} ریال"),
        if (p['labor_estimate_irr'] != null) Text("جمع اجرت: ${p['labor_estimate_irr']} ریال", style: const TextStyle(fontWeight: FontWeight.w600)),
      ]),
    );
  }
}
