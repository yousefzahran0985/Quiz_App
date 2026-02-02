// --- الإعدادات والمتغيرات العامة ---
const state = {
    questions: [],
    currentIndex: 0,
    correctCount: 0,
    wrongCount: 0,
    answeredCount: 0,
    isAnswered: false
};

// --- جلب البيانات ---
async function fetchData() {
    try {
        const response = await fetch("questions.json");
        if (!response.ok) throw new Error("Data not found");
        state.questions = await response.json();
        
        // إضافة خاصية choice لكل سؤال إذا لم تكن موجودة
        // state.questions.forEach(q => q.choice = q.choice || "");
        
        renderQuiz();
    } catch (err) {
        console.error(`Error: ${err.message}`);
    }
}

// --- وظائف العرض (UI Rendering) ---

function renderQuiz() {
    const currentQ = state.questions[state.currentIndex];
    
    // 1. تحديث نص السؤال والخيارات
    question.innerHTML = currentQ.question;
    a_text.innerHTML = currentQ.a;
    b_text.innerHTML = currentQ.b;
    c_text.innerHTML = currentQ.c;
    d_text.innerHTML = currentQ.d;

    // 2. إعادة ضبط التنسيقات (الراديو والصفوف)
    resetOptionsUI();

    // 3. التحقق مما إذا كان السؤال قد تم حله مسبقاً
    if (currentQ.choice) {
        applySelectionStyles(currentQ.choice, currentQ.correct);
        disableOptions(true);
        state.isAnswered = true;
    } else {
        disableOptions(false);
        state.isAnswered = false;
    }

    updateNavigationUI();
}

function resetOptionsUI() {
    const lis = optionsList.querySelectorAll('li');
    const radios = optionsList.querySelectorAll('input[type="radio"]');
    
    lis.forEach(li => {
        li.classList.remove("correct", "wrong", "done");
    });
    radios.forEach(radio => {
        radio.checked = false;
        radio.disabled = false;
    });
}

function updateNavigationUI() {
    // تحديث أزرار التنقل
    prev.disabled = state.currentIndex === 0;
    
    if (state.currentIndex === state.questions.length - 1) {
        next.innerHTML = `Submit`;
        next.classList.replace("next-btn", "submit-btn");
    } else {
        next.innerHTML = `Next <i class="fa-solid fa-arrow-right"></i>`;
        next.classList.add("next-btn");
        next.classList.remove("submit-btn");
    }

    // تحديث شريط النقاط (Progress Line)
    document.querySelectorAll(`#lineQuestion ul li`).forEach(li => li.classList.remove("done2"));
    const currentIndicator = document.querySelector(`#lineQuestion ul #q${state.currentIndex + 1}`);
    if (currentIndicator) currentIndicator.classList.add("done2");
}

function disableOptions(disabled) {
    const radios = optionsList.querySelectorAll('input[type="radio"]');
    radios.forEach(r => {
        r.disabled = disabled;
        if (disabled) r.closest("li").classList.add("done");
    });
}

function applySelectionStyles(userChoice, correctAnswer) {
    const correctLi = optionsList.querySelector(`#${correctAnswer}`).closest("li");
    correctLi.classList.add("correct");

    if (userChoice !== correctAnswer) {
        const wrongLi = optionsList.querySelector(`#${userChoice}`).closest("li");
        wrongLi.classList.add("wrong");
    }
}

// --- معالجة الأحداث (Event Handlers) ---

// اختيار إجابة
optionsList.addEventListener("click", (e) => {
    if (state.isAnswered || e.target.tagName !== "INPUT") return;

    state.isAnswered = true;
    state.answeredCount++;
    
    const selectedId = e.target.id;
    const currentQ = state.questions[state.currentIndex];
    currentQ.choice = selectedId;

    questionNumber.innerHTML = `Question Answered ${state.answeredCount}/20`;

    if (selectedId === currentQ.correct) {
        state.correctCount++;
        document.querySelector("#fa-check").innerHTML = `${state.correctCount} <i class="fa-solid fa-check"></i>`;
    } else {
        state.wrongCount++;
        document.querySelector("#fa-xmark").innerHTML = `${state.wrongCount} <i class="fa-solid fa-xmark"></i>`;
    }

    applySelectionStyles(selectedId, currentQ.correct);
    disableOptions(true);

    // تمييز الدائرة في الشريط العلوي
    document.querySelector(`#lineQuestion ul #q${state.currentIndex + 1}`).classList.add("done");
});

// الزر التالي / إرسال
next.addEventListener("click", () => {
    sound()
    if (state.currentIndex < state.questions.length - 1) {
        state.currentIndex++;
        renderQuiz();
    } else {
        handleFinalSubmit();
    }
});

// الزر السابق
prev.addEventListener("click", () => {
    sound()
    if (state.currentIndex > 0) {
        state.currentIndex--;
        renderQuiz();
    }
});

// التنقل عبر الأرقام (Line Question)
lineQuestion.addEventListener("click", (e) => {
    if (e.target.tagName === "LI") {
        const num = parseInt(e.target.id.replace("q", ""));
        state.currentIndex = num - 1;
        renderQuiz();
    }
});

// إنهاء الاختبار
function handleFinalSubmit() {
    if (state.answeredCount === state.questions.length) {
        overlay.style.display = "block";
        resultBox.classList.add("active");
        scoreText.innerHTML = `You scored ${state.correctCount} out of ${state.questions.length}`;
        let percentage = (state.correctCount / state.questions.length) * 100;
        percentageText.innerHTML = `${percentage.toFixed(1)}%`;
        
        closeResult.onclick = () => location.reload();
    } else {
        overlay.style.display = "block";
        shouldBox.classList.add("active");
        cancel.onclick = () => {
            overlay.style.display = "none";
            shouldBox.classList.remove("active");
        };
    }
}

// Dark Mode
checkbox.addEventListener("change", (e) => {
    sound()
    document.documentElement.setAttribute('data-theme', e.target.checked ? "light" : "");
});

// تحميل الصوت
const clickSound = new Audio("sounds/click2.mp3");

function sound(){
    clickSound.currentTime = 0; 
    clickSound.play();
}


// تشغيل التطبيق
fetchData();


/* // Daek mode
checkbox.addEventListener ("change" , function(e){
  document.documentElement.setAttribute ('data-theme' , e.target.checked? "light" : "")
});

let questions = [];
let currentQuestionIndex = 0;

async function getdata(){
  try{
    let data = await fetch("questions.json");
    if(!data.ok) throw new Error("not found the data");
    let dataQuestions = await data.json();
    questions = dataQuestions;
    displayQuestions(questions)
  }catch(err){
    console.log(`Error: ${err.massage}`)
  }
}
getdata();

let answer = null;
let answered = false;
// دالة عرض الاسئله 
function displayQuestions(questions){
  // حذف الاجابه القديمه
  const lis = optionsList.querySelectorAll('li');
  lis.forEach((li) =>{
      li.classList.remove("correct" , "wrong")
      li.querySelector('input[type="radio"]').checked = false;
  })
  const radios = optionsList.querySelectorAll('input[type="radio"]');
  radios.forEach(r => {r.disabled = false;
      r.closest("li").classList.remove("done")}
  );
  question.innerHTML = `${questions[currentQuestionIndex].question}`;
  a_text.innerHTML = `${questions[currentQuestionIndex].a}`
  b_text.innerHTML = `${questions[currentQuestionIndex].b}`
  c_text.innerHTML = `${questions[currentQuestionIndex].c}`
  d_text.innerHTML = `${questions[currentQuestionIndex].d}`
  console.log(questions[currentQuestionIndex].correct)
  answer = questions[currentQuestionIndex].correct;
  answered = false
}

//دالة اختيار الأجابه 
let x = 0;
let check = 0;
let xmark = 0;
let questionanswered = 0;
optionsList.addEventListener ("click" , function(e){
  if(answered)return;
  let anser = e.target.tagName === "INPUT";
  if (!anser)return;
  answered = true;
  questionanswered++
  questionNumber.innerHTML = `Question Answered ${questionanswered}/20`; 
  const radios = optionsList.querySelectorAll('input[type="radio"]');
  if (answer ===e.target.id){
    e.target.closest("li").classList.add("correct");
    check++
    document.querySelector("#fa-check").innerHTML = `${check}<i class="fa-solid fa-check"></i>`;
  }else{
    xmark++
    document.querySelector("#fa-xmark").innerHTML = `${xmark}<i class="fa-solid fa-xmark"></i>`;
    e.target.closest("li").classList.add("wrong");
    const li = optionsList.querySelector(`#${answer}`);
    li.closest("li").classList.add("correct");
  }
  questions[currentQuestionIndex].choice = e.target.id;
  //تظليل نقطة السوال 
  let li =document.querySelector(`#lineQuestion ul #q${currentQuestionIndex+1}`);
  li.classList.add("done")
  radios.forEach(r => {
    r.disabled = true;
    r.closest("li").classList.add("done");
  });
})

let li =document.querySelector(`#lineQuestion ul #q${currentQuestionIndex+1}`);
li.classList.add("done2")
//السوال التالي
next.addEventListener("click", function(){
  currentQuestionIndex++;
  if(currentQuestionIndex === questions.length-1){
    next.innerHTML = `Supmit`;
    next.classList.add("submit-btn");
  }else{
    next.innerHTML = `Next <i class="fa-solid fa-arrow-right"></i>`
    next.classList.add("next-btn");
    next.classList.remove("submit-btn");
  }
  if((currentQuestionIndex === questions.length) && (questionanswered === 20)){
    overlay.style.display = "block";
    resultBox.classList.add("active")
    scoreText.innerHTML =`You scored ${check} out of 20`;
    let reselt = (check/20)*100; 
    percentageText.innerHTML = `${reselt.toFixed(1)}%`
    closeResult.onclick = function(){
        location.reload()
    }
    return;
  }else if((currentQuestionIndex === questions.length) && (questionanswered !== 20)){
    overlay.style.display = "block";
    shouldBox.classList.add("active")
    cancel.onclick = function(){
        overlay.style.display = "none";
        shouldBox.classList.remove("active")
    }
    currentQuestionIndex--
    next.innerHTML = `Supmit`;
    next.classList.add("submit-btn");
    return
  }
  
  displayQuestions(questions)
  displayCorrect(questions)
  let lineli = document.querySelectorAll(`#lineQuestion ul li`);
  lineli.forEach((p) => {p.classList.remove("done2")})
  let li =document.querySelector(`#lineQuestion ul #q${currentQuestionIndex+1}`);
  li.classList.add("done2")
  currentQuestionIndex >0? prev.disabled = false : prev.disabled = true;
})

//السؤال السابق
prev.addEventListener("click", function(){
  next.innerHTML = `Next <i class="fa-solid fa-arrow-right"></i>`;
  next.classList.add("next-btn");
  next.classList.remove("submit-btn");
  currentQuestionIndex > 1? prev.disabled = false : prev.disabled = true;
  currentQuestionIndex --;
  let lineli = document.querySelectorAll(`#lineQuestion ul li`);
  lineli.forEach((p) => {p.classList.remove("done2")})
  let li =document.querySelector(`#lineQuestion ul #q${currentQuestionIndex+1}`);
  li.classList.add("done2")
  displayQuestions(questions);
  displayCorrect(questions)
})

function displayCorrect(questions){
  if(questions[currentQuestionIndex].choice === ""){
      return;
  }
  const radios = optionsList.querySelectorAll('input[type="radio"]');
  radios.forEach(r => {
      r.disabled = true;
      r.closest("li").classList.add("done");
  });
  let choice =questions[currentQuestionIndex].choice;
  let correct = questions[currentQuestionIndex].correct;
  if (choice !== correct){
      y =optionsList.querySelector(`#${choice}`);
      y.closest("li").classList.add("wrong")
  }
  x =optionsList.querySelector(`#${correct}`);
  x.closest("li").classList.add("correct")
}


lineQuestion.addEventListener( "click" ,(e) =>{
  if(e.target.tagName === "LI"){
      let numberqusetion = e.target.id
      let num = numberqusetion.replace("q" , "")
      currentQuestionIndex = Number(num)-1;
      if(currentQuestionIndex === questions.length-1){
          next.innerHTML = `Supmit`;
          next.classList.add("submit-btn");
      }else{
          next.innerHTML = `Next <i class="fa-solid fa-arrow-right"></i>`;
          next.classList.add("next-btn");
          next.classList.remove("submit-btn");
      }
      if(currentQuestionIndex === 0){
          prev.disabled = true;
      }else{
          prev.disabled = false ;
          
      }
      displayQuestions(questions)
      let lineli = document.querySelectorAll(`#lineQuestion ul li`);
      lineli.forEach((p) => {p.classList.remove("done2")})
      let li =document.querySelector(`#lineQuestion ul #q${currentQuestionIndex+1}`);
      li.classList.add("done2");
  }
})*/