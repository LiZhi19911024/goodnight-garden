import { useCallback, useRef, useState } from 'react';
import CheckinSheet from './components/CheckinSheet';
import GardenScreen from './components/GardenScreen';
import RecordScreen from './components/RecordScreen';
import ReviewScreen from './components/ReviewScreen';
import RewardScreen from './components/RewardScreen';
import SettingsSheet from './components/SettingsSheet';
import TabBar from './components/TabBar';
import type { SheetMode, Tab } from './ui-types';

export default function App() {
  const [tab, setTab] = useState<Tab>('record');
  const [sheet, setSheet] = useState<SheetMode | null>(null);
  const [toast, setToast] = useState<{ msg: string; garden?: boolean } | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const flash = useCallback((msg: string, garden = false) => {
    setToast({ msg, garden });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), garden ? 3600 : 1800);
  }, []);

  const changeTab = (next: Tab) => {
    setSheet(null);
    setTab(next);
  };

  return (
    <div className="app-shell">
      <div className={`app ${tab === 'garden' ? 'app-dark' : ''}`}>
        <main className="app-body">
          {tab === 'record' && (
            <RecordScreen
              onOpenSheet={setSheet}
              onGoGarden={() => changeTab('garden')}
              onOpenSettings={() => setSheet('settings')}
              flash={flash}
            />
          )}
          {tab === 'review' && <ReviewScreen flash={flash} />}
          {tab === 'reward' && <RewardScreen flash={flash} />}
          {tab === 'garden' && <GardenScreen />}
        </main>

        <TabBar active={tab} onChange={changeTab} />

        {sheet && sheet !== 'settings' && (
          <CheckinSheet mode={sheet} onClose={() => setSheet(null)} flash={flash} />
        )}
        {sheet === 'settings' && <SettingsSheet onClose={() => setSheet(null)} flash={flash} />}

        {toast && (
          <div
            className={`toast ${toast.garden ? 'toast-action' : ''}`}
            onClick={() => {
              if (toast.garden) {
                changeTab('garden');
                setToast(null);
              }
            }}
          >
            <span>{toast.msg}</span>
            {toast.garden && <span className="toast-link">去看看 →</span>}
          </div>
        )}
      </div>
    </div>
  );
}
