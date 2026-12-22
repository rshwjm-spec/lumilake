import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Briefcase, SlidersHorizontal } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useInquiry } from '../context/InquiryContext';

const NAV_ITEMS = [
  { to: '/catalog', label: 'Wholesale Lots' },
  { to: '/grading', label: 'Daylight & Grading' },
  { to: '/terms', label: 'Bank Wire & Terms' },
  { to: '/origin', label: 'Shanxiahu Origin' },
  { to: '/contact', label: 'Private Inquiry' },
];

export const Navbar: React.FC = () => {
  const { content, isLocalStudioAvailable, isAdmin } = useContent();
  const { items, openDrawer } = useInquiry();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD6C8]/80 bg-[#F7F5F0]/95 backdrop-blur-md">
      {content.brand.showAnnouncementBar && (
        <div className="bg-[#1C1B19] px-4 py-2 text-center text-[10px] tracking-[0.2em] uppercase text-[#EBE6DC]">
          {content.brand.announcementBar}
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        {/* Brand Wordmark */}
        <Link to="/" className="group flex flex-col">
          <span className="font-editorial text-2xl tracking-[0.22em] text-[#1C1B19] transition group-hover:text-[#9A8465]">
            {content.brand.name}
          </span>
          <span className="text-[9px] tracking-[0.24em] uppercase text-[#6E6A63]">
            {content.brand.originLabel}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-[12px] tracking-[0.14em] uppercase transition ${
                  isActive
                    ? 'text-[#1C1B19] underline decoration-[#9A8465] decoration-1 underline-offset-8'
                    : 'text-[#6E6A63] hover:text-[#1C1B19]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {(isLocalStudioAvailable || isAdmin) && (
            <Link
              to="/studio"
              className="hidden items-center gap-1.5 border border-[#9A8465]/60 bg-[#EBE6DC]/70 px-3 py-1.5 text-[11px] tracking-[0.06em] text-[#7B674B] transition hover:bg-[#9A8465] hover:text-[#F7F5F0] sm:inline-flex"
              title="管理员编辑后台"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{isAdmin ? '云端编辑后台' : '编辑后台 Studio'}</span>
            </Link>
          )}

          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 border border-[#1C1B19] bg-[#1C1B19] px-4 py-2 text-[11px] tracking-[0.16em] uppercase text-[#F7F5F0] transition hover:bg-[#3A3732]"
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Inquiry Brief</span>
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9A8465] px-1 text-[10px] font-medium text-[#F7F5F0]">
              {items.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex p-2 text-[#1C1B19] lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#DDD6C8] bg-[#F7F5F0] px-5 py-6 lg:hidden">
          <div className="flex flex-col gap-4">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="text-xs tracking-[0.18em] uppercase text-[#1C1B19]"
            >
              Home
            </Link>
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="text-xs tracking-[0.18em] uppercase text-[#6E6A63] hover:text-[#1C1B19]"
              >
                {item.label}
              </Link>
            ))}
            {(isLocalStudioAvailable || isAdmin) && (
              <Link
                to="/studio"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex w-fit items-center gap-1.5 border border-[#9A8465] px-3 py-1.5 text-xs text-[#7B674B]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>进入中文可视化编辑后台 (/studio)</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
