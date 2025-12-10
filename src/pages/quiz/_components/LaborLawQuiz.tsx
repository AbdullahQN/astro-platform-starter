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
          <div className="max-w-2xl mx-auto">
            <h2 className="mb-6 text-2xl font-bold sm:text-3xl">
              تحدي المعرفة بنظام العمل السعودي
            </h2>
            <p className="mb-4 text-lg text-gray-300">
              اختبر مدى معرفتك بحقوقك وواجباتك كموظف في القطاع الخاص
            </p>
            <div className="p-6 mb-8 text-right rounded-lg bg-gray-800/50">
              <h3 className="mb-4 text-lg font-semibold text-primary">عن هذا التحدي:</h3>
              <ul className="space-y-2 text-gray-300">
                <li>• يتكون من {QUESTIONS_PER_QUIZ} أسئلة متنوعة من نظام العمل</li>
                <li>• كل سؤال له إجابة واحدة صحيحة</li>
                <li>• ستحصل على شرح مفصل بعد كل إجابة</li>
                <li>• ستعرف مستواك في نهاية التحدي</li>
              </ul>
            </div>
            <button onClick={startQuiz} className="btn btn-lg">
              ابدأ التحدي
            </button>
          </div>
        </div>
      )}

      {currentStep === 'quiz' && currentQuestion && (
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <span className="text-sm text-gray-400">
              السؤال {currentQuestionIndex + 1} من {questions.length}
            </span>
            <div className="flex items-center gap-2">
              {questions.map((_, index) => (
                <div
                  key={index}
                  className={`w-3 h-3 rounded-full ${
                    index < currentQuestionIndex
                      ? 'bg-primary'
                      : index === currentQuestionIndex
                      ? 'bg-primary/50'
                      : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="p-6 mb-6 rounded-lg bg-gray-800/50">
            <h3 className="mb-6 text-xl font-semibold leading-relaxed">
              {currentQuestion.question}
            </h3>

            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedOption === index;
                const isCorrect = index === currentQuestion.correctAnswer;
                const showResult = showExplanation;

                let buttonClass = "w-full p-4 text-right rounded-lg border-2 transition-all ";

                if (showResult) {
                  if (isCorrect) {
                    buttonClass += "border-green-500 bg-green-500/20 text-green-300";
                  } else if (isSelected && !isCorrect) {
                    buttonClass += "border-red-500 bg-red-500/20 text-red-300";
                  } else {
                    buttonClass += "border-gray-600 bg-gray-700/50 text-gray-400";
                  }
                } else {
                  if (isSelected) {
                    buttonClass += "border-primary bg-primary/20 text-white";
                  } else {
                    buttonClass += "border-gray-600 bg-gray-700/50 text-white hover:border-gray-500 hover:bg-gray-700";
                  }
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleOptionSelect(index)}
                    disabled={showExplanation}
                    className={buttonClass}
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex items-center justify-center flex-shrink-0 w-8 h-8 text-sm font-bold border rounded-full border-current">
                        {String.fromCharCode(1571 + index)}
                      </span>
                      <span>{option}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {showExplanation && (
            <div className="p-6 mb-6 border rounded-lg bg-blue-900/30 border-blue-500/50">
              <h4 className="mb-2 font-semibold text-blue-300">التوضيح:</h4>
              <p className="leading-relaxed text-gray-300">{currentQuestion.explanation}</p>
            </div>
          )}

          <div className="flex justify-center gap-4">
            {!showExplanation ? (
              <button
                onClick={handleConfirmAnswer}
                disabled={selectedOption === null}
                className="btn btn-lg"
              >
                تأكيد الإجابة
              </button>
            ) : (
              <button onClick={handleNextQuestion} className="btn btn-lg">
                {currentQuestionIndex < questions.length - 1 ? 'السؤال التالي' : 'عرض النتيجة'}
              </button>
            )}
          </div>
        </div>
      )}

      {currentStep === 'results' && result && (
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="mb-6 text-2xl font-bold sm:text-3xl">نتيجة التحدي</h2>

          <div className="p-8 mb-6 rounded-lg bg-gray-800/50">
            <div className="mb-6">
              <div className="mb-2 text-6xl font-bold text-primary">
                {result.percentage}%
              </div>
              <p className="text-xl text-gray-300">
                {result.score} من {result.total} إجابات صحيحة
              </p>
            </div>

            <div className={`p-4 rounded-lg ${
              result.percentage >= 70 ? 'bg-green-900/30' :
              result.percentage >= 50 ? 'bg-yellow-900/30' : 'bg-red-900/30'
            }`}>
              <p className="text-lg font-semibold">{result.level}</p>
            </div>
          </div>

          <div className="p-6 mb-8 text-right rounded-lg bg-gray-800/50">
            <h3 className="mb-4 text-lg font-semibold text-primary">مراجعة الأسئلة:</h3>
            <div className="space-y-4">
              {questions.map((q, index) => {
                const userAnswer = answers[q.id];
                const isCorrect = userAnswer === q.correctAnswer;
                return (
                  <div key={q.id} className="p-4 rounded-lg bg-gray-700/50">
                    <div className="flex items-start gap-3">
                      <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-sm ${
                        isCorrect ? 'bg-green-500' : 'bg-red-500'
                      }`}>
                        {isCorrect ? '✓' : '✗'}
                      </span>
                      <div className="flex-1">
                        <p className="mb-2 font-medium">{index + 1}. {q.question}</p>
                        <p className="text-sm text-gray-400">
                          {isCorrect ? (
                            <span className="text-green-400">إجابتك صحيحة: {q.options[q.correctAnswer]}</span>
                          ) : (
                            <>
                              <span className="text-red-400">إجابتك: {q.options[userAnswer]}</span>
                              <br />
                              <span className="text-green-400">الإجابة الصحيحة: {q.options[q.correctAnswer]}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <button onClick={startQuiz} className="btn btn-lg">
              إعادة التحدي
            </button>
            <a href="/" className="btn btn-lg" style={{ backgroundColor: '#4a5568' }}>
              العودة للرئيسية
            </a>
          </div>

          <p className="mt-8 text-sm text-gray-500">
            للمزيد من المعلومات، يرجى مراجعة نظام العمل السعودي على موقع وزارة الموارد البشرية والتنمية الاجتماعية
          </p>
        </div>
      )}
    </div>
  );
}
