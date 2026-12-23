const assert = require("assert");
const { normalize, parseMath, detectIntent, spokenAnswer } = require("../intents.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("ok -", name); }

check("normalize strips punctuation", () => assert.strictEqual(normalize("नमस्ते।"), "नमस्ते"));
check("hindi math words", () => assert.strictEqual(parseMath("पाँच जमा तीन").result, 8));
check("hinglish math", () => assert.strictEqual(parseMath("das guna do").result, 20));
check("digit math", () => assert.strictEqual(parseMath("50 minus 8").result, 42));
check("division by zero safe", () => assert.ok(parseMath("पाँच भाग शून्य").error));
check("non-math returns null", () => assert.strictEqual(parseMath("नमस्ते दोस्त"), null));
check("ambulance helpline", () => assert.strictEqual(detectIntent("एम्बुलेंस का नंबर").number, "108"));
check("police helpline", () => assert.strictEqual(detectIntent("police number").number, "112"));
check("kisan helpline", () => assert.strictEqual(detectIntent("किसान हेल्पलाइन").name, "किसान कॉल सेंटर"));
check("fraud helpline", () => assert.strictEqual(detectIntent("बैंक में धोखा हुआ").number, "1930"));
check("emergency intent", () => assert.strictEqual(detectIntent("मदद करो").intent, "emergency"));
check("time intent hindi", () => assert.strictEqual(detectIntent("समय क्या है").intent, "time"));
check("time intent hinglish", () => assert.strictEqual(detectIntent("time kya hai").intent, "time"));
check("date intent", () => assert.strictEqual(detectIntent("आज तारीख क्या है").intent, "date"));
check("medicine intent", () => assert.strictEqual(detectIntent("दवा कब लेनी है").intent, "medicine"));
check("reminder intent", () => assert.strictEqual(detectIntent("याद दिलाओ सुबह आठ बजे गोली").intent, "reminder"));
check("story intent", () => assert.strictEqual(detectIntent("कहानी सुनाओ").intent, "story"));
check("greeting intent", () => assert.strictEqual(detectIntent("नमस्ते").intent, "greeting"));
check("identity intent", () => assert.strictEqual(detectIntent("तुम कौन हो").intent, "identity"));
check("unknown is kind", () => assert.strictEqual(detectIntent("xyzzy").intent, "unknown"));
check("empty intent", () => assert.strictEqual(detectIntent("").intent, "empty"));
check("spoken time mentions period", () => {
  const s = spokenAnswer({ intent: "time" }, new Date(2026, 11, 22, 9, 30));
  assert.ok(s.includes("सुबह") && s.includes("9"));
});
check("spoken date hindi day", () => {
  const s = spokenAnswer({ intent: "date" }, new Date(2026, 11, 22));
  assert.ok(s.includes("दिसंबर"));
});
check("spoken unknown guides user", () => assert.ok(spokenAnswer({ intent: "unknown" }).includes("समय")));
check("spoken emergency has 112", () => assert.ok(detectIntent("बचाओ").spoken.includes("112")));

console.log(`\n${passed} tests passed`);
