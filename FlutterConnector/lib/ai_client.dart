\
import 'dart:convert';
import 'package:http/http.dart' as http;

class ApplianceAIClient {
  final String baseUrl;
  ApplianceAIClient({ required this.baseUrl });
  Future<Map<String, dynamic>> _post(String path, Map<String, dynamic> body) async {
    final uri = Uri.parse("https://d25-pi.vercel.app" + path);
    final r = await http.post(uri, headers: {'Content-Type':'application/json'}, body: jsonEncode(body));
    if (r.statusCode < 200 || r.statusCode >= 300) throw Exception("HTTP ${r.statusCode}: ${r.body}");
    return jsonDecode(r.body) as Map<String, dynamic>;
  }
  Future<Map<String, dynamic>> diagnose({ required String appliance, required String symptomKey, String? symptoms, String? errorCode }) async {
    return await _post("/api/diagnose", {
      "appliance": appliance, "symptoms": symptoms ?? "", "symptom_key": symptomKey, "error_code": errorCode ?? ""
    });
  }
  Future<Map<String, dynamic>> estimatePrice({ required String appliance, required List<Map<String, String>> parts, String region = "tehran" }) async {
    return await _post("/api/price-estimate", {
      "appliance": appliance, "parts": parts, "region": region
    });
  }
}
