class MathPracticeApp {
    constructor() {
        this.currentExerciseType = 'substitution';
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.settings = {
            difficulty: 'medium',
            questionCount: 10,
            minNumber: 1,
            maxNumber: 100
        };
        
        this.initElements();
        this.bindEvents();
        this.loadSettingsFromInputs();
    }

    initElements() {
        // Sidebar elements
        this.sidebar = document.getElementById('sidebar');
        this.sidebarToggle = document.getElementById('sidebarToggle');
        this.mobileMenuBtn = document.getElementById('mobileMenuBtn');
        this.exerciseTypeItems = document.querySelectorAll('.exercise-type');
        this.minNumberInput = document.getElementById('minNumber');
        this.maxNumberInput = document.getElementById('maxNumber');
        
        // Header elements
        this.exerciseTitle = document.getElementById('exerciseTitle');
        this.exerciseDescription = document.getElementById('exerciseDescription');
        
        // Settings panel
        this.difficultySelect = document.getElementById('difficulty');
        this.questionCountInput = document.getElementById('questionCount');
        this.startBtn = document.getElementById('startBtn');
        this.settingsPanel = document.getElementById('settingsPanel');
        
        // Quiz section
        this.quizSection = document.getElementById('quizSection');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.questionNumber = document.getElementById('questionNumber');
        this.questionPoints = document.getElementById('questionPoints');
        this.questionContent = document.getElementById('questionContent');
        this.answerInput = document.getElementById('answerInput');
        this.checkBtn = document.getElementById('checkBtn');
        this.feedback = document.getElementById('feedback');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        
        // Results section
        this.resultsSection = document.getElementById('resultsSection');
        this.resultsSummary = document.getElementById('resultsSummary');
        this.resultsDetails = document.getElementById('resultsDetails');
        this.restartBtn = document.getElementById('restartBtn');
    }

    bindEvents() {
        // Exercise type selection
        this.exerciseTypeItems.forEach(item => {
            item.addEventListener('click', () => this.selectExerciseType(item.dataset.type));
        });

        // Range settings
        this.minNumberInput.addEventListener('change', () => this.updateRangeSettings());
        this.maxNumberInput.addEventListener('change', () => this.updateRangeSettings());

        // Settings
        this.difficultySelect.addEventListener('change', () => this.updateSettings());
        this.questionCountInput.addEventListener('change', () => this.updateSettings());
        this.startBtn.addEventListener('click', () => this.startQuiz());

        // Quiz controls
        this.checkBtn.addEventListener('click', () => this.checkAnswer());
        this.answerInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.checkAnswer();
        });
        this.prevBtn.addEventListener('click', () => this.navigateQuestion(-1));
        this.nextBtn.addEventListener('click', () => this.navigateQuestion(1));

        // Results
        this.restartBtn.addEventListener('click', () => this.restart());

        // Mobile sidebar
        this.mobileMenuBtn.addEventListener('click', () => this.toggleSidebar());
        this.sidebarToggle.addEventListener('click', () => this.toggleSidebar());

        // Close sidebar on overlay click (mobile)
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024 && 
                this.sidebar.classList.contains('open') && 
                !this.sidebar.contains(e.target) && 
                !this.mobileMenuBtn.contains(e.target)) {
                this.closeSidebar();
            }
        });
    }

    loadSettingsFromInputs() {
        this.settings.minNumber = parseInt(this.minNumberInput.value) || 1;
        this.settings.maxNumber = parseInt(this.maxNumberInput.value) || 100;
        this.settings.difficulty = this.difficultySelect.value;
        this.settings.questionCount = parseInt(this.questionCountInput.value) || 10;
    }

    updateRangeSettings() {
        const min = parseInt(this.minNumberInput.value) || 1;
        const max = parseInt(this.maxNumberInput.value) || 100;
        
        if (min >= max) {
            this.maxNumberInput.value = min + 1;
        }
        
        this.settings.minNumber = min;
        this.settings.maxNumber = Math.max(max, min + 1);
    }

    updateSettings() {
        this.settings.difficulty = this.difficultySelect.value;
        this.settings.questionCount = parseInt(this.questionCountInput.value) || 10;
    }

    selectExerciseType(type) {
        this.currentExerciseType = type;
        
        // Update UI
        this.exerciseTypeItems.forEach(item => {
            item.classList.toggle('active', item.dataset.type === type);
        });
        
        // Update header
        const titles = {
            substitution: { title: 'Behelyettesítési feladatok', desc: 'Helyettesítsd be a számokat a kifejezésbe és számold ki az értéket!' },
            addition: { title: 'Összeadási feladatok', desc: 'Végezd el az összeadásokat a megadott számtartományban!' },
            subtraction: { title: 'Kivonási feladatok', desc: 'Végezd el a kivonásokat a megadott számtartományban!' }
        };
        
        this.exerciseTitle.textContent = titles[type].title;
        this.exerciseDescription.textContent = titles[type].desc;
        
        // Close sidebar on mobile
        if (window.innerWidth <= 1024) {
            this.closeSidebar();
        }
    }

    toggleSidebar() {
        this.sidebar.classList.toggle('open');
    }

    closeSidebar() {
        this.sidebar.classList.remove('open');
    }

    startQuiz() {
        this.loadSettingsFromInputs();
        this.generateQuestions();
        this.currentQuestionIndex = 0;
        this.userAnswers = new Array(this.questions.length).fill(null);
        
        // Show quiz section
        this.settingsPanel.style.display = 'none';
        this.quizSection.style.display = 'block';
        this.resultsSection.style.display = 'none';
        
        this.renderQuestion();
        this.updateProgress();
        this.updateNavigation();
        this.answerInput.focus();
    }

    generateQuestions() {
        this.questions = [];
        
        for (let i = 0; i < this.settings.questionCount; i++) {
            let question;
            
            switch (this.currentExerciseType) {
                case 'substitution':
                    question = this.generateSubstitutionQuestion();
                    break;
                case 'addition':
                    question = this.generateAdditionQuestion();
                    break;
                case 'subtraction':
                    question = this.generateSubtractionQuestion();
                    break;
            }
            
            this.questions.push(question);
        }
    }

    getRandomNumber(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    getDifficultyMultiplier() {
        const multipliers = {
            easy: 1,
            medium: 2,
            hard: 3
        };
        return multipliers[this.settings.difficulty] || 1;
    }

    generateSubstitutionQuestion() {
        const multiplier = this.getDifficultyMultiplier();
        const min = this.settings.minNumber;
        const max = this.settings.maxNumber;
        
        // Generate expression with 1-3 variables based on difficulty
        const variableCount = Math.min(multiplier, 3);
        const variables = {};
        const variableNames = ['a', 'b', 'c'];
        let expression = '';
        let answer = 0;
        
        // Create a simple arithmetic expression
        const operations = ['+', '-', '*'];
        let currentValue = 0;
        let firstTerm = true;
        
        for (let i = 0; i < variableCount; i++) {
            const varName = variableNames[i];
            const value = this.getRandomNumber(min, max);
            variables[varName] = value;
            
            if (firstTerm) {
                expression += varName;
                currentValue = value;
                firstTerm = false;
            } else {
                const op = operations[this.getRandomNumber(0, operations.length - 1)];
                expression += ` ${op} ${varName}`;
                
                switch (op) {
                    case '+': currentValue += value; break;
                    case '-': currentValue -= value; break;
                    case '*': currentValue *= value; break;
                }
            }
        }
        
        // Add a constant term sometimes
        if (this.getRandomNumber(0, 1) === 1) {
            const constant = this.getRandomNumber(min, max);
            const op = operations[this.getRandomNumber(0, operations.length - 1)];
            expression += ` ${op} ${constant}`;
            
            switch (op) {
                case '+': currentValue += constant; break;
                case '-': currentValue -= constant; break;
                case '*': currentValue *= constant; break;
            }
        }
        
        return {
            type: 'substitution',
            expression: expression,
            variables: variables,
            answer: currentValue,
            displayExpression: this.formatExpressionForDisplay(expression, variables)
        };
    }

    generateAdditionQuestion() {
        const multiplier = this.getDifficultyMultiplier();
        const min = this.settings.minNumber;
        const max = this.settings.maxNumber;
        
        // Number of terms based on difficulty
        const termCount = Math.min(multiplier + 1, 4);
        const terms = [];
        let answer = 0;
        
        for (let i = 0; i < termCount; i++) {
            // Adjust range based on difficulty
            const termMax = max * multiplier;
            const term = this.getRandomNumber(min, termMax);
            terms.push(term);
            answer += term;
        }
        
        const expression = terms.join(' + ');
        
        return {
            type: 'addition',
            expression: expression,
            terms: terms,
            answer: answer,
            displayExpression: expression
        };
    }

    generateSubtractionQuestion() {
        const multiplier = this.getDifficultyMultiplier();
        const min = this.settings.minNumber;
        const max = this.settings.maxNumber;
        
        // For subtraction, we need to ensure positive results for easier levels
        let terms = [];
        let answer = 0;
        
        if (this.settings.difficulty === 'easy') {
            // Simple a - b where a > b
            const a = this.getRandomNumber(min + 1, max);
            const b = this.getRandomNumber(min, a - 1);
            terms = [a, b];
            answer = a - b;
        } else {
            // Chain subtraction: a - b - c ...
            const termCount = Math.min(multiplier + 1, 4);
            let currentValue = this.getRandomNumber(min * multiplier, max * multiplier);
            terms.push(currentValue);
            
            for (let i = 1; i < termCount; i++) {
                const termMax = this.settings.difficulty === 'hard' ? max * multiplier : currentValue;
                const term = this.getRandomNumber(min, Math.max(min, termMax));
                terms.push(term);
                currentValue -= term;
            }
            
            answer = currentValue;
        }
        
        const expression = terms.join(' - ');
        
        return {
            type: 'subtraction',
            expression: expression,
            terms: terms,
            answer: answer,
            displayExpression: expression
        };
    }

    formatExpressionForDisplay(expression, variables) {
        let display = expression;
        for (const [varName, value] of Object.entries(variables)) {
            const regex = new RegExp(`\\b${varName}\\b`, 'g');
            display = display.replace(regex, `<span class="variable-value">${value}</span>`);
        }
        return display;
    }

    renderQuestion() {
        const question = this.questions[this.currentQuestionIndex];
        const userAnswer = this.userAnswers[this.currentQuestionIndex];
        const isAnswered = userAnswer !== null;
        
        // Update question number
        this.questionNumber.textContent = `${this.currentQuestionIndex + 1}.`;
        
        // Render expression
        this.questionContent.innerHTML = `<div class="expression">${question.displayExpression}</div>`;
        
        // Update answer input
        this.answerInput.value = userAnswer !== null ? userAnswer : '';
        this.answerInput.className = 'answer-input';
        this.answerInput.disabled = isAnswered;
        this.answerInput.placeholder = isAnswered ? 'Már válaszoltál' : 'Írd ide a válaszod...';
        
        // Update check button
        this.checkBtn.disabled = isAnswered;
        this.checkBtn.textContent = isAnswered ? 'Már ellenőrizve' : 'Ellenőrzés';
        
        // Update feedback
        if (isAnswered) {
            const isCorrect = parseInt(userAnswer) === question.answer;
            this.feedback.className = `feedback ${isCorrect ? 'correct' : 'incorrect'}`;
            this.feedback.innerHTML = `
                <svg class="feedback-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    ${isCorrect 
                        ? '<polyline points="20 6 9 17 4 12"></polyline>' 
                        : '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>'}
                </svg>
                <span>${isCorrect ? 'Helyes válasz! 🎉' : `Helytelen. A helyes válasz: ${question.answer}`}</span>
            `;
            this.answerInput.classList.add(isCorrect ? 'correct' : 'incorrect');
        } else {
            this.feedback.className = 'feedback';
            this.feedback.innerHTML = '';
        }
    }

    checkAnswer() {
        const value = this.answerInput.value.trim();
        if (value === '') return;
        
        const answer = parseInt(value);
        if (isNaN(answer)) return;
        
        this.userAnswers[this.currentQuestionIndex] = answer;
        this.renderQuestion();
        this.updateNavigation();
    }

    navigateQuestion(direction) {
        const newIndex = this.currentQuestionIndex + direction;
        if (newIndex >= 0 && newIndex < this.questions.length) {
            this.currentQuestionIndex = newIndex;
            this.renderQuestion();
            this.updateProgress();
            this.updateNavigation();
            this.answerInput.focus();
        }
    }

    updateProgress() {
        const progress = ((this.currentQuestionIndex + 1) / this.questions.length) * 100;
        this.progressFill.style.width = `${progress}%`;
        this.progressText.textContent = `Kérdés ${this.currentQuestionIndex + 1} / ${this.questions.length}`;
    }

    updateNavigation() {
        this.prevBtn.disabled = this.currentQuestionIndex === 0;
        
        const allAnswered = this.userAnswers.every(a => a !== null);
        if (this.currentQuestionIndex === this.questions.length - 1) {
            this.nextBtn.textContent = allAnswered ? 'Eredmények' : 'Következő';
            this.nextBtn.disabled = !allAnswered;
        } else {
            this.nextBtn.textContent = 'Következő';
            this.nextBtn.disabled = false;
        }
        
        // If on last question and all answered, next button shows results
        if (this.currentQuestionIndex === this.questions.length - 1 && allAnswered) {
            this.nextBtn.onclick = () => this.showResults();
        } else {
            this.nextBtn.onclick = () => this.navigateQuestion(1);
        }
    }

    showResults() {
        this.quizSection.style.display = 'none';
        this.resultsSection.style.display = 'block';
        
        this.calculateAndRenderResults();
    }

    calculateAndRenderResults() {
        let correctCount = 0;
        const results = [];
        
        this.questions.forEach((question, index) => {
            const userAnswer = this.userAnswers[index];
            const isCorrect = userAnswer !== null && parseInt(userAnswer) === question.answer;
            if (isCorrect) correctCount++;
            
            results.push({
                question: question,
                userAnswer: userAnswer,
                correctAnswer: question.answer,
                isCorrect: isCorrect
            });
        });
        
        const totalCount = this.questions.length;
        const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
        
        // Render summary
        this.resultsSummary.innerHTML = `
            <div class="summary-card correct">
                <div class="summary-value">${correctCount}</div>
                <div class="summary-label">Helyes válaszok</div>
            </div>
            <div class="summary-card incorrect">
                <div class="summary-value">${totalCount - correctCount}</div>
                <div class="summary-label">Helytelen válaszok</div>
            </div>
            <div class="summary-card accuracy">
                <div class="summary-value">${accuracy}%</div>
                <div class="summary-label">Pontosság</div>
            </div>
        `;
        
        // Render details
        let detailsHtml = '<h3>Részletes eredmények</h3><div class="results-list">';
        
        results.forEach((result, index) => {
            const question = result.question;
            const userAnswer = result.userAnswer;
            const isCorrect = result.isCorrect;
            
            detailsHtml += `
                <div class="result-item ${isCorrect ? 'correct' : 'incorrect'}">
                    <div class="result-number">${index + 1}</div>
                    <div class="result-expression">${question.displayExpression}</div>
                    <div class="result-answer">
                        <span class="user-answer ${isCorrect ? 'correct' : 'incorrect'}">
                            ${userAnswer !== null ? userAnswer : 'Nincs válasz'}
                        </span>
                        ${!isCorrect && userAnswer !== null ? `
                            <span class="correct-answer">Helyes: ${question.answer}</span>
                        ` : ''}
                    </div>
                </div>
            `;
        });
        
        detailsHtml += '</div>';
        this.resultsDetails.innerHTML = detailsHtml;
    }

    restart() {
        this.resultsSection.style.display = 'none';
        this.settingsPanel.style.display = 'block';
        this.quizSection.style.display = 'none';
        
        // Reset form
        this.answerInput.value = '';
        this.feedback.innerHTML = '';
        this.progressFill.style.width = '0%';
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MathPracticeApp();
});
