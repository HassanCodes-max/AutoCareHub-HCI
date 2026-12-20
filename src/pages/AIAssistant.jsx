import { useEffect, useRef, useState } from 'react';
import {
  BatteryWarning, Bot, CircleAlert, Cog, Disc, Droplet, Fuel, Gauge, Send, Sparkles, Thermometer, Trash2, TriangleAlert, User, Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import { ConfirmDialog } from '../components/Modal';
import { PageHeader } from '../components/UI';
import { DISCLAIMER, SUGGESTED_QUESTIONS, WARNING_LIGHTS, getAssistantReply } from '../utils/aiAssistant';
import { createId, formatDateTime } from '../utils/format';
import { speak } from '../utils/speech';

const MAX_LENGTH = 500;
// Explicit map keeps the bundle small (only these icons are included).
const LIGHT_ICONS = { Thermometer, Droplet, Disc, BatteryWarning, Cog, Gauge, CircleAlert, Fuel };
const SEVERITY_LABEL = { danger: 'Red — stop safely', warning: 'Amber — check soon', info: 'Information' };

export default function AIAssistant() {
  const { mine, chat, setChat, settings, currentUser } = useApp();
  const toast = useToast();
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: settings.reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
  }, [chat.length, thinking, settings.reduceMotion]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function send(text) {
    const question = text.trim();
    if (!question || thinking) return;
    const userMessage = { id: createId('msg'), role: 'user', text: question, time: new Date().toISOString() };
    setChat((prev) => [...prev, userMessage]);
    setInput('');
    setThinking(true);
    // Simulated "thinking" delay so the loading state is visible and realistic.
    timerRef.current = setTimeout(() => {
      const reply = getAssistantReply(question, mine);
      setChat((prev) => [...prev, { id: createId('msg'), role: 'assistant', text: reply, time: new Date().toISOString() }]);
      setThinking(false);
      if (settings.voice) speak(reply);
      inputRef.current?.focus();
    }, 900);
  }

  function handleKeyDown(event) {
    // Enter sends, Shift+Enter adds a new line (common chat convention).
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send(input);
    }
  }

  function clearConversation() {
    setChat([]);
    setConfirmClear(false);
    toast.success('Conversation cleared.');
  }

  return (
    <>
      <PageHeader
        title="AI vehicle care assistant"
        icon={Bot}
        description="Ask general maintenance questions or about your own reminders and spending."
        actions={
          <button type="button" className="btn btn-secondary" onClick={() => setConfirmClear(true)} disabled={chat.length === 0}>
            <Trash2 size={18} aria-hidden="true" /> Clear conversation
          </button>
        }
      />

      <div className="alert alert-warning">
        <TriangleAlert size={18} aria-hidden="true" />
        <span><strong>General information only.</strong> {DISCLAIMER} This demo uses prepared, rule-based answers — it is not connected to a real AI service.</span>
      </div>

      <div className="assistant-layout">
        <section className="card chat-card" aria-label="Conversation">
          <div className="chat-log" role="log" aria-live="polite" aria-relevant="additions">
            <div className="msg msg-assistant">
              <span className="msg-avatar" aria-hidden="true"><Bot size={18} /></span>
              <div className="msg-bubble">
                <p>Hello {currentUser.name.split(' ')[0]}! I’m the AutoCare Assistant. Ask me about oil changes, tyres, brakes, warning lights — or about your own reminders and expenses.</p>
              </div>
            </div>
            {chat.map((m) => (
              <div key={m.id} className={`msg msg-${m.role}`}>
                <span className="msg-avatar" aria-hidden="true">{m.role === 'user' ? <User size={18} /> : <Bot size={18} />}</span>
                <div className="msg-bubble">
                  <span className="sr-only">{m.role === 'user' ? 'You said:' : 'Assistant replied:'}</span>
                  <p className="msg-text">{m.text}</p>
                  <div className="msg-meta">
                    <time dateTime={m.time}>{formatDateTime(m.time)}</time>
                    {m.role === 'assistant' && settings.voice && (
                      <button type="button" className="link-btn small" onClick={() => speak(m.text)}>
                        <Volume2 size={14} aria-hidden="true" /> Read aloud
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {thinking && (
              <div className="msg msg-assistant">
                <span className="msg-avatar" aria-hidden="true"><Bot size={18} /></span>
                <div className="msg-bubble typing" role="status">
                  <span className="dot" /><span className="dot" /><span className="dot" />
                  <span className="sr-only">Assistant is typing…</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {chat.length === 0 && (
            <div className="suggestions" aria-label="Suggested questions">
              <p className="small muted"><Sparkles size={14} aria-hidden="true" /> Try one of these:</p>
              <div className="chip-row">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button key={q} type="button" className="chip" onClick={() => send(q)}>{q}</button>
                ))}
              </div>
            </div>
          )}

          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <label htmlFor="chat-input" className="sr-only">Type your question</label>
            <textarea
              id="chat-input"
              ref={inputRef}
              className="input chat-input"
              rows={2}
              maxLength={MAX_LENGTH}
              placeholder="Type your question… (Enter to send, Shift+Enter for a new line)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-describedby="chat-count"
            />
            <div className="chat-form-side">
              <span id="chat-count" className="small muted">{input.length}/{MAX_LENGTH}</span>
              <button type="submit" className="btn btn-primary" disabled={!input.trim() || thinking}>
                <Send size={18} aria-hidden="true" /> Send
              </button>
            </div>
          </form>
        </section>

        <aside className="assistant-side">
          {chat.length > 0 && (
            <section className="card" aria-labelledby="sugg-title">
              <h2 id="sugg-title" className="card-title">Suggested questions</h2>
              <ul className="link-list">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <li key={q}><button type="button" className="link-btn" onClick={() => send(q)} disabled={thinking}>{q}</button></li>
                ))}
              </ul>
            </section>
          )}
          <section className="card" aria-labelledby="lights-title">
            <h2 id="lights-title" className="card-title">Warning lights guide</h2>
            <p className="small muted">Colours follow the traffic-light convention used on vehicle dashboards.</p>
            <ul className="light-list">
              {WARNING_LIGHTS.map((light) => {
                const Icon = LIGHT_ICONS[light.icon] || TriangleAlert;
                return (
                  <li key={light.name} className={`light light-${light.severity}`}>
                    <span className="light-icon" aria-hidden="true"><Icon size={20} /></span>
                    <div>
                      <strong>{light.name}</strong> <span className="small light-sev">{SEVERITY_LABEL[light.severity]}</span>
                      <p className="small">{light.meaning} {light.action}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear this conversation?"
        message="All messages in this conversation will be permanently removed."
        confirmLabel="Clear conversation"
        onConfirm={clearConversation}
        onCancel={() => setConfirmClear(false)}
      />
    </>
  );
}
