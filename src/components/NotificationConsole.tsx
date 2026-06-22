import { useState, useEffect } from 'react';
import { Mail, ChevronDown, ChevronUp, Bell, Copy, Check, Clock } from 'lucide-react';

interface EmailLog {
  id: string;
  to: string;
  subject: string;
  html: string;
  sentAt: string;
}

export default function NotificationConsole() {
  const [isOpen, setIsOpen] = useState(false);
  const [emails, setEmails] = useState<EmailLog[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [flashNew, setFlashNew] = useState(false);

  // Poll server for emails trigger logs
  const fetchEmails = async () => {
    try {
      const res = await fetch('/api/emails');
      if (res.ok) {
        const data = await res.json();
        // If there are new emails, flash tab
        if (data.emails && data.emails.length > emails.length && emails.length > 0) {
          setFlashNew(true);
          setTimeout(() => setFlashNew(false), 3000);
        }
        setEmails(data.emails || []);
      }
    } catch (err) {
      console.warn('Silent: Error fetching email stream', err);
    }
  };

  useEffect(() => {
    fetchEmails();
    const interval = setInterval(fetchEmails, 3000);
    return () => clearInterval(interval);
  }, [emails.length]);

  const copyHTML = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div id="notification-console" className="fixed bottom-0 right-4 z-40 w-full max-w-lg shadow-2xl rounded-t-xl bg-slate-900 text-slate-100 border border-slate-700/50 overflow-hidden transition-all duration-300">
      {/* Console Header Selector Button */}
      <button
        id="toggle-console-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle clinical email delivery center"
        className={`w-full flex items-center justify-between px-4 py-3 bg-slate-950 font-sans text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-white transition-colors duration-200 ${
          flashNew ? 'bg-emerald-950 text-emerald-300 animate-pulse' : ''
        }`}
      >
        <div id="console-header" className="flex items-center gap-2">
          <div className="relative">
            <Mail className="w-4 h-4 text-emerald-400" />
            {emails.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-3 w-3 items-center justify-center rounded-full bg-rose-500 text-[8px] font-bold text-white">
                {emails.length}
              </span>
            )}
          </div>
          <span>Resend Email Outbox (Live Simulation Monitor)</span>
        </div>
        <div className="flex items-center gap-2">
          {flashNew && <span className="text-[10px] bg-emerald-700 text-white rounded px-1 animate-ping">New Email!</span>}
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </div>
      </button>

      {/* Connection Panel Console */}
      {isOpen && (
        <div id="console-body" className="h-80 overflow-y-auto p-4 flex flex-col gap-3 font-mono text-[11px] bg-slate-900 border-t border-slate-800">
          {emails.length === 0 ? (
            <div id="console-empty" className="flex flex-col items-center justify-center h-full text-slate-500 gap-2">
              <Clock className="w-8 h-8 text-slate-600 animate-spin" />
              <p>Queue initialized. Awaiting triggers...</p>
              <p className="text-[10px] text-center max-w-xs text-slate-600">
                Book appointments or request a Patient Portal magic login to watch HIPAA-compliant HTML emails transmit here in real time.
              </p>
            </div>
          ) : (
            [...emails].reverse().map((email) => (
              <div key={email.id} className="bg-slate-950 rounded-lg border border-slate-800 p-3 relative flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-slate-400 border-b border-slate-900 pb-1.5 mb-1.5">
                  <span className="font-bold text-emerald-400">STATUS: DELIVERED (Resend SMTP)</span>
                  <span className="text-[10px] text-slate-500">{new Date(email.sentAt).toLocaleTimeString()}</span>
                </div>
                <div>
                  <span className="text-slate-500">From: </span>
                  <span className="text-slate-300">notifications@auraclinic.com</span>
                </div>
                <div>
                  <span className="text-slate-500">To: </span>
                  <span className="text-sky-300 font-semibold">{email.to}</span>
                </div>
                <div>
                  <span className="text-slate-500">Subject: </span>
                  <span className="text-amber-300 font-medium">{email.subject}</span>
                </div>
                
                {/* Embedded HTML Render Sandbox */}
                <div className="mt-2 p-2 bg-slate-900 rounded border border-slate-800 max-h-40 overflow-y-auto text-slate-300 scale-95 origin-top-left transform-none font-sans bg-white leading-normal text-slate-800">
                  <div dangerouslySetInnerHTML={{ __html: email.html }} />
                </div>

                {/* Micro Actions */}
                <div className="mt-2 flex items-center justify-end gap-2">
                  <button
                    id={`copy-html-${email.id}`}
                    onClick={() => copyHTML(email.html, email.id)}
                    className="flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white px-2 py-1 rounded transition-colors"
                    title="Copy full HTML source payload"
                  >
                    {copiedId === email.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-[9px] text-emerald-300">Copied Source</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span className="text-[9px]">Copy Payload</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
