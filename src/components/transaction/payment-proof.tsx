"use client";

import React, { useState, useEffect } from 'react';
import {
  Search, Plus, FileCheck, X,
  ChevronDown, Building2,
  Edit2, Trash2, Eye, CheckCircle, Clock, User
} from 'lucide-react';
import { transactionService, PaymentProofRecord, InvoiceRecord } from '@/services/transactions';
import PaymentProofModal from '@/components/transaction/PaymentProofModal';

export default function PaymentProofPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Data
  const [proofs, setProofs] = useState<PaymentProofRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [invoiceId, setInvoiceId] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [amountPaid, setAmountPaid] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [notes, setNotes] = useState('');
  const [senderName, setSenderName] = useState('');
  const [bankTarget, setBankTarget] = useState('');
  const [paymentPurpose, setPaymentPurpose] = useState('');
  const [digitalSignature, setDigitalSignature] = useState('');
  const [digitalStamp, setDigitalStamp] = useState('');
  const [signedBy, setSignedBy] = useState('');
  const [signedAs, setSignedAs] = useState('');

  // Fetch Data
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [proofData, invoiceData] = await Promise.all([
          transactionService.listPaymentProofs({
            search: searchQuery,
            status: activeFilter === 'All' ? undefined : activeFilter.toUpperCase() as any,
          }),
          transactionService.listInvoices(),
        ]);
        
        setProofs(proofData);
        setInvoices(invoiceData);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [searchQuery, activeFilter]);

  useEffect(() => {
    if (!isModalOpen || invoiceId || invoices.length === 0) return;
    setInvoiceId(invoices[0].id);
  }, [isModalOpen, invoiceId, invoices]);

  const handleSaveProof = async (data: { invoiceId: string; paymentDate: string; amountPaid: number; paymentMethod: string; notes: string; senderName: string }) => {
    try {
      setIsSaving(true);
      
      if (!data.invoiceId || !data.paymentDate || !data.amountPaid) {
        alert('Mohon lengkapi semua field yang wajib diisi');
        return;
      }

      const payload = {
        invoiceId: data.invoiceId,
        paymentDate: data.paymentDate,
        amountPaid: data.amountPaid,
        paymentMethod: data.paymentMethod,
        referenceNo: data.senderName,
        notes: data.notes,
      };

      if (editingId) {
        await transactionService.updatePaymentProof(editingId, payload);
      } else {
        await transactionService.createPaymentProof(payload);
      }

      // Reload data
      const freshData = await transactionService.listPaymentProofs({
        search: searchQuery,
        status: activeFilter === 'All' ? undefined : activeFilter.toUpperCase() as any,
      });
      setProofs(freshData);
      
      // Reset form
      handleCloseModal();
    } catch (error) {
      console.error('Error saving proof:', error);
      alert('Gagal menyimpan bukti pembayaran');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProof = async (id: string) => {
    if (confirm('Yakin ingin menghapus bukti pembayaran ini?')) {
      try {
        await transactionService.removePaymentProof(id);
        setProofs(proofs.filter(p => p.id !== id));
      } catch (error) {
        console.error('Error deleting proof:', error);
        alert('Gagal menghapus bukti pembayaran');
      }
    }
  };

  const handleEditProof = (proof: PaymentProofRecord) => {
    setEditingId(proof.id);
    setInvoiceId(proof.invoiceId);
    setPaymentDate(proof.paymentDate.split('T')[0]);
    setAmountPaid(String(proof.amountPaid));
    setPaymentMethod(proof.paymentMethod || '');
    setNotes(proof.notes || '');
    setSenderName(proof.referenceNo || '');
    setBankTarget('');
    setPaymentPurpose('');
    setDigitalSignature('');
    setDigitalStamp('');
    setSignedBy('');
    setSignedAs('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setInvoiceId('');
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setAmountPaid('');
    setPaymentMethod('');
    setNotes('');
    setSenderName('');
    setBankTarget('');
    setPaymentPurpose('');
    setDigitalSignature('');
    setDigitalStamp('');
    setSignedBy('');
    setSignedAs('');
  };

  
  return (
    <div className="min-h-screen bg-[#F5F2F2] dark:bg-[#2B2A2A] text-[#2B2A2A] dark:text-[#F5F2F2] transition-colors duration-500 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* --- CONTROL BAR --- */}
        <div className="flex flex-wrap items-center gap-6 mb-10 bg-white dark:bg-[#333232] p-4 rounded-[2rem] border border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 shadow-sm">
          <div className="relative flex-grow max-w-md group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30 group-focus-within:text-[#5A7ACD] transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Cari bukti pembayaran..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#F5F2F2] dark:bg-[#2B2A2A] border border-transparent rounded-2xl w-full pl-12 pr-4 py-3.5 text-sm font-bold outline-none focus:ring-4 focus:ring-[#5A7ACD]/10 transition-all"
            />
          </div>
          
          <div className="flex bg-[#F5F2F2] dark:bg-[#2B2A2A] p-1.5 rounded-2xl border border-[#2B2A2A]/5 gap-1">
            {['All', 'VERIFIED', 'PENDING'].map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeFilter === f ? 'bg-[#5A7ACD] text-white shadow-lg' : 'opacity-40 hover:opacity-100'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="ml-auto bg-[#5A7ACD] hover:bg-[#FEB05D] text-white hover:text-[#2B2A2A] px-8 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-[#5A7ACD]/20 active:scale-95 flex items-center gap-2"
          >
            <Plus size={18} /> Add Proof
          </button>

           {/* --- DATA TABLE / EMPTY STATE --- */}
        {proofs.length === 0 ? (
        <div className="bg-white dark:bg-[#333232] border border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 rounded-[3rem] p-24 text-center flex flex-col items-center justify-center min-h-[500px] shadow-xl shadow-[#2B2A2A]/5 dark:shadow-none">
          <div className="relative mb-8 group transition-transform hover:scale-105">
            <div className="bg-[#5A7ACD]/5 dark:bg-[#F5F2F2]/5 p-12 rounded-[3rem] border-2 border-dashed border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10">
              <FileCheck size={80} className="text-[#5A7ACD] opacity-20 group-hover:opacity-40 transition-opacity" />
              <div className="absolute -top-4 -right-4 bg-[#FEB05D] p-4 rounded-2xl shadow-xl shadow-[#FEB05D]/20 animate-bounce">
                <Plus size={24} className="text-[#2B2A2A]" />
              </div>
            </div>
          </div>
          <h3 className="text-[#2B2A2A] dark:text-[#F5F2F2] text-2xl font-black uppercase tracking-tighter mb-2">No payment proof found</h3>
          <p className="text-xs font-bold opacity-40 uppercase tracking-widest max-w-xs mx-auto leading-relaxed italic">
            Belum ada unggahan konfirmasi pembayaran dari klien yang tercatat dalam sistem MAHA.
          </p>
        </div>
        ) : (
        <div className="bg-white dark:bg-[#333232] border border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 rounded-[2rem] shadow-xl overflow-hidden">
          {/* TABLE HEADER */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 bg-[#F5F2F2] dark:bg-[#2B2A2A]">
                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-40">#</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-40">Invoice</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-40">Client</th>
                  <th className="px-6 py-4 text-right text-[10px] font-black uppercase tracking-widest opacity-40">Amount</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-40">Payment Date</th>
                  <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest opacity-40">Status</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-40">Verified By</th>
                  <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest opacity-40">Actions</th>
                </tr>
              </thead>
              <tbody>
                {proofs.map((proof, idx) => (
                  <tr key={proof.id} className="border-b border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 hover:bg-[#5A7ACD]/2 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold">{idx + 1}</td>
                    <td className="px-6 py-4 text-sm font-bold font-mono">{proof.invoice?.invoiceNo || '-'}</td>
                    <td className="px-6 py-4 text-sm font-bold">{proof.invoice?.client?.name || '-'}</td>
                    <td className="px-6 py-4 text-sm font-bold text-right">Rp {proof.amountPaid.toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm font-bold">{new Date(proof.paymentDate).toLocaleDateString('id-ID')}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center">
                        <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${
                          proof.status === 'VERIFIED' ? 'bg-[#22C55E]/10 text-[#22C55E]' :
                          proof.status === 'PENDING' ? 'bg-[#F59E0B]/10 text-[#F59E0B]' :
                          'bg-[#6B7280]/10 text-[#6B7280]'
                        }`}>
                          {proof.status === 'VERIFIED' && <CheckCircle size={14} />}
                          {proof.status === 'PENDING' && <Clock size={14} />}
                          {proof.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold opacity-70 flex items-center gap-2">
                      {proof.verifiedBy && (
                        <>
                          <User size={14} />
                          {proof.verifiedBy}
                        </>
                      )}
                      {!proof.verifiedBy && <span className="opacity-40">-</span>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        {proof.fileUrl && (
                          <a href={proof.fileUrl} target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-[#5A7ACD]/10 dark:hover:bg-[#F5F2F2]/5 rounded-lg transition-all text-[#5A7ACD]" title="View Document">
                            <Eye size={16} />
                          </a>
                        )}
                        <button 
                          onClick={() => handleEditProof(proof)}
                          className="p-2 hover:bg-[#5A7ACD]/10 dark:hover:bg-[#F5F2F2]/5 rounded-lg transition-all text-[#5A7ACD]" 
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProof(proof.id)}
                          className="p-2 hover:bg-[#EF4444]/10 dark:hover:bg-[#F5F2F2]/5 rounded-lg transition-all text-[#EF4444]" 
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        )}
        </div>

       

        {/* --- MODAL ADD PAYMENT PROOF --- */}
        {isModalOpen && (
          <PaymentProofModal
            isModalOpen={isModalOpen}
            onClose={handleCloseModal}
            onSave={handleSaveProof}
            invoices={invoices}
            editingProof={editingId ? proofs.find(p => p.id === editingId) : null}
            isSaving={isSaving}
          />
        )}

      </div>
    </div>
  );
}