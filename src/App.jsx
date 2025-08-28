import React, { useState, useEffect } from 'react';
import './App.css'


const QuizApp = () => {
  // States
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [countdown, setCountdown] = useState(3);

  
  useEffect(() => {
    if (quizStarted && questions.length === 0) {
      fetch('https://opentdb.com/api.php?amount=10&type=multiple')
        .then((res) => res.json())
        .then((data) => {
          setQuestions(data.results.map(question => ({
            ...question,
            answers: shuffleArray([...question.incorrect_answers, question.correct_answer])
          })));
          setLoading(false);
        })
        .catch((error) => {
          console.error('Error fetching questions:', error);
          setLoading(false);
        });
    }
  }, [quizStarted, questions.length]);

  
  useEffect(() => {
    if (quizStarted && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [quizStarted, countdown]);

  
  const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  
  const handleAnswerClick = (answer) => {
    if (selectedAnswer) return; 
    
    setSelectedAnswer(answer);
    const correct = questions[currentIndex].correct_answer === answer;
    setIsCorrect(correct);
    
    if (correct) {
      setScore(score + 1);
    }
    
    
    setTimeout(() => {
      if (currentIndex === questions.length - 1) {
        setShowScore(true);
      } else {
        setCurrentIndex(currentIndex + 1);
        setSelectedAnswer(null);
        setIsCorrect(null);
      }
    }, 1500);
  };

  
  const restartQuiz = () => {
    setQuestions([]);
    setCurrentIndex(0);
    setScore(0);
    setShowScore(false);
    setLoading(true);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setQuizStarted(false);
    setCountdown(3);
  };

  
  const startQuiz = () => {
    setQuizStarted(true);
  };

  
  const decodeHtml = (html) => {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  };

  
  if (loading && quizStarted) {
    return (
      <div className="quiz-container">
        <div className="quiz-card">
          <div className="loading">
            <h2>Loading Questions...</h2>
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }


  if (!quizStarted) {
    return (
      <div className="quiz-container">
        <div className="quiz-card start-screen">
          <h1>Welcome to the Quiz Challenge</h1>
          <p>Test your knowledge with 10 questions from various categories. Can you score 100%?</p>
          {countdown > 0 ? (
            <button className="start-btn" onClick={startQuiz}>
              Starting Quiz
            </button>
          ) : (
            <button className="start-btn" onClick={startQuiz}>
              Start Quiz
            </button>
          )}
        </div>
      </div>
    );
  }

  
  if (showScore) {
    return (
      <div className="quiz-container">
        <div className="quiz-card score-screen">
          <h2>Quiz Completed!</h2>
          <div className="score-circle">
            <span className="score-text">{score}/10</span>
          </div>
          <p className="score-message">
            {score === 10 ? 'Perfect! You are a genius!' : 
             score >= 7 ? 'Great job! Well done!' : 
             score >= 5 ? 'Good effort! Keep practicing!' : 
             'Keep learning and try again!'}
          </p>
          <button className="restart-btn" onClick={restartQuiz}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  
  return (
    <div className="quiz-container">
      <div className="quiz-card">
        <div className="quiz-header">
          <div className="question-count">
            Question {currentIndex + 1}/{questions.length}
          </div>
          <div className="score-display">
            Score: <span>{score}</span>
          </div>
        </div>
        
        <div className="progress-bar">
          <div 
            className="progress" 
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          ></div>
        </div>
        
        <h2 className="question-text">{decodeHtml(questions[currentIndex].question)}</h2>
        
        <div className="category">
          Category: {questions[currentIndex].category}
        </div>
        
        <div className="difficulty">
          Difficulty: {questions[currentIndex].difficulty}
        </div>
        
        <div className="answers-container">
          {questions[currentIndex].answers.map((answer, index) => (
            <button
              key={index}
              className={`answer-btn ${
                selectedAnswer === answer
                  ? isCorrect
                    ? 'correct'
                    : 'incorrect'
                  : ''
              } ${selectedAnswer && answer === questions[currentIndex].correct_answer ? 'correct-answer' : ''}`}
              onClick={() => handleAnswerClick(answer)}
              disabled={selectedAnswer}
            >
              {decodeHtml(answer)}
            </button>
          ))}
        </div>
        
        {selectedAnswer && (
          <div className={`feedback ${isCorrect ? 'correct-feedback' : 'incorrect-feedback'}`}>
            {isCorrect ? 'Correct! 🎉' : `Sorry, the correct answer is: ${decodeHtml(questions[currentIndex].correct_answer)}`}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizApp;