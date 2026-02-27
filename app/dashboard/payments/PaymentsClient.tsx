'use client'

import { useState } from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { CheckCircle, Clock, AlertCircle, CreditCard, X, Copy, Check, MessageCircle, Smartphone } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'

type InvoiceStatus = 'paid' | 'due' | 'overdue' | 'draft'
type InvoiceType = 'retainer' | 'project'

interface Invoice {
  id: string
  invoice_number: string
  type: InvoiceType
  description?: string
  amount: number
  currency: string
  status: InvoiceStatus
  due_date?: string
  paid_at?: string
  created_at: string
}

const UPI_ID = 'workwith.meh1997@okhdfcbank'
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''

const STATUS: Record<InvoiceStatus, { label: string; color: string; icon: typeof CheckCircle }> = {
  paid:     { label: 'Paid',     color: 'bg-green-100 text-green-700',  icon: CheckCircle  },
  due:      { label: 'Due',      color: 'bg-yellow-100 text-yellow-700', icon: Clock        },
  overdue:  { label: 'Overdue',  color: 'bg-red-100 text-red-700',      icon: AlertCircle  },
  draft:    { label: 'Draft',    color: 'bg-slate-100 text-slate-500',  icon: Clock        },
}

function UPIModal({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const [copied, setCopied] = useState(false)

  function copyUPI() {
    navigator.clipboard.writeText(UPI_ID)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const whatsappMsg = encodeURIComponent(
    `Hi! I've paid ${formatCurrency(invoice.amount)} for invoice ${invoice.invoice_number} via UPI. Sharing the screenshot for confirmation.`
  )

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <p className="font-bold text-slate-900">Pay via UPI</p>
            <p className="text-xs text-slate-400">{invoice.invoice_number}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Amount */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center">
            <p className="text-xs text-blue-500 font-medium uppercase tracking-wide mb-1">Amount to Pay</p>
            <p className="text-3xl font-bold text-blue-700">{formatCurrency(invoice.amount)}</p>
            {invoice.description && (
              <p className="text-xs text-blue-400 mt-1">{invoice.description}</p>
            )}
          </div>

          {/* QR Code */}
          <div className="flex flex-col items-center gap-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Scan to Pay</p>
            <div className="w-44 h-44 bg-slate-100 rounded-xl flex items-center justify-center overflow-hidden border border-slate-200">
              <Image
                src="/upi-qr.png"
                alt="UPI QR Code"
                width={176}
                height={176}
                className="object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none'
                }}
              />
              <Smartphone className="w-10 h-10 text-slate-300 hidden" />
            </div>
          </div>

          {/* UPI ID */}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 text-center">Or pay using UPI ID</p>
            <button
              onClick={copyUPI}
              className="w-full flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 hover:bg-slate-100 transition group"
            >
              <span className="font-mono text-sm font-medium text-slate-800">{UPI_ID}</span>
              <span className={`text-xs font-medium flex items-center gap-1 transition ${copied ? 'text-green-600' : 'text-blue-600 group-hover:text-blue-700'}`}>
                {copied ? <><Check className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
              </span>
            </button>
          </div>

          {/* WhatsApp confirmation */}
          <div className="bg-green-50 border border-green-100 rounded-xl p-4">
            <p className="text-xs text-green-800 font-medium mb-2">After paying, share your payment screenshot:</p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium py-2.5 rounded-xl transition w-full"
            >
              <MessageCircle className="w-4 h-4" />
              Send Screenshot on WhatsApp
            </a>
          </div>

          <p className="text-xs text-slate-400 text-center">
            Your invoice status will be updated within 1 business day after we confirm payment.
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default function PaymentsClient({ invoices }: { invoices: Invoice[] }) {
  const [activeTab, setActiveTab] = useState<'all' | 'retainer' | 'project'>('all')
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)

  const retainer = invoices.filter(i => i.type === 'retainer')
  const projects  = invoices.filter(i => i.type === 'project')
  const filtered  = activeTab === 'all' ? invoices : activeTab === 'retainer' ? retainer : projects

  const totalDue = invoices
    .filter(i => i.status === 'due' || i.status === 'overdue')
    .reduce((sum, i) => sum + i.amount, 0)

  return (
    <>
      <div className="space-y-6 max-w-5xl mx-auto">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Payments</h1>
          <p className="text-sm text-slate-500">View and pay your invoices via UPI.</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-sm text-slate-500 mb-1">Total Outstanding</p>
            <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalDue)}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-sm text-slate-500 mb-1">Retainer Invoices</p>
            <p className="text-2xl font-bold text-slate-900">{retainer.length}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-sm text-slate-500 mb-1">Project Invoices</p>
            <p className="text-2xl font-bold text-slate-900">{projects.length}</p>
          </div>
        </div>

        {/* UPI info banner */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="font-medium text-slate-800 text-sm">Pay via UPI — it&apos;s instant</p>
            <p className="text-xs text-slate-500">Click <span className="font-semibold text-blue-600">Pay via UPI</span> on any invoice to get the QR code and UPI ID.</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          {(['all', 'retainer', 'project'] as const).map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition ${
                activeTab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t === 'all' ? 'All Invoices' : `${t.charAt(0).toUpperCase() + t.slice(1)}s`}
            </button>
          ))}
        </div>

        {/* Invoice Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <CreditCard className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No invoices here yet.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Invoice</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Type</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Due Date</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Amount</th>
                  <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(inv => {
                  const cfg   = STATUS[inv.status]
                  const Icon  = cfg.icon
                  const isPending = inv.status === 'due' || inv.status === 'overdue'
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50 transition">
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">{inv.invoice_number}</p>
                        {inv.description && (
                          <p className="text-xs text-slate-400 mt-0.5 truncate max-w-[180px]">{inv.description}</p>
                        )}
                      </td>
                      <td className="px-5 py-4 capitalize text-slate-600 hidden md:table-cell">{inv.type}</td>
                      <td className="px-5 py-4 text-slate-500 hidden sm:table-cell">
                        {inv.due_date ? formatDate(inv.due_date) : '—'}
                      </td>
                      <td className="px-5 py-4 text-right font-semibold text-slate-900">
                        {formatCurrency(inv.amount)}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${cfg.color}`}>
                          <Icon className="w-3 h-3" /> {cfg.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isPending && (
                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition"
                          >
                            <Smartphone className="w-3 h-3" />
                            Pay via UPI
                          </button>
                        )}
                        {inv.status === 'paid' && (
                          <span className="text-xs text-slate-400">
                            {inv.paid_at ? formatDate(inv.paid_at) : 'Paid'}
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* UPI Modal */}
      <AnimatePresence>
        {selectedInvoice && (
          <UPIModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
        )}
      </AnimatePresence>
    </>
  )
}
