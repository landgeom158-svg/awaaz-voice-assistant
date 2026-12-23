// Awaaz — voice-first Hindi assistant. No reading needed.
// Speech in: Web Speech Recognition (hi-IN) when available.
// Speech out: Speech Synthesis (hi-IN). Big tiles work without voice too.
(function () {
  "use strict";
  var answerEl = document.getElementById("answer");
  var heardEl = document.getElementById("heard");
  var micBtn = document.getElementById("mic");
  var micLabel = document.getElementById("mic-label");
  var KEY = "awaaz-reminders";

  function speak(text) {
    answerEl.textContent = text;
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = "hi-IN";
        u.rate = 0.92;
        var voices = window.speechSynthesis.getVoices();
        for (var i = 0; i < voices.length; i++) {
          if (voices[i].lang && voices[i].lang.indexOf("hi") === 0) { u.voice = voices[i]; break; }
        }
        window.speechSynthesis.speak(u);
      }
    } catch (e) { /* text answer still shown big */ }
  }

  function loadReminders() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function saveReminders(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }
  function renderReminders() {
    var list = loadReminders();
    var ul = document.getElementById("reminder-list");
    ul.textContent = "";
    list.forEach(function (item, idx) {
      var li = document.createElement("li");
      var span = document.createElement("span");
      span.textContent = "💊 " + item;
      var del = document.createElement("button");
      del.textContent = "✕";
      del.setAttribute("aria-label", "हटाएँ");
      del.addEventListener("click", function () {
        var next = loadReminders();
        next.splice(idx, 1);
        saveReminders(next);
        renderReminders();
        speak("याद हटा दी गई।");
      });
      li.appendChild(span);
      li.appendChild(del);
      ul.appendChild(li);
    });
  }
  function addReminder(text) {
    var clean = String(text || "").trim();
    if (!clean) { speak("पहले दवा का नाम और समय बोलिए या लिखिए।"); return; }
    var list = loadReminders();
    list.push(clean);
    saveReminders(list);
    renderReminders();
    speak("ठीक है, याद रख लिया: " + clean);
  }

  function handle(rawText) {
    heardEl.textContent = rawText ? "आपने कहा: " + rawText : "";
    var detected = detectIntent(rawText);
    if (detected.intent === "reminder") {
      var rest = normalize(rawText).replace(/याद दिलाओ|याद दिला|reminder|yaad dilao/g, "").trim();
      if (rest.length > 2) { addReminder(rest); return; }
    }
    speak(spokenAnswer(detected, new Date()));
  }

  document.querySelectorAll(".tile").forEach(function (tile) {
    tile.addEventListener("click", function () { handle(tile.getAttribute("data-say")); });
  });
  document.getElementById("reminder-add").addEventListener("click", function () {
    var input = document.getElementById("reminder-text");
    addReminder(input.value);
    input.value = "";
  });

  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (Recognition) {
    var rec = new Recognition();
    rec.lang = "hi-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    micBtn.addEventListener("click", function () {
      try {
        micBtn.classList.add("listening");
        micLabel.textContent = "सुन रही हूँ… बोलिए";
        rec.start();
      } catch (e) {
        micBtn.classList.remove("listening");
        micLabel.textContent = "दबाकर बोलिए";
      }
    });
    rec.onresult = function (event) {
      var text = event.results[0][0].transcript;
      handle(text);
    };
    rec.onend = function () {
      micBtn.classList.remove("listening");
      micLabel.textContent = "दबाकर बोलिए";
    };
    rec.onerror = function () {
      micBtn.classList.remove("listening");
      micLabel.textContent = "दबाकर बोलिए";
      speak("आवाज़ सुनाई नहीं दी। फिर से बटन दबाकर बोलिए, या नीचे वाले बड़े बटन दबाइए।");
    };
  } else {
    micBtn.addEventListener("click", function () {
      speak("इस फोन में बोलकर सुनना उपलब्ध नहीं है। नीचे वाले बड़े बटन दबाइए, मैं बोलकर जवाब दूँगी।");
    });
  }

  renderReminders();
})();
