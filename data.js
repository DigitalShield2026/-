/* =========================================================
   data.js — كل المحتوى هنا (عربي + إنجليزي)
   تقدر تضيف رسائل أو أسئلة أو سيناريوهات بدون لمس app.js
   ملاحظة: كل الجهات والأرقام والروابط وهمية لأغراض تعليمية.
   ========================================================= */

/* ---------------------------------------------------------
   1) رسائل كاشف الرسائل
   كل رسالة مقسّمة لأجزاء (parts):
   - جزء عادي:        { ar: "...", en: "..." }
   - جزء مريب:        { t: {ar, en}, why: {ar, en} }
   - رابط مريب:       { t: {ar, en}, link: true, why: {ar, en} }
   - fromWhy: إذا كان المرسل نفسه علامة مريبة
   - safeNote: شرح للرسائل السليمة
   --------------------------------------------------------- */
const MESSAGES = [
  {
    channel: { ar: "رسالة نصية SMS", en: "SMS" },
    from: { ar: "بنك النخيل", en: "Al-Nakheel Bank" },
    parts: [
      { t: { ar: "عميلنا العزيز،", en: "Dear customer," },
        why: { ar: "تحية عامة بدون اسمك: الجهات الحقيقية غالباً تعرف اسمك", en: "A generic greeting without your name; real institutions usually know it" } },
      { ar: " ", en: " " },
      { t: { ar: "تم إيقاف بطاقتك مؤقتاً لأسباب أمنية.", en: "your card has been temporarily suspended for security reasons." },
        why: { ar: "تخويف بمشكلة مفاجئة عشان تتوتر وتتصرف بسرعة", en: "A sudden scary problem to make you panic and act fast" } },
      { ar: " لإعادة التفعيل ", en: " To reactivate it, " },
      { t: { ar: "حدّث بياناتك خلال 24 ساعة", en: "update your details within 24 hours" },
        why: { ar: "استعجال + طلب بيانات عبر رسالة، والبنوك ما تطلب هذا", en: "Urgency plus a request for your details by text, which banks never do" } },
      { ar: ": ", en: ": " },
      { t: { ar: "nakheel-bnk-verify.xyz/login", en: "nakheel-bnk-verify.xyz/login" }, link: true,
        why: { ar: "نطاق غريب (.xyz) واسم البنك مكتوب بشكل ملتوٍ", en: "An odd .xyz domain with a twisted version of the bank's name" } }
    ]
  },
  {
    channel: { ar: "رسالة نصية SMS", en: "SMS" },
    from: { ar: "متجر الواحة", en: "Al-Waha Store" },
    parts: [
      { ar: "تم شحن طلبك رقم 48213 وسيصلك خلال يومين. ", en: "Your order #48213 has shipped and will arrive within two days. " },
      { ar: "تقدر تتابع الشحنة من داخل تطبيق المتجر.", en: "You can track it inside the store's app." }
    ],
    safeNote: { ar: "ما فيها رابط ولا طلب بيانات أو دفع، وتحيلك للتطبيق الرسمي. ومع ذلك تأكد أنك فعلاً طلبت من هذا المتجر.",
                en: "No link, no request for data or payment, and it points you to the official app. Still, make sure you actually ordered from this store." }
  },
  {
    channel: { ar: "واتساب", en: "WhatsApp" },
    from: { ar: "+44 7700 900123", en: "+44 7700 900123" },
    fromWhy: { ar: "رقم دولي غريب يدّعي أنه جهة محلية", en: "A foreign number pretending to be a local company" },
    parts: [
      { t: { ar: "مبروك! 🎉 رقمك فاز بجائزة 50,000 ريال", en: "Congrats! 🎉 Your number won a SAR 50,000 prize" },
        why: { ar: "جائزة في سحب ما شاركت فيه أصلاً", en: "A prize from a draw you never entered" } },
      { ar: " في سحب الاتصالات السنوي. ", en: " in the annual telecom draw. " },
      { t: { ar: "لاستلام الجائزة ادفع رسوم تحويل 150 ريال", en: "To claim it, pay a SAR 150 transfer fee" },
        why: { ar: "الجوائز الحقيقية ما تطلب منك تدفع عشان تستلمها", en: "Real prizes never ask you to pay to receive them" } },
      { ar: " عبر: ", en: " at: " },
      { t: { ar: "prize-claim-now.top", en: "prize-claim-now.top" }, link: true,
        why: { ar: "نطاق .top رخيص وشائع في الاحتيال وما له علاقة بأي شركة", en: "A cheap .top domain common in scams, unrelated to any real company" } }
    ]
  },
  {
    channel: { ar: "بريد إلكتروني", en: "Email" },
    from: { ar: "الدعم الفني <support@cloudbox-secure-mail.com>", en: "Support <support@cloudbox-secure-mail.com>" },
    fromWhy: { ar: "نطاق المرسل مصطنع (secure-mail) وليس نطاق الشركة الرسمي", en: "The sender's domain is made up (secure-mail), not the company's official one" },
    parts: [
      { ar: "تم رصد تسجيل دخول غير معتاد إلى حسابك. إذا لم تكن أنت، ", en: "We detected an unusual sign-in to your account. If this wasn't you, " },
      { t: { ar: "أرسل لنا كلمة المرور الحالية", en: "send us your current password" },
        why: { ar: "ما فيه جهة حقيقية تطلب كلمة مرورك أبداً", en: "No legitimate company ever asks for your password" } },
      { ar: " و", en: " and " },
      { t: { ar: "رمز التحقق المرسل إلى جوالك", en: "the verification code sent to your phone" },
        why: { ar: "رمز التحقق لك وحدك، ومن يطلبه يبغى يدخل حسابك", en: "The code is for you alone; whoever asks for it wants into your account" } },
      { ar: " لنقوم بتأمين الحساب.", en: " so we can secure your account." }
    ]
  },
  {
    channel: { ar: "رسالة نصية SMS", en: "SMS" },
    from: { ar: "OTP", en: "OTP" },
    parts: [
      { ar: "رمز التحقق الخاص بك هو 482910. ", en: "Your verification code is 482910. " },
      { ar: "لا تشارك هذا الرمز مع أي شخص، حتى لو ادّعى أنه من البنك.", en: "Don't share this code with anyone, even if they claim to be from the bank." }
    ],
    safeNote: { ar: "رسالة رمز تحقق عادية وفيها تحذير. لكن إذا وصلك رمز ما طلبته، فيه أحد يحاول يدخل حسابك: غيّر كلمة المرور فوراً.",
                en: "A normal code message with a warning. But if you get a code you didn't request, someone is trying to get into your account: change your password now." }
  },
  {
    channel: { ar: "واتساب", en: "WhatsApp" },
    from: { ar: "شركة التوصيل السريع", en: "Fast Delivery Co." },
    parts: [
      { t: { ar: "شحنتك معلّقة في المستودع بسبب نقص في العنوان.", en: "Your parcel is held at the warehouse due to an incomplete address." },
        why: { ar: "قصة مشكلة في شحنة حتى لو ما كنت تنتظر شيء", en: "A parcel-problem story, even if you weren't expecting anything" } },
      { ar: " ", en: " " },
      { t: { ar: "ادفع 3.50 ريال لإعادة الجدولة", en: "Pay SAR 3.50 to reschedule" },
        why: { ar: "مبلغ صغير عشان ما تشك، والهدف الحقيقي بيانات بطاقتك كاملة", en: "A tiny amount so you don't suspect anything; the real target is your full card details" } },
      { t: { ar: " وإلا ستعاد للمرسل", en: " or it will be returned to sender" },
        why: { ar: "تهديد وضغط وقت", en: "Threat and time pressure" } },
      { ar: ": ", en: ": " },
      { t: { ar: "fast-delivery-pay.online/track", en: "fast-delivery-pay.online/track" }, link: true,
        why: { ar: "شركات الشحن ما تطلب دفع عبر روابط واتساب، والنطاق .online غير رسمي", en: "Couriers don't collect payment via WhatsApp links, and .online isn't an official domain" } }
    ]
  },
  {
    channel: { ar: "لينكدإن", en: "LinkedIn" },
    from: { ar: "مسؤولة توظيف", en: "Recruiter" },
    parts: [
      { ar: "مرحباً! عندنا وظيفة عن بُعد ", en: "Hi! We have a remote job " },
      { t: { ar: "براتب 15,000 ريال، ساعتين يومياً بدون خبرة", en: "paying SAR 15,000 for two hours a day, no experience needed" },
        why: { ar: "عرض مغرٍ أكثر من اللازم", en: "Too good to be true" } },
      { ar: ". ", en: ". " },
      { t: { ar: "أرسل صورة هويتك ورقم حسابك البنكي", en: "Send a photo of your ID and your bank account number" },
        why: { ar: "طلب وثائق وحساب بنكي قبل أي مقابلة أو عقد", en: "Asking for ID and bank details before any interview or contract" } },
      { t: { ar: " لتسجيلك فوراً.", en: " so we can register you right away." },
        why: { ar: "استعجال حتى ما تتحقق من الشركة", en: "Rushing you so you don't check the company" } }
    ]
  },
  {
    channel: { ar: "بريد إلكتروني", en: "Email" },
    from: { ar: "جامعة الريادة <noreply@alryada.edu.sa>", en: "Al-Riyada University <noreply@alryada.edu.sa>" },
    parts: [
      { ar: "تذكير: يبدأ التسجيل للفصل القادم يوم الأحد. ", en: "Reminder: registration for next semester opens on Sunday. " },
      { ar: "سجّل الدخول عبر بوابة الطالب المعتادة لاختيار المقررات.", en: "Log in through the usual student portal to choose your courses." }
    ],
    safeNote: { ar: "ما فيها رابط مباشر وتطلب منك تدخل البوابة المعتادة بنفسك، وما فيها تهديد ولا طلب بيانات.",
                en: "No direct link, it asks you to use the usual portal yourself, and there's no threat or request for data." }
  }
];

/* ---------------------------------------------------------
   2) سيناريوهات «اختر مسارك»
   كل سيناريو فيه عُقد (nodes). العقدة إما:
   - موقف + اختيارات: { text, choices: [{label, next}] }
   - نهاية: { end: "good" | "ok" | "bad", text, lesson }
   --------------------------------------------------------- */
const SCENARIOS = [
  {
    id: "bankcall",
    icon: "📞",
    title: { ar: "مكالمة من «البنك»", en: "A call from “the bank”" },
    intro: { ar: "شخص يتصل ويقول إن فيه عملية مشبوهة على بطاقتك.", en: "Someone calls saying there's a suspicious charge on your card." },
    start: "s1",
    nodes: {
      s1: {
        text: { ar: "جوالك يرن. المتصل: «معك خالد من قسم الحماية في بنك النخيل. رصدنا عملية شراء مشبوهة بـ 4,800 ريال من بطاقتك. نحتاج نتحقق من هويتك عشان نوقفها».",
                en: "Your phone rings. The caller: “This is Khaled from Al-Nakheel Bank's fraud team. We detected a suspicious SAR 4,800 purchase on your card. We need to verify your identity to stop it.”" },
        choices: [
          { label: { ar: "أتعاون معه، الوضع خطير", en: "Cooperate, this sounds serious" }, next: "s2" },
          { label: { ar: "أقول له: بقفل وأتصل أنا على البنك", en: "Say: I'll hang up and call the bank myself" }, next: "s4" }
        ]
      },
      s2: {
        text: { ar: "يطلب رقم البطاقة كاملاً وتاريخ الانتهاء، وبعدها يقول: «بيوصلك الحين رمز تحقق، اقرأه علي عشان نلغي العملية».",
                en: "He asks for your full card number and expiry date, then says: “You'll get a verification code now. Read it to me so we can cancel the charge.”" },
        choices: [
          { label: { ar: "أقرأ له الرمز", en: "Read him the code" }, next: "bad" },
          { label: { ar: "أقول له: البنك ما يطلب الرمز", en: "Say: banks never ask for the code" }, next: "s3" }
        ]
      },
      s3: {
        text: { ar: "يرفع صوته: «إذا ما أعطيتني الرمز خلال دقيقة بتخسر المبلغ وأنا مو مسؤول!»",
                en: "He raises his voice: “If you don't give me the code within a minute, you'll lose the money and it's on you!”" },
        choices: [
          { label: { ar: "أعطيه الرمز، خفت", en: "Give him the code, I'm scared" }, next: "bad" },
          { label: { ar: "أقفل الخط وأتصل بالرقم المكتوب خلف البطاقة", en: "Hang up and call the number on the back of my card" }, next: "ok" }
        ]
      },
      s4: {
        text: { ar: "يقول بسرعة: «ما فيه وقت! العملية بتتم خلال دقائق. خذ هذا الرقم واتصل عليه: 0551234567».",
                en: "He says quickly: “There's no time! The charge goes through in minutes. Call this number: 0551234567.”" },
        choices: [
          { label: { ar: "أتصل على الرقم اللي أعطاني إياه", en: "Call the number he gave me" }, next: "bad2" },
          { label: { ar: "أقفل وأتصل بالرقم الرسمي من تطبيق البنك", en: "Hang up and call the official number from the bank's app" }, next: "good" }
        ]
      },
      good: {
        end: "good",
        text: { ar: "اتصلت بالرقم الرسمي، والبنك أكّد إن ما فيه أي عملية مشبوهة. المكالمة كانت احتيال، وبطاقتك سليمة.",
                en: "You called the official number and the bank confirmed there was no suspicious charge. The call was a scam, and your card is safe." },
        lesson: { ar: "دائماً أنهِ المكالمة واتصل أنت بالرقم الرسمي. المحتال يقدر يزوّر اسم المتصل ويعرف معلومات عنك.",
                  en: "Always hang up and call the official number yourself. Scammers can fake caller ID and know details about you." }
      },
      ok: {
        end: "ok",
        text: { ar: "ما أعطيته الرمز، لكنه أخذ رقم بطاقتك وتاريخها. البنك أوقف البطاقة وأصدر لك وحدة جديدة.",
                en: "You didn't give him the code, but he got your card number and expiry. The bank blocked the card and issued a new one." },
        lesson: { ar: "أحسنت أنك وقفت قبل الرمز. لكن من البداية لا تعطي بيانات البطاقة لأي متصل.",
                  en: "Good call stopping before the code. But never give card details to any caller from the start." }
      },
      bad: {
        end: "bad",
        text: { ar: "خلال دقائق وصلك إشعار بسحب 4,800 ريال. الرمز اللي قرأته كان لتأكيد عملية شراء المحتال نفسه.",
                en: "Within minutes you got an alert: SAR 4,800 withdrawn. The code you read out confirmed the scammer's own purchase." },
        lesson: { ar: "رمز التحقق = توقيعك. ما أحد رسمي يطلبه منك، حتى البنك.",
                  en: "A verification code is your signature. No official ever asks for it, not even your bank." }
      },
      bad2: {
        end: "bad",
        text: { ar: "رد عليك «موظف» ثاني من نفس العصابة، وطلب منك تحوّل فلوسك لـ«حساب آمن» مؤقت.",
                en: "Another “employee” from the same gang answered and asked you to move your money to a temporary “safe account”." },
        lesson: { ar: "الرقم اللي يعطيك إياه المتصل رقمه هو. استخدم بس الرقم المكتوب على البطاقة أو في التطبيق الرسمي.",
                  en: "A number the caller gives you is their number. Only use the one on your card or in the official app." }
      }
    }
  },
  {
    id: "friend",
    icon: "💬",
    title: { ar: "رسالة من صديقك", en: "A message from your friend" },
    intro: { ar: "صديقك يطلب منك رمز وصلك «بالغلط».", en: "Your friend asks for a code sent to you “by mistake”." },
    start: "s1",
    nodes: {
      s1: {
        text: { ar: "يوصلك SMS فيه رمز تفعيل واتساب. بعدها مباشرة صديقك سعد يرسل لك: «هلا! أرسلت لك كود بالغلط على رقمك، ممكن ترسله لي؟ ضروري 🙏».",
                en: "You get an SMS with a WhatsApp activation code. Right after, your friend Saad texts: “Hey! I sent a code to your number by mistake, can you forward it? It's urgent 🙏”" },
        choices: [
          { label: { ar: "أرسله، هذا صديقي", en: "Send it, he's my friend" }, next: "bad" },
          { label: { ar: "أسأله سؤال ما يعرفه إلا هو", en: "Ask him something only he would know" }, next: "s2" },
          { label: { ar: "أتصل عليه مكالمة عادية", en: "Call him with a normal phone call" }, next: "good" }
        ]
      },
      s2: {
        text: { ar: "يرد: «ههههه وش فيك؟ أنا سعد! بسرعة الله يخليك، الكود ينتهي بعد دقيقة».",
                en: "He replies: “Haha what's wrong with you? It's me, Saad! Quick please, the code expires in a minute.”" },
        choices: [
          { label: { ar: "خلاص أرسله", en: "Fine, send it" }, next: "bad" },
          { label: { ar: "ما رد على سؤالي، بتصل عليه", en: "He dodged my question, I'll call him" }, next: "good" }
        ]
      },
      good: {
        end: "good",
        text: { ar: "سعد رد على المكالمة مستغرب: حسابه انسرق أمس وما أرسل لك شيء. نبّهتوا باقي الأصدقاء.",
                en: "Saad picked up, confused: his account was stolen yesterday and he never texted you. You warned your other friends." },
        lesson: { ar: "الرمز اللي يوصلك رمز حسابك أنت. المحتال يستخدم حسابات الأصدقاء المسروقة عشان تثق فيه. تأكد دائماً بقناة ثانية.",
                  en: "A code sent to you is for your own account. Scammers use friends' stolen accounts to earn your trust. Always verify through another channel." }
      },
      bad: {
        end: "bad",
        text: { ar: "بعد ثواني طلع حسابك من جوالك. المحتال صار يراسل أهلك وأصدقاءك باسمك ويطلب منهم فلوس.",
                en: "Seconds later you were logged out of your account. The scammer is now messaging your family and friends as you, asking for money." },
        lesson: { ar: "فعّل «التحقق بخطوتين» في واتساب، وعمرك لا ترسل رمز تفعيل لأي أحد.",
                  en: "Turn on WhatsApp two-step verification, and never forward an activation code to anyone." }
      }
    }
  },
  {
    id: "job",
    icon: "💼",
    title: { ar: "وظيفة الأحلام", en: "The dream job" },
    intro: { ar: "عرض وظيفة مغري جداً يوصلك على تيليجرام.", en: "A very tempting job offer arrives on Telegram." },
    start: "s1",
    nodes: {
      s1: {
        text: { ar: "رسالة على تيليجرام: «شركة أفق الخليج تبحث عن مدخل بيانات عن بُعد. 12,000 ريال شهرياً، ساعتين يومياً. المقاعد محدودة!»",
                en: "A Telegram message: “Gulf Horizon Co. is hiring remote data entry staff. SAR 12,000 a month, two hours a day. Limited spots!”" },
        choices: [
          { label: { ar: "أوافق فوراً قبل تروح الفرصة", en: "Accept right away before it's gone" }, next: "s3" },
          { label: { ar: "أبحث عن الشركة أول", en: "Look up the company first" }, next: "s2" }
        ]
      },
      s2: {
        text: { ar: "ما لقيت للشركة موقع رسمي ولا سجل، والإيميل اللي أعطوك إياه على Gmail. والحساب اللي راسلك عمره أسبوع.",
                en: "The company has no official website or registration, the email they gave you is a Gmail address, and the account that messaged you is a week old." },
        choices: [
          { label: { ar: "يمكن شركة جديدة، أكمل", en: "Maybe it's a new company, carry on" }, next: "s3" },
          { label: { ar: "أرفض وأبلّغ عن الحساب", en: "Decline and report the account" }, next: "good" }
        ]
      },
      s3: {
        text: { ar: "يقولون: «مبروك قبولك! أرسل صورة الهوية، وادفع 300 ريال رسوم التدريب، وتُسترد مع أول راتب».",
                en: "They say: “Congrats, you're hired! Send a photo of your ID and pay a SAR 300 training fee, refunded with your first salary.”" },
        choices: [
          { label: { ar: "أدفع وأرسل الهوية", en: "Pay and send my ID" }, next: "bad" },
          { label: { ar: "أرفض: الشركة هي اللي تدفع لي مو العكس", en: "Refuse: the company pays me, not the other way round" }, next: "ok" }
        ]
      },
      good: {
        end: "good",
        text: { ar: "رفضت وبلّغت عن الحساب، وبعدها بأيام انحذف لأنه احتيال.",
                en: "You declined and reported the account; it was removed days later as a scam." },
        lesson: { ar: "قبل أي عرض: ابحث عن الشركة وسجلها وموقعها. الشركات الحقيقية ما توظّف من تيليجرام بإيميل Gmail.",
                  en: "Before any offer: check the company, its registration and website. Real companies don't hire via Telegram with a Gmail address." }
      },
      ok: {
        end: "ok",
        text: { ar: "رفضت تدفع، فانقطعوا عنك فوراً. ما خسرت فلوس، لكنهم عرفوا رقمك واسمك.",
                en: "You refused to pay and they disappeared. You lost no money, but they have your name and number." },
        lesson: { ar: "أي وظيفة تطلب منك تدفع عشان تشتغل = احتيال. والأفضل تتحقق من البداية قبل ما تشارك بياناتك.",
                  en: "Any job that asks you to pay to work is a scam. Better to verify before sharing any details." }
      },
      bad: {
        end: "bad",
        text: { ar: "دفعت 300 ريال وما سمعت عنهم شيء. وبعد شهر اكتشفت إن هويتك استُخدمت لفتح حسابات وهمية.",
                en: "You paid SAR 300 and never heard back. A month later you found your ID was used to open fake accounts." },
        lesson: { ar: "لا ترسل صورة هويتك إلا لجهة موثّقة وبعد عقد رسمي. وإذا تسرّبت، بلّغ الجهات المختصة فوراً.",
                  en: "Only share your ID with a verified employer after a formal contract. If it leaks, report it to the authorities right away." }
      }
    }
  }
];

/* ---------------------------------------------------------
   3) أسئلة الاختبار
   --------------------------------------------------------- */
const QUESTIONS = [
  { cat: "fraud",
    q: { ar: "اتصل عليك شخص يقول إنه من البنك ويطلب رمز التحقق اللي وصلك. وش تسوي؟", en: "Someone claiming to be your bank calls and asks for the code you just received. What do you do?" },
    options: [
      { ar: "أعطيه الرمز لأنه يعرف اسمي", en: "Give it, he knows my name" },
      { ar: "أقفل الخط وأتصل بالبنك على رقمه الرسمي", en: "Hang up and call the bank's official number" },
      { ar: "أعطيه نصف الرمز بس", en: "Give him only half the code" }],
    correct: 1,
    why: { ar: "البنك ما يطلب رمز التحقق أبداً. ومعرفة اسمك ما تعني إنه موظف حقيقي.", en: "Banks never ask for verification codes. Knowing your name doesn't make him a real employee." } },
  { cat: "fraud",
    q: { ar: "أي رابط من هذي الأكثر إثارة للشك؟", en: "Which link is the most suspicious?" },
    options: [
      { ar: "bank.com.sa/login", en: "bank.com.sa/login" },
      { ar: "bank-com-sa.security-check.xyz", en: "bank-com-sa.security-check.xyz" },
      { ar: "www.bank.com.sa", en: "www.bank.com.sa" }],
    correct: 1,
    why: { ar: "النطاق الحقيقي هو آخر جزء قبل أول «/». هنا النطاق security-check.xyz، واسم البنك مجرد تمويه.", en: "The real domain is the last part before the first “/”. Here it's security-check.xyz; the bank name is just camouflage." } },
  { cat: "fraud",
    q: { ar: "وصلتك رسالة إنك ربحت جائزة بس لازم تدفع رسوم بسيطة. هذا غالباً:", en: "You're told you won a prize but must pay a small fee. This is most likely:" },
    options: [
      { ar: "فرصة حقيقية", en: "A real opportunity" },
      { ar: "احتيال", en: "A scam" },
      { ar: "عرض ترويجي عادي", en: "A normal promotion" }],
    correct: 1,
    why: { ar: "الجوائز الحقيقية ما تطلب منك تدفع عشان تستلمها.", en: "Real prizes never ask you to pay to collect them." } },
  { cat: "fraud",
    q: { ar: "صديقك أرسل لك على واتساب «أحتاج 500 ريال ضروري». وش أول شيء تسويه؟", en: "A friend texts on WhatsApp: “I urgently need SAR 500.” What's the first thing you do?" },
    options: [
      { ar: "أحوّل فوراً لأنه صديقي", en: "Transfer right away, he's my friend" },
      { ar: "أتصل عليه مكالمة صوتية أتأكد منه", en: "Call him to confirm it's really him" },
      { ar: "أرسل له رقم بطاقتي", en: "Send him my card number" }],
    correct: 1,
    why: { ar: "الحسابات تُسرق وتُستخدم لطلب فلوس من الأصدقاء. تأكّد بمكالمة قبل أي تحويل.", en: "Accounts get stolen and used to ask friends for money. Confirm by phone before any transfer." } },
  { cat: "privacy",
    q: { ar: "أي معلومة الأخطر تنشرها علناً؟", en: "Which is the riskiest thing to post publicly?" },
    options: [
      { ar: "لونك المفضل", en: "Your favourite colour" },
      { ar: "صورة بطاقة صعود الطائرة", en: "A photo of your boarding pass" },
      { ar: "رأيك في فيلم", en: "Your opinion of a film" }],
    correct: 1,
    why: { ar: "بطاقة الصعود فيها باركود ورقم حجز يمكن استخدامه لتعديل حجزك أو معرفة بياناتك.", en: "Boarding passes carry a barcode and booking code that can be used to change your booking or see your details." } },
  { cat: "privacy",
    q: { ar: "تطبيق آلة حاسبة يطلب الوصول لجهات الاتصال والموقع. وش تسوي؟", en: "A calculator app asks for your contacts and location. What do you do?" },
    options: [
      { ar: "أوافق، عادي", en: "Allow it, no big deal" },
      { ar: "أرفض أو أحذف التطبيق", en: "Deny or delete the app" },
      { ar: "أوافق على الموقع بس", en: "Allow location only" }],
    correct: 1,
    why: { ar: "الصلاحيات لازم تكون منطقية مع وظيفة التطبيق.", en: "Permissions should make sense for what the app does." } },
  { cat: "privacy",
    q: { ar: "واي فاي عام مجاني في المقهى. أي تصرف أأمن؟", en: "Free public Wi-Fi at a café. What's safest?" },
    options: [
      { ar: "أدخل حسابي البنكي عادي", en: "Use my banking app as usual" },
      { ar: "أتجنب العمليات الحساسة أو أستخدم بيانات الجوال", en: "Avoid sensitive tasks or use mobile data" },
      { ar: "أشارك الشبكة مع الكل", en: "Share the network with everyone" }],
    correct: 1,
    why: { ar: "الشبكات العامة ممكن تكون مراقَبة أو مزيّفة.", en: "Public networks may be monitored or fake." } },
  { cat: "protection",
    q: { ar: "وش أفضل طريقة لإدارة كلمات المرور؟", en: "What's the best way to manage passwords?" },
    options: [
      { ar: "كلمة وحدة قوية لكل الحسابات", en: "One strong password everywhere" },
      { ar: "كلمة مختلفة لكل حساب مع مدير كلمات مرور", en: "A different one per account with a password manager" },
      { ar: "أكتبها في ملاحظات الجوال", en: "Keep them in my phone's notes" }],
    correct: 1,
    why: { ar: "لو تسرّبت كلمة من موقع، المخترق بيجربها في كل حساباتك.", en: "If one site leaks your password, attackers will try it on all your accounts." } },
  { cat: "protection",
    q: { ar: "وش فايدة التحقق الثنائي (2FA)؟", en: "What does two-factor authentication (2FA) do?" },
    options: [
      { ar: "يسرّع تسجيل الدخول", en: "Speeds up sign-in" },
      { ar: "يحمي حسابك حتى لو انسرقت كلمة المرور", en: "Protects your account even if your password is stolen" },
      { ar: "يغني عن كلمة المرور", en: "Replaces your password" }],
    correct: 1,
    why: { ar: "المخترق يحتاج كلمة المرور + شيء ثاني معك، فيصير الاختراق أصعب بكثير.", en: "An attacker needs your password plus something you have, which makes break-ins much harder." } },
  { cat: "protection",
    q: { ar: "جاك إشعار تحديث للنظام. وش الأفضل؟", en: "Your phone shows a system update. What's best?" },
    options: [
      { ar: "أتجاهله دائماً", en: "Always ignore it" },
      { ar: "أحدّث في أقرب وقت", en: "Update as soon as possible" },
      { ar: "أحدّث بس لما يخرب الجوال", en: "Only update when something breaks" }],
    correct: 1,
    why: { ar: "التحديثات تسد ثغرات أمنية معروفة.", en: "Updates patch known security holes." } },
  { cat: "protection",
    q: { ar: "لقيت فلاش USB في موقف السيارات. وش تسوي؟", en: "You find a USB stick in the car park. What do you do?" },
    options: [
      { ar: "أركّبه في جهازي أشوف لمين", en: "Plug it in to see whose it is" },
      { ar: "ما أركّبه، وأسلّمه للأمن", en: "Don't plug it in; hand it to security" },
      { ar: "أركّبه في جهاز العمل", en: "Plug it into a work computer" }],
    correct: 1,
    why: { ar: "ممكن يكون فيه برمجية خبيثة تشتغل أول ما تركّبه.", en: "It may carry malware that runs the moment you plug it in." } },
  { cat: "protection",
    q: { ar: "وش أقوى كلمة مرور من هذي؟", en: "Which password is strongest?" },
    options: [
      { ar: "Ahmed1990", en: "Ahmed1990" },
      { ar: "P@ssw0rd!", en: "P@ssw0rd!" },
      { ar: "qahwa-nakhla-sahaba-73", en: "qahwa-nakhla-sahaba-73" }],
    correct: 2,
    why: { ar: "الطول أهم من التعقيد. عبارة من كلمات عشوائية أصعب في الكسر وأسهل في الحفظ.", en: "Length beats complexity. A phrase of random words is harder to crack and easier to remember." } }
];

/* ---------------------------------------------------------
   4) نصائح مركز الحماية
   --------------------------------------------------------- */
const TIPS = [
  { icon: "🔐", title: { ar: "حماية الحسابات", en: "Protect your accounts" },
    items: [
      { ar: "<b>فعّل التحقق الثنائي</b> في البريد والبنك ووسائل التواصل، وابدأ بالبريد لأنه مفتاح باقي الحسابات.", en: "<b>Turn on two-factor authentication</b> for email, banking and social media. Start with email; it's the key to everything else." },
      { ar: "<b>كلمة مرور مختلفة لكل حساب</b>، واستخدم مدير كلمات مرور.", en: "<b>Use a different password for every account</b>, with a password manager." },
      { ar: "استخدم <b>عبارة مرور طويلة</b> (4 كلمات عشوائية أو أكثر).", en: "Use a <b>long passphrase</b> (four or more random words)." },
      { ar: "راجع <b>الأجهزة المسجّلة</b> في حساباتك واطرد أي جهاز ما تعرفه.", en: "Review <b>signed-in devices</b> and remove any you don't recognise." }] },
  { icon: "📱", title: { ar: "حماية الأجهزة", en: "Protect your devices" },
    items: [
      { ar: "<b>حدّث النظام والتطبيقات</b> أول ما ينزل التحديث.", en: "<b>Update your system and apps</b> as soon as updates arrive." },
      { ar: "حمّل التطبيقات من <b>المتاجر الرسمية فقط</b>.", en: "Install apps from <b>official stores only</b>." },
      { ar: "<b>اقفل الشاشة</b> برمز أو بصمة، وفعّل «العثور على جهازي».", en: "<b>Lock your screen</b> with a PIN or biometrics, and turn on “Find my device”." },
      { ar: "راجع <b>صلاحيات التطبيقات</b> واسحب أي صلاحية غير منطقية.", en: "Review <b>app permissions</b> and remove any that don't make sense." },
      { ar: "خذ <b>نسخة احتياطية</b> دورية لملفاتك المهمة.", en: "<b>Back up</b> your important files regularly." }] },
  { icon: "🔗", title: { ar: "التعامل مع الروابط المشبوهة", en: "Handling suspicious links" },
    items: [
      { ar: "اقرأ <b>النطاق الحقيقي</b>: الجزء اللي قبل أول «/» مباشرة. جرّب «فاحص الروابط» في المنصة.", en: "Read the <b>real domain</b>: the part right before the first “/”. Try the Link Checker on this site." },
      { ar: "انتبه من <b>الأحرف المتشابهة</b> مثل <span dir=\"ltr\">paypa1</span> بدل <span dir=\"ltr\">paypal</span>.", en: "Watch for <b>look-alike characters</b> such as <span dir=\"ltr\">paypa1</span> instead of <span dir=\"ltr\">paypal</span>." },
      { ar: "لا تفتح <b>الروابط المختصرة</b> من مصادر مجهولة.", en: "Don't open <b>shortened links</b> from unknown senders." },
      { ar: "إذا شكّيت، <b>اكتب عنوان الموقع بنفسك</b> أو افتح التطبيق الرسمي.", en: "When in doubt, <b>type the address yourself</b> or open the official app." },
      { ar: "الرسالة المستعجلة أو المخيفة = <b>توقف وفكّر</b>.", en: "An urgent or scary message means <b>stop and think</b>." }] },
  { icon: "🛡️", title: { ar: "الخصوصية على وسائل التواصل", en: "Privacy on social media" },
    items: [
      { ar: "خلّ حساباتك <b>خاصة</b> إذا ما تحتاجها عامة.", en: "Keep accounts <b>private</b> unless they need to be public." },
      { ar: "لا تنشر <b>موقعك المباشر</b> أو صور الهوية أو التذاكر.", en: "Don't post your <b>live location</b>, ID photos or tickets." },
      { ar: "أسئلة مثل «اسم أول مدرسة؟» هي نفس <b>أسئلة استعادة الحسابات</b>.", en: "Quizzes like “your first school?” match <b>account-recovery questions</b>." },
      { ar: "راجع <b>من يقدر يشوف منشوراتك</b> ورقم جوالك.", en: "Check <b>who can see your posts</b> and phone number." }] },
  { icon: "🚨", title: { ar: "إذا تعرّضت لاحتيال أو اختراق", en: "If you've been scammed or hacked" },
    items: [
      { ar: "<b>غيّر كلمة المرور فوراً</b> وابدأ بالبريد الإلكتروني.", en: "<b>Change your password now</b>, starting with email." },
      { ar: "إذا فيه بيانات بنكية: <b>اتصل بالبنك على رقمه الرسمي</b> وأوقف البطاقة.", en: "If bank details are involved, <b>call your bank's official number</b> and block the card." },
      { ar: "<b>سجّل الخروج من كل الأجهزة</b> وفعّل التحقق الثنائي.", en: "<b>Sign out of all devices</b> and turn on 2FA." },
      { ar: "نبّه أصدقاءك، لأن المحتال ممكن يراسلهم باسمك.", en: "Warn your friends; the scammer may message them as you." },
      { ar: "<b>بلّغ الجهات المختصة</b> واحتفظ بصور الرسائل كدليل.", en: "<b>Report it to the authorities</b> and keep screenshots as evidence." }] }
];

/* ---------------------------------------------------------
   5) أمثلة جاهزة لفاحص الروابط
   --------------------------------------------------------- */
const LINK_EXAMPLES = [
  "https://www.google.com",
  "paypa1-secure-login.xyz/verify",
  "https://login.microsoft.com.account-verify.top/",
  "http://192.168.4.20/bank/login",
  "bit.ly/3xYz9Qa",
  "https://xn--pple-43d.com"
];

/* ---------------------------------------------------------
   6) كلمات مرور مشهورة ومسرّبة
   --------------------------------------------------------- */
const COMMON_PASSWORDS = [
  "123456","123456789","12345678","12345","1234567","1234567890","111111","000000","123123","654321",
  "password","password1","p@ssw0rd","passw0rd","qwerty","qwerty123","qwertyuiop","abc123","abcd1234",
  "admin","admin123","welcome","letmein","iloveyou","monkey","dragon","football","sunshine","princess",
  "1q2w3e4r","1qaz2wsx","zaq12wsx","asdfgh","asdf1234","aa123456","a123456","q1w2e3r4","123qwe","555555",
  "666666","777777","888888","999999","112233","121212","987654321","11223344","00000000","master"
];

/* ---------------------------------------------------------
   7) نصوص الواجهة (عربي / إنجليزي)
   --------------------------------------------------------- */
const I18N = {
  ar: {
    brand: "درعك الرقمي",
    tagline: "تعلّم تكشف الخطر قبل ما يوصلك",
    lang_btn: "English",
    theme_btn: "تبديل الوضع الليلي",
    nav_detector: "كاشف الرسائل", nav_links: "فاحص الروابط", nav_password: "كلمة المرور",
    nav_scenarios: "اختر مسارك", nav_quiz: "اختبار الوعي", nav_tips: "مركز الحماية", nav_progress: "إنجازاتي",
    footer: "منصة توعوية تعليمية. جميع الجهات والأرقام والروابط في الأمثلة وهمية. لا تُرسل أي بيانات إلى أي خادم.",
    pts: "نقطة",

    det_title: "كاشف الرسائل المشبوهة",
    det_desc: "اضغط على أي جزء تشك فيه داخل الرسالة (حتى اسم المرسل)، ثم اضغط «تحقّق». إذا شايف الرسالة سليمة، اضغط «تحقّق» بدون ما تحدد شيء.",
    det_counter: (i, n) => `رسالة ${i} من ${n}`,
    det_selected: n => n ? `حددت ${n} ${n === 1 ? "جزء" : "أجزاء"}` : "ما حددت شيء = الرسالة سليمة",
    det_check: "تحقّق", det_clear: "مسح التحديد",
    det_correct: "إجابة صحيحة", det_wrong: "إجابة غير صحيحة",
    det_is_scam: "الرسالة احتيالية", det_is_safe: "الرسالة سليمة",
    det_found: (h, n) => `اكتشفت ${h} من ${n} علامات`,
    det_flags_title: "العلامات المريبة:", det_safe_title: "ليش تبدو سليمة:",
    det_hit: "اكتشفتها", det_miss: "فاتتك",
    det_false: "الأجزاء الرمادية حددتها لكنها عادية.",
    det_next: "الرسالة التالية", det_see_result: "شوف النتيجة",
    det_done: "خلّصت كل الرسائل!",
    det_done_score: (c, n) => `حكمت صح على ${c} من ${n} رسائل`,
    det_restart: "ابدأ من جديد",

    links_title: "فاحص الروابط",
    links_desc: "الصق أي رابط وبنفككه لك ونوضح النطاق الحقيقي والعلامات المريبة. الفحص على جهازك فقط، وما نفتح الرابط أبداً.",
    links_label: "الرابط", links_ph: "مثال: paypa1-secure-login.xyz/verify", links_btn: "افحص الرابط",
    links_try: "جرّب مثال:",
    links_anatomy: "تشريح الرابط", links_real: "النطاق الحقيقي",
    links_ok: "ما لقينا علامات خطر واضحة", links_caution: "انتبه: فيه علامات مريبة", links_danger: "خطر: علامات احتيال قوية",
    links_note: "هذا فحص تعليمي يعتمد على شكل الرابط فقط. الرابط النظيف شكلاً ممكن يكون ضار، فإذا ما تعرف المصدر لا تفتحه.",
    links_invalid: "هذا ما يبدو رابط صحيح. جرّب مثلاً: example.com/page",
    f_at: "فيه علامة @ قبل النطاق: كل اللي قبلها يتجاهله المتصفح، والوجهة الحقيقية بعدها",
    f_ip: "الرابط رقم IP بدل اسم موقع. المواقع الرسمية تستخدم أسماء",
    f_puny: "النطاق فيه أحرف غير لاتينية أو مشفّرة (xn--) ممكن تقلّد أحرف موقع معروف",
    f_short: "رابط مختصر: يخفي الوجهة الحقيقية",
    f_tld: t => `الامتداد ‎.${t}‎ رخيص وشائع في روابط الاحتيال`,
    f_brandSub: (b, d) => `اسم «${b}» موجود في بداية الرابط، لكن النطاق الحقيقي هو ${d}`,
    f_lookalike: b => `النطاق يقلّد «${b}» باستبدال أحرف بأرقام (مثل 1 بدل l أو 0 بدل o)`,
    f_brandExtra: (b, d) => `النطاق ${d} فيه اسم «${b}» مع إضافات. الموقع الرسمي غالباً بدون إضافات`,
    f_lure: w => `كلمات تُستخدم للإغراء أو التخويف: ${w}`,
    f_hyphen: "النطاق فيه شَرطات كثيرة، وهذا شائع في المواقع المزيفة",
    f_deep: "عدد كبير من النطاقات الفرعية لإطالة الرابط وتمويهه",
    f_http: "الرابط بدون تشفير (http). لا تدخل فيه أي بيانات",
    f_https: "الرابط مشفّر (https)، لكن هذا لا يعني أنه آمن: المحتالين يستخدمون https أيضاً",
    f_port: "الرابط يحدد منفذ (port) غير معتاد",
    f_long: "الرابط طويل جداً، وهذا أسلوب لإخفاء النطاق الحقيقي",
    f_clean: "شكل الرابط طبيعي. تأكد إن النطاق هو فعلاً الموقع اللي تقصده",

    pw_title: "مقيّم قوة كلمة المرور",
    pw_desc: "جرّب كلمة مرور <strong>وهمية</strong> وشوف قوتها. الفحص يتم على جهازك فقط، ولا يُرسل أو يُحفظ أي شيء.",
    pw_label: "كلمة مرور تجريبية", pw_ph: "مثال: Sahra!Qahwa-2026",
    pw_show: "إظهار", pw_hide: "إخفاء", pw_start: "اكتب لتبدأ",
    pw_levels: ["ضعيفة جداً", "ضعيفة", "متوسطة", "قوية", "قوية جداً"],
    pw_time: t => `وقت الكسر التقريبي: ${t}`,
    pw_len: n => `12 حرفاً أو أكثر (الحالي: ${n})`,
    pw_lower: "حروف إنجليزية صغيرة", pw_upper: "حروف إنجليزية كبيرة", pw_digit: "أرقام", pw_symbol: "رموز مثل ! @ # -",
    pw_common: "هذي من أشهر كلمات المرور المسرّبة. أول شيء يجربه المخترق!",
    pw_commonPart: "فيها كلمة مشهورة (مثل password أو qwerty). إضافة أرقام لها ما تكفي",
    pw_repeat: "فيها تكرار لنفس الحرف (مثل aaa)",
    pw_seq: "فيها تسلسل متوقع (مثل 1234 أو abcd أو qwer)",
    pw_year: "فيها سنة. سنة الميلاد من أول التخمينات",
    pw_note: "🔒 لا تكتب كلمة مرورك الحقيقية. هذه أداة تعليمية تعمل بدون إنترنت.",
    t_less: "أقل من ثانية", t_more: "أكثر من 100 سنة",
    t_units: ["ثانية", "دقيقة", "ساعة", "يوم", "شهر", "سنة"],
    t_about: (v, u) => `حوالي ${v} ${u}`,

    sc_title: "اختر مسارك",
    sc_desc: "قصص تفاعلية من مواقف حقيقية. كل قرار تتخذه يغيّر النهاية.",
    sc_start: "ابدأ القصة", sc_replay: "العبها مرة ثانية",
    sc_best: { good: "أفضل نتيجة: نهاية آمنة ✅", ok: "أفضل نتيجة: نجاة جزئية ⚠️", bad: "أفضل نتيجة: وقعت في الفخ ❌" },
    sc_new: "ما لعبتها بعد",
    sc_end: { good: "نهاية آمنة", ok: "نجاة جزئية", bad: "وقعت في الفخ" },
    sc_lesson: "الدرس", sc_path: "قراراتك:", sc_back: "كل السيناريوهات", sc_step: n => `الموقف ${n}`,

    quiz_title: "اختبار الوعي السيبراني",
    quiz_desc: "أسئلة عن الاحتيال والخصوصية والحماية. كل إجابة معها شرح.",
    quiz_counter: (i, n) => `سؤال ${i} من ${n}`,
    quiz_right: "صح", quiz_wrong: "خطأ", quiz_next: "السؤال التالي", quiz_see: "شوف النتيجة",
    quiz_final: "نتيجتك النهائية", quiz_retry: "أعد الاختبار",
    quiz_hi: "وعيك ممتاز! شارك المنصة مع أهلك وأصحابك 👏",
    quiz_mid: "مستوى جيد، فيه نقاط بسيطة تحتاج مراجعة.",
    quiz_lo: "تحتاج تراجع مركز الحماية، وبعدها أعد الاختبار.",
    cat_fraud: "الاحتيال", cat_privacy: "الخصوصية", cat_protection: "الحماية",

    tips_title: "مركز الحماية الرقمية",
    tips_desc: "نصائح مختصرة تطبّقها اليوم. اضغط على أي قسم لفتحه.",

    pr_title: "إنجازاتي",
    pr_desc: "اجمع النقاط من كل الأقسام وافتح الشارات. تقدّمك محفوظ في متصفحك فقط.",
    pr_points: n => `${n} نقطة`,
    pr_next: (n, l) => `باقي ${n} نقطة للوصول إلى «${l}»`,
    pr_max: "وصلت لأعلى مستوى. أنت حارس رقمي حقيقي 🛡️",
    pr_badges: "الشارات", pr_sections: "النقاط حسب القسم",
    pr_reset: "إعادة ضبط التقدّم", pr_reset_q: "متأكد؟ بتنمسح كل نقاطك وشاراتك.",
    pr_yes: "نعم، امسح", pr_no: "إلغاء",
    pr_locked: "مقفلة",
    levels: ["مبتدئ", "برونزي", "فضي", "ذهبي", "حارس رقمي"],
    badges: {
      first: ["أول خطوة", "اكسب أول نقطة"],
      hawk: ["عين الصقر", "احكم صح على 80% من الرسائل في جولة كاملة"],
      links: ["محقق الروابط", "افحص 5 روابط مختلفة"],
      pw: ["حارس كلمات المرور", "اصنع كلمة مرور «قوية جداً»"],
      survivor: ["الناجي", "احصل على النهاية الآمنة في كل السيناريوهات"],
      quiz: ["خبير الوعي", "احصل على 85% أو أكثر في الاختبار"]
    },
    toast_pts: n => `+${n} نقطة`,
    toast_badge: b => `🏅 شارة جديدة: ${b}`,
    toast_level: l => `⬆️ مستوى جديد: ${l}`
  },

  en: {
    brand: "Digital Shield",
    tagline: "Learn to spot the danger before it reaches you",
    lang_btn: "العربية",
    theme_btn: "Toggle dark mode",
    nav_detector: "Message Detector", nav_links: "Link Checker", nav_password: "Password",
    nav_scenarios: "Choose Your Path", nav_quiz: "Awareness Quiz", nav_tips: "Protection Center", nav_progress: "My Progress",
    footer: "An educational awareness platform. All organisations, numbers and links in the examples are fictional. Nothing is sent to any server.",
    pts: "pts",

    det_title: "Suspicious Message Detector",
    det_desc: "Tap any part of the message you find suspicious (even the sender), then press “Check”. If you think it's safe, press “Check” without selecting anything.",
    det_counter: (i, n) => `Message ${i} of ${n}`,
    det_selected: n => n ? `${n} part${n === 1 ? "" : "s"} selected` : "Nothing selected = message is safe",
    det_check: "Check", det_clear: "Clear selection",
    det_correct: "Correct", det_wrong: "Not quite",
    det_is_scam: "This message is a scam", det_is_safe: "This message is safe",
    det_found: (h, n) => `You found ${h} of ${n} red flags`,
    det_flags_title: "Red flags:", det_safe_title: "Why it looks safe:",
    det_hit: "found", det_miss: "missed",
    det_false: "Grey parts were selected but are normal.",
    det_next: "Next message", det_see_result: "See result",
    det_done: "You've finished all the messages!",
    det_done_score: (c, n) => `You judged ${c} of ${n} messages correctly`,
    det_restart: "Start again",

    links_title: "Link Checker",
    links_desc: "Paste any link and we'll take it apart, showing the real domain and any red flags. It runs on your device only and never opens the link.",
    links_label: "Link", links_ph: "e.g. paypa1-secure-login.xyz/verify", links_btn: "Check link",
    links_try: "Try an example:",
    links_anatomy: "Link anatomy", links_real: "Real domain",
    links_ok: "No obvious red flags found", links_caution: "Careful: suspicious signs", links_danger: "Danger: strong signs of fraud",
    links_note: "This is an educational check based only on how the link looks. A clean-looking link can still be harmful; if you don't know the source, don't open it.",
    links_invalid: "That doesn't look like a valid link. Try something like example.com/page",
    f_at: "There's an @ before the domain: the browser ignores everything before it, and the real destination comes after",
    f_ip: "The link is an IP address instead of a site name. Official sites use names",
    f_puny: "The domain uses non-Latin or encoded (xn--) characters that can imitate a well-known site",
    f_short: "A shortened link hides the real destination",
    f_tld: t => `The .${t} extension is cheap and common in scam links`,
    f_brandSub: (b, d) => `“${b}” appears at the start of the link, but the real domain is ${d}`,
    f_lookalike: b => `The domain imitates “${b}” by swapping letters for numbers (like 1 for l or 0 for o)`,
    f_brandExtra: (b, d) => `${d} contains “${b}” plus extras. The official site usually has none`,
    f_lure: w => `Words used to lure or scare: ${w}`,
    f_hyphen: "The domain has many hyphens, common in fake sites",
    f_deep: "Lots of subdomains to lengthen and disguise the link",
    f_http: "The link isn't encrypted (http). Don't enter any details",
    f_https: "The link is encrypted (https), but that doesn't make it safe: scammers use https too",
    f_port: "The link specifies an unusual port",
    f_long: "The link is very long, a trick to hide the real domain",
    f_clean: "The link looks normal. Make sure the domain really is the site you mean",

    pw_title: "Password Strength Checker",
    pw_desc: "Try a <strong>made-up</strong> password and see how strong it is. The check runs on your device only; nothing is sent or saved.",
    pw_label: "Test password", pw_ph: "e.g. Sahra!Qahwa-2026",
    pw_show: "Show", pw_hide: "Hide", pw_start: "Start typing",
    pw_levels: ["Very weak", "Weak", "Fair", "Strong", "Very strong"],
    pw_time: t => `Estimated time to crack: ${t}`,
    pw_len: n => `12 or more characters (now: ${n})`,
    pw_lower: "Lowercase letters", pw_upper: "Uppercase letters", pw_digit: "Numbers", pw_symbol: "Symbols like ! @ # -",
    pw_common: "This is one of the most leaked passwords. It's the first thing attackers try!",
    pw_commonPart: "Contains a well-known word (like password or qwerty). Adding numbers isn't enough",
    pw_repeat: "Repeats the same character (like aaa)",
    pw_seq: "Contains a predictable sequence (like 1234, abcd or qwer)",
    pw_year: "Contains a year. Birth years are among the first guesses",
    pw_note: "🔒 Don't type your real password. This educational tool works offline.",
    t_less: "less than a second", t_more: "more than 100 years",
    t_units: ["seconds", "minutes", "hours", "days", "months", "years"],
    t_about: (v, u) => `about ${v} ${u}`,

    sc_title: "Choose Your Path",
    sc_desc: "Interactive stories based on real situations. Every decision changes the ending.",
    sc_start: "Start story", sc_replay: "Play again",
    sc_best: { good: "Best result: safe ending ✅", ok: "Best result: partial escape ⚠️", bad: "Best result: fell for it ❌" },
    sc_new: "Not played yet",
    sc_end: { good: "Safe ending", ok: "Partial escape", bad: "You fell for it" },
    sc_lesson: "Lesson", sc_path: "Your decisions:", sc_back: "All scenarios", sc_step: n => `Step ${n}`,

    quiz_title: "Cyber Awareness Quiz",
    quiz_desc: "Questions on fraud, privacy and protection. Every answer comes with an explanation.",
    quiz_counter: (i, n) => `Question ${i} of ${n}`,
    quiz_right: "Correct", quiz_wrong: "Wrong", quiz_next: "Next question", quiz_see: "See result",
    quiz_final: "Your final score", quiz_retry: "Retake quiz",
    quiz_hi: "Excellent awareness! Share this with family and friends 👏",
    quiz_mid: "Good level, with a few points to review.",
    quiz_lo: "Review the Protection Center, then try again.",
    cat_fraud: "Fraud", cat_privacy: "Privacy", cat_protection: "Protection",

    tips_title: "Digital Protection Center",
    tips_desc: "Short tips you can apply today. Tap a section to open it.",

    pr_title: "My Progress",
    pr_desc: "Earn points across every section and unlock badges. Your progress is saved in this browser only.",
    pr_points: n => `${n} points`,
    pr_next: (n, l) => `${n} points to reach “${l}”`,
    pr_max: "You've reached the top level. A true Digital Guardian 🛡️",
    pr_badges: "Badges", pr_sections: "Points by section",
    pr_reset: "Reset progress", pr_reset_q: "Are you sure? All your points and badges will be erased.",
    pr_yes: "Yes, erase", pr_no: "Cancel",
    pr_locked: "Locked",
    levels: ["Beginner", "Bronze", "Silver", "Gold", "Digital Guardian"],
    badges: {
      first: ["First Step", "Earn your first point"],
      hawk: ["Hawk Eye", "Judge 80% of messages correctly in one full round"],
      links: ["Link Detective", "Check 5 different links"],
      pw: ["Password Guardian", "Create a “very strong” password"],
      survivor: ["Survivor", "Reach the safe ending in every scenario"],
      quiz: ["Awareness Expert", "Score 85% or more on the quiz"]
    },
    toast_pts: n => `+${n} pts`,
    toast_badge: b => `🏅 New badge: ${b}`,
    toast_level: l => `⬆️ New level: ${l}`
  }
};
const DEFAULT_AUTH_CONFIG = {
    admin: {
        username: "admin",
        password: "123456",
        role: "admin",
        name: "الأدمن"
    },
    users: [
        { name: "أحمد محمد", email: "ahmed@example.com", password: "user123", role: "user" },
        { name: "سارة خالد", email: "sara@example.com", password: "user123", role: "user" }
    ]
};