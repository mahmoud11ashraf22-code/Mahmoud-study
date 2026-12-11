/* بنك الأسئلة — امتحان أساسيات JavaScript */
/*QUESTIONS_START*/
const QUESTIONS = [
  /* ---------- console.log ---------- */
  {type:"mcq", topic:"console.log", q:"إيه اللي هيطلع في الشاشة؟",
   code:'console.log(5 + 3 + "2");',
   options:["10","82","532","خطأ"], answer:1,
   exp:"الجمع بيتنفّذ من الشمال لليمين: 5 + 3 = 8، وبعدين 8 + \"2\" بتحوّل الرقم لنص وتدمجه، فيطلع \"82\" كنص."},

  {type:"mcq", topic:"console.log", q:"إيه اللي هيطلع في الشاشة؟",
   code:'console.log("10" - 5);',
   options:["105","5","10","NaN"], answer:1,
   exp:"علامة الطرح (-) بتشتغل حساب مش دمج، فجافاسكريبت بتحوّل \"10\" لرقم 10 وتطرح: 10 - 5 = 5. لو كانت + كانت هتدمجهم وتطلع \"105\"."},

  {type:"mcq", topic:"console.log", q:"إيه اللي هيطلع في الشاشة؟",
   code:'console.log("3" + 4 * 2);',
   options:["38","342","11","32"], answer:0,
   exp:"الضرب بيتنفّذ الأول: 4 * 2 = 8، وبعدين \"3\" + 8 بيدمجوا كنص فيطلع \"38\"."},

  {type:"mcq", topic:"console.log", q:"إيه اللي هيطلع في الشاشة؟",
   code:'console.log(typeof "7");',
   options:["number","string","boolean","undefined"], answer:1,
   exp:"\"7\" مكتوبة بين علامتي تنصيص، فهي نص حتى لو شكلها رقم. typeof بترجع string."},

  /* ---------- variables ---------- */
  {type:"mcq", topic:"المتغيرات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"let x = 10;\nx = x + 5;\nconsole.log(x);",
   options:["10","15","5","undefined"], answer:1,
   exp:"let بتسمح بتغيير القيمة، فـ x بقت 10 + 5 = 15، و console.log بتطبع القيمة الجديدة."},

  {type:"mcq", topic:"المتغيرات", q:"إيه اللي هيحصل لما الكود ده يتنفّذ؟",
   code:"const y = 3;\ny = 4;\nconsole.log(y);",
   options:["هيطبع 3","هيطبع 4","خطأ وقت التشغيل","هيطبع undefined"], answer:2,
   exp:"const معناها قيمة ثابتة مينفعش تتغيّر. محاولة إسناد قيمة جديدة بتطلع خطأ (TypeError) والكود بيقف عند السطر ده."},

  {type:"mcq", topic:"المتغيرات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"let a = 2;\nlet b = a;\nb = 9;\nconsole.log(a);",
   options:["2","9","11","undefined"], answer:0,
   exp:"b خدت نسخة من قيمة a وقت الإسناد. لما غيّرنا b، a فضلت 2 لأن الأرقام بتتنسخ بالقيمة مش بالمرجع."},

  {type:"mcq", topic:"المتغيرات", q:"إيه اللي هيطلع في الشاشة؟",
   code:'let s = "5";\nlet n = 5;\nconsole.log(s == n);',
   options:["true","false","خطأ","undefined"], answer:0,
   exp:"الـ == بتقارن القيمة بعد التحويل، فبتحوّل \"5\" لرقم 5 وتطلع true. لكن === كانت هتطلع false لأن النوعين مختلفين (نص ورقم)."},

  /* ---------- operators ---------- */
  {type:"mcq", topic:"العمليات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"console.log(10 % 3);",
   options:["3","1","0","3.33"], answer:1,
   exp:"علامة % بترجع باقي القسمة: 10 ÷ 3 = 3 والباقي 1."},

  {type:"mcq", topic:"العمليات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"console.log(2 + 3 * 4);",
   options:["20","14","24","9"], answer:1,
   exp:"الضرب أسبق من الجمع: 3 * 4 = 12، وبعدين 2 + 12 = 14."},

  {type:"mcq", topic:"العمليات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"console.log(7 / 2);",
   options:["3","3.5","4","1"], answer:1,
   exp:"القسمة العادية في جافاسكريبت بترجع كسر عشري: 7 / 2 = 3.5. لو عايز الرقم الصحيح بتستخدم Math.floor(7 / 2) وتساوي 3."},

  {type:"mcq", topic:"العمليات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"let x = 5;\nx += 3;\nconsole.log(x);",
   options:["5","8","3","53"], answer:1,
   exp:"x += 3 اختصار لـ x = x + 3، فبقت 8."},

  {type:"mcq", topic:"العمليات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"console.log(4 > 3 && 2 > 5);",
   options:["true","false","خطأ","undefined"], answer:1,
   exp:"&& بترجع true بس لو الشرطين صح. 4 > 3 صح، لكن 2 > 5 غلط، فالنتيجة false."},

  /* ---------- if / else ---------- */
  {type:"mcq", topic:"الشروط", q:"إيه اللي هيطلع في الشاشة؟",
   code:'let score = 70;\nif (score >= 50) {\n  console.log("ناجح");\n} else {\n  console.log("راسب");\n}',
   options:["ناجح","راسب","ناجح وراسب","لا شيء"], answer:0,
   exp:"70 >= 50 صح، فالشرط الأول بيتنفّذ و else بتتخطى."},

  {type:"mcq", topic:"الشروط", q:"إيه اللي هيطلع في الشاشة؟",
   code:'let x = 0;\nif (x) {\n  console.log("صح");\n} else {\n  console.log("غلط");\n}',
   options:["صح","غلط","0","خطأ"], answer:1,
   exp:"الصفر في جافاسكريبت قيمة falsy، يعني بتتعامل زي false جوه الشرط، فبنروح لـ else."},

  {type:"mcq", topic:"الشروط", q:"إيه اللي هيطلع في الشاشة؟",
   code:'let n = 10;\nif (n > 5) console.log("أ");\nif (n > 8) console.log("ب");',
   options:["أ","ب","أ وب على سطرين","لا شيء"], answer:2,
   exp:"مفيش else، فكل if بتتقيّم لوحدها. الشرطين صح، فيتطبع الاتنين."},

  {type:"mcq", topic:"الشروط", q:"إيه اللي هيطلع في الشاشة؟",
   code:'let age = 15;\nif (age >= 18) {\n  console.log("كبير");\n} else if (age >= 12) {\n  console.log("مراهق");\n} else {\n  console.log("طفل");\n}',
   options:["كبير","مراهق","طفل","مراهق وطفل"], answer:1,
   exp:"15 مش >= 18، فبنروح للشرط التاني: 15 >= 12 صح فيطبع \"مراهق\"، وسلسلة الشروط بتقف عند أول شرط صح."},

  /* ---------- loops ---------- */
  {type:"mcq", topic:"الحلقات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"for (let i = 1; i <= 3; i++) {\n  console.log(i);\n}",
   options:["1 2 3","0 1 2","1 2 3 4","3 2 1"], answer:0,
   exp:"الحلقة بتبدأ من 1 وبتزيد واحد وبتكمل طول ما i <= 3، فتطبع 1 ثم 2 ثم 3. لما i توصل 4 الشرط يفشل وتقف."},

  {type:"mcq", topic:"الحلقات", q:"الحلقة دي هتتنفّذ كم مرة؟",
   code:'for (let i = 0; i < 5; i++) {\n  console.log("مرحبا");\n}',
   options:["4","5","6","عدد لا نهائي"], answer:1,
   exp:"i بتاخد 0، 1، 2، 3، 4 — خمس قيم. لما توصل 5 الشرط i < 5 يفشل فتقف."},

  {type:"mcq", topic:"الحلقات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"let sum = 0;\nfor (let i = 1; i <= 4; i++) {\n  sum += i;\n}\nconsole.log(sum);",
   options:["4","10","6","15"], answer:1,
   exp:"بنجمع 1 + 2 + 3 + 4 = 10. sum بتبدأ من صفر وبتزيد في كل دورة."},

  {type:"mcq", topic:"الحلقات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"let i = 3;\nwhile (i > 0) {\n  console.log(i);\n  i--;\n}",
   options:["1 2 3","3 2 1","3 2 1 0","عدد لا نهائي"], answer:1,
   exp:"while بتطبع i الأول وبعدين تنقصه، فبتطبع 3 ثم 2 ثم 1. لما i تبقى 0 الشرط يفشل وتقف."},

  {type:"mcq", topic:"الحلقات", q:"إيه الغلط في الحلقة دي؟",
   code:"for (let i = 1; i <= 3; i--) {\n  console.log(i);\n}",
   options:["هتطبع 1 2 3","هتطبع 3 2 1","هتفضل شغالة للأبد (حلقة لا نهائية)","هتطلع خطأ فوري"], answer:2,
   exp:"i-- بتنقص بدل ما تزيد، فـ i هتفضل أصغر من أو تساوي 3 للأبد والشرط يفضل صح. الصح إنك تستخدم i++."},

  /* ---------- functions ---------- */
  {type:"mcq", topic:"الدوال", q:"إيه اللي هيطلع في الشاشة؟",
   code:"function add(a, b) {\n  return a + b;\n}\nconsole.log(add(2, 3));",
   options:["23","5","undefined","خطأ"], answer:1,
   exp:"الدالة بتاخد قيمتين وبترجّع مجموعهم بـ return، فـ add(2, 3) = 5."},

  {type:"mcq", topic:"الدوال", q:"إيه اللي هيطلع في الشاشة؟",
   code:'function say(name) {\n  console.log("أهلا " + name);\n}\nsay("علي");',
   options:["أهلا علي","أهلا name","علي","undefined"], answer:0,
   exp:"الوسيط name بياخد القيمة \"علي\" وقت النداء، والدمج بيطلع \"أهلا علي\"."},

  {type:"mcq", topic:"الدوال", q:"إيه اللي هيطلع في الشاشة؟",
   code:"function f(x) {\n  let y = x * 2;\n}\nconsole.log(f(4));",
   options:["8","undefined","4","خطأ"], answer:1,
   exp:"الدالة بتحسب y لكن مفيهاش return، وأي دالة من غير return بترجّع undefined."},

  {type:"mcq", topic:"الدوال", q:"إيه اللي هيطلع في الشاشة؟",
   code:"function double(n) {\n  return n * 2;\n}\nconsole.log(double(double(3)));",
   options:["6","12","9","خطأ"], answer:1,
   exp:"النداء الداخلي بيتنفّذ الأول: double(3) = 6، وبعدين double(6) = 12."},

  /* ---------- arrays ---------- */
  {type:"mcq", topic:"المصفوفات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"let arr = [10, 20, 30];\nconsole.log(arr[1]);",
   options:["10","20","30","undefined"], answer:1,
   exp:"الفهرسة في المصفوفات بتبدأ من صفر، فـ arr[0] = 10 و arr[1] = 20."},

  {type:"mcq", topic:"المصفوفات", q:"إيه اللي هيطلع في الشاشة؟",
   code:"let arr = [1, 2, 3];\narr.push(4);\nconsole.log(arr.length);",
   options:["3","4","5","undefined"], answer:1,
   exp:"push بتضيف عنصر في آخر المصفوفة، فبقت فيها 4 عناصر و length = 4."},

  {type:"mcq", topic:"المصفوفات", q:"إيه اللي هيطلع في الشاشة؟",
   code:'let arr = ["a", "b", "c"];\nconsole.log(arr[3]);',
   options:["c","undefined","خطأ","3"], answer:1,
   exp:"آخر فهرس موجود هو 2. الفهرس 3 مش موجود، فجافاسكريبت بترجع undefined مش خطأ."},

  /* ---------- strings ---------- */
  {type:"mcq", topic:"النصوص", q:"إيه اللي هيطلع في الشاشة؟",
   code:'let s = "JavaScript";\nconsole.log(s.length);',
   options:["9","10","11","undefined"], answer:1,
   exp:"\"JavaScript\" فيها 10 حروف: J-a-v-a-S-c-r-i-p-t. الـ length بترجع عدد الحروف."},

  /* ---------- code tasks ---------- */
  {type:"code", topic:"مهمة كود", q:"اكتب سطر كود واحد يطبع مجموع 7 و 5.",
   hint:"استخدم console.log",
   vars:{},
   expected:["12"],
   exp:"console.log(7 + 5) بتطبع 12. أي طريقة توصل لنفس الناتج مقبولة."},

  {type:"code", topic:"مهمة كود", q:"عندك المصفوفة subjects. اكتب سطر كود يطبع عدد العناصر اللي فيها.",
   hint:"خد بالك: خاصية مش دالة",
   vars:{subjects:["عربي","إنجليزي","رياضة"]},
   showVars:"const subjects = [\"عربي\", \"إنجليزي\", \"رياضة\"];",
   expected:["3"],
   exp:"console.log(subjects.length) بتطبع 3، لأن length خاصية بترجع عدد عناصر المصفوفة."},

  {type:"code", topic:"مهمة كود", q:"اكتب كود يطبع كلمة «برمجة» خمس مرات، كل مرة في سطر، باستخدام for loop.",
   hint:"استخدم for و i من 1 لـ 5",
   vars:{},
   expected:["برمجة\nبرمجة\nبرمجة\nبرمجة\nبرمجة"],
   exp:"for (let i = 1; i <= 5; i++) { console.log(\"برمجة\"); } — الحلقة بتلف خمس مرات والطباعة جوه الحلقة."
  }
];

