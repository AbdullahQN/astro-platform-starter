import { useState, useMemo, useEffect } from 'react';
import { quizQuestions, calculateScore, type QuizQuestion } from './quizData';

const QUESTIONS_PER_QUIZ = 15;

// Confetti particle component
function Confetti({ count = 60 }: { count?: number }) {
  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 3,
      duration: 3 + Math.random() * 2,
      color: ['#34d399', '#fbbf24', '#f472b6', '#60a5fa', '#a78bfa'][Math.floor(Math.random() * 5)],
    }));
  }, [count]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-3 h-3 rounded-full animate-fall"
          style={{
            left: `${particle.left}%`,
            backgroundColor: particle.color,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function LaborLawQuiz() {
  const [currentStep, setCurrentStep] = useState<'intro' | 'quiz' | 'results'>('intro');
  const [username, setUsername] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const startQuiz = () => {
    if (!username.trim()) return;
    // Use all 15 questions
    const allQuestions = [...quizQuestions].sort(() => Math.random() - 0.5).slice(0, QUESTIONS_PER_QUIZ);
    setQuestions(allQuestions);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setSelectedOption(null);
    setCurrentStep('quiz');
  };

  const handleOptionSelect = (optionIndex: number) => {
    setSelectedOption(optionIndex);
  };

  const handleNextQuestion = () => {
    if (selectedOption === null) return;

    const currentQuestion = questions[currentQuestionIndex];
    const newAnswers = {
      ...answers,
      [currentQuestion.id]: selectedOption
    };
    setAnswers(newAnswers);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
    } else {
      setCurrentStep('results');
    }
  };

  const result = useMemo(() => {
    if (currentStep !== 'results') return null;
    return calculateScore(answers, questions);
  }, [currentStep, answers, questions]);

  // Show confetti for excellent scores
  useEffect(() => {
    if (result && result.score >= 14) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [result]);

  const currentQuestion = questions[currentQuestionIndex];

  const getGradeEmoji = (score: number) => {
    if (score >= 14) return '🏆';
    if (score >= 12) return '🌟';
    if (score >= 10) return '👍';
    if (score >= 7) return '📚';
    return '💪';
  };

  const getGradeText = (score: number) => {
    if (score >= 14) return 'ممتاز!';
    if (score >= 12) return 'جيد جداً';
    if (score >= 10) return 'جيد';
    if (score >= 7) return 'مقبول';
    return 'تحتاج مراجعة';
  };

  const getGradeColor = (score: number) => {
    if (score >= 14) return 'text-emerald-500';
    if (score >= 12) return 'text-blue-500';
    if (score >= 10) return 'text-amber-500';
    if (score >= 7) return 'text-orange-500';
    return 'text-red-500';
  };

  const restartQuiz = () => {
    setCurrentStep('intro');
    setUsername('');
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setSelectedOption(null);
  };

  return (
    <div dir="rtl" className="w-full min-h-screen bg-slate-50 font-tajawal">
      {showConfetti && <Confetti />}

      {currentStep === 'intro' && (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8">
          <div className="w-full max-w-md text-center">
            {/* Header */}
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 mb-4 rounded-full bg-emerald-100">
                <svg className="w-10 h-10 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="mb-2 text-2xl font-bold text-slate-800">
                تحدي نظام العمل السعودي
              </h1>
              <p className="text-slate-500">
                نسخة 2024 - بواسطة Fhd20hm
              </p>
            </div>

            {/* Hero text */}
            <div className="mb-8">
              <h2 className="mb-2 text-xl font-semibold text-slate-700">
                هل أنت خبير في حقوقك؟
              </h2>
              <p className="text-slate-500">
                اختبر معرفتك بنظام العمل السعودي
              </p>
            </div>

            {/* Username input */}
            <div className="mb-8">
              <label className="block mb-2 text-sm font-medium text-slate-600">
                أدخل اسمك للبدء
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && startQuiz()}
                placeholder="اسمك هنا..."
                className="w-full px-4 py-3 text-center text-slate-800 bg-white border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none transition-colors"
              />
            </div>

            {/* Info cards */}
            <div className="grid grid-cols-2 gap-3 mb-8 text-sm">
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="text-lg font-bold text-emerald-600">{QUESTIONS_PER_QUIZ}</div>
                <div className="text-slate-500">سؤال</div>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="text-lg font-bold text-emerald-600">4</div>
                <div className="text-slate-500">خيارات</div>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="text-lg font-bold text-amber-500">🏆</div>
                <div className="text-slate-500">شهادة للمتميزين</div>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="text-lg font-bold text-emerald-600">∞</div>
                <div className="text-slate-500">محاولات غير محدودة</div>
              </div>
            </div>

            {/* Start button */}
            <button
              onClick={startQuiz}
              disabled={!username.trim()}
              className="w-full px-8 py-4 text-lg font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              ابدأ التحدي
            </button>
          </div>
        </div>
      )}

      {currentStep === 'quiz' && currentQuestion && (
        <div className="flex flex-col min-h-screen px-4 py-6">
          <div className="w-full max-w-lg mx-auto">
            {/* Progress header */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2 text-sm text-slate-600">
                <span>سؤال {currentQuestionIndex + 1} / {questions.length}</span>
                <span className="font-medium text-emerald-600">
                  {Math.round(((currentQuestionIndex) / questions.length) * 100)}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full transition-all duration-300 bg-emerald-500"
                  style={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question card */}
            <div className="p-6 mb-6 bg-white rounded-2xl shadow-sm border border-slate-200">
              <h2 className="mb-6 text-lg font-semibold leading-relaxed text-slate-800">
                {currentQuestion.question}
              </h2>

              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedOption === index;
                  const letters = ['أ', 'ب', 'ج', 'د'];

                  return (
                    <button
                      key={index}
                      onClick={() => handleOptionSelect(index)}
                      className={`w-full p-4 text-right rounded-xl border-2 transition-all duration-200 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          isSelected
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {letters[index]}
                        </span>
                        <span className={`text-base ${isSelected ? 'text-emerald-700' : 'text-slate-700'}`}>
                          {option}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Next button */}
            <button
              onClick={handleNextQuestion}
              disabled={selectedOption === null}
              className="w-full px-8 py-4 text-lg font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              {currentQuestionIndex < questions.length - 1 ? 'التالي' : 'عرض النتيجة'}
            </button>
          </div>
        </div>
      )}

      {currentStep === 'results' && result && (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8">
          <div className="w-full max-w-md text-center">
            {/* Certificate for high scores */}
            {result.score >= 14 ? (
              <div className="p-8 mb-6 bg-gradient-to-br from-emerald-50 to-amber-50 rounded-2xl border-2 border-amber-300 shadow-lg">
                <div className="mb-4 text-6xl">🏆</div>
                <h2 className="mb-2 text-2xl font-bold text-emerald-800">
                  شهادة تميز
                </h2>
                <p className="mb-4 text-lg text-emerald-700">
                  تشهد هذه الشهادة بأن
                </p>
                <p className="mb-4 text-2xl font-bold text-emerald-900">
                  {username}
                </p>
                <p className="mb-4 text-emerald-700">
                  أتم تحدي نظام العمل السعودي بنجاح
                </p>
                <div className="inline-block px-6 py-2 mb-4 text-lg font-bold text-white bg-emerald-600 rounded-full">
                  {result.score} / {result.total}
                </div>
                <p className="text-sm text-slate-500">
                  نسخة 2024 - تحدي نظام العمل
                </p>
              </div>
            ) : (
              <>
                {/* Score display */}
                <div className="mb-6">
                  <div className={`text-8xl mb-4`}>
                    {getGradeEmoji(result.score)}
                  </div>
                  <h2 className={`text-3xl font-bold mb-2 ${getGradeColor(result.score)}`}>
                    {getGradeText(result.score)}
                  </h2>
                  <p className="text-slate-600">
                    أحسنت يا {username}!
                  </p>
                </div>

                {/* Score card */}
                <div className="p-6 mb-6 bg-white rounded-2xl shadow-sm border border-slate-200">
                  <div className="text-5xl font-bold text-slate-800 mb-2">
                    {result.score} / {result.total}
                  </div>
                  <div className="text-slate-500">
                    {result.percentage}% صحيحة
                  </div>
                </div>
              </>
            )}

            {/* Wrong answers info */}
            {result.score < result.total && (
              <div className="p-4 mb-6 bg-amber-50 rounded-xl border border-amber-200">
                <p className="text-amber-700">
                  أجب على {result.total} سؤالاً بشكل صحيح للحصول على الشهادة
                </p>
              </div>
            )}

            {/* Action buttons */}
            <div className="space-y-3">
              <button
                onClick={restartQuiz}
                className="w-full px-8 py-4 text-lg font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors"
              >
                حاول مرة أخرى
              </button>
            </div>

            <p className="mt-6 text-sm text-slate-400">
              للمزيد من المعلومات، راجع نظام العمل السعودي
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fall {
          0% {
            transform: translateY(-10vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(110vh) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-fall {
          animation: fall linear forwards;
        }
      `}</style>
    </div>
  );
}
