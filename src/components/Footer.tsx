import React from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';

export const Footer: React.FC = () => {
  const { content, isLocalStudioAvailable, isAdmin } = useContent();
  const { brand } = content;

  return (
    <footer className="border-t border-[#DDD6C8] bg-[#1C1B19] text-[#EBE6DC]">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-12 lg:px-8">
        {/* Brand column */}
        <div className="lg:col-span-5">
          <div className="font-editorial text-3xl tracking-[0.22em] text-[#F7F5F0]">
            {brand.name}
          </div>
          <p className="mt-2 text-[11px] tracking-[0.2em] uppercase text-[#9A8465]">
            {brand.originLabel}
          </p>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-[#C7C1B5]">
            {brand.footerNote}
          </p>
          <div className="mt-6 border-l border-[#9A8465]/60 pl-4 text-xs leading-relaxed text-[#A8A196]">
            <p className="font-medium tracking-[0.12em] uppercase text-[#EBE6DC]">
              {brand.bankWireSummary.methodLabel}
            </p>
            <p className="mt-1">{brand.bankWireSummary.inspectionPromise}</p>
          </div>
        </div>

        {/* Navigation column */}
        <div className="lg:col-span-3">
          <h4 className="text-[11px] tracking-[0.22em] uppercase text-[#9A8465]">
            Atelier Archive
          </h4>
          <ul className="mt-4 space-y-3 text-sm text-[#C7C1B5]">
            <li>
              <Link to="/catalog" className="transition hover:text-[#F7F5F0]">
                Wholesale Lots
              </Link>
            </li>
            <li>
              <Link to="/catalog?category=sample-kit" className="transition hover:text-[#F7F5F0]">
                Grading Reference Sample Kit
              </Link>
            </li>
            <li>
              <Link to="/grading" className="transition hover:text-[#F7F5F0]">
                Natural Daylight Grading
              </Link>
            </li>
            <li>
              <Link to="/terms" className="transition hover:text-[#F7F5F0]">
                Bank Wire & Trade Terms
              </Link>
            </li>
            <li>
              <Link to="/origin" className="transition hover:text-[#F7F5F0]">
                Shanxiahu Source Story
              </Link>
            </li>
          </ul>
        </div>

        {/* Direct Trade Desk */}
        <div className="lg:col-span-4">
          <h4 className="text-[11px] tracking-[0.22em] uppercase text-[#9A8465]">
            Private Trade Desk
          </h4>
          <dl className="mt-4 space-y-3 text-sm text-[#C7C1B5]">
            <div>
              <dt className="text-[10px] tracking-[0.18em] uppercase text-[#8A847A]">Email</dt>
              <dd className="mt-0.5">
                <a href={`mailto:${brand.contact.email}`} className="hover:text-[#F7F5F0]">
                  {brand.contact.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] tracking-[0.18em] uppercase text-[#8A847A]">
                WhatsApp Direct
              </dt>
              <dd className="mt-0.5">
                <a
                  href={`https://wa.me/${brand.contact.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#F7F5F0]"
                >
                  {brand.contact.whatsappDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] tracking-[0.18em] uppercase text-[#8A847A]">
                Sorting Desk
              </dt>
              <dd className="mt-0.5 text-xs leading-relaxed">{brand.contact.address}</dd>
            </div>
            <div>
              <dt className="text-[10px] tracking-[0.18em] uppercase text-[#8A847A]">Hours</dt>
              <dd className="mt-0.5 text-xs">{brand.contact.businessHours}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="border-t border-[#2E2C28]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-5 text-[11px] text-[#8A847A] sm:flex-row lg:px-8">
          <p>
            © {new Date().getFullYear()} {brand.name}. All Rights Reserved · B2B Fine Pearl Trade
            Only.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/terms" className="hover:text-[#EBE6DC]">
              Final Sale & T/T Policy
            </Link>
            {(isLocalStudioAvailable || isAdmin) && (
              <Link to="/studio" className="text-[#9A8465] hover:underline">
                {isAdmin ? 'Cloud Studio' : 'Local Content Studio'}
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
