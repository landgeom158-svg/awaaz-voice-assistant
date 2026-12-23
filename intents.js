// Awaaz intent engine — pure functions, no DOM, fully testable.
// Understands Hindi (Devanagari), Hinglish (Roman) and simple English.
// Built for people who cannot read: every answer is meant to be SPOKEN.

const HINDI_NUMBERS = {
  "शून्य": 0, "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पाँच": 5, "पांच": 5,
  "छह": 6, "छः": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10,
  "ग्यारह": 11, "बारह": 12, "तेरह": 13, "चौदह": 14, "पंद्रह": 15,
  "सोलह": 16, "सत्रह": 17, "अठारह": 18, "उन्नीस": 19, "बीस": 20,
  "तीस": 30, "चालीस": 40, "पचास": 50, "साठ": 60, "सत्तर": 70,
  "अस्सी": 80, "नब्बे": 90, "सौ": 100, "हज़ार": 1000, "हजार": 1000,
  "ek": 1, "do": 2, "teen": 3, "char": 4, "paanch": 5, "chhah": 6,
  "saat": 7, "aath": 8, "nau": 9, "das": 10, "bees": 20, "sau": 100,
};

const HELPLINES = [
  { keys: ["ambulance", "एम्बुलेंस", "एम्बुलैंस"], name: "एम्बुलेंस", number: "108" },
  { keys: ["police", "पुलिस"], name: "पुलिस", number: "112" },
  { keys: ["fire", "आग", "दमकल"], name: "दमकल (आग)", number: "101" },
  { keys: ["women", "महिला", "औरत"], name: "महिला हेल्पलाइन", number: "1091" },
  { keys: ["child", "बच्चा", "बच्चे"], name: "चाइल्ड हेल्पलाइन", number: "1098" },
  { keys: ["kisan", "किसान", "फसल"], name: "किसान कॉल सेंटर", number: "1800 180 1551" },
  { keys: ["rail", "train", "रेल", "ट्रेन"], name: "रेलवे पूछताछ", number: "139" },
  { keys: ["bank", "बैंक", "धोखा", "fraud", "ठगी"], name: "साइबर धोखा हेल्पलाइन", number: "1930" },
];

function normalize(text) {
  return String(text || "").toLowerCase().replace(/[।,.!?]/g, " ").replace(/\s+/g, " ").trim();
}

function parseNumberToken(token) {
  if (/^\d+$/.test(token)) return parseInt(token, 10);
  if (Object.prototype.hasOwnProperty.call(HINDI_NUMBERS, token)) return HINDI_NUMBERS[token];
  return null;
}

// "पाँच जमा तीन" / "5 plus 3" / "das guna do" -> {a, op, b, result}
function parseMath(text) {
  const t = normalize(text);
  const ops = [
    { words: ["जमा", "plus", "और", "add", "+"], op: "+", fn: (a, b) => a + b, name: "जमा" },
    { words: ["घटा", "minus", "कम", "-"], op: "-", fn: (a, b) => a - b, name: "घटा" },
    { words: ["गुणा", "guna", "times", "x", "*"], op: "*", fn: (a, b) => a * b, name: "गुणा" },
    { words: ["भाग", "divide", "बाँट", "/"], op: "/", fn: (a, b) => (b === 0 ? null : a / b), name: "भाग" },
  ];
  const tokens = t.split(" ");
  for (const { words, op, fn, name } of ops) {
    const idx = tokens.findIndex((tok) => words.includes(tok));
    if (idx > 0 && idx < tokens.length - 1) {
      const a = parseNumberToken(tokens[idx - 1]);
      const b = parseNumberToken(tokens[idx + 1]);
      if (a !== null && b !== null) {
        const result = fn(a, b);
        if (result === null) return { intent: "math", error: "शून्य से भाग नहीं होता।" };
        return { intent: "math", a, op, b, result, spoken: `${a} ${name} ${b} बराबर ${result}` };
      }
    }
  }
  return null;
}

function detectIntent(rawText) {
  const t = normalize(rawText);
  if (!t) return { intent: "empty" };

  const math = parseMath(t);
  if (math) return math;

  for (const h of HELPLINES) {
    if (h.keys.some((k) => t.includes(k))) {
      return { intent: "helpline", name: h.name, number: h.number,
               spoken: `${h.name} का नंबर है ${h.number.split("").join(" ")}` };
    }
  }
  if (/(मदद|madad|help|आपात|emergency|बचाओ)/.test(t)) {
    return { intent: "emergency",
             spoken: "आपातकाल में 112 पर कॉल करें। एम्बुलेंस के लिए 108। पुलिस के लिए भी 112 ही है।" };
  }
  if (/(याद दिला|reminder|yaad dila)/.test(t)) return { intent: "reminder" };
  if (/(समय|time|बजे|baje|घड़ी)/.test(t)) return { intent: "time" };
  if (/(तारीख|date|आज क्या|दिन कौन|tarikh)/.test(t)) return { intent: "date" };
  if (/(दवा|dawa|medicine|गोली)/.test(t)) return { intent: "medicine" };
  if (/(मौसम|mausam|weather|बारिश|गर्मी|ठंड)/.test(t)) return { intent: "weather" };
  if (/(कहानी|kahani|story|सुनाओ)/.test(t)) return { intent: "story" };
  if (/(नमस्ते|namaste|hello|हैलो|राम राम|सलाम)/.test(t)) return { intent: "greeting" };
  if (/(धन्यवाद|shukriya|thank|शुक्रिया)/.test(t)) return { intent: "thanks" };
  if (/(तुम कौन|tum kaun|who are you|तुम्हारा नाम)/.test(t)) return { intent: "identity" };
  if (/(क्या कर सकते|kya kar|मदद कर|options|क्या क्या)/.test(t)) return { intent: "capabilities" };
  return { intent: "unknown", text: t };
}

const STORIES = [
  "एक गाँव में एक बूढ़ा किसान रहता था। उसके पास एक छोटा सा बीज था। सब हँसे, इतने छोटे बीज से क्या होगा? किसान ने रोज़ पानी दिया। एक साल बाद वही बीज सबसे बड़ा पेड़ बन गया, जिसकी छाँव में पूरा गाँव बैठता था। सीख: छोटी शुरुआत, रोज़ की मेहनत, बड़ा फल।",
  "एक चिड़िया रोज़ एक तिनका लाती थी। बारिश आई तो उसका घोंसला सबसे मज़बूत था। सीख: थोड़ा थोड़ा रोज़, यही सबसे बड़ी ताकत है।",
];

function spokenAnswer(detected, now = new Date()) {
  switch (detected.intent) {
    case "time": {
      const h = now.getHours(), m = now.getMinutes();
      const period = h < 12 ? "सुबह" : h < 17 ? "दोपहर" : h < 20 ? "शाम" : "रात";
      const h12 = h % 12 === 0 ? 12 : h % 12;
      return `अभी ${period} के ${h12} बजकर ${m} मिनट हुए हैं।`;
    }
    case "date": {
      const days = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
      const months = ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
      return `आज ${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()} है।`;
    }
    case "greeting": return "नमस्ते! मैं आवाज़ हूँ, आपकी बोलने वाली साथी। बोलिए, मैं सुन रही हूँ। समय, हिसाब, दवा की याद, या मदद का नंबर — कुछ भी पूछिए।";
    case "thanks": return "आपका स्वागत है। मैं हमेशा आपके साथ हूँ।";
    case "identity": return "मैं आवाज़ हूँ। मैं उन लोगों के लिए बनी हूँ जिन्हें पढ़ना नहीं आता, या जिनकी आँखें कमज़ोर हैं। आपको पढ़ना नहीं है, बस बोलना है।";
    case "capabilities": return "मैं ये कर सकती हूँ: समय और तारीख बताना, हिसाब करना, दवा की याद दिलाना, आपातकाल और मदद के नंबर बताना, और कहानी सुनाना। बस बोलिए।";
    case "medicine": return "दवा की याद के लिए बोलिए: याद दिलाओ, फिर दवा का नाम और समय। जैसे: याद दिलाओ सुबह आठ बजे बीपी की गोली।";
    case "weather": return "मौसम की जानकारी के लिए इंटरनेट चाहिए। अभी मैं बिना इंटरनेट के चल रही हूँ, इसलिए मौसम नहीं बता पाऊँगी। लेकिन समय, हिसाब और मदद के नंबर मैं हमेशा बता सकती हूँ।";
    case "story": return STORIES[now.getDate() % STORIES.length];
    case "empty": return "मैं सुन रही हूँ। कुछ बोलिए।";
    case "unknown": return "माफ़ कीजिए, मैं समझ नहीं पाई। आप पूछ सकते हैं: समय क्या है, पाँच जमा तीन, एम्बुलेंस का नंबर, या कहानी सुनाओ।";
    default: return detected.spoken || "";
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { normalize, parseMath, parseNumberToken, detectIntent, spokenAnswer, HELPLINES, STORIES };
}
