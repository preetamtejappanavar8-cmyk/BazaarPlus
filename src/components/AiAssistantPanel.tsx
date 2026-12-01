import React, { useEffect, useState } from 'react';
import { Bot, Loader2, Send } from 'lucide-react';

type AssistantMode =
  | 'recommend'
  | 'categorize'
  | 'summarize_reviews'
  | 'promote'
  | 'explain_analytics';

interface AiAssistantPanelProps {
  mode: AssistantMode;
  title: string;
  subtitle: string;
  placeholder?: string;
  defaultPrompt?: string;
  context: Record<string, unknown>;
  quickPrompts?: string[];
}

export function AiAssistantPanel({
  mode,
  title,
  subtitle,
  placeholder = 'Ask a question based on live marketplace data...',
  defaultPrompt = '',
  context,
  quickPrompts = [],
}: AiAssistantPanelProps) {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [reply, setReply] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => {
        if (!r.ok) throw new Error('Unavailable');
        return r.json();
      })
      .then((d) => setConfigured(Boolean(d.configured)))
      .catch(() => setConfigured(false));
  }, []);

  const askAssistant = async (overridePrompt?: string) => {
    const queryText = (overridePrompt ?? prompt).trim();
    if (!queryText) return;

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          prompt: queryText,
          context,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setConfigured(data.configured ?? configured);
        setError(data.error || 'Assistant could not complete the request.');
        return;
      }
      setReply(data.reply || '');
    } catch {
      setError('Network error communicating with the AI assistant endpoint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#14213D] text-[#FCA311] flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-[#14213D]">{title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
        </div>
        <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
          {configured === false ? 'API Key Not Set' : 'Gemini Assistant'}
        </span>
      </div>

      {configured === false && (
        <div className="mb-4 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
          AI recommendations and summaries require a server-side <code className="font-mono">GEMINI_API_KEY</code> configured in Settings &gt; Secrets. All marketplace discovery, listings, and analytics work normally without it.
        </div>
      )}

      {quickPrompts.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {quickPrompts.map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => {
                setPrompt(qp);
                void askAssistant(qp);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-[#1E293B] transition-colors"
            >
              {qp}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void askAssistant();
        }}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span>{loading ? 'Analyzing…' : 'Ask Assistant'}</span>
        </button>
      </form>

      {error && (
        <div className="mt-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}

      {reply && (
        <div className="mt-4 p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-[#1E293B] whitespace-pre-line leading-relaxed">
          {reply}
        </div>
      )}
    </section>
  );
}
