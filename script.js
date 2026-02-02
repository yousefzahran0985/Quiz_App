let quizData = [];
let currentQuiz = 0;
let score = 0;
let userAnswers = {};

// عناصر الـ UI
const quiz = document.getElementById('quiz');
const authContainer = document.getElementById('auth-container');
const questionEl = document.getElementById('question');
const nextBtn = document.getElementById('next');
const prevBtn = document.getElementById('prev');
const qNumber = document.getElementById('question-number');
const welcomeUser = document.getElementById('welcome-user');

// 1. نظام الحسابات
function toggleAuth() {
    const loginBox = document.getElementById('login-box');
    const signupBox = document.getElementById('signup-box');
    loginBox.style.display = loginBox.style.display === 'none' ? 'block' : 'none';
    signupBox.style.display = signupBox.style.display === 'none' ? 'block' : 'none';
}

function signup() {
    const user = document.getElementById('signup-username').value;
    const pass = document.getElementById('signup-password').value;
    if (user && pass) {
        localStorage.setItem('quiz_user', JSON.stringify({username: user, password: pass}));
        alert("Account created! Please login.");
        toggleAuth();
    } else { alert("Fill all fields!"); }
}

function login() {
    const user = document.getElementById('login-username').value;
    const pass = document.getElementById('login-password').value;
    const stored = JSON.parse(localStorage.getItem('quiz_user'));

    if (stored && user === stored.username && pass === stored.password) {
        authContainer.style.display = 'none';
        quiz.style.display = 'block';
        welcomeUser.innerText = `Hi, ${user}`;
        startQuiz();
    } else { alert("Wrong username or password!"); }
}

// 2. نظام الاختبار
function startQuiz() {
    fetch('questions.json')
        .then(res => res.json())
        .then(data => {
            quizData = data;
            loadQuiz();
        });
}

function loadQuiz() {
    resetOptions();
    const currentData = quizData[currentQuiz];
    
    qNumber.innerText = `Q: ${currentQuiz + 1}/${quizData.length}`;
    questionEl.innerText = currentData.question;
    document.getElementById('a_text').innerText = currentData.a;
    document.getElementById('b_text').innerText = currentData.b;
    document.getElementById('c_text').innerText = currentData.c;
    document.getElementById('d_text').innerText = currentData.d;

    if (userAnswers[currentQuiz]) {
        showCorrectColors(userAnswers[currentQuiz]);
    }

    prevBtn.disabled = currentQuiz === 0;
    nextBtn.innerText = currentQuiz === quizData.length - 1 ? "Finish" : "Next";
}

function resetOptions() {
    const options = document.querySelectorAll('ul li');
    options.forEach(li => {
        li.classList.remove('correct', 'wrong');
        li.style.pointerEvents = 'auto';
        li.querySelector('input').checked = false;
    });
}

function showCorrectColors(selectedId) {
    const correct = quizData[currentQuiz].correct;
    document.querySelectorAll('ul li').forEach(li => {
        li.style.pointerEvents = 'none';
        const radioId = li.querySelector('input').id;
        if (radioId === correct) li.classList.add('correct');
        if (radioId === selectedId && selectedId !== correct) li.classList.add('wrong');
        if (radioId === selectedId) li.querySelector('input').checked = true;
    });
}

document.querySelectorAll('ul li').forEach(item => {
    item.addEventListener('click', () => {
        if (userAnswers[currentQuiz]) return;
        const selectedId = item.querySelector('input').id;
        userAnswers[currentQuiz] = selectedId;
        if (selectedId === quizData[currentQuiz].correct) score++;
        showCorrectColors(selectedId);
    });
});

nextBtn.addEventListener('click', () => {
    if (!userAnswers[currentQuiz]) return alert("Select an answer!");
    currentQuiz++;
    currentQuiz < quizData.length ? loadQuiz() : showFinalResult();
});

prevBtn.addEventListener('click', () => {
    currentQuiz--;
    loadQuiz();
});

function showFinalResult() {
    quiz.innerHTML = `
        <div style="text-align:center;">
            <h2>Quiz Completed!</h2>
            <p style="font-size:1.5rem;">Score: ${score}/${quizData.length}</p>
            <button onclick="location.reload()">Restart</button>
        </div>
    `;
}

// Dark Mode
document.getElementById('checkbox').addEventListener('change', (e) => {
    document.documentElement.setAttribute('data-theme', e.target.checked ? 'dark' : 'light');
});