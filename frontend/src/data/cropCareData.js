export const CROP_CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Flowers/Nursery', 'Leafy Greens'];
export const GROWTH_STAGES = ['Seedling', 'Vegetative', 'Flowering', 'Fruiting'];

export const CROP_CARE_DATA = [
  {
    id: 'tomato',
    cropKey: 'Tomato',
    category: 'Vegetables',
    emoji: '🍅',
    names: { en: 'Tomato', te: 'టమాటా', hi: 'टमाटर' },
    minHumidity: 55,
    maxHumidity: 80,
    stages: {
      Seedling: {
        minSoil: 55, maxSoil: 75, watering: { en: 'Light misting twice daily (150–250 ml/plant)', te: 'రోజుకు రెండుసార్లు తేలికపాటి నీరు (150–250 ml/మొక్క)', hi: 'दिन में दो बार हल्का छिड़काव (150–250 ml/पौधा)' },
        dayMin: 22, dayMax: 28, nightMin: 16, nightMax: 20, heatStress: 32, coldStress: 12,
        minLight: 600, maxLight: 1400, hrsPerDay: '12–14 hrs/day', shade: { en: '30% shade net at noon', te: 'మధ్యాహ్నం 30% షేడ్ నెట్', hi: 'दोपहर में 30% शेड नेट' },
      },
      Vegetative: {
        minSoil: 50, maxSoil: 72, watering: { en: 'Drip irrigation once daily (500–800 ml/plant)', te: 'రోజుకు ఒకసారి డ్రిప్ నీరు (500–800 ml/మొక్క)', hi: 'दिन में एक बार ड्रिप सिंचाई (500–800 ml/पौधा)' },
        dayMin: 21, dayMax: 29, nightMin: 15, nightMax: 20, heatStress: 33, coldStress: 10,
        minLight: 900, maxLight: 2200, hrsPerDay: '12–16 hrs/day', shade: { en: '25% shade in peak summer', te: 'వేసవిలో 25% నీడ', hi: 'तेज गर्मी में 25% छाया' },
      },
      Flowering: {
        minSoil: 45, maxSoil: 70, watering: { en: 'Steady drip every morning (800–1200 ml/plant)', te: 'ప్రతి ఉదయం క్రమమైన డ్రిప్ (800–1200 ml/మొక్క)', hi: 'हर सुबह नियमित ड्रिप (800–1200 ml/पौधा)' },
        dayMin: 20, dayMax: 28, nightMin: 16, nightMax: 19, heatStress: 31, coldStress: 12,
        minLight: 1200, maxLight: 2500, hrsPerDay: '14–16 hrs/day', shade: { en: 'Avoid sudden heat > 31°C to prevent flower drop', te: 'పూలు రాలకుండా 31°C దాటనివ్వకండి', hi: 'फूल झड़ने से बचाने के लिए 31°C से नीचे रखें' },
      },
      Fruiting: {
        minSoil: 48, maxSoil: 70, watering: { en: 'Consistent moisture; avoid wet-dry swings (cracking)', te: 'స్థిరమైన తేమ ఉంచండి (కాయలు పగలకుండా)', hi: 'नमी स्थिर रखें ताकि फल न फटें' },
        dayMin: 20, dayMax: 29, nightMin: 16, nightMax: 20, heatStress: 32, coldStress: 12,
        minLight: 1400, maxLight: 2600, hrsPerDay: '14–16 hrs/day', shade: { en: 'Full bright polyhouse light', te: 'పూర్తి ప్రకాశవంతమైన పాలీహౌస్ కాంతి', hi: 'पूरी चमकदार पॉलीहाउस रोशनी' },
      },
    },
    waterTips: {
      en: 'Overwatering causes root rot & blossom-end rot; drought curls leaves upward.',
      te: 'అధిక నీరు వేరు కుళ్ళు కలిగిస్తుంది; నీటి కొరత ఆకులను ముడుచుకుపోయేలా చేస్తుంది.',
      hi: 'अधिक पानी से जड़ सड़न होती है; सूखे से पत्तियां ऊपर मुड़ जाती हैं।',
    },
  },
  {
    id: 'chilli',
    cropKey: 'Chilli',
    category: 'Vegetables',
    emoji: '🌶️',
    names: { en: 'Chilli', te: 'మిరప', hi: 'मिर्च' },
    minHumidity: 50,
    maxHumidity: 75,
    stages: {
      Seedling: {
        minSoil: 50, maxSoil: 70, watering: { en: 'Gentle morning watering (150 ml/plant)', te: 'ఉదయం తేలికపాటి నీరు (150 ml/మొక్క)', hi: 'सुबह हल्की सिंचाई (150 ml/पौधा)' },
        dayMin: 22, dayMax: 30, nightMin: 18, nightMax: 22, heatStress: 34, coldStress: 14,
        minLight: 600, maxLight: 1500, hrsPerDay: '12–14 hrs/day', shade: { en: '30% shade during afternoon peak', te: 'మధ్యాహ్నం 30% నీడ', hi: 'दोपहर में 30% छाया' },
      },
      Vegetative: {
        minSoil: 45, maxSoil: 68, watering: { en: 'Drip every 1–2 days (450–650 ml/plant)', te: 'ప్రతి 1–2 రోజులకు డ్రిప్ (450–650 ml/మొక్క)', hi: 'हर 1–2 दिन में ड्रिप (450–650 ml/पौधा)' },
        dayMin: 22, dayMax: 32, nightMin: 18, nightMax: 23, heatStress: 35, coldStress: 13,
        minLight: 1000, maxLight: 2200, hrsPerDay: '12–15 hrs/day', shade: { en: 'Open sun / 20% diffused sheet', te: '20% డిఫ్యూజ్డ్ కాంతి', hi: '20% विसरित धूप' },
      },
      Flowering: {
        minSoil: 42, maxSoil: 65, watering: { en: 'Moderate drip; avoid waterlogging', te: 'మితమైన డ్రిప్; నీరు నిలవనీయకండి', hi: 'मध्यम ड्रिप; जलभराव से बचें' },
        dayMin: 21, dayMax: 30, nightMin: 17, nightMax: 22, heatStress: 34, coldStress: 13,
        minLight: 1100, maxLight: 2400, hrsPerDay: '13–15 hrs/day', shade: { en: 'Good airflow reduces thrips & flower drop', te: 'మంచి గాలి ప్రసరణ పూలు రాలడాన్ని తగ్గిస్తుంది', hi: 'अच्छी हवा फूल झड़ना रोकती है' },
      },
      Fruiting: {
        minSoil: 45, maxSoil: 68, watering: { en: 'Regular drip every morning (600–800 ml/plant)', te: 'ప్రతి ఉదయం డ్రిప్ (600–800 ml/మొక్క)', hi: 'हर सुबह नियमित ड्रिप (600–800 ml/पौधा)' },
        dayMin: 22, dayMax: 32, nightMin: 18, nightMax: 22, heatStress: 35, coldStress: 14,
        minLight: 1200, maxLight: 2500, hrsPerDay: '14 hrs/day', shade: { en: 'Full light boosts capsaicin & color', te: 'పూర్తి కాంతి మిరప రంగును పెంచుతుంది', hi: 'तेज रोशनी से रंग और गुणवत्ता बढ़ती है' },
      },
    },
    waterTips: {
      en: 'Chilli dislikes standing water; keep soil moist but well-drained.',
      te: 'మిరపకు నీరు నిల్వ ఉండటం మంచిది కాదు; నేల తేమగా ఉండి నీరు బయటకు పోవాలి.',
      hi: 'मिर्च को खड़ा पानी पसंद नहीं; मिट्टी नम पर जल-निकासी युक्त रखें।',
    },
  },
  {
    id: 'capsicum',
    cropKey: 'Capsicum',
    category: 'Vegetables',
    emoji: '🫑',
    names: { en: 'Capsicum (Bell Pepper)', te: 'క్యాప్సికం (బెంగళూరు మిర్చి)', hi: 'शिमला मिर्च' },
    minHumidity: 60,
    maxHumidity: 80,
    stages: {
      Seedling: {
        minSoil: 55, maxSoil: 75, watering: { en: 'Fine mist 2x/day (150 ml/plant)', te: 'రోజుకు 2 సార్లు మిస్ట్ నీరు', hi: 'दिन में 2 बार हल्का स्प्रे' },
        dayMin: 21, dayMax: 27, nightMin: 16, nightMax: 20, heatStress: 31, coldStress: 12,
        minLight: 700, maxLight: 1500, hrsPerDay: '12–14 hrs/day', shade: { en: '35% shade net', te: '35% షేడ్ నెట్', hi: '35% शेड नेट' },
      },
      Vegetative: {
        minSoil: 52, maxSoil: 72, watering: { en: 'Drip 600–900 ml/plant daily', te: 'రోజుకు 600–900 ml డ్రిప్', hi: 'प्रतिदिन 600–900 ml ड्रिप' },
        dayMin: 21, dayMax: 28, nightMin: 16, nightMax: 19, heatStress: 31, coldStress: 12,
        minLight: 1000, maxLight: 2200, hrsPerDay: '12–14 hrs/day', shade: { en: '30% shade net in hot afternoons', te: 'మధ్యాహ్నం 30% నీడ', hi: 'गर्म दोपहर में 30% छाया' },
      },
      Flowering: {
        minSoil: 50, maxSoil: 70, watering: { en: 'Drip 900–1200 ml/plant/day', te: 'రోజుకు 900–1200 ml డ్రిప్', hi: 'प्रतिदिन 900–1200 ml ड्रिप' },
        dayMin: 20, dayMax: 26, nightMin: 15, nightMax: 18, heatStress: 30, coldStress: 12,
        minLight: 1100, maxLight: 2300, hrsPerDay: '13–15 hrs/day', shade: { en: 'Diffused light prevents sunscald', te: 'సన్ స్కాల్డ్ రాకుండా డిఫ్యూజ్డ్ కాంతి', hi: 'सनबर्न से बचने के लिए छनी हुई धूप' },
      },
      Fruiting: {
        minSoil: 52, maxSoil: 75, watering: { en: 'Split drip morning & noon (1.2 L/plant)', te: 'ఉదయం & మధ్యాహ్నం విభజించి డ్రిప్ (1.2 L)', hi: 'सुबह और दोपहर में ड्रिप (1.2 L/पौधा)' },
        dayMin: 20, dayMax: 27, nightMin: 15, nightMax: 19, heatStress: 30, coldStress: 12,
        minLight: 1200, maxLight: 2400, hrsPerDay: '14 hrs/day', shade: { en: '25–30% shade prevents fruit scald', te: 'కాయలు కాలకుండా 25–30% నీడ', hi: 'फल झुलसने से बचाने को 25–30% छाया' },
      },
    },
    waterTips: {
      en: 'Keep root zone uniformly moist; dry spikes cause blossom-end rot.',
      te: 'వేర్ల వద్ద సమానమైన తేమ ఉంచండి; ఎండిపోతే కాయలు కుళ్ళుతాయి.',
      hi: 'जड़ों में समान नमी रखें; सूखे से फल सड़ने लगते हैं।',
    },
  },
  {
    id: 'cucumber',
    cropKey: 'Cucumber',
    category: 'Vegetables',
    emoji: '🥒',
    names: { en: 'Cucumber', te: 'దోసకాయ', hi: 'खीरा' },
    minHumidity: 65,
    maxHumidity: 85,
    stages: {
      Seedling: {
        minSoil: 58, maxSoil: 78, watering: { en: 'Gentle watering twice daily', te: 'రోజుకు రెండుసార్లు తేలికపాటి నీరు', hi: 'दिन में दो बार हल्की सिंचाई' },
        dayMin: 22, dayMax: 29, nightMin: 18, nightMax: 22, heatStress: 34, coldStress: 14,
        minLight: 700, maxLight: 1600, hrsPerDay: '12–14 hrs/day', shade: { en: '25% shade net', te: '25% షేడ్ నెట్', hi: '25% शेड नेट' },
      },
      Vegetative: {
        minSoil: 55, maxSoil: 78, watering: { en: 'Drip 1–1.5 L/plant/day', te: 'రోజుకు 1–1.5 L డ్రిప్', hi: 'प्रतिदिन 1–1.5 L ड्रिप' },
        dayMin: 22, dayMax: 30, nightMin: 18, nightMax: 22, heatStress: 34, coldStress: 14,
        minLight: 1000, maxLight: 2400, hrsPerDay: '13–15 hrs/day', shade: { en: 'Bright light for strong vine growth', te: 'బలమైన తీగకు మంచి కాంతి', hi: 'मजबूत बेल के लिए तेज रोशनी' },
      },
      Flowering: {
        minSoil: 58, maxSoil: 80, watering: { en: 'Drip 1.5–2 L/plant/day', te: 'రోజుకు 1.5–2 L డ్రిప్', hi: 'प्रतिदिन 1.5–2 L ड्रिप' },
        dayMin: 21, dayMax: 29, nightMin: 18, nightMax: 21, heatStress: 33, coldStress: 14,
        minLight: 1200, maxLight: 2500, hrsPerDay: '14 hrs/day', shade: { en: 'Full light; avoid cold drafts', te: 'పూర్తి కాంతి; చల్లని గాలులు తగలకుండా ఉంచండి', hi: 'पूरी रोशनी; ठंडी हवा से बचाएं' },
      },
      Fruiting: {
        minSoil: 60, maxSoil: 82, watering: { en: 'High water demand (2–2.5 L/plant/day)', te: 'అధిక నీటి అవసరం (2–2.5 L/మొక్క)', hi: 'अधिक पानी की जरूरत (2–2.5 L/पौधा)' },
        dayMin: 21, dayMax: 30, nightMin: 18, nightMax: 21, heatStress: 34, coldStress: 14,
        minLight: 1300, maxLight: 2600, hrsPerDay: '14–16 hrs/day', shade: { en: '20% shade only above 33°C', te: '33°C దాటితేనే 20% నీడ', hi: '33°C से ऊपर होने पर 20% छाया' },
      },
    },
    waterTips: {
      en: 'Drought stress makes cucumbers bitter; maintain steady soil moisture.',
      te: 'నీటి కొరత వల్ల దోసకాయలు చేదుగా మారుతాయి; స్థిరమైన తేమ ఉంచండి.',
      hi: 'पानी की कमी से खीरा कड़वा हो जाता है; नमी लगातार बनाए रखें।',
    },
  },
  {
    id: 'spinach',
    cropKey: 'Leafy Greens',
    category: 'Leafy Greens',
    emoji: '🥬',
    names: { en: 'Spinach (Palak)', te: 'పాలకూర', hi: 'पालक' },
    minHumidity: 60,
    maxHumidity: 85,
    stages: {
      Seedling: {
        minSoil: 60, maxSoil: 80, watering: { en: 'Frequent fine misting; never dry topsoil', te: 'పైమట్టి ఎండిపోకుండా తేలికపాటి నీరు', hi: 'ऊपरी मिट्टी नम रखने को हल्का छिड़काव' },
        dayMin: 15, dayMax: 23, nightMin: 10, nightMax: 15, heatStress: 28, coldStress: 6,
        minLight: 450, maxLight: 1200, hrsPerDay: '10–12 hrs/day', shade: { en: '40% shade in warm weather', te: 'వేడిలో 40% నీడ', hi: 'गर्मी में 40% छाया' },
      },
      Vegetative: {
        minSoil: 55, maxSoil: 78, watering: { en: 'Every 1–2 days shallow irrigation', te: 'ప్రతి 1–2 రోజులకు తేలికపాటి తడి', hi: 'हर 1–2 दिन में हल्की सिंचाई' },
        dayMin: 15, dayMax: 24, nightMin: 10, nightMax: 16, heatStress: 28, coldStress: 5,
        minLight: 550, maxLight: 1600, hrsPerDay: '10–12 hrs/day', shade: { en: '35% shade prevents premature bolting', te: 'విత్తనాలు త్వరగా రాకుండా 35% నీడ', hi: 'जल्दी फूल आने से रोकने को 35% छाया' },
      },
      Flowering: {
        minSoil: 50, maxSoil: 72, watering: { en: 'Light morning watering', te: 'ఉదయం తేలికపాటి నీరు', hi: 'सुबह हल्की सिंचाई' },
        dayMin: 16, dayMax: 25, nightMin: 11, nightMax: 16, heatStress: 29, coldStress: 6,
        minLight: 600, maxLight: 1700, hrsPerDay: '12 hrs/day', shade: { en: 'Cool temperature keeps leaves tender', te: 'చల్లని ఉష్ణోగ్రత ఆకులను మృదువుగా ఉంచుతుంది', hi: 'ठंडा तापमान पत्तियों को नरम रखता है' },
      },
      Fruiting: {
        minSoil: 50, maxSoil: 70, watering: { en: 'Moderate watering for seed set', te: 'మితమైన నీరు', hi: 'मध्यम सिंचाई' },
        dayMin: 16, dayMax: 26, nightMin: 12, nightMax: 17, heatStress: 30, coldStress: 6,
        minLight: 600, maxLight: 1800, hrsPerDay: '12 hrs/day', shade: { en: '30% shade', te: '30% నీడ', hi: '30% छाया' },
      },
    },
    waterTips: {
      en: 'Keep top 10 cm moist; avoid overhead soaking at night to prevent mildew.',
      te: 'రాత్రిపూట ఆకులపై నీరు చల్లకండి; బూజు తెగులు రాకుండా చూడండి.',
      hi: 'रात में पत्तियों पर पानी न डालें ताकि फफूंद न लगे।',
    },
  },
  {
    id: 'coriander',
    cropKey: 'Leafy Greens',
    category: 'Leafy Greens',
    emoji: '🌿',
    names: { en: 'Coriander', te: 'కొత్తిమీర', hi: 'धनिया' },
    minHumidity: 55,
    maxHumidity: 80,
    stages: {
      Seedling: {
        minSoil: 55, maxSoil: 75, watering: { en: 'Light spray daily for germination', te: 'మొలకల కోసం రోజూ తేలికపాటి స్ప్రే', hi: 'अंकुरण के लिए रोज हल्का छिड़काव' },
        dayMin: 16, dayMax: 25, nightMin: 12, nightMax: 17, heatStress: 29, coldStress: 8,
        minLight: 450, maxLight: 1300, hrsPerDay: '10–12 hrs/day', shade: { en: '40% shade net', te: '40% షేడ్ నెట్', hi: '40% शेड नेट' },
      },
      Vegetative: {
        minSoil: 50, maxSoil: 72, watering: { en: 'Every 2 days light drip', te: 'ప్రతి 2 రోజులకు తేలికపాటి డ్రిప్', hi: 'हर 2 दिन में हल्की ड्रिप' },
        dayMin: 16, dayMax: 26, nightMin: 12, nightMax: 17, heatStress: 30, coldStress: 8,
        minLight: 550, maxLight: 1600, hrsPerDay: '11–13 hrs/day', shade: { en: '35% shade keeps foliage lush', te: 'ఆకులు పచ్చగా ఉండటానికి 35% నీడ', hi: 'हरी पत्तियों के लिए 35% छाया' },
      },
      Flowering: {
        minSoil: 45, maxSoil: 68, watering: { en: 'Moderate watering', te: 'మితమైన నీరు', hi: 'मध्यम सिंचाई' },
        dayMin: 18, dayMax: 27, nightMin: 12, nightMax: 18, heatStress: 31, coldStress: 8,
        minLight: 700, maxLight: 1800, hrsPerDay: '12 hrs/day', shade: { en: '25% shade', te: '25% నీడ', hi: '25% छाया' },
      },
      Fruiting: {
        minSoil: 40, maxSoil: 62, watering: { en: 'Reduce water as seeds mature', te: 'విత్తనాలు ముదిరే కొద్దీ నీరు తగ్గించండి', hi: 'बीज पकने पर पानी कम करें' },
        dayMin: 18, dayMax: 28, nightMin: 13, nightMax: 18, heatStress: 32, coldStress: 8,
        minLight: 800, maxLight: 2000, hrsPerDay: '12 hrs/day', shade: { en: 'Minimal shade', te: 'తక్కువ నీడ', hi: 'कम छाया' },
      },
    },
    waterTips: {
      en: 'Waterlogged soil yellows coriander leaves rapidly.',
      te: 'నీరు నిలిస్తే కొత్తిమీర ఆకులు త్వరగా పసుపు రంగులోకి మారుతాయి.',
      hi: 'जलभराव से धनिया की पत्तियां जल्दी पीली पड़ जाती हैं।',
    },
  },
  {
    id: 'strawberry',
    cropKey: 'Strawberry',
    category: 'Fruits',
    emoji: '🍓',
    names: { en: 'Strawberry', te: 'స్ట్రాబెర్రీ', hi: 'स्ट्रॉबेरी' },
    minHumidity: 60,
    maxHumidity: 78,
    stages: {
      Seedling: {
        minSoil: 55, maxSoil: 72, watering: { en: 'Drip 200–300 ml/plant/day', te: 'రోజుకు 200–300 ml డ్రిప్', hi: 'प्रतिदिन 200–300 ml ड्रिप' },
        dayMin: 16, dayMax: 24, nightMin: 10, nightMax: 15, heatStress: 28, coldStress: 5,
        minLight: 700, maxLight: 1600, hrsPerDay: '12–14 hrs/day', shade: { en: '30% shade during hot hours', te: 'ఎండ సమయంలో 30% నీడ', hi: 'तेज धूप में 30% छाया' },
      },
      Vegetative: {
        minSoil: 52, maxSoil: 70, watering: { en: 'Drip 350–500 ml/plant/day', te: 'రోజుకు 350–500 ml డ్రిప్', hi: 'प्रतिदिन 350–500 ml ड्रिप' },
        dayMin: 18, dayMax: 25, nightMin: 10, nightMax: 15, heatStress: 28, coldStress: 4,
        minLight: 900, maxLight: 2000, hrsPerDay: '12–14 hrs/day', shade: { en: '25% shade net', te: '25% షేడ్ నెట్', hi: '25% शेड नेट' },
      },
      Flowering: {
        minSoil: 55, maxSoil: 72, watering: { en: 'Morning drip only; keep flowers dry', te: 'ఉదయం మాత్రమే డ్రిప్; పూలు తడవకూడదు', hi: 'केवल सुबह ड्रिप; फूलों को सूखा रखें' },
        dayMin: 16, dayMax: 23, nightMin: 9, nightMax: 13, heatStress: 27, coldStress: 4,
        minLight: 1100, maxLight: 2200, hrsPerDay: '13–15 hrs/day', shade: { en: 'Bright cool greenhouse', te: 'చల్లని ప్రకాశవంతమైన గ్రీన్‌హౌస్', hi: 'ठंडा और चमकदार ग्रीनहाउस' },
      },
      Fruiting: {
        minSoil: 55, maxSoil: 74, watering: { en: 'Steady drip 500–700 ml/plant/day', te: 'రోజుకు 500–700 ml స్థిరమైన డ్రిప్', hi: 'प्रतिदिन 500–700 ml नियमित ड्रिप' },
        dayMin: 16, dayMax: 24, nightMin: 8, nightMax: 12, heatStress: 28, coldStress: 4,
        minLight: 1200, maxLight: 2400, hrsPerDay: '14 hrs/day', shade: { en: 'Cool nights increase berry sweetness', te: 'చల్లని రాత్రులు పండ్ల తీపిని పెంచుతాయి', hi: 'ठंडी रातें फलों की मिठास बढ़ाती हैं' },
      },
    },
    waterTips: {
      en: 'Avoid wetting berries directly; use mulch + drip to prevent gray mold.',
      te: 'పండ్లపై నేరుగా నీరు పడకుండా డ్రిప్ & మల్చింగ్ వాడండి.',
      hi: 'फलों पर सीधे पानी न डालें; फफूंद से बचने को ड्रिप और मल्चिंग करें।',
    },
  },
  {
    id: 'banana',
    cropKey: 'Banana',
    category: 'Fruits',
    emoji: '🍌',
    names: { en: 'Banana (Tissue Culture)', te: 'అరటి', hi: 'केला' },
    minHumidity: 65,
    maxHumidity: 85,
    stages: {
      Seedling: {
        minSoil: 60, maxSoil: 80, watering: { en: 'Daily light drip (1–2 L/plant)', te: 'రోజూ 1–2 L డ్రిప్', hi: 'रोज 1–2 L हल्की ड्रिप' },
        dayMin: 24, dayMax: 31, nightMin: 18, nightMax: 23, heatStress: 36, coldStress: 13,
        minLight: 600, maxLight: 1500, hrsPerDay: '12 hrs/day', shade: { en: '50% shade in hardening nursery', te: 'నర్సరీలో 50% నీడ', hi: 'नर्सरी में 50% छाया' },
      },
      Vegetative: {
        minSoil: 58, maxSoil: 80, watering: { en: 'High moisture (6–10 L/plant/day)', te: 'రోజుకు 6–10 L డ్రిప్', hi: 'प्रतिदिन 6–10 L ड्रिप' },
        dayMin: 25, dayMax: 33, nightMin: 19, nightMax: 24, heatStress: 37, coldStress: 12,
        minLight: 1200, maxLight: 2600, hrsPerDay: '12–14 hrs/day', shade: { en: 'Full sun', te: 'పూర్తి ఎండ', hi: 'पूरी धूप' },
      },
      Flowering: {
        minSoil: 60, maxSoil: 82, watering: { en: '10–14 L/plant/day; zero drought tolerance', te: 'రోజుకు 10–14 L; నీటి కొరత రాకూడదు', hi: 'प्रतिदिन 10–14 L; सूखा न पड़ने दें' },
        dayMin: 24, dayMax: 32, nightMin: 19, nightMax: 24, heatStress: 37, coldStress: 13,
        minLight: 1300, maxLight: 2600, hrsPerDay: '12–14 hrs/day', shade: { en: 'Full sun', te: 'పూర్తి ఎండ', hi: 'पूरी धूप' },
      },
      Fruiting: {
        minSoil: 58, maxSoil: 78, watering: { en: '8–12 L/plant/day until bunch fill', te: 'గెలలు నిండే వరకు 8–12 L/రోజు', hi: 'घौद भरने तक 8–12 L/दिन' },
        dayMin: 24, dayMax: 32, nightMin: 18, nightMax: 23, heatStress: 36, coldStress: 13,
        minLight: 1200, maxLight: 2500, hrsPerDay: '12 hrs/day', shade: { en: 'Bunch cover protects skin quality', te: 'గెలలకు కవర్ వాడటం మంచిది', hi: 'घौद कवर से फल की चमक बढ़ती है' },
      },
    },
    waterTips: {
      en: 'Banana has shallow roots; consistent daily drip is better than flood irrigation.',
      te: 'అరటి వేర్లు పైపైనే ఉంటాయి; వరద పారుదల కంటే రోజువారీ డ్రిప్ ఉత్తమం.',
      hi: 'केले की जड़ें उथली होती हैं; बाढ़ सिंचाई से बेहतर दैनिक ड्रिप है।',
    },
  },
  {
    id: 'rose',
    cropKey: 'Rose',
    category: 'Flowers/Nursery',
    emoji: '🌹',
    names: { en: 'Dutch Rose', te: 'డచ్ గులాబీ', hi: 'डच गुलाब' },
    minHumidity: 60,
    maxHumidity: 80,
    stages: {
      Seedling: {
        minSoil: 55, maxSoil: 74, watering: { en: 'Light overhead mist + drip (300 ml)', te: 'తేలికపాటి మిస్ట్ + డ్రిప్ (300 ml)', hi: 'हल्का मिस्ट + ड्रिप (300 ml)' },
        dayMin: 20, dayMax: 27, nightMin: 15, nightMax: 18, heatStress: 31, coldStress: 10,
        minLight: 700, maxLight: 1600, hrsPerDay: '12–14 hrs/day', shade: { en: '35% shade net', te: '35% షేడ్ నెట్', hi: '35% शेड नेट' },
      },
      Vegetative: {
        minSoil: 52, maxSoil: 74, watering: { en: 'Drip 600–800 ml/plant/day', te: 'రోజుకు 600–800 ml డ్రిప్', hi: 'प्रतिदिन 600–800 ml ड्रिप' },
        dayMin: 20, dayMax: 28, nightMin: 15, nightMax: 18, heatStress: 31, coldStress: 10,
        minLight: 1000, maxLight: 2400, hrsPerDay: '14 hrs/day', shade: { en: '30% thermal shade screen at noon', te: 'మధ్యాహ్నం 30% షేడ్ స్క్రీన్', hi: 'दोपहर में 30% शेड स्क्रीन' },
      },
      Flowering: {
        minSoil: 50, maxSoil: 72, watering: { en: 'Drip 800–1000 ml/plant/day; avoid wetting buds', te: 'మొగ్గలు తడవకుండా 800–1000 ml డ్రిప్', hi: 'कलियों को भिगोए बिना 800–1000 ml ड्रिप' },
        dayMin: 18, dayMax: 26, nightMin: 14, nightMax: 17, heatStress: 30, coldStress: 10,
        minLight: 1200, maxLight: 2600, hrsPerDay: '14–16 hrs/day', shade: { en: '25% shade preserves petal color', te: 'రెక్కల రంగు కోసం 25% నీడ', hi: 'पंखुड़ियों के रंग के लिए 25% छाया' },
      },
      Fruiting: {
        minSoil: 50, maxSoil: 70, watering: { en: 'Post-harvest flush drip 700 ml/day', te: 'కోత తర్వాత రోజుకు 700 ml డ్రిప్', hi: 'कटाई के बाद 700 ml/दिन ड्रिप' },
        dayMin: 19, dayMax: 27, nightMin: 14, nightMax: 18, heatStress: 30, coldStress: 10,
        minLight: 1100, maxLight: 2400, hrsPerDay: '14 hrs/day', shade: { en: '25% shade', te: '25% నీడ', hi: '25% छाया' },
      },
    },
    waterTips: {
      en: 'Keep foliage dry before sunset to prevent powdery mildew and botrytis.',
      te: 'సూర్యాస్తమయానికి ముందే ఆకులు ఆరిపోయేలా చూసుకోండి.',
      hi: 'सूर्यास्त से पहले पत्तियों को सूखा रखें ताकि फफूंद न लगे।',
    },
  },
  {
    id: 'marigold',
    cropKey: 'Rose',
    category: 'Flowers/Nursery',
    emoji: '🌼',
    names: { en: 'Marigold', te: 'బంతి పువ్వు', hi: 'गेंदा' },
    minHumidity: 50,
    maxHumidity: 75,
    stages: {
      Seedling: {
        minSoil: 50, maxSoil: 70, watering: { en: 'Gentle morning spray (150 ml/plant)', te: 'ఉదయం తేలికపాటి నీరు (150 ml)', hi: 'सुबह हल्का छिड़काव (150 ml)' },
        dayMin: 20, dayMax: 28, nightMin: 14, nightMax: 19, heatStress: 33, coldStress: 10,
        minLight: 700, maxLight: 1800, hrsPerDay: '12–14 hrs/day', shade: { en: '25% shade during transplanting', te: 'నాటే సమయంలో 25% నీడ', hi: 'रोपाई के समय 25% छाया' },
      },
      Vegetative: {
        minSoil: 45, maxSoil: 68, watering: { en: 'Every 2 days (400–600 ml/plant)', te: 'ప్రతి 2 రోజులకు 400–600 ml', hi: 'हर 2 दिन में 400–600 ml' },
        dayMin: 19, dayMax: 29, nightMin: 14, nightMax: 19, heatStress: 34, coldStress: 9,
        minLight: 1000, maxLight: 2400, hrsPerDay: '12–14 hrs/day', shade: { en: 'Full bright light for bushy branching', te: 'మంచి కొమ్మల కోసం పూర్తి కాంతి', hi: 'घनी शाखाओं के लिए तेज धूप' },
      },
      Flowering: {
        minSoil: 45, maxSoil: 65, watering: { en: 'Base drip every 1–2 days; keep blooms dry', te: 'పూలు తడవకుండా మొదట్లో డ్రిప్', hi: 'फूलों को भिगोए बिना जड़ में ड्रिप' },
        dayMin: 18, dayMax: 28, nightMin: 13, nightMax: 18, heatStress: 33, coldStress: 9,
        minLight: 1200, maxLight: 2600, hrsPerDay: '13–15 hrs/day', shade: { en: 'Full sun boosts flower size', te: 'పూర్తి ఎండ పువ్వుల పరిమాణాన్ని పెంచుతుంది', hi: 'पूरी धूप से फूल बड़े आते हैं' },
      },
      Fruiting: {
        minSoil: 40, maxSoil: 60, watering: { en: 'Light irrigation for seed maturity', te: 'విత్తనాల కోసం తక్కువ నీరు', hi: 'बीज पकने पर हल्की सिंचाई' },
        dayMin: 19, dayMax: 29, nightMin: 13, nightMax: 18, heatStress: 34, coldStress: 9,
        minLight: 1200, maxLight: 2500, hrsPerDay: '12–14 hrs/day', shade: { en: 'Full sun', te: 'పూర్తి ఎండ', hi: 'पूरी धूप' },
      },
    },
    waterTips: {
      en: 'Avoid overwatering mature plants; allow top 2 cm of soil to dry slightly.',
      te: 'పెరిగిన మొక్కలకు ఎక్కువ నీరు పోయకండి; పై మట్టి కొద్దిగా ఆరనివ్వండి.',
      hi: 'बड़े पौधों में अधिक पानी न दें; ऊपरी 2 cm मिट्टी हल्की सूखने दें।',
    },
  },
];
