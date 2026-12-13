/**
 * Registry of English + all 22 Scheduled Languages of the Constitution of India.
 * Includes RTL direction for Urdu, Kashmiri, and Sindhi, plus BCP-47 speech tags
 * and geolocation state/region mappings.
 */
export const INDIAN_LANGUAGES = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    dir: 'ltr',
    speechLang: 'en-IN',
    previewText: 'English – Temperature: 28°C | Humidity: 65%',
    states: ['Goa', 'Chandigarh', 'Delhi'],
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    dir: 'ltr',
    speechLang: 'te-IN',
    previewText: 'తెలుగు – ఉష్ణోగ్రత: 28°C | తేమ: 65%',
    states: ['Telangana', 'Andhra Pradesh'],
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    dir: 'ltr',
    speechLang: 'hi-IN',
    previewText: 'हिन्दी – तापमान: 28°C | नमी: 65%',
    states: ['Uttar Pradesh', 'Madhya Pradesh', 'Rajasthan', 'Bihar', 'Haryana', 'Himachal Pradesh', 'Uttarakhand', 'Jharkhand', 'Chhattisgarh'],
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    dir: 'ltr',
    speechLang: 'ta-IN',
    previewText: 'தமிழ் – வெப்பநிலை: 28°C | ஈரப்பதம்: 65%',
    states: ['Tamil Nadu', 'Puducherry'],
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    dir: 'ltr',
    speechLang: 'kn-IN',
    previewText: 'ಕನ್ನಡ – ತಾಪಮಾನ: 28°C | ತೇವಾಂಶ: 65%',
    states: ['Karnataka'],
  },
  {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    dir: 'ltr',
    speechLang: 'ml-IN',
    previewText: 'മലയാളം – താപനില: 28°C | ഈർപ്പം: 65%',
    states: ['Kerala', 'Lakshadweep'],
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    dir: 'ltr',
    speechLang: 'mr-IN',
    previewText: 'मराठी – तापमान: 28°C | आर्द्रता: 65%',
    states: ['Maharashtra'],
  },
  {
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    dir: 'ltr',
    speechLang: 'gu-IN',
    previewText: 'ગુજરાતી – તાપમાન: 28°C | ભેજ: 65%',
    states: ['Gujarat'],
  },
  {
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    dir: 'ltr',
    speechLang: 'pa-IN',
    previewText: 'ਪੰਜਾਬੀ – ਤਾਪਮਾਨ: 28°C | ਨਮੀ: 65%',
    states: ['Punjab'],
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    dir: 'ltr',
    speechLang: 'bn-IN',
    previewText: 'বাংলা – তাপমাত্রা: 28°C | আর্দ্রতা: 65%',
    states: ['West Bengal', 'Tripura'],
  },
  {
    code: 'or',
    name: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    dir: 'ltr',
    speechLang: 'or-IN',
    previewText: 'ଓଡ଼ିଆ – ତାପମାତ୍ରା: 28°C | ଆର୍ଦ୍ରତା: 65%',
    states: ['Odisha'],
  },
  {
    code: 'as',
    name: 'Assamese',
    nativeName: 'অসমীয়া',
    dir: 'ltr',
    speechLang: 'as-IN',
    previewText: 'অসমীয়া – উষ্ণতা: 28°C | আৰ্দ্ৰতা: 65%',
    states: ['Assam'],
  },
  {
    code: 'ur',
    name: 'Urdu',
    nativeName: 'اردو',
    dir: 'rtl',
    speechLang: 'ur-IN',
    previewText: 'اردو – درجہ حرارت: 28°C | نمی: 65%',
    states: [],
  },
  {
    code: 'ks',
    name: 'Kashmiri',
    nativeName: 'कॉशुर / کٲشُر',
    dir: 'rtl',
    speechLang: 'ks-IN',
    previewText: 'کٲشُر – تپش: 28°C | نمی: 65%',
    states: ['Jammu and Kashmir'],
  },
  {
    code: 'sd',
    name: 'Sindhi',
    nativeName: 'सिन्धी / سنڌي',
    dir: 'rtl',
    speechLang: 'sd-IN',
    previewText: 'سنڌي – گرمي پد: 28°C | نمي: 65%',
    states: [],
  },
  {
    code: 'kok',
    name: 'Konkani',
    nativeName: 'कोंकणी',
    dir: 'ltr',
    speechLang: 'kok-IN',
    previewText: 'कोंकणी – तापमान: 28°C | ओलसाण: 65%',
    states: ['Goa'],
  },
  {
    code: 'ne',
    name: 'Nepali',
    nativeName: 'नेपाली',
    dir: 'ltr',
    speechLang: 'ne-IN',
    previewText: 'नेपाली – तापक्रम: 28°C | आर्द्रता: 65%',
    states: ['Sikkim'],
  },
  {
    code: 'mni',
    name: 'Manipuri',
    nativeName: 'মৈতৈলোন্',
    dir: 'ltr',
    speechLang: 'mni-IN',
    previewText: 'মৈতৈলোন্ – শাবা-ইংবা: 28°C | ঈশিং: 65%',
    states: ['Manipur'],
  },
  {
    code: 'brx',
    name: 'Bodo',
    nativeName: 'बड़ो',
    dir: 'ltr',
    speechLang: 'brx-IN',
    previewText: 'बड़ो – दुंहाव: 28°C | दैमा: 65%',
    states: [],
  },
  {
    code: 'doi',
    name: 'Dogri',
    nativeName: 'डोगरी',
    dir: 'ltr',
    speechLang: 'doi-IN',
    previewText: 'डोगरी – तापमान: 28°C | नमी: 65%',
    states: [],
  },
  {
    code: 'mai',
    name: 'Maithili',
    nativeName: 'मैथिली',
    dir: 'ltr',
    speechLang: 'mai-IN',
    previewText: 'मैथिली – तापमान: 28°C | नमी: 65%',
    states: [],
  },
  {
    code: 'sa',
    name: 'Sanskrit',
    nativeName: 'संस्कृतम्',
    dir: 'ltr',
    speechLang: 'sa-IN',
    previewText: 'संस्कृतम् – तापमानम्: 28°C | आर्द्रता: 65%',
    states: [],
  },
  {
    code: 'sat',
    name: 'Santali',
    nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ',
    dir: 'ltr',
    speechLang: 'sat-IN',
    previewText: 'ᱥᱟᱱᱛᱟᱲᱤ – ᱞᱚᱞᱚ: 28°C | ᱥᱤᱛᱩᱝ: 65%',
    states: [],
  },
];

/**
 * Rough geographic bounding boxes for major Indian states to suggest local language
 * cleanly even offline without external geocoding calls.
 */
export function detectStateLanguageFromCoords(lat, lng) {
  if (lat >= 15.8 && lat <= 19.9 && lng >= 77.2 && lng <= 81.3) {
    return { state: 'Telangana', langCode: 'te' };
  }
  if (lat >= 12.6 && lat <= 19.1 && lng >= 76.7 && lng <= 84.8) {
    return { state: 'Andhra Pradesh', langCode: 'te' };
  }
  if (lat >= 8.0 && lat <= 13.5 && lng >= 76.2 && lng <= 80.3) {
    return { state: 'Tamil Nadu', langCode: 'ta' };
  }
  if (lat >= 11.5 && lat <= 18.4 && lng >= 74.0 && lng <= 78.6) {
    return { state: 'Karnataka', langCode: 'kn' };
  }
  if (lat >= 8.1 && lat <= 12.8 && lng >= 74.8 && lng <= 77.4) {
    return { state: 'Kerala', langCode: 'ml' };
  }
  if (lat >= 15.6 && lat <= 22.1 && lng >= 72.6 && lng <= 80.9) {
    return { state: 'Maharashtra', langCode: 'mr' };
  }
  if (lat >= 20.1 && lat <= 24.7 && lng >= 68.1 && lng <= 74.5) {
    return { state: 'Gujarat', langCode: 'gu' };
  }
  if (lat >= 29.5 && lat <= 32.5 && lng >= 73.8 && lng <= 76.9) {
    return { state: 'Punjab', langCode: 'pa' };
  }
  if (lat >= 21.5 && lat <= 27.3 && lng >= 85.8 && lng <= 89.9) {
    return { state: 'West Bengal', langCode: 'bn' };
  }
  if (lat >= 23.0 && lat <= 31.5 && lng >= 74.0 && lng <= 88.0) {
    return { state: 'Hindi Belt', langCode: 'hi' };
  }
  return { state: 'India', langCode: 'en' };
}

export function getLanguageMeta(code) {
  return INDIAN_LANGUAGES.find((l) => l.code === code) || INDIAN_LANGUAGES[0];
}
