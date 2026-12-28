import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  Heart,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Home,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  PlayCircle,
  ExternalLink,
} from 'lucide-react';
import type { DriveItem, DonorProfile } from '../types';
import { DRIVE_ITEMS } from '../data/mockData';

interface WinterHeaterCampaignProps {
  onOpenSponsorModal: (
    item?: DriveItem,
    initialData?: {
      name: string;
      phone: string;
      quantity: number;
      customBreakdown?: string;
    }
  ) => void;
  currentUser?: DonorProfile | null;
  heaterItem?: DriveItem;
}

const PRESET_TIERS = [
  { heaters: 1, amount: 350, label: '1 Heater', tag: 'Warm 1 Family' },
  { heaters: 2, amount: 700, label: '2 Heaters', tag: 'Warm 2 Families' },
  { heaters: 5, amount: 1750, label: '5 Heaters', tag: 'Most Popular' },
  { heaters: 10, amount: 3500, label: '10 Heaters', tag: 'Cluster Impact' },
];

export const WinterHeaterCampaign: React.FC<WinterHeaterCampaignProps> = ({
  onOpenSponsorModal,
  currentUser,
  heaterItem,
}) => {
  const baseItem: DriveItem =
    heaterItem ||
    DRIVE_ITEMS.find((d) => d.id === 'winter-heater') || {
      id: 'winter-heater',
      name: 'Winter Room Heater — Bring Warmth This Winter',
      tagline: 'Kachi Basti Winter Relief • Safe Room Heaters for Slum Families',
      category: 'livelihood',
      price: 350,
      unitLabel: 'Heater',
      targetCount: 'Community Goal',
      deliveredCount: 'Active Drive',
      percentage: 0,
      color: '#ea580c',
      badge: 'Bring Warmth This Winter',
      image: '/uploads/winter_heater_seva.jpg',
      description:
        'Safe, energy-efficient winter room heaters provided to underprivileged families living in Kachi Bastis to protect children, elderly, and mothers from harsh winter cold.',
      impactMetrics: 'Every ₹350 contribution provides 1 warm heater to a needy family in Kachi Bastis.',
      options: {
        primary: '1 Heater (₹350)',
        secondary: '5 Heaters (₹1,750)',
      },
      status: 'active',
    };

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<number | null>(1);
  const [customAmountStr, setCustomAmountStr] = useState<string>('');

  const parsedCustom = Number(customAmountStr);
  const isCustomActive = selectedPreset === null && customAmountStr.trim() !== '' && parsedCustom > 0;
  const activeAmount = isCustomActive
    ? Math.max(100, Math.round(parsedCustom))
    : (selectedPreset || 1) * 350;

  const equivalentHeaters = Math.floor(activeAmount / 350);
  const exactMultiple = activeAmount % 350 === 0 && equivalentHeaters > 0;

  const handleSelectPreset = (heaters: number) => {
    setSelectedPreset(heaters);
    setCustomAmountStr('');
  };

  const handleCustomChange = (val: string) => {
    const cleaned = val.replace(/[^0-9]/g, '');
    setCustomAmountStr(cleaned);
    if (cleaned.length > 0) {
      setSelectedPreset(null);
    } else {
      setSelectedPreset(1);
    }
  };

  const handleToggleDetails = () => {
    const nextState = !isDetailsOpen;
    setIsDetailsOpen(nextState);
    if (nextState) {
      setTimeout(() => {
        const el = document.getElementById('winter-heater-donate');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
    }
  };

  const handleWatchVideo = () => {
    setIsDetailsOpen(true);
    setTimeout(() => {
      const el = document.getElementById('winter-heater-video');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);
  };

  const triggerDonation = (overrideHeaters?: number) => {
    if (overrideHeaters) {
      onOpenSponsorModal(baseItem, {
        name: currentUser?.fullName || '',
        phone: currentUser?.phone || '',
        quantity: overrideHeaters,
      });
      return;
    }

    if (!isCustomActive || exactMultiple) {
      const qty = exactMultiple ? equivalentHeaters : selectedPreset || 1;
      onOpenSponsorModal(baseItem, {
        name: currentUser?.fullName || '',
        phone: currentUser?.phone || '',
        quantity: qty,
      });
    } else {
      const customItem: DriveItem = {
        ...baseItem,
        price: activeAmount,
        unitLabel: 'Winter Heater Support',
      };
      onOpenSponsorModal(customItem, {
        name: currentUser?.fullName || '',
        phone: currentUser?.phone || '',
        quantity: 1,
        customBreakdown: `Bring Warmth This Winter — Custom Contribution (₹${activeAmount.toLocaleString('en-IN')})`,
      });
    }
  };

  return (
    <section
      id="winter-heater-campaign"
      aria-label="Bring Warmth This Winter — Winter Heater Donation Campaign"
      className="max-w-7xl mx-auto w-full px-2 sm:px-4 py-2 sm:py-4"
    >
      {/* 1. MAIN CAMPAIGN HERO BANNER WITH COOL WINTER FROST & WARM HEARTH GLOW */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ type: 'spring', stiffness: 250, damping: 24 }}
        className="rounded-3xl bg-gradient-to-br from-[#091e2c] via-[#0a3c3b] to-[#084c36] text-white border border-sky-300/35 shadow-2xl overflow-hidden relative"
      >
        {/* Animated Frost + Warm Hearth Glows */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.36, 0.2],
          }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-to-br from-orange-400 to-amber-300 rounded-full blur-3xl pointer-events-none"
        />
        <motion.div
          animate={{
            scale: [1.1, 0.92, 1.1],
            opacity: [0.18, 0.32, 0.18],
          }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-24 -left-24 w-80 h-80 bg-gradient-to-tr from-sky-400 to-cyan-300 rounded-full blur-3xl pointer-events-none"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-8 lg:p-10 items-center relative z-10">
          {/* Left Banner Copy */}
          <div className="lg:col-span-7 space-y-4">
            <motion.div
              animate={{
                boxShadow: [
                  '0 0 0px rgba(249,115,22,0)',
                  '0 0 20px rgba(253,184,19,0.45)',
                  '0 0 0px rgba(249,115,22,0)',
                ],
              }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500/25 via-amber-500/20 to-orange-500/25 border border-[#FDB813]/50 text-amber-200 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase backdrop-blur-sm"
            >
              <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400 animate-pulse" />
              <span>Bring Warmth This Winter ❤️ • Kachi Basti Relief</span>
            </motion.div>

            <h2 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.12] text-[#FAF8F5]">
              BE SOMEONE&apos;S WARMTH{' '}
              <span className="bg-gradient-to-r from-[#FDB813] via-orange-300 to-[#FDB813] bg-clip-text text-transparent">
                THIS WINTER
              </span>
            </h2>

            <p className="text-sm sm:text-base text-emerald-100/90 max-w-xl leading-relaxed">
              This winter, your small contribution can bring warmth and comfort to a family in need.
            </p>

            <div className="inline-flex items-center gap-2.5 bg-[#FAF8F5] text-[#084c36] px-4 py-2 rounded-2xl shadow-lg border border-[#FDB813]/75">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-600 animate-ping" />
              <span className="text-xs sm:text-sm font-extrabold tracking-tight">
                Donate One Heater – Just ₹350
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <motion.button
                type="button"
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => triggerDonation(1)}
                className="relative overflow-hidden bg-gradient-to-r from-[#FDB813] via-orange-400 to-[#FDB813] bg-[length:200%_100%] hover:bg-right text-neutral-950 font-extrabold text-sm px-6 py-3.5 rounded-full shadow-lg shadow-orange-500/25 transition-all duration-500 cursor-pointer flex items-center gap-2"
              >
                <Heart className="w-4 h-4 fill-neutral-950" />
                <span>Donate Now (₹350)</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleToggleDetails}
                aria-expanded={isDetailsOpen}
                className="bg-white/12 hover:bg-white/22 text-[#FAF8F5] font-bold text-sm px-6 py-3.5 rounded-full border border-[#FDB813]/45 transition-all cursor-pointer flex items-center gap-2 backdrop-blur-md shadow-md"
              >
                <Sparkles className="w-4 h-4 text-[#FDB813]" />
                <span>
                  {isDetailsOpen ? 'Hide Full Details' : 'Full Details & Options'}
                </span>
                {isDetailsOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#FDB813]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#FDB813]" />
                )}
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleWatchVideo}
                className="bg-orange-500/20 hover:bg-orange-500/35 text-amber-100 font-bold text-sm px-5 py-3.5 rounded-full border border-orange-400/50 transition-all cursor-pointer flex items-center gap-2 backdrop-blur-md"
              >
                <PlayCircle className="w-4 h-4 text-[#FDB813]" />
                <span>Watch Video</span>
              </motion.button>
            </div>
          </div>

          {/* Right Banner Visual */}
          <div className="lg:col-span-5">
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.02 }}
              className="relative rounded-2xl overflow-hidden border-2 border-[#FDB813]/55 shadow-2xl shadow-orange-950/50 aspect-[4/3] bg-[#042b1e]"
            >
              <img
                src="/uploads/winter_heater_seva.jpg"
                alt="Rise Up Help Initiative Foundation Winter Room Heater"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 bg-black/55 backdrop-blur-md border border-[#FDB813]/30 rounded-xl p-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#FDB813]">
                    Kachi Basti Winter Drive
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#FAF8F5]">
                    Safe Room Heaters for Slum Households
                  </p>
                </div>
                <span className="shrink-0 bg-gradient-to-r from-[#FDB813] to-orange-500 text-neutral-950 font-extrabold text-xs px-3 py-1.5 rounded-lg shadow">
                  ₹350 / Unit
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* EXPANDABLE FULL DETAILS (OPENS SMOOTHLY WITH SPRING + COLOR ANIMATION) */}
      <AnimatePresence initial={false}>
        {isDetailsOpen && (
          <motion.div
            key="winter-heater-full-details"
            initial={{ opacity: 0, height: 0, y: -12 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -12 }}
            transition={{
              height: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.35 },
              y: { type: 'spring', stiffness: 260, damping: 24 },
            }}
            className="overflow-hidden"
          >
            <div className="pt-5 sm:pt-6 space-y-5 sm:space-y-6">
              {/* 2. EMOTIONAL CAMPAIGN STORY + INTERACTIVE DONATION SECTION */}
              <div
                id="winter-heater-donate"
                className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch"
              >
                {/* Left: Emotional Story & Foundation Trust */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.08 }}
                  className="lg:col-span-6 bg-gradient-to-br from-[#FAF8F5] via-[#FFF9F2] to-[#F3FAF6] rounded-3xl p-6 sm:p-8 border border-amber-300/70 shadow-lg flex flex-col justify-between gap-6 relative overflow-hidden"
                >
                  <div className="absolute -top-12 -right-12 w-40 h-40 bg-orange-300/20 rounded-full blur-2xl pointer-events-none" />

                  <div className="space-y-4 relative z-10">
                    <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-orange-100 to-amber-100 text-orange-800 font-bold text-[11px] uppercase tracking-wider px-3 py-1 rounded-full border border-orange-300">
                      <Home className="w-3.5 h-3.5 text-orange-600" />
                      <span>Why This Matters</span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#084c36] tracking-tight leading-snug">
                      Your Small Help Can Make a Big Difference.
                    </h3>

                    <div className="space-y-3 text-sm sm:text-base text-neutral-700 leading-relaxed">
                      <p>
                        For many families living in Kachi Bastis, winter brings difficult and uncomfortable nights. Through this initiative, Rise Up Help Initiative Foundation aims to provide heaters to families in need.
                      </p>
                      <p className="font-bold text-[#084c36] bg-emerald-50/90 border-l-4 border-orange-500 pl-3 py-2 rounded-r-xl">
                        A contribution of just ₹350 can help provide one heater and bring warmth into someone&apos;s home.
                      </p>
                      <p>
                        Together, let&apos;s make this winter a little warmer for everyone.
                      </p>
                    </div>
                  </div>

                  {/* About the Foundation Card */}
                  <div className="bg-white/95 rounded-2xl p-4 sm:p-5 border border-emerald-900/15 shadow-sm space-y-2.5 relative z-10">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#084c36] flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-700" />
                        Rise Up Help Initiative Foundation
                      </span>
                      <span className="text-[11px] font-bold bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        80G Certified • Section 8 NGO
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      Working towards a kinder and more compassionate society through humanitarian initiatives, community support, and assistance for people in need.
                    </p>
                    <div className="pt-2 border-t border-neutral-100 flex items-center justify-between flex-wrap gap-2 text-xs">
                      <span className="font-bold text-orange-700">
                        Our Motto: Small Steps, Big Changes.
                      </span>
                      <a
                        href="https://riseuphelp.org"
                        className="font-semibold text-[#084c36] hover:underline"
                      >
                        riseuphelp.org
                      </a>
                    </div>
                  </div>
                </motion.div>

                {/* Right: Interactive Donation Card */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.14 }}
                  className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border-2 border-orange-400/35 shadow-xl flex flex-col justify-between gap-5 relative overflow-hidden"
                >
                  <div className="space-y-4 relative z-10">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 block">
                          Secure Contribution
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-neutral-900">
                          Choose Your Warmth Gift
                        </h3>
                      </div>
                      <span className="bg-gradient-to-r from-amber-100 to-orange-100 text-amber-900 border border-amber-300 text-xs font-bold px-3 py-1 rounded-full">
                        ₹350 = 1 Heater
                      </span>
                    </div>

                    {/* Preset Heater Tiers with Smooth layoutId Color Animation */}
                    <div className="grid grid-cols-2 gap-3">
                      {PRESET_TIERS.map((tier) => {
                        const isSelected = selectedPreset === tier.heaters && !isCustomActive;
                        return (
                          <motion.button
                            key={tier.heaters}
                            type="button"
                            whileHover={{ y: -2, scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleSelectPreset(tier.heaters)}
                            className={`rounded-2xl p-3.5 sm:p-4 text-left border-2 transition-colors duration-300 cursor-pointer relative overflow-hidden ${
                              isSelected
                                ? 'text-white border-[#FDB813] shadow-lg shadow-orange-500/20'
                                : 'bg-[#FAF8F5] hover:bg-orange-50/70 text-neutral-900 border-neutral-200 hover:border-orange-300'
                            }`}
                          >
                            {isSelected && (
                              <motion.div
                                layoutId="activeHeaterTierBg"
                                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                                className="absolute inset-0 bg-gradient-to-br from-[#084c36] via-[#0d6246] to-[#9a3412] z-0"
                              />
                            )}
                            <div className="relative z-10">
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span
                                  className={`text-xs font-bold ${
                                    isSelected ? 'text-[#FDB813]' : 'text-orange-700'
                                  }`}
                                >
                                  {tier.label}
                                </span>
                                {isSelected && <CheckCircle2 className="w-4 h-4 text-[#FDB813]" />}
                              </div>
                              <div className="text-xl sm:text-2xl font-extrabold">
                                ₹{tier.amount.toLocaleString('en-IN')}
                              </div>
                              <div
                                className={`text-[11px] mt-0.5 ${
                                  isSelected ? 'text-amber-100' : 'text-neutral-500'
                                }`}
                              >
                                {tier.tag}
                              </div>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>

                    {/* Custom Amount Input */}
                    <div>
                      <label
                        htmlFor="heater-custom-amount"
                        className="text-xs font-bold text-neutral-700 block mb-1.5"
                      >
                        Or Enter Custom Donation Amount (₹)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-extrabold text-orange-600">
                          ₹
                        </span>
                        <input
                          id="heater-custom-amount"
                          type="text"
                          inputMode="numeric"
                          placeholder="Enter any amount (e.g. 1050, 2100, 5000)"
                          value={customAmountStr}
                          onChange={(e) => handleCustomChange(e.target.value)}
                          className="w-full pl-8 pr-4 py-3 rounded-xl border border-neutral-300 bg-[#FAF8F5] focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-200 focus:outline-none text-sm font-bold text-neutral-900 transition-all"
                        />
                      </div>
                    </div>

                    {/* Live Auto-Updating Donation Summary */}
                    <motion.div
                      key={activeAmount}
                      initial={{ scale: 0.98, opacity: 0.85 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.25 }}
                      className="rounded-2xl bg-gradient-to-r from-emerald-50 via-amber-50 to-orange-50 border border-orange-200 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-neutral-600">
                        <span>Donation Summary</span>
                        <span className="text-[#084c36] font-bold">80G Tax Exempt</span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-bold text-neutral-800">
                          {equivalentHeaters > 0
                            ? `${equivalentHeaters} Winter Heater${equivalentHeaters > 1 ? 's' : ''}${
                                !exactMultiple ? ' + Warmth Support' : ''
                              }`
                            : 'Winter Warmth Support'}
                        </span>
                        <span className="text-2xl font-extrabold bg-gradient-to-r from-[#084c36] to-orange-600 bg-clip-text text-transparent">
                          ₹{activeAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-600">
                        Processed via RiseUpHelp&apos;s verified Razorpay checkout with instant 80G receipt.
                      </p>
                    </motion.div>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => triggerDonation()}
                    className="w-full bg-gradient-to-r from-[#084c36] via-[#0b6346] to-orange-600 bg-[length:200%_100%] hover:bg-right text-white font-extrabold text-sm sm:text-base py-4 rounded-2xl shadow-lg hover:shadow-orange-500/20 transition-all duration-500 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Heart className="w-4 h-4 fill-[#FDB813] text-[#FDB813]" />
                    <span>Donate ₹{activeAmount.toLocaleString('en-IN')} Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </motion.div>
              </div>

              {/* CAMPAIGN VIDEO SECTION */}
              <motion.div
                id="winter-heater-video"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.18 }}
                className="bg-gradient-to-br from-[#063a29] via-[#084c36] to-[#1f160f] rounded-3xl p-5 sm:p-8 border border-amber-400/35 shadow-xl text-white"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 bg-orange-500/20 border border-orange-400/40 text-amber-200 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-1.5">
                      <PlayCircle className="w-3.5 h-3.5 text-orange-400" />
                      <span>Campaign Video • Ground Appeal</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#FAF8F5]">
                      Watch Our Winter Heater Drive Video
                    </h3>
                  </div>

                  <a
                    href="https://youtu.be/SZDqef7dD_Q?si=ojUi9ZdVXtC2QXIN"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-amber-200 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-full border border-white/20 transition-all shrink-0 self-start sm:self-auto"
                  >
                    <span>Open on YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-amber-400/30 shadow-2xl bg-black">
                  <iframe
                    src="https://www.youtube-nocookie.com/embed/SZDqef7dD_Q?rel=0"
                    title="Bring Warmth This Winter — Rise Up Help Initiative Foundation"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                    className="w-full h-full border-0"
                  />
                </div>
              </motion.div>

              {/* 3. CAMPAIGN IMPACT SECTION */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2 }}
                className="bg-gradient-to-br from-[#FAF8F5] to-orange-50/40 rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-sm"
              >
                <div className="text-center max-w-2xl mx-auto mb-6">
                  <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-900 font-bold text-xs px-3 py-1 rounded-full border border-amber-300 mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                    <span>Transparent Impact</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#084c36] tracking-tight">
                    Every Heater Brings More Warmth.
                  </h3>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {PRESET_TIERS.map((tier, idx) => (
                    <motion.button
                      key={tier.heaters}
                      type="button"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.22 + idx * 0.06 }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => triggerDonation(tier.heaters)}
                      className="bg-white hover:bg-gradient-to-br hover:from-orange-50 hover:to-amber-50 rounded-2xl p-4 sm:p-5 border border-neutral-200 hover:border-orange-400 shadow-xs hover:shadow-lg transition-all text-center group cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-100 to-amber-100 text-orange-600 flex items-center justify-center mx-auto mb-2.5 group-hover:scale-110 transition-transform shadow-xs">
                        <Flame className="w-5 h-5 fill-orange-500" />
                      </div>
                      <div className="text-lg sm:text-xl font-extrabold text-[#084c36]">
                        ₹{tier.amount.toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-orange-700 mt-0.5">
                        = {tier.label}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* 4. FINAL CALL TO ACTION */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.28 }}
                className="rounded-3xl bg-gradient-to-r from-[#084c36] via-[#b45309] to-[#ea580c] p-6 sm:p-10 text-center text-white shadow-xl border border-[#FDB813]/50 relative overflow-hidden"
              >
                <motion.div
                  animate={{ x: ['-20%', '20%', '-20%'], opacity: [0.15, 0.3, 0.15] }}
                  transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-300/25 to-transparent pointer-events-none"
                />
                <div className="relative z-10 max-w-2xl mx-auto space-y-3">
                  <h3 className="text-xl sm:text-3xl font-extrabold tracking-tight text-[#FAF8F5]">
                    DON&apos;T LET THE COLD WIN. BE SOMEONE&apos;S WARMTH.
                  </h3>
                  <p className="text-sm sm:text-base text-amber-100">
                    Your ₹350 contribution can bring warmth to a family this winter.
                  </p>
                  <div className="pt-2">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => triggerDonation(1)}
                      className="bg-[#FDB813] hover:bg-amber-300 text-neutral-950 font-extrabold text-sm sm:text-base px-8 py-4 rounded-full shadow-lg transition-all cursor-pointer inline-flex items-center gap-2"
                    >
                      <span>DONATE NOW ❤️</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
