\
# دستورالعمل برای دستیار (ادغام خودکار) – v2
- پلتفرم را تشخیص بده: اگر `pubspec.yaml` ⇒ Flutter؛ اگر `package.json` + `react-native` ⇒ RN.
- **Flutter**: فایل‌های `FlutterConnector/lib/ai_client.dart` و `FlutterConnector/lib/ai_demo_page.dart` را به `lib/` کپی کن، اگر `http` در `pubspec.yaml` نبود اضافه کن (`^1.2.0`). یک route/دکمه برای AIDemoPage اضافه کن.
- **RN**: فایل‌های `RNConnector/aiClient.ts`, `RNConnector/SymptomPicker.tsx`, `RNConnector/AIExampleScreen.tsx` را به `src/ai/` کپی کن و یک Screen جدید اضافه کن که `AIExampleScreen` را باز کند.
- رنگ اصلی دکمه‌ها و تاکیدها باید **بنفش روشن** باشد (`#C7A0FF`).
- صحفهٔ نمونه باید «سناریوی مشکل» را با توضیح فارسی نشان دهد و به طور پیش‌فرض `general` داشته باشد (نه `not_draining`).

BASE_URL از قبل روی `https://d25-pi.vercel.app` ست شده؛ در صورت تفاوت، جایگزین کن.
