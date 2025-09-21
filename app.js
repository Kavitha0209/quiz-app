const state = {
  questions: [],
  current: 0,
  score: 0,
  timer: null,
  timeLeft: 0,
  perQuestionTime: 15
};

// Load local JSON file
async function loadLocalQuestions() {
  const res = await fetch('questions.json');
  return res.json();
}

// Start quiz
function startQuiz(qs) {
  state.questions = qs;
  state.current = 0;
  state.score = 0;
  renderQuestion();
}

// Render question screen
function renderQuestion() {
  const q = state.questions[state.current];
  const app = document.getElementById('app');

  app.innerHTML = `
    <div class="status">
      <span>Q ${state.current + 1} of ${state.questions.length}</span>
      <span>Time: <span id="timer">${state.perQuestionTime}</span>s</span>
      <span>Score: ${state.score}</span>
    </div>
    <div class="q">${q.question}</div>
    <ul>
      ${q.choices.map((c,i)=>
        `<li><button class="option" data-i="${i}">${c}</button></li>`
      ).join('')}
    </ul>
    <div id="feedback"></div>
  `;

  // Bind option clicks
  app.querySelectorAll('.option').forEach(btn=>{
    btn.onclick = () => checkAnswer(parseInt(btn.dataset.i));
  });

  // Start timer
  state.timeLeft = state.perQuestionTime;
  updateTimer();
  state.timer = setInterval(() => {
    state.timeLeft--;
    updateTimer();
    if(state.timeLeft <= 0){
      clearInterval(state.timer);
      checkAnswer(-1); // no answer
    }
  }, 1000);
}

function updateTimer(){
  document.getElementById('timer').textContent = state.timeLeft;
}

// Check answer
function checkAnswer(choiceIndex){
  clearInterval(state.timer);
  const q = state.questions[state.current];
  const correct = choiceIndex === q.answerIndex;
  if(correct) state.score++;

  const fb = document.getElementById('feedback');
  fb.innerHTML = correct
    ? `<span class="correct">✅ Correct!</span><br>${q.explanation || ''}`
    : `<span class="wrong">❌ Wrong</span><br>Answer: ${q.choices[q.answerIndex]}<br>${q.explanation || ''}`;

  // Move to next
  setTimeout(()=> {
    state.current++;
    if(state.current < state.questions.length) renderQuestion();
    else showResults();
  }, 1500);
}

// Results screen
function showResults(){
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="results">
      <h2>Your Score: ${state.score}/${state.questions.length}</h2>
      <p>Percentage: ${Math.round((state.score/state.questions.length)*100)}%</p>
      <button class="action" onclick="reviewAnswers()">Review</button>
      <button class="action" onclick="restartQuiz()">Retry</button>
    </div>
  `;
}

// Review screen
function reviewAnswers(){
  const app = document.getElementById('app');
  app.innerHTML = `
    <h2>Review</h2>
    <ol>
      ${state.questions.map((q,i)=>`
        <li>
          <div><strong>${q.question}</strong></div>
          <div>Correct: ${q.choices[q.answerIndex]}</div>
          <div>${q.explanation || ''}</div>
        </li>`).join('')}
    </ol>
    <button class="action" onclick="restartQuiz()">Retry</button>
  `;
}

// Restart
function restartQuiz(){
  startQuiz(state.questions);
}

// Initial start screen
document.getElementById('app').innerHTML = `
  <div class="results">
    <h2>Welcome to Quiz App</h2>
    <button class="action" id="startBtn">Start Quiz</button>
  </div>
`;

document.getElementById('startBtn').onclick = async () => {
  const qs = await loadLocalQuestions();
  startQuiz(qs);
};
