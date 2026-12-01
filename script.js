/* =========================================================
   إعدادات الربط مع Google Sheets (Apps Script)
   ضع رابط الـ Web App الناتج بعد نشر ملف Code.gs هنا
   ========================================================= */
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxxleIlnT5blh496104m0DuivBEt8qZjLtxO6ehzKmIy7UZGZAN3fZqVpOOZvX-JrTk/exec"; // مثال: "https://script.google.com/macros/s/AKfycbxxleIlnT5blh496104m0DuivBEt8qZjLtxO6ehzKmIy7UZGZAN3fZqVpOOZvX-JrTk/exec"

/* =========================================================
   بيانات الأنابيب المعملية والهدايا الخاصة بكل لون
   ========================================================= */
const LAB_TUBES = [
  {
    id: "red",
    name: "الأنبوب الأحمر",
    capColor: "#dc2626",
    capDark: "#991b1b",
    liquidColor: "#ef4444",
    liquidDark: "#b91c1c",
    badgeBg: "#dc2626",
    prizes: [
      "تحليل نقرس مجاني",
      "تحليل كالسيوم مجاني",
      "تحليل وظائف كلى Creat مجاني",
      "تحليل إنزيمات كبد ALT مجاني"
    ]
  },
  {
    id: "yellow",
    name: "الأنبوب الأصفر",
    capColor: "#eab308",
    capDark: "#a16207",
    liquidColor: "#facc15",
    liquidDark: "#ca8a04",
    badgeBg: "#ca8a04",
    prizes: [
      "خصم 50% على تحليل فيتامين د",
      "خصم 50% على تحليل فيرس سي",
      "خصم 50% على تحليل معامل الالتهاب",
      "تحليل كوليسترول مجاني"
    ]
  },
  {
    id: "purple",
    name: "الأنبوب البنفسجي",
    capColor: "#9333ea",
    capDark: "#6b21a8",
    liquidColor: "#a855f7",
    liquidDark: "#7e22ce",
    badgeBg: "#7e22ce",
    prizes: [
      "خصم 50% على تحليل صورة الدم الكاملة",
      "خصم 50% على تحليل السكر التراكمي",
      "تحليل هيموجلوبين مجاني",
      "تحليل فصيلة الدم مجاناً"
    ]
  },
  {
    id: "green",
    name: "الأنبوب الأخضر",
    capColor: "#16a34a",
    capDark: "#166534",
    liquidColor: "#22c55e",
    liquidDark: "#15803d",
    badgeBg: "#15803d",
    prizes: [
      "تحليل صوديوم مجاني",
      "تحليل بوتاسيوم مجاني",
      "تحليل ماغنسيوم مجاني"
    ]
  },
  {
    id: "gray",
    name: "الأنبوب الرصاصي",
    capColor: "#64748b",
    capDark: "#334155",
    liquidColor: "#94a3b8",
    liquidDark: "#475569",
    badgeBg: "#475569",
    prizes: ["تحليل سكر مجاني"]
  },
  {
    id: "black",
    name: "الأنبوب الأسود",
    capColor: "#27272a",
    capDark: "#09090b",
    liquidColor: "#3f3f46",
    liquidDark: "#18181b",
    badgeBg: "#18181b",
    prizes: ["تحليل سرعة ترسيب مجاناً"]
  },
  {
    id: "blue",
    name: "الأنبوب الأزرق",
    capColor: "#2563eb",
    capDark: "#1e40af",
    liquidColor: "#3b82f6",
    liquidDark: "#1d4ed8",
    badgeBg: "#1d4ed8",
    prizes: ["تحليل سيولة الدم مجاناً"]
  }
];

const LOCAL_STORAGE_KEY = "lab_year_end_registered_phones_v1";

/* حالة الاختيار الحالية (محمية ضد التعديل اليدوي) */
const appState = {
  selectedTube: null,
  wonPrize: "",
  isAnimating: false,
  isSubmitting: false
};

/* عناصر الصفحة */
const labLogoEl = document.getElementById("labLogo");
const logoFallbackEl = document.getElementById("logoFallback");
const tubesSection = document.getElementById("tubesSection");
const formSection = document.getElementById("formSection");
const successSection = document.getElementById("successSection");
const tubesGrid = document.getElementById("tubesGrid");

const openingModal = document.getElementById("openingModal");
const modalTubeTitle = document.getElementById("modalTubeTitle");
const animatedTubeHost = document.getElementById("animatedTubeHost");
const prizeRevealCard = document.getElementById("prizeRevealCard");
const revealPrizeText = document.getElementById("revealPrizeText");
const proceedToFormBtn = document.getElementById("proceedToFormBtn");

const prizeForm = document.getElementById("prizeForm");
const prizeField = document.getElementById("prizeField");
const selectedTubeBadge = document.getElementById("selectedTubeBadge");
const clientNameInput = document.getElementById("clientName");
const clientPhoneInput = document.getElementById("clientPhone");
const clientAgeInput = document.getElementById("clientAge");

const nameError = document.getElementById("nameError");
const phoneError = document.getElementById("phoneError");
const ageError = document.getElementById("ageError");
const formGlobalError = document.getElementById("formGlobalError");
const submitBtn = document.getElementById("submitBtn");
const submitBtnText = submitBtn.querySelector(".btn-text");
const submitBtnSpinner = submitBtn.querySelector(".btn-spinner");

const voucherPrize = document.getElementById("voucherPrize");
const voucherTube = document.getElementById("voucherTube");
const voucherName = document.getElementById("voucherName");
const voucherPhone = document.getElementById("voucherPhone");
const voucherAge = document.getElementById("voucherAge");
const demoModeNotice = document.getElementById("demoModeNotice");
const newAttemptBtn = document.getElementById("newAttemptBtn");

/* =========================================================
   التعامل مع اللوجو (إظهار بديل أنيق لحين إضافة logo.png)
   ========================================================= */
function setupLogoFallback() {
  const showFallback = () => {
    labLogoEl.style.display = "none";
    logoFallbackEl.classList.add("visible");
  };

  labLogoEl.addEventListener("error", showFallback);
  if (labLogoEl.complete && labLogoEl.naturalWidth === 0) {
    showFallback();
  }
}

/* =========================================================
   رسم الأنبوب المعملي بتفاصيل واقعية (SVG)
   ========================================================= */
function createTubeSVG(tube, uid) {
  return `
    <svg class="tube-svg" viewBox="0 0 90 190" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="glass-${uid}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/>
          <stop offset="28%" stop-color="#f8fafc" stop-opacity="0.55"/>
          <stop offset="75%" stop-color="#e2e8f0" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#cbd5e1" stop-opacity="0.7"/>
        </linearGradient>
        <linearGradient id="liq-${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${tube.liquidColor}"/>
          <stop offset="100%" stop-color="${tube.liquidDark}"/>
        </linearGradient>
        <linearGradient id="cap-${uid}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${tube.capColor}"/>
          <stop offset="100%" stop-color="${tube.capDark}"/>
        </linearGradient>
        <clipPath id="bodyClip-${uid}">
          <path d="M25 46 H65 V148 A20 20 0 0 1 25 148 Z"/>
        </clipPath>
      </defs>

      <!-- شرر احتفالي يظهر لحظة فتح الأنبوب -->
      <g class="tube-spark" opacity="0">
        <circle cx="45" cy="18" r="5" fill="#fde047"/>
        <circle cx="24" cy="26" r="3.5" fill="${tube.capColor}"/>
        <circle cx="67" cy="24" r="3.5" fill="#ef4444"/>
        <path d="M45 4 L47 12 L55 14 L47 16 L45 24 L43 16 L35 14 L43 12 Z" fill="#fef08a"/>
      </g>

      <!-- جسم الأنبوب الزجاجي -->
      <path d="M25 46 H65 V148 A20 20 0 0 1 25 148 Z" fill="url(#glass-${uid})" stroke="#cbd5e1" stroke-width="2.2"/>

      <!-- السائل الملون داخل الأنبوب -->
      <g clip-path="url(#bodyClip-${uid})">
        <path d="M20 96 Q35 90 45 96 T70 96 V175 H20 Z" fill="url(#liq-${uid})"/>
        <ellipse cx="45" cy="96" rx="20" ry="4" fill="#ffffff" fill-opacity="0.28"/>
        <circle cx="36" cy="136" r="3" fill="#ffffff" fill-opacity="0.35"/>
        <circle cx="52" cy="120" r="2.2" fill="#ffffff" fill-opacity="0.4"/>
        <circle cx="43" cy="150" r="2.5" fill="#ffffff" fill-opacity="0.3"/>
      </g>

      <!-- ملصق المعمل وعلامات التدرج -->
      <rect x="29" y="64" width="22" height="22" rx="3" fill="#ffffff" fill-opacity="0.82"/>
      <line x1="33" y1="71" x2="47" y2="71" stroke="${tube.capColor}" stroke-width="2" stroke-linecap="round"/>
      <line x1="33" y1="77" x2="44" y2="77" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="57" y1="72" x2="62" y2="72" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="57" y1="86" x2="62" y2="86" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="57" y1="100" x2="62" y2="100" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="57" y1="114" x2="62" y2="114" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round"/>

      <!-- لمعة الزجاج -->
      <path d="M31 52 V146 C31 153 35 158 40 160" stroke="#ffffff" stroke-opacity="0.65" stroke-width="3" stroke-linecap="round"/>

      <!-- حافة فوهة الأنبوب -->
      <rect x="21" y="42" width="48" height="6" rx="3" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1.2"/>

      <!-- الغطاء المطاطي القابل للفتح -->
      <g class="tube-cap">
        <rect x="20" y="16" width="50" height="26" rx="6" fill="url(#cap-${uid})"/>
        <rect x="25" y="12" width="40" height="8" rx="4" fill="${tube.capColor}"/>
        <line x1="27" y1="22" x2="27" y2="37" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2" stroke-linecap="round"/>
        <line x1="35" y1="22" x2="35" y2="37" stroke="#ffffff" stroke-opacity="0.2" stroke-width="2" stroke-linecap="round"/>
        <line x1="45" y1="22" x2="45" y2="37" stroke="#ffffff" stroke-opacity="0.2" stroke-width="2" stroke-linecap="round"/>
        <line x1="55" y1="22" x2="55" y2="37" stroke="#ffffff" stroke-opacity="0.2" stroke-width="2" stroke-linecap="round"/>
        <line x1="63" y1="22" x2="63" y2="37" stroke="#ffffff" stroke-opacity="0.2" stroke-width="2" stroke-linecap="round"/>
      </g>
    </svg>
  `;
}

/* عرض جميع الأنابيب في الصفحة الأولى */
function renderTubes() {
  tubesGrid.innerHTML = "";
  LAB_TUBES.forEach((tube) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tube-btn";
    btn.setAttribute("role", "listitem");
    btn.setAttribute("aria-label", `اختيار ${tube.name}`);
    btn.innerHTML = `
      <div class="tube-svg-wrap">${createTubeSVG(tube, `grid-${tube.id}`)}</div>
      <span class="tube-name">${tube.name}</span>
      <span class="tube-cta">اضغط للفتح</span>
    `;
    btn.addEventListener("click", () => handleTubeSelect(tube));
    tubesGrid.appendChild(btn);
  });
}

/* =========================================================
   اختيار الأنبوب وتشغيل أنيميشن الفتح
   ========================================================= */
function handleTubeSelect(tube) {
  if (appState.isAnimating) return;
  appState.isAnimating = true;
  appState.selectedTube = tube;

  // اختيار جائزة عشوائية من الجوائز الخاصة بالأنبوب
  const randomIndex = Math.floor(Math.random() * tube.prizes.length);
  appState.wonPrize = tube.prizes[randomIndex];

  // تجهيز نافذة الأنيميشن
  modalTubeTitle.textContent = `جارٍ فتح ${tube.name}...`;
  prizeRevealCard.hidden = true;
  animatedTubeHost.className = "animated-tube-host tube-shaking";
  animatedTubeHost.innerHTML = createTubeSVG(tube, `modal-${tube.id}`);
  openingModal.hidden = false;

  // المرحلة 1: اهتزاز الأنبوب ثم طيران الغطاء
  setTimeout(() => {
    animatedTubeHost.className = "animated-tube-host tube-opened";
    modalTubeTitle.textContent = `تم فتح ${tube.name}!`;
    triggerConfetti(tube.capColor);
  }, 680);

  // المرحلة 2: إظهار بطاقة الجائزة
  setTimeout(() => {
    revealPrizeText.textContent = appState.wonPrize;
    prizeRevealCard.hidden = false;
    appState.isAnimating = false;
  }, 1350);
}

function triggerConfetti(accentColor) {
  if (typeof window.confetti === "function") {
    window.confetti({
      particleCount: 75,
      spread: 68,
      origin: { y: 0.58 },
      colors: ["#dc2626", "#facc15", "#ffffff", accentColor]
    });
  }
}

/* الانتقال لصفحة استلام الهدية وتسجيل البيانات */
function openRegistrationForm() {
  openingModal.hidden = true;
  tubesSection.hidden = true;
  successSection.hidden = true;
  formSection.hidden = false;

  prizeField.value = appState.wonPrize;
  selectedTubeBadge.textContent = appState.selectedTube.name;
  selectedTubeBadge.style.backgroundColor = appState.selectedTube.badgeBg;

  clearAllErrors();
  clientNameInput.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* =========================================================
   التحقق الصارم من المدخلات (مع رسالة مخصصة لكل خطأ)
   ========================================================= */
function hasArabicNumerals(str) {
  return /[\u0660-\u0669\u06F0-\u06F9]/.test(str);
}

function hasRepeatedDigitsPattern(phone) {
  // كل الأرقام متشابهة (مثل 00000000000 أو 11111111111)
  if (/^(\d)\1{10}$/.test(phone)) return true;
  // تكرار نفس الرقم 6 مرات متتالية أو أكثر (مثل 01000000000)
  if (/(\d)\1{5,}/.test(phone)) return true;
  // تكرار نمط ثنائي متتالي بعد أول 3 أرقام (مثل 01010101010 أو 01212121212)
  if (/^01\d(\d\d)\1{3}$/.test(phone)) return true;
  // رقمين مختلفين فقط في كامل الرقم (مثل 01011011011)
  if (new Set(phone.split("")).size <= 2) return true;
  return false;
}

function getRegisteredPhonesLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveRegisteredPhoneLocal(phone) {
  try {
    const list = getRegisteredPhonesLocal();
    if (!list.includes(phone)) {
      list.push(phone);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
    }
  } catch (e) {
    // تجاهل أخطاء التخزين المحلي في الوضع الخاص
  }
}

function validateName() {
  const value = clientNameInput.value.trim();
  if (!value) {
    setFieldError(clientNameInput, nameError, "برجاء إدخال اسم العميل.");
    return false;
  }
  if (value.length < 3) {
    setFieldError(clientNameInput, nameError, "برجاء كتابة الاسم بشكل صحيح (3 أحرف على الأقل).");
    return false;
  }
  if (/[0-9\u0660-\u0669\u06F0-\u06F9]/.test(value)) {
    setFieldError(clientNameInput, nameError, "الاسم يجب أن يحتوي على حروف فقط بدون أرقام.");
    return false;
  }
  clearFieldError(clientNameInput, nameError);
  return true;
}

function validatePhone() {
  const raw = clientPhoneInput.value.trim();

  if (!raw) {
    setFieldError(clientPhoneInput, phoneError, "برجاء إدخال رقم التليفون.");
    return false;
  }

  // 1. منع الأرقام العربية
  if (hasArabicNumerals(raw)) {
    setFieldError(
      clientPhoneInput,
      phoneError,
      "غير مسموح بإدخال أرقام عربية، برجاء كتابة رقم التليفون بالأرقام الإنجليزية فقط (0-9)."
    );
    return false;
  }

  // 2. منع الحروف أو المسافات أو الرموز
  if (!/^\d+$/.test(raw)) {
    setFieldError(
      clientPhoneInput,
      phoneError,
      "رقم التليفون يجب أن يحتوي على أرقام إنجليزية فقط بدون مسافات أو رموز."
    );
    return false;
  }

  // 3. منع الأرقام الناقصة عن 11 رقم (أو الزائدة عن 11)
  if (raw.length < 11) {
    setFieldError(
      clientPhoneInput,
      phoneError,
      `رقم التليفون ناقص (${raw.length} من 11 رقم)، يجب إدخال 11 رقماً كاملاً.`
    );
    return false;
  }

  if (raw.length > 11) {
    setFieldError(
      clientPhoneInput,
      phoneError,
      "رقم التليفون يجب أن يتكون من 11 رقماً فقط."
    );
    return false;
  }

  // 4. منع الأرقام المتكررة أو الوهمية
  if (hasRepeatedDigitsPattern(raw)) {
    setFieldError(
      clientPhoneInput,
      phoneError,
      "غير مسموح بإدخال أرقام متكررة، برجاء إدخال رقم تليفون حقيقي."
    );
    return false;
  }

  // 5. التحقق من بداية رقم الموبايل المصري
  if (!/^01[0125]\d{8}$/.test(raw)) {
    setFieldError(
      clientPhoneInput,
      phoneError,
      "برجاء إدخال رقم موبايل صحيح يبدأ بـ 010 أو 011 أو 012 أو 015."
    );
    return false;
  }

  // 6. منع تكرار التسجيل بنفس رقم الهاتف (فحص فوري محلي + فحص السيرفر في Google Sheets)
  const localPhones = getRegisteredPhonesLocal();
  if (localPhones.includes(raw)) {
    setFieldError(
      clientPhoneInput,
      phoneError,
      "عذراً، تم تسجيل رقم التليفون هذا من قبل ولا يُسمح بتكرار نفس الشخص."
    );
    return false;
  }

  clearFieldError(clientPhoneInput, phoneError);
  return true;
}

function validateAge() {
  const raw = clientAgeInput.value.trim();

  if (!raw) {
    setFieldError(clientAgeInput, ageError, "برجاء إدخال السن.");
    return false;
  }
  if (hasArabicNumerals(raw)) {
    setFieldError(clientAgeInput, ageError, "برجاء كتابة السن بالأرقام الإنجليزية فقط.");
    return false;
  }
  if (!/^\d+$/.test(raw)) {
    setFieldError(clientAgeInput, ageError, "برجاء إدخال السن كرقم صحيح.");
    return false;
  }

  const ageNum = Number(raw);
  if (ageNum < 1 || ageNum > 110) {
    setFieldError(clientAgeInput, ageError, "برجاء إدخال سن صحيح بين 1 و 110.");
    return false;
  }

  clearFieldError(clientAgeInput, ageError);
  return true;
}

function setFieldError(inputEl, errorEl, msg) {
  inputEl.classList.add("invalid");
  errorEl.textContent = msg;
}

function clearFieldError(inputEl, errorEl) {
  inputEl.classList.remove("invalid");
  errorEl.textContent = "";
}

function clearAllErrors() {
  clearFieldError(clientNameInput, nameError);
  clearFieldError(clientPhoneInput, phoneError);
  clearFieldError(clientAgeInput, ageError);
  formGlobalError.hidden = true;
  formGlobalError.textContent = "";
}

function setSubmittingState(loading) {
  appState.isSubmitting = loading;
  submitBtn.disabled = loading;
  submitBtnText.textContent = loading ? "جارٍ تسجيل هديتك..." : "سجل هديتك دلوقتي";
  submitBtnSpinner.hidden = !loading;
}

/* =========================================================
   إرسال البيانات إلى Google Sheets عبر Apps Script
   ========================================================= */
async function handleFormSubmit(e) {
  e.preventDefault();
  if (appState.isSubmitting) return;

  // إعادة تثبيت قيمة الهدية من الحالة الداخلية لمنع أي تلاعب
  prizeField.value = appState.wonPrize;

  formGlobalError.hidden = true;
  const isNameOk = validateName();
  const isPhoneOk = validatePhone();
  const isAgeOk = validateAge();

  if (!isNameOk || !isPhoneOk || !isAgeOk) {
    return;
  }

  const payload = {
    name: clientNameInput.value.trim(),
    phone: clientPhoneInput.value.trim(),
    age: clientAgeInput.value.trim(),
    tubeColor: appState.selectedTube ? appState.selectedTube.name : "",
    prize: appState.wonPrize
  };

  setSubmittingState(true);

  // في حالة عدم إضافة رابط Apps Script بعد -> وضع المعاينة المحلي
  if (!GOOGLE_SCRIPT_URL) {
    setTimeout(() => {
      saveRegisteredPhoneLocal(payload.phone);
      setSubmittingState(false);
      showSuccessScreen(payload, true);
    }, 550);
    return;
  }

  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (result.status === "duplicate") {
      saveRegisteredPhoneLocal(payload.phone);
      setFieldError(
        clientPhoneInput,
        phoneError,
        result.message || "عذراً، تم تسجيل رقم التليفون هذا من قبل ولا يُسمح بتكرار نفس الشخص."
      );
      setSubmittingState(false);
      return;
    }

    if (result.status === "error") {
      formGlobalError.textContent = result.message || "حدث خطأ أثناء التحقق من البيانات، حاول مرة أخرى.";
      formGlobalError.hidden = false;
      setSubmittingState(false);
      return;
    }

    saveRegisteredPhoneLocal(payload.phone);
    setSubmittingState(false);
    showSuccessScreen(payload, false);
  } catch (err) {
    formGlobalError.textContent = "تعذر الاتصال بالسيرفر، تأكد من اتصال الإنترنت وحاول مرة أخرى.";
    formGlobalError.hidden = false;
    setSubmittingState(false);
  }
}

function showSuccessScreen(payload, isDemo) {
  formSection.hidden = true;
  tubesSection.hidden = true;
  successSection.hidden = false;

  voucherPrize.textContent = payload.prize;
  voucherTube.textContent = payload.tubeColor;
  voucherName.textContent = payload.name;
  voucherPhone.textContent = payload.phone;
  voucherAge.textContent = `${payload.age} سنة`;
  demoModeNotice.hidden = !isDemo;

  triggerConfetti("#dc2626");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetToTubes() {
  appState.selectedTube = null;
  appState.wonPrize = "";
  prizeForm.reset();
  clearAllErrors();
  successSection.hidden = true;
  formSection.hidden = true;
  tubesSection.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* =========================================================
   ربط الأحداث وتشغيل التطبيق
   ========================================================= */
setupLogoFallback();
renderTubes();

proceedToFormBtn.addEventListener("click", openRegistrationForm);
prizeForm.addEventListener("submit", handleFormSubmit);
newAttemptBtn.addEventListener("click", resetToTubes);

// التحقق الفوري أثناء الكتابة
clientNameInput.addEventListener("input", () => {
  if (nameError.textContent) validateName();
});

clientPhoneInput.addEventListener("input", () => {
  validatePhone();
});

clientAgeInput.addEventListener("input", () => {
  if (ageError.textContent) validateAge();
});
