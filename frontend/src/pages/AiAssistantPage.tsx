import { useState } from 'react';
import { Send, Sparkles, ThumbsUp, ThumbsDown } from 'lucide-react';
import { apiFetch } from '../services/api';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  references?: Array<{
    verseId: string;
    sourceEdition: string;
    hindiMeaning: string;
    englishMeaning: string;
  }>;
  questionForFeedback?: string;
}

const SUGGESTED = [
  'What does Bhagavad Gita say about karma and duty?',
  'What does Gita say about surrender and fear?',
  'Share a peace (Shanti) mantra',
];

export function AiAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const ask = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setMessages((m) => [...m, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);
    try {
      const res = await apiFetch<{
        answer: string;
        references: ChatMessage['references'];
      }>('/ai/ask', {
        method: 'POST',
        body: JSON.stringify({ question: trimmed }),
      });
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: res.answer,
          references: res.references,
          questionForFeedback: trimmed,
        },
      ]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Failed to query assistant.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sendFeedback = async (question: string, helpful: boolean) => {
    await apiFetch('/ai/feedback', {
      method: 'POST',
      body: JSON.stringify({ question, helpful }),
    }).catch(() => {});
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-[#803D45] flex items-center gap-2">
          <Sparkles className="w-5 h-5" /> AI Spiritual Assistant (Demo)
        </h2>
        <p className="text-xs text-[#392B25]/70">
          Deterministic keyword retrieval over the verified sample collection—not a live LLM or full
          RAG system.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTED.map((q) => (
          <button
            key={q}
            onClick={() => ask(q)}
            className="px-3 py-1.5 rounded-xl bg-[#FFFDF7] border border-[#E8A34B]/40 text-xs hover:bg-[#D98BA0]/15"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="bg-[#FFFDF7] rounded-2xl p-4 border border-[#E8A34B]/30 min-h-[280px] max-h-[440px] overflow-y-auto space-y-3">
        {messages.length === 0 && (
          <p className="text-sm text-[#392B25]/65 text-center py-12">
            Ask a spiritual question or click a suggested question above.
          </p>
        )}
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`p-3.5 rounded-2xl text-sm ${
              m.role === 'user'
                ? 'bg-[#803D45] text-white ml-auto max-w-[85%]'
                : 'bg-[#FFF8E7] border border-[#E8A34B]/30 mr-auto max-w-[92%]'
            }`}
          >
            <p>{m.text}</p>
            {m.references && m.references.length > 0 && (
              <div className="mt-2 pt-2 border-t border-[#E8A34B]/25 space-y-1.5">
                {m.references.map((r) => (
                  <div key={r.verseId} className="text-xs bg-white/70 p-2 rounded-lg">
                    <p className="font-semibold text-[#28665B]">{r.sourceEdition}</p>
                    <p className="text-[#392B25]/85">{r.hindiMeaning}</p>
                  </div>
                ))}
              </div>
            )}
            {m.role === 'assistant' && m.questionForFeedback && (
              <div className="flex items-center gap-2 mt-2 text-[11px] text-[#392B25]/65">
                <span>Helpful?</span>
                <button
                  onClick={() => sendFeedback(m.questionForFeedback!, true)}
                  className="hover:text-[#28665B]"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => sendFeedback(m.questionForFeedback!, false)}
                  className="hover:text-[#803D45]"
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
        {loading && <p className="text-xs text-[#392B25]/60">Searching verified passages...</p>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about karma, surrender, peace, or Isha Upanishad..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-[#E8A34B]/40 bg-[#FFFDF7] text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-[#803D45] text-white text-sm font-medium inline-flex items-center gap-1.5"
        >
          <Send className="w-4 h-4" /> Ask
        </button>
      </form>
    </div>
  );
}
