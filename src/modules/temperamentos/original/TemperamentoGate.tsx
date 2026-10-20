import React, { useMemo, useState } from "react";
import { ArrowRight, Trash2, User, Mail, Phone, Sparkles, Sun, Moon, ArrowLeft } from "lucide-react";
import { ClienteData } from "./types";

const COOKIE_NAME = "temperamentos_cliente";

function onlyDigits(v: string) {
  return (v ?? "").replace(/\D/g, "");
}

function setCookie(name: string, value: string, days = 30) {
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;
}

function getCookie(name: string) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
}

function isValidEmail(email: string) {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getSavedClienteFromCookie() {
  const raw = getCookie(COOKIE_NAME);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as ClienteData;
    if (data?.nome && data?.telefone) {
      return data;
    }
  } catch {
    return null;
  }
  return null;
}

interface Props {
  defaultName?: string;
  defaultEmail?: string;
  onProceed: (cliente: ClienteData) => void;
  onBackToComet: () => void;
}

export default function TemperamentoGate({
  defaultName = "",
  defaultEmail = "",
  onProceed,
  onBackToComet,
}: Props) {
  const savedCliente = useMemo(() => getSavedClienteFromCookie(), []);
  const [nome, setNome] = useState(savedCliente?.nome || defaultName || "");
  const [email, setEmail] = useState(savedCliente?.email || defaultEmail || "");
  const [telefone, setTelefone] = useState(savedCliente?.telefone || "");
  const [error, setError] = useState<string | null>(null);
  const [hasSaved, setHasSaved] = useState(Boolean(savedCliente));

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return true;
  });

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (typeof document !== 'undefined') {
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('disc_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('disc_theme', 'light');
      }
    }
  };

  const maskedTelefone = useMemo(() => {
    const d = onlyDigits(telefone);
    if (d.length <= 2) return d;
    if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    return d;
  }, [telefone]);

  function salvarEContinuar() {
    setError(null);
    const n = nome.trim();
    const e = email.trim().toLowerCase();
    const t = onlyDigits(telefone);
    if (!n) return setError("Informe seu nome.");
    if (!t || t.length < 8) return setError("Informe um telefone válido com DDD.");
    if (!isValidEmail(e)) return setError("E-mail inválido.");

    const payload: ClienteData = {
      nome: n,
      email: e || null,
      telefone: t,
      createdAt: Date.now(),
    };
    setCookie(COOKIE_NAME, JSON.stringify(payload), 30);
    onProceed(payload);
  }

  function limparDados() {
    deleteCookie(COOKIE_NAME);
    setNome("");
    setEmail("");
    setTelefone("");
    setHasSaved(false);
    setError(null);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors duration-200">
      <div className="w-full max-w-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 backdrop-blur-xl rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl dark:shadow-2xl relative">
        {/* Barra superior de controle (Voltar e Toggle de Tema) */}
        <div className="flex items-center justify-between">
          <button
            onClick={onBackToComet}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao COMET</span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors"
            title={isDark ? "Mudar para Tema Claro" : "Mudar para Tema Escuro"}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </div>

        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <span className="bg-cyan-500/10 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-400/30 px-3.5 py-1 rounded-full text-xs font-bold">
              Assessment COMET · Fase 05
            </span>
          </div>
          <div className="flex justify-center mt-2">
            <div className="bg-slate-950 dark:bg-slate-900 border border-slate-800 px-5 py-2.5 rounded-2xl shadow-md flex items-center justify-center">
              <img
                src="/logo.png"
                alt="Assessment COMET"
                className="h-10 sm:h-12 w-auto object-contain"
              />
            </div>
          </div>
          <div className="mt-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
              Teste de Temperamentos
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mt-2 text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
              Preencha seus dados para iniciar o teste. As 40 questões e suas alternativas serão apresentadas de forma dinâmica e randômica.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-slate-700 dark:text-slate-200 text-xs font-bold block">Nome Completo *</label>
            <div className="relative">
              <User className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
              <input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Seu nome completo"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs sm:text-sm focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-700 dark:text-slate-200 text-xs font-bold block">E-mail *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@email.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs sm:text-sm focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-700 dark:text-slate-200 text-xs font-bold block">Telefone / WhatsApp *</label>
            <div className="relative">
              <Phone className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
              <input
                value={maskedTelefone}
                onChange={(e) => setTelefone(onlyDigits(e.target.value))}
                placeholder="(00) 00000-0000"
                inputMode="numeric"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs sm:text-sm focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Ex.: (11) 98765-4321</p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-300 dark:border-red-400/20 bg-red-50 dark:bg-red-500/10 px-4 py-3 text-xs text-red-600 dark:text-red-300 font-medium">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between pt-2">
            <button
              onClick={salvarEContinuar}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:opacity-95 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <span>Iniciar Teste</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 justify-end">
              {hasSaved && (
                <button
                  onClick={limparDados}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/20 text-slate-600 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 text-xs font-semibold cursor-pointer flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Limpar dados
                </button>
              )}
            </div>
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center pt-2">
            Seus dados são preservados para emitir o relatório oficial dos 4 temperamentos.
          </p>
        </div>
      </div>
    </div>
  );
}
