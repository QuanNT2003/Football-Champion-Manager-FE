import { useTournamentLocale } from '../utils/tournamentLocalization';
import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Trophy,
  ShoppingCart,
  Globe,
  Handshake,
  MessageSquare,
  Search,
  Bell,
  CheckSquare,
  Mail,
  UserCheck,
  LogOut,
  Clock,
  Shield,
  Plus,
  DollarSign,
  Coins,
  Check,
  Loader2,
} from 'lucide-react';
import { User, Club, TimelineData, ClubNews } from '../types';
import { competitionsApi, CompetitionsMenuResponse } from '../services/competitions.service';
import { clubsApi } from '../services/clubs.service';
import { Award, Zap, Sparkles, ChevronRight, Layers } from 'lucide-react';
import { useTranslation } from '../i18n';
import { ClubNewsModal } from './news/ClubNewsModal';

interface NavbarProps {
  user: User | null;
  club: Club | null;
  timeline?: TimelineData | null;
  seasonNum?: number;
  currentDay?: number;
  totalDays?: number;
  onLogout?: () => void;
  onOpenLogin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  club,
  timeline,
  seasonNum: seasonNumProp,
  currentDay: currentDayProp,
  totalDays: totalDaysProp,
  onLogout,
  onOpenLogin,
}) => {
  const { comp: competitionName, subTitle } = useTournamentLocale();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, language, setLanguage, languages, currentLanguageOption } = useTranslation();

  const [currentTime, setCurrentTime] = useState<string>('');
  const [showWorldModal, setShowWorldModal] = useState(false);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [federationMenu, setFederationMenu] = useState<CompetitionsMenuResponse | null>(null);
  const [showFederationMenu, setShowFederationMenu] = useState(false);

  const [clubNews, setClubNews] = useState<ClubNews[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (club?.id) {
      setNewsLoading(true);
      clubsApi
        .getNews(club.id, 1, 15)
        .then((res) => {
          if (!cancelled && res && res.items) {
            setClubNews(res.items);
          }
        })
        .catch((err) => {
          console.warn('Failed to load club news for navbar:', err);
        })
        .finally(() => {
          if (!cancelled) setNewsLoading(false);
        });
    } else {
      setClubNews([]);
      setNewsLoading(false);
    }
    return () => { cancelled = true; };
  }, [club?.id, showNewsModal]);

  useEffect(() => {
    const cId = club?.country_id?.toString() || '1';
    competitionsApi.getMenu(cId)
      .then((res) => setFederationMenu(res))
      .catch((err) => console.error('Failed to load federation menu:', err));
  }, [club?.country_id]);

  // Live ticking clock (Kickoff Boss style)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}:${seconds}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const seasonNum = timeline?.season?.season_number || seasonNumProp || 1;
  const currentDay = timeline?.season?.current_day || currentDayProp || 8;
  const totalDays = timeline?.season?.total_days || totalDaysProp || 34;

  const cash = club?.financial_accounts?.[0]?.cash_balance ?? club?.finances?.cash ?? 1980000;
  const gold = club?.financial_accounts?.[0]?.gold_balance ?? club?.finances?.gold ?? 4010;

  const formatCompactCash = (val: number) => {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
    return String(val);
  };

  return (
    <header className="cockpit-header master-header-hud">
      {/* =========================================================================
          TIER 1: COCKPIT QUICKBAR (Search, Clock, Currency, Alerts, Profile)
          ========================================================================= */}
      <div className="cockpit-top-bar-wrap">
        <div className="cockpit-top-bar">
        {/* Left Section: Search & Live Clock */}
        <div className="cockpit-left-group">
          {/* Brand Title */}
          <Link to="/dashboard" className="cockpit-brand-pill">
            <span className="brand-dot-pulse" />
            <span className="cockpit-brand-name">FOOTBALL CHAMPION</span>
          </Link>

          {/* Quick Search Box */}
          <div className="cockpit-search-box">
            <Search size={14} className="search-icon" />
            <input
              type="text"
              placeholder={t('cockpit.search_placeholder')}
              className="cockpit-search-input"
            />
            <kbd className="search-shortcut-kbd">Ctrl K</kbd>
          </div>

          {/* Live Real-time Clock */}
          <div className="cockpit-live-clock" title={t('navbar.clock_tooltip', 'Thời gian thực hệ thống (UTC+7)')}>
            <Clock size={13} className="text-emerald" />
            <span className="clock-digits">{currentTime || '09:26:36'}</span>
          </div>

          {/* Season & Day Indicator */}
          <div className="cockpit-season-badge">
            <span>{t('cockpit.season')} {seasonNum} • {t('cockpit.day')} {currentDay}/{totalDays}</span>
          </div>
        </div>

        {/* Right Section: Currencies, Notifications, Language, User */}
        <div className="cockpit-right-group">
          {/* Income Pill */}
          <Link to="/finances" className="cockpit-income-pill" title={t('navbar.income_tooltip', 'Doanh thu & Báo cáo tài chính')}>
            <span className="income-dot" />
            <span>{t('cockpit.income')}</span>
          </Link>

          {/* Cash Balance */}
          <div className="cockpit-currency-pill cash">
            <DollarSign size={14} className="text-emerald" />
            <span className="curr-val">€{formatCompactCash(Number(cash))}</span>
            <Link to="/finances" className="curr-add-btn" title={t('navbar.cash_add_tooltip', 'Nạp / Quản lý ngân sách')}>
              <Plus size={11} />
            </Link>
          </div>

          {/* Gold Balance */}
          <div className="cockpit-currency-pill gold">
            <Coins size={14} className="text-amber" />
            <span className="curr-val">{Number(gold).toLocaleString()}</span>
            <Link to="/finances" className="curr-add-btn gold" title={t('navbar.gold_shop_tooltip', 'Đổi vàng / Shop')}>
              <Plus size={11} />
            </Link>
          </div>

          {/* Language Switcher */}
          <div className="language-switcher-wrap">
            <button
              type="button"
              className="lang-toggle-btn"
              onClick={() => setShowLangMenu(!showLangMenu)}
              title={t('cockpit.switch_lang')}
            >
              <span className="text-sm leading-none">{currentLanguageOption.flag}</span>
              <span className="text-xs font-bold text-slate-700 uppercase">{language}</span>
              <Globe size={12} className="text-slate-400" />
            </button>

            {showLangMenu && (
              <div className="lang-dropdown-menu">
                {languages.map((langOpt) => (
                  <button
                    key={langOpt.code}
                    type="button"
                    className={`lang-menu-item ${language === langOpt.code ? 'active' : ''}`}
                    onClick={() => {
                      setLanguage(langOpt.code);
                      setShowLangMenu(false);
                    }}
                  >
                    <span className="text-base">{langOpt.flag}</span>
                    <span className="text-xs font-semibold">{langOpt.name}</span>
                    {language === langOpt.code && <Check size={13} className="text-emerald ml-auto" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications / Alerts Button - Opens ClubNewsModal directly */}
          <button
            className="cockpit-icon-btn alert-btn"
            onClick={() => setShowNewsModal(true)}
            title={t('navbar.alerts_tooltip', 'Thông báo mới (Alerts)')}
          >
            <Bell size={15} />
            <span className="btn-label-text">{t('cockpit.alerts')}</span>
            {clubNews.length > 0 && (
              <span className="alert-count-badge">{clubNews.length}</span>
            )}
          </button>

          {/* Tasks Button */}
          <Link to="/facilities" className="cockpit-icon-btn" title={t('navbar.missions_tooltip', 'Nhiệm vụ & Mục tiêu CLB')}>
            <CheckSquare size={15} />
            <span className="btn-label-text">{t('cockpit.tasks')}</span>
          </Link>

          {/* Messages Button */}
          <button className="cockpit-icon-btn" title={t('navbar.inbox_tooltip', 'Hộp thư HLV')}>
            <Mail size={15} />
            <span className="btn-label-text">{t('cockpit.messages')}</span>
            <span className="subtle-zero-badge">0</span>
          </button>

          {/* User Profile / Logout */}
          {user ? (
            <div className="cockpit-user-card">
              <div className="user-avatar-circle">
                <UserCheck size={14} className="text-emerald" />
              </div>
              <div className="user-info-text">
                <span className="user-title-sub">HLV</span>
                <span className="user-name-bold">{user.username}</span>
              </div>
              {onLogout && (
                <button
                  className="cockpit-logout-btn"
                  onClick={onLogout}
                  title={t('cockpit.logout')}
                >
                  <LogOut size={13} />
                </button>
              )}
            </div>
          ) : (
            <button className="btn-cockpit-login" onClick={onOpenLogin}>
              <Shield size={14} />
              <span>{t('navbar.login', 'ĐĂNG NHẬP')}</span>
            </button>
          )}
        </div>
      </div>
      </div>

      {/* =========================================================================
          TIER 2: EXTERNAL NAV MENU
          ========================================================================= */}
      <nav className="external-nav-bar">
        <div className="external-nav-container">
          <div
            className="federation-dropdown-wrapper"
            style={{ position: 'relative' }}
            onMouseEnter={() => setShowFederationMenu(true)}
            onMouseLeave={() => setShowFederationMenu(false)}
          >
            {(() => {
              const queryParams = new URLSearchParams(location.search);
              const currentCompId = queryParams.get('id');
              const isFederationActive = location.pathname.startsWith('/competitions') || location.pathname === '/standings';
              const isLeagueActive = location.pathname === '/competitions/league' || location.pathname === '/standings';
              const isNatCupActive = location.pathname === '/competitions/cup' && currentCompId === String(federationMenu?.domestic?.nationalCup?.id);
              const isSuperCupActive = location.pathname === '/competitions/cup' && currentCompId === String(federationMenu?.domestic?.superCup?.id);
              const isYouthCupActive = (location.pathname === '/competitions/youth' || location.pathname === '/competitions/cup') && currentCompId === String(federationMenu?.domestic?.youthCup?.id);
              const isContinentalActive = (cId: string | number) => location.pathname === '/competitions/continental' && currentCompId === String(cId);
              const isInternationalActive = (cId: string | number) => location.pathname === '/competitions/international' && currentCompId === String(cId);

              return (
                <>
                  <NavLink
                    to="/competitions/league"
                    className={`ext-nav-link ${isFederationActive ? 'active' : ''}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Trophy size={15} className="ext-icon" />
                    <span>{t('nav.ext.federation', 'FEDERATION')}</span>
                    <span
                      className="dropdown-caret"
                      style={{
                        transform: showFederationMenu ? 'rotate(180deg)' : 'none',
                        transition: 'transform 0.2s',
                        display: 'inline-block',
                      }}
                    >
                      ▼
                    </span>
                  </NavLink>

                  {/* POPUP MENU FEDERATION: ĐỒNG BỘ THEME SÁNG & HIGHLIGHT GIẢI ĐANG XEM */}
                  {showFederationMenu && (
                    <div
                      className="federation-menu-popup"
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        zIndex: 9999,
                        display: 'flex',
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '16px',
                        boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.14), 0 10px 20px -5px rgba(15, 23, 42, 0.08)',
                        padding: '1.25rem',
                        minWidth: '820px',
                        gap: '1rem',
                        animation: 'fadeIn 0.15s ease-out',
                      }}
                    >
                      {/* CỘT 1: GIẢI QUỐC NỘI */}
                      <div
                        style={{
                          flex: 1,
                          minWidth: '250px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                          borderRight: '1px solid #f1f5f9',
                          paddingRight: '1rem',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '0.78rem',
                            fontWeight: 800,
                            color: '#15803d',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            borderBottom: '2px solid #bbf7d0',
                            paddingBottom: '8px',
                            marginBottom: '4px',
                          }}
                        >
                          <Trophy size={15} color="#16a34a" />
                          <span>{t('standings.domestic_comps', 'Giải Quốc Nội')} ({subTitle(federationMenu?.country?.name) || t('standings.domestic_comps')})</span>
                        </div>

                        {/* 1. Vietnam League */}
                        <button
                          type="button"
                          onClick={() => {
                            setShowFederationMenu(false);
                            navigate('/competitions/league');
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '9px 12px',
                            borderRadius: '10px',
                            border: isLeagueActive ? '1.5px solid #22c55e' : '1px solid #e2e8f0',
                            backgroundColor: isLeagueActive ? '#f0fdf4' : '#ffffff',
                            color: isLeagueActive ? '#15803d' : '#1e293b',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.15s ease',
                            boxShadow: isLeagueActive ? '0 2px 8px rgba(34, 197, 94, 0.15)' : 'none',
                          }}
                          onMouseEnter={(e) => {
                            if (!isLeagueActive) {
                              e.currentTarget.style.backgroundColor = '#f8fafc';
                              e.currentTarget.style.borderColor = '#cbd5e1';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isLeagueActive) {
                              e.currentTarget.style.backgroundColor = '#ffffff';
                              e.currentTarget.style.borderColor = '#e2e8f0';
                            }
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div
                              style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '8px',
                                backgroundColor: isLeagueActive ? '#dcfce7' : '#f1f5f9',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Trophy size={16} color={isLeagueActive ? '#16a34a' : '#64748b'} />
                            </div>
                            <div>
                              <div style={{ fontSize: '0.86rem', fontWeight: isLeagueActive ? 800 : 700 }}>
                                {competitionName(federationMenu?.domestic?.league?.name) || t('standings.domestic_comps')}
                              </div>
                              <div style={{ fontSize: '0.72rem', color: isLeagueActive ? '#16a34a' : '#64748b' }}>
                                {t('federation.league_format')}
                              </div>
                            </div>
                          </div>
                          {isLeagueActive ? (
                            null
                          ) : (
                            <ChevronRight size={14} color="#94a3b8" />
                          )}
                        </button>

                        {/* 2. National Cup */}
                        {federationMenu?.domestic?.nationalCup && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowFederationMenu(false);
                              navigate(`/competitions/cup?id=${federationMenu.domestic.nationalCup?.id}`);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '9px 12px',
                              borderRadius: '10px',
                              border: isNatCupActive ? '1.5px solid #22c55e' : '1px solid #e2e8f0',
                              backgroundColor: isNatCupActive ? '#f0fdf4' : '#ffffff',
                              color: isNatCupActive ? '#15803d' : '#1e293b',
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: 'all 0.15s ease',
                              boxShadow: isNatCupActive ? '0 2px 8px rgba(34, 197, 94, 0.15)' : 'none',
                            }}
                            onMouseEnter={(e) => {
                              if (!isNatCupActive) {
                                e.currentTarget.style.backgroundColor = '#f8fafc';
                                e.currentTarget.style.borderColor = '#cbd5e1';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!isNatCupActive) {
                                e.currentTarget.style.backgroundColor = '#ffffff';
                                e.currentTarget.style.borderColor = '#e2e8f0';
                              }
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '8px',
                                  backgroundColor: isNatCupActive ? '#dcfce7' : '#fef3c7',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <Shield size={16} color={isNatCupActive ? '#16a34a' : '#d97706'} />
                              </div>
                              <div>
                                <div style={{ fontSize: '0.86rem', fontWeight: isNatCupActive ? 800 : 700 }}>
                                  {competitionName(federationMenu.domestic.nationalCup.name)}
                                </div>
                                <div style={{ fontSize: '0.72rem', color: isNatCupActive ? '#16a34a' : '#64748b' }}>
                                  {t('federation.knockout_format')}
                                </div>
                              </div>
                            </div>
                            {isNatCupActive ? (
                              null
                            ) : (
                              <ChevronRight size={14} color="#94a3b8" />
                            )}
                          </button>
                        )}

                        {/* 3. Super Cup */}
                        {federationMenu?.domestic?.superCup && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowFederationMenu(false);
                              navigate(`/competitions/cup?id=${federationMenu.domestic.superCup?.id}`);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '9px 12px',
                              borderRadius: '10px',
                              border: isSuperCupActive ? '1.5px solid #22c55e' : '1px solid #e2e8f0',
                              backgroundColor: isSuperCupActive ? '#f0fdf4' : '#ffffff',
                              color: isSuperCupActive ? '#15803d' : '#1e293b',
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: 'all 0.15s ease',
                              boxShadow: isSuperCupActive ? '0 2px 8px rgba(34, 197, 94, 0.15)' : 'none',
                            }}
                            onMouseEnter={(e) => {
                              if (!isSuperCupActive) {
                                e.currentTarget.style.backgroundColor = '#f8fafc';
                                e.currentTarget.style.borderColor = '#cbd5e1';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!isSuperCupActive) {
                                e.currentTarget.style.backgroundColor = '#ffffff';
                                e.currentTarget.style.borderColor = '#e2e8f0';
                              }
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '8px',
                                  backgroundColor: isSuperCupActive ? '#dcfce7' : '#fef9c3',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <Zap size={16} color={isSuperCupActive ? '#16a34a' : '#ca8a04'} />
                              </div>
                              <div>
                                <div style={{ fontSize: '0.86rem', fontWeight: isSuperCupActive ? 800 : 700 }}>
                                  {competitionName(federationMenu.domestic.superCup.name)}
                                </div>
                                <div style={{ fontSize: '0.72rem', color: isSuperCupActive ? '#16a34a' : '#64748b' }}>
                                  {t('federation.super_cup_format')}
                                </div>
                              </div>
                            </div>
                            {isSuperCupActive ? (
                              null
                            ) : (
                              <ChevronRight size={14} color="#94a3b8" />
                            )}
                          </button>
                        )}

                        {/* 4. Youth Cup */}
                        {federationMenu?.domestic?.youthCup && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowFederationMenu(false);
                              navigate(`/competitions/youth?id=${federationMenu.domestic.youthCup?.id}`);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '9px 12px',
                              borderRadius: '10px',
                              border: isYouthCupActive ? '1.5px solid #22c55e' : '1px solid #e2e8f0',
                              backgroundColor: isYouthCupActive ? '#f0fdf4' : '#ffffff',
                              color: isYouthCupActive ? '#15803d' : '#1e293b',
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: 'all 0.15s ease',
                              boxShadow: isYouthCupActive ? '0 2px 8px rgba(34, 197, 94, 0.15)' : 'none',
                            }}
                            onMouseEnter={(e) => {
                              if (!isYouthCupActive) {
                                e.currentTarget.style.backgroundColor = '#f8fafc';
                                e.currentTarget.style.borderColor = '#cbd5e1';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!isYouthCupActive) {
                                e.currentTarget.style.backgroundColor = '#ffffff';
                                e.currentTarget.style.borderColor = '#e2e8f0';
                              }
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '8px',
                                  backgroundColor: isYouthCupActive ? '#dcfce7' : '#e0f2fe',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <Sparkles size={16} color={isYouthCupActive ? '#16a34a' : '#0284c7'} />
                              </div>
                              <div>
                                <div style={{ fontSize: '0.86rem', fontWeight: isYouthCupActive ? 800 : 700 }}>
                                  {competitionName(federationMenu.domestic.youthCup.name)}
                                </div>
                                <div style={{ fontSize: '0.72rem', color: isYouthCupActive ? '#16a34a' : '#64748b' }}>
                                  {t('federation.youth_format')}
                                </div>
                              </div>
                            </div>
                            {isYouthCupActive ? (
                              null
                            ) : (
                              <ChevronRight size={14} color="#94a3b8" />
                            )}
                          </button>
                        )}
                      </div>

                      {/* CỘT 2: CÚP CHÂU LỤC CLB */}
                      <div
                        style={{
                          flex: 1,
                          minWidth: '250px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                          borderRight: '1px solid #f1f5f9',
                          paddingRight: '1rem',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '0.78rem',
                            fontWeight: 800,
                            color: '#15803d',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            borderBottom: '2px solid #bbf7d0',
                            paddingBottom: '8px',
                            marginBottom: '4px',
                          }}
                        >
                          <Globe size={15} color="#16a34a" />
                          <span>{t('standings.continental_comps', 'Cúp Châu Lục')} ({federationMenu?.confederation?.code || 'UEFA'})</span>
                        </div>

                        {federationMenu?.continental?.map((comp) => {
                          const isActive = isContinentalActive(comp.id);
                          return (
                            <button
                              key={comp.id}
                              type="button"
                              onClick={() => {
                                setShowFederationMenu(false);
                                navigate(`/competitions/continental?id=${comp.id}`);
                              }}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '9px 12px',
                                borderRadius: '10px',
                                border: isActive ? '1.5px solid #16a34a' : '1px solid #e2e8f0',
                                backgroundColor: isActive ? '#f0fdf4' : '#ffffff',
                                color: isActive ? '#15803d' : '#1e293b',
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'all 0.15s ease',
                                boxShadow: isActive ? '0 2px 8px rgba(22, 163, 74, 0.15)' : 'none',
                              }}
                              onMouseEnter={(e) => {
                                if (!isActive) {
                                  e.currentTarget.style.backgroundColor = '#f8fafc';
                                  e.currentTarget.style.borderColor = '#cbd5e1';
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (!isActive) {
                                  e.currentTarget.style.backgroundColor = '#ffffff';
                                  e.currentTarget.style.borderColor = '#e2e8f0';
                                }
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div
                                  style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    backgroundColor: isActive ? '#dcfce7' : '#f1f5f9',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  <Trophy size={16} color={isActive ? "#16a34a" : "#64748b"} />
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.84rem', fontWeight: isActive ? 800 : 700 }}>
                                    {competitionName(comp.name, comp)}
                                  </div>
                                  <div style={{ fontSize: '0.72rem', color: isActive ? '#16a34a' : '#64748b' }}>
                                    {t('federation.group_knockout_format')}
                                  </div>
                                </div>
                              </div>
                              {isActive ? (
                                null
                              ) : (
                                <ChevronRight size={14} color="#94a3b8" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* CỘT 3: ĐTQG QUỐC TẾ */}
                      <div
                        style={{
                          flex: 1,
                          minWidth: '240px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '0.78rem',
                            fontWeight: 800,
                            color: '#15803d',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            borderBottom: '2px solid #bbf7d0',
                            paddingBottom: '8px',
                            marginBottom: '4px',
                          }}
                        >
                          <Award size={15} color="#16a34a" />
                          <span>{t('standings.international_comps', 'Quốc Tế / ĐTQG')}</span>
                        </div>

                        {federationMenu?.international?.map((comp) => {
                          const isActive = isInternationalActive(comp.id);
                          return (
                            <button
                              key={comp.id}
                              type="button"
                              onClick={() => {
                                setShowFederationMenu(false);
                                navigate(`/competitions/international?id=${comp.id}`);
                              }}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '9px 12px',
                                borderRadius: '10px',
                                border: isActive ? '1.5px solid #16a34a' : '1px solid #e2e8f0',
                                backgroundColor: isActive ? '#f0fdf4' : '#ffffff',
                                color: isActive ? '#15803d' : '#1e293b',
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'all 0.15s ease',
                                boxShadow: isActive ? '0 2px 8px rgba(22, 163, 74, 0.15)' : 'none',
                              }}
                              onMouseEnter={(e) => {
                                if (!isActive) {
                                  e.currentTarget.style.backgroundColor = '#f8fafc';
                                  e.currentTarget.style.borderColor = '#cbd5e1';
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (!isActive) {
                                  e.currentTarget.style.backgroundColor = '#ffffff';
                                  e.currentTarget.style.borderColor = '#e2e8f0';
                                }
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div
                                  style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    backgroundColor: isActive ? '#dcfce7' : '#f1f5f9',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  <Globe size={16} color={isActive ? '#16a34a' : '#64748b'} />
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.84rem', fontWeight: isActive ? 800 : 700 }}>
                                    {competitionName(comp.name, comp)}
                                  </div>
                                  <div style={{ fontSize: '0.72rem', color: isActive ? '#16a34a' : '#64748b' }}>
                                    {t('standings.international_comps')}
                                  </div>
                                </div>
                              </div>
                              {isActive ? (
                                null
                              ) : (
                                <ChevronRight size={14} color="#94a3b8" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          <NavLink
            to="/transfers"
            className={({ isActive }) => `ext-nav-link ${isActive ? 'active' : ''}`}
          >
            <ShoppingCart size={15} className="ext-icon" />
            <span>{t('nav.ext.markets')}</span>
            <span className="dropdown-caret">▾</span>
          </NavLink>

          {/* THẾ GIỚI (WORLD) - Tạm ẩn theo yêu cầu */}

          {/* BẢNG XẾP HẠNG (RANKINGS) - Tạm ẩn theo yêu cầu */}

          <NavLink
            to="/finances"
            className="ext-nav-link"
          >
            <Handshake size={15} className="ext-icon" />
            <span>{t('nav.ext.partners')}</span>
            <span className="dropdown-caret">▾</span>
          </NavLink>

          <div className="ext-nav-link community-link">
            <MessageSquare size={15} className="ext-icon" />
            <span>{t('nav.ext.community')}</span>
            <span className="dropdown-caret">▾</span>
          </div>
        </div>
      </nav>

      {/* Quick World Modal Preview */}
      {showWorldModal && (
        <div className="modal-overlay" onClick={() => setShowWorldModal(false)}>
          <div className="modal-container-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <div className="flex items-center gap-2">
                <Globe className="text-emerald" size={20} />
                <h3 className="text-lg font-bold">{t('navbar.world_leagues_title', 'HỆ THỐNG THẾ GIỚI 96 QUỐC GIA (WORLD LEAGUES)')}</h3>
              </div>
              <button className="btn-close-modal" onClick={() => setShowWorldModal(false)}>✕</button>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-sm text-slate-600">
                {t('navbar.world_leagues_desc', 'Football Champion quy tụ 96 quốc gia trải khắp 5 châu lục, mỗi quốc gia gồm 4 hạng đấu (Tier 1-4) cùng Cúp Quốc Gia và Cúp Châu Lục (C1, C2, C3).')}
              </p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <strong className="block text-emerald-700">{t('navbar.confed_uefa', 'Châu Âu (UEFA)')}</strong>
                  <span>{t('navbar.confed_uefa_sample', 'Anh, Pháp, Đức, Tây Ban Nha, Ý, Bồ Đào Nha...')}</span>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <strong className="block text-emerald-700">{t('navbar.confed_americas', 'Châu Mỹ (CONMEBOL/CONCACAF)')}</strong>
                  <span>Brazil, Argentina, Colombia, Uruguay, Mexico...</span>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <strong className="block text-emerald-700">{t('navbar.confed_afc', 'Châu Á (AFC)')}</strong>
                  <span>{t('navbar.confed_afc_sample', 'Việt Nam, Nhật Bản, Hàn Quốc, Ả Rập Xê Út...')}</span>
                </div>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  className="btn-primary"
                  onClick={() => {
                    setShowWorldModal(false);
                    navigate('/standings');
                  }}
                >
                  {t('navbar.go_standings', 'Đến Bảng Xếp Hạng Giải Đấu →')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Club News & Alerts Modal (Mở trực tiếp thay vì dropdown) */}
      <ClubNewsModal
        isOpen={showNewsModal}
        newsList={clubNews}
        onClose={() => setShowNewsModal(false)}
      />
    </header>
  );
};
