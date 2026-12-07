'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  CheckCheck,
  ExternalLink,
  MessageCircle,
  QrCode,
  Send,
  User,
  X,
} from 'lucide-react';
import { NexoraMark } from '@/components/brand-artwork';
import { useLanguage } from '@/context/language-context';
import { useStore } from '@/context/store-context';
import { normalizeTelegramHref } from '@/lib/data';

export function LiveChatWidget() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const {
    paymentConfig,
    user,
    currentVisitorThread,
    isChatbotReplying,
    sendVisitorChatMessage,
    markVisitorChatReadByVisitor,
  } = useStore();

  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [visitorContact, setVisitorContact] = useState('');
  const [showInfoInputs, setShowInfoInputs] = useState(false);
  const [showTelegramQr, setShowTelegramQr] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const telegramHref = useMemo(
    () => normalizeTelegramHref(paymentConfig.telegramSupportInput),
    [paymentConfig.telegramSupportInput]
  );
  const telegramQrUrl = (paymentConfig.telegramQrImageUrl ?? '').trim();

  const hasUnreadReply = Boolean(currentVisitorThread?.unreadForVisitor);
  const messages = useMemo(
    () => currentVisitorThread?.messages ?? [],
    [currentVisitorThread]
  );
  const unreadReplyCount = useMemo(() => {
    if (!hasUnreadReply) return 0;
    let count = 0;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i]?.sender === 'admin') {
        count++;
      } else {
        break;
      }
    }
    return Math.max(1, count);
  }, [hasUnreadReply, messages]);
  const waitingForAdminReply =
    messages.length > 0 && messages[messages.length - 1]?.sender === 'visitor';

  const resolvedVisitorName =
    visitorName.trim() ||
    currentVisitorThread?.visitorName ||
    user?.name ||
    '';
  const resolvedVisitorContact =
    visitorContact.trim() ||
    currentVisitorThread?.visitorContact ||
    user?.email ||
    '';

  useEffect(() => {
    if (isOpen && hasUnreadReply) {
      markVisitorChatReadByVisitor();
    }
  }, [isOpen, hasUnreadReply, markVisitorChatReadByVisitor]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages.length, isChatbotReplying]);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendVisitorChatMessage(
      draft,
      resolvedVisitorName || undefined,
      resolvedVisitorContact || undefined
    );
    setDraft('');
  };

  const handleQuickPrompt = (promptText: string) => {
    sendVisitorChatMessage(
      promptText,
      resolvedVisitorName || undefined,
      resolvedVisitorContact || undefined
    );
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={t('Open support chat')}
          className="fixed bottom-5 right-5 z-40 nexora-btn-primary rounded-full px-4 py-3 text-sm font-semibold text-white inline-flex items-center gap-2.5 shadow-[0_14px_34px_rgba(139,92,246,0.45)] cursor-pointer transition-transform hover:scale-[1.03]"
          style={{
            transform: 'translate3d(0, 0, 0)',
            WebkitTransform: 'translate3d(0, 0, 0)',
            touchAction: 'manipulation',
          }}
        >
          <MessageCircle className="w-5 h-5 shrink-0" />
          <span className="hidden sm:inline">{t('Live Chat')}</span>
          {hasUnreadReply && (
            <span className="ml-0.5 rounded-full bg-emerald-400 text-[#070617] text-[10px] font-bold px-2 py-0.5">
              {unreadReplyCount}
            </span>
          )}
        </button>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-label={t('Live Support Chat')}
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[395px] h-[min(580px,82vh)] flex flex-col rounded-3xl bg-[#0D0B24] border border-white/15 shadow-[0_24px_64px_rgba(5,4,18,0.85)] overflow-hidden"
          style={{
            transform: 'translate3d(0, 0, 0)',
            WebkitTransform: 'translate3d(0, 0, 0)',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#070617]/95 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <NexoraMark size="sm" />
              <div className="min-w-0">
                <p className="font-display font-bold text-sm text-white truncate">
                  {brandName} · {t('Live Chat')}
                </p>
                <p className="text-[11px] text-[#A5A3C7] truncate">
                  {t('Direct chat with Administrator')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowInfoInputs((prev) => !prev)}
                title={t('Your contact details')}
                aria-label={t('Your contact details')}
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  showInfoInputs
                    ? 'bg-[#8B5CF6]/20 border-[#8B5CF6]/50 text-[#C4B5FD]'
                    : 'bg-white/5 border-white/10 text-[#C7C5E2] hover:bg-white/10 hover:text-white'
                }`}
              >
                <User className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t('Close chat')}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[#C7C5E2] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Telegram Escalation Banner Inside Chatbot */}
          <div className="px-4 py-2.5 bg-[#0A1329] border-b border-[#229ED9]/30 flex items-center justify-between gap-2 shrink-0">
            <p className="text-[11px] leading-snug text-[#C7E6FA] min-w-0">
              {t('No answer yet? Chat directly on Telegram with Admin.')}
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              {telegramQrUrl && (
                <button
                  type="button"
                  onClick={() => setShowTelegramQr((prev) => !prev)}
                  title="QR Code Telegram"
                  aria-label="QR Code Telegram"
                  className={`inline-flex items-center justify-center rounded-full border p-1.5 transition-colors cursor-pointer ${
                    showTelegramQr
                      ? 'bg-[#229ED9] border-[#7DD3FC] text-white'
                      : 'bg-[#229ED9]/15 hover:bg-[#229ED9]/30 border-[#229ED9]/45 text-[#7DD3FC]'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                </button>
              )}
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#229ED9] hover:bg-[#1C8BC0] px-3 py-1.5 text-[11px] font-bold text-white shrink-0 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t('Telegram')}</span>
                <ExternalLink className="w-3 h-3 opacity-85" />
              </a>
            </div>
          </div>

          {/* Expandable Telegram QR Code Card */}
          {showTelegramQr && telegramQrUrl && (
            <div className="px-4 py-3 bg-[#070E20] border-b border-[#229ED9]/30 flex items-center gap-3.5 shrink-0">
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                title="Ouvrir le compte Telegram"
                className="w-20 h-20 rounded-2xl bg-white p-1 border border-[#229ED9]/50 overflow-hidden shrink-0 shadow-lg hover:scale-105 transition-transform"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={telegramQrUrl}
                  alt="QR Code Telegram"
                  className="w-full h-full object-contain rounded-xl"
                />
              </a>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-xs font-bold text-white">
                  QR Code Telegram officiel
                </p>
                <p className="text-[11px] font-mono-tabular text-[#7DD3FC] truncate">
                  {telegramHref}
                </p>
                <div className="flex items-center gap-2">
                  <a
                    href={telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#229ED9] hover:bg-[#1C8BC0] px-3 py-1 text-[11px] font-bold text-white transition-colors"
                  >
                    <Send className="w-3 h-3" />
                    <span>{t('Telegram')}</span>
                    <ExternalLink className="w-3 h-3 opacity-85" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setShowTelegramQr(false)}
                    className="rounded-full bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1 text-[11px] text-[#A5A3C7] hover:text-white cursor-pointer"
                  >
                    {t('Close')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Optional Visitor Name / Contact Drawer */}
          {showInfoInputs && (
            <div className="px-4 py-3 bg-[#070617]/90 border-b border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0">
              <input
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder={user?.name || t('Your name (optional)')}
                className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
              />
              <input
                type="text"
                value={visitorContact}
                onChange={(e) => setVisitorContact(e.target.value)}
                placeholder={user?.email || t('Email or phone (optional)')}
                className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>
          )}

          {/* Conversation Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#070617]/55">
            {/* Initial Greeting */}
            <div className="flex flex-col items-start">
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#161336] border border-white/10 px-3.5 py-2.5 text-xs text-[#E2E0F5] leading-relaxed">
                <p className="font-semibold text-[#C4B5FD] text-[11px] mb-1">
                  {brandName} Support
                </p>
                <p>
                  {t(
                    'Hello! Write your question here and the administrator will reply directly in this chat.'
                  )}
                </p>
              </div>
            </div>

            {/* Quick Question Starters when thread is empty */}
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  t('How do I pay in $?'),
                  t('How fast is activation?'),
                  t('Which devices are supported?'),
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleQuickPrompt(q)}
                    className="rounded-full bg-white/5 hover:bg-[#8B5CF6]/20 border border-white/12 hover:border-[#8B5CF6]/45 px-3 py-1.5 text-[11px] text-[#D1CFE8] hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Thread Messages */}
            {messages.map((msg) => {
              const isVisitor = msg.sender === 'visitor';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isVisitor ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      isVisitor
                        ? 'rounded-tr-sm bg-gradient-to-br from-[#8B5CF6] to-[#3B82F6] text-white'
                        : 'rounded-tl-sm bg-[#161336] border border-emerald-400/35 text-white'
                    }`}
                  >
                    {!isVisitor && (
                      <p className="font-semibold text-emerald-300 text-[11px] mb-1">
                        {brandName} Admin
                      </p>
                    )}
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <div
                      className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                        isVisitor ? 'text-white/75' : 'text-[#A5A3C7]'
                      }`}
                    >
                      <span>{msg.timestamp}</span>
                      {isVisitor && <CheckCheck className="w-3 h-3" />}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Typing indicator while auto-reply is being prepared */}
            {isChatbotReplying && (
              <div className="flex flex-col items-start">
                <div className="rounded-2xl rounded-tl-sm bg-[#161336] border border-emerald-400/35 px-3.5 py-2.5 text-xs text-emerald-300">
                  <div className="flex items-center gap-1.5 font-semibold text-[11px] mb-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{brandName} Admin</span>
                  </div>
                  <div className="flex items-center gap-2 py-0.5 text-[#D1CFE8]">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-300 animate-bounce [animation-delay:0ms]" />
                      <span className="w-2 h-2 rounded-full bg-emerald-300 animate-bounce [animation-delay:150ms]" />
                      <span className="w-2 h-2 rounded-full bg-emerald-300 animate-bounce [animation-delay:300ms]" />
                    </div>
                    <span className="text-[11px] text-[#A5A3C7]">
                      {t('is typing...')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Contextual Telegram fallback if still waiting for admin reply */}
            {waitingForAdminReply && !isChatbotReplying && (
              <div className="rounded-2xl bg-[#0A1329]/90 border border-[#229ED9]/35 p-3 space-y-2.5">
                <p className="text-[11px] text-[#D7EEFC] leading-relaxed">
                  {t(
                    "Your message was sent to Admin. If you don't receive an answer soon, contact us directly on Telegram:"
                  )}
                </p>
                <div className="flex items-center gap-2.5">
                  {telegramQrUrl && (
                    <a
                      href={telegramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Ouvrir Telegram"
                      className="w-12 h-12 rounded-xl bg-white p-0.5 border border-[#229ED9]/45 overflow-hidden shrink-0 hover:scale-105 transition-transform"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={telegramQrUrl}
                        alt="QR Code Telegram"
                        className="w-full h-full object-contain rounded-lg"
                      />
                    </a>
                  )}
                  <a
                    href={telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#229ED9] hover:bg-[#1C8BC0] px-3.5 py-2.5 text-xs font-bold text-white transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t('Talk to Admin on Telegram')}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-85" />
                  </a>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSend}
            className="p-3 bg-[#070617]/95 border-t border-white/10 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t('Write your message...')}
              className="flex-1 min-w-0 rounded-xl bg-[#0D0B24] border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label={t('Send message')}
              className="w-10 h-10 rounded-xl nexora-btn-primary disabled:opacity-45 disabled:cursor-not-allowed text-white inline-flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
