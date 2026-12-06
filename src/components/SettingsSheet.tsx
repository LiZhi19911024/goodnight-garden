import { useLiveQuery } from 'dexie-react-hooks';
import { useRef, useState } from 'react';
import { db } from '../db';
import { todayKey } from '../lib/date';
import { downloadJson } from '../lib/file';
import { Sheet } from './Sheet';

export default function SettingsSheet({ onClose, flash }: { onClose: () => void; flash: (m: string) => void }) {
  const savedName = useLiveQuery(
    async () => ((await db.settings.get('childName'))?.value as string) ?? '',
    [],
    ''
  );
  const [draftName, setDraftName] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const value = draftName ?? savedName;
  const perWeek = useLiveQuery(
    async () => {
      const v = (await db.settings.get('couponsPerWeek'))?.value;
      return typeof v === 'number' ? (v as number) : 1;
    },
    [],
    1
  );

  const saveName = (v: string) => {
    setDraftName(v);
    db.settings.put({ key: 'childName', value: v });
  };

  const setPerWeek = (n: number) => {
    db.settings.put({ key: 'couponsPerWeek', value: n });
  };

  const exportAll = async () => {
    const data = {
      app: 'goodnight-garden',
      version: 1,
      exportedAt: new Date().toISOString(),
      books: await db.books.toArray(),
      poems: await db.poems.toArray(),
      entries: await db.entries.toArray(),
      wishes: await db.wishes.toArray(),
      settings: await db.settings.toArray(),
    };
    downloadJson(`晚安花园-${todayKey()}.json`, data);
    flash('备份已导出');
  };

  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data !== 'object') throw new Error('bad file');
      if (!window.confirm('导入会覆盖现在的全部记录，确定吗？')) return;
      await db.transaction('rw', db.books, db.poems, db.entries, db.wishes, db.settings, async () => {
        await db.books.clear();
        await db.poems.clear();
        await db.entries.clear();
        await db.wishes.clear();
        await db.settings.clear();
        if (Array.isArray(data.books)) await db.books.bulkAdd(data.books);
        if (Array.isArray(data.poems)) await db.poems.bulkAdd(data.poems);
        if (Array.isArray(data.entries)) await db.entries.bulkAdd(data.entries);
        if (Array.isArray(data.wishes)) await db.wishes.bulkAdd(data.wishes);
        if (Array.isArray(data.settings)) await db.settings.bulkAdd(data.settings);
        if (!(await db.settings.get('seeded'))) {
          await db.settings.put({ key: 'seeded', value: true });
        }
      });
      flash('导入完成');
      onClose();
    } catch {
      flash('这个文件读不了');
    }
  };

  const clearAll = async () => {
    if (!window.confirm('会删掉所有记录、书和贴纸，而且不能恢复。确定吗？')) return;
    await db.delete();
    window.location.reload();
  };

  return (
    <Sheet
      title="设置"
      sub="这里的记录只存在你自己的设备上"
      onClose={onClose}
      footer={
        <div className="settings-foot">
          晚安花园 · v1.0 · 数据存在本机，记得偶尔备份
        </div>
      }
    >
      <label className="field">
        <span>宝贝的名字</span>
        <input
          className="text-input"
          value={value}
          placeholder="宝贝"
          onChange={(e) => saveName(e.target.value)}
        />
      </label>

      <div className="field">
        <span>每周恢复券</span>
        <div className="stepper">
          {[0, 1, 2, 3].map((n) => (
            <button key={n} className={perWeek === n ? 'on' : ''} onClick={() => setPerWeek(n)}>{n}</button>
          ))}
        </div>
        <div className="field-hint">0 表示关闭。漏掉的日子可以用它补回来，每周一重置。</div>
      </div>

      <div className="settings-group">
        <button className="settings-row" onClick={exportAll}>
          <span>导出备份</span>
          <span className="muted">存成一个文件</span>
        </button>
        <button className="settings-row" onClick={() => importRef.current?.click()}>
          <span>导入备份</span>
          <span className="muted">会覆盖现在的数据</span>
        </button>
        <input ref={importRef} type="file" accept="application/json,.json" hidden onChange={onImport} />
        <button className="settings-row danger" onClick={clearAll}>
          <span>清空全部数据</span>
          <span className="muted">不可恢复</span>
        </button>
      </div>
    </Sheet>
  );
}
