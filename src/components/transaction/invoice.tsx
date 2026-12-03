"use client";

import React, { useState, useEffect } from 'react';
import { Search, Plus, FileText, X, ChevronDown, Receipt, Edit2, Trash2, Download, Send, Eye, Clock, Check, AlertCircle } from 'lucide-react';
import { transactionService, InvoiceRecord } from '@/services/transactions';
import { contactService } from '@/services/contacts';
import { matterService, MatterItem } from '@/services/matters';
import InvoiceModal from '@/components/transaction/InvoiceModal';

export default function InvoicePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Data
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [matters, setMatters] = useState<any[]>([]);
  const [allMatters, setAllMatters] = useState<any[]>([]);

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientId, setClientId] = useState('');
  const [matterId, setMatterId] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Net 30');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('INV-001');
  const [customInvoiceNo, setCustomInvoiceNo] = useState(false);
  
  // Contact Information (Kepada)
  const [kepadaPhone, setKepadaPhone] = useState('');
  const [kepadaEmail, setKepadaEmail] = useState('');
  const [kepadaProvince, setKepadaProvince] = useState('');
  const [kepadaCity, setKepadaCity] = useState('');
  const [kepadaZipCode, setKepadaZipCode] = useState('');
  const [kepadaAddress, setKepadaAddress] = useState('');
  
  // Pengirim Information (From)
  const [pengirimPhone, setPengirimPhone] = useState('');
  const [pengirimEmail, setPengirimEmail] = useState('');
  const [pengirimProvince, setPengirimProvince] = useState('');
  const [pengirimCity, setPengirimCity] = useState('');
  const [pengirimZipCode, setPengirimZipCode] = useState('');
  const [pengirimAddress, setPengirimAddress] = useState('');
  
  // Additional Fields
  const [tagihan, setTagihan] = useState('');
  const [pajak, setPajak] = useState('10');
  const [diskon, setDiskon] = useState('0');
  const [akunBank, setAkunBank] = useState('');
  const [isTermin, setIsTermin] = useState(false);
  const [terminDate, setTerminDate] = useState('');
  const [tandaTangan, setTandaTangan] = useState(false);
  const [stempel, setStempel] = useState(false);
  const [ditandatanganiOleh, setDitandatanganiOleh] = useState('');
  const [sebagatPosisi, setSebagatPosisi] = useState('');
  const [pemberiPersetujuan, setPemberiPersetujuan] = useState('');
  
  // Billing Items State
  const [billingItems, setBillingItems] = useState<any[]>([]);
  const [itemDescription, setItemDescription] = useState('');
  const [itemQty, setItemQty] = useState('1');
  const [itemRate, setItemRate] = useState('');
  const [taxPercent, setTaxPercent] = useState('10');

  // Fetch Data
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [invoiceData, contactData, allMatters] = await Promise.all([
          transactionService.listInvoices({
            search: searchQuery,
            status: activeFilter === 'All' ? undefined : activeFilter.toUpperCase() as any,
          }),
          contactService.list(),
          matterService.list(),
        ]);
        
        setInvoices(invoiceData);
        setContacts(contactData);
        setAllMatters(allMatters);
        setMatters(allMatters);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [searchQuery, activeFilter]);

  // Filter Matters when client changes
  useEffect(() => {
    if (!clientId) {
      setMatters(allMatters);
      setMatterId('');
      return;
    }

    // Filter matters for the selected client
    const clientMatters = allMatters.filter((m: MatterItem) => m.clientId === clientId);
    setMatters(clientMatters);
  }, [clientId, allMatters]);

  const handleSaveInvoice = async (data: any) => {
    try {
      setIsSaving(true);
      
      if (!data.clientId || !data.matterId || !data.dueDate || data.items.length === 0) {
        alert('Mohon lengkapi semua field yang wajib diisi');
        return;
      }

      const payload = {
        clientId: data.clientId,
        matterId: data.matterId,
        invoiceNo: data.invoiceNo,
        invoiceDate: data.invoiceDate,
        dueDate: data.dueDate,
        paymentTerms: data.paymentTerms,
        description: data.description,
        notes: data.notes,
        taxPercent: data.taxPercent,
        items: data.items.map((item: any) => ({
          description: item.description,
          quantity: item.quantity,
          rate: item.rate,
        })),
        // Additional invoice fields
        kepadaPhone: data.kepadaPhone,
        kepadaEmail: data.kepadaEmail,
        kepadaProvince: data.kepadaProvince,
        kepadaCity: data.kepadaCity,
        kepadaZipCode: data.kepadaZipCode,
        kepadaAddress: data.kepadaAddress,
        pengirimPhone: data.pengirimPhone,
        pengirimEmail: data.pengirimEmail,
        pengirimProvince: data.pengirimProvince,
        pengirimCity: data.pengirimCity,
        pengirimZipCode: data.pengirimZipCode,
        pengirimAddress: data.pengirimAddress,
        tagihan: data.tagihan,
        diskon: data.diskon,
        akunBank: data.akunBank,
        isTermin: data.isTermin,
        terminDate: data.terminDate,
        tandaTangan: data.tandaTangan,
        stempel: data.stempel,
        ditandatanganiOleh: data.ditandatanganiOleh,
        sebagatPosisi: data.sebagatPosisi,
        pemberiPersetujuan: data.pemberiPersetujuan,
      };

      if (editingId) {
        await transactionService.updateInvoice(editingId, payload);
      } else {
        await transactionService.createInvoice(payload);
      }

      // Reload data
      const freshData = await transactionService.listInvoices({
        search: searchQuery,
        status: activeFilter === 'All' ? undefined : activeFilter.toUpperCase() as any,
      });
      setInvoices(freshData);
      
      // Reset form
      handleCloseModal();
    } catch (error) {
      console.error('Error saving invoice:', error);
      alert('Gagal menyimpan invoice');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    if (confirm('Yakin ingin menghapus invoice ini?')) {
      try {
        await transactionService.removeInvoice(id);
        setInvoices(invoices.filter(inv => inv.id !== id));
      } catch (error) {
        console.error('Error deleting invoice:', error);
        alert('Gagal menghapus invoice');
      }
    }
  };

  const handleEditInvoice = (invoice: InvoiceRecord) => {
    setEditingId(invoice.id);
    setClientId(invoice.clientId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setClientId('');
  };

  return (
    <div className="min-h-screen bg-[#F5F2F2] dark:bg-[#2B2A2A] text-[#2B2A2A] dark:text-[#F5F2F2] transition-colors duration-500 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* --- HEADER & FILTERS BAR --- */}
        <div className="flex flex-wrap items-center gap-6 mb-10 bg-white dark:bg-[#333232] p-4 rounded-[2rem] border border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 shadow-sm">
          <div className="relative flex-grow max-w-md group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30 group-focus-within:text-[#5A7ACD] transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Cari invoice perkara..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#F5F2F2] dark:bg-[#2B2A2A] border border-transparent rounded-2xl w-full pl-12 pr-4 py-3.5 text-sm font-bold outline-none focus:ring-4 focus:ring-[#5A7ACD]/10 transition-all"
            />
          </div>
          
          <div className="flex bg-[#F5F2F2] dark:bg-[#2B2A2A] p-1.5 rounded-2xl border border-[#2B2A2A]/5 gap-1">
            {['All', 'DRAFT', 'PENDING', 'PAID', 'OVERDUE'].map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeFilter === f ? 'bg-[#5A7ACD] text-white shadow-lg' : 'opacity-40 hover:opacity-100'
                }`}
              >
                {f === 'UNPAID' ? 'Unpaid' : f}
              </button>
            ))}
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="ml-auto bg-[#5A7ACD] hover:bg-[#FEB05D] text-white hover:text-[#2B2A2A] px-8 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-[#5A7ACD]/20 active:scale-95"
          >
            Add Invoice
          </button>
        </div>       

        {/* --- DATA TABLE / EMPTY STATE --- */}
        {invoices.length === 0 ? (
        <div className="bg-white dark:bg-[#333232] border border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 rounded-[3rem] p-24 text-center flex flex-col items-center justify-center min-h-[500px] shadow-xl shadow-[#2B2A2A]/5 dark:shadow-none">
          <div className="relative mb-8 group transition-transform hover:scale-105">
            <div className="bg-[#5A7ACD]/5 dark:bg-[#F5F2F2]/5 p-12 rounded-[3rem] border-2 border-dashed border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10">
              <FileText size={80} className="text-[#5A7ACD] opacity-20 group-hover:opacity-40 transition-opacity" />
              <div className="absolute -top-4 -right-4 bg-[#FEB05D] p-4 rounded-2xl shadow-xl shadow-[#FEB05D]/20 animate-bounce">
                <Plus size={24} className="text-[#2B2A2A]" />
              </div>
            </div>
          </div>
          <h3 className="text-[#2B2A2A] dark:text-[#F5F2F2] text-2xl font-black uppercase tracking-tighter mb-2">No invoice found</h3>
          <button onClick={() => setIsModalOpen(true)} className="text-[#5A7ACD] dark:text-[#FEB05D] text-xs font-black uppercase tracking-widest mt-4 border-b-2 border-transparent hover:border-current transition-all">Add Invoice Sekarang</button>
        </div>
        ) : (
        <div className="bg-white dark:bg-[#333232] border border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 rounded-[2rem] shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 bg-[#F5F2F2] dark:bg-[#2B2A2A]">
                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-40">#</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-40">Invoice No.</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-40">Client</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-40">Matter</th>
                  <th className="px-6 py-4 text-right text-[10px] font-black uppercase tracking-widest opacity-40">Amount</th>
                  <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest opacity-40">Status</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-40">Date</th>
                  <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest opacity-40">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice, idx) => (
                  <tr key={invoice.id} className="border-b border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 hover:bg-[#5A7ACD]/2 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold">{idx + 1}</td>
                    <td className="px-6 py-4 text-sm font-bold font-mono">{invoice.invoiceNo}</td>
                    <td className="px-6 py-4 text-sm font-bold">{invoice.client?.name || '-'}</td>
                    <td className="px-6 py-4 text-sm font-bold truncate">{invoice.matter?.caseArea || '-'}</td>
                    <td className="px-6 py-4 text-sm font-bold text-right">Rp {invoice.totalAmount.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center">
                        <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${
                          invoice.status === 'PAID' ? 'bg-[#22C55E]/10 text-[#22C55E]' :
                          invoice.status === 'PENDING' ? 'bg-[#F59E0B]/10 text-[#F59E0B]' :
                          invoice.status === 'OVERDUE' ? 'bg-[#EF4444]/10 text-[#EF4444]' :
                          'bg-[#6B7280]/10 text-[#6B7280]'
                        }`}>
                          {invoice.status === 'PAID' && <Check size={14} />}
                          {invoice.status === 'PENDING' && <Clock size={14} />}
                          {invoice.status === 'OVERDUE' && <AlertCircle size={14} />}
                          {invoice.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold opacity-70">{new Date(invoice.invoiceDate).toLocaleDateString('id-ID')}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button className="p-2 hover:bg-[#5A7ACD]/10 dark:hover:bg-[#F5F2F2]/5 rounded-lg transition-all text-[#5A7ACD]" title="View">
                          <Eye size={16} />
                        </button>
                        <button 
                          onClick={() => handleEditInvoice(invoice)}
                          className="p-2 hover:bg-[#5A7ACD]/10 dark:hover:bg-[#F5F2F2]/5 rounded-lg transition-all text-[#5A7ACD]" 
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button className="p-2 hover:bg-[#5A7ACD]/10 dark:hover:bg-[#F5F2F2]/5 rounded-lg transition-all text-[#5A7ACD]" title="Download">
                          <Download size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteInvoice(invoice.id)}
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

        {/* --- MODAL ADD INVOICE --- */}
        {isModalOpen && (
          <InvoiceModal
            isOpen={isModalOpen}
            onClose={handleCloseModal}
            onSave={handleSaveInvoice}
            contacts={contacts}
            matters={allMatters}
            editingInvoice={editingId ? invoices.find(inv => inv.id === editingId) : null}
            isSaving={isSaving}
          />
        )}

      </div>
    </div>
  );
}