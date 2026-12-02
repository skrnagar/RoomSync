import { useState } from 'react';
import { Info, Loader2, MessageSquare, RotateCcw, Send } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ASSISTANT_SUGGESTED_QUERIES } from '@/services/api/fixtures';
import type { AssistantMessage } from '@/types/domain';

export default function AssistantPage() {
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isPending, setIsPending] = useState(false);

  const sendPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isPending) return;

    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: 'Now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsPending(true);

    window.setTimeout(() => {
      const placeholderReply: AssistantMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content:
          'Phase 1 Shell Notice: Google Gemini is not connected in the browser. In Phase 2, this query will be routed through FastAPI (/api/v1/assistant/query) to search Supabase PostgreSQL listings and generate grounded accommodation advice.',
        timestamp: 'Phase 1 Placeholder',
        isPlaceholderNotice: true,
      };
      setMessages((prev) => [...prev, placeholderReply]);
      setIsPending(false);
    }, 450);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    sendPrompt(inputValue);
  };

  return (
    <DashboardLayout
      title="AI Assistant Shell"
      subtitle="Conversational discovery interface prepared for Phase 2 FastAPI + Google Gemini integration."
      breadcrumbCurrent="AI Assistant"
      headerAction={
        messages.length > 0 ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMessages([])}
            disabled={isPending}
          >
            <RotateCcw className="h-4 w-4" />
            New conversation
          </Button>
        ) : undefined
      }
    >
      <div className="flex min-h-[540px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Top Notice */}
        <div className="flex items-start gap-2.5 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-800" />
          <p>
            <strong className="font-semibold text-slate-900">Phase 1 UI Shell:</strong> Gemini API
            calls are strictly server-side via Python FastAPI in Phase 2. Messages sent here
            demonstrate layout and loading states only.
          </p>
        </div>

        {/* Message Viewport */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {messages.length === 0 ? (
            <div className="mx-auto flex max-w-xl flex-col items-center justify-center py-10 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-blue-900">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">
                Start a sample conversation
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Select a suggested prompt below or type a housing question to preview the chat
                experience.
              </p>

              <div className="mt-6 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
                {ASSISTANT_SUGGESTED_QUERIES.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendPrompt(suggestion)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'
                }
              >
                <div
                  className={
                    msg.role === 'user'
                      ? 'max-w-[85%] rounded-xl bg-slate-900 px-4 py-3 text-sm text-white sm:max-w-lg'
                      : 'max-w-[85%] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 sm:max-w-lg'
                  }
                >
                  <p className="leading-relaxed">{msg.content}</p>
                  <p
                    className={
                      msg.role === 'user'
                        ? 'mt-1.5 text-[11px] text-slate-300'
                        : 'mt-1.5 text-[11px] text-slate-500'
                    }
                  >
                    {msg.timestamp}
                  </p>
                </div>
              </div>
            ))
          )}

          {isPending ? (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-800" />
                <span>Simulating Phase 1 placeholder response...</span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-t border-slate-200 bg-white p-4"
        >
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about localities, budgets, or flatmate preferences..."
            aria-label="Assistant message input"
            disabled={isPending}
          />
          <Button type="submit" variant="primary" disabled={!inputValue.trim() || isPending}>
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </div>
    </DashboardLayout>
  );
}
