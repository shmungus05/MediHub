'use client';

import React, { useState, useEffect } from 'react';
import { 
  CalendarCheck, 
  Search, 
  UserCheck, 
  UserX, 
  Hash, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  RotateCcw, 
  CheckCheck, 
  Stethoscope, 
  Receipt, 
  Download, 
  Printer,
  Calendar,
  AlertCircle,
  Play
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Modal } from '@/components/shared/Modal';
import { Appointment, AttendanceStatus } from '@/lib/types';
import { 
  fetchAppointments, 
  checkInAppointment, 
  undoAppointmentCheckIn, 
  updateAppointmentStatus, 
  updateAppointmentPayment 
} from '@/lib/db';

export default function AttendanceQueuePage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Checked-In' | 'In-Consultation' | 'Completed' | 'Absent'>('All');
  const [selectedReceiptApt, setSelectedReceiptApt] = useState<Appointment | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toLocaleDateString('en-CA'));
  const [viewAllDates, setViewAllDates] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadAppointments = () => {
    const filter = viewAllDates ? {} : { date: selectedDate };
    fetchAppointments(filter)
      .then(setAppointments)
      .catch((err) => {
        console.error('Failed to load appointments:', err);
        setErrorMessage('Failed to load daily appointments.');
      });
  };

  useEffect(() => {
    loadAppointments();
    window.addEventListener('opd_appointments_updated', loadAppointments);
    return () => window.removeEventListener('opd_appointments_updated', loadAppointments);
  }, [selectedDate, viewAllDates]);

  // Action: Check in patient & generate atomic sequential token (UC-07)
  const handleCheckIn = async (appointmentId: string) => {
    setErrorMessage(null);
    try {
      const assignedToken = await checkInAppointment(appointmentId);
      const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setAppointments((prev) =>
        prev.map((apt) => {
          if (apt.id === appointmentId) {
            return {
              ...apt,
              tokenNumber: assignedToken,
              attendanceStatus: 'Checked-In',
              checkInTime: currentTime,
            };
          }
          return apt;
        })
      );
      window.dispatchEvent(new Event('opd_appointments_updated'));
    } catch (err: any) {
      console.error('Check-in error in DB:', err);
      setErrorMessage(err.message || 'Check-in failed.');
    }
  };

  // Action: Undo Check-In (UC-03 / UC-07)
  const handleUndoCheckIn = async (appointmentId: string) => {
    setErrorMessage(null);
    try {
      await undoAppointmentCheckIn(appointmentId);
      setAppointments((prev) =>
        prev.map((apt) => {
          if (apt.id === appointmentId) {
            return {
              ...apt,
              tokenNumber: undefined,
              attendanceStatus: 'Scheduled',
              checkInTime: undefined,
            };
          }
          return apt;
        })
      );
      window.dispatchEvent(new Event('opd_appointments_updated'));
    } catch (err: any) {
      console.error('Undo check-in error:', err);
      setErrorMessage(err.message || 'Failed to undo check-in.');
    }
  };

  // Action: Mark patient as Absent (UC-03 / UC-07)
  const handleMarkAbsent = async (appointmentId: string) => {
    setErrorMessage(null);
    try {
      await updateAppointmentStatus(appointmentId, 'Absent');
      setAppointments((prev) =>
        prev.map((apt) => (apt.id === appointmentId ? { ...apt, attendanceStatus: 'Absent' } : apt))
      );
      window.dispatchEvent(new Event('opd_appointments_updated'));
    } catch (err: any) {
      console.error('Mark absent error:', err);
      setErrorMessage(err.message || 'Failed to mark patient as absent.');
    }
  };

  // Action: Call Patient into Consultation Room
  const handleStartConsultation = async (appointmentId: string) => {
    setErrorMessage(null);
    try {
      await updateAppointmentStatus(appointmentId, 'In-Consultation');
      setAppointments((prev) =>
        prev.map((apt) => (apt.id === appointmentId ? { ...apt, attendanceStatus: 'In-Consultation' } : apt))
      );
      window.dispatchEvent(new Event('opd_appointments_updated'));
    } catch (err: any) {
      console.error('Start consultation error:', err);
      setErrorMessage(err.message || 'Failed to update consultation status.');
    }
  };

  // Action: Mark patient as Completed (UC-03)
  const handleCompleteAppointment = async (appointmentId: string) => {
    setErrorMessage(null);
    try {
      await updateAppointmentStatus(appointmentId, 'Completed');
      setAppointments((prev) =>
        prev.map((apt) => (apt.id === appointmentId ? { ...apt, attendanceStatus: 'Completed' } : apt))
      );
      window.dispatchEvent(new Event('opd_appointments_updated'));
    } catch (err: any) {
      console.error('Mark completed error:', err);
      setErrorMessage(err.message || 'Failed to mark appointment completed.');
    }
  };

  // Action: Collect Payment at Billing Desk
  const handleCollectPayment = async (appointmentId: string) => {
    setErrorMessage(null);
    try {
      await updateAppointmentPayment(appointmentId, 'Paid');
      setAppointments((prev) =>
        prev.map((apt) => (apt.id === appointmentId ? { ...apt, paymentStatus: 'Paid' } : apt))
      );
      window.dispatchEvent(new Event('opd_appointments_updated'));
    } catch (err: any) {
      console.error('Failed to update payment:', err);
      setErrorMessage(err.message || 'Failed to settle cashier payment.');
    }
  };

  const normalizeStatus = (status: AttendanceStatus | string) => {
    if (status === 'Scheduled') return 'Pending';
    if (status === 'Absent/No-Show') return 'Absent';
    return status;
  };

  const filteredAppointments = appointments.filter((apt) => {
    const norm = normalizeStatus(apt.attendanceStatus);
    const matchesSearch = 
      apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.nrc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.doctorName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || norm === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // KPI Counters
  const pendingCount = appointments.filter((a) => normalizeStatus(a.attendanceStatus) === 'Pending').length;
  const checkedInCount = appointments.filter((a) => normalizeStatus(a.attendanceStatus) === 'Checked-In').length;
  const inConsultCount = appointments.filter((a) => normalizeStatus(a.attendanceStatus) === 'In-Consultation').length;
  const completedCount = appointments.filter((a) => normalizeStatus(a.attendanceStatus) === 'Completed').length;
  const absentCount = appointments.filter((a) => normalizeStatus(a.attendanceStatus) === 'Absent').length;

  // UC-07 Active Queue: only Checked-In and In-Consultation, sorted by token number
  const activeQueue = appointments
    .filter((a) => a.attendanceStatus === 'Checked-In' || a.attendanceStatus === 'In-Consultation')
    .sort((a, b) => (a.tokenNumber || 999) - (b.tokenNumber || 999));

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <PageHeader
        title="Attendance & Queue Desk"
        desc="UC-03 & UC-07: Track patient lifecycle stages, generate sequential tokens, and manage consultation attendance."
      />

      {errorMessage && (
        <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#DC2626]" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="font-bold underline">Dismiss</button>
        </div>
      )}

      {/* Date Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E0E7E1] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Calendar className="w-4 h-4 text-[#5A7C65]" />
          <span className="text-xs font-bold text-[#1C2A21]">Date Scope:</span>
          <input
            type="date"
            disabled={viewAllDates}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 border border-[#E0E7E1] rounded-xl text-xs font-mono text-[#1C2A21] focus:ring-2 focus:ring-[#5A7C65]/20 focus:border-[#5A7C65] outline-none disabled:bg-[#F5F7F5]"
          />
          <button
            type="button"
            onClick={() => setViewAllDates(!viewAllDates)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              viewAllDates 
                ? 'bg-[#3D5A47] text-white' 
                : 'bg-[#F5F7F5] border border-[#E0E7E1] text-[#617467] hover:bg-[#EBF2ED]'
            }`}
          >
            {viewAllDates ? 'Viewing All Dates' : 'Show All Dates'}
          </button>
        </div>
        <div className="text-xs text-[#617467]">
          Showing <span className="font-bold text-[#1C2A21]">{appointments.length}</span> patient bookings
        </div>
      </div>

      {/* 4 Status KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard
          title="1. Booked Pending"
          value={pendingCount}
          sub="Awaiting physical arrival"
          icon={Clock}
          badge="Pending"
          badgeColor="amber"
        />
        <StatCard
          title="2. Checked-In Queue"
          value={checkedInCount}
          sub="Live tokens waiting"
          icon={CheckCircle}
          badge="Waiting"
          badgeColor="blue"
        />
        <StatCard
          title="3. In Consultation"
          value={inConsultCount}
          sub="Currently with doctor"
          icon={Stethoscope}
          badge="Consulting"
          badgeColor="green"
        />
        <StatCard
          title="4. Completed"
          value={completedCount}
          sub="Clinical notes saved"
          icon={CheckCheck}
          badge="Finished"
          badgeColor="green"
        />
        <StatCard
          title="5. Absent / No-Show"
          value={absentCount}
          sub="Filtered out of queue"
          icon={AlertTriangle}
          badge="No-Show"
          badgeColor="rose"
        />
      </div>

      {/* UC-07 Active Consultation Queue Display */}
      {activeQueue.length > 0 && (
        <div className="bg-[#EBF2ED]/60 border border-[#CFDDD2] rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#2F4838]">
                UC-07: Active Consultation Calling Queue ({activeQueue.length} Active)
              </h3>
            </div>
            <span className="text-[11px] text-[#617467]">
              Absent patients excluded automatically
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {activeQueue.map((apt) => (
              <div 
                key={apt.id} 
                className={`p-3 rounded-xl border bg-white flex items-center justify-between shadow-xs ${
                  apt.attendanceStatus === 'In-Consultation' 
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20' 
                    : 'border-[#CFDDD2]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-sm text-[#2F4838]">
                      #{String(apt.tokenNumber).padStart(2, '0')}
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      apt.attendanceStatus === 'In-Consultation' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-[#EBF2ED] text-[#5A7C65]'
                    }`}>
                      {apt.attendanceStatus === 'In-Consultation' ? 'Inside Room' : 'Next'}
                    </span>
                  </div>
                  <p className="font-bold text-xs text-[#1C2A21] mt-0.5 truncate max-w-[140px]">{apt.patientName}</p>
                  <p className="text-[10px] text-[#617467]">{apt.doctorName.replace('Dr. ', '')}</p>
                </div>
                {apt.attendanceStatus === 'Checked-In' && (
                  <button
                    onClick={() => handleStartConsultation(apt.id)}
                    className="p-2 bg-[#5A7C65] hover:bg-[#486552] text-white rounded-lg transition-all shadow-xs"
                    title="Call patient into consultation room"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Desk & Queue List */}
      <div className="bg-white rounded-2xl border border-[#E0E7E1] shadow-sm overflow-hidden">
        {/* Filter Tabs & Search */}
        <div className="p-5 border-b border-[#E0E7E1] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
            {[
              { id: 'All', label: `All (${appointments.length})` },
              { id: 'Pending', label: `Pending (${pendingCount})` },
              { id: 'Checked-In', label: `Checked-In (${checkedInCount})` },
              { id: 'In-Consultation', label: `Consulting (${inConsultCount})` },
              { id: 'Completed', label: `Completed (${completedCount})` },
              { id: 'Absent', label: `Absent (${absentCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-[#5A7C65] text-white shadow-xs'
                    : 'bg-[#F5F7F5] text-[#617467] hover:bg-[#EBF2ED] hover:text-[#2F4838]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#829688] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Patient name, NRC, Doctor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-[#E0E7E1] rounded-xl text-xs text-[#1C2A21] placeholder-[#829688] focus:ring-2 focus:ring-[#5A7C65]/20 focus:border-[#5A7C65] outline-none transition-all"
            />
          </div>
        </div>

        {/* Patients Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm table-fixed">
            <thead className="bg-[#F5F7F5] border-b border-[#E0E7E1]">
              <tr className="text-xs font-bold text-[#617467] uppercase tracking-wider">
                <th className="py-3.5 px-4 w-20">Token #</th>
                <th className="py-3.5 px-4 w-52">Patient Details</th>
                <th className="py-3.5 px-4 w-44">Doctor &amp; Dept</th>
                <th className="py-3.5 px-4 w-32">Slot</th>
                <th className="py-3.5 px-4 w-28">Payment</th>
                <th className="py-3.5 px-4 w-32">Status</th>
                <th className="py-3.5 px-4 w-60 text-right">Attendance Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F7F5]">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#829688] text-sm">
                    No matching appointments found for this filter.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((apt) => {
                  const status = normalizeStatus(apt.attendanceStatus);
                  return (
                    <tr key={apt.id} className="hover:bg-[#F5F7F5]/60 transition-colors">
                      <td className="py-4 px-4">
                        {apt.tokenNumber ? (
                          <div className="inline-flex items-center gap-1 font-mono font-bold text-xs px-2 py-1 rounded-lg bg-[#EBF2ED] text-[#2F4838] border border-[#CFDDD2]">
                            <Hash className="w-3 h-3 text-[#5A7C65]" />
                            <span>{String(apt.tokenNumber).padStart(2, '0')}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#829688] italic">--</span>
                        )}
                      </td>

                      <td className="py-4 px-4 truncate">
                        <p className="font-bold text-[#1C2A21] truncate">{apt.patientName}</p>
                        <p className="text-xs text-[#617467] truncate font-mono">{apt.nrc}</p>
                        <p className="text-[11px] text-[#829688]">{apt.phone}</p>
                      </td>

                      <td className="py-4 px-4 truncate">
                        <p className="font-medium text-[#1C2A21] truncate">{apt.doctorName}</p>
                        <p className="text-xs text-[#5A7C65] font-semibold truncate">{apt.department}</p>
                      </td>

                      <td className="py-4 px-4">
                        <p className="text-xs font-semibold text-[#1C2A21] whitespace-nowrap">{apt.timeSlot}</p>
                        {apt.checkInTime && (
                          <p className="text-[10px] text-[#829688] mt-0.5">Arrived {apt.checkInTime}</p>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex flex-col items-start gap-1">
                          <span className="font-mono font-bold text-xs text-[#1C2A21] whitespace-nowrap">
                            {apt.finalFeePaid?.toLocaleString()} MMK
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedReceiptApt(apt)}
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border transition-all cursor-pointer hover:opacity-85 ${
                              apt.paymentStatus === 'Paid'
                                ? 'bg-[#EAF5EC] text-[#1E562F] border-[#BFE3C7]'
                                : 'bg-[#FDF6E2] text-[#8C6D1F] border-[#F5E6B5]'
                            }`}
                          >
                            {apt.paymentStatus === 'Paid' ? 'Paid' : 'Due'}
                          </button>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <StatusBadge status={status} />
                      </td>

                      <td className="py-4 px-4 text-right w-60">
                        <div className="flex items-center justify-end gap-2 h-9">
                          {status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleCheckIn(apt.id)}
                                className="h-8 px-3 bg-[#5A7C65] hover:bg-[#486552] text-white text-xs font-bold rounded-lg transition-all shadow-xs inline-flex items-center gap-1.5 shrink-0"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Check In</span>
                              </button>
                              <button
                                onClick={() => handleMarkAbsent(apt.id)}
                                className="h-8 px-2.5 bg-white hover:bg-[#FDF0EE] text-[#9E3E34] border border-[#F8D1CC] text-xs font-semibold rounded-lg transition-all inline-flex items-center gap-1 shrink-0"
                                title="Mark as Absent / No-Show (UC-03)"
                              >
                                <UserX className="w-3.5 h-3.5" />
                                <span>Absent</span>
                              </button>
                            </>
                          )}

                          {status === 'Checked-In' && (
                            <>
                              <button
                                onClick={() => handleStartConsultation(apt.id)}
                                className="h-8 px-3 bg-[#1E562F] hover:bg-[#174424] text-white text-xs font-bold rounded-lg transition-all shadow-xs inline-flex items-center gap-1.5 shrink-0"
                                title="Start Consultation with Specialist"
                              >
                                <Play className="w-3.5 h-3.5 fill-white" />
                                <span>Call In</span>
                              </button>
                              <button
                                onClick={() => handleUndoCheckIn(apt.id)}
                                className="h-8 px-2 text-[11px] text-[#617467] hover:text-[#1C2A21] hover:bg-[#F5F7F5] border border-[#E0E7E1] rounded-lg transition-colors inline-flex items-center gap-1 shrink-0"
                                title="Undo Check-In"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Undo</span>
                              </button>
                            </>
                          )}

                          {status === 'In-Consultation' && (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="h-8 px-2.5 text-xs font-bold text-[#1E562F] bg-[#EAF5EC] border border-[#BFE3C7] rounded-lg inline-flex items-center gap-1 shrink-0">
                                <Stethoscope className="w-3.5 h-3.5" />
                                <span>In Room</span>
                              </span>
                              <button
                                onClick={() => handleCompleteAppointment(apt.id)}
                                className="h-8 px-2.5 bg-[#5A7C65] hover:bg-[#486552] text-white text-xs font-bold rounded-lg transition-all shadow-xs inline-flex items-center gap-1 shrink-0"
                                title="Mark consultation completed (UC-03)"
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>Complete</span>
                              </button>
                            </div>
                          )}

                          {status === 'Completed' && (
                            <button
                              onClick={() => setSelectedReceiptApt(apt)}
                              className="h-8 px-2.5 text-xs font-bold rounded-lg transition-all inline-flex items-center gap-1.5 shrink-0 border bg-white hover:bg-[#EBF2ED] text-[#2F4838] border-[#CFDDD2]"
                            >
                              <Receipt className="w-3.5 h-3.5 text-[#5A7C65]" />
                              <span>Receipt</span>
                            </button>
                          )}

                          {status === 'Absent' && (
                            <button
                              onClick={() => handleCheckIn(apt.id)}
                              className="h-8 px-2.5 text-[11px] text-[#5A7C65] hover:underline font-bold shrink-0"
                            >
                              Re-Check In
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official OPD Consultation Invoice & Receipt Modal */}
      <Modal
        isOpen={!!selectedReceiptApt}
        onClose={() => setSelectedReceiptApt(null)}
        title={selectedReceiptApt?.paymentStatus === 'Paid' ? 'Official Consultation Receipt' : 'Consultation Billing Invoice'}
        subtitle="Audited financial record for patient & clinic accounts."
        maxWidth="max-w-lg"
      >
        {selectedReceiptApt && (
          <div className="space-y-5">
            <div id="printable-receipt" className="border border-[#E0E7E1] rounded-2xl p-6 bg-[#FDFDFD] shadow-xs space-y-5 font-sans">
              <div className="flex items-start justify-between border-b border-[#E0E7E1] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#5A7C65] text-white flex items-center justify-center font-extrabold text-xs">
                      +
                    </div>
                    <h3 className="font-extrabold text-base text-[#1C2A21] tracking-tight">MEDIHUB OPD CLINIC</h3>
                  </div>
                  <p className="text-[11px] text-[#617467] mt-1">Outpatient Dept • Main Hospital Wing, Yangon</p>
                  <p className="text-[10px] text-[#829688]">Tel: +95 1 234 5678 • Reg: MOH-2026-OPD-041</p>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2.5 py-0.5 rounded-md border text-xs font-bold font-mono ${
                    selectedReceiptApt.paymentStatus === 'Paid'
                      ? 'bg-[#EAF5EC] text-[#1E562F] border-[#BFE3C7]'
                      : 'bg-[#FDF6E2] text-[#8C6D1F] border-[#F5E6B5]'
                  }`}>
                    {selectedReceiptApt.paymentStatus === 'Paid' ? 'PAID' : 'PAYMENT DUE'}
                  </span>
                  <p className="text-[11px] font-mono text-[#829688] mt-1.5">
                    REC-{(selectedReceiptApt.id || '2026').slice(0, 8).toUpperCase()}
                  </p>
                  <p className="text-[10px] text-[#617467]">{selectedReceiptApt.date}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F5F7F5] border border-[#E0E7E1]/80 text-xs">
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#829688]">Patient Name</p>
                  <p className="font-bold text-[#1C2A21] mt-0.5">{selectedReceiptApt.patientName}</p>
                  <p className="text-[11px] text-[#617467] font-mono">{selectedReceiptApt.nrc}</p>
                  <p className="text-[10px] text-[#829688]">{selectedReceiptApt.phone}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#829688]">Queue Token</p>
                  <p className="font-mono font-extrabold text-sm text-[#2F4838] mt-0.5">
                    #{String(selectedReceiptApt.tokenNumber || 1).padStart(2, '0')}
                  </p>
                  <p className="text-[11px] text-[#617467] mt-1">Status: {selectedReceiptApt.attendanceStatus}</p>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#617467]">Specialist:</span>
                  <span className="font-bold text-[#1C2A21]">{selectedReceiptApt.doctorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#617467]">Department:</span>
                  <span className="font-medium text-[#2F4838]">{selectedReceiptApt.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#617467]">Time Slot:</span>
                  <span className="text-[#1C2A21]">{selectedReceiptApt.timeSlot}</span>
                </div>
              </div>

              <div className="border-t border-b border-[#E0E7E1] py-3 space-y-2 text-xs">
                <div className="flex justify-between text-[#617467]">
                  <span>Consultation Base Fee</span>
                  <span className="font-semibold text-[#1C2A21]">
                    {(selectedReceiptApt.consultationFee || 0).toLocaleString()} MMK
                  </span>
                </div>
                {selectedReceiptApt.insuranceDiscount ? (
                  <div className="flex justify-between text-[#5A7C65]">
                    <span>Insurance Coverage</span>
                    <span className="font-semibold">
                      -{selectedReceiptApt.insuranceDiscount.toLocaleString()} MMK
                    </span>
                  </div>
                ) : null}
                {selectedReceiptApt.promotionalDiscount ? (
                  <div className="flex justify-between text-emerald-700">
                    <span>Promotional Discount</span>
                    <span className="font-semibold">
                      -{selectedReceiptApt.promotionalDiscount.toLocaleString()} MMK
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between items-baseline pt-2 border-t border-dashed border-[#E0E7E1]">
                  <div>
                    <span className="font-bold text-sm text-[#1C2A21]">Total Paid by Patient</span>
                    <p className="text-[10px] text-[#829688]">Method: {selectedReceiptApt.paymentMethod || 'Cash'}</p>
                  </div>
                  <span className="font-extrabold text-base text-[#1E562F]">
                    {selectedReceiptApt.finalFeePaid.toLocaleString()} MMK
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-[#829688] text-center pt-1">
                <p>Thank you for choosing MediHub OPD.</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <div>
                {selectedReceiptApt.paymentStatus !== 'Paid' && (
                  <button
                    onClick={() => {
                      handleCollectPayment(selectedReceiptApt.id);
                      setSelectedReceiptApt({ ...selectedReceiptApt, paymentStatus: 'Paid' });
                    }}
                    className="px-3.5 py-2 bg-[#1E562F] hover:bg-[#174424] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5"
                  >
                    <CheckCheck className="w-4 h-4" />
                    <span>Collect {selectedReceiptApt.finalFeePaid.toLocaleString()} MMK</span>
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedReceiptApt(null)}
                  className="px-4 py-2 bg-white hover:bg-[#F5F7F5] text-[#2F4838] border border-[#E0E7E1] text-xs font-bold rounded-xl transition-all"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const printWindow = window.open('', '_blank', 'width=700,height=800');
                    const el = document.getElementById('printable-receipt');
                    if (printWindow && el) {
                      printWindow.document.write(`<html><head><title>Receipt</title><script src="https://cdn.tailwindcss.com"></script></head><body style="padding:40px;">${el.outerHTML}</body></html>`);
                      printWindow.document.close();
                      printWindow.print();
                    }
                  }}
                  className="px-4 py-2 bg-[#5A7C65] hover:bg-[#486552] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
