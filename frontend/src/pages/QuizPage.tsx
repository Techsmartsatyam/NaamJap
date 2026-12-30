import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import type { QuizQuestion } from '../types';

export function QuizPage() {
  const { quizHistory, addQuizAttempt } = useAppStore();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    apiFetch<QuizQuestion[]>('/content/quizzes').then(setQuestions).catch(() => {});
  }, []);

  const score = questions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );

  const handleSubmit = () => {
    setSubmitted(true);
    addQuizAttempt({
      category: 'Mixed Verified Sample',
      score,
      total: questions.length,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#803D45]">Spiritual Quiz</h2>
        <p className="text-xs text-[#392B25]/70">
          Verified sample questions with explanations.
        </p>
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className="bg-[#FFFDF7] rounded-2xl p-5 border border-[#E8A34B]/30 space-y-3"
          >
            <span className="text-xs font-semibold text-[#28665B]">{q.category}</span>
            <h3 className="font-semibold text-[#803D45]">
              {idx + 1}. {q.question}
            </h3>
            <div className="space-y-2">
              {q.options.map((opt, oIdx) => {
                const selected = answers[q.id] === oIdx;
                const isCorrect = q.correctIndex === oIdx;
                return (
                  <button
                    key={oIdx}
                    disabled={submitted}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: oIdx }))}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm border transition-colors flex items-center justify-between ${
                      submitted
                        ? isCorrect
                          ? 'bg-[#28665B]/15 border-[#28665B]'
                          : selected
                            ? 'bg-[#803D45]/15 border-[#803D45]'
                            : 'bg-[#FFF8E7] border-[#E8A34B]/25'
                        : selected
                          ? 'bg-[#803D45] text-white border-[#803D45]'
                          : 'bg-[#FFF8E7] border-[#E8A34B]/30 hover:bg-[#D98BA0]/15'
                    }`}
                  >
                    <span>{opt}</span>
                    {submitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-[#28665B]" />}
                    {submitted && selected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-[#803D45]" />
                    )}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p className="text-xs text-[#28665B] bg-[#28665B]/10 p-2.5 rounded-xl">
                {q.explanation}
              </p>
            )}
          </div>
        ))}
      </div>

      {questions.length > 0 && (
        <div className="flex items-center gap-4">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              className="px-5 py-2.5 rounded-xl bg-[#803D45] text-white text-sm font-semibold"
            >
              Submit Quiz
            </button>
          ) : (
            <div className="flex items-center gap-4">
              <span className="font-bold text-[#28665B]">
                Score: {score} / {questions.length}
              </span>
              <button
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#E8A34B]/25 text-sm font-medium"
              >
                Retake
              </button>
            </div>
          )}
        </div>
      )}

      {quizHistory.length > 0 && (
        <div className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30">
          <h3 className="font-semibold text-sm text-[#803D45] mb-2">Recent Quiz History</h3>
          <div className="space-y-1 text-xs">
            {quizHistory.slice(0, 5).map((h) => (
              <div key={h.id} className="flex justify-between">
                <span>{h.category}</span>
                <span className="font-semibold">
                  {h.score}/{h.total}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
