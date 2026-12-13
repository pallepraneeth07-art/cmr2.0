import { INDIAN_LANGUAGES } from './languages';

/**
 * Structured locale stubs for the remaining 19 scheduled Indian languages.
 * Each stub preserves un-translated measurement units (°C, %, lux, ppm) and falls back
 * gracefully to English via i18next for extended sub-labels.
 */
const LOCALE_OVERRIDES = {
  ta: {
    appName: 'அக்ரிஸ்மார்ட் 360',
    welcome: {
      heroTitle: 'உங்கள் பயிர்களைப் பாதுகாக்கவும் — தொழில்நுட்ப அறிவு தேவையில்லை',
      selectLanguage: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்',
      loginBtn: 'விவசாயி உள்நுழைவு',
      registerBtn: 'புதிய பதிவு',
      voiceBtn: 'குரல் உதவி',
    },
    dashboard: { temperature: 'வெப்பநிலை', humidity: 'ஈரப்பதம்', lightIntensity: 'ஒளி தீவிரம்', soilMoisture: 'மண் ஈரப்பதம்' },
  },
  kn: {
    appName: 'ಅಗ್ರಿಸ್ಮಾರ್ಟ್ 360',
    welcome: {
      heroTitle: 'ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ರಕ್ಷಿಸಿ — ತಾಂತ್ರಿಕ ಜ್ಞಾನ ಅಗತ್ಯವಿಲ್ಲ',
      selectLanguage: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      loginBtn: 'ರೈತ ಲಾಗಿನ್',
      registerBtn: 'ಹೊಸ ನೋಂದಣಿ',
      voiceBtn: 'ಧ್ವನಿ ಸಹಾಯ',
    },
    dashboard: { temperature: 'ತಾಪಮಾನ', humidity: 'ತೇವಾಂಶ', lightIntensity: 'ಬೆಳಕಿನ ತೀವ್ರತೆ', soilMoisture: 'ಮಣ್ಣಿನ ತೇವಾಂಶ' },
  },
  ml: {
    appName: 'അഗ്രിസ്മാർട്ട് 360',
    welcome: {
      heroTitle: 'നിങ്ങളുടെ വിളകൾ സംരക്ഷിക്കൂ — സാങ്കേതിക പരിജ്ഞാനം ആവശ്യമില്ല',
      selectLanguage: 'നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക',
      loginBtn: 'കർഷക ലോഗിൻ',
      registerBtn: 'പുതിയ രജിസ്ട്രേഷൻ',
      voiceBtn: 'വോയ്സ് സഹായം',
    },
    dashboard: { temperature: 'താപനില', humidity: 'ഈർപ്പം', lightIntensity: 'പ്രകാശ തീവ്രത', soilMoisture: 'മണ്ണിലെ ഈർപ്പം' },
  },
  mr: {
    appName: 'अ‍ॅग्रीस्मार्ट 360',
    welcome: {
      heroTitle: 'तुमच्या पिकांचे रक्षण करा — तांत्रिक ज्ञानाची गरज नाही',
      selectLanguage: 'तुमची भाषा निवडा',
      loginBtn: 'शेतकरी लॉगिन',
      registerBtn: 'नवीन नोंदणी',
      voiceBtn: 'व्हॉइस मदत',
    },
    dashboard: { temperature: 'तापमान', humidity: 'आर्द्रता', lightIntensity: 'प्रकाश तीव्रता', soilMoisture: 'मातीतील ओलावा' },
  },
  gu: {
    appName: 'એગ્રીસ્માર્ટ 360',
    welcome: {
      heroTitle: 'તમારા પાકનું રક્ષણ કરો — ટેકનિકલ જ્ઞાનની જરૂર નથી',
      selectLanguage: 'તમારી ભાષા પસંદ કરો',
      loginBtn: 'ખેડૂત લોગિન',
      registerBtn: 'નવું રજીસ્ટ્રેશન',
      voiceBtn: 'વૉઇસ સહાય',
    },
    dashboard: { temperature: 'તાપમાન', humidity: 'ભેજ', lightIntensity: 'પ્રકાશની તીવ્રતા', soilMoisture: 'જમીનનો ભેજ' },
  },
  pa: {
    appName: 'ਐਗਰੀਸਮਾਰਟ 360',
    welcome: {
      heroTitle: 'ਆਪਣੀਆਂ ਫ਼ਸਲਾਂ ਦੀ ਰੱਖਿਆ ਕਰੋ — ਤਕਨੀਕੀ ਗਿਆਨ ਦੀ ਲੋੜ ਨਹੀਂ',
      selectLanguage: 'ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ',
      loginBtn: 'ਕਿਸਾਨ ਲੌਗਇਨ',
      registerBtn: 'ਨਵੀਂ ਰਜਿਸਟ੍ਰੇਸ਼ਨ',
      voiceBtn: 'ਵੌਇਸ ਸਹਾਇਤਾ',
    },
    dashboard: { temperature: 'ਤਾਪਮਾਨ', humidity: 'ਨਮੀ', lightIntensity: 'ਰੋਸ਼ਨੀ ਦੀ ਤੀਬਰਤਾ', soilMoisture: 'ਮਿੱਟੀ ਦੀ ਨਮੀ' },
  },
  bn: {
    appName: 'এগ্রিস্মার্ট 360',
    welcome: {
      heroTitle: 'আপনার ফসল রক্ষা করুন — কারিগরি জ্ঞানের প্রয়োজন নেই',
      selectLanguage: 'আপনার ভাষা নির্বাচন করুন',
      loginBtn: 'কৃষক লগইন',
      registerBtn: 'নতুন নিবন্ধন',
      voiceBtn: 'ভয়েস সহায়তা',
    },
    dashboard: { temperature: 'তাপমাত্রা', humidity: 'আর্দ্রতা', lightIntensity: 'আলোর তীব্রতা', soilMoisture: 'মাটির আর্দ্রতা' },
  },
  ur: {
    appName: 'ایگری اسمارٹ 360',
    welcome: {
      heroTitle: 'اپنی فصلوں کی حفاظت کریں — تکنیکی علم کی ضرورت نہیں',
      selectLanguage: 'اپنی زبان منتخب کریں',
      loginBtn: 'کسان لاگ ان',
      registerBtn: 'نیا اندراج',
      voiceBtn: 'آواز کی مدد',
    },
    dashboard: { temperature: 'درجہ حرارت', humidity: 'نمی', lightIntensity: 'روشنی کی شدت', soilMoisture: 'مٹی کی نمی' },
  },
  ks: {
    appName: 'ایگری اسمارٹ 360',
    welcome: {
      heroTitle: 'پننین فصلن ہند حفاظت کریو',
      selectLanguage: 'پنین زبان ژاریو',
      loginBtn: 'لاگ ان',
      registerBtn: 'رجسٹر',
      voiceBtn: 'آواز مدد',
    },
    dashboard: { temperature: 'تپش', humidity: 'نمی' },
  },
};

export function buildStubResources() {
  const resources = {};
  for (const lang of INDIAN_LANGUAGES) {
    if (['en', 'te', 'hi'].includes(lang.code)) continue;
    const override = LOCALE_OVERRIDES[lang.code] || {
      appName: `AgriSmart 360 (${lang.nativeName})`,
      welcome: {
        selectLanguage: `${lang.nativeName} – Select Language`,
      },
    };
    resources[lang.code] = { translation: override };
  }
  return resources;
}
