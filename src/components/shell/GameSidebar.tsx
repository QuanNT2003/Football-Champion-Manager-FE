import { Radio, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from '../../i18n';
import { GameBrand } from './GameBrand';
import { clubNavigation, competitionsLink, isFederationPath, worldNavigation } from './navigation';

export function GameSidebar({ squadCount, open, onClose }: { squadCount: number; open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const element = panel.current;
    const focusInside = () => {
      if (!element?.contains(document.activeElement)) element?.querySelector<HTMLElement>('button')?.focus();
    };
    const focusFrame = window.requestAnimationFrame(focusInside);
    const afterTransition = (event: TransitionEvent) => { if (event.target === element) focusInside(); };
    element?.addEventListener('transitionend', afterTransition);
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const elements = Array.from(panel.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []).filter(element => element.getClientRects().length);
      const first = elements[0], last = elements[elements.length - 1];
      if (!element?.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first)?.focus(); return; }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    const viewport = window.matchMedia('(min-width: 1101px)');
    const resize = () => { if (viewport.matches) onClose(); };
    document.addEventListener('keydown', keydown);
    viewport.addEventListener('change', resize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(focusFrame);
      element?.removeEventListener('transitionend', afterTransition);
      document.removeEventListener('keydown', keydown);
      viewport.removeEventListener('change', resize);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [open, onClose]);
  const groups = [
    { id: 'club-navigation', label: 'v2.club', links: clubNavigation },
    { id: 'world-navigation', label: 'v2.world', links: worldNavigation },
  ];

  return (
    <>
    {open && <button type="button" className="management-sidebar-overlay" aria-label={t('common.close')} onClick={onClose} tabIndex={-1} />}
    <aside className="game-sidebar" id="club-navigation-panel" ref={panel} data-open={open} role={open ? 'dialog' : undefined} aria-modal={open || undefined} aria-label={t('v2.navigation')}>
      <div className="game-sidebar-inner">
        <div className="game-sidebar-brand"><GameBrand /><button type="button" className="game-sidebar-close" aria-label={t('common.close')} onClick={onClose}><X size={19} /></button></div>
        <nav className="game-nav" aria-label={t('v2.navigation')}>
          {groups.map(group => (
            <section className="game-nav-group" key={group.id} aria-labelledby={group.id}>
              <h2 id={group.id}>{t(group.label)}</h2>
              <div className="game-nav-links">
                {group.links.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end
                    title={t(label)}
                    onClick={onClose}
                    className={({ isActive }) => `game-nav-link ${isActive || (to === competitionsLink.to && isFederationPath(pathname)) ? 'is-active' : ''}`}
                  >
                    <Icon size={17} strokeWidth={1.85} />
                    <span>{t(label)}</span>
                    {to === '/squad' && squadCount > 0 && <small>{squadCount}</small>}
                  </NavLink>
                ))}
              </div>
            </section>
          ))}
        </nav>
        <div className="game-sidebar-footer">
          <div className="game-socials">
            <a href="https://facebook.com" rel="noreferrer" target="_blank">Facebook</a>
            <a href="https://discord.com" rel="noreferrer" target="_blank">Discord</a>
          </div>
          <span className="game-engine-label"><Radio size={14} /> Match Engine</span>
        </div>
      </div>
    </aside>
    </>
  );
}
