'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  FileText,
  UserCheck,
  ArrowRight,
  PhoneCall,
  X,
} from 'lucide-react';

export default function LandingPage() {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-[#1C2A21] flex flex-col font-sans selection:bg-[#CFDDD2] selection:text-[#1C2A21]">
      
      {/* 1. TOP NAVBAR */}
      <header className="w-full bg-[#FAF9F5] border-b border-[#EBE8DE]/80 sticky top-0 z-50 backdrop-blur-md bg-opacity-95">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between relative">
          
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-[#547363] text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <div className="relative w-4 h-4">
                  <div className="absolute inset-x-1.5 inset-y-0 bg-white rounded-[1.5px]" />
                  <div className="absolute inset-y-1.5 inset-x-0 bg-white rounded-[1.5px]" />
                </div>
              </div>
              <div className="font-serif text-2xl font-bold tracking-tight text-[#1C2A21]">
                Medi<span className="text-[#5A7C65]">Hub</span>
              </div>
            </Link>
          </div>

          {/* Centered Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-[#617467] absolute left-1/2 -translate-x-1/2">
            <button
              onClick={() => setIsVideoModalOpen(true)}
              className="hover:text-[#1C2A21] transition-colors cursor-pointer"
            >
              How It Works
            </button>
          </nav>

          {/* Right Action: Emergency CTA & Get Started */}
          <div className="flex items-center gap-3">
            <a
              href="tel:911"
              className="hidden sm:inline-flex px-4 py-2 rounded-full bg-white hover:bg-[#F5F7F5] text-[#547363] border border-[#CFDDD2] text-xs font-semibold transition-all shadow-xs items-center gap-1.5"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Emergency: 911</span>
            </a>

            <Link
              href="/login"
              className="px-5 py-2.5 rounded-full bg-[#547363] hover:bg-[#466052] text-white text-xs font-semibold transition-all shadow-xs inline-flex items-center gap-1.5 hover:shadow-md"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative w-full min-h-[580px] lg:min-h-[660px] flex items-center overflow-hidden bg-[#1C2A21]">
        {/* Hospital Hero Image with Faded Sage Green Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('/images/hero-clinic-new.jpg')`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#1C2A21]/90 via-[#2E4A3F]/75 to-[#486552]/50" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 w-full py-20 pb-32">
          <div className="max-w-2xl space-y-6">
            
            {/* Badge: EXCELLENCE IN CARE */}
            <div className="inline-block">
              <span className="inline-flex items-center px-4 py-1 rounded-full border border-white/30 bg-white/10 backdrop-blur-md text-[11px] font-bold tracking-[0.18em] text-white uppercase shadow-xs">
                EXCELLENCE IN CARE
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-normal text-white tracking-tight leading-[1.08]">
              Modern OPD<br />Management
            </h1>

            {/* Description */}
            <p className="text-white/90 text-sm sm:text-base font-light leading-relaxed max-w-xl">
              Seamless online appointments and digital health records for a calmer, more connected healthcare experience.
            </p>

            {/* Action Button: Get Started */}
            <div className="pt-2 flex items-center">
              <Link
                href="/login"
                className="px-8 py-3.5 rounded-full bg-white hover:bg-[#F5F7F5] text-[#1C2A21] font-bold text-xs sm:text-sm shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all inline-flex items-center gap-2.5"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 text-[#5A7C65]" />
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* 3. THREE FLOATING FEATURE CARDS (Overlapping Hero) */}
      <section className="relative z-20 -mt-16 sm:-mt-20 pb-20 max-w-6xl mx-auto px-4 sm:px-6 w-full flex-1">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Quick Booking */}
          <div className="bg-white rounded-2xl p-7 sm:p-8 border border-[#E3ECE6] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.06)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="w-11 h-11 rounded-xl bg-[#EBF2ED] text-[#5A7C65] flex items-center justify-center mb-6">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#1C2A21] mb-2.5">
              Quick Booking
            </h3>
            <p className="text-xs sm:text-[13px] text-[#617467] leading-relaxed">
              Schedule visits in under a minute with our intelligent calendar system and instant confirmation.
            </p>
          </div>

          {/* Card 2: Digital Prescriptions */}
          <div className="bg-white rounded-2xl p-7 sm:p-8 border border-[#E3ECE6] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.06)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="w-11 h-11 rounded-xl bg-[#EBF2ED] text-[#5A7C65] flex items-center justify-center mb-6">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#1C2A21] mb-2.5">
              Digital Prescriptions
            </h3>
            <p className="text-xs sm:text-[13px] text-[#617467] leading-relaxed">
              Access your medical history, prescriptions, and lab reports securely from any device, anywhere.
            </p>
          </div>

          {/* Card 3: Expert Specialists */}
          <div className="bg-white rounded-2xl p-7 sm:p-8 border border-[#E3ECE6] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.06)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="w-11 h-11 rounded-xl bg-[#EBF2ED] text-[#5A7C65] flex items-center justify-center mb-6">
              <UserCheck className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#1C2A21] mb-2.5">
              Expert Specialists
            </h3>
            <p className="text-xs sm:text-[13px] text-[#617467] leading-relaxed">
              Consult with board-certified professionals across 20+ specialized medical departments.
            </p>
          </div>

        </div>
      </section>

      {/* 4. FOOTER */}
      <footer className="bg-[#465E68] text-white pt-16 pb-12 px-6">
        <div className="max-w-6xl mx-auto">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-white/10">
            
            {/* Col 1: Brand */}
            <div className="space-y-3">
              <div className="font-serif text-2xl font-bold tracking-tight text-white">
                Medi<span className="text-[#96B8A5]">Hub</span>
              </div>
              <p className="text-xs text-white/70 leading-relaxed max-w-xs font-light">
                Compassionate care, modern technology. Your health, simplified.
              </p>
            </div>

            {/* Col 2: Quick Links */}
            <div>
              <h4 className="text-[11px] font-bold tracking-widest text-white/90 uppercase mb-4">
                QUICK LINKS
              </h4>
              <ul className="space-y-2.5 text-xs text-white/70 font-light">
                <li>
                  <button
                    type="button"
                    onClick={() => setIsVideoModalOpen(true)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white transition-colors">Patient Portal</Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white transition-colors">Staff Login</Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Contact */}
            <div>
              <h4 className="text-[11px] font-bold tracking-widest text-white/90 uppercase mb-4">
                CONTACT
              </h4>
              <ul className="space-y-2.5 text-xs text-white/70 font-light">
                <li>Kanaung Hub</li>
                <li>+95 9 123 456 789</li>
                <li>
                  <a href="mailto:medihub@gmail.com" className="hover:text-white transition-colors">
                    medihub@gmail.com
                  </a>
                </li>
              </ul>
            </div>

          </div>

          {/* Copyright */}
          <div className="pt-8 text-center text-xs text-white/50 font-light">
            © 2026 MediHub Health Systems. All rights reserved.
          </div>

        </div>
      </footer>

      {/* Video / Workflow Explanation Modal */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative space-y-6">
            <button
              onClick={() => setIsVideoModalOpen(false)}
              className="absolute right-5 top-5 text-[#829688] hover:text-[#1C2A21] p-1 rounded-full hover:bg-[#F5F7F5] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A7C65] bg-[#EBF2ED] px-2.5 py-1 rounded-md">
                OPD Clinical Flow
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#1C2A21]">
                How Modern OPD Management Works
              </h3>
              <p className="text-xs text-[#617467] leading-relaxed">
                Experience seamless coordination across four digital touchpoints from intake to prescription.
              </p>
            </div>

            {/* 4 Steps */}
            <div className="space-y-3">
              {[
                { step: '01', title: 'Online Specialist Booking', desc: 'Patients choose doctors, view verified fees in MMK, and select convenient 30-minute consultation slots.' },
                { step: '02', title: 'Queue & Token Check-In', desc: 'At arrival, reception generates sequential queue tokens and marks attendance (Pending, Checked-In, Absent).' },
                { step: '03', title: 'Doctor Consultation Suite', desc: 'Doctors review vitals, update clinical notes, record ICD-10 diagnoses, and complete consultations.' },
                { step: '04', title: 'Billing & Cashier Receipt', desc: 'Reception reviews payable consultation fees, co-pay discounts, and issues official receipts.' },
              ].map((item) => (
                <div key={item.step} className="p-3.5 rounded-xl bg-[#F5F7F5] border border-[#E0E7E1] flex items-start gap-3">
                  <span className="font-mono font-extrabold text-xs text-[#5A7C65] px-2 py-0.5 rounded-md bg-white border border-[#CFDDD2]">
                    {item.step}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-[#1C2A21]">{item.title}</h4>
                    <p className="text-[11px] text-[#617467] mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsVideoModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-[#617467] hover:text-[#1C2A21]"
              >
                Close
              </button>
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-xl bg-[#5A7C65] hover:bg-[#486552] text-white text-xs font-bold transition-all shadow-xs"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
