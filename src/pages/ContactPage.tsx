import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check, Mail, MessageCircle, Trash2, ShieldCheck } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useInquiry } from '../context/InquiryContext';

export const ContactPage: React.FC = () => {
  const { content } = useContent();
  const { brand, pages } = content;
  const { items, removeLot } = useInquiry();

  const [form, setForm] = useState({
    fullName: '',
    company: '',
    country: '',
    email: '',
    whatsapp: '',
    orderType: 'Wholesale Allocation (MOV $1,500+)',
    preferredViewing: 'Recorded Natural Daylight Video (WhatsApp / Email)',
    notes: '',
    acknowledgeWire: true,
  });
  const [copied, setCopied] = useState(false);

  const buildBriefText = () => {
    const lotLines =
      items.length > 0
        ? items
            .map(
              (item, idx) =>
                `${idx + 1}. [${item.lotCode}] ${item.title}\n   Size: ${item.sizeMm} | Target Qty: ${item.desiredQty} | Drilling: ${item.drillingNote}`
            )
            .join('\n')
        : 'No specific archive lots attached — Custom sourcing brief.';

    return [
      `LUMILAKE PRIVATE WHOLESALE INQUIRY BRIEF`,
      `----------------------------------------`,
      `Buyer Name: ${form.fullName || '(Not provided)'}`,
      `Atelier / Company: ${form.company || '(Not provided)'}`,
      `Country / City: ${form.country || '(Not provided)'}`,
      `Email: ${form.email || '(Not provided)'}`,
      `WhatsApp: ${form.whatsapp || '(Not provided)'}`,
      `Order Type: ${form.orderType}`,
      `Preferred Daylight Viewing: ${form.preferredViewing}`,
      `Bank Wire (T/T) Protocol Acknowledged: ${form.acknowledgeWire ? 'Yes' : 'Pending clarification'}`,
      ``,
      `SELECTED LOTS (${items.length}):`,
      lotLines,
      ``,
      `PROJECT NOTES & SPECIFICATIONS:`,
      form.notes || '(None)',
    ].join('\n');
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleWhatsAppSend = () => {
    const encoded = encodeURIComponent(buildBriefText());
    window.open(`https://wa.me/${brand.contact.whatsappNumber}?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  const handleEmailSend = () => {
    const subject = encodeURIComponent(
      `[LUMILAKE Trade Brief] ${form.company || form.fullName || 'Private Wholesale Inquiry'}`
    );
    const body = encodeURIComponent(buildBriefText());
    window.location.href = `mailto:${brand.contact.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
      <div className="max-w-3xl">
        <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">
          {pages.contact.eyebrow}
        </p>
        <h1 className="mt-3 font-editorial text-5xl font-light text-[#1C1B19] sm:text-6xl">
          {pages.contact.title}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#57534D]">{pages.contact.subtitle}</p>
      </div>

      <div id="brief-form" className="mt-12 grid gap-10 lg:grid-cols-12">
        {/* Left: Direct Desk Details */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="border border-[#DDD6C8] bg-[#FAF8F4] p-6">
            <h2 className="font-editorial text-2xl text-[#1C1B19]">Direct Shanxiahu Desk</h2>
            <dl className="mt-5 space-y-4 text-xs">
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase text-[#9A8465]">
                  Trade Email
                </dt>
                <dd className="mt-1 font-medium text-[#1C1B19]">
                  <a href={`mailto:${brand.contact.email}`} className="hover:underline">
                    {brand.contact.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase text-[#9A8465]">
                  WhatsApp (Fastest for Daylight Videos)
                </dt>
                <dd className="mt-1 font-medium text-[#1C1B19]">
                  <a
                    href={`https://wa.me/${brand.contact.whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                  >
                    {brand.contact.whatsappDisplay}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase text-[#9A8465]">WeChat</dt>
                <dd className="mt-1 font-medium text-[#1C1B19]">{brand.contact.wechatId}</dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase text-[#9A8465]">
                  Sorting Atelier
                </dt>
                <dd className="mt-1 leading-relaxed text-[#57534D]">{brand.contact.address}</dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase text-[#9A8465]">
                  Response Window
                </dt>
                <dd className="mt-1 leading-relaxed text-[#57534D]">{brand.contact.responseSla}</dd>
              </div>
            </dl>
          </div>

          <div className="border border-[#DDD6C8] bg-[#1C1B19] p-6 text-[#EBE6DC]">
            <div className="flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-[#9A8465]">
              <ShieldCheck className="h-4 w-4" />
              <span>Settlement Protocol</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#C7C1B5]">
              <strong className="font-medium text-[#F7F5F0]">
                {brand.bankWireSummary.methodLabel}
              </strong>{' '}
              ({brand.bankWireSummary.currencies}). {brand.bankWireSummary.inspectionPromise}
            </p>
            <Link
              to="/terms"
              className="mt-4 inline-block text-[10px] tracking-[0.18em] uppercase text-[#9A8465] underline underline-offset-4 hover:text-[#F7F5F0]"
            >
              Review Full Trade Terms
            </Link>
          </div>
        </aside>

        {/* Right: Structured Wholesale Brief Builder */}
        <div className="border border-[#DDD6C8] bg-[#FAF8F4] p-6 sm:p-8 lg:col-span-8">
          <h2 className="font-editorial text-3xl text-[#1C1B19]">{pages.contact.formTitle}</h2>
          <p className="mt-1.5 text-xs text-[#6E6A63]">{pages.contact.formSubtitle}</p>

          {/* Attached Lots from Inquiry Brief */}
          <div className="mt-6 border border-[#DDD6C8] bg-[#F7F5F0] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-[0.2em] uppercase text-[#9A8465]">
                Attached Archive Lots ({items.length})
              </span>
              <Link
                to="/catalog"
                className="text-[10px] tracking-[0.16em] uppercase text-[#1C1B19] underline underline-offset-4"
              >
                + Add Lots
              </Link>
            </div>
            {items.length === 0 ? (
              <p className="mt-2 text-xs text-[#6E6A63]">
                No archive lots selected yet. You may submit a custom sourcing brief below or browse
                the Wholesale Archive first.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#DDD6C8]">
                {items.map((item) => (
                  <li key={item.lotId} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div>
                      <span className="font-medium text-[#1C1B19]">
                        [{item.lotCode}] {item.title}
                      </span>
                      <p className="text-[11px] text-[#6E6A63]">
                        Qty: {item.desiredQty} · Drilling: {item.drillingNote}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeLot(item.lotId)}
                      className="text-[#8A847A] hover:text-[#1C1B19]"
                      aria-label="Remove attached lot"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Buyer Details */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#6E6A63]">
                Full Name *
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Claire Laurent"
                className="mt-1.5 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#6E6A63]">
                Jewelry Brand / Atelier Name *
              </label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="e.g. Maison Laurent Joaillerie"
                className="mt-1.5 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#6E6A63]">
                Country / Destination City *
              </label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                placeholder="e.g. Paris, France"
                className="mt-1.5 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#6E6A63]">
                Business Email *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="buying@youratelier.com"
                className="mt-1.5 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#6E6A63]">
                WhatsApp Number (For Daylight Videos)
              </label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                placeholder="+33 / +1 / +44 ..."
                className="mt-1.5 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#6E6A63]">
                Inquiry Type
              </label>
              <select
                value={form.orderType}
                onChange={(e) => setForm({ ...form, orderType: e.target.value })}
                className="mt-1.5 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
              >
                <option>Wholesale Allocation (MOV $1,500+)</option>
                <option>Curated Grading Reference Sample Kit (First-Time Trade)</option>
                <option>Bespoke Collection / Production Sourcing</option>
                <option>Live Zoom / WhatsApp Sorting Table Appointment</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#6E6A63]">
                Preferred Daylight Viewing Format
              </label>
              <select
                value={form.preferredViewing}
                onChange={(e) => setForm({ ...form, preferredViewing: e.target.value })}
                className="mt-1.5 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
              >
                <option>Recorded Natural Daylight Video (WhatsApp / Email)</option>
                <option>Live WhatsApp Video Call at Shanxiahu Sorting Table</option>
                <option>Live Zoom Daylight Selection Session</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#6E6A63]">
                Specifications, Target mm, Overtone & Timeline
              </label>
              <textarea
                rows={4}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Describe target diameters, preferred overtones (cool silver, warm champagne, metallic peacock), drilling bore, or whether you require NGTC/GIA certification..."
                className="mt-1.5 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
              />
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-xs text-[#57534D]">
            <input
              type="checkbox"
              checked={form.acknowledgeWire}
              onChange={(e) => setForm({ ...form, acknowledgeWire: e.target.checked })}
              className="mt-0.5 accent-[#1C1B19]"
            />
            <span>
              I understand that LUMILAKE operates strictly via{' '}
              <strong className="font-medium text-[#1C1B19]">T/T Bank Wire (SWIFT)</strong>{' '}
              following pre-wire natural daylight video verification and approval.
            </span>
          </label>

          {/* Direct Transmission Buttons */}
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleWhatsAppSend}
              className="inline-flex flex-1 items-center justify-center gap-2 bg-[#1C1B19] px-5 py-3.5 text-[11px] tracking-[0.18em] uppercase text-[#F7F5F0] transition hover:bg-[#3A3732]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send Brief via WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handleEmailSend}
              className="inline-flex flex-1 items-center justify-center gap-2 border border-[#1C1B19] bg-[#F7F5F0] px-5 py-3.5 text-[11px] tracking-[0.18em] uppercase text-[#1C1B19] transition hover:bg-[#EBE6DC]"
            >
              <Mail className="h-4 w-4" />
              <span>Send via Email Draft</span>
            </button>
            <button
              type="button"
              onClick={handleCopyBrief}
              className="inline-flex items-center justify-center gap-2 border border-[#DDD6C8] px-4 py-3.5 text-[11px] tracking-[0.16em] uppercase text-[#6E6A63] transition hover:border-[#1C1B19] hover:text-[#1C1B19]"
            >
              {copied ? <Check className="h-4 w-4 text-[#7B674B]" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </button>
          </div>

          <p className="mt-4 text-[11px] text-[#8A847A]">{pages.contact.privacyNote}</p>
        </div>
      </div>
    </div>
  );
};
