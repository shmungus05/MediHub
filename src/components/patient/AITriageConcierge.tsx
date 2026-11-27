'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  X, 
  Clock, 
  CheckCircle2, 
  ShieldCheck, 
  Stethoscope, 
  ArrowRight, 
  RotateCcw,
  Zap
} from 'lucide-react';
import { Appointment, Doctor } from '@/lib/types';
import { fetchDoctors, createAppointment } from '@/lib/db';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata?: {
    department: string;
    doctorName: string;
    slot: string;
    standardFee: number;
    insuranceCoverage?: number;
    insuranceDiscount: number;
    estimatedCoPay: number;
  };
}

interface AITriageConciergeProps {
  isOpen: boolean;
  onClose: () => void;
  onBookSuccess?: (appointment: Appointment) => void;
  onSelectDoctorAndProceed?: (data: {
    doctorId: string;
    doctorName: string;
    department: string;
    slot: string;
    chiefComplaint: string;
  }) => void;
}

export function AITriageConcierge({ isOpen, onClose, onBookSuccess, onSelectDoctorAndProceed }: AITriageConciergeProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-welcome',
      role: 'assistant',
      content:
        'Hello! I am your **FITP AI Clinical Concierge**. Please describe your symptoms or health concern in plain English or Burmese. I will analyze your case, match you to the right specialist, and check live slot availability.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [bookedReference, setBookedReference] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const samplePrompts = [
    'Chest tightness & rapid palpitations after morning coffee',
    'Child with 102°F fever and dry cough for 2 days',
    'Severe throbbing migraine with visual aura',
    'Knee pain and ligament swelling after football',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMessage: Message = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: query.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error('API response failed');
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        content: data.content,
        metadata: data.metadata,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('AI Triage error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `ast-err-${Date.now()}`,
          role: 'assistant',
          content:
            'I encountered a network issue, but based on typical clinical guidelines: If you have urgent symptoms, please select **Cardiology** or visit the Emergency Care unit.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const [dbDoctors, setDbDoctors] = useState<Doctor[]>([]);

  useEffect(() => {
    fetchDoctors().then(setDbDoctors).catch(console.error);
  }, []);

  const getDoctorIdByDept = (dept: string) => {
    const d = dept.toLowerCase();
    const match = dbDoctors.find(
      (doc) =>
        doc.department.toLowerCase().includes(d) ||
        doc.specialization.toLowerCase().includes(d)
    );
    if (match) return match.id;
    return dbDoctors[0]?.id || 'doc-1';
  };

  // Traditional OPD Architecture: Reserves appointment slot with status 'Scheduled'.
  // Queue Token is generated at Reception Counter upon physical Check-In (UC-03 & UC-07).
  const handleReserveAppointment = async (metadata: NonNullable<Message['metadata']>) => {
    try {
      const docId = getDoctorIdByDept(metadata.department);
      const refNumber = `APT-2026-${Math.floor(1000 + Math.random() * 9000)}`;

      // Save directly to Supabase database!
      const newApt = await createAppointment({
        patientName: 'Arthur Pendelton',
        dob: '1984-06-12',
        gender: 'Male',
        phone: '+95 9 4210 9921',
        nrc: '12/DAGAMA(N)049281',
        chiefComplaint: 'Matched via AI Triage: ' + metadata.department,
        doctorId: docId,
        appointmentDate: new Date().toLocaleDateString('en-CA'),
        timeSlot: metadata.slot,
        consultationFee: metadata.standardFee,
        insuranceDiscount: metadata.insuranceDiscount,
        finalFeePaid: metadata.estimatedCoPay,
      });

      setBookedReference(refNumber);
      if (onBookSuccess) {
        onBookSuccess(newApt);
      }
    } catch (e) {
      console.error('Error reserving appointment from AI:', e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="w-full max-w-2xl bg-white rounded-2xl border border-[#E0E7E1] shadow-2xl overflow-hidden flex flex-col h-[640px] max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-[#3D5A47] to-[#5A7C65] text-white flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white font-bold shadow-xs">
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold tracking-tight leading-tight">
                  FITP AI Clinical Concierge
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  Agentic Triage
                </span>
              </div>
              <p className="text-[11px] text-white/80">
                Powered by Groq Llama 3.3 • ReAct Clinical Department Matcher
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Stream Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#F5F7F5]/50">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 text-xs leading-relaxed ${
                  isUser ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white font-bold text-[11px] shadow-xs ${
                    isUser ? 'bg-[#3D5A47]' : 'bg-[#5A7C65]'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div className={`max-w-[82%] space-y-2.5`}>
                  <div
                    className={`p-3.5 rounded-xl shadow-xs ${
                      isUser
                        ? 'bg-[#3D5A47] text-white rounded-tr-xs'
                        : 'bg-white text-[#1E2922] border border-[#E0E7E1] rounded-tl-xs'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>

                  {/* Interactive Booking Card (When metadata exists) */}
                  {msg.metadata && (
                    <div className="bg-white border border-[#CFDDD2] rounded-xl p-3.5 shadow-sm space-y-3 animate-in fade-in-50">
                      <div className="flex items-center justify-between border-b border-[#EBF2ED] pb-2">
                        <div className="flex items-center gap-1.5">
                          <Stethoscope className="w-4 h-4 text-[#5A7C65]" />
                          <span className="font-bold text-[#1C2A21] text-xs">
                            Recommended Match
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#EBF2ED] text-[#2F4838]">
                          {msg.metadata.department}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-[#829688] block text-[10px]">Doctor</span>
                          <span className="font-semibold text-[#1C2A21]">{msg.metadata.doctorName}</span>
                        </div>
                        <div>
                          <span className="text-[#829688] block text-[10px]">Earliest Slot</span>
                          <span className="font-semibold text-[#1C2A21] flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#5A7C65]" />
                            {msg.metadata.slot}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#829688] block text-[10px]">Standard Fee</span>
                          <span className="text-[#617467]">{msg.metadata.standardFee.toLocaleString()} MMK</span>
                        </div>
                        <div>
                          <span className="text-[#829688] block text-[10px]">
                            Your Co-Pay{msg.metadata.insuranceCoverage ? ` (${msg.metadata.insuranceCoverage}% Off)` : ''}
                          </span>
                          <span className="font-bold text-[#1E562F] text-xs">
                            {msg.metadata.estimatedCoPay.toLocaleString()} MMK
                          </span>
                        </div>
                      </div>

                      {/* Action Button */}
                      {bookedReference ? (
                        <div className="p-3 rounded-lg bg-[#EAF5EC] border border-[#BFE3C7] space-y-1.5 text-xs">
                          <div className="flex items-center gap-1.5 text-[#1E562F] font-bold">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Appointment Reserved ({bookedReference})</span>
                          </div>
                          <p className="text-[11px] text-[#2F4838] leading-relaxed">
                            Your slot is locked in. Please arrive at the clinic reception 10 minutes before your slot to check in and receive your <strong>Live Queue Token</strong>.
                          </p>
                          <button
                            type="button"
                            onClick={onClose}
                            className="text-[11px] font-bold text-[#1E562F] underline hover:text-[#174425] block mt-1"
                          >
                            View Confirmed Voucher →
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const docId = getDoctorIdByDept(msg.metadata!.department);
                            const lastUserMsg =
                              [...messages].reverse().find((m) => m.role === 'user')?.content ||
                              'Triaged via AI Concierge: ' + msg.metadata!.department;
                            if (onSelectDoctorAndProceed) {
                              onSelectDoctorAndProceed({
                                doctorId: docId,
                                doctorName: msg.metadata!.doctorName,
                                department: msg.metadata!.department,
                                slot: msg.metadata!.slot,
                                chiefComplaint: lastUserMsg,
                              });
                            } else {
                              handleReserveAppointment(msg.metadata!);
                            }
                          }}
                          className="w-full py-2.5 bg-[#5A7C65] hover:bg-[#486552] text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-xs hover:shadow-md cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                          <span>Apply AI Recommendation &amp; Proceed to Step 2 (Intake) →</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex items-center gap-2.5 text-xs text-[#617467] bg-white p-3 rounded-xl border border-[#E0E7E1] shadow-xs w-fit">
              <Bot className="w-4 h-4 text-[#5A7C65] animate-spin" />
              <span>Groq Llama 3.3 reasoning clinical symptoms & slot availability...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Prompts */}
        {messages.length <= 2 && (
          <div className="px-4 py-2 bg-white border-t border-[#E0E7E1] flex items-center gap-1.5 overflow-x-auto">
            <span className="text-[10px] uppercase font-bold text-[#829688] shrink-0">Try:</span>
            {samplePrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="px-2.5 py-1 rounded-full text-[11px] text-[#2F4838] bg-[#EBF2ED] hover:bg-[#deece1] border border-[#CFDDD2] whitespace-nowrap transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-white border-t border-[#E0E7E1] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your symptoms (e.g. chest pain, child fever, joint ache)..."
            className="flex-1 px-3.5 py-2 bg-[#F5F7F5] border border-[#E0E7E1] rounded-xl text-xs text-[#1E2922] focus:ring-2 focus:ring-[#5A7C65]/20 focus:border-[#5A7C65] outline-none placeholder:text-[#829688]"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2.5 bg-[#5A7C65] hover:bg-[#486552] disabled:opacity-50 text-white rounded-xl shadow-xs transition-colors"
            title="Send symptom query"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
