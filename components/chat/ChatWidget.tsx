'use client';

// ============================================================
//  ChatWidget — Asesor Virtual RCM (burbuja inferior derecha)
//  Identidad RCM: header magenta con "RCM", glow, dark UI.
//  Consume /api/chat. Botón rápido "Simular cuotas".
// ============================================================

import { useRef, useState } from 'react';

interface Msg { role: 'user' | 'assistant'; content: string; }

const BIENVENIDA: Msg = {
  role: 'assistant',
  content: '¡Hola! Soy el asesor virtual de RCM 📱 ¿Buscás un equipo o querés simular cuotas en pesos?',
};

export default function ChatWidget() {
  const [abierto, setAbierto] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([BIENVENIDA]);
  const [input, setInput] = useState('');
  const [cargando, setCargando] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  async function enviar(texto: string) {
    const limpio = texto.trim();
    if (!limpio || cargando) return;
    const nuevos = [...msgs, { role: 'user', content: limpio } as Msg];
    setMsgs(nuevos);
    setInput('');
    setCargando(true);
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // mandamos solo role/content; la API arma el system con datos vivos
        body: JSON.stringify({ messages: nuevos.map(({ role, content }) => ({ role, content })) }),
      });
      const { reply } = await r.json();
      setMsgs((m) => [...m, { role: 'assistant', content: reply }]);
    } catch {
      setMsgs((m) => [...m, { role: 'assistant', content: 'Se cortó la conexión. ¿Seguimos por WhatsApp? 📱' }]);
    } finally {
      setCargando(false);
      requestAnimationFrame(() => scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight));
    }
  }

  return (
    <>
      {/* Burbuja lanzadora */}
      {!abierto && (
        <button
          onClick={() => setAbierto(true)}
          aria-label="Abrir asesor virtual RCM"
          className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full
                     bg-[var(--rcm-magenta)] font-extrabold text-white rcm-glow
                     transition hover:scale-105"
        >
          RCM
        </button>
      )}

      {/* Panel */}
      {abierto && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[70vh] max-h-[560px] w-[92vw] max-w-[380px]
                        flex-col overflow-hidden rounded-2xl bg-[var(--rcm-graphite)] ring-1 ring-white/10 rcm-glow">
          {/* Header */}
          <header className="flex items-center justify-between bg-[var(--rcm-magenta)] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-xs font-extrabold text-[var(--rcm-magenta)]">
                RCM
              </span>
              <div className="leading-tight text-white">
                <p className="text-sm font-bold">Asesor RCM</p>
                <p className="text-[11px] opacity-90">Responde al instante</p>
              </div>
            </div>
            <button onClick={() => setAbierto(false)} aria-label="Cerrar" className="text-white/90 hover:text-white">✕</button>
          </header>

          {/* Mensajes */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-3">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                    m.role === 'user'
                      ? 'bg-[var(--rcm-magenta)] text-white'
                      : 'bg-[var(--rcm-card)] text-[var(--rcm-white)]'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {cargando && <p className="px-1 text-xs text-[var(--rcm-text-muted)]">escribiendo…</p>}
          </div>

          {/* Atajos */}
          <div className="flex gap-2 px-3 pb-2">
            {['Simular cuotas', 'Plan canje', '¿Cómo compro?'].map((q) => (
              <button
                key={q}
                onClick={() => enviar(q)}
                className="rounded-full border border-[var(--rcm-magenta)]/50 px-2.5 py-1 text-[11px]
                           text-[var(--rcm-magenta-soft)] hover:bg-[var(--rcm-magenta)]/10"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => { e.preventDefault(); enviar(input); }}
            className="flex items-center gap-2 border-t border-white/10 p-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribí tu consulta…"
              className="flex-1 rounded-xl bg-[var(--rcm-card)] px-3 py-2 text-sm text-white
                         placeholder:text-[var(--rcm-text-muted)] outline-none focus:ring-1 focus:ring-[var(--rcm-magenta)]"
            />
            <button
              type="submit"
              disabled={cargando}
              className="rounded-xl bg-[var(--rcm-magenta)] px-3 py-2 text-sm font-bold text-white
                         transition hover:bg-[var(--rcm-magenta-soft)] disabled:opacity-50"
            >
              ➤
            </button>
          </form>
        </div>
      )}
    </>
  );
}
