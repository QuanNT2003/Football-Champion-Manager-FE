import { Globe2 } from 'lucide-react';
import { ReactNode } from 'react';
import { useTranslation } from '../../i18n';
import { GameBrand } from '../shell/GameBrand';

export function AuthLayout({ children }: { children: ReactNode }) {
  const { t, language, languages, setLanguage } = useTranslation();

  return (
    <main className="game-auth">
      <div className="game-auth-art">
        <GameBrand to="/login" />
        <div className="management-auth-pitch" aria-hidden="true">
          <div className="management-pitch-lines"><i /></div>
          {[['50%', '83%', '01'], ['18%', '63%', '03'], ['39%', '67%', '04'], ['61%', '67%', '05'], ['82%', '63%', '02'], ['27%', '43%', '06'], ['50%', '47%', '08'], ['73%', '43%', '10'], ['22%', '23%', '11'], ['50%', '17%', '09'], ['78%', '23%', '07']].map(([left, top, number]) => <span key={number} style={{ left, top }}>{number}</span>)}
        </div>
        <div className="game-auth-title">
          <h1>FOOTBALL<br /><em>CHAMPION</em></h1>
          <p>{t('v2.managerGame')}</p>
        </div>
      </div>
      <div className="game-auth-side">
        <label className="game-auth-language">
          <Globe2 size={16} />
          <span className="sr-only">{t('v2.language')}</span>
          <select value={language} onChange={event => setLanguage(event.target.value as typeof language)}>
            {languages.map(option => <option key={option.code} value={option.code}>{option.name}</option>)}
          </select>
        </label>
        {children}
      </div>
    </main>
  );
}
