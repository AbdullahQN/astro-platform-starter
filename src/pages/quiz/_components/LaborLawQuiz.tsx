import { useState, useMemo } from 'react';
import { getRandomQuestions, calculateScore, type QuizQuestion } from './quizData';

const QUESTIONS_PER_QUIZ = 10;

export default function LaborLawQuiz() {
  const [currentStep, setCurrentStep] = useState<'intro' | 'quiz' | 'results'>('intro');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const startQuiz = () => {
    const randomQuestions = getRandomQuestions(QUESTIONS_PER_QUIZ);
    setQuestions(randomQuestions);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setSelectedOption(null);
    setShowExplanation(false);
    setCurrentStep('quiz');
  };

  const handleOptionSelect = (optionIndex: number) => {
    if (showExplanation) return;
    setSelectedOption(optionIndex);
  };

  const handleConfirmAnswer = () => {
    if (selectedOption === null) return;

    const currentQuestion = questions[currentQuestionIndex];
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: selectedOption
    }));
    setShowExplanation(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      setCurrentStep('results');
    }
  };

  const result = useMemo(() => {
    if (currentStep !== 'results') return null;
    return calculateScore(answers, questions);
  }, [currentStep, answers, questions]);

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div dir="rtl" className="w-full">
      {currentStep === 'intro' && (
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-8 rounded-full bg-primary/20">
            <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>

          <h1 className="mb-4 text-3xl font-bold sm:text-4xl">
            تحدي نظام العمل
          </h1>

          <p className="mb-10 text-lg text-gray-400">
            اختبر معرفتك بحقوقك وواجباتك كموظف في القطاع الخاص
          </p>

          <div className="grid grid-cols-2 gap-4 mb-10 text-center sm:grid-cols-4">
            <div className="p-4 rounded-xl bg-white/5">
              <div className="mb-1 text-2xl font-bold text-primary">{QUESTIONS_PER_QUIZ}</div>
              <div className="text-sm text-gray-400">سؤال</div>
            </div>
            <div className="p-4 rounded-xl bg-white/5">
              <div className="mb-1 text-2xl font-bold text-primary">4</div>
              <div className="text-sm text-gray-400">خيارات</div>
            </div>
            <div className="p-4 rounded-xl bg-white/5">
              <div className="mb-1 text-2xl font-bold text-primary">1</div>
              <div className="text-sm text-gray-400">إجابة صحيحة</div>
            </div>
            <div className="p-4 rounded-xl bg-white/5">
              <div className="mb-1 text-2xl font-bold text-green-400">شرح</div>
              <div className="text-sm text-gray-400">بعد كل سؤال</div>
            </div>
          </div>

          <button
            onClick={startQuiz}
            className="px-10 py-4 text-lg font-semibold transition-all rounded-full bg-primary text-primary-content hover:bg-primary/90 hover:scale-105"
          >
            ابدأ التحدي
          </button>
        </div>
      )}

      {currentStep === 'quiz' && currentQuestion && (
        <div>
          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3 text-sm text-gray-400">
              <span>السؤال {currentQuestionIndex + 1} من {questions.length}</span>
              <span>{Math.round((currentQuestionIndex / questions.length) * 100)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full transition-all duration-500 rounded-full bg-primary"
                style={{ width: `${((currentQuestionIndex + (showExplanation ? 1 : 0)) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question card */}
          <div className="p-6 mb-6 rounded-2xl bg-white/5 sm:p-8">
            <h2 className="mb-8 text-xl font-semibold leading-relaxed sm:text-2xl">
              {currentQuestion.question}
            </h2>

            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedOption === index;
                const isCorrect = index === currentQuestion.correctAnswer;
                const showResult = showExplanation;

                let buttonStyles = "w-full p-4 text-right rounded-xl border-2 transition-all duration-200 ";

                if (showResult) {
                  if (isCorrect) {
                    buttonStyles += "border-green-500 bg-green-500/10 text-green-300";
                  } else if (isSelected && !isCorrect) {
                    buttonStyles += "border-red-500 bg-red-500/10 text-red-300";
                  } else {
                    buttonStyles += "border-white/10 bg-white/5 text-gray-500";
                  }
                } else {
                  if (isSelected) {
                    buttonStyles += "border-primary bg-primary/10 text-white";
                  } else {
                    buttonStyles += "border-white/10 bg-white/5 text-white hover:border-white/30 hover:bg-white/10";
                  }
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleOptionSelect(index)}
                    disabled={showExplanation}
                    className={buttonStyles}
                  >
                    <span className="flex items-center gap-4">
                      <span className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                        showResult
                          ? isCorrect
                            ? 'bg-green-500 text-white'
                            : isSelected
                              ? 'bg-red-500 text-white'
                              : 'bg-white/10 text-gray-500'
                          : isSelected
                            ? 'bg-primary text-primary-content'
                            : 'bg-white/10 text-white'
                      }`}>
                        {String.fromCharCode(1571 + index)}
                      </span>
                      <span className="text-base">{option}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Explanation */}
          {showExplanation && (
            <div className="p-6 mb-6 border rounded-2xl bg-blue-500/10 border-blue-500/30">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 p-2 rounded-full bg-blue-500/20">
                  <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="mb-2 font-semibold text-blue-300">التوضيح</h4>
                  <p className="leading-relaxed text-gray-300">{currentQuestion.explanation}</p>
                </div>
              </div>
            </div>
          )}

          {/* Action button */}
          <div className="text-center">
            {!showExplanation ? (
              <button
                onClick={handleConfirmAnswer}
                disabled={selectedOption === null}
                className="px-10 py-4 text-lg font-semibold transition-all rounded-full bg-primary text-primary-content hover:bg-primary/90 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                تأكيد الإجابة
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="px-10 py-4 text-lg font-semibold transition-all rounded-full bg-primary text-primary-content hover:bg-primary/90"
              >
                {currentQuestionIndex < questions.length - 1 ? 'السؤال التالي' : 'عرض النتيجة'}
              </button>
            )}
          </div>
        </div>
      )}

      {currentStep === 'results' && result && (
        <div className="text-center">
          {/* Score circle */}
          <div className="relative inline-flex items-center justify-center w-40 h-40 mb-8">
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-white/10"
              />
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray={440}
                strokeDashoffset={440 - (440 * result.percentage) / 100}
                strokeLinecap="round"
                className={result.percentage >= 70 ? 'text-green-500' : result.percentage >= 50 ? 'text-yellow-500' : 'text-red-500'}
              />
            </svg>
            <div className="text-center">
              <div className="text-4xl font-bold">{result.percentage}%</div>
              <div className="text-sm text-gray-400">{result.score}/{result.total}</div>
            </div>
          </div>

          <h2 className="mb-2 text-2xl font-bold sm:text-3xl">نتيجتك</h2>

          <div className={`inline-block px-6 py-2 mb-8 text-lg font-semibold rounded-full ${
            result.percentage >= 70 ? 'bg-green-500/20 text-green-400' :
            result.percentage >= 50 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'
          }`}>
            {result.level}
          </div>

          {/* Review section */}
          <div className="p-6 mb-8 text-right rounded-2xl bg-white/5">
            <h3 className="mb-6 text-lg font-semibold">مراجعة الإجابات</h3>
            <div className="space-y-4">
              {questions.map((q, index) => {
                const userAnswer = answers[q.id];
                const isCorrect = userAnswer === q.correctAnswer;
                return (
                  <div key={q.id} className="p-4 rounded-xl bg-white/5">
                    <div className="flex items-start gap-3">
                      <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        isCorrect ? 'bg-green-500' : 'bg-red-500'
                      }`}>
                        {isCorrect ? '✓' : '✗'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="mb-2 font-medium leading-relaxed">{index + 1}. {q.question}</p>
                        <div className="text-sm">
                          {isCorrect ? (
                            <span className="text-green-400">إجابتك صحيحة: {q.options[q.correctAnswer]}</span>
                          ) : (
                            <div className="space-y-1">
                              <div className="text-red-400">إجابتك: {q.options[userAnswer]}</div>
                              <div className="text-green-400">الإجابة الصحيحة: {q.options[q.correctAnswer]}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action buttons */}
          <button
            onClick={startQuiz}
            className="px-10 py-4 text-lg font-semibold transition-all rounded-full bg-primary text-primary-content hover:bg-primary/90 hover:scale-105"
          >
            إعادة التحدي
          </button>

          <p className="mt-8 text-sm text-gray-500">
            للمزيد من المعلومات، راجع نظام العمل السعودي على موقع وزارة الموارد البشرية
          </p>
        </div>
      )}
    </div>
  );
}
