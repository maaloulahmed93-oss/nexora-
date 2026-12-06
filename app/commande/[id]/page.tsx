'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  FileCheck2,
  ImagePlus,
  Lock,
  Mail,
  MessageSquare,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Wallet,
  X,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '@/context/store-context';
import { useLanguage } from '@/context/language-context';
import { BinanceQrCode, BrandArtwork } from '@/components/brand-artwork';

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_error'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('empty_result'));
        return;
      }
      const img = new window.Image();
      img.onload = () => {
        try {
          const maxDim = 1080;
          let targetW = img.naturalWidth || img.width;
          let targetH = img.naturalHeight || img.height;
          if (targetW > maxDim || targetH > maxDim) {
            if (targetW >= targetH) {
              targetH = Math.round((targetH * maxDim) / targetW);
              targetW = maxDim;
            } else {
              targetW = Math.round((targetW * maxDim) / targetH);
              targetH = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, targetW);
          canvas.height = Math.max(1, targetH);
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.fillStyle = '#070617';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.78);
          resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => reject(new Error('decode_error'));
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function OrderVerificationPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const orderId = params?.id ?? '';
  const { t, tDynamic, tStatus, localizeProduct } = useLanguage();

  const {
    isHydrated,
    getOrderById,
    getProductById,
    submitOrderProof,
    syncOrderFromServer,
    paymentConfig,
    showToast,
  } = useStore();

  useEffect(() => {
    if (!orderId) return;
    void syncOrderFromServer(orderId);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void syncOrderFromServer(orderId);
      }
    }, 15000);
    return () => window.clearInterval(intervalId);
  }, [orderId, syncOrderFromServer]);

  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const binancePayId = paymentConfig.binancePayId || '492647840';
  const binanceAccountName = paymentConfig.binanceAccountName || 'Tunisia_Dwn';
  const depositAddress =
    paymentConfig.trc20Address || '0xdf501c7200f2391ac91f0fc8c3b2f6b75b87f23a';

  const order = getOrderById(orderId);

  const [selectedPreviewUrl, setSelectedPreviewUrl] = useState<string>('');
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [txInput, setTxInput] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const [isProcessingImage, setIsProcessingImage] = useState<boolean>(false);
  const [isSubmittingProof, setIsSubmittingProof] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [showPaymentDetails, setShowPaymentDetails] = useState<boolean>(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!order && !isHydrated) {
    return (
      <main className="flex-1 bg-[#070617] py-20 px-4 text-center">
        <div className="max-w-md mx-auto rounded-3xl border border-white/10 bg-[#0D0B24] p-8 space-y-3">
          <Clock className="w-7 h-7 text-[#8B5CF6] mx-auto animate-pulse" />
          <p className="text-sm text-[#A5A3C7]">
            {t('Order #{id}', { id: orderId })}
          </p>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="flex-1 bg-[#070617] py-20 px-4 text-center">
        <h1 className="font-display font-bold text-2xl text-white">
          {t('Order not found')}
        </h1>
        <p className="mt-2 text-sm text-[#A5A3C7]">
          {t('We could not find order #{id}.', { id: orderId })}
        </p>
        <Link
          href="/boutique"
          className="mt-6 inline-flex items-center gap-2 rounded-full nexora-btn-primary px-6 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('Back to shop')}</span>
        </Link>
      </main>
    );
  }

  const handleCopy = (value: string, fieldKey: string, label: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedField(fieldKey);
    showToast(t('{label} copied', { label }));
    setTimeout(() => setCopiedField(null), 2000);
  };

  const processSelectedFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError(t('Please select a valid image (PNG, JPG, WEBP).'));
      return;
    }
    setUploadError('');
    setIsProcessingImage(true);
    try {
      const compressedDataUrl = await compressImageToDataUrl(file);
      setSelectedPreviewUrl(compressedDataUrl);
      setSelectedFileName(file.name);
    } catch {
      setUploadError(
        t('Could not process this image. Please try another screenshot (PNG or JPG).')
      );
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void processSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    void processSelectedFile(file);
  };

  const handleClearSelectedFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedPreviewUrl('');
    setSelectedFileName('');
    setUploadError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingProof || isProcessingImage) return;
    if (!selectedPreviewUrl) {
      setUploadError(
        t('Please upload your Binance payment screenshot before submitting.')
      );
      return;
    }
    setUploadError('');
    setIsSubmittingProof(true);
    submitOrderProof(
      order.id,
      selectedPreviewUrl,
      selectedFileName || 'payment-proof.jpg',
      txInput.trim() || undefined
    );
    router.push(`/compte?tab=chat&order=${order.id}`);
  };

  const isProofSent = Boolean(order.proofImageUrl || order.chatUnlocked);
  const isActivated =
    order.status === 'Compte activé' || order.status === 'Livré';
  const isBep20Method = order.paymentMethod.toUpperCase().includes('BEP20');

  return (
    <main className="flex-1 bg-[#070617] py-10 lg:py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/3 w-[520px] h-[320px] rounded-full bg-[#8B5CF6]/14 blur-[140px]"
      />

      <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header & Unified 3-Step Stepper */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <Link
              href="/compte?tab=commandes"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C4B5FD] hover:text-white mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('All my orders')}</span>
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                {t('Order #{id}', { id: order.id })}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${
                  isActivated
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : isProofSent
                      ? 'bg-[#8B5CF6]/20 border-[#8B5CF6]/50 text-[#C4B5FD]'
                      : 'bg-[#F59E0B]/15 border-[#F59E0B]/45 text-[#FBBF24]'
                }`}
              >
                {isActivated ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
                <span>{tStatus(order.status)}</span>
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[#A5A3C7]">
              {t('Verification of your Binance payment and direct activation with the NEXORA owner.').replace(/\bNEXORA\b/gi, brandName)}
            </p>
          </div>

          <nav
            aria-label={t('Order tracking')}
            className="flex items-center gap-2 text-xs flex-wrap"
          >
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-semibold whitespace-nowrap">
              {t('1. Details & Binance Transfer')}
            </span>
            <span className="text-white/25" aria-hidden="true">
              →
            </span>
            <span
              className={`px-3 py-1.5 rounded-lg border font-semibold whitespace-nowrap ${
                isProofSent
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                  : 'bg-[#8B5CF6]/25 border-[#8B5CF6] text-white'
              }`}
            >
              {t('2. Upload Payment Proof')}
            </span>
            <span className="text-white/25" aria-hidden="true">
              →
            </span>
            <span
              className={`px-3 py-1.5 rounded-lg border font-semibold whitespace-nowrap ${
                isActivated
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                  : isProofSent
                    ? 'bg-[#8B5CF6]/25 border-[#8B5CF6] text-white'
                    : 'bg-white/5 border-white/10 text-[#A5A3C7]'
              }`}
            >
              {t('3. Admin Chat & Activation')}
            </span>
          </nav>
        </div>

        {/* Main Grid: Left = Client & Purchased Items | Right = Proof Upload & Client Area Handoff */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Customer Info + Purchased Subscriptions */}
          <div className="lg:col-span-5 space-y-6">
            <section className="rounded-3xl bg-[#0D0B24] border border-white/10 p-6">
              <h2 className="font-display font-bold text-lg text-white mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-[#8B5CF6]" />
                <span>{t('Customer Information')}</span>
              </h2>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-4 py-2 border-b border-white/8">
                  <span className="text-[#A5A3C7]">{t('Full name')}</span>
                  <span className="font-semibold text-white">
                    {order.customerName || t('NEXORA Customer').replace(/\bNEXORA\b/gi, brandName)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 py-2 border-b border-white/8">
                  <span className="text-[#A5A3C7] flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{t('Delivery email')}</span>
                  </span>
                  <span className="font-semibold text-white truncate">
                    {order.customerEmail || t('Not provided')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 py-2 border-b border-white/8">
                  <span className="text-[#A5A3C7] flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>{t('Payment method')}</span>
                  </span>
                  <span className="font-semibold text-[#F59E0B]">
                    {tDynamic(order.paymentMethod)}
                  </span>
                </div>
                {order.txReference && (
                  <div className="flex items-center justify-between gap-4 py-2 border-b border-white/8">
                    <span className="text-[#A5A3C7]">
                      {t('TXID Reference')}
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-[#C4B5FD]">
                      {order.txReference}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-4 pt-1">
                  <span className="text-[#A5A3C7]">{t('Order date')}</span>
                  <span className="font-mono-tabular text-white">
                    {order.date}
                  </span>
                </div>
              </div>
            </section>

            <section className="rounded-3xl nexora-glass border border-[#8B5CF6]/35 p-6">
              <h2 className="font-display font-bold text-lg text-white mb-4">
                {t('Ordered Subscriptions')}
              </h2>

              <div className="space-y-3">
                {order.items && order.items.length > 0 ? (
                  order.items.map((item, idx) => {
                    const prod = getProductById(item.productId);
                    const loc = prod ? localizeProduct(prod) : null;
                    const matchedAcc = loc?.accountTypes.find(
                      (a) => a.label === item.accountTypeLabel
                    );
                    return (
                      <div
                        key={`${item.productId}-${idx}`}
                        className="rounded-2xl bg-[#070617]/85 border border-white/10 p-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-14 h-10 rounded-xl overflow-hidden border border-white/10 shrink-0">
                            <BrandArtwork
                              brand={item.brand}
                              variant="card"
                              imageUrl={prod?.imageUrl}
                              customTitle={item.name}
                              customAccent={prod?.customAccent}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-display font-bold text-sm text-white truncate">
                              {item.name} × {item.quantity}
                            </p>
                            <p className="text-[11px] text-[#A5A3C7] truncate">
                              {tStatus(item.durationLabel)} ·{' '}
                              {matchedAcc?.label ?? tDynamic(item.accountTypeLabel)}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-tabular text-sm font-bold text-white shrink-0">
                          {item.unitPriceUsdt * item.quantity} $
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-white">
                    {tDynamic(order.itemsSummary)}
                  </p>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 space-y-2 text-xs sm:text-sm">
                {order.subtotalUsdt !== undefined && (
                  <div className="flex justify-between text-[#A5A3C7]">
                    <span>{t('Subtotal')}</span>
                    <span className="font-mono-tabular text-white">
                      {order.subtotalUsdt} $
                    </span>
                  </div>
                )}
                {order.discountUsdt ? (
                  <div className="flex justify-between text-emerald-400">
                    <span>{t('Promo discount')}</span>
                    <span className="font-mono-tabular">
                      -{order.discountUsdt} $
                    </span>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between pt-2 border-t border-white/10">
                  <span className="font-display font-bold text-base text-white">
                    {t('Total paid')}
                  </span>
                  <span className="font-mono-tabular font-extrabold text-2xl text-white">
                    {order.totalUsdt} $
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Proof Verification Upload + Unified Client Area Handoff */}
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-3xl bg-[#0D0B24] border border-white/10 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/40 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-[#F59E0B]" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-lg text-white">
                      {t('Binance Payment Verification')}
                    </h2>
                    <p className="text-xs text-[#A5A3C7]">
                      {t('Upload the screenshot confirming your transfer of')}{' '}
                      <strong className="text-white font-mono-tabular">
                        {order.totalUsdt} $
                      </strong>
                      .
                    </p>
                  </div>
                </div>

                {isProofSent && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/35 px-3 py-1 rounded-lg">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>{t('Screenshot received')}</span>
                  </span>
                )}
              </div>

              {/* Optional Payment Reminder Accordion before proof is sent */}
              {!order.proofImageUrl && (
                <div className="mb-4 rounded-2xl bg-[#070617]/85 border border-white/12 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowPaymentDetails((v) => !v)}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-xs font-semibold text-[#F59E0B] hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Wallet className="w-4 h-4 shrink-0" />
                      <span>
                        {showPaymentDetails
                          ? t('Hide Binance payment details')
                          : t('Show Binance payment details ({amount} $)', {
                              amount: order.totalUsdt,
                            })}
                      </span>
                    </span>
                    {showPaymentDetails ? (
                      <ChevronUp className="w-4 h-4 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0" />
                    )}
                  </button>

                  {showPaymentDetails && (
                    <div className="px-4 pb-4 pt-2 border-t border-white/10 flex flex-col sm:flex-row items-center sm:items-start gap-4">
                      <BinanceQrCode
                        variant={isBep20Method ? 'trc20' : 'binance'}
                        size="sm"
                        customQrUrl={
                          isBep20Method
                            ? paymentConfig.trc20QrImageUrl
                            : paymentConfig.binanceQrImageUrl
                        }
                      />
                      <div className="flex-1 min-w-0 w-full space-y-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#0D0B24] border border-white/10 px-3 py-2">
                          <div className="min-w-0">
                            <span className="block text-[10px] text-[#A5A3C7]">
                              {isBep20Method
                                ? t('BEP20 (BSC) Address')
                                : `${t('Binance Pay ID')} (${binanceAccountName})`}
                            </span>
                            <span className="font-mono-tabular font-bold text-white break-all">
                              {isBep20Method ? depositAddress : binancePayId}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                isBep20Method ? depositAddress : binancePayId,
                                'payTarget',
                                isBep20Method
                                  ? t('BEP20 (BSC) Address')
                                  : t('Binance Pay ID')
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/40 text-[11px] font-semibold text-[#F59E0B] inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            <Copy className="w-3 h-3" />
                            <span>
                              {copiedField === 'payTarget'
                                ? t('Copied')
                                : t('Copy')}
                            </span>
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#0D0B24] border border-white/10 px-3 py-2">
                          <span className="text-[#A5A3C7]">
                            {t('Amount: {amount} $', {
                              amount: order.totalUsdt,
                            })}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                String(order.totalUsdt),
                                'payAmount',
                                t('Amount: {amount} $', {
                                  amount: order.totalUsdt,
                                })
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-[11px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <Copy className="w-3 h-3" />
                            <span>
                              {copiedField === 'payAmount'
                                ? t('Copied')
                                : t('Copy amount')}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {order.proofImageUrl ? (
                <div className="mt-2 rounded-2xl bg-[#070617]/90 border border-emerald-500/35 p-4 flex flex-col sm:flex-row items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setLightboxUrl(order.proofImageUrl!)}
                    className="group relative w-full sm:w-48 h-28 rounded-xl overflow-hidden border border-white/15 shrink-0 cursor-zoom-in"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={order.proofImageUrl}
                      alt={t('Payment proof')}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <ZoomIn className="w-5 h-5 text-white" />
                    </span>
                  </button>
                  <div className="flex-1 space-y-1.5 text-center sm:text-left min-w-0">
                    <p className="text-sm font-semibold text-white">
                      {t('Proof sent successfully')}
                    </p>
                    <p className="text-xs text-[#A5A3C7] truncate">
                      {t('File: {name}', { name: order.proofFileName ?? '' })}
                    </p>
                    <p className="text-xs text-emerald-300 leading-relaxed">
                      {t('Our team is verifying the transaction. Continue in your Client Area chat to activate your account.')}
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitProof} className="space-y-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                      isDragging
                        ? 'border-[#10B981] bg-emerald-500/10'
                        : 'border-[#8B5CF6]/45 hover:border-[#8B5CF6] bg-[#070617]/70'
                    }`}
                  >
                    {isProcessingImage ? (
                      <div className="py-6 text-xs text-[#C4B5FD]">
                        {t('Processing image...')}
                      </div>
                    ) : selectedPreviewUrl ? (
                      <div className="space-y-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={selectedPreviewUrl}
                          alt={t('Payment proof')}
                          referrerPolicy="no-referrer"
                          className="max-h-56 mx-auto rounded-xl border border-white/15 object-contain"
                        />
                        <div className="flex flex-wrap items-center justify-center gap-3">
                          <p className="text-xs text-[#C4B5FD] font-medium">
                            {t('{name} — Click to change image', {
                              name: selectedFileName,
                            })}
                          </p>
                          <button
                            type="button"
                            onClick={handleClearSelectedFile}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 px-2.5 py-1 text-[11px] font-semibold text-rose-200 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>{t('Remove')}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 py-2">
                        <div className="w-12 h-12 rounded-2xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 flex items-center justify-center">
                          <ImagePlus className="w-6 h-6 text-[#C4B5FD]" />
                        </div>
                        <p className="font-display font-semibold text-sm text-white">
                          {t('Drag and drop or click to upload your Binance payment screenshot')}
                        </p>
                        <p className="text-xs text-[#A5A3C7]">
                          {t('Accepted formats: PNG, JPG, WEBP')}
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#A5A3C7] mb-1.5">
                      {t('Order ID Binance / TXID (optional)')}
                    </label>
                    <input
                      type="text"
                      value={txInput}
                      onChange={(e) => setTxInput(e.target.value)}
                      placeholder={t('E.g.: Binance-Pay-994821')}
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>

                  {uploadError && (
                    <p
                      role="alert"
                      className="text-xs text-rose-400 font-medium"
                    >
                      {uploadError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmittingProof || isProcessingImage}
                    className="w-full nexora-btn-primary disabled:opacity-60 rounded-full py-3.5 px-6 text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>
                      {isSubmittingProof
                        ? t('Sending proof...')
                        : t('Send proof & open activation chat')}
                    </span>
                  </button>
                </form>
              )}
            </section>

            {/* Step B: Unified Client Area Activation Chat Handoff */}
            <section
              className={`rounded-3xl nexora-glass border p-6 sm:p-7 space-y-4 ${
                isProofSent ? 'border-emerald-400/40' : 'border-[#8B5CF6]/40'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 ${
                    isProofSent
                      ? 'bg-emerald-500/15 border-emerald-400/40'
                      : 'bg-[#8B5CF6]/20 border-[#8B5CF6]/45'
                  }`}
                >
                  {isProofSent ? (
                    <MessageSquare className="w-5 h-5 text-emerald-300" />
                  ) : (
                    <Lock className="w-5 h-5 text-[#A5A3C7]" />
                  )}
                </div>
                <div className="space-y-1">
                  <h2 className="font-display font-bold text-base sm:text-lg text-white">
                    {t('Direct Chat with Admin — NEXORA').replace(/\bNEXORA\b/gi, brandName)}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#A5A3C7] leading-relaxed">
                    {isActivated
                      ? t('Account activated (12 Months)! Track remaining time, renew, or report an issue in your Client Area.')
                      : isProofSent
                        ? t('Proof received! Your Client Area ({email}) is now open to track activation and remaining time.', {
                            email: order.customerEmail ?? '',
                          })
                        : t('Once your Binance screenshot is uploaded above, your Client Area and direct activation chat with our administrator will open automatically.')}
                  </p>
                </div>
              </div>

              {isProofSent && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={`/compte?tab=chat&order=${order.id}`}
                    className="nexora-btn-primary rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" />
                    <span>{t('Open Activation Chat in Client Area')}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                  {isActivated && (
                    <Link
                      href="/compte?tab=abonnements"
                      className="rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 px-4 py-2.5 text-xs font-semibold text-emerald-200 inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span>{t('My Subscriptions')}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {lightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <div
            className="relative max-w-3xl w-full rounded-2xl bg-[#0D0B24] border border-white/15 p-3 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-semibold text-white">
                {t('Payment proof')}
              </span>
              <button
                type="button"
                onClick={() => setLightboxUrl(null)}
                className="rounded-lg bg-white/10 hover:bg-white/20 p-1.5 text-white cursor-pointer"
                aria-label={t('Close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxUrl}
              alt={t('Payment proof')}
              referrerPolicy="no-referrer"
              className="w-full max-h-[78vh] object-contain rounded-xl bg-[#070617]"
            />
          </div>
        </div>
      )}
    </main>
  );
}
